import unittest
import os
import sys
import json
from io import BytesIO
from urllib.error import URLError
from unittest.mock import patch
from mcp import StdioServerParameters
from mcp.client.stdio import stdio_client
from types import SimpleNamespace
import numpy as np
import taches
from livraison.serveur_mcp import Recherche, creer_serveur
from test_mcp import dialogue, contenu, simuler, exemple


class Droits(unittest.TestCase):
    def test_adaptateur_ollama_local(self):
        data = dict(statut="complete", manque="", affirmations=[dict(texte="10 jours",citations=["F1"])])
        body = json.dumps({"message":{"content":json.dumps(data)}}).encode()
        with patch.dict(os.environ, OLLAMA_BASE_URL="https://invalid.example"), patch(
            "app.generation.urlopen",side_effect=[BytesIO(body),URLError("indisponible")]) as ouvrir:
            ok, erreur = dialogue(creer_serveur(self.c,exemple),
                ("repondre",dict(question="durée ?")),("repondre",dict(question="durée ?")))
            self.assertEqual(contenu(ok)["reponse"],"10 jours [F1]")
            self.assertTrue(erreur.is_error)
            self.assertEqual(ouvrir.call_count,2)
            for appel in ouvrir.call_args_list:
                req=appel.args[0]
                self.assertEqual(req.full_url,"http://127.0.0.1:11434/api/chat")
                self.assertEqual(json.loads(req.data)["model"],"qwen2.5:1.5b")

    def test_stdio_reponse_fictive(self):
        code = ("import sys;sys.path.insert(0,'tests');import test_mcp as t;"
                "t.creer_serveur(t.C,t.exemple,t.simuler).run('stdio')")
        p=StdioServerParameters(command=sys.executable,args=['-c',code],env=dict(os.environ))
        r,e=dialogue(stdio_client(p),('repondre',dict(question='partielle')),
                     ('repondre',dict(question='erreur')))
        self.assertEqual(contenu(r)['statut'],'partielle')
        self.assertTrue(e.is_error)

    def setUp(self):
        self.docs=[]
        for nom,role,u,m in [('ouvert','public','a','math'),('bureau','interne','a','math'),
            ('prive','confidentiel','a','math'),('autre','public','b','math'),
            ('anglais','public','a','anglais'),('inconnu','autre','a','math')]:
            doc=dict(id=nom,titre=nom,date=None,jeu='dev',utilisateur=u,matiere=m,acces=role)
            fichier=SimpleNamespace(name=nom+'.txt',read_bytes=lambda x=nom: ('Contenu fictif '+x+' réservé à la démonstration.').encode())
            self.docs.append((doc,fichier))
        enc=SimpleNamespace(_encode=lambda t: np.eye(1,384,dtype='float32').repeat(len(t),axis=0))
        self.c=taches.config()
        self.r=Recherche(self.c,taches.construire_index,taches.rank,lambda:self.docs,('a','math'),enc)

    def test_isolation_avant_et_apres(self):
        for role,noms in [('confidentiel',{'ouvert','bureau','prive'}),('public',{'ouvert'}),
                          ('interne',{'ouvert','bureau'})]:
            res=self.r('contenu',role,20)
            self.assertEqual(set(self.r.index[role][0]),noms)
            self.assertEqual(self.r.index[role][1].ntotal,len(noms))
            self.assertEqual({x['ref']['source'] for x in res.values()},noms)
        self.docs[0][0]['acces']='confidentiel'
        self.assertEqual(self.r('contenu','public',20),{})

    def test_contexte_filtre_et_limites(self):
        c=self.c|{'mcp':self.c['mcp']|dict(k_max=1,longueur_extrait=6,role_max='public')}
        seen=[]
        def produire(q,s,g):
            seen.append(s)
            return simuler('complete',s,g)
        a,b,e=dialogue(creer_serveur(c,self.r,produire),
            ('rechercher',dict(question='prive')),('repondre',dict(question='autre')),
            ('repondre',dict(question='q',role='interne')))
        p=contenu(a)['result']
        self.assertEqual((len(p),len(p[0]['extrait'])),(1,7))
        self.assertEqual(len(seen),1)
        self.assertEqual([x['ref']['source'] for x in seen[0].values()],['ouvert'])
        self.assertEqual(contenu(b)['citations'][0]['source'],'ouvert')
        self.assertTrue(e.is_error)
        self.assertEqual(set(self.r.index),{'public'})
