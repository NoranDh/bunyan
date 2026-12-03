"""Live Gemini checks. Skipped unless GEMINI_MODE is apikey or vertex, so normal test runs never call the API.

Run once credentials and model access are in place:
    set GEMINI_MODE=vertex  (or apikey) and the matching variables, then pytest tests/test_gemini_live.py
"""

from __future__ import annotations

import pytest

from app.ai.gemini import GeminiClient
from app.ai.intake import run_intake
from app.config import settings

pytestmark = pytest.mark.skipif(
    settings.gemini_mode == "mock",
    reason="Live Gemini tests are off in mock mode",
)

DEMO_TEXT = "فيلا دورين وملحق ٦٠٠ متر في جدة، أرض ٥٠٠ متر، تشطيب عادي، الميزانية ٢٫٧ مليون"


@pytest.fixture(scope="module")
def llm() -> GeminiClient:
    return GeminiClient(
        mode=settings.gemini_mode,
        model=settings.gemini_model,
        api_key=settings.gemini_api_key,
        project=settings.gcp_project,
        region=settings.gcp_region,
    )


def test_intake_reaches_gemini_and_engine_still_computes(llm: GeminiClient) -> None:
    result = run_intake(DEMO_TEXT, llm)
    assert result.source == "gemini", result.note
    assert result.missing_fields == []
    # The model reads the text; the engine computes the numbers.
    assert result.estimate is not None
    assert result.estimate.total_incl_vat_sar == 2_656_500


def test_soil_report_is_flagged_as_a_blocker(llm: GeminiClient) -> None:
    result = run_intake(DEMO_TEXT, llm)
    blockers = [m.item for m in result.missing_info if m.severity == "blocker"]
    assert "soil_investigation" in blockers
