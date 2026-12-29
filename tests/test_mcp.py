"""Les six scénarios CH9, avec le SDK, sans service de génération externe."""
import os
import sys
import unittest
import anyio
from mcp import Client, StdioServerParameters
from mcp.client.stdio import stdio_client
import taches
from livraison.serveur_mcp import Brouillon, Recherche, creer_serveur, generation

C = taches.config()
Q = taches.load(taches.DATA/"questions.json")[0]["question"]


def dialogue(s, *calls):
    async def run():
        async with Client(s,read_timeout_seconds=600) as client:
            return [(await client.list_tools()).tools if c is None else await client.call_tool(*c)
                    for c in calls]
    return anyio.run(run)


def contenu(r):
    if r.is_error:
        raise AssertionError("Erreur d'outil inattendue")
    return r.structured_content


def interdit(*args):
    raise AssertionError("Construction prématurée")


def exemple(question, role, k):
    return {f"F{i}":dict(ref=dict(identifiant=f"cg#{i}",source="Conditions",date="2026-02-01"),
                           texte=t,score=0.5)
            for i,t in enumerate(["10 jours","autre"],1)}


def simuler(q, docs, g):
    if q == "erreur":
        raise generation.GenerationError(503,"détail privé")
    if q in ("refus","clarifier"):
        return Brouillon(statut="refus",manque="Quel cours ?",affirmations=[])
    a = [dict(texte="10 jours",citations=["F1","F1"])]
    if q == "complete":
        a.extend([dict(texte="Sans frais",citations=["F2"]),dict(texte="Inventé",citations=["F9"])])
    return Brouillon(statut=q,manque="les frais",affirmations=a)


class Contrat(unittest.TestCase):
    def test_outils_et_schemas(self):
        tools = {t.name:t for t in dialogue(creer_serveur(C,interdit),None)[0]}
        self.assertEqual(set(tools),{"rechercher","repondre"})
        for name,t in tools.items():
            self.assertTrue(t.description and t.annotations.read_only_hint)
            s=t.input_schema
            self.assertEqual(s["required"],["question"])
            p=s["properties"]
            self.assertEqual(set(p),{"question","role"} | ({"k"} if name=="rechercher" else set()))
            self.assertEqual(p["role"]["enum"],["public","interne","confidentiel"])
            self.assertEqual(p["role"]["default"],"public")
            self.assertEqual((p["question"]["minLength"],p["question"]["maxLength"]),(1,2000))
        k=tools["rechercher"].input_schema["properties"]["k"]
        self.assertEqual((k["type"],k["default"],k["minimum"],k["maximum"]),("integer",5,1,C["mcp"]["k_max"]))
        out=tools["rechercher"].output_schema
        item=out["properties"]["result"]["items"]
        if "$ref" in item:
            item=out["$defs"][item["$ref"].split("/")[-1]]
        self.assertEqual(set(item["required"]),{"identifiant","source","extrait","score"})
        self.assertEqual(item["properties"]["score"]["type"],"number")
        rep=tools["repondre"].output_schema
        self.assertEqual(set(rep["required"]),{"reponse","statut","citations","manque","avertissement"})
        self.assertEqual(rep["properties"]["statut"]["enum"],["complete","partielle","refus"])

    def test_arguments_refuses(self):
        from unittest.mock import Mock
        f=Mock(side_effect=interdit)
        bad=[{"question":""},{"question":" "},{"question":"a"*2001},{"k":0},{"k":21},
             {"k":True},{"k":"3"},{"role":"administrateur"},{"utilisateur":"autre"},
             {"matiere":"autre"},{"role_max":"confidentiel"},{"k_max":40}]
        calls=[("rechercher",{"question":"q"}|x) for x in bad]+[("repondre",{"k":3})]
        calls += [(n,dict(question="q",role="confidentiel")) for n in ("rechercher","repondre")]
        res=dialogue(creer_serveur(C,f),*calls)
        self.assertTrue(all(r.is_error for r in res))
        self.assertTrue(all("mcp.role_max" in str(r.content) for r in res[-2:]))
        f.assert_not_called()

    def contrat(self,politique):
        cfg=C|{"generation":C["generation"]|{"politique":politique}}
        r=dialogue(creer_serveur(cfg,exemple,simuler),*[("repondre",dict(question=q))
            for q in ("complete","partielle","refus","clarifier","erreur")])
        a,b,c,d=map(contenu,r[:4])
        self.assertEqual(a["statut"],"complete")
        self.assertEqual([x["cle"] for x in a["citations"]],["F1","F2"] if politique=="signaler" else ["F1"])
        self.assertEqual(a["citations"][0],dict(cle="F1",identifiant="cg#1",source="Conditions",date="2026-02-01"))
        self.assertIn("10 jours [F1]",a["reponse"])
        self.assertEqual("Sans frais" in a["reponse"],politique=="signaler")
        self.assertNotIn("F9",str(a))
        self.assertTrue(a["avertissement"])
        self.assertEqual((b["statut"],b["manque"],len(b["citations"])),("partielle","les frais",1))
        self.assertEqual((c["statut"],c["citations"]),("refus",[]))
        self.assertEqual(d["manque"],"Quel cours ?")
        self.assertTrue(r[4].is_error and "Ollama injoignable" in str(r[4].content))
        self.assertNotIn("privé",str(r[4].content))

    def test_repondre_signaler(self):
        self.contrat("signaler")

    def test_repondre_retirer(self):
        self.contrat("retirer")

    def passages(self,r,k):
        p=contenu(r)["result"]
        meta={d["id"]:d for d in taches.load(taches.DATA/"manifeste.json")}
        self.assertEqual(len({x["identifiant"] for x in p}),k)
        self.assertEqual(len(p),k)
        for x in p:
            doc,num=x["identifiant"].rsplit("#",1)
            self.assertTrue(num.isdigit() and meta[doc]["acces"]=="public")
            self.assertEqual(x["source"],meta[doc]["titre"])
            self.assertTrue(0<len(x["extrait"])<=1501 and abs(x["score"])<=1.001)

    def test_rechercher_question_dev(self):
        s=creer_serveur(C,Recherche(C,taches.construire_index,taches.rank))
        self.passages(dialogue(s,("rechercher",dict(question=Q,k=3)))[0],3)

    def test_taches_mcp_stdio(self):
        p=StdioServerParameters(command=sys.executable,args=["taches.py","mcp"],
            cwd=str(taches.ROOT),env=dict(os.environ))
        tools,r,e=dialogue(stdio_client(p),None,("rechercher",dict(question=Q,k=2)),
                             ("repondre",dict(question="q",role="confidentiel")))
        self.assertEqual({x.name for x in tools},{"rechercher","repondre"})
        self.passages(r,2)
        self.assertTrue(e.is_error and "mcp.role_max" in str(e.content))
