"""Genera data/dic.tsv. Solo hace falta si se cambian las fuentes.
Uso: python3 tools/dic.py CARPETA  (con cefrj.csv, oct.csv, cmu.json, omw-en.xml, omw-es.xml)
Fuentes: CEFR-J 1.5 y Octanove C1/C2 (openlanguageprofiles/olp-en-cefrj), Open Multilingual Wordnet 1.4
(omwn/omw-data), CMUdict. Columnas: palabra, español, nivel, IPA, categorías, familia, 1 si es automática.
Si el español está vacío, la palabra está en temas.txt."""
import csv,json,collections,re,sys,os
from xml.etree.ElementTree import iterparse
S=sys.argv[1];D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')
LV='A1 A2 B1 B2 C1 C2'.split();P={'noun':'n','verb':'v','adjective':'a','adverb':'r'}
def load(f):
    lem=collections.defaultdict(list);der=collections.defaultdict(list)
    for _,e in iterparse(f'{S}/{f}'):
        if e.tag!='LexicalEntry':
            if e.tag=='Synset': e.clear()
            continue
        l=e.find('Lemma');w=l.get('writtenForm').lower();p=l.get('partOfSpeech').replace('s','a')
        for s in e.findall('Sense'):
            c=s.find('Count');lem[w,p].append((s.get('synset')[7:],int(c.text) if c is not None else 0))
            for r in s.findall('SenseRelation'):
                if r.get('relType')=='derivation':
                    m=re.match(r'omw-en-(.+)-\d{8}-\w$',r.get('target'))
                    if m and m[1].lower() not in der[w]: der[w].append(m[1].lower())
        e.clear()
    return lem,der
en,der=load('omw-en.xml');es,_=load('omw-es.xml')
bys=collections.defaultdict(list);poly=collections.Counter()
for (w,p),ss in es.items():
    poly[w]+=len(ss)
    for s,_ in ss: bys[s].append(w)
nouns={w for w,p in en if p=='n'}
def tr(w,p):
    ss=sorted(en.get((w,p),[]),key=lambda x:-x[1]);tot=sum(c for _,c in ss);sc=collections.Counter()
    for i,(s,c) in enumerate(ss):
        for e in bys.get(s,[]):
            if re.search(r'[×\d.]|(idae|iformes|ptera)$|_.*_',e) or len(e)<3 or (e!=w and '_' in e and e in nouns): continue
            sc[e]+=(c+.5)/(tot+.5*len(ss))+(.15 if i==0 else 0)
    if not sc: return []
    r=sorted(sc,key=lambda e:-(sc[e]+min(poly[e],20)*.004));top=sc[r[0]]
    if top<.22: return []
    return [e.replace('_',' ') for e in r if sc[e]>=.35*top][:2]
A=dict(zip('AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(),
 'ɑ æ ʌ ɔ aʊ aɪ b tʃ d ð ɛ ɝ eɪ f ɡ h ɪ i dʒ k l m n ŋ oʊ ɔɪ p r s ʃ t θ ʊ u v w j z ʒ'.split()))
cmu=json.load(open(f'{S}/cmu.json'))
def ipa(w):
    out=[]
    for x in re.split(r'[ -]',w.lower()):
        a=cmu.get(x)
        if not a: return ''
        ph=a.split("#")[0].split();vow=sum(q[-1].isdigit() for q in ph);r='';on=''
        for q in ph:
            k=q.rstrip('012');n=q[-1]
            if not n.isdigit(): on+=A[k];continue
            v={'AH':'ə','ER':'ɚ'}.get(k,A[k]) if n=='0' else A[k]
            mark={'1':'ˈ','2':'ˌ'}.get(n,'') if vow>1 else ''
            # el acento va delante del ataque silábico
            cut=0
            if r and mark:
                m=re.search(r'(?:s?[ptkbdɡfθʃ]?[rlwj]|s[ptkmn]|tʃ|dʒ|[^ŋ])$',on);cut=m.start() if m else len(on)
            r+=on[:cut]+mark+on[cut:]+v;on=''
        out.append(r+on)
    return ' '.join(out)
lvl={};pos=collections.defaultdict(str)
for f in('cefrj.csv','oct.csv'):
    for r in csv.DictReader(open(f'{S}/{f}',encoding='utf-8-sig')):
        w=(r['headword'] or '').split('/')[0].strip();l=r['CEFR']
        if not w or l not in LV: continue
        if w not in lvl or LV.index(l)<LV.index(lvl[w]): lvl[w]=l
        p=P.get(r['pos'],'')
        if p not in pos[w]: pos[w]+=p
def curated(f):
    return {i.split('=')[0]:i.split('=')[1] for l in open(f'{D}/{f}',encoding='utf-8') if l[0]!='#' for i in l.strip().split(';')}
T=curated('temas.txt');M=curated('mas.txt');rows={}
for w in T: rows[w]=['',0]
for w,e in M.items():
    if w not in rows: rows[w]=[e,0]
for w,l in lvl.items():
    if w in rows: continue
    e=[]
    for p in pos[w]:
        for x in tr(w.lower(),p)[:2 if len(pos[w])==1 else 1]:
            if x not in e: e.append(x)
    if e: rows[w]=[', '.join(e),0 if l in('A1','A2') else 1]
low={w.lower():w for w in rows}
g=lambda w:lvl.get(w) or lvl.get(w[0].upper()+w[1:]) or ('C1' if w in ADV else 'B1')
ADV=set(next(l for i,l in enumerate(open(f'{D}/temas.txt',encoding='utf-8').read().split('\n')) if 'ubiquitous=' in l).replace('=',';').split(';'))
with open(f'{D}/dic.tsv','w',encoding='utf-8') as o:
    for w in sorted(rows,key=str.lower):
        e,a=rows[w];fam=[low[x] for x in der.get(w.lower(),[]) if x in low and x!=w.lower()][:5]
        o.write('\t'.join([w,e,g(w),ipa(w),pos[w],','.join(fam),'1' if a else '']).rstrip('\t')+'\n')
print(len(rows),'palabras,',sum(a for _,a in rows.values()),'automáticas')
