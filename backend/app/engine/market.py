"""Public market price check for BOM lines. Pure data and pure functions, no I/O.

Ranges are copied from seed/market_rates_sa.csv. tests/test_market_check.py keeps the two in sync.
The check only reports; it never changes an estimate's rates or totals.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

Status = Literal["within", "below", "above", "unit_mismatch", "no_data"]


@dataclass(frozen=True)
class MarketRange:
    unit: str  # unit the public price is quoted in (may differ from the BOM unit)
    low_sar: float
    high_sar: float
    confidence: str  # "medium" (official or mill data) or "low" (retail, guides, proxies)
    source: str  # short label; the full links are in seed/market_rates_sa.csv


MARKET_RANGES: dict[str, MarketRange] = {
    "M01": MarketRange("m³", 199.04, 228.30, "medium", "GASTAT via Amlak, Feb 2026"),
    "M02": MarketRange("t", 2900, 2900, "medium", "Hadeed list price CPT ex-VAT, May 2026"),
    "M03": MarketRange("pc", 1.65, 1.73, "medium", "Turner & Townsend 2025; iBuild Sep 2026"),
    "M04": MarketRange("bag", 15.81, 15.81, "medium", "SCA price table, May 2026 (black cement, 50 kg)"),
    "M05": MarketRange("m³", 38.06, 77.16, "low", "SCA sand table, May 2026 (category range, not washed sand)"),
    "M10": MarketRange("m²", 3.38, 4.77, "low", "SCA gypsum price + plaster coverage (derived, material only)"),
    "M11": MarketRange("m²", 31, 150, "low", "Saudi Ceramics; Jeddah guide 2026"),
    "M15": MarketRange("set", 1000, 2000, "low", "Door price + installation (2026 guide, derived)"),
    "M17": MarketRange("m²", 325, 740, "low", "Qusoor Al-Sultan 2026 (Makkah)"),
    "M19": MarketRange("set", 458, 1256, "low", "Saudi Ceramics listings, toilet + basin (derived)"),
    "M23": MarketRange("set", 250, 1800, "low", "Kanzotech pump guide, Jul 2026"),
    "M24": MarketRange("set", 250, 2500, "low", "YouMats water tank guide, Mar 2026"),
    "M28": MarketRange("m", 26.16, 54.17, "medium", "Amlak summary of SCA data, May 2026"),
    "M35": MarketRange("lot", 8000, 18000, "low", "Fyind gate directory (undated)"),
}


@dataclass(frozen=True)
class MarketCheck:
    id: str
    status: Status
    rate_sar: float
    low_sar: float | None
    high_sar: float | None
    gap_pct: float | None  # how far outside the range, e.g. 0.25 = 25% above the high
    confidence: str | None
    source: str | None


def check_line(line_id: str, unit: str, rate_sar: float) -> MarketCheck:
    """Compare one BOM line's rate (per BOM unit) with its public range."""
    market = MARKET_RANGES.get(line_id)
    if market is None:
        return MarketCheck(line_id, "no_data", rate_sar, None, None, None, None, None)

    common = dict(
        id=line_id,
        rate_sar=rate_sar,
        low_sar=market.low_sar,
        high_sar=market.high_sar,
        confidence=market.confidence,
        source=market.source,
    )
    if unit != market.unit:
        return MarketCheck(status="unit_mismatch", gap_pct=None, **common)
    if rate_sar > market.high_sar:
        return MarketCheck(status="above", gap_pct=rate_sar / market.high_sar - 1, **common)
    if rate_sar < market.low_sar:
        return MarketCheck(status="below", gap_pct=rate_sar / market.low_sar - 1, **common)
    return MarketCheck(status="within", gap_pct=0.0, **common)


def check_bom(bom_lines) -> list[MarketCheck]:
    """Check every BOM line of an Estimate (duck-typed: needs id, unit, rate_sar)."""
    return [check_line(line.id, line.unit, line.rate_sar) for line in bom_lines]
