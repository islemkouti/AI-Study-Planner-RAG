"""Lecture stricte du lot DEV. Le kit et les données originales ne sont pas requis."""
import hashlib
import json
import os
from pathlib import Path
import pymupdf
import yaml

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'corpus'
CACHE=ROOT/'livraison/cache'
RESULT=ROOT/'resultats'

def check(ok,msg):
    if not ok:
        raise ValueError(msg)

def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream,'sha256').hexdigest()

def load(p):
    return json.loads(p.read_bytes())

def config():
    c=yaml.safe_load((ROOT/'config.yaml').read_text(encoding='utf8'))
    check(c['evaluation']['jeu']=='dev' and c['evaluation']['profondeur']==10,'DEV uniquement, profondeur 10')
    check(c['corpus']==dict(role='public',versions='inclure') and c['extraction']['methode']=='naive'
          and not c['reclassement']['actif'],'Option hors Bloc A')
    check(c['decoupage']==dict(strategie='fixe',taille=800,recouvrement=120),'C0 requis')
    check(c['index']==dict(type='exact',moteur='IndexFlatIP'),'Index non pris en charge')
    rep=c['representation']
    check(rep['dimensions']==384 and rep['normaliser'] and rep['peripherique']=='cpu'
          and rep['lot']>0,'Contrat MiniLM invalide')
    r=c['recherche']
    check(r['k']==5 and r['mode']=='dense' and r['k_candidats']==40
          and r['bm25']==dict(k1=1.5,b=.75) and r['fusion']==dict(methode='rrf',k_rrf=60),
          'Les paramètres historiques B1/B3 doivent être préservés')
    return c

def model(rep):
    root=os.environ.get('STUDYVERIFY_EMBEDDING_MODEL_PATH')
    path=Path(root) if root else ROOT/'rag_backend/.model-cache/miniLM'
    if not root and not path.exists():
        from huggingface_hub import snapshot_download
        path=Path(snapshot_download(repo_id=rep['encodeur'],revision=rep['revision'],local_files_only=True))
    for file,expected in load(ROOT/'livraison/minilm.json').items():
        check(sha(path/file)==expected,'MiniLM différent : '+file)
    os.environ['STUDYVERIFY_EMBEDDING_MODEL_PATH']=str(path.resolve())

def read_dev():
    lock=load(DATA/'integrite.json')
    for name in ['manifeste','questions']:
        check(sha(DATA/(name+'.json'))==lock[name],name+' modifié')
    meta=load(DATA/'manifeste.json')
    qs=load(DATA/'questions.json')
    check(len(meta)==len({x['id'] for x in meta})==17 and
          len(qs)==len({q['id'] for q in qs})==70,'Inventaire DEV')
    docs={}
    units={}
    for row in meta:
        key=row['id']
        name=row['fichier']
        path=DATA/'documents'/name
        check(row['jeu']=='dev' and row['acces']=='public' and
              path.resolve().parent==(DATA/'documents').resolve() and
              name==key+'.'+row['format'] and row['format'] in ('pdf','txt'),'Périmètre documentaire')
        if row['format']=='pdf' and not path.exists():
            src=ROOT/'data/revision/mit-ocw'/(key.removeprefix('MIT-')+'.pdf')
            check(sha(src)==row['sha256'],'PDF source différent')
            with path.open('xb') as f:
                f.write(src.read_bytes())
        check(sha(path)==row['sha256'],'Document modifié : '+key)
        docs[key]=path
        if row['format']=='pdf':
            with pymupdf.open(path) as pdf:
                units[key]=[p.get_text('text',sort=True).strip() for p in pdf]
        else:
            units[key]=path.read_text('utf-8-sig').splitlines()
    by_id={q['id']:q for q in qs}
    for q in qs:
        info=q['r04']
        check(q['jeu']=='dev' and info['split']=='DEV' and q['acces_requis']=='public','Partition refusée')
        check(bool(q['preuves'])==(info['answer_mode'] in ('extractive','grounded')),'Contrat de réponse')
        if info['paraphrase_of']:
            orig=by_id[info['paraphrase_of']]
            check(orig['r04']['question_group_id']==info['question_group_id'],'Groupe de paraphrase')
        for p in q['preuves']:
            doc=p['doc_id']
            n=p['page'] or p['ligne']
            check((p['page'] is None)!=(p['ligne'] is None) and 1<=n<=len(units[doc])
                  and (docs[doc].suffix=='.pdf')==(p['page'] is not None),'Localisation')
            unit=units[doc][n-1]
            check(0<=p['debut']<p['fin']<=len(unit) and
                  unit[p['debut']:p['fin']]==p['extrait'],'Citation ou offsets : '+q['id'])
    check(sum(len(q['preuves']) for q in qs)==71 and sum(bool(q['preuves']) for q in qs)==53,'Preuves DEV')
    return docs,qs
