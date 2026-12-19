# V26: story in parts (27, fixed roads, a save stone, tamgas, stars), SERBEST KOŞU (gates, the camp and its blessings, the weekly
# road, the day's tamga, a share card), items that count in the arena, the counter and the ranged chip.
import re
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
names = ['arnShoot', 'arnSpecial', 'arnHit', 'arnRageK', 'arnIWin', 'arnHurt', 'arnOnPerfect', 'arnNear', 'arnTap', 'arnStart', 'arnEnd', 'arnHud', 'itemLines',
         'storyBegin', 'resetRun', 'stLore', 'drawStoryIntro', 'storySlots', 'tgPlan', 'storyFinish', 'drawStoryMap',
         'speedFor', 'mult', 'realmCoinK', 'activatePU', 'canRevive', 'updateDayNight', 'hpDamage', 'startRun', 'finishRun', 'toMenu',
         'msl', 'meyBtnRect', 'drawMeyBtn', 'drawStoryBtn', 'drawMenu', 'onButton', 'drawPause', 'drawHUD', 'drawOver', 'update']
for f in names:
    c = len(re.findall(r'(?m)^function ' + f + r'\(', s)); assert c == 1, (f, c)
    s = re.sub(r'(?m)^function ' + f + r'\(', 'function ' + f + '__v36(', s)
js = '\n'.join(open('scripts/' + n).read() for n in ['v26a.js', 'v26b.js', 'v26c.js'])
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p87 ok')
