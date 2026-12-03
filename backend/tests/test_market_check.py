"""Market check: keeps MARKET_RANGES in sync with seed/market_rates_sa.csv and checks the reference estimate."""

from __future__ import annotations

import csv
from pathlib import Path

import pytest

from app.engine.estimate import estimate
from app.engine.market import MARKET_RANGES, check_bom, check_line
from app.models import ProjectInput

SEED = Path(__file__).resolve().parents[2] / "seed"

AHMED = ProjectInput(
    built_up_area_m2=600,
    plot_area_m2=500,
    floors=2,
    has_roof_annex=True,
    has_basement=False,
    finish_level="standard",
    city="Jeddah",
)

# Case-study rates against the verified or derived ranges.
ABOVE = {"M01", "M02", "M03", "M04", "M10", "M19", "M23", "M24", "M35"}
BELOW = {"M28"}
WITHIN = {"M05", "M11", "M15", "M17"}


def _ranged_rows() -> list[dict]:
    with open(SEED / "market_rates_sa.csv", encoding="utf-8", newline="") as f:
        return [r for r in csv.DictReader(f) if r["confidence"] != "none"]


def test_ranges_match_csv():
    rows = _ranged_rows()
    assert set(MARKET_RANGES) == {r["id"] for r in rows}
    for r in rows:
        m = MARKET_RANGES[r["id"]]
        assert m.unit == r["unit"], r["id"]
        assert m.low_sar == pytest.approx(float(r["market_low_sar"])), r["id"]
        assert m.high_sar == pytest.approx(float(r["market_high_sar"])), r["id"]
        assert m.confidence == r["confidence"], r["id"]


def test_reference_estimate_statuses():
    checks = {c.id: c for c in check_bom(estimate(AHMED).bom_lines)}
    assert {i for i, c in checks.items() if c.status == "above"} == ABOVE
    assert {i for i, c in checks.items() if c.status == "below"} == BELOW
    assert {i for i, c in checks.items() if c.status == "within"} == WITHIN
    assert {i for i, c in checks.items() if c.status == "no_data"} == set(checks) - ABOVE - BELOW - WITHIN


def test_totals_are_not_changed_by_the_check():
    est = estimate(AHMED)
    check_bom(est.bom_lines)
    assert est.total_incl_vat_sar == 2_656_500
    assert est.materials_total_sar == 1_282_790


def test_range_edges_are_within():
    assert check_line("M15", "set", 1000).status == "within"
    assert check_line("M15", "set", 2000).status == "within"


def test_above_and_below_report_the_gap():
    above = check_line("M23", "set", 3600)  # high is 1800
    assert above.status == "above"
    assert above.gap_pct == pytest.approx(1.0)
    below = check_line("M28", "m", 13.08)  # low is 26.16
    assert below.status == "below"
    assert below.gap_pct == pytest.approx(-0.5)


def test_unit_mismatch_is_not_compared():
    check = check_line("M01", "t", 320)  # public price is per m³
    assert check.status == "unit_mismatch"
    assert check.gap_pct is None


def test_no_public_data():
    check = check_line("M06", "m³", 65)
    assert check.status == "no_data"
    assert check.low_sar is None and check.source is None


def test_override_is_checked_like_any_rate():
    inp = AHMED.model_copy(update={"rate_overrides": {"M24": 2000}})
    checks = {c.id: c for c in check_bom(estimate(inp).bom_lines)}
    assert checks["M24"].status == "within"
    assert checks["M24"].rate_sar == 2000
