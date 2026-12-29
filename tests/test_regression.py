"""CH7 : seuils de qualité. CH9 : tolérance de reproduction distincte."""
import hashlib
import json
import math
import unittest
import taches

REF = taches.load(taches.ROOT/'livraison/reference_dev.json')


def controle(m):
    c = taches.config()
    seuils = c['evaluation'].pop('seuils')
    c.pop('mcp')
    for k in ('politique','seuil_couverture'):
        c['generation'].pop(k)
    c['recherche'].update(taches.variants(c)['B1'])
    signature = hashlib.sha256(json.dumps(c,sort_keys=True).encode()).hexdigest()
    if signature != REF['config'] or any(m.get(k)!=REF[k] for k in ('jeu','config','n')):
        raise ValueError("DEV, effectif ou configuration B1 non conforme")
    attendu = {k:max(0,math.floor(100*(REF[k]-2/REF['n']))/100)
               for k in ('rappel@5','mrr','ndcg@10')}
    if seuils != attendu or any(not 0 < v <= REF[k] <= v+.05 for k,v in seuils.items()):
        raise ValueError("Seuils incompatibles avec CH7/CH9")
    for k,v in REF.items():
        if k in ('jeu','config','n'):
            continue
        x=m.get(k)
        if type(x) not in (int,float) or not math.isfinite(x) or not 0<=x<=1:
            raise ValueError(f"{k} absente ou invalide")
        if k in seuils and x < seuils[k]:
            raise ValueError(f"{k} = {x:.4f} < seuil {seuils[k]}")
        if abs(x-v) > .01+1e-12:
            raise ValueError(f"{k} hors tolérance de reproduction")


class Regression(unittest.TestCase):
    def test_seuils(self):
        controle(taches.load(taches.RESULT/'metriques.json'))

    def test_rejet(self):
        for diff in ({'mrr':.66},{'n':52},{'ndcg@10':float('nan')},{'config':'ancienne'},
                     {'rappel@5':.83},{'rappel@5':.80}):
            with self.subTest(diff=diff),self.assertRaises(ValueError):
                controle(REF|diff)
