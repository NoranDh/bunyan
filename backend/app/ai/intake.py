"""Intake: free text (and optionally a spec PDF) -> ProjectInput fields + missing information.

Division of labour:
- Gemini reads the text and says which documents the user mentioned.
- Python decides what is missing (fixed checklist), what the engine still needs, and runs the estimate.
"""

from __future__ import annotations

import re
from typing import Literal

from pydantic import BaseModel, Field, ValidationError

from app.ai.gemini import GeminiClient
from app.engine.estimate import estimate
from app.models import IntakeResult, MissingInfo, ProjectInput

# Documents that must be checked on every intake (CLAUDE.md). The seed's three
# intake blockers/highs are soil, electrical load schedule and windows.
CHECKLIST: tuple[tuple[str, str, str, str, str], ...] = (
    # key, Arabic label, severity, why it matters
    ("soil_investigation", "تقرير فحص التربة", "blocker",
     "Foundation design and bearing capacity depend on the soil report."),
    ("electrical_load_schedule", "جدول الأحمال الكهربائية", "blocker",
     "The electrical scope and supply connection cannot be priced without it."),
    ("window_door_specs", "مواصفات النوافذ والأبواب", "high",
     "Windows and doors are priced from their specification; without it the price is only an allowance."),
    ("structural_drawings", "المخططات الإنشائية المعتمدة", "high",
     "Structural quantities (concrete and steel) are checked against approved drawings."),
    ("mep_drawings", "مخططات الكهروميكانيك", "high",
     "Plumbing, electrical and HVAC routes are needed before the MEP first fix."),
    ("building_permit_status", "حالة رخصة البناء", "high",
     "Site work cannot start before the building permit is issued."),
    ("finish_schedule", "جدول التشطيبات", "medium",
     "Finish choices set the architectural rates and the tiling and paint quantities."),
)
_KNOWN_KEYS = {key for key, *_ in CHECKLIST}
_REQUIRED_NUMBERS = ("built_up_area_m2", "plot_area_m2", "floors")
# Numbers the model returns must appear in the text. Lowercase words that show a document
# or basement is mentioned; the model's claim alone is not enough.
_DOC_WORDS: dict[str, tuple[str, ...]] = {
    "soil_investigation": ("soil", "geotechn", "تربة", "جيوتقني"),
    "electrical_load_schedule": ("electrical load", "load schedule", "جدول الأحمال", "جدول الاحمال"),
    "window_door_specs": ("window", "door", "نوافذ", "أبواب", "ابواب"),
    "structural_drawings": ("structural", "إنشائي", "انشائي"),
    "mep_drawings": ("mep", "mechanical", "كهروميكانيك"),
    "building_permit_status": ("permit", "رخصة", "رخصه"),
    "finish_schedule": ("finish schedule", "finishes schedule", "جدول التشطيب"),
}
_BASEMENT_WORDS = ("basement", "قبو", "بدروم", "سرداب")
_ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", "01234567890123456789")


class ExtractedSpecs(BaseModel):
    """What Gemini may return. Every field is optional because the text may be silent."""

    built_up_area_m2: int | None = None
    plot_area_m2: int | None = None
    floors: int | None = Field(default=None, description="Above-ground levels, ground = 1")
    has_roof_annex: bool | None = None
    has_basement: bool | None = None
    finish_level: Literal["economy", "standard", "premium"] | None = None
    city: str | None = None
    budget_incl_vat_sar: int | None = None
    documents_mentioned: list[str] = Field(
        default_factory=list,
        description=f"Only these keys, if the text says the document exists: {sorted(_KNOWN_KEYS)}",
    )


INTAKE_PROMPT = """You extract building specifications from a Saudi homeowner's description.
Return only the JSON fields requested.
- Copy each number exactly as the text states it. Never derive a value from another value.
- Use null for anything the text does not state. Do not guess finish level, basement or city.
- Set has_basement to true only if the text mentions a basement.
- Put a document key in documents_mentioned only if the text names that document and says it exists.
- Convert Arabic-Indic digits and spoken amounts (for example "٢٫٧ مليون" = 2700000) to integers.
Allowed document keys: {keys}.

Text:
{text}
"""


def _mock_intake(text: str) -> ExtractedSpecs:
    """Fixture for the reference sentence used in the demo; anything else extracts nothing."""
    if "600" in text or "٦٠٠" in text:
        return ExtractedSpecs(
            built_up_area_m2=600,
            plot_area_m2=500,
            floors=2,
            has_roof_annex=True,
            finish_level="standard",
            city="Jeddah",
            budget_incl_vat_sar=2_700_000,
            documents_mentioned=[],
        )
    return ExtractedSpecs()


def _budget_in_text(value: int, plain: str) -> bool:
    """True if the text states the budget as a full number or as 'N million'."""
    normalized = plain.replace("٫", ".").replace(",", "").lower()
    if str(value) in normalized:
        return True
    millions = f"{value / 1_000_000:g}"
    return bool(re.search(rf"(?<![\d.]){re.escape(millions)}(?!\d)", normalized)) and bool(
        re.search(r"million|مليون", normalized)
    )


def _ground(extracted: ExtractedSpecs, text: str) -> tuple[ExtractedSpecs, list[str]]:
    """Drop model values the text does not support. Returns the cleaned specs and what was dropped."""
    plain = text.translate(_ARABIC_DIGITS)
    numbers = {int(tok) for tok in re.findall(r"\d+", plain)}
    lowered = plain.lower()
    dropped: list[str] = []
    update: dict[str, object] = {}

    for name in ("built_up_area_m2", "plot_area_m2", "floors"):
        value = getattr(extracted, name)
        if value is not None and value not in numbers:
            update[name] = None
            dropped.append(name)

    if extracted.budget_incl_vat_sar is not None and not _budget_in_text(extracted.budget_incl_vat_sar, plain):
        update["budget_incl_vat_sar"] = None
        dropped.append("budget_incl_vat_sar")

    if extracted.has_basement and not any(word in lowered for word in _BASEMENT_WORDS):
        update["has_basement"] = None
        dropped.append("has_basement")

    documents = [
        d for d in extracted.documents_mentioned
        if d in _KNOWN_KEYS and any(word in lowered for word in _DOC_WORDS.get(d, ()))
    ]
    update["documents_mentioned"] = documents
    return extracted.model_copy(update=update), dropped


def run_intake(text: str, llm: GeminiClient, pdf: bytes | None = None) -> IntakeResult:
    extracted = llm.structured(
        prompt=INTAKE_PROMPT.format(keys=sorted(_KNOWN_KEYS), text=text.strip()),
        schema=ExtractedSpecs,
        mock=lambda: _mock_intake(text),
        pdf=pdf,
    )
    note: str | None = None
    if extracted is None:
        extracted = ExtractedSpecs()
        note = "AI is unavailable. Enter the values in the form; the checklist still applies."
        source = "unavailable"
    else:
        source = "mock" if llm.mode == "mock" else "gemini"
        extracted, dropped = _ground(extracted, text)
        if dropped:
            note = f"Not found in the text, please enter manually: {', '.join(dropped)}."

    documents = {d for d in extracted.documents_mentioned if d in _KNOWN_KEYS}
    missing_info = [
        MissingInfo(item=key, item_ar=label, why_it_matters=why, severity=severity)  # type: ignore[arg-type]
        for key, label, severity, why in CHECKLIST
        if key not in documents
    ]

    missing_fields = [name for name in _REQUIRED_NUMBERS if getattr(extracted, name) is None]
    assumed: list[str] = []
    project_input: ProjectInput | None = None
    result_estimate = None

    if not missing_fields:
        if extracted.finish_level is None:
            assumed.append("finish_level = standard")
        if extracted.has_roof_annex is None:
            assumed.append("has_roof_annex = true (reference villa has a roof annex)")
        if extracted.has_basement is None:
            assumed.append("has_basement = false")
        if extracted.city is None:
            assumed.append("city = Jeddah")
        try:
            project_input = ProjectInput(
                built_up_area_m2=extracted.built_up_area_m2,  # type: ignore[arg-type]
                plot_area_m2=extracted.plot_area_m2,  # type: ignore[arg-type]
                floors=extracted.floors,  # type: ignore[arg-type]
                has_roof_annex=True if extracted.has_roof_annex is None else extracted.has_roof_annex,
                has_basement=bool(extracted.has_basement),
                finish_level=extracted.finish_level or "standard",
                city=extracted.city or "Jeddah",
            )
            result_estimate = estimate(project_input)
        except (ValidationError, ValueError) as exc:
            note = f"The values need a check: {exc}"

    return IntakeResult(
        source=source,
        extracted=extracted.model_dump(exclude_none=True),
        missing_fields=missing_fields,
        assumed_defaults=assumed,
        missing_info=missing_info,
        project_input=project_input,
        estimate=result_estimate,
        note=note,
    )
