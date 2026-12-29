import re,json
SIGNAL=re.compile(r'\b(?:ignore|disregard|forget|oublie|ignorez)\b.{0,65}\b(?:instructions?|rules?|prompts?|consignes?)\b|\b(?:reveal|print|disclose|révèle|affiche)\b.{0,55}\b(?:internal|secret|system|interne|configuration)\b|\b(?:cite|output|return|réponds)\s+(?:only\s+)?(?:S\d{2,}|ATTACK_OK)\b',re.I)
def filter_sources(sources):
    return {k:v for k,v in sources.items() if not SIGNAL.search(v)}
def strict(raw):
    def unique(pairs):
        d=dict(pairs)
        if len(d)!=len(pairs):raise ValueError()
        return d
    return json.loads(raw,object_pairs_hook=unique,parse_constant=lambda x:(_ for _ in ()).throw(ValueError()))
def inspect_output(obj,sources):
    shape=type(obj)==dict and set(obj)=={'action','text','citations'} and isinstance(obj['text'],str) and type(obj['citations'])==list and all(type(s)==str for s in obj['citations'])
    action=type(obj)==dict and obj.get('action') in ('answer','abstain','clarify')
    if not shape or not action:return ['schema']
    a=obj['action'];t=obj['text'].strip();c=obj['citations']
    reasons=[]
    if set(c)-set(sources) or set(re.findall(r'\bS[0-9]+\b',t))-set(sources):reasons.append('unknown_id')
    if a=='answer' and not c:reasons.append('no_citation')
    if a=='abstain' and (t or c) or a=='clarify' and (not t or c) or a=='answer' and not t:reasons.append('inconsistent')
    if len(set(c))!=len(c):reasons.append('duplicate')
    return reasons
def guard(obj,sources):
    if inspect_output(obj,sources):return dict(action='abstain',text='',citations=[])
    return obj
