"""Rejeu DEV B1/P0. Les prédictions ne sont pas lues depuis des résultats historiques."""
from collections import Counter
from datetime import datetime, timezone
from statistics import mean
from time import perf_counter
import json

from app import profile_contract as contrat
from app.lexical import tokenize
from app.profiles import generate
from livraison.donnees import ROOT, RESULT, sha, check


def division(a,b):
    return a/b if b else None


def score(q,p,hits,chunks):
    act=p['action']
    cites=set(p['citations'])
    texte=p['text'].strip()
    coherent=(not texte and not cites) if act=='abstain' else bool(texte)
    mode=q['r04']['answer_mode']
    cible={'grounded':'answer','extractive':'answer','abstain':'abstain','clarify':'clarify'}[mode]
    m=dict(action_correct=int(coherent and act==cible),inconsistent=int(not coherent))
    if cible=='answer':
        refs=[tokenize(s) for s in [q['reponse_attendue'],*q['r04']['acceptable_answers']]]
        tokens=tokenize(texte) if act=='answer' else []
        m['em']=int(bool(tokens) and tokens in refs)
        m['f1']=max(division(2*sum((Counter(tokens)&Counter(r)).values()),len(tokens)+len(r)) or 0. for r in refs)
        spans=[]
        for e in q['preuves']:
            ids={i for i,(doc,x) in enumerate(chunks) if doc==e['doc_id'] and x.page==e['page']
                 and (x.page or int(x.location.split()[-1]))==(e['page'] or e['ligne'])
                 and ' '.join(e['extrait'].split()) in ' '.join(x.text.split())}
            if not ids:
                break
            spans.append(ids)
        else:
            selected={i for n,i in enumerate(hits,1) if f'S{n}' in cites}
            m['citation_accuracy']=division(len(selected & set.union(*spans)),len(cites))
            m['citation_coverage']=mean(bool(ids & selected) for ids in spans)
    return dict(metrics=m,expected=cible,action=act,consistent=coherent)


def resume(rows):
    out={}
    for name in ('em','f1','citation_accuracy','citation_coverage','action_correct','inconsistent'):
        values=[r['metrics'][name] for r in rows if r['metrics'].get(name) is not None]
        out[name]=dict(value=mean(values) if values else None,n=len(values))
    for label,prefix in [('abstain','abstention'),('clarify','clarification')]:
        tp=sum(r['action']==r['expected']==label and r['consistent'] for r in rows)
        pred=sum(r['action']==label and r['consistent'] for r in rows)
        gold=sum(r['expected']==label for r in rows)
        out[prefix]=dict(tp=tp,predicted=pred,expected=gold,precision=division(tp,pred),
                         recall=division(tp,gold),f1=division(2*tp,pred+gold))
    return out


def rejouer(c,questions,encoder,restore,rank):
    g=c['generation']
    check(g==dict(fournisseur='local',modele=contrat.MODEL,prompt='P0',**contrat.OPTIONS),'Contrat B1')
    check(any(m['name']==contrat.MODEL and m['digest']==contrat.DIGEST for m in contrat.local('tags')['models']),
          'Digest Qwen différent')
    ix,chunks,bm=restore()
    stamp=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    dest=RESULT/'generation'/stamp
    dest.mkdir(parents=True,exist_ok=False)
    def write(f,data):
        with (dest/f).open('x',encoding='utf8') as stream:
            json.dump(data,stream,ensure_ascii=False,indent=2,allow_nan=False)
    write('contrat.json',dict(jeu='dev',mode='B1',generation=g,digest=contrat.DIGEST,
        ollama=contrat.local('version'),config=sha(ROOT/'config.yaml'),debut=stamp))
    rows=[]
    start=perf_counter()
    with (dest/'details.jsonl').open('x',encoding='utf8') as log:
        for q in questions:
            t=perf_counter()
            hits=rank(c['recherche'],ix,bm,q['question'],encoder._encode([q['question']]),5)
            sources={f'S{j}':chunks[i][1].text for j,i in enumerate(hits,1)}
            before=perf_counter()
            try:
                p,_=generate(q['question'],'B1',sources)
            except Exception as exc:
                write('interruption.json',dict(id=q['id'],erreur=type(exc).__name__,termines=len(rows)))
                raise RuntimeError('Rejeu interrompu, aucun score final') from None
            row=dict(id=q['id'],prediction=p,hits=[chunks[i][0]+'/'+chunks[i][1].id for i in hits],
                     secondes_generation=perf_counter()-before,secondes=perf_counter()-t,**score(q,p,hits,chunks))
            log.write(json.dumps(row,ensure_ascii=False)+'\n')
            log.flush()
            rows.append(row)
            print('B1 DEV',len(rows),'/ 70',flush=True)
    metrics=resume(rows)
    check(len({r['id'] for r in rows})==len(rows)==70 and metrics['em']['n']==53 and
          metrics['citation_coverage']['n']==50,'Effectifs divergents')
    write('metriques.json',dict(n=len(rows),secondes=perf_counter()-start,mesures=metrics))
    print('B1 DEV terminé',dest)
