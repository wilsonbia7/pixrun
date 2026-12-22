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
# the four missions of the old arena: what the new fight asks instead (the ids stay: old saves keep theirs)
rep("tx: 'ARENADA {n} KEZ KIL PAYI KAÇ', n: [3, 6, 10]", "tx: 'SAVAŞTA {n} KEZ TAM ANINDA YUVARLAN', n: [2, 4, 8]")
rep("tx: 'PATRONUN ZAYIFLIĞIYLA {n} KEZ VUR', n: [2, 4, 8]", "tx: 'SAVAŞTA {n} VURUŞLUK SERİ YAP', n: [15, 25, 40]")
rep("tx: '{n} CESUR VURUŞ YAP (3 KIL PAYI, SONRA VUR)', n: [1, 2, 3]", "tx: 'SAVAŞTA {n} YETENEK KULLAN', n: [4, 8, 15]")
rep("tx: 'KAYAYI GERİ FIRLATIP {n} KEZ VUR', n: [1, 2, 4]", "tx: 'PATRONU {n} KEZ SERSEMLET', n: [1, 2, 4]")
rep('function yqTick() {', 'function yqTick__v33() {')
# a chapter's land is always 3 km (the open road's are 1.5): the place was counted before the length was set
rep('function stpLand(ch) { return stTheme(ch) * WORLD_LEN; }', 'function stpLand(ch) { return stTheme(ch) * 3000; }')
rep("drawText(PU_NAME[u.t], x + 30, ry + 5, 7, 1, 'left');", "drawText(PU_NAME[u.t], x + 30, ry + 4, 7, 1, 'left');")   # Ş over E
a = "function calibrateObs() {"; rep(a, open(os.path.join(HERE, 'v33end.js'), encoding='utf-8').read() + a)
open(W, 'w', encoding='utf-8').write(s); print('mk_p110 ok')
