#!/bin/bash
# online tests against a fixed copy of the build, two at a time: run.sh <group>
cd "$(dirname "$0")/net"
two() { timeout 170 node $1 > ../log_$3.txt 2>&1 & timeout 170 node $2 > ../log_$4.txt 2>&1 & wait; for f in $3 $4; do echo "== $f"; tail -n 3 ../log_$f.txt | cut -c1-300; grep -h "FAIL\|threw\|page errors" ../log_$f.txt | sort -u | cut -c1-300; done; }
case $1 in
1) two "duo_wire.js 9100 both" "duo_wire.js 9200 relay" both relay;;
2) two "duo_wire.js 9300 blocked" "edge.js 9400" blocked edge;;
3) two "routes.js 9500" "away.js 9600" routes away;;
4) two "hosted.js 9700" "hosted.js 9800 relay" hosted hostedrelay;;
5) two "stay.js 9900" "stay.js 9950 relay" stay stayrelay;;
6) two "duo_room.js" "away_room.js" room awayroom;;
esac
