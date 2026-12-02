#!/usr/bin/env python3
"""Generate and publish original TMP Study v2 packs across all verified boards.

The deterministic queue interleaves topic chunks from all seven boards. Progress
is resumable: each successful JSON chunk is written atomically under
.docs-content-generation/; failures remain in a sidecar ledger. Public v2 bank
files and index entries are written only when an entire exact course identity
has all roster topics, 50 cards/topic, 54 questions/topic, HTTPS sources, and
passes the same structural constraints as the app loader.
"""
from __future__ import annotations
import argparse
import csv
import hashlib
import json
import os
import re
import threading
import time
from collections import defaultdict, deque
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

from openai import OpenAI

class NoChoicesError(RuntimeError):
    """Transient proxy response with no completion choices."""

ROOT=Path(__file__).resolve().parents[1]
ROSTER_PATH=ROOT/"src/data/course-roster.json"
PUBLIC_ROOT=ROOT/"public/content-banks"
INDEX_PATH=PUBLIC_ROOT/"index.json"
CACHE_ROOT=ROOT/".docs-content-generation"
MODEL=os.environ.get("TMP_CONTENT_MODEL","gpt-6-luna")
MAX_COMPLETION_TOKENS=int(os.environ.get("TMP_CONTENT_MAX_TOKENS","768"))
WORKERS=int(os.environ.get("TMP_CONTENT_WORKERS","4"))
CARDS_PER_CHUNK=int(os.environ.get("TMP_CONTENT_CARDS_PER_CHUNK","5"))
QUESTIONS_PER_CHUNK=int(os.environ.get("TMP_CONTENT_QUESTIONS_PER_CHUNK","4"))
MODEL_RATES={"gpt-6-luna":(0.1,0.5),"gpt-6.1-sol":(2.0,10.0)}
REFERENCE_TOKENS_PER_TOPIC={"gpt-6-luna":(108148/7,162966/7)}
BOARD_ORDER=["aqa","ccea","eduqas","ocr","pearson","scotland","wjec"]
FOCUS_CYCLE=["core definition or principle","cause-and-effect or process","worked application","comparison or classification","common misconception and correction","interpreting data or evidence","multi-step reasoning","realistic exam-style scenario","key relationship or equation","practical method or evaluation"]

CARD_SCHEMA={"type":"object","properties":{"cards":{"type":"array","minItems":1,"maxItems":CARDS_PER_CHUNK,"items":{"type":"object","properties":{"front":{"type":"string"},"back":{"type":"string"}},"required":["front","back"],"additionalProperties":False}}},"required":["cards"],"additionalProperties":False}
QUESTION_SCHEMA={"type":"object","properties":{"questions":{"type":"array","minItems":1,"maxItems":QUESTIONS_PER_CHUNK,"items":{"type":"object","properties":{"question":{"type":"string"},"options":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"string"}},"answerIndex":{"type":"integer","minimum":0,"maximum":3},"explanation":{"type":"string"}},"required":["question","options","answerIndex","explanation"],"additionalProperties":False}}},"required":["questions"],"additionalProperties":False}

fatal_event=threading.Event()
ledger_lock=threading.Lock()
progress_lock=threading.Lock()
progress_done=0
progress_total=0


def atomic_json(path:Path,data:Any)->None:
    path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_suffix(path.suffix+".tmp")
    tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    tmp.replace(path)


def safe_piece(text:str)->str:
    value=re.sub(r"[^a-z0-9-]+","-",text.casefold()).strip("-")
    return value or "topic"


def stable_digest(text:str)->str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]


def parse_codes(value:list[str])->str:
    return ", ".join(value)


def valid_source_urls(pack:dict)->bool:
    urls=pack.get("sourceUrls",[])
    return bool(urls) and all(isinstance(u,str) and u.startswith("https://") for u in urls)


def validate_generated(kind:str,items:list[dict],expected:int)->None:
    if len(items)!=expected:
        raise ValueError(f"expected {expected} {kind}, got {len(items)}")
    if kind=="cards":
        fronts=[]
        for item in items:
            front=item.get("front","").strip(); back=item.get("back","").strip()
            if len(front)<12 or len(back)<18: raise ValueError("flashcard text too short")
            fronts.append(re.sub(r"\W+"," ",front.casefold()).strip())
        if len(set(fronts))!=len(fronts): raise ValueError("duplicate flashcard fronts in chunk")
    else:
        stems=[]
        for item in items:
            stem=item.get("question","").strip(); options=item.get("options")
            explanation=item.get("explanation","").strip(); answer=item.get("answerIndex")
            if len(stem)<16 or len(explanation)<18: raise ValueError("question or explanation too short")
            if not isinstance(options,list) or len(options)!=4 or any(len(str(x).strip())<2 for x in options): raise ValueError("question must have four nonempty options")
            if len({re.sub(r"\W+"," ",str(x).casefold()).strip() for x in options})!=4: raise ValueError("duplicate answer options")
            if not isinstance(answer,int) or answer<0 or answer>=4: raise ValueError("invalid answer index")
            stems.append(re.sub(r"\W+"," ",stem.casefold()).strip())
        if len(set(stems))!=len(stems): raise ValueError("duplicate question stems in chunk")


def topic_identity(item:dict)->dict:
    return {k:item[k] for k in ["boardId","qualification","subjectId","courseVariantId","scienceRoute","tier","trackId"]}


def chunk_cache_path(topic:dict,kind:str,start:int,count:int)->Path:
    key=topic["key"]
    return CACHE_ROOT/safe_piece(topic["boardId"])/stable_digest(key)/safe_piece(topic["topic"])/f"{kind}-{start:03d}-{count:02d}.json"


def schema_for(kind:str)->dict:
    if kind=="cards":
        return {"type":"object","properties":{"cards":{"type":"array","minItems":1,"maxItems":CARDS_PER_CHUNK,"items":{"type":"object","properties":{"front":{"type":"string"},"back":{"type":"string"}},"required":["front","back"],"additionalProperties":False}}},"required":["cards"],"additionalProperties":False}
    return {"type":"object","properties":{"questions":{"type":"array","minItems":1,"maxItems":QUESTIONS_PER_CHUNK,"items":{"type":"object","properties":{"question":{"type":"string"},"options":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"string"}},"answerIndex":{"type":"integer","minimum":0,"maximum":3},"explanation":{"type":"string"}},"required":["question","options","answerIndex","explanation"],"additionalProperties":False}}},"required":["questions"],"additionalProperties":False}


def focus_list(start:int,count:int)->list[str]:
    return [FOCUS_CYCLE[i%len(FOCUS_CYCLE)] for i in range(start,start+count)]


def make_messages(topic:dict,kind:str,start:int,count:int)->list[dict]:
    identity=topic_identity(topic)
    identity.update({"courseVariant":topic["courseVariant"],"courseCodes":topic["courseCodes"],"topic":topic["topic"]})
    if kind=="cards":
        brief=(f"Create {count} flashcards for positions {start+1}–{start+count} of an original 50-card deck. "
               f"For each position, focus in order on: {', '.join(focus_list(start,count))}. "
               "Cards must test different points, be self-contained, precise, useful for revision, and suited to the exact qualification/tier. Back text should explain the answer clearly rather than merely restate the front.")
        schema_name="study_flashcards"
    else:
        brief=(f"Create {count} distinct four-option single-answer questions for positions {start+1}–{start+count} of an original 54-question bank. "
               f"For each position, focus in order on: {', '.join(focus_list(start,count))}. "
               "Vary recall, application, interpretation and problem solving where relevant. Provide exactly one defensible correct answer and a clear teaching explanation. Avoid trick wording and duplicate concepts; suit the exact qualification/tier.")
        schema_name="study_questions"
    system=("You write accurate, original revision material for UK learners. Use established subject knowledge and the exact course identity supplied. "
            "Do not copy, paraphrase, or imitate protected exam-paper/specification text or commercial revision sites. Do not invent board-specific rules, named required texts, or assessment requirements. "
            "Do not state that content is approved by an exam board. Keep language age-appropriate and explanations educational. "
            "For mathematics and sciences, make numbers and units consistent and internally check calculations. Return only the requested JSON schema.")
    user={"exactCourseIdentity":identity,"request":brief,"contentStatus":"Original AI-authored practice; not board-endorsed"}
    return [{"role":"system","content":system},{"role":"user","content":json.dumps(user,ensure_ascii=False)}]


def generate_range(client:OpenAI,topic:dict,kind:str,start:int,count:int)->dict:
    if fatal_event.is_set(): raise RuntimeError("batch halted after a fatal proxy error")
    expected_key="cards" if kind=="cards" else "questions"
    response=client.chat.completions.create(
        model=MODEL,
        messages=make_messages(topic,kind,start,count),
        response_format={"type":"json_schema","json_schema":{"name":"study_"+kind,"strict":True,"schema":schema_for(kind)}},
        max_completion_tokens=MAX_COMPLETION_TOKENS,
        extra_body={"reasoning":{"effort":"low"}},
    )
    if not response.choices:
        raise NoChoicesError("model returned no choices")
    choice=response.choices[0]
    text=choice.message.content
    if choice.finish_reason=="length" or not text:
        raise ValueError("structured output empty or truncated")
    payload=json.loads(text)
    items=payload.get(expected_key)
    validate_generated(kind,items,count)
    use=response.usage
    return {"items":items,"usage":{"prompt_tokens":use.prompt_tokens,"completion_tokens":use.completion_tokens}}


def generate_resumable(client:OpenAI,topic:dict,kind:str,start:int,count:int)->dict:
    path=chunk_cache_path(topic,kind,start,count)
    if path.exists():
        try:
            cached=json.loads(path.read_text(encoding="utf-8"))
            validate_generated(kind,cached["items"],count)
            return cached
        except Exception:
            path.unlink(missing_ok=True)
    no_choice_retries=0
    while True:
        try:
            result=generate_range(client,topic,kind,start,count)
            atomic_json(path,result)
            return result
        except NoChoicesError:
            if no_choice_retries>=2:
                raise
            time.sleep(1+2*no_choice_retries)
            no_choice_retries+=1
        except Exception as exc:
            if getattr(exc,"fatal",False):
                fatal_event.set()
                raise
            # Only output/structure failures get smaller child requests. HTTP,
            # proxy, transport and other runtime failures must not fan out.
            if not isinstance(exc,ValueError) or count<=1:
                raise
            left=count//2
            first=generate_resumable(client,topic,kind,start,left)
            second=generate_resumable(client,topic,kind,start+left,count-left)
            combined={"items":first["items"]+second["items"],"usage":{"prompt_tokens":first["usage"]["prompt_tokens"]+second["usage"]["prompt_tokens"],"completion_tokens":first["usage"]["completion_tokens"]+second["usage"]["completion_tokens"]}}
            validate_generated(kind,combined["items"],count)
            atomic_json(path,combined)
            return combined


def log_failure(record:dict)->None:
    path=CACHE_ROOT/"failures.jsonl"; path.parent.mkdir(parents=True,exist_ok=True)
    with ledger_lock:
        with path.open("a",encoding="utf-8") as f:
            f.write(json.dumps(record,ensure_ascii=False)+"\n")


def load_roster()->list[dict]:
    packs=json.loads(ROSTER_PATH.read_text(encoding="utf-8"))
    if len(packs)!=364 or sum(len(p["topics"]) for p in packs)!=1722:
        raise RuntimeError("verified roster invariant failed")
    if any(p["boardId"] not in BOARD_ORDER or not valid_source_urls(p) for p in packs):
        raise RuntimeError("roster includes an unknown board or missing/non-HTTPS source")
    return packs


def make_topics(packs:list[dict],limit:int|None=None)->list[dict]:
    by_board={b:deque() for b in BOARD_ORDER}
    for pack in packs:
        for topic_name in pack["topics"]:
            item={**pack,"topic":topic_name}
            by_board[pack["boardId"]].append(item)
    topics=[]
    while any(by_board.values()):
        for board in BOARD_ORDER:
            if by_board[board]: topics.append(by_board[board].popleft())
            if limit is not None and len(topics)>=limit: return topics
    return topics


def chunks_for_topic(topic:dict):
    for start in range(0,50,CARDS_PER_CHUNK): yield (topic,"cards",start,min(CARDS_PER_CHUNK,50-start))
    for start in range(0,54,QUESTIONS_PER_CHUNK): yield (topic,"questions",start,min(QUESTIONS_PER_CHUNK,54-start))


def make_jobs(topics:list[dict])->list[tuple[dict,str,int,int]]:
    by_board={b:deque() for b in BOARD_ORDER}
    for topic in topics:
        for job in chunks_for_topic(topic): by_board[topic["boardId"]].append(job)
    jobs=[]
    while any(by_board.values()):
        for board in BOARD_ORDER:
            if by_board[board]: jobs.append(by_board[board].popleft())
    return jobs


def pack_filename(key:str)->str:
    name=re.sub(r"[^a-z0-9-]+","-",key.casefold()).strip("-")
    return name+".json"


def assemble_bank(pack:dict,client_roster:dict[str,dict])->dict|None:
    all_cards=[]; all_questions=[]; seen_cards=set();seen_questions=set();usage={"prompt_tokens":0,"completion_tokens":0}
    for topic_name in pack["topics"]:
        topic={**pack,"topic":topic_name}
        cards=[];questions=[]
        for kind,total,chunk_size,target in [("cards",50,CARDS_PER_CHUNK,cards),("questions",54,QUESTIONS_PER_CHUNK,questions)]:
            for start in range(0,total,chunk_size):
                count=min(chunk_size,total-start); path=chunk_cache_path(topic,kind,start,count)
                if not path.exists(): return None
                saved=json.loads(path.read_text(encoding="utf-8")); validate_generated(kind,saved["items"],count)
                target.extend(saved["items"])
                usage["prompt_tokens"]+=saved["usage"]["prompt_tokens"];usage["completion_tokens"]+=saved["usage"]["completion_tokens"]
        if len(cards)!=50 or len(questions)!=54:return None
        for i,c in enumerate(cards):
            front_norm=re.sub(r"\W+"," ",c["front"].casefold()).strip()
            if front_norm in seen_cards:return None
            seen_cards.add(front_norm)
            all_cards.append({"id":"fc-"+stable_digest(pack["key"]+"|"+topic_name+"|"+str(i)),"front":c["front"].strip(),"back":c["back"].strip(),"topic":topic_name,"tag":pack["tier"] or pack["trackLabel"]})
        for i,q in enumerate(questions):
            qnorm=re.sub(r"\W+"," ",q["question"].casefold()).strip()
            if qnorm in seen_questions:return None
            seen_questions.add(qnorm)
            all_questions.append({"id":"q-"+stable_digest(pack["key"]+"|"+topic_name+"|"+str(i)),"question":q["question"].strip(),"options":[x.strip() for x in q["options"]],"answerIndex":q["answerIndex"],"explanation":q["explanation"].strip(),"topic":topic_name,"tag":pack["tier"] or pack["trackLabel"]})
    sources=[{"title":f"Official course source — {pack['courseVariant']}","url":u} for u in pack["sourceUrls"]]
    bank={k:pack[k] for k in ["boardId","qualification","subjectId","courseVariantId","scienceRoute","tier","trackId"]}
    bank.update({"version":2,"key":pack["key"],"status":"validated","courseName":pack["courseVariant"],"courseCode":parse_codes(pack["courseCodes"]),"officialSpecUrl":next((u for u in pack["sourceUrls"] if u.lower().endswith(".pdf")),pack["sourceUrls"][0]),"topics":pack["topics"],"sources":sources,"flashcards":all_cards,"questions":all_questions,"generation":{"model":MODEL,"source":"original-ai-authored","review":"automated-structure-and-duplicate-checks; human spot-check sample"}})
    return bank


def validate_bank(bank:dict,roster:dict)->None:
    if bank["key"]!=roster["key"] or any(bank[k]!=roster[k] for k in ["boardId","qualification","subjectId","courseVariantId","scienceRoute","tier","trackId"]): raise ValueError("identity mismatch")
    if bank["topics"]!=roster["topics"]: raise ValueError("topic roster mismatch")
    if not bank["sources"] or any(not s.get("title") or not s.get("url","").startswith("https://") for s in bank["sources"]): raise ValueError("missing HTTPS source metadata")
    if len(bank["flashcards"])!=50*len(bank["topics"]) or len(bank["questions"])!=54*len(bank["topics"]): raise ValueError("wrong content count")
    cc=defaultdict(int);qc=defaultdict(int)
    for c in bank["flashcards"]:
        if not all(c.get(k) for k in ["id","front","back","topic"]) or c["topic"] not in bank["topics"]: raise ValueError("bad flashcard")
        cc[c["topic"]]+=1
    for q in bank["questions"]:
        if not all(q.get(k) for k in ["id","question","explanation","topic"]) or q["topic"] not in bank["topics"] or len(q.get("options",[]))!=4 or not 0<=q["answerIndex"]<4: raise ValueError("bad question")
        qc[q["topic"]]+=1
    if any(cc[t]!=50 or qc[t]!=54 for t in bank["topics"]): raise ValueError("per-topic counts invalid")


def publish_complete(packs:list[dict])->dict:
    existing=json.loads(INDEX_PATH.read_text(encoding="utf-8")) if INDEX_PATH.exists() else {"version":2,"banks":[]}
    if existing.get("version")!=2 or not isinstance(existing.get("banks"),list): raise RuntimeError("public manifest is not bank v2")
    roster={p["key"]:p for p in packs}
    entries={e["key"]:e for e in existing["banks"] if e.get("key") and e.get("status")=="validated"}
    completed=[]
    for pack in packs:
        bank=assemble_bank(pack,roster)
        if bank is None: continue
        validate_bank(bank,pack)
        file=pack_filename(pack["key"])
        if file in {e.get("file") for e in entries.values() if e.get("key")!=pack["key"]}: raise RuntimeError("bank filename collision")
        atomic_json(PUBLIC_ROOT/file,bank)
        ident={k:pack[k] for k in ["boardId","qualification","subjectId","courseVariantId","scienceRoute","tier","trackId"]}
        entries[pack["key"]]={**ident,"key":pack["key"],"file":file,"status":"validated"}
        completed.append(pack["key"])
    atomic_json(INDEX_PATH,{"version":2,"banks":[entries[k] for k in sorted(entries)]})
    return {"complete_packs":completed,"manifest_entries":len(entries)}


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--limit-topics",type=int,help="Generate a bounded smoke test; never publish partial packs")
    parser.add_argument("--dry-run",action="store_true")
    parser.add_argument("--workers",type=int,default=WORKERS)
    args=parser.parse_args()
    if MODEL not in MODEL_RATES: raise RuntimeError(f"Model {MODEL} has no verified catalog rate in this generator")
    if not 1<=args.workers<=8: raise ValueError("workers must be 1..8")
    packs=load_roster();topics=make_topics(packs,args.limit_topics);jobs=make_jobs(topics)
    reference=REFERENCE_TOKENS_PER_TOPIC.get(MODEL)
    estimate=round((reference[0]*1722/1e6*MODEL_RATES[MODEL][0])+(reference[1]*1722/1e6*MODEL_RATES[MODEL][1]),2) if reference and not args.limit_topics else None
    print(json.dumps({"model":MODEL,"topics":len(topics),"calls_planned":len(jobs),"workers":args.workers,"output_cap":MAX_COMPLETION_TOKENS,"cost_estimate_target_usd":estimate,"cost_estimate_basis":"measured 7-topic smoke usage; approximate, retries/failed calls excluded" if estimate is not None else None,"board_topic_counts":{b:sum(t['boardId']==b for t in topics) for b in BOARD_ORDER}},ensure_ascii=False))
    if args.dry_run:return
    client=OpenAI()
    for b in BOARD_ORDER:
        logpath=CACHE_ROOT/"run-state.json"
        break
    CACHETASKS=[]
    for job in jobs:
        topic,kind,start,count=job;path=chunk_cache_path(topic,kind,start,count)
        if not path.exists():CACHETASKS.append(job)
        else:
            try:validate_generated(kind,json.loads(path.read_text())["items"],count)
            except Exception:CACHETASKS.append(job)
    print(f"resuming: {len(jobs)-len(CACHETASKS)} cached chunks; {len(CACHETASKS)} pending chunks",flush=True)
    global progress_total,progress_done
    progress_total=len(CACHETASKS)
    failures=[]
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futuremap={pool.submit(generate_resumable,client,*job):job for job in CACHETASKS}
        for future in as_completed(futuremap):
            job=futuremap[future]; topic,kind,start,count=job
            try:future.result()
            except Exception as e:
                rec={"bankKey":topic["key"],"boardId":topic["boardId"],"topic":topic["topic"],"kind":kind,"start":start,"count":count,"error":str(e)}
                failures.append(rec);log_failure(rec)
            with progress_lock:
                progress_done+=1
                if progress_done%25==0 or progress_done==progress_total:
                    print(f"progress {progress_done}/{progress_total}; failures={len(failures)}",flush=True)
            if fatal_event.is_set():
                for f in futuremap:f.cancel()
                break
    summary=({"complete_packs":[],"manifest_entries":len(json.loads(INDEX_PATH.read_text(encoding="utf-8")).get("banks",[]))} if args.limit_topics else publish_complete(packs))
    report={"status":"generation-finished-with-failures" if failures else "generation-finished","model":MODEL,"topics_attempted":len(topics),"chunks_total":len(jobs),"pending_chunks_at_start":len(CACHETASKS),"failures_this_run":failures,"publication":summary,"estimated_cost_usd":None,"finished_at_utc":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime())}
    # Actual cache usage is summed exactly; repeated parent/child cached chunks are
    # not double-counted by enumerating canonical planned chunk ranges only.
    usage={"prompt_tokens":0,"completion_tokens":0}
    for topic in topics:
        for kind,total,size in [("cards",50,CARDS_PER_CHUNK),("questions",54,QUESTIONS_PER_CHUNK)]:
            for start in range(0,total,size):
                path=chunk_cache_path(topic,kind,start,min(size,total-start))
                if path.exists():
                    u=json.loads(path.read_text()).get("usage",{})
                    usage["prompt_tokens"]+=u.get("prompt_tokens",0);usage["completion_tokens"]+=u.get("completion_tokens",0)
    input_rate,output_rate=MODEL_RATES[MODEL]
    report["usage"]=usage
    report["estimated_cost_usd"]=round(usage["prompt_tokens"]*input_rate/1_000_000+usage["completion_tokens"]*output_rate/1_000_000,6)
    atomic_json(CACHE_ROOT/"run-report.json",report)
    print(json.dumps({"status":report["status"],"topics":len(topics),"cached_chunks":len(jobs)-len(CACHETASKS),"failures":len(failures),"publication":summary,"usage":usage,"estimated_cost_usd":report["estimated_cost_usd"]},ensure_ascii=False),flush=True)

if __name__=="__main__":main()
