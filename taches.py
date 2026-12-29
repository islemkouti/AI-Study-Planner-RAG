"""Commandes de recherche DEV hors ligne. Aucun générateur ni service requis."""
import argparse
import csv
import json
import os
import sys
import time
import subprocess
from datetime import datetime, timezone

os.environ.update(HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',HF_HUB_DISABLE_TELEMETRY='1',
                  OMP_NUM_THREADS='2',MKL_NUM_THREADS='2',TOKENIZERS_PARALLELISM='false')
from livraison.donnees import ROOT, DATA, CACHE, RESULT, check, config, load, model, read_dev, sha
from livraison.mesures import aggregate, historical, kit, norm
sys.path.insert(0,str(ROOT/'rag_backend'))
import faiss
import numpy as np
from app import ingestion
from app.lexical import BM25, reciprocal_rank_fusion
from app.retrieval import VectorStore

def save(path,obj):
    tmp=path.with_suffix(path.suffix+'.tmp')
    tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf8')
    tmp.replace(path)

def table(path,rows):
    tmp=path.with_suffix('.tmp')
    with tmp.open('w',encoding='utf8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(dict.fromkeys(k for row in rows for k in row)))
        w.writeheader()
        w.writerows(rows)
    tmp.replace(path)

def signature():
    return {str(f.relative_to(ROOT).as_posix()):sha(f) for f in [
        DATA/'integrite.json',ROOT/'config.yaml',ROOT/'livraison/minilm.json',
        ROOT/'taches.py',ROOT/'livraison/donnees.py',ROOT/'livraison/mesures.py',
        *(ROOT/'rag_backend/app'/name for name in ['ingestion.py','lexical.py','retrieval.py'])]}

def construire_index(docs,encoder,rep):
    ix=faiss.IndexFlatIP(rep['dimensions'])
    chunks=[]
    bm=BM25()
    for doc,path in docs.items():
        data=ingestion.extract_document(path.read_bytes(),path.name)
        texts=[p.text for p in data.passages]
        chunks.extend([[doc,p.model_dump()] for p in data.passages])
        bm.add(texts)
        for start in range(0,len(texts),rep['lot']):
            vectors=encoder._encode(texts[start:start+rep['lot']])
            check(np.isfinite(vectors).all() and np.allclose(np.linalg.norm(vectors,axis=1),1,atol=1e-5),'Vecteurs')
            ix.add(vectors)
    return ix,chunks,bm

def index(docs,encoder,rep):
    CACHE.mkdir(exist_ok=True)
    ix,chunks,bm=construire_index(docs,encoder,rep)
    check(ix.ntotal==len(chunks)==161,'Découpage C0 divergent')
    faiss.write_index(ix,str(CACHE/'dev.faiss'))
    save(CACHE/'chunks.json',chunks)
    save(CACHE/'bm25.json',vars(bm))
    save(CACHE/'index.json',dict(source=signature(),files={n:sha(CACHE/n) for n in ['dev.faiss','chunks.json','bm25.json']}))
    print('Index DEV reconstruits',ix.ntotal,'x',ix.d)

def restore():
    marker=load(CACHE/'index.json')
    check(marker['source']==signature() and set(marker['files'])=={'dev.faiss','chunks.json','bm25.json'}
          and all(sha(CACHE/k)==v for k,v in marker['files'].items()),'Index périmé ou modifié. Relancer tout.')
    ix=faiss.read_index(str(CACHE/'dev.faiss'))
    chunks=[(d,ingestion.Passage.model_validate(p)) for d,p in load(CACHE/'chunks.json')]
    bm=BM25()
    bm.add([p.text for _,p in chunks])
    check(ix.ntotal==len(chunks)==161 and ix.d==384 and ix.metric_type==faiss.METRIC_INNER_PRODUCT
          and json.loads(json.dumps(vars(bm)))==load(CACHE/'bm25.json'),'Index incohérents')
    return ix,chunks,bm

def variants(c):
    spec=c['ablation']
    base=dict(mode=spec['complet']['mode'],k_candidats=c['recherche']['k_candidats'])
    profiles={spec['complet']['nom']:base}
    for name,change in spec['variantes'].items():
        check(len(change)==1 and change.keys()<=base.keys() and (base|change)!=base,'Ablation non unitaire')
        profiles[name]=base|change
    check(profiles['B1']['mode']==c['recherche']['mode'] and profiles['B3']['mode']=='hybride','Profil')
    return profiles

def rank(opts,ix,bm,question,vector,k):
    mode=opts['mode']
    depth=opts['k_candidats'] if mode=='hybride' else k
    check(depth>=k and mode in ('dense','bm25','hybride'),'Mode ou profondeur')
    if mode=='bm25':
        return bm.rank(question,k)
    ids=ix.search(vector,min(depth,ix.ntotal))[1][0].tolist()
    if mode=='dense':
        return ids
    return [i for i,_ in reciprocal_rank_fusion(ids,bm.rank(question,depth))[:k]]

def evaluate(c,qs,encoder):
    ix,chunks,bm=restore()
    docs=[d for d,_ in chunks]
    normalized=[norm(p.text) for _,p in chunks]
    profiles=variants(c)
    rows={name:[] for name in profiles}
    legacy={name:[] for name in profiles}
    durations={k:0. for k in profiles}
    for q in qs:
        question=q['question']
        start=time.perf_counter()
        vector=encoder._encode([question])
        encode=time.perf_counter()-start
        for name,opts in profiles.items():
            start=time.perf_counter()
            hits=rank(opts,ix,bm,question,vector,c['evaluation']['profondeur'])
            durations[name]+=time.perf_counter()-start+(0 if opts['mode']=='bm25' else encode)
            top=rank(opts,ix,bm,question,vector,c['recherche']['k'])
            check(top==hits[:5],'Divergence de profondeur')
            rows[name].append(kit(hits,docs,normalized,q['preuves']))
            hist=historical(top,chunks,q['preuves'])
            if hist is not None:
                legacy[name].append(hist)
    return rows,{name:aggregate(v) for name,v in legacy.items()},durations

def ablations(c,qs,rows,summary):
    opts=c['evaluation']
    base=c['ablation']['complet']['nom']
    groups=sorted({q['r04']['question_group_id'] for q in qs})
    membership=np.eye(len(groups))[[groups.index(q['r04']['question_group_id']) for q in qs]]
    rng=np.random.default_rng(opts['graine'])
    draws=rng.multinomial(len(groups),[1/len(groups)]*len(groups),size=opts['tirages'])
    weights=draws@membership.T
    output=[];diff=[]
    for name,values in rows.items():
        output.append(dict(variante='complet' if name==base else name,jeu='dev',profil=name,
            modification='référence hybride' if name==base else json.dumps(c['ablation']['variantes'][name]),**summary[name]))
        if name==base:
            continue
        for k in summary[name]:
            if k=='n':
                continue
            delta=np.array([a[k]-b[k] for a,b in zip(values,rows[base])])
            lower,upper=np.quantile((weights@delta)/weights.sum(axis=1),[.025,.975])
            diff.append(dict(variante=name,metrique=k,ecart=delta.mean(),ic_bas=lower,ic_haut=upper,
                             groupes=len(groups),n=len(delta)))
    table(RESULT/'ablation.csv',output)
    table(RESULT/'ablation_ecarts.csv',diff)

def commit_courant():
    try:
        commit=subprocess.check_output(['git','rev-parse','--short','HEAD'],cwd=ROOT,stderr=subprocess.DEVNULL,text=True).strip()
        if subprocess.check_output(['git','status','--porcelain','--untracked-files=no','--','.',':(exclude)resultats',':(exclude)*.md'],cwd=ROOT):
            commit+='+modifie'
    except (OSError,subprocess.CalledProcessError):
        commit='hors-git'
    return commit

def journal(c,summary,durations):
    commit=commit_courant()
    path=RESULT/'journal_experiences.csv'
    old=[]
    if path.exists():
        with path.open(encoding='utf8',newline='') as stream:
            old=list(csv.DictReader(stream))
        check(all(x['jeu']=='dev' for x in old),'Journal incompatible')
    for name,profile in variants(c).items():
        effective={**c,'recherche':c['recherche']|profile}
        import hashlib
        key=hashlib.sha256(json.dumps(effective,sort_keys=True).encode()).hexdigest()
        snap=RESULT/'configurations'/(key+'.json')
        snap.parent.mkdir(exist_ok=True)
        save(snap,effective)
        m=summary[name]
        old.append(dict(date=datetime.now(timezone.utc).isoformat(),commit=commit,jeu='dev',config=key,
            chaine=name,extraction=c['extraction']['methode'],strategie='fixe',taille=800,enrichissement=False,
            index='exact',role='public',versions='inclure',n_fragments=161,n=m['n'],
            **{k:m[k] for k in ['rappel@1','rappel@5','rappel@10','precision@1','precision@5','precision@10','mrr','ndcg@10','rappel_max']},
            ms_par_question=round(1000*durations[name]/m['n'],4),memoire_index_octets='',latence_recherche_ms=''))
    table(path,old)
    return next(x['config'] for x in old[-len(summary):] if x['chaine']=='B1')

def main():
    parser=argparse.ArgumentParser(description='StudyVerify · recherche DEV uniquement')
    parser.add_argument('commande',choices=['index','eval','tout','ablation','mcp','generation','inspecteur'])
    parser.add_argument('--recherche-seule',action='store_true',help='CI sans Ollama ni React')
    args=parser.parse_args()
    cmd=args.commande
    if args.recherche_seule and cmd!='tout':
        parser.error('--recherche-seule concerne uniquement tout')
    c=config()
    if cmd=='mcp':
        from livraison.serveur_mcp import lancer
        return lancer(c, construire_index, rank)
    # Empreinte historique de la configuration scientifique, hors règles de service/CI.
    del c['mcp'], c['evaluation']['seuils'], c['generation']['politique'], c['generation']['seuil_couverture']
    docs,questions=read_dev()
    check((ingestion.CHUNK_SIZE,ingestion.OVERLAP)==(800,120),'Paramètres C0')
    model(c['representation'])
    encoder=VectorStore()
    if cmd in ('index','tout'):
        index(docs,encoder,c['representation'])
    if cmd=='index':
        return
    if cmd=='inspecteur' or (cmd=='tout' and not args.recherche_seule):
        restore()
        subprocess.run(['node','livraison/inspecteur.cjs'],cwd=ROOT,check=True)
        if cmd=='inspecteur':
            return
    if cmd=='generation':
        from livraison.generatif import rejouer
        return rejouer(c,questions,encoder,restore,rank)
    qs=[q for q in questions if q['preuves']]
    rows,legacy,times=evaluate(c,qs,encoder)
    summary={k:aggregate(v) for k,v in rows.items()}
    RESULT.mkdir(exist_ok=True)
    if cmd in ('tout','eval'):
        key=journal(c,summary,times)
        save(RESULT/'metriques.json',dict(jeu='dev',config=key,**summary['B1']))
        save(RESULT/'convention_r05.json',legacy)
    if cmd in ('tout','ablation'):
        ablations(c,qs,rows,summary)
    print('B1 kit',summary['B1'])
    print('B1 R05',legacy['B1'])
    if cmd=='tout' and not args.recherche_seule:
        from livraison.generatif import rejouer
        rejouer(c,questions,encoder,restore,rank)

if __name__=='__main__':
    main()
