import json,re,sys,collections,os
HERE=os.path.dirname(os.path.abspath(__file__))
H=re.compile(r'[가-힣ㄱ-ㆎ]+'); CY=re.compile(r'[Ѐ-ӿ]')
def chk(kind,f):
    src=json.load(open(os.path.join(HERE,'%s_atoms.json'%kind),encoding='utf-8'))
    c=int(re.search(r'_(\d+)\.tsv',f).group(1)); N=1000 if kind=='s' else 500
    exp=set(range(c*N,min((c+1)*N,len(src)))); seen=set(); bad=0
    for l in open(f,encoding='utf-8'):
        l=l.rstrip('\n')
        if not l: continue
        i,v=l.split('\t',1); i=int(i); seen.add(i); s=src[i] if kind=='s' else src[i][2:]
        if '\t' in v: print('TAB',i); bad+=1
        ka=collections.Counter(H.findall(s)); kv=collections.Counter(H.findall(v))
        if any(kv[k]<n for k,n in ka.items()): print('KO',i); bad+=1
        if v.count('"')<s.count('"'): print('QUOTE',i); bad+=1
        if re.findall(r'\{\w*\}',s)!=re.findall(r'\{\w*\}',v): print('BRACE',i); bad+=1
        if kind=='p':
            if sorted(re.findall(r'⟦\d+⟧',s))!=sorted(re.findall(r'⟦\d+⟧',v)): print('PH',i); bad+=1
            if re.findall(r'<[^>]+>',s)!=re.findall(r'<[^>]+>',v): print('TAG',i); bad+=1
        elif sorted(re.findall(r'<[^>]+>',s))!=sorted(re.findall(r'<[^>]+>',v)): print('TAG',i); bad+=1
        if re.search(r'[A-Za-z]{3,}',re.sub(r'<[^>]+>','',s)) and not CY.search(v) and v.strip()!=s.strip(): print('NOCYR',i); bad+=1
    print(f,'missing',sorted(exp-seen)[:8],len(exp-seen),'extra',len(seen-exp),'bad',bad)
for f in sys.argv[1:]:
    chk('s' if '/s_tr_' in f or f.startswith('s_tr_') else 'p', f)
