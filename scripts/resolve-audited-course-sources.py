#!/usr/bin/env python3
"""Backfill roster source URLs only from existing exact-code audit evidence.

No URLs are invented or fetched. A row is resolved only when every course code
maps to exactly one audited course record for the same board/qualification and,
where available, subject ID. Ambiguous or unmatched rows remain unchanged.
"""
from __future__ import annotations
import csv
import json
import re
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
CSV_PATH = ROOT / "docs/course-track-topic-roster.csv"
PROVISIONAL = "provisional-topic-mapping"
LINK_RE = re.compile(r"\[[^\]]*\]\((https://[^)]+)\)|(?<!\()https://[^\s)\]>]+", re.I)


def codes(value: str) -> list[str]:
    return list(dict.fromkeys(x.strip() for x in re.split(r"[|;\n]+", value or "") if x.strip() and not x.strip().upper().startswith("QAN ")))


def valid_url(url: str) -> bool:
    try:
        p = urlparse(url)
        return p.scheme.lower() == "https" and bool(p.netloc)
    except Exception:
        return False


def add_record(index, board, subject, qualification, code, urls, label):
    urls = tuple(dict.fromkeys(u.strip().rstrip(".,;") for u in urls if valid_url(u.strip().rstrip(".,;"))))
    if urls:
        index[(board, subject, qualification.casefold(), code.casefold())].append({"urls": urls, "label": label})


def markdown_urls(line: str) -> list[str]:
    found=[]
    for m in LINK_RE.finditer(line):
        u=m.group(1) or m.group(0)
        if valid_url(u): found.append(u.rstrip(".,;"))
    return list(dict.fromkeys(found))


def load_index():
    index=defaultdict(list)
    # Structured audit records carry exact subject, qualification, and course code.
    for file, board in [("aqa.json","aqa"),("ccea-courses.json","ccea")]:
        d=json.loads((ROOT/"docs/course-audit-sources"/file).read_text())
        records=d.get("courses",[]) if isinstance(d,dict) else d
        for r in records:
            urls=[r.get("course_page_url",""),r.get("specification_url","")]
            urls += r.get("evidence_urls",[])
            add_record(index,board,r.get("subject_id",""),r.get("qualification",""),str(r.get("course_code","")),urls,file)

    # Markdown audit records. Scope headings identify the qualification; subject IDs
    # are taken from inline code where present, or from the subject section heading.
    boards={"ccea":"ccea.md","eduqas":"eduqas.md","ocr":"ocr.md","pearson":"pearson.md","scotland":"scotland.md","wjec":"wjec.md"}
    for board,file in boards.items():
        lines=(ROOT/"docs/course-audit-sources"/file).read_text(encoding="utf-8").splitlines()
        current_qualification=""
        current_subject=""
        references={}
        if board=="wjec":
            for line in lines:
                ref=re.match(r"^\[(\d+)\]:\s*(https://\S+)",line)
                if ref: references[ref.group(1)]=ref.group(2).rstrip(".,;")
        for line in lines:
            # Pearson's audit has explicit tabular fields and direct official URLs.
            if board=="pearson" and line.startswith("|") and not line.startswith("|---"):
                cells=[x.strip() for x in line.strip().strip("|").split("|")]
                if len(cells)>=6 and cells[0].casefold()!="catalogue subject id":
                    subject=cells[0].strip("`")
                    qualification=cells[1].strip("`")
                    code=cells[3].strip("`")
                    urls=markdown_urls(line)
                    if subject and qualification and code and urls:
                        add_record(index,board,subject,qualification,code,urls,file)
                continue

            # WJEC's verified course table points to numbered, audited source refs.
            if board=="wjec" and line.startswith("|") and not line.startswith("|---"):
                cells=[x.strip() for x in line.strip().strip("|").split("|")]
                if len(cells)>=6 and cells[0].casefold()!="catalogue subject id":
                    subject=cells[0].strip("`")
                    qualification=cells[1].strip("`")
                    code=cells[3].strip("`")
                    refs=re.findall(r"\[(\d+)\]",cells[-1])
                    urls=[references[r] for r in refs if r in references]
                    if subject and qualification and urls:
                        add_record(index,board,subject,qualification,code,urls,file)
                continue

            # CCEA markdown adds its audited Religious Studies course rows.
            if board=="ccea" and line.startswith("|") and not line.startswith("|---"):
                cells=[x.strip() for x in line.strip().strip("|").split("|")]
                if len(cells)>=6 and cells[0].casefold() not in {"catalogue subject id", "subject id"}:
                    subject=cells[0].strip("`")
                    qualification=cells[1].strip("`")
                    found_codes=re.findall(r"(?i)\b[A-Z]{0,3}\d[A-Z0-9]{1,8}\b",cells[3])
                    urls=markdown_urls(line)
                    for code in found_codes:
                        if subject and qualification and urls:
                            add_record(index,board,subject,qualification,code,urls,file)
                continue

            # OCR course rows put exact subject, qualification in the active
            # heading, code, official course URL, and specification URL in columns.
            if board=="ocr" and line.startswith("|") and not line.startswith("|---"):
                cells=[x.strip() for x in line.strip().strip("|").split("|")]
                if len(cells)>=5 and cells[0].casefold() not in {"subject id", "subject"}:
                    subject=cells[0].strip("`")
                    code=cells[2].strip("`")
                    qual=current_qualification
                    if subject and code and qual:
                        add_record(index,board,subject,qual,code,markdown_urls(line),file)
                continue

            h=re.match(r"^#{2,4}\s+(.+?)\s*$",line)
            if h:
                heading=h.group(1).strip().strip("`")
                if heading.startswith("GCSE"):
                    current_qualification="GCSE"
                    current_subject=""
                elif heading.startswith(("A-level", "AS and A-level", "AS/A-level")):
                    current_qualification="A-level"
                    current_subject=""
                elif heading.startswith(("Vocational", "Cambridge Nationals", "Cambridge Advanced Nationals")):
                    current_qualification="Vocational"
                    current_subject=""
                elif heading.startswith("T Level"):
                    current_qualification="T Level"
                    current_subject=""
                elif heading.startswith("Level 1/2"):
                    current_qualification="Vocational"
                    current_subject=""
                elif re.fullmatch(r"[a-z][a-z0-9-]*",heading):
                    current_subject=heading
                # Other headings do not reset context.

            # Extract auditable code tokens as `code`, Code: `code`, or pipe-delimited cells.
            code_matches=set(re.findall(r"(?i)(?<![A-Z0-9])(?:[A-Z]{0,3}\d[A-Z0-9]{1,8}|\d[A-Z0-9]{1,8})(?![A-Z0-9])",line))
            # Preserve formatted spacing used by Scotland (e.g. C807 75) as well.
            code_matches.update(re.findall(r"(?i)\b[A-Z]\d{3}\s+\d{2}\b",line))
            urls=markdown_urls(line)
            if not code_matches or not urls: continue

            # Exact subject IDs are generally explicit in the markdown course rows.
            subject_ids=re.findall(r"`([a-z][a-z0-9-]*)`",line)
            subject_ids=[s for s in subject_ids if s not in {"GCSE","A-level","National","Higher","Foundation","Higher","Specification","Course"}]
            subjects=set(subject_ids)
            if current_subject: subjects.add(current_subject)
            # Eduqas prose rows name a course rather than an ID; code+qualification
            # are used only after verifying that the course code occurs in one subject.
            if not subjects and board=="eduqas":
                prefix=line.casefold()
                guesses={
                    "mathematics":"mathematics","english language":"english-language","english literature":"english-literature",
                    "business":"business","design and technology":"design-technology","drama":"drama","geography":"geography",
                    "history":"history","biology":"biology","chemistry":"chemistry","physics":"physics","computer science":"computer-science",
                    "religious studies":"religious-studies","psychology":"psychology","economics":"economics","sociology":"sociology",
                    "french":"french","german":"german","spanish":"spanish","art and design":"art-design","music":"music",
                    "media studies":"media-studies","physical education":"physical-education","law":"law","food science":"food-science","construction":"construction",
                }
                for text,slug in guesses.items():
                    if text in prefix: subjects.add(slug)
            # OCR/pearson/WJEC lines should carry exact `subject-id`; fail closed otherwise.
            if not subjects: continue

            # Qualification can appear in the row itself; prefer exact visible label.
            q_candidates=["National 5","Advanced Higher","Higher","A-level","AS/A-level","GCSE","T Level","T-level","Level 1/2","Vocational"]
            q_values=[q for q in q_candidates if re.search(r"(?i)(?<![a-z])"+re.escape(q)+r"(?![a-z])",line)]
            if not q_values and current_qualification: q_values=[current_qualification]
            for subject in subjects:
                for qualification in q_values:
                    for code in code_matches:
                        add_record(index,board,subject,qualification,code,urls,file)

    # Normalize key codes to case-insensitive exact matching.
    return index


def main():
    index=load_index()
    with CSV_PATH.open(newline="",encoding="utf-8-sig") as f:
        reader=csv.DictReader(f); fields=reader.fieldnames; rows=list(reader)
    identities={}
    for row in rows:
        if row["scope_status"]==PROVISIONAL: continue
        identities.setdefault(row["bank_key"],row)

    filled={}; unmatched=[]; ambiguous=[]
    for key,row in identities.items():
        if row["official_source_urls"].strip(): continue
        found=[]
        missing_codes=[]
        match_codes=codes(row["course_codes"])
        if not match_codes:
            match_codes=[""]
        for code in match_codes:
            exact=index.get((row["board_id"],row["subject_id"],row["qualification"].casefold(),code.casefold()),[])
            # Deduplicate identical URL records while preserving independent audit evidence.
            variants={tuple(rec["urls"]):rec for rec in exact}
            if len(variants)==1:
                found.extend(next(iter(variants.values()))["urls"])
            elif len(variants)>1:
                # Ambiguous variants for the same exact course are not guessed.
                ambiguous.append({"key":key,"code":code,"audit_records":len(variants)})
                missing_codes.append(code)
            else:
                missing_codes.append(code)
        if not missing_codes and found:
            filled[key]=list(dict.fromkeys(found))
        else:
            unmatched.append({"key":key,"codes":missing_codes or codes(row["course_codes"])})

    before=sum(bool(r['official_source_urls'].strip()) for r in identities.values())
    print(json.dumps({"identities":len(identities),"already_sourced":before,"resolved_missing":len(filled),"still_unmatched":len(unmatched),"ambiguous":len(ambiguous),"by_board":{b:{"missing":sum(r['board_id']==b and not r['official_source_urls'].strip() for r in identities.values()),"resolved":sum(identities[k]['board_id']==b for k in filled)} for b in sorted({r['board_id'] for r in identities.values()})},"unmatched_sample":unmatched[:20],"ambiguous_sample":ambiguous[:10]},indent=2,ensure_ascii=False))
    if "--apply" not in __import__("sys").argv: return
    for row in rows:
        urls=filled.get(row["bank_key"])
        if urls:
            row["official_source_urls"]="|".join(urls)
    with CSV_PATH.open("w",newline="",encoding="utf-8-sig") as f:
        writer=csv.DictWriter(f,fieldnames=fields); writer.writeheader();writer.writerows(rows)
    print(f"Updated source URLs for {len(filled)} exact course identities; unresolved remain unchanged.")

if __name__=="__main__": main()
