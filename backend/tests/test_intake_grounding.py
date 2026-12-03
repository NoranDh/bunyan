"""Intake keeps only the values the text supports. Fake model; no API calls."""

from __future__ import annotations

from types import SimpleNamespace
from typing import Any

from app.ai.gemini import GeminiClient
from app.ai.intake import ExtractedSpecs, run_intake

TEXT = "Two-floor villa, 600 m2 built-up on a 500 m2 plot, standard finish, Jeddah."


class FakeModels:
    def __init__(self, text: str) -> None:
        self._text = text

    def generate_content(self, **_: Any) -> SimpleNamespace:
        return SimpleNamespace(text=self._text)


def llm_returning(specs: ExtractedSpecs) -> GeminiClient:
    llm = GeminiClient(mode="apikey", model="test-model", api_key="test-key")
    llm._client = SimpleNamespace(models=FakeModels(specs.model_dump_json()))
    return llm


def base(**overrides: Any) -> ExtractedSpecs:
    values: dict[str, Any] = dict(
        built_up_area_m2=600, plot_area_m2=500, floors=2, city="Jeddah", finish_level="standard"
    )
    values.update(overrides)
    return ExtractedSpecs(**values)


def test_supported_values_are_kept_and_estimate_runs() -> None:
    result = run_intake(TEXT, llm_returning(base()))
    assert result.source == "gemini"
    assert result.extracted["plot_area_m2"] == 500
    assert result.estimate is not None
    assert result.note is None


def test_number_not_in_text_is_dropped_and_blocks_estimate() -> None:
    result = run_intake(TEXT, llm_returning(base(plot_area_m2=400)))
    assert "plot_area_m2" not in result.extracted
    assert "plot_area_m2" in result.missing_fields
    assert result.estimate is None
    assert result.note is not None and "plot_area_m2" in result.note


def test_document_claim_without_supporting_words_is_not_counted() -> None:
    result = run_intake(TEXT, llm_returning(base(documents_mentioned=["soil_investigation"])))
    assert any(m.item == "soil_investigation" for m in result.missing_info)


def test_document_claim_with_supporting_words_is_counted() -> None:
    text = TEXT + " The soil report is ready."
    result = run_intake(text, llm_returning(base(documents_mentioned=["soil_investigation"])))
    assert not any(m.item == "soil_investigation" for m in result.missing_info)


def test_budget_stated_in_millions_is_kept() -> None:
    text = TEXT + " Budget 2.7 million."
    result = run_intake(text, llm_returning(base(budget_incl_vat_sar=2_700_000)))
    assert result.extracted["budget_incl_vat_sar"] == 2_700_000


def test_budget_not_in_text_is_dropped() -> None:
    text = TEXT + " Budget 2.7 million."
    result = run_intake(text, llm_returning(base(budget_incl_vat_sar=2_500_000)))
    assert "budget_incl_vat_sar" not in result.extracted


def test_basement_without_mention_is_dropped_and_defaults_to_false() -> None:
    result = run_intake(TEXT, llm_returning(base(has_basement=True)))
    assert "has_basement" not in result.extracted
    assert "has_basement = false" in result.assumed_defaults
