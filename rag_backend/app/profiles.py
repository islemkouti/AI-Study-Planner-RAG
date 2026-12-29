"""Optional local research profiles, separate from historical /ask."""
from typing import Literal
from pathlib import Path
import json
from pydantic import BaseModel, Field
from app import profile_contract as c
from app.profile_guard import strict, guard, filter_sources, inspect_output
from app.lexical import reciprocal_rank_fusion

EXPERIMENT = "CT1-P1-R12"
class ProfileQuery(BaseModel):
    question: str = Field(min_length=1, max_length=500, pattern=r"\S")
    profile: Literal["B0", "B1", "B3", "D10", "CT1-P1-R12"]

def retrieve(store, question, profile):
    if profile == "B0":
        return []
    if profile in ("B1","B3"):
        return store.search(question,5,"vector" if profile=="B1" else "hybrid")
    vector = store._encode([question])
    with store._lock:
        n=min(10,len(store._sources))
        if not n:
            return []
        indices=store._index.search(vector,n)[1][0].tolist()
        fused=reciprocal_rank_fusion(indices,store._lexical.rank(question,n))
        return [store._sources[i] for i,_ in fused[:5]]

def context(hits, profile):
    if profile == EXPERIMENT:
        unique={}
        for h in hits:
            unique.setdefault(h.text,h)
        docs=list(dict.fromkeys(h.document_id for h in unique.values()))
        hits=sorted(unique.values(),key=lambda h:(docs.index(h.document_id),*map(int,h.id[1:].split('-'))))
    refs={f"S{i}":h for i,h in enumerate(hits,1)}
    sources={k:h.text for k,h in refs.items()}
    if profile == EXPERIMENT:
        for k,h in refs.items():
            loc=f"page {h.page}" if h.page else "line "+h.location.split()[-1]
            sources[k]=f"[{Path(h.document).stem} | {loc}]\n{h.text}"
        sources=filter_sources(sources)
    return refs,sources

def generate(question,profile,sources):
    c.require(any(x['name']==c.MODEL and x['digest']==c.DIGEST for x in c.local('tags')['models']))
    user=json.dumps(dict(question=question,retrieval=profile!='B0',sources=sources),ensure_ascii=False)
    body=dict(model=c.MODEL,options=c.OPTIONS,format=c.SCHEMA,stream=False,keep_alive='5m',
              messages=[dict(role='system',content=c.P1 if profile==EXPERIMENT else c.SYSTEM),
                        dict(role='user',content=user)])
    r=c.local('chat',body)
    c.require(r.get('done') and r.get('done_reason')=='stop' and 0<r['prompt_eval_count']<3584 and 0<r['eval_count']<=512)
    obj=strict(r['message']['content'])
    issues=inspect_output(obj,sources)
    c.require('schema' not in issues)
    if profile==EXPERIMENT:
        obj=guard(obj,sources)
    return obj,issues

def answer(store,query):
    name=query.profile
    hits=retrieve(store,query.question,name)
    refs,sources=context(hits,name)
    prediction,issues=generate(query.question,name,sources)
    if name=='B0':
        issues=[x for x in issues if x!='no_citation']
    return dict(profile=name,prediction=prediction,issues=issues,
                warning="Expérimental · 11 réponses indues sur 14 cas DEV sans réponse" if name==EXPERIMENT else None,
                sources={k:refs[k].model_dump() for k in sources})
