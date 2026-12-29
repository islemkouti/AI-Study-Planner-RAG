"""Adaptateur ponctuel R04.2 vers TéléNova. Jamais importé par taches.py."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

PIN = "f780b0cf4ac0d450cd64b219cad6935d0a671f4a8d9e263e5ac6888dba8b4c61"
CREDITS = {
    'MIT-modelisation-td': 'Daniel Jackson, Robert Miller (enseignants du cours 6.005, 2008)',
    'MIT-temps-reel': 'Chris Terman (enseignant du cours 6.004, 2017)',
}

def check(condition):
    if not condition:
        raise ValueError("Archive, autorisation ou provenance DEV invalide")

def digest(data):
    return hashlib.sha256(data).hexdigest()

def save(p, obj):
    with p.open("x", encoding="utf8", newline="\n") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write("\n")

def export(archive, source, dest):
    check(digest(archive.read_bytes()) == PIN)
    with ZipFile(archive) as z:
        sm = json.loads(z.read('split_manifest.json'))
        raw = z.read('questions.json')
    check(sm['scope']=='DEV' and digest(raw)==sm['file_sha256']['questions.json'])
    original = json.loads(raw)
    check(len(original)==70 and all(q['split']=='DEV' for q in original))
    catalog = (source/'manifeste.json').read_bytes()
    check(digest(catalog)==sm['source_sha256']['manifeste.json'])
    with (source/'corpus_inventory.csv').open(encoding='utf-8-sig') as f:
        revisions={row['document_id']:row['source_revision_url'] for row in csv.DictReader(f)
                   if sm['groups'].get(row['family_id'])=='DEV'}
    manifest, files = [], {}
    for row in json.loads(catalog)['documents']:
        if sm['groups'].get(row['family_id'])!='DEV':
            continue
        key = row['document_id']
        path = (source/row['relative_path']).resolve()
        check(path.is_relative_to((source/'documents').resolve()) and path.suffix in ('.pdf','.txt'))
        content = path.read_bytes()
        check(digest(content)==row['sha256']==sm['source_sha256'][key])
        name = key + path.suffix
        files[name] = content
        title = row['title'] or row['catalog_title'] or key
        manifest.append(dict(id=key,titre=title,libelle_catalogue=not bool(row['title']),fichier=name,
            format=row['format'],langue=row['language'],categorie=row['domain'],acces='public',jeu='dev',date=None,
            version=row['sha256'],remplace=None,famille=row['family_id'],sha256=row['sha256'],
            auteur=row['author'] or CREDITS.get(key),institution=row['institution'],
            source=row['source_url'],revision_source=revisions[key] or None,
            licence=row['license'],url_licence=row['license_url'],modifications=row['change'],
            controle=row.get('review') or None))
    check(len(manifest)==len(files)==17 and all(m['auteur'] for m in manifest))
    keys={m['id'] for m in manifest}
    questions=[]
    for q in original:
        evidence=q['evidence']
        check(all(e['document_id'] in keys for e in evidence))
        questions.append(dict(id=q['question_id'],jeu='dev',question=q['question'],type=q['category'],
            langue=q['language'],reponse_attendue=q['expected_answer'],acces_requis='public',
            preuves=[dict(doc_id=e['document_id'],extrait=e['quote'],page=e['page'],ligne=e['line'],
                          debut=e['start'],fin=e['end']) for e in evidence],
            r04={k:v for k,v in q.items() if k not in ('question_id','question','category','language','expected_answer','evidence')}))
    check(sum(len(q['preuves']) for q in questions)==71)
    for q,before in zip(questions,original):
        restored=dict(q['r04'],question_id=q['id'],question=q['question'],category=q['type'],
                      language=q['langue'],expected_answer=q['reponse_attendue'],
                      evidence=[dict(document_id=p['doc_id'],quote=p['extrait'],page=p['page'],
                                     line=p['ligne'],start=p['debut'],end=p['fin']) for p in q['preuves']])
        check(restored==before)
    dest.mkdir(exist_ok=False)
    (dest/'documents').mkdir()
    for name,content in files.items():
        if name.endswith('.txt'):
            (dest/'documents'/name).write_bytes(content)
    save(dest/'manifeste.json',manifest)
    save(dest/'questions.json',questions)
    save(dest/'integrite.json',dict(archive=PIN,questions_source=digest(raw),
        questions=digest((dest/'questions.json').read_bytes()),manifeste=digest((dest/'manifeste.json').read_bytes())))
    print("DEV exporté",len(files),len(questions))

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    for name in ['archive','source','dest']:
        parser.add_argument(name,type=Path)
    export(**vars(parser.parse_args()))
