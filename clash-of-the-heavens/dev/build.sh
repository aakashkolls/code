#!/bin/bash
# Joins the source parts into one self-contained index.html
S=$(cd "$(dirname "$0")" && pwd); cd "$S/parts"
python3 - "$S" <<'PY'
import sys
S=sys.argv[1]; P=S+'/parts/'
head=open(P+'00_head.html').read().replace('/*FONTS*/\n', open(S+'/fonts/fonts.css').read())
js=''.join(open(P+f).read().rstrip()+'\n\n' for f in ['10_core.js','30_rig.js','20_roster.js','22_roster_new.js','40_looks.js','42_wardrobe.js','44_looks_new.js','46_heroines.js','48_party.js','50_fx.js','60_stage.js','70_fighter.js','80_specials.js','85_powers.js','86_powers_new.js','88_gifts.js','90_ai.js','95_game.js','96_online.js','99_ui.js'])
out=head+js.rstrip()+'\n</script>\n</body>\n</html>\n'
open(S+'/index.html','w').write(out); print(len(out),'bytes',out.count('\n'),'lines')
PY
