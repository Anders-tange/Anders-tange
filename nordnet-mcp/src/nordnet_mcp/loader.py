"""Load everything in the data folder: transaction exports and holdings exports."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from pathlib import Path

from .holdings import SnapshotHolding, parse_holdings_file
from .parser import ParseError, Transaction, _id_sort_key, parse_file


@dataclass
class DataSet:
    txs: list[Transaction] = field(default_factory=list)
    snapshots: list[SnapshotHolding] = field(default_factory=list)  # latest file per account + kind
    report: list[dict] = field(default_factory=list)

    @property
    def empty(self) -> bool:
        return not self.txs and not self.snapshots


def load_data(directory: Path) -> DataSet:
    """Read every *.csv / *.txt in `directory`.

    Transaction exports are merged and de-duplicated on Nordnet's Id. For holdings exports
    (Aktietabel / Fondstabel) only the newest file per account and kind is used.
    """
    seen: dict[tuple[str, str], Transaction] = {}
    latest: dict[tuple[str, str], tuple[date, list[SnapshotHolding], str]] = {}
    report: list[dict] = []
    files = sorted(p for p in directory.glob("*") if p.suffix.lower() in (".csv", ".txt") and p.is_file())
    for path in files:
        try:
            txs = parse_file(path)
        except ParseError as tx_error:
            try:
                rows = parse_holdings_file(path)
            except ParseError:
                report.append({"file": path.name, "status": "skipped", "reason": str(tx_error)})
                continue
            except Exception as exc:  # noqa: BLE001
                report.append({"file": path.name, "status": "error", "reason": f"{type(exc).__name__}: {exc}"})
                continue
            if not rows:
                report.append({"file": path.name, "status": "skipped", "reason": "holdings export with no rows"})
                continue
            first = rows[0]
            key = (first.account, first.kind)
            report.append({"file": path.name, "status": "ok", "type": "holdings", "kind": first.kind,
                           "account": first.account, "date": first.snapshot_date.isoformat(), "rows": len(rows)})
            if key not in latest or first.snapshot_date >= latest[key][0]:
                if key in latest:
                    _mark_superseded(report, latest[key][2])
                latest[key] = (first.snapshot_date, rows, path.name)
            else:
                report[-1]["status"] = "superseded"
            continue
        except Exception as exc:  # noqa: BLE001 - report and continue with other files
            report.append({"file": path.name, "status": "error", "reason": f"{type(exc).__name__}: {exc}"})
            continue
        new = 0
        for tx in txs:
            k = (tx.account, tx.id)
            if k not in seen:
                seen[k] = tx
                new += 1
        report.append({"file": path.name, "status": "ok", "type": "transactions", "rows": len(txs), "new_rows": new})

    txs = sorted(seen.values(), key=lambda t: (t.date or date.min, _id_sort_key(t.id)))
    snapshots = [h for _, rows, _ in latest.values() for h in rows]
    return DataSet(txs=txs, snapshots=snapshots, report=report)


def _mark_superseded(report: list[dict], filename: str) -> None:
    for r in report:
        if r["file"] == filename:
            r["status"] = "superseded"
