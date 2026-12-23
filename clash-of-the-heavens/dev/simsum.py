import json,sys,collections as C
docs=[json.load(open(f)) for f in sys.argv[1:]]; rows=[r for d in docs for r in d['rows']]; use=C.Counter(); dm=C.Counter(); kl=C.Counter()
for d in docs: use.update(d.get('use',{})); dm.update(d.get('dm',{})); kl.update(d.get('kills',{}))
errs=C.Counter(r['err'] for r in rows if r['err']); print('matches',len(rows),'errors',sum(errs.values()))
for e,n in errs.most_common(6): print(n,e[:420])
ok=[r for r in rows if not r['err']]
if ok:
    ts=sorted(r['t'] for r in ok); print('length s: min',ts[0],'median',ts[len(ts)//2],'max',ts[-1],'| unfinished',sum(r['w']=='none' for r in ok),'sudden',sum(bool(r.get('sudden')) for r in ok))
    w=C.Counter(); n=C.Counter(); d=C.Counter(); selfko=C.Counter(); kod=C.defaultdict(list); lost=C.Counter(); far=C.Counter()
    for r in ok:
        for g in (r['a'],r['b']): n[g]+=1
        w[r['w']]+=1; d[r['a']]+=r['dealt'][0]/max(1,r['t'])*60; d[r['b']]+=r['dealt'][1]/max(1,r['t'])*60
        for k in r['kos']:
            lost[k[0]]+=1; killer=r['a'] if k[0]==r['b'] else r['b']
            kod[killer].append(k[1])
            if k[6]<0 or k[6]>150: selfko[k[0]]+=1
    print('god        win%  dmg/min  avgKO%  falls | per match: melee dmg/kills, throws, then for alone side up down ultimate: uses/dmg per use/kills')
    for g in sorted(n,key=lambda g:-w[g]/n[g]): print(f"{g:11} {100*w[g]/n[g]:4.0f}  {d[g]/n[g]:6.0f}  {sum(kod[g])/max(1,len(kod[g])):6.0f}  {lost[g]/n[g]:4.2f} | M {dm[g+'M']/n[g]:4.0f}/{kl[g+'M']/n[g]:.2f}  T {dm[g+'T']/n[g]:3.0f}/{kl[g+'T']/n[g]:.2f} | "+'  '.join(f"{use[g+str(k)]/n[g]:4.1f}/{dm[g+str(k)]/max(1,use[g+str(k)]):4.1f}/{kl[g+str(k)]/n[g]:.2f}" for k in range(5)))
    st=C.Counter()
    for r in ok:
        for k,v in r['states'].items(): st[k]+=v
    tot=sum(st.values()); print({k:round(100*v/tot,1) for k,v in st.most_common()})
if ok and 'ar' in ok[0]:
    for a in sorted({r['ar'] for r in ok}):
        q=[r for r in ok if r['ar']==a]; t=sorted(r['t'] for r in q); kos=[k for r in q for k in r['kos']]; own=sum(k[6]<0 or k[6]>150 for k in kos)
        print('arena',a,'matches',len(q),'median s',t[len(t)//2],'max',t[-1],'unfinished',sum(r['w']=='none' for r in q),'own falls %',round(100*own/max(1,len(kos))),'KO at %',round(sum(k[1] for k in kos)/max(1,len(kos))),'dealt/min',round(sum(sum(r['dealt'])/max(1,r['t'])*60 for r in q)/len(q)))
