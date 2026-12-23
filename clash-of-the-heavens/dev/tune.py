import sys,re,os
S=os.path.dirname(os.path.abspath(__file__))+'/parts/'
def god(s,i): a=s.index("id: '%s'"%i); b=s.find("    id: '",a+5); return a,(b if b>0 else s.index("\n];",a))
def kit(s,i): a=s.index("\n  %s: ["%i,s.index("const KIT")); return a,s.index("\n  ]",a)
def sub(s,span,a,b):
    x,y=span; t=s[x:y]; assert t.count(a)==1,(a,t.count(a)); return s[:x]+t.replace(a,b)+s[y:]
def run(R,K,X=()):
    r=open(S+'20_roster.js').read()
    for g,a,b in R: r=sub(r,god(r,g),a,b)
    open(S+'20_roster.js','w').write(r); k=open(S+'85_powers.js').read()
    for g,a,b in K: k=sub(k,kit(k,g),a,b)
    open(S+'85_powers.js','w').write(k)
    for f,a,b in X:
        t=open(S+f).read(); assert t.count(a)==1,(f,a,t.count(a)); open(S+f,'w').write(t.replace(a,b))
