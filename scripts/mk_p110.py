#!/usr/bin/env python3
# V33: the end of a fight (v33end.js): the pages after a lost fight, the old ring switched off, the revive's light inside a fight
import os
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', 'work', 'index.html'); s = open(W, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep("deathReason === 'caught' ? chaserName() + ' SENİ YAKALADI' : deathReason === 'fall' ? 'ÇUKURA DÜŞTÜN!' : 'ÇARPIŞMA!'", 'dthTxt()', 5)
rep("deathReason === 'caught' ? chaserName() + ' SENİ YAKALADI' : deathReason === 'fall' ? 'ÇUKURA DÜŞTÜN' : 'ÇARPIŞMA'", 'dthTxt()')
rep('function rgWant() {', 'function rgWant__v32() {'); rep('function kutPillar() {', 'function kutPillar__v32() {'); rep('function drawMeyPage() {', 'function drawMeyPage__v33() {'); rep('function meyDone(win) {', 'function meyDone__v32(win) {')
for f in ['drawPause()', 'drawRevive()', 'onButton(id)']: rep('function %s {' % f, 'function %s__v33(%s {' % tuple(f.split('(')))
rep('function drawOver() {', 'function drawOver__v33() {'); rep('function startRun() {', 'function startRun__v33() {')
a = "function calibrateObs() {"; rep(a, open(os.path.join(HERE, 'v33end.js'), encoding='utf-8').read() + a)
open(W, 'w', encoding='utf-8').write(s); print('mk_p110 ok')
