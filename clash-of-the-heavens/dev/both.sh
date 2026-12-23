#!/bin/bash
# both.sh <seeds> <secs>: hard and medium at once, two shards each
cd "$(dirname "$0")"; rm -f q[hm][01].json
for i in 0 1; do timeout 115 node sim.js hard hard $1 $i/2 qh$i.json $2 & timeout 115 node sim.js medium medium $1 $i/2 qm$i.json $2 & done; wait
echo HARD; python3 simsum.py qh[01].json; echo MEDIUM; python3 simsum.py qm[01].json
