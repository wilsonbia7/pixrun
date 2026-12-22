PY=${PY:-python}; W=1080
(TH=2 $PY cliff.py bg $W 26; TH=2 $PY cliff.py haze $W 5) > w/bg.log 2>&1 &
(TH=2 $PY cliff.py hero $W 30 -14; TH=2 $PY cliff.py id $W 1 -14; TH=2 $PY cliff.py hero $W 26 152 _b; TH=2 $PY cliff.py id $W 1 152 _b) > w/hero.log 2>&1 &
wait; echo bitti
