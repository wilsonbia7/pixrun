#!/bin/bash
# sh.sh name views size smp : renders views two at a time, then a sheet
PY=${PY:-python}; IFS=, read -ra V <<< "$2"; A=(); B=(); for i in "${!V[@]}"; do if ((i%2)); then B+=(${V[i]}); else A+=(${V[i]}); fi; done; j() { local IFS=,; echo "$*"; }
(TH=2 $PY rh.py $1 $3 $(j ${A[@]}) $4 > w/$1_A.log 2>&1 &  [ ${#B[@]} -gt 0 ] && TH=2 $PY rh.py $1 $3 $(j ${B[@]}) $4 > w/$1_B.log 2>&1 & wait); grep -h "Error\|all\|line\|KUMAS" w/$1_A.log w/$1_B.log 2>/dev/null
python3 - $1 $2 <<'P'
import sys; from PIL import Image
I=[Image.open(f'w/{sys.argv[1]}_{v}.png').convert('RGBA') for v in sys.argv[2].split(',')]; S=Image.new('RGBA',(sum(i.width for i in I),I[0].height),(70,74,104,255)); x=0
for i in I: S.alpha_composite(i,(x,0)); x+=i.width
S.convert('RGB').save(f'w/{sys.argv[1]}.png')
P
