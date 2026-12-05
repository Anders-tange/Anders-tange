import pytest

from nordnet_mcp import portfolio as pf
from nordnet_mcp.holdings import parse_holdings_file
from nordnet_mcp.loader import load_data
from nordnet_mcp.parser import parse_text

# Synthetic files in the layout of Nordnet's holdings exports (made-up accounts and numbers)
STOCKS = (
    "Navn\tValuta\tAntal\tGAK\tI dag %\tSeneste kurs\tBelåningsværdi DKK\tVærdi\tVærdi DKK\tUreal.afkast %\tAfkast DKK\tISIN\tMarket\n"
    "Acme ETF USD Acc\tEUR\t10\t100,5\t0\t120\t7000\t1200\t8952,5\t19,4\t1455\tIE0000000001\tXetra\n"
    "Some US Stock\tUSD\t3\t130\t0\t190,62\t3000\t571,86\t3946,31\t38,74\t1101,9\t\tNew York Stock Exchange\n"
)
FUNDS = (
    "Navn\tValuta\tAntal\tGAK\t1 dag %\tIndre værdi\tBelåningsværdi DKK\tAnskaffelsessum DKK\tVærdi DKK\tUreal.afkast %\tAfkast DKK\n"
    "House Fund Indeks\tDKK\t50,5\t99\t1,2\t150\t5000\t5000\t7575\t51,5\t2575\n"
)
TX = (
    "Id\tBogføringsdag\tHandelsdag\tValørdag\tDepot\tTransaktionstype\tVærdipapirer\tISIN\tAntal\tKurs\tRente\t"
    "Samlede afgifter\tValuta\tBeløb\tValuta\tIndkøbsværdi\tValuta\tResultat\tValuta\tTotalt antal\tSaldo\t"
    "Vekslingskurs\tTransaktionstekst\tMakuleringsdato\tNotanummer\tVerifikationsnummer\tKurtage\tValuta\tMiddelkurs\tOprindelig rente\n"
    "5\t2024-03-01\t2024-03-01\t2024-03-01\t11111111\tHÆVNING\t\t\t\t\t\t\t\t-3000\tDKK\t\t\t\t\t\t0\t\tInternal to 22222222\t\t\t\t\t\t\t\n"
    "4\t2024-02-01\t2024-02-01\t2024-02-01\t11111111\tINDSÆTTELSE\t\t\t\t\t\t\t\t1000\tDKK\t\t\t\t\t\t3000\t\tInternal from 22222222\t\t\t\t\t\t\t\n"
    "3\t2024-01-20\t2024-01-20\t2024-01-20\t11111111\tKØBT\tHouse Fund Index DKK\tDK0000000009\t50,5\t99,0099\t0\t0\tDKK\t-5000\tDKK\t5000\tDKK\t0\tDKK\t50,5\t2000\t\t\t\t\t\t\t\t\t\n"
    "2\t2024-01-10\t2024-01-10\t2024-01-10\t11111111\tINDBETALING\t\t\t\t\t\t\t\t7000\tDKK\t\t\t\t\t\t7000\t\tFROM BANK\t\t\t\t\t\t\t\n"
    "1\t2024-01-05\t2024-01-05\t2024-01-05\t11111111\tHÆVNING\t\t\t\t\t\t\t\t-0\tDKK\t\t\t\t\t\t0\t\tUdbetaling til konto\t\t\t\t\t\t\t\n"
)


@pytest.fixture
def folder(tmp_path):
    (tmp_path / "Aktietabel_Nordnet_kontonummer_22222222_2026-12-01.csv").write_bytes(STOCKS.encode("utf-16"))
    (tmp_path / "Fondstabel_Nordnet_kontonummer_11111111_2026-12-01.csv").write_bytes(FUNDS.encode("utf-16"))
    (tmp_path / "transactions-and-notes-export.csv").write_bytes(TX.encode("utf-16"))
    return tmp_path


def test_parse_stock_table(folder):
    rows = parse_holdings_file(folder / "Aktietabel_Nordnet_kontonummer_22222222_2026-12-01.csv")
    acme, us = rows
    assert acme.account == "22222222" and acme.kind == "stocks" and str(acme.snapshot_date) == "2026-12-01"
    assert acme.isin == "IE0000000001" and acme.currency == "EUR" and acme.base_currency == "DKK"
    assert acme.value_base == 8952.5 and acme.cost_base == pytest.approx(8952.5 - 1455)
    assert us.isin == "" and us.key == "Some US Stock"


def test_parse_fund_table(folder):
    [fund] = parse_holdings_file(folder / "Fondstabel_Nordnet_kontonummer_11111111_2026-12-01.csv")
    assert fund.kind == "funds" and fund.quantity == 50.5 and fund.cost_base == 5000 and fund.last_price == 150


def test_loader_reads_both_kinds_and_keeps_newest_snapshot(folder):
    older = STOCKS.replace("\t10\t", "\t1\t")
    (folder / "Aktietabel_Nordnet_kontonummer_22222222_2026-11-01.csv").write_bytes(older.encode("utf-16"))
    ds = load_data(folder)
    status = {r["file"]: r["status"] for r in ds.report}
    assert status["Aktietabel_Nordnet_kontonummer_22222222_2026-11-01.csv"] == "superseded"
    assert len(ds.txs) == 5 and len(ds.snapshots) == 3
    assert {h.quantity for h in ds.snapshots if h.isin == "IE0000000001"} == {10}


def test_combined_holdings_snapshot_wins_and_isin_backfilled(folder):
    ds = load_data(folder)
    pos = {p.name: p for p in pf.combined_holdings(ds.txs, ds.snapshots)}
    assert set(pos) == {"Acme ETF USD Acc", "Some US Stock", "House Fund Indeks"}
    fund = pos["House Fund Indeks"]
    assert fund.source == "holdings" and fund.snapshot_value == 7575
    assert fund.isin == "DK0000000009"  # taken from the transaction export (same quantity)
    assert pos["Some US Stock"].isin == "" and pos["Some US Stock"].price_key == "Some US Stock"


def test_internal_transfers_are_not_deposits(folder):
    ds = load_data(folder)
    cats = {t.id: t.category for t in ds.txs}
    assert cats["5"] == "internal_transfer" and cats["4"] == "internal_transfer" and cats["2"] == "deposit"
    flows = pf.cashflows(ds.txs)["totals"]
    assert flows["net_deposited"] == 7000
    assert flows["internal_transfer"] == -2000
    assert flows["net_into_account"] == 5000


def test_internal_regex_needs_the_phrase():
    tx_header = TX.splitlines()[0] + "\n"
    row = "9\t2024-01-05\t2024-01-05\t2024-01-05\t1\tINDBETALING\t\t\t\t\t\t\t\t100\tDKK\t\t\t\t\t\t100\t\tInternational bank\t\t\t\t\t\t\t\n"
    [t] = parse_text(tx_header + row)
    assert t.category == "deposit"


DK_HEADER = TX.splitlines()[0] + "\n"


def _dk_row(id, booked, traded, acc, typ, amount="", saldo="", text="", sec="", isin="", qty="", total="",
            pv="", pv_ccy=""):
    cells = [str(id), booked, traded, traded, acc, typ, sec, isin, qty, "", "", "", "", amount, "DKK" if amount else "",
             pv, pv_ccy, "", "", total, saldo, "", text, "", "", "", "", "", "", ""]
    return "\t".join(cells) + "\n"


def test_ask_tax_topup_from_own_account_is_internal_and_tax_kept():
    txs = parse_text(DK_HEADER
        + _dk_row(1, "2025-02-17", "2025-02-17", "222", "AFKASTSKAT ASK", "-1500", "-300")
        + _dk_row(2, "2025-02-26", "2025-02-26", "111", "HÆVNING", "-1500", "0", "Internal to 222")
        + _dk_row(3, "2025-02-26", "2025-02-26", "222", "SKATTEINDBETALING ASK", "1500", "1200", "Internal from 111")
        + _dk_row(4, "2025-02-20", "2025-02-20", "111", "INDBETALING", "1500", "1500", "FROM BANK"))
    flows = pf.cashflows(txs)["totals"]
    assert flows["tax"] == -1500 and flows["internal_transfer"] == 0 and flows["net_deposited"] == 1500


def test_cash_balance_follows_booking_date_not_trade_date():
    txs = parse_text(DK_HEADER
        + _dk_row(10, "2026-10-08", "2026-10-05", "222", "UDBYTTE", "5", "100")
        + _dk_row(11, "2026-10-29", "2026-10-02", "222", "UDBYTTE", "3", "103"))
    txs.sort(key=lambda t: t.date)
    assert pf.cash_balances(txs) == {"222": 103}


def test_spin_off_in_foreign_currency_marks_cost_unknown():
    txs = parse_text(DK_HEADER
        + _dk_row(1, "2026-01-01", "2026-01-01", "222", "INDBETALING", "100", "100")  # makes DKK the account currency
        + _dk_row(2, "2026-04-23", "2026-04-23", "222", "FISSION INDLÆG", "0", "0", "Spin-off",
                  "NewCo", "NO0000000007", "10", "10", "465,12", "NOK"))
    [p] = pf.current_holdings(txs)
    assert p.quantity == 10 and p.cost_unknown and p.cost_basis == 0
