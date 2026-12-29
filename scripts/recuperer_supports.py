"""Récupération locale de supports de bibliothèque. Sans accès au lecteur scientifique."""
from pathlib import Path
from urllib.request import HTTPRedirectHandler,build_opener
from urllib.parse import urlparse
from hashlib import sha256
import argparse,csv
base=Path(__file__).resolve().parents[1]
catalogue=base/'docs/sources-mit.csv'
cli=argparse.ArgumentParser()
cli.add_argument('--installer',action='store_true',help='Télécharger les seuls supports manquants dans la bibliothèque locale')
args=cli.parse_args()
class Strict(HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs):return None
http=build_opener(Strict)
def control(condition):
 if not condition:raise ValueError('Fichier ou URL non conforme')
with catalogue.open(encoding='utf-8-sig') as stream:rows=list(csv.DictReader(stream,delimiter=';'))
control(len(rows)==20 and len({d['fichier'] for d in rows})==20)
for d in rows:
 name=d['fichier'];url=d['source'];u=urlparse(url)
 control(name==Path(name).name and name.endswith('.pdf') and u.scheme=='https' and u.netloc=='ocw.mit.edu' and u.path.startswith('/courses/') and u.path.endswith('.pdf'))
 p=base/'data/revision/mit-ocw'/name
 control(p.resolve().is_relative_to(base) and not p.is_symlink())
 def verify(raw):
  control(raw.startswith(b'%PDF') and sha256(raw).hexdigest()==d['sha256'])
 if p.exists():verify(p.read_bytes())
 elif args.installer:
  with http.open(url,timeout=30) as resp:raw=resp.read(32000000)
  verify(raw)
  p.parent.mkdir(exist_ok=True,parents=True)
  with p.open('xb') as target:target.write(raw)
 else:raise SystemExit('Support absent : '+name)
print('20 supports vérifiés. Ne pas indexer ce répertoire comme corpus scientifique.')
