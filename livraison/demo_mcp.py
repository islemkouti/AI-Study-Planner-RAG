"""Démonstration DEV uniquement. Pas de note scientifique ni d'historique envoyé à Ollama."""
import json
import os
from pathlib import Path
import sys
from datetime import datetime, timezone
import anyio
from mcp import Client, StdioServerParameters
from mcp.client.stdio import stdio_client

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import taches
from app import profile_contract as c


async def demo():
    _,questions=taches.read_dev()
    cfg=taches.config()
    taches.model(cfg['representation'])
    c.require(any(m['name']==c.MODEL and m['digest']==c.DIGEST for m in c.local('tags')['models']))
    docs={d['id']:d for d in taches.load(taches.DATA/'manifeste.json')}
    chunks={}
    for doc,p in taches.restore()[1]:
        chunks.setdefault(doc,[]).append(p)
    cases=[next(q for q in questions if q['langue']=='fr' and q['r04']['answer_mode']==mode)
           for mode in ('extractive','grounded','abstain')]
    params=StdioServerParameters(command=sys.executable,args=['taches.py','mcp'],cwd=str(ROOT),env=dict(os.environ))
    result=[]
    async with Client(stdio_client(params),read_timeout_seconds=600) as client:
        c.require({t.name for t in (await client.list_tools()).tools}=={'rechercher','repondre'})
        for q in cases:
            req={'question':q['question'],'role':'public'}
            r=await client.call_tool('rechercher',req)
            c.require(not r.is_error)
            hits=r.structured_content['result']
            c.require(len(hits)==5)
            for hit in hits:
                d,i=hit['identifiant'].rsplit('#',1)
                c.require(docs[d]['titre']==hit['source'] and chunks[d][int(i)].text==hit['extrait'])
            a=await client.call_tool('repondre',req)
            row={'id':q['id'],'attendu':q['r04']['answer_mode'],'passages_verifies':len(hits),'erreur':a.is_error}
            if not a.is_error:
                v=a.structured_content
                n=0
                for cit in v['citations']:
                    key=cit['cle']
                    src=hits[int(key[1:])-1]
                    c.require(cit['identifiant']==src['identifiant'] and cit['source']==src['source']
                              and '['+key+']' in v['reponse'])
                    d,i=src['identifiant'].rsplit('#',1)
                    chunk=chunks[d][int(i)]
                    n+=any(d==e['doc_id'] and chunk.page==e['page'] and
                        (chunk.page or int(chunk.location.split()[-1]))==(e['page'] or e['ligne']) and
                        ' '.join(e['extrait'].split()) in ' '.join(chunk.text.split()) for e in q['preuves'])
                row.update(statut=v['statut'],citations_verifiees=len(v['citations']),alignements=n,
                    avertissement=bool(v['avertissement']),manque=bool(v['manque']),
                    refus_sans_citation=v['statut']=='refus' and not v['citations'])
            print(row,flush=True)
            result.append(row)
    dest=taches.RESULT/'demo_mcp'
    dest.mkdir(parents=True,exist_ok=True)
    with (dest/(datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')+'.json')).open('x') as f:
        json.dump(dict(modele=c.MODEL,digest=c.DIGEST,cas=result),f,indent=2)
    c.require(not any(r['erreur'] for r in result),'Au moins une erreur outil, voir le bilan')


if __name__=='__main__':
    anyio.run(demo)
