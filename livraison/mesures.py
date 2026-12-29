"""Mesures CH1/CH7 séparées des mesures R05 sur fragments alignés."""
import math
import re
import unicodedata
from statistics import mean

def norm(text):
    text = unicodedata.normalize('NFKD', text.lower())
    return ''.join(x for x in text if not unicodedata.combining(x)
                   and not re.match('[ً-ْـ]', x) and (x.isalnum() or x == '_'))

def dcg(gains):
    return sum((2**g - 1)/math.log2(rank+1) for rank,g in enumerate(gains,1))

def rr(rel):
    return next((1/i for i,v in enumerate(rel,1) if v),0.)

def kit(hits, docs, texts, evidence):
    quotes=[norm(p['extrait']) for p in evidence]
    if not all(quotes):
        raise ValueError('Preuve vide après normalisation')
    relevant={p['doc_id'] for p in evidence}
    found=[{i for i,s in enumerate(quotes) if s in t} for t in texts]
    gain=[2 if f else int(doc in relevant) for f,doc in zip(found,docs)]
    ranked=[found[i] for i in hits[:10]]
    ideal=dcg(sorted(gain,reverse=True)[:10])
    values={'mrr':rr(ranked),'rappel_max':len(set().union(*found))/len(quotes),
            'ndcg@10':dcg([gain[i] for i in hits[:10]])/ideal if ideal else 0.}
    for k in (1,5,10):
        values[f'rappel@{k}']=len(set().union(*ranked[:k]))/len(quotes)
        values[f'precision@{k}']=sum(map(bool,ranked[:k]))/k
    return values

def historical(hits, chunks, evidence):
    matches=[]
    for p in evidence:
        quote=' '.join(p['extrait'].split())
        spans={i for i,(doc,chunk) in enumerate(chunks)
               if doc==p['doc_id'] and chunk.page==p['page']
               and (chunk.page or int(chunk.location.split()[-1]))==(p['page'] or p['ligne'])
               and quote in ' '.join(chunk.text.split())}
        if not spans:
            return None
        matches.append(spans)
    gold=set.union(*matches)
    rel=[int(i in gold) for i in hits[:5]]
    return {'recall@5':sum(rel)/len(gold),'precision@5':sum(rel)/5,
            'mrr@5':rr(rel),'ndcg@5':dcg(rel)/dcg([1]*min(5,len(gold)))}

def aggregate(rows):
    return {'n':len(rows),**{k:mean(row[k] for row in rows) for k in rows[0]}}
