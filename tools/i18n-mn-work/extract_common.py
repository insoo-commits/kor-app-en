import re
BLOCK=r'(?:h2|h3|p|th|td|figcaption|div|li)'
blockre=re.compile(r'<('+BLOCK+r')(\s[^>]*)?>((?:(?!<(?:/?(?:div|p|table|tr|td|th|section|figure|ul|ol|li|h2|h3|figcaption))[\s>]).)*?)</\1>',re.S)
inl=re.compile(r'<(span|small|div)\s+class="(?:ko|r)(?: [^"]*)?"[^>]*>.*?</\1>|<img[^>]*>',re.S)
def protect(s):
    ph=[]
    def f(m): ph.append(m.group(0)); return '⟦%d⟧'%len(ph)
    return inl.sub(f,s),ph
def unprotect(t,ph):
    return re.sub(r'⟦(\d+)⟧',lambda m: ph[int(m.group(1))-1],t)
def translate_html(h,tr):
    def rep(m):
        attrs=m.group(2) or ''
        if re.search(r'class="[^"]*\bko\b',attrs): return m.group(0)
        t,ph=protect(m.group(3))
        if not re.search(r'[A-Za-z]{2}',re.sub(r'<[^>]+>','',t)): return m.group(0)
        v=tr(t)
        return '<%s%s>%s</%s>'%(m.group(1),attrs,unprotect(v,ph),m.group(1))
    return blockre.sub(rep,h)
