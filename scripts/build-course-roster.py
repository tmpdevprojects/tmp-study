#!/usr/bin/env python3
"""Build the verified TMP Study course catalogue from the audited CSV roster."""
from __future__ import annotations

import csv
import json
import re
from collections import OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ROSTER = ROOT / "docs/course-track-topic-roster.csv"
OUTPUT = ROOT / "src/data/course-roster.json"
PROVISIONAL = "provisional-topic-mapping"


def qualification_slug(value: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", value.lower())).strip("-")


def identity_key(row: dict[str, str]) -> str:
    return ":".join((
        row["board_id"],
        qualification_slug(row["qualification"]),
        row["subject_id"],
        row["course_variant_id"],
        row["track_id"],
    ))


def split_urls(value: str) -> list[str]:
    return list(dict.fromkeys(part.strip() for part in re.split(r"[|;\n]+", value or "") if part.strip()))


def main() -> None:
    grouped: OrderedDict[str, dict] = OrderedDict()
    with ROSTER.open(newline="", encoding="utf-8-sig") as handle:
        for row in csv.DictReader(handle):
            if row["scope_status"] == PROVISIONAL:
                continue
            expected_key = identity_key(row)
            if row["bank_key"] != expected_key:
                raise ValueError(f"Roster key mismatch: {row['bank_key']} != {expected_key}")
            entry = grouped.get(expected_key)
            if entry is None:
                entry = {
                    "key": expected_key,
                    "boardId": row["board_id"],
                    "qualification": row["qualification"],
                    "subjectId": row["subject_id"],
                    "courseVariantId": row["course_variant_id"],
                    "courseVariant": row["course_variant"],
                    "courseCodes": [],
                    "scienceRoute": row["science_route"],
                    "tier": row["tier"],
                    "trackId": row["track_id"],
                    "trackLabel": row["track_label"],
                    "topics": [],
                    "scopeStatuses": [],
                    "confidenceNotes": [],
                    "sourceUrls": [],
                }
                grouped[expected_key] = entry
            for field, target in (("topic", "topics"), ("scope_status", "scopeStatuses"), ("confidence", "confidenceNotes")):
                value = row[field].strip()
                if value and value not in entry[target]:
                    entry[target].append(value)
            for value in split_urls(row["course_codes"]):
                if value not in entry["courseCodes"]:
                    entry["courseCodes"].append(value)
            for value in split_urls(row["official_source_urls"]):
                if value not in entry["sourceUrls"]:
                    entry["sourceUrls"].append(value)
    packs = list(grouped.values())
    if len(packs) != 364:
        raise ValueError(f"Expected 364 non-provisional bank identities, got {len(packs)}")
    if sum(len(pack["topics"]) for pack in packs) != 1722:
        raise ValueError(f"Expected 1,722 verified topic units, got {sum(len(pack['topics']) for pack in packs)}")
    OUTPUT.write_text(json.dumps(packs, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT.relative_to(ROOT)}: {len(packs)} identities, {sum(len(p['topics']) for p in packs)} topic units")


if __name__ == "__main__":
    main()
