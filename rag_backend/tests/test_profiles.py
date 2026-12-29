import unittest,json
from unittest.mock import patch
import numpy as np
from fastapi.testclient import TestClient
from app.lab import app,get_store
from app.profiles import retrieve,context,EXPERIMENT,generate
from app import profile_contract as c
from app.ingestion import extract_document
from app.retrieval import VectorStore

class Encoder:
    def _encode(self,texts):
        return np.eye(1,384,dtype='float32').repeat(len(texts),0)

class Profiles(unittest.TestCase):
    def setUp(self):
        self.store=VectorStore(encoder=Encoder())
        self.store.add(extract_document(('\n'.join(f"alpha {i}" for i in range(12))).encode(),'fiction.txt'))
        self.client=TestClient(app)
        app.dependency_overrides[get_store]=lambda:self.store
        self.addCleanup(app.dependency_overrides.pop,get_store)

    def test_rank(self):
        for name,mode in [('B1','vector'),('B3','hybrid')]:
            self.assertEqual(retrieve(self.store,'alpha',name),self.store.search('alpha',5,mode))
        self.assertEqual(retrieve(None,'alpha','B0'),[])
        self.assertEqual(len(retrieve(self.store,'alpha','D10')),5)

    @staticmethod
    def chat(endpoint,body=None):
        if endpoint=='tags':return dict(models=[dict(name=c.MODEL,digest=c.DIGEST)])
        return dict(done=True,done_reason='stop',prompt_eval_count=20,eval_count=17,
                    message=dict(content=json.dumps(dict(action='answer',text='alpha',citations=['S9']))))

    def test_api(self):
        with patch.object(c,'local',side_effect=self.chat) as stub:
            for name in ('B0','B1','B3','D10',EXPERIMENT):
                r=self.client.post('/api/rag/profile',json=dict(profile=name,question='alpha'))
                self.assertEqual(r.status_code,200)
                self.assertEqual(r.json()['prediction']['action'],'abstain' if name==EXPERIMENT else 'answer')
                body=stub.call_args.args[1]
                self.assertEqual(body['options'],c.OPTIONS)
                payload=json.loads(body['messages'][1]['content'])
                self.assertEqual(len(payload['sources']),0 if name=='B0' else 5)
                self.assertEqual(payload['retrieval'],name!='B0')
            self.assertEqual(self.client.post('/api/rag/profile',json=dict(profile='unknown',question='x')).status_code,422)
            self.assertIn('/api/rag/ask',app.openapi()['paths'])

    def test_fail_closed(self):
        with patch.object(c,'local',return_value=dict(models=[])):
            with self.assertRaises(ValueError):generate('x','B1',{})
        with patch.object(c,'local',side_effect=[self.chat('tags'),dict(done=True,done_reason='length')]):
            with self.assertRaises(ValueError):generate('x','B1',{})
