import unittest
from types import SimpleNamespace
from unittest.mock import patch
from livraison import donnees as d
from livraison.mesures import kit, norm, historical, dcg

class Livraison(unittest.TestCase):
    def test_normalisation(self):
        self.assertEqual(norm("ÉTÉ,  à-Paris"),"eteaparis")
        self.assertEqual(norm("كِتَاب"),"كتاب")

    def test_gain(self):
        self.assertAlmostEqual(dcg([1,2,0,2,1])/dcg([2,2,1,1,1,0]),.7361,places=4)

    def test_recouvrement(self):
        p=[dict(extrait=s,doc_id='a') for s in ('chat','chien')]
        r=kit([0,1],['a']*3,['chat','chat','chien'],p)
        self.assertEqual((r['rappel@5'],r['precision@5'],r['rappel_max']),(.5,.4,1))

    def test_historique(self):
        p=[dict(extrait='mot',doc_id='a',page=1)]
        c=SimpleNamespace(text='mot',page=1)
        self.assertIsNone(historical([0],[('b',c)],p))
        self.assertEqual(historical([0],[('a',c),('a',c)],p)['recall@5'],.5)

    def test_preuve_vide(self):
        with self.assertRaises(ValueError):
            kit([0],['a'],['chat'],[dict(extrait='!',doc_id='a')])

    def test_integrite(self):
        with patch.object(d,'load',return_value={'manifeste':'invalide'}):
            with self.assertRaisesRegex(ValueError,'manifeste'):
                d.read_dev()

    def test_partition(self):
        with patch.object(d.yaml,'safe_load',return_value={'evaluation':{'jeu':'inconnu'}}):
            with self.assertRaisesRegex(ValueError,'DEV'):
                d.config()
