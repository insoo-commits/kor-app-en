import re, json
CRED=re.compile(r'<small>(Photo:[^<]*)</small>\s*$')
TERM=re.compile(r'^⟦1⟧ ⟦2⟧<span class="m">(.*)</span>$',re.S)
def atom_of(u):
    m=TERM.match(u)
    if m: return ('M',m.group(1)),None
    c=CRED.search(u)
    if c: return ('T',u[:c.start()]),c.group(1)
    return ('T',u),None
