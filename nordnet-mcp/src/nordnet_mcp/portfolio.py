"""Portfolio calculations on top of parsed Nordnet transactions.

Cost basis uses the average-cost method (gennemsnitsmetoden), which is also
what Danish tax rules use for shares. All money figures are in the account's
own currency (the "Beløb" currency of the export, typically DKK).
"""

from __future__ import annotations

import re
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from datetime import date
from typing import Iterable, Optional

from .holdings import SnapshotHolding
from .parser import Transaction, direction

QTY_IN = {"buy", "security_in", "dividend_reinvest"}
QTY_OUT = {"sell", "security_out", "redemption"}
EPS = 1e-9


def active(txs: Iterable[Transaction]) -> list[Transaction]:
    """Drop cancelled (makulerede) transactions."""
    return [t for t in txs if t.cancel_date is None]


def filter_txs(
    txs: Iterable[Transaction],
    account: Optional[str] = None,
    year: Optional[int] = None,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None,
) -> list[Transaction]:
    out = []
    acc = account.strip().lower() if account else None
    for t in txs:
        if acc and t.account.lower() != acc:
            continue
        d = t.date
        if year and (d is None or d.year != year):
            continue
        if from_date and (d is None or d < from_date):
            continue
        if to_date and (d is None or d > to_date):
            continue
        out.append(t)
    return out


def account_currency(txs: list[Transaction]) -> dict[str, str]:
    counts: dict[str, Counter] = defaultdict(Counter)
    for t in txs:
        if t.amount_currency:
            counts[t.account][t.amount_currency] += 1
    return {acc: c.most_common(1)[0][0] for acc, c in counts.items()}


@dataclass
class Position:
    account: str
    isin: str
    name: str
    quantity: float = 0.0
    cost_basis: float = 0.0  # in account currency
    currency: str = ""  # account currency
    instrument_currency: str = ""
    last_trade_price: Optional[float] = None
    last_trade_date: Optional[date] = None
    realized: list[dict] = field(default_factory=list)
    cost_unknown: bool = False
    # set when the position comes from a holdings export (Aktietabel/Fondstabel)
    source: str = "transactions"
    snapshot_date: Optional[date] = None
    snapshot_price: Optional[float] = None  # instrument currency
    snapshot_value: Optional[float] = None  # account currency

    @property
    def price_key(self) -> str:
        return self.isin or self.name

    @property
    def avg_cost(self) -> Optional[float]:
        return self.cost_basis / self.quantity if self.quantity > EPS else None

    def to_dict(self) -> dict:
        return {
            "account": self.account,
            "name": self.name,
            "isin": self.isin,
            "quantity": round(self.quantity, 6),
            "avg_cost": round(self.avg_cost, 4) if self.avg_cost is not None else None,
            "cost_basis": round(self.cost_basis, 2),
            "currency": self.currency,
            "instrument_currency": self.instrument_currency or None,
            "last_trade_price": self.last_trade_price,
            "last_trade_date": self.last_trade_date.isoformat() if self.last_trade_date else None,
            **({"warning": "Cost basis incomplete (securities transferred in without purchase value)"} if self.cost_unknown else {}),
            **({"source": "holdings export", "snapshot_date": self.snapshot_date.isoformat(),
                "snapshot_price": self.snapshot_price, "snapshot_value": self.snapshot_value}
               if self.source == "holdings" and self.snapshot_date else {}),
        }


def _purchase_value_in(t: Transaction, account_ccy: str) -> Optional[float]:
    """Nordnet's 'Indkøbsværdi' in the account currency, or None if it is in another currency
    and no exchange rate is given on the row."""
    if not t.purchase_value:
        return None
    if not t.purchase_value_currency or not account_ccy or t.purchase_value_currency == account_ccy:
        return abs(t.purchase_value)
    if t.fx_rate:
        return abs(t.purchase_value) * t.fx_rate
    return None


def _sort_key(t: Transaction):
    # On the same day, outgoing legs of corporate actions/transfers go before incoming ones,
    # so the cost basis can be carried over to the new line.
    out_first = 0 if t.category in ("corporate_action", "security_out") and direction(t.raw_type) == "out" else 1
    return (t.date or date.min, out_first)


def build_positions(txs: list[Transaction]) -> dict[tuple[str, str], Position]:
    """Replay transactions chronologically to get positions and realized gains."""
    currencies = account_currency(txs)
    positions: dict[tuple[str, str], Position] = {}
    # cost carried from an outgoing corporate-action leg to the incoming one (same account + day)
    corp_pool: dict[tuple[str, Optional[date]], float] = defaultdict(float)
    # cost carried from a security transfer out of one account into another (same ISIN + quantity)
    transfer_pool: dict[tuple[str, float], list[float]] = defaultdict(list)

    for t in sorted(active(txs), key=_sort_key):  # stable: keeps file order within a day
        if not t.isin:
            continue
        key = (t.account, t.isin)
        pos = positions.get(key)
        if pos is None:
            pos = positions[key] = Position(account=t.account, isin=t.isin, name=t.security, currency=currencies.get(t.account, ""))
        if t.security:
            pos.name = t.security
        if t.price_currency:
            pos.instrument_currency = t.price_currency

        q = abs(t.quantity) if t.quantity is not None else 0.0
        before = pos.quantity
        avg = pos.cost_basis / before if before > EPS else 0.0

        if t.category == "corporate_action":
            d = direction(t.raw_type)
            new_qty = abs(t.total_quantity) if t.total_quantity is not None else (
                before - q if d == "out" else before + q if d == "in" else before)
            if d == "out" and new_qty <= EPS:
                corp_pool[(t.account, t.date)] += pos.cost_basis  # whole line converted
                pos.cost_basis = 0.0
            elif d == "in" and before <= EPS:
                if (t.account, t.date) in corp_pool:
                    pos.cost_basis += corp_pool.pop((t.account, t.date))
                else:
                    # e.g. a spin-off: new line with no outgoing leg. Nordnet's purchase value is
                    # used when it is in the account currency; otherwise the cost is unknown.
                    pv = _purchase_value_in(t, pos.currency)
                    pos.cost_basis += pv or 0.0
                    pos.cost_unknown = pv is None
            elif d == "out":
                moved = avg * (before - new_qty)
                corp_pool[(t.account, t.date)] += moved
                pos.cost_basis -= moved
            pos.quantity = max(new_qty, 0.0)

        elif t.category in QTY_IN:
            if t.category == "buy":
                if t.amount is not None:
                    cost = abs(t.amount)
                elif t.price is not None:
                    cost = q * t.price * (t.fx_rate or 1.0) + abs(t.fees or 0.0)
                else:
                    cost = 0.0
                    pos.cost_unknown = True
            elif _purchase_value_in(t, pos.currency) is not None:
                cost = _purchase_value_in(t, pos.currency)
            elif t.category == "security_in" and transfer_pool.get((t.isin, round(q, 6))):
                cost = transfer_pool[(t.isin, round(q, 6))].pop(0)  # moved from another own account
            elif t.amount:
                cost = abs(t.amount)
            else:
                cost = 0.0
                pos.cost_unknown = True
            pos.cost_basis += cost
            pos.quantity = before + q
            if t.price:
                pos.last_trade_price, pos.last_trade_date = t.price, t.date

        elif t.category in QTY_OUT:
            sold_cost = avg * min(q, before)
            pos.cost_basis -= sold_cost
            pos.quantity = max(before - q, 0.0)
            if t.category == "security_out" and not t.amount:
                transfer_pool[(t.isin, round(q, 6))].append(sold_cost)
            else:  # sell, redemption, or a security leaving with a cash amount
                proceeds = abs(t.amount) if t.amount is not None else q * (t.price or 0.0) * (t.fx_rate or 1.0)
                pos.realized.append({
                    "date": t.date.isoformat() if t.date else None,
                    "account": t.account,
                    "name": pos.name,
                    "isin": t.isin,
                    "type": t.raw_type,
                    "quantity": q,
                    "price": t.price,
                    "proceeds": round(proceeds, 2),
                    "cost_basis": round(sold_cost, 2),
                    "gain": round(proceeds - sold_cost, 2),
                    "nordnet_result": t.result,
                    "currency": pos.currency,
                    **({"warning": "Sold more than known holding — export may be missing older transactions"} if q > before + EPS else {}),
                })
            if t.price:
                pos.last_trade_price, pos.last_trade_date = t.price, t.date

        # Nordnet's own running quantity is authoritative when present. This also
        # covers splits and other corporate actions: quantity changes, cost basis is kept.
        if t.total_quantity is not None and t.category not in ("dividend", "dividend_tax"):
            pos.quantity = abs(t.total_quantity)

        if pos.quantity <= EPS:
            pos.quantity = 0.0
            pos.cost_basis = 0.0
    return positions


def current_holdings(txs: list[Transaction]) -> list[Position]:
    return sorted(
        (p for p in build_positions(txs).values() if p.quantity > EPS),
        key=lambda p: (p.account, p.name.lower()),
    )


def positions_from_snapshots(snapshots: Iterable[SnapshotHolding]) -> list[Position]:
    out = []
    for h in snapshots:
        if h.quantity <= EPS:
            continue
        cost = h.cost_base
        if cost is None and h.avg_cost is not None and h.currency == h.base_currency:
            cost = h.avg_cost * h.quantity
        value = h.value_base
        if value is None and h.last_price is not None and h.currency == h.base_currency:
            value = h.last_price * h.quantity
        out.append(Position(
            account=h.account, isin=h.isin, name=h.name, quantity=h.quantity,
            cost_basis=cost or 0.0, currency=h.base_currency, instrument_currency=h.currency,
            cost_unknown=cost is None, source="holdings", snapshot_date=h.snapshot_date,
            snapshot_price=h.last_price, snapshot_value=round(value, 2) if value is not None else None,
        ))
    return out


def combined_holdings(txs: list[Transaction], snapshots: list[SnapshotHolding],
                      account: Optional[str] = None) -> list[Position]:
    """Holdings exports win for the accounts they cover; other accounts come from transactions."""
    acc = account.strip().lower() if account else None
    snaps = [h for h in snapshots if not acc or h.account.lower() == acc]
    covered = {h.account for h in snaps}
    tx_positions = current_holdings(filter_txs(txs, account=account))
    from_snaps = positions_from_snapshots(snaps)
    _backfill_isins(from_snaps, [p for p in tx_positions if p.account in covered])
    from_txs = [p for p in tx_positions if p.account not in covered]
    return sorted(from_snaps + from_txs, key=lambda p: (p.account, p.name.lower()))


def _name_tokens(name: str) -> set[str]:
    stop = {"dkk", "eur", "usd", "sek", "nok", "acc", "dist", "ucits", "etf", "index", "indeks", "a/s", "ab", "asa", "b", "a"}
    return {w for w in re.split(r"[^a-z0-9æøåäö]+", name.lower()) if w and w not in stop}


def _backfill_isins(snap_positions: list[Position], tx_positions: list[Position]) -> None:
    """Holdings exports omit the ISIN for some lines (e.g. Nordnet's own funds). Take it from
    the transaction history of the same account when quantity or name clearly matches."""
    for p in snap_positions:
        if p.isin:
            continue
        candidates = [t for t in tx_positions if t.account == p.account]
        match = [t for t in candidates if abs(t.quantity - p.quantity) < 1e-4] or [
            t for t in candidates if _name_tokens(p.name) and _name_tokens(p.name) <= _name_tokens(t.name)]
        if len(match) == 1:
            p.isin = match[0].isin


def realized_gains(txs: list[Transaction], year: Optional[int] = None) -> list[dict]:
    events = [e for p in build_positions(txs).values() for e in p.realized]
    if year:
        events = [e for e in events if e["date"] and e["date"].startswith(str(year))]
    return sorted(events, key=lambda e: e["date"] or "")


def cash_balances(txs: list[Transaction]) -> dict[str, Optional[float]]:
    """Latest 'Saldo' per account. Nordnet's running balance follows the booking date
    (Bogføringsdag), not the trade date, so order by that and then by Id."""
    latest: dict[str, Transaction] = {}
    key = lambda t: (t.booking_date or t.date or date.min, _id_key(t.id))  # noqa: E731
    for t in sorted(active(txs), key=key):
        if t.balance is not None:
            latest[t.account] = t
    return {acc: t.balance for acc, t in latest.items()}


def _id_key(tx_id: str) -> tuple[int, str]:
    return (int(tx_id), "") if tx_id.isdigit() else (0, tx_id)


def _period_key(d: Optional[date], group_by: str) -> str:
    if d is None:
        return "unknown"
    return str(d.year) if group_by == "year" else f"{d.year}-{d.month:02d}"


def dividends(txs: list[Transaction], group_by: str = "instrument") -> dict:
    gross: dict[str, float] = defaultdict(float)
    tax: dict[str, float] = defaultdict(float)
    names: dict[str, str] = {}
    isins: dict[str, str] = {}  # newest ISIN per name (txs are chronological)
    count: Counter = Counter()
    currencies = set()
    for t in active(txs):
        if t.category not in ("dividend", "dividend_tax") or t.amount is None:
            continue
        if group_by == "instrument":
            # group on the name: a split or merger can give the same company a new ISIN
            key = " ".join((t.security or t.isin or "unknown").lower().split())
            names[key] = t.security.strip() or names.get(key, "")
            isins[key] = t.isin or isins.get(key, "")
        else:
            key = _period_key(t.date, group_by)
        if t.category == "dividend":
            gross[key] += t.amount
            count[key] += 1
        else:
            tax[key] += t.amount
        if t.amount_currency:
            currencies.add(t.amount_currency)

    rows = []
    for key in sorted(set(gross) | set(tax)):
        row = {
            "gross": round(gross[key], 2),
            "withholding_tax": round(tax[key], 2),
            "net": round(gross[key] + tax[key], 2),
            "payments": count[key],
        }
        if group_by == "instrument":
            row = {"name": names.get(key), "isin": isins.get(key) or None, **row}
        else:
            row = {"period": key, **row}
        rows.append(row)
    if group_by == "instrument":
        rows.sort(key=lambda r: -r["net"])
    total_gross = sum(gross.values())
    total_tax = sum(tax.values())
    return {
        "group_by": group_by,
        "currency": ", ".join(sorted(currencies)) or None,
        "total_gross": round(total_gross, 2),
        "total_withholding_tax": round(total_tax, 2),
        "total_net": round(total_gross + total_tax, 2),
        "rows": rows,
    }


CASHFLOW_CATEGORIES = ("deposit", "withdrawal", "internal_transfer", "interest", "fee", "tax")


def cashflows(txs: list[Transaction], group_by: str = "year") -> dict:
    """Money in and out per period.

    `net_deposited` counts only money from/to outside Nordnet. Transfers between the user's
    own Nordnet accounts are shown separately as `internal_transfer`; for a single account,
    `net_into_account` = external + internal.
    """
    table: dict[str, dict[str, float]] = defaultdict(lambda: {c: 0.0 for c in CASHFLOW_CATEGORIES})
    for t in active(txs):
        if t.category in CASHFLOW_CATEGORIES and t.amount is not None:
            table[_period_key(t.date, group_by)][t.category] += t.amount

    def finish(vals: dict[str, float]) -> dict:
        ext = vals["deposit"] + vals["withdrawal"]
        return {
            **{c: round(vals[c], 2) for c in CASHFLOW_CATEGORIES},
            "net_deposited": round(ext, 2),
            "net_into_account": round(ext + vals["internal_transfer"], 2),
        }

    totals = {c: 0.0 for c in CASHFLOW_CATEGORIES}
    rows = []
    for period in sorted(table):
        for c in CASHFLOW_CATEGORIES:
            totals[c] += table[period][c]
        rows.append({"period": period, **finish(table[period])})
    return {"group_by": group_by, "totals": finish(totals), "rows": rows}
