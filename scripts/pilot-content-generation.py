#!/usr/bin/env python3
"""Generate a structured TMP Study pilot across all seven verified boards.

This is deliberately not a public bank. It writes exactly one selected course
identity per board, two original flashcards and one original question per
identity, for a 21-item artifact awaiting human review.
"""
from __future__ import annotations

import csv
import json
import os
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from openai import OpenAI

ROOT = Path(__file__).resolve().parents[1]
ROSTER_CSV = ROOT / "docs/course-track-topic-roster.csv"
OUTPUT = Path(os.environ.get("TMP_PILOT_OUTPUT", ROOT / "docs/course-content-pilot.json"))
MODEL = os.environ.get("TMP_PILOT_MODEL", "gpt-6.1-sol")
MODEL_RATES = {
    "gpt-6.1-sol": (2.0, 10.0),
    "gpt-6-luna": (0.1, 0.5),
}
MAX_COMPLETION_TOKENS = 512

# One approved sample topic for each of the seven audited boards.
PILOT_TOPICS = {
    "aqa": ("GCSE", "biology", "Bioenergetics"),
    "ccea": ("GCSE", "biology", "Cell biology"),
    "eduqas": ("GCSE", "mathematics", "Algebra"),
    "ocr": ("GCSE", "biology", "Cell biology"),
    "pearson": ("GCSE", "biology", "Cell biology"),
    "scotland": ("National 5", "biology", "Cell biology"),
    "wjec": ("GCSE", "biology", "Cell biology"),
}
SCOTLAND_SOURCES = [
    {"title": "National 5 Biology course page", "url": "https://www.sqa.org.uk/sqa/47427.html", "source_kind": "course-page"},
    {"title": "National 5 Biology course specification", "url": "https://www.sqa.org.uk/sqa/files_ccc/n5-course-spec-biology.pdf", "source_kind": "specification"},
]
SCHEMA = {
    "type": "object",
    "properties": {
        "cards": {"type": "array", "minItems": 2, "maxItems": 2, "items": {
            "type": "object", "properties": {"front": {"type": "string"}, "back": {"type": "string"}},
            "required": ["front", "back"], "additionalProperties": False}},
        "questions": {"type": "array", "minItems": 1, "maxItems": 1, "items": {
            "type": "object", "properties": {
                "question": {"type": "string"},
                "options": {"type": "array", "minItems": 4, "maxItems": 4, "items": {"type": "string"}},
                "answerIndex": {"type": "integer", "minimum": 0, "maximum": 3},
                "explanation": {"type": "string"},
            },
            "required": ["question", "options", "answerIndex", "explanation"], "additionalProperties": False}},
    },
    "required": ["cards", "questions"],
    "additionalProperties": False,
}


def load_examples() -> list[dict]:
    # Key by roster bank_key, which includes tier/track and therefore avoids
    # merging Foundation and Higher rows that share a course-variant ID.
    groups: dict[str, dict] = {}
    with ROSTER_CSV.open(newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            if row["scope_status"] == "provisional-topic-mapping":
                continue
            board = row["board_id"]
            if board not in PILOT_TOPICS:
                continue
            if (row["qualification"], row["subject_id"], row["topic"]) != PILOT_TOPICS[board]:
                continue
            key = row["bank_key"]
            groups.setdefault(key, {
                "bankKey": key,
                "boardId": board,
                "qualification": row["qualification"],
                "subjectId": row["subject_id"],
                "courseVariantId": row["course_variant_id"],
                "scienceRoute": row["science_route"],
                "tier": row["tier"],
                "trackId": row["track_id"],
                "courseVariant": row["course_variant"],
                "courseCodes": [x.strip() for x in row["course_codes"].split("|") if x.strip()],
                "topic": row["topic"],
                "sources": [],
            })
            for url in row["official_source_urls"].split("|"):
                url = url.strip()
                if url and not any(s["url"] == url for s in groups[key]["sources"]):
                    groups[key]["sources"].append({"title": "Official course source from audited roster", "url": url, "source_kind": "official-source"})

    by_board: dict[str, list[dict]] = {board: [] for board in PILOT_TOPICS}
    for item in groups.values():
        by_board[item["boardId"]].append(item)

    examples = []
    for board, candidates in by_board.items():
        if not candidates:
            raise RuntimeError(f"Pilot selection did not resolve an audited identity for {board}")
        # Sample Higher where tiers exist; otherwise use the un-tiered course.
        # Stable bankKey sorting picks OCR Gateway (J247) before Twenty First Century (J257).
        candidates.sort(key=lambda x: (0 if x["tier"].casefold() == "higher" else 1 if not x["tier"] else 2, x["bankKey"]))
        selected = candidates[0]
        if board == "scotland":
            selected["sources"] = SCOTLAND_SOURCES
        if not selected["sources"] or any(not s["url"].startswith("https://") for s in selected["sources"]):
            raise RuntimeError(f"Pilot identity {selected['bankKey']} is missing audited HTTPS source links")
        examples.append(selected)

    if len(examples) != 7 or {x["boardId"] for x in examples} != set(PILOT_TOPICS):
        raise RuntimeError("Pilot must contain exactly one course identity per verified board")
    return examples


def generate(client: OpenAI, item: dict) -> dict:
    board_names = {"aqa": "AQA", "ccea": "CCEA", "eduqas": "Eduqas", "ocr": "OCR", "pearson": "Pearson Edexcel", "scotland": "Qualifications Scotland (SQA)", "wjec": "WJEC"}
    # The prompt carries all identity dimensions relevant to generated content;
    # the full audited record and HTTPS sources stay attached to the output.
    prompt = {
        "board": board_names[item["boardId"]],
        "qualification": item["qualification"],
        "subject": item["subjectId"],
        "courseVariantId": item["courseVariantId"],
        "scienceRoute": item["scienceRoute"],
        "tier": item["tier"],
        "trackId": item["trackId"],
        "courseCodes": item["courseCodes"],
        "topic": item["topic"],
    }
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": "Create exactly two original concise revision flashcards and one original single-answer multiple-choice question. Use established subject knowledge relevant to the exact course and topic. Do not copy exam wording or invent board-specific requirements. Keep cards clear and accurate; make four distinct options, one unambiguously correct answer, and a short useful explanation. Follow the JSON schema exactly."},
            {"role": "user", "content": json.dumps(prompt, ensure_ascii=False)},
        ],
        response_format={"type": "json_schema", "json_schema": {"name": "pilot_content", "strict": True, "schema": SCHEMA}},
        max_completion_tokens=MAX_COMPLETION_TOKENS,
        extra_body={"reasoning": {"effort": "low"}},
    )
    if not response.choices:
        details = getattr(response, "details", None) or {}
        message = details.get("message") if isinstance(details, dict) else None
        code = getattr(response, "code", None) or "empty-response"
        raise RuntimeError(f"{code}: {message or getattr(response, 'error', None) or 'No model choices returned'}")
    if response.choices[0].finish_reason == "length":
        raise RuntimeError("Model output reached its token cap; structured response is incomplete")
    content = response.choices[0].message.content
    if not content:
        raise RuntimeError("Model returned an empty structured response")
    payload = json.loads(content)
    if len(payload["cards"]) != 2 or len(payload["questions"]) != 1:
        raise ValueError("Generated counts do not match the pilot shape")
    if any(not c["front"].strip() or not c["back"].strip() for c in payload["cards"]):
        raise ValueError("A flashcard has empty front/back content")
    if len({x["front"].strip().casefold() for x in payload["cards"]}) != 2:
        raise ValueError("Duplicate flashcard fronts")
    q = payload["questions"][0]
    if not q["question"].strip() or not q["explanation"].strip() or len(q["options"]) != 4:
        raise ValueError("Question choices or explanation failed validation")
    if len({o.strip().casefold() for o in q["options"]}) != 4:
        raise ValueError("Question choices are not distinct")
    usage = response.usage
    return {"identity": item, **payload, "model": MODEL, "usage": {"prompt_tokens": usage.prompt_tokens, "completion_tokens": usage.completion_tokens}}


def main() -> None:
    examples = load_examples()
    client = OpenAI()
    results, errors = [], []
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(generate, client, item): item for item in examples}
        for future in as_completed(futures):
            item = futures[future]
            try:
                results.append(future.result())
            except Exception as exc:
                errors.append({"boardId": item["boardId"], "bankKey": item["bankKey"], "identity": item, "error": str(exc)})
    order = {board: index for index, board in enumerate(PILOT_TOPICS)}
    results.sort(key=lambda row: order[row["identity"]["boardId"]])
    errors.sort(key=lambda row: order[row["boardId"]])
    total_prompt = sum(r["usage"]["prompt_tokens"] for r in results)
    total_completion = sum(r["usage"]["completion_tokens"] for r in results)
    if MODEL not in MODEL_RATES:
        raise RuntimeError(f"No verified catalog pricing configured for {MODEL}; refusing to misstate pilot cost")
    input_rate, output_rate = MODEL_RATES[MODEL]
    artifact = {
        "status": "pilot-not-published",
        "model": MODEL,
        "targetSample": "Exactly 3 original items (2 cards + 1 question) for one exact course identity from each of 7 verified boards; 21 items total.",
        "generatedCount": sum(len(r["cards"]) + len(r["questions"]) for r in results),
        "items": results,
        "failures": errors,
        "usage": {"prompt_tokens": total_prompt, "completion_tokens": total_completion,
                  "catalog_rates_usd_per_1m": {"input": input_rate, "output": output_rate},
                  "estimated_usd_at_catalog_rates": round(total_prompt * input_rate / 1_000_000 + total_completion * output_rate / 1_000_000, 6)},
        "sourceNote": "Course URLs are reused from the existing audited roster and Scotland audit report. This sample is not an approved complete bank and is not indexed by the public bank loader.",
    }
    OUTPUT.write_text(json.dumps(artifact, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"output": str(OUTPUT), "successfulBoards": [x["identity"]["boardId"] for x in results], "generatedItems": artifact["generatedCount"], "failures": [{"boardId": f["boardId"], "bankKey": f["bankKey"], "error": f["error"]} for f in errors], "usage": artifact["usage"]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
