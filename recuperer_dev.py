"""Vérification par défaut. --installer matérialise uniquement les fichiers manquants vérifiés."""
import argparse,csv,hashlib,io,urllib.request as u,urllib.parse as url,ssl
from pathlib import Path
cli=argparse.ArgumentParser()
cli.add_argument('--installer',type=Path,metavar='RACINE_DU_CLONE')
args=cli.parse_args()
notices=Path(__file__).with_name('Attributions-DEV.csv')
rows=list(csv.DictReader(notices.open(encoding='utf-8-sig'),delimiter=';'))
assert len(rows)==17 and all(x['Partition']=='DEV' for x in rows)
expected='algo-td bases-paralleles c-td java-td maths-td-corrige maths-td modelisation-td temps-reel'.split()
mit={row['Identifiant'][4:]:row for row in rows if row['Identifiant'].startswith('MIT-')}
assert sorted(mit)==sorted(expected)
class NoRedirect(u.HTTPRedirectHandler):
 def redirect_request(self,*a,**kw):return None
op=u.build_opener(NoRedirect)
failed=0
for k in expected:
 row=mit[k]
 src=row['Source'];loc=url.urlparse(src)
 assert loc.scheme=='https' and loc.netloc=='ocw.mit.edu' and loc.path.endswith('.pdf')
 try:
  with op.open(src,timeout=12) as r:data=r.read(16000000)
  if not data.startswith(b'%PDF') or hashlib.sha256(data).hexdigest()!=row['SHA256']:raise ValueError('empreinte')
  if args.installer:
   root=args.installer.resolve(strict=True)
   if not (root/'taches.py').is_file():raise ValueError('racine')
   f=root/'data/revision/mit-ocw'/(k+'.pdf')
   if not f.resolve().is_relative_to(root) or f.is_symlink():raise ValueError('chemin')
   f.parent.mkdir(exist_ok=True,parents=True)
   if not f.exists():
    with f.open('xb') as out:out.write(data)
   if f.read_bytes()!=data:raise ValueError('conflit')
  print(k,'SHA256 OK',flush=True)
 except Exception as e:
  print(k,type(e).__name__,getattr(e,'code',''),flush=True);failed+=1
  if isinstance(e,u.URLError) and not isinstance(e,u.HTTPError):break
raise SystemExit(1 if failed else 0)
