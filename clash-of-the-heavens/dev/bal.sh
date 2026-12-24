#!/bin/bash
# bal.sh <seeds> <secs>: both.sh, one line: god:hard/medium win %
cd "$(dirname "$0")"; bash both.sh $1 $2 > both.txt 2>&1; python3 - <<'PY'
import re
t=open('both.txt').read(); h,m=t.split('MEDIUM'); d={}
for k,x in ((0,h),(1,m)):
    for l in x.split('\n'):
        r=re.match(r'(\w+)\s+(\d+)\s+(\d+)\s+(\d+)\s',l)
        if r: d.setdefault(r[1],[0,0])[k]=int(r[2])
print(' '.join(f'{g}:{a}/{b}' for g,(a,b) in sorted(d.items(),key=lambda q:-sum(q[1])))); print(re.findall('matches.*errors.*',t))
PY
