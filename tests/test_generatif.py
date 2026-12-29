from types import SimpleNamespace
import taches
from livraison.generatif import score, resume


def test_action_et_variantes():
    q={'r04':{'answer_mode':'grounded','acceptable_answers':['bleu']},
       'reponse_attendue':'azur','preuves':[dict(doc_id='D',page=2,ligne=None,extrait='couleur du ciel')]}
    chunks=[('D',SimpleNamespace(page=2,text='couleur du ciel'))]
    a=score(q,dict(action='answer',text='bleu',citations=['S1','S1','S2']),[0],chunks)
    assert a['metrics']['em']==a['metrics']['f1']==1
    assert a['metrics']['citation_accuracy']==.5
    assert a['metrics']['citation_coverage']==1
    assert 'citation_coverage' not in score(q,dict(action='answer',text='bleu',citations=[]),[],[])['metrics']


def test_refus_et_clarification():
    rows=[]
    for mode,texte in [('abstain',''),('abstain','incohérent'),('clarify','Quel cours ?')]:
        rows.append(score({'r04':{'answer_mode':mode}},dict(action=mode,text=texte,citations=[]),[],[]))
    a=resume(rows)
    assert a['abstention']['recall']==.5
    assert a['clarification']['precision']==1
    assert a['action_correct']['value']==2/3
    assert a['em']=={'value':None,'n':0}
