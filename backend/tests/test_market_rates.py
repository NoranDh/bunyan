"""Checks seed/market_rates_sa.csv against the seed BOM. The file is a reference only, not used by the engine."""

from __future__ import annotations

import csv
from pathlib import Path

SEED = Path(__file__).resolve().parents[2] / "seed"

def _rows(name: str) -> list[dict]:
    with open(SEED / name, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def _market() -> list[dict]:
    return _rows("market_rates_sa.csv")


def test_every_bom_line_is_covered_once():
    bom_ids = [r["id"] for r in _rows("bom_reference_600m2.csv")]
    assert [m["id"] for m in _market()] == bom_ids


def test_case_study_rates_match_seed_bom():
    bom = {r["id"]: r for r in _rows("bom_reference_600m2.csv")}
    for m in _market():
        assert m["case_study_sar"] == f"{float(bom[m['id']]['rate_sar']):g}", m["id"]


def test_units_match_seed_bom_for_ranged_lines():
    bom = {r["id"]: r for r in _rows("bom_reference_600m2.csv")}
    for m in _market():
        if m["confidence"] != "none":
            assert m["unit"] == bom[m["id"]]["unit"], m["id"]


def test_ranges_only_where_verified_or_derived():
    for m in _market():
        low, high = m["market_low_sar"], m["market_high_sar"]
        if m["check"] == "not_verified":
            assert m["confidence"] == "none" and low == "" and high == "", m["id"]
        else:
            assert m["check"] in {"verified", "derived"}, m["id"]
            assert m["confidence"] in {"medium", "low"}, m["id"]
            assert low != "" and high != "", m["id"]
            assert float(low) <= float(high), m["id"]
            assert m["source"].strip(), m["id"]
            assert m["source_period"].strip() or m["id"] == "M35", m["id"]


