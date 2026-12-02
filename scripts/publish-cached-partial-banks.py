#!/usr/bin/env python3
"""Publish cached original items as explicitly partial v2 course banks.

Only roster identities and audited HTTPS sources are used. Partial packs include
only topics with at least one cached item; each item is structurally validated.
Complete validated packs already in the public manifest are never downgraded.
"""
from __future__ import annotations
import hashlib
import importlib.util
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("course_bank_generator", ROOT / "scripts/generate-course-banks.py")
g = importlib.util.module_from_spec(spec)
assert spec and spec.loader
spec.loader.exec_module(g)


def digest(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()[:12]


def cached_items(topic: dict, kind: str, total: int, max_chunk: int) -> list[dict]:
    """Collect valid non-overlapping cache ranges, including split child ranges."""
    found: list[dict] = []
    start = 0
    while start < total:
        match = None
        match_count = 0
        for count in range(min(max_chunk, total - start), 0, -1):
            path = g.chunk_cache_path(topic, kind, start, count)
            if not path.exists():
                continue
            try:
                saved = json.loads(path.read_text(encoding="utf-8"))
                g.validate_generated(kind, saved["items"], count)
                match, match_count = saved["items"], count
                break
            except Exception:
                continue
        if match is None:
            start += 1
        else:
            found.extend(match)
            start += match_count
    return found[:total]


def source_records(pack: dict) -> list[dict]:
    return [{"title": f"Official course source — {pack['courseVariant']}", "url": url}
            for url in pack["sourceUrls"]]


def build_partial(pack: dict) -> dict | None:
    topics: list[str] = []
    cards: list[dict] = []
    questions: list[dict] = []
    tag = pack.get("tier") or pack.get("trackLabel")
    for topic_name in pack["topics"]:
        topic = {**pack, "topic": topic_name}
        raw_cards = cached_items(topic, "cards", 50, g.CARDS_PER_CHUNK)
        raw_questions = cached_items(topic, "questions", 54, g.QUESTIONS_PER_CHUNK)
        if not raw_cards and not raw_questions:
            continue
        topics.append(topic_name)
        for i, item in enumerate(raw_cards):
            cards.append({"id": "fc-" + digest(f"{pack['key']}|{topic_name}|{i}"),
                          "front": item["front"].strip(), "back": item["back"].strip(),
                          "topic": topic_name, "tag": tag})
        for i, item in enumerate(raw_questions):
            questions.append({"id": "q-" + digest(f"{pack['key']}|{topic_name}|{i}"),
                              "question": item["question"].strip(),
                              "options": [str(x).strip() for x in item["options"]],
                              "answerIndex": item["answerIndex"],
                              "explanation": item["explanation"].strip(),
                              "topic": topic_name, "tag": tag})
    if not topics:
        return None
    bank = {k: pack[k] for k in ["boardId", "qualification", "subjectId", "courseVariantId", "scienceRoute", "tier", "trackId"]}
    bank.update({
        "version": 2, "key": pack["key"], "status": "partial",
        "courseName": pack["courseVariant"], "courseCode": g.parse_codes(pack["courseCodes"]),
        "officialSpecUrl": next((u for u in pack["sourceUrls"] if u.lower().endswith(".pdf")), pack["sourceUrls"][0]),
        "topics": topics, "sources": source_records(pack),
        "flashcards": cards, "questions": questions,
        "generation": {"model": g.MODEL, "source": "original-ai-authored-cache",
                       "review": "partial-cache-export; per-item structure and course identity validated",
                       "partial": True},
    })
    return bank


def validate_partial(bank: dict, pack: dict) -> None:
    identity_keys = ["boardId", "qualification", "subjectId", "courseVariantId", "scienceRoute", "tier", "trackId"]
    if bank["key"] != pack["key"] or any(bank[k] != pack[k] for k in identity_keys):
        raise ValueError("partial bank identity mismatch")
    roster_order = {topic: i for i, topic in enumerate(pack["topics"])}
    if not bank["topics"] or any(topic not in roster_order for topic in bank["topics"]):
        raise ValueError("partial bank contains unknown topics")
    if [roster_order[t] for t in bank["topics"]] != sorted(roster_order[t] for t in bank["topics"]):
        raise ValueError("partial topics are not in roster order")
    if not bank["sources"] or any(not s["title"].strip() or not s["url"].startswith("https://") for s in bank["sources"]):
        raise ValueError("partial bank missing audited HTTPS sources")
    topic_set = set(bank["topics"])
    counts = {topic: [0, 0] for topic in topic_set}
    for card in bank["flashcards"]:
        if card["topic"] not in topic_set or not card["front"].strip() or not card["back"].strip():
            raise ValueError("invalid partial flashcard")
        counts[card["topic"]][0] += 1
    for q in bank["questions"]:
        if (q["topic"] not in topic_set or len(q["options"]) != 4 or
            not 0 <= q["answerIndex"] < 4 or not q["question"].strip() or not q["explanation"].strip()):
            raise ValueError("invalid partial question")
        counts[q["topic"]][1] += 1
    if any(a + b == 0 for a, b in counts.values()):
        raise ValueError("partial topic has no material")


def atomic_json(path: Path, data: dict) -> None:
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    tmp.replace(path)


def main() -> None:
    index = json.loads(g.INDEX_PATH.read_text(encoding="utf-8"))
    if index.get("version") != 2 or not isinstance(index.get("banks"), list):
        raise RuntimeError("public bank manifest must be v2")
    packs = g.load_roster()
    entries = {e["key"]: e for e in index["banks"] if e.get("key")}
    published: list[dict] = []
    skipped_complete = 0
    for pack in packs:
        prior = entries.get(pack["key"])
        if prior and prior.get("status") == "validated":
            skipped_complete += 1
            continue
        bank = build_partial(pack)
        if bank is None:
            continue
        validate_partial(bank, pack)
        filename = "partial-" + g.pack_filename(pack["key"])
        atomic_json(g.PUBLIC_ROOT / filename, bank)
        identity = {k: pack[k] for k in ["boardId", "qualification", "subjectId", "courseVariantId", "scienceRoute", "tier", "trackId"]}
        entry = {**identity, "key": pack["key"], "file": filename, "status": "partial"}
        entries[pack["key"]] = entry
        published.append({"key": pack["key"], "topics": len(bank["topics"]), "cards": len(bank["flashcards"]), "questions": len(bank["questions"])})
    ordered = [entries[key] for key in sorted(entries)]
    atomic_json(g.INDEX_PATH, {"version": 2, "banks": ordered})
    print(json.dumps({"partial_packs_written": len(published), "complete_packs_preserved": skipped_complete,
                      "manifest_entries": len(ordered), "partial_summary": published}, ensure_ascii=False))


if __name__ == "__main__":
    main()
