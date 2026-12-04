import json,glob,re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0,HERE)
from extract_common import *
from atoms import *
R=os.path.join(ROOT,'src/i18n/mn/')
os.makedirs(R+'info',exist_ok=True)
os.chdir(HERE)
def load(pat):
    d={}
    for f in sorted(glob.glob(pat)):
        for l in open(f,encoding='utf-8'):
            l=l.rstrip('\n')
            if l: i,v=l.split('\t',1); d[int(i)]=v
    return d
S=json.load(open('s_atoms.json',encoding='utf-8')); st=load('s_tr_*.tsv')
P=json.load(open('p_atoms.json',encoding='utf-8')); pt=load('p_tr_*.tsv')
ms=[i for i in range(len(S)) if i not in st]; mp=[i for i in range(len(P)) if i not in pt]
print('missing strings',len(ms),'pages',len(mp))
if ms or mp: sys.exit(1)
with open(R+'strings.tsv','w',encoding='utf-8') as f:
    f.write("# English\tMongolian (mn). Machine-made by Claude: please have a native speaker check it.\n")
    for i,k in enumerate(S): f.write(k+'\t'+st[i].strip()+'\n')
idx={a:i for i,a in enumerate(P)}; errs=[]
def credit(c): return c.replace('Photo:','Зураг:').replace('Public domain','Нийтийн өмч').replace('Government of the Republic of Korea','БНСУ-ын Засгийн газар')
def T(u):
    a,c=atom_of(u); k=a[0]+'|'+a[1]; v=pt[idx[k]]
    if sorted(re.findall(r'⟦\d+⟧',a[1]))!=sorted(re.findall(r'⟦\d+⟧',v)) or re.findall(r'<[^>]+>',a[1])!=re.findall(r'<[^>]+>',v): errs.append(idx[k])
    if a[0]=='M': return '⟦1⟧ ⟦2⟧<span class="m">%s</span>'%v
    return v+('<small>%s</small>'%credit(c) if c else '')
pages=json.load(open('pages_en.json',encoding='utf-8'))
for code,h in pages.items():
    v=translate_html(h,T)
    ko=lambda s: sorted(re.findall(r'class="(?:ko|r)[^"]*"[^>]*>[^<]*<',s))
    if ko(h)!=ko(v) or re.findall(r'<[^>]+>',h)!=re.findall(r'<[^>]+>',v): errs.append(code)
    open(R+'info/%s.html'%code,'w',encoding='utf-8').write(v)
print('pages',len(pages),'errors',errs[:10],len(errs))
