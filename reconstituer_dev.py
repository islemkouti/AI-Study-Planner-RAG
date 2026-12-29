"""Reconstruire les seuls extraits MIT de DEV depuis les huit PDF locaux vérifiés."""
from pathlib import Path
from hashlib import sha256
import json
import pymupdf

root=Path(__file__).resolve().parent
corpus=root/'corpus'

def check(cond):
    if not cond:
        raise ValueError('Données DEV différentes de la version autorisée')

def main():
    meta=json.loads((corpus/'integrite.json').read_bytes())
    raw=(corpus/'manifeste.json').read_bytes()
    check(sha256(raw).hexdigest()==meta['manifeste'])
    pdfs={}
    for d in json.loads(raw):
        if d['format']!='pdf':
            continue
        name=d['id']
        check(name.startswith('MIT-') and d['jeu']=='dev')
        path=root/'data/revision/mit-ocw'/(name[4:]+'.pdf')
        check(path.resolve().parent==root/'data/revision/mit-ocw' and not path.is_symlink())
        content=path.read_bytes()
        check(sha256(content).hexdigest()==d['sha256'])
        with pymupdf.open(stream=content,filetype='pdf') as pdf:
            pdfs[name]=[page.get_text('text',sort=True).strip() for page in pdf]
    qs=json.loads((corpus/'questions.dev.json').read_bytes())
    check(len(pdfs)==8 and len(qs)==70)
    count=0
    for q in qs:
        check(q['jeu']=='dev' and q['r04']['split']=='DEV')
        for p in q['preuves']:
            if p['doc_id'] in pdfs:
                check(p['extrait'] is None and p['page']>=1)
                unit=pdfs[p['doc_id']][p['page']-1]
                check(0<=p['debut']<p['fin']<=len(unit))
                p['extrait']=unit[p['debut']:p['fin']]
                count+=1
        if isinstance(q['reponse_attendue'],dict):
            text=' '.join(p['extrait'] for p in q['preuves'])
            answer=''.join(text[x[0]:x[1]] if isinstance(x,list) else x for x in q['reponse_attendue']['segments'])
            q['reponse_attendue']=answer
            q['r04']['acceptable_answers']=[answer]
    result=(json.dumps(qs,ensure_ascii=False,indent=2)+'\n').encode()
    check(count==34 and sha256(result).hexdigest()==meta['questions'])
    dest=corpus/'questions.json'
    check(not dest.is_symlink())
    if dest.exists():
        check(dest.read_bytes()==result)
    else:
        with dest.open('xb') as output:
            output.write(result)
    print('DEV conforme : 70 questions, 34 citations MIT reconstituées, SHA-256',meta['questions'])

if __name__=='__main__':
    main()
