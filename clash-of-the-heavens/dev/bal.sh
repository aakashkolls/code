#!/bin/bash
# bal.sh <level> <seeds> <secs>: balance check over all pairs, three shards at a time
cd "$(dirname "$0")"; rm -f h[0-2].json; for i in 0 1 2; do timeout 118 node sim.js $1 $1 $2 $i/3 h$i.json $3 & done; wait; python3 simsum.py h[0-2].json
