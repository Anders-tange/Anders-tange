"""Parse Nordnet holdings exports ("Aktietabel" / "Fondstabel").

These are exported from the portfolio overview (Min oversigt / Depot -> Eksporter) and
contain one row per position with quantity, average cost (GAK), latest price, value and
unrealised return. Nordnet puts the account number and date in the file name, e.g.
``Aktietabel_Nordnet_kontonummer_12345678_2026-12-05.csv``.
"""

from __future__ import annotations

import csv
import io
import re
from dataclasses import dataclass
from datetime import date, datetime
from pathlib import Path
from typing import Optional

from .parser import ParseError, _detect_delimiter, _norm, decode_bytes, detect_decimal, parse_number

ISIN_RE = re.compile(r"^[A-Z]{2}[A-Z0-9]{9}[0-9]$")

_ALIASES: dict[str, tuple[str, ...]] = {
    "name": ("navn", "namn", "nimi", "name"),
    "currency": ("valuta", "valuutta", "currency"),
    "quantity": ("antal", "antall", "määrä", "kpl", "quantity"),
    "avg_cost": ("gak", "gav", "snittkurs", "keskihinta", "avg. price", "average price"),
    "last_price": ("seneste kurs", "senaste kurs", "siste kurs", "viimeisin", "indre værdi", "indre verdi",
                   "nav", "last price", "latest price"),
    "value": ("værdi", "värde", "verdi", "arvo", "value", "market value"),
    "day_pct": ("i dag %", "1 dag %", "idag %", "i dag%", "today %", "1 day %"),
    "unrealized_pct": ("ureal.afkast %", "ureal. afkast %", "oreal. avkastning %", "orealiserad avkastning %",
                       "ureal. avkastning %", "tuotto %", "unrealised return %", "unrealized return %"),
    "isin": ("isin",),
    "market": ("market", "marked", "marknad", "markkina", "exchange"),
}
_LOOKUP = {a: k for k, aliases in _ALIASES.items() for a in aliases}

# Columns with the account's base currency in the header, e.g. "Værdi DKK", "Afkast DKK"
_BASE_PATTERNS = {
    "value_base": re.compile(r"^(værdi|värde|verdi|arvo|value) ([a-z]{3})$"),
    "cost_base": re.compile(r"^(anskaffelsessum|anskaffningsvärde|anskaffelsesverdi|hankinta-arvo|acquisition value|cost) ([a-z]{3})$"),
    "gain_base": re.compile(r"^(afkast|avkastning|tuotto|return|gain) ([a-z]{3})$"),
    "loan_value_base": re.compile(r"^(belåningsværdi|belåningsvärde|belåningsverdi|lainoitusarvo|collateral value) ([a-z]{3})$"),
}

_ACCOUNT_RE = re.compile(r"(?:kontonummer|kontonumm?er|account(?:number)?|depot|depå)[_\- ]?(\d{5,})", re.I)
_DATE_RE = re.compile(r"(\d{4}-\d{2}-\d{2})")


@dataclass
class SnapshotHolding:
    account: str
    snapshot_date: date
    kind: str  # "stocks" / "funds" / "holdings"
    name: str
    isin: str
    market: str
    currency: str  # instrument currency
    base_currency: str  # account currency (from "Værdi DKK")
    quantity: float
    avg_cost: Optional[float]  # GAK, instrument currency
    last_price: Optional[float]  # instrument currency, as of snapshot
    value: Optional[float]  # instrument currency
    value_base: Optional[float]
    cost_base: Optional[float]
    gain_base: Optional[float]
    unrealized_pct: Optional[float]
    day_pct: Optional[float]
    source_file: str

    @property
    def key(self) -> str:
        """Price lookup key: the ISIN when there is one, otherwise the name."""
        return self.isin or self.name


def is_isin(value: str) -> bool:
    return bool(ISIN_RE.match((value or "").strip().upper()))


def map_headers(headers: list[str]) -> tuple[dict[int, str], Optional[str]]:
    mapping: dict[int, str] = {}
    base_ccy: Optional[str] = None
    for idx, header in enumerate(headers):
        key = _norm(header)
        for field, pattern in _BASE_PATTERNS.items():
            m = pattern.match(key)
            if m and field not in mapping.values():
                mapping[idx] = field
                base_ccy = base_ccy or m.group(2).upper()
                break
        else:
            field = _LOOKUP.get(key)
            if field and field not in mapping.values():
                mapping[idx] = field
    return mapping, base_ccy


def looks_like_holdings(headers: list[str]) -> bool:
    mapping, _ = map_headers(headers)
    fields = set(mapping.values())
    return {"name", "quantity"} <= fields and bool(fields & {"avg_cost", "value_base", "cost_base", "gain_base"})


def meta_from_filename(path: Path) -> tuple[Optional[str], Optional[date], str]:
    stem = path.stem
    acc = _ACCOUNT_RE.search(stem)
    d = _DATE_RE.search(stem)
    snapshot_date = None
    if d:
        try:
            snapshot_date = date.fromisoformat(d.group(1))
        except ValueError:
            snapshot_date = None
    low = stem.lower()
    kind = "funds" if "fond" in low else "stocks" if ("aktie" in low or "stock" in low) else "holdings"
    return (acc.group(1) if acc else None), snapshot_date, kind


def parse_holdings_text(text: str, path: Path) -> list[SnapshotHolding]:
    lines = text.splitlines()
    if not lines:
        return []
    rows = list(csv.reader(io.StringIO(text), delimiter=_detect_delimiter(lines[0])))
    headers = rows[0]
    if not looks_like_holdings(headers):
        raise ParseError(f"{path.name}: not a Nordnet holdings export. Headers seen: {headers[:12]}")
    mapping, base_ccy = map_headers(headers)
    account, snapshot_date, kind = meta_from_filename(path)
    if snapshot_date is None:
        snapshot_date = datetime.fromtimestamp(path.stat().st_mtime).date() if path.exists() else date.today()
    num_idx = [i for i, f in mapping.items() if f not in ("name", "currency", "isin", "market")]
    decimal = detect_decimal([r[i] for r in rows[1:] for i in num_idx if i < len(r)])

    out: list[SnapshotHolding] = []
    for row in rows[1:]:
        if not any(c.strip() for c in row):
            continue
        rec = {f: row[i].strip() for i, f in mapping.items() if i < len(row)}

        def num(f: str) -> Optional[float]:
            return parse_number(rec.get(f, ""), decimal)

        qty = num("quantity")
        if not rec.get("name") or qty is None:
            continue
        value_base, gain_base, cost_base = num("value_base"), num("gain_base"), num("cost_base")
        if cost_base is None and value_base is not None and gain_base is not None:
            cost_base = value_base - gain_base
        if cost_base is None and value_base is not None and num("value") and num("avg_cost") is not None:
            fx = value_base / num("value")
            cost_base = num("avg_cost") * qty * fx
        isin = rec.get("isin", "").upper()
        out.append(SnapshotHolding(
            account=account or "ukendt",
            snapshot_date=snapshot_date,
            kind=kind,
            name=rec["name"].strip(),
            isin=isin if is_isin(isin) else "",
            market=rec.get("market", ""),
            currency=rec.get("currency", "").upper(),
            base_currency=base_ccy or "",
            quantity=qty,
            avg_cost=num("avg_cost"),
            last_price=num("last_price"),
            value=num("value"),
            value_base=value_base,
            cost_base=cost_base,
            gain_base=gain_base,
            unrealized_pct=num("unrealized_pct"),
            day_pct=num("day_pct"),
            source_file=str(path),
        ))
    return out


def parse_holdings_file(path: Path) -> list[SnapshotHolding]:
    return parse_holdings_text(decode_bytes(path.read_bytes()), path)
