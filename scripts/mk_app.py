#!/usr/bin/env python3
"""Friends/app build: index.html (dev build) -> app/www (PWA for iOS/Android, and the Android APK's assets).

Differences from the dev build:
  * three.js is served next to the page (no CDN, works offline)
  * revive rule is fixed to Kut: every revive costs one Kut talisman, the test chip is gone from the pause menu
  * PWA: manifest, icons, iOS home-screen meta, service worker (offline)
  * hooks for the Android shell: back button pauses / resumes, app to background pauses and silences audio
The dev build (index.html, the artifact) is not touched.

usage: python3 scripts/split.py work/index.html . && python3 scripts/mk_app.py
"""
import hashlib
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'index.html')
APP = os.path.join(ROOT, 'app')
OUT = os.path.join(APP, 'www')
THREE = os.path.join(ROOT, 'vendor', 'three', 'package', 'build', 'three.min.js')

s = open(SRC, encoding='utf-8').read()


def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, 'expected exactly one match (%d): %r' % (n, old[:90])
    s = s.replace(old, new)


# three.js next to the page
OWN = 'veri/three-r188.min.js' in s   # from r188 on the engine lies in veri/
if not OWN: rep('<script src="https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"></script>', '<script src="three.min.js"></script>')
rep("pixFail('3B MOTORU YÜKLENEMEDİ. İNTERNET BAĞLANTINI KONTROL EDİP SAYFAYI YENİLE.')", "pixFail('3B MOTORU YÜKLENEMEDİ. UYGULAMAYI KAPATIP YENİDEN AÇ.')")

# PWA + iOS home screen
rep('<meta name="theme-color" content="#1b1427">', '\n'.join([
    '<meta name="theme-color" content="#1b1427">',
    '<link rel="manifest" href="manifest.webmanifest">',
    '<link rel="icon" href="icons/icon-192.png">',
    '<link rel="apple-touch-icon" href="icons/icon-180.png">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-title" content="Pixrun">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black">']))
rep('</body>', "<script>if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname!=='appassets.androidplatform.net')addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});</script>\n</body>")

# revive rule: Kut only
rep('kut: 0, testRev: true,', 'kut: 0, testRev: false,')
rep("  if (!(SAVE.qAuto >= 0 && SAVE.qAuto <= 5)) SAVE.qAuto = 0;\n}",
    "  if (!(SAVE.qAuto >= 0 && SAVE.qAuto <= 5)) SAVE.qAuto = 0;\n  SAVE.testRev = false; // app build: every revive costs a Kut talisman\n}")
PSW = ", ['testrev', 'Canlanma', SAVE.testRev ? 'Test' : 'Kut']]"
if PSW in s: rep(PSW, ']')   # the test switch of the pause page (gone from the page itself since V47)
rep("    case 'testrev': SAVE.testRev = !SAVE.testRev;", "    case 'testrev__app': SAVE.testRev = !SAVE.testRev;")
rep("testRev: (b) => { if (b != null) SAVE.testRev = !!b; return SAVE.testRev; },", "testRev: () => SAVE.testRev,")

# Android shell hooks (MainActivity calls these)
VIS = """  else if (AU.ac && AU.ac.state === 'suspended' && STATE !== 'pause') AU.ac.resume().catch(() => {});
});
"""
rep(VIS, VIS + """// app shell (Android): back pauses a run, resumes from pause, leaves the results screen; false = close the app
window.__pxBack = () => {
  if (STATE === 'run' || STATE === 'count') { pauseGame(); return true; }
  if (STATE === 'pause') { resumeGame(); return true; }
  if (STATE === 'over') { toMenu(); return true; }
  if (STATE === 'menu' && window.__pxMenuBack && window.__pxMenuBack()) return true;   // (v7) a menu page closes first
  return STATE !== 'menu' && STATE !== 'boot';
};
window.__pxSleep = () => { pauseGame(); if (AU.ac && AU.ac.state === 'running') AU.ac.suspend().catch(() => {}); };
window.__pxWake = () => { if (AU.ac && AU.ac.state === 'suspended' && STATE !== 'pause') AU.ac.resume().catch(() => {}); };
""")

build = hashlib.sha256(s.encode('utf-8')).hexdigest()[:10]

if os.path.isdir(OUT):
    shutil.rmtree(OUT)
os.makedirs(OUT)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(s)
if not OWN: shutil.copyfile(THREE, os.path.join(OUT, 'three.min.js'))
VERI = re.findall(r'<script src="(veri/[\w.-]+)"></script>', s)   # models and pictures (scripts/split.py)
VERI += [v for v in re.findall(r"'(veri/(?:diyar\d|sayfa)-[\w.-]+)'", s) if v not in VERI]   # V50: the lands, fetched while he plays
assert len(VERI) >= 3, 'run scripts/split.py first'
os.makedirs(os.path.join(OUT, 'veri'))
for v in VERI: shutil.copyfile(os.path.join(ROOT, v), os.path.join(OUT, v))
shutil.copyfile(os.path.join(APP, 'src', 'manifest.webmanifest'), os.path.join(OUT, 'manifest.webmanifest'))
shutil.copyfile(os.path.join(APP, 'src', 'indir.html'), os.path.join(OUT, 'indir.html'))
sw = open(os.path.join(APP, 'src', 'sw.js'), encoding='utf-8').read()
if OWN: sw = sw.replace("'three.min.js', ", '')
assert sw.count('__BUILD__') == 1 and sw.count('__VERI__') == 1
open(os.path.join(OUT, 'sw.js'), 'w', encoding='utf-8').write(sw.replace('__BUILD__', build).replace('__VERI__', ', '.join("'%s'" % v for v in VERI)))
open(os.path.join(OUT, 'surum.txt'), 'w').write(build + '\n')
subprocess.check_call([sys.executable, os.path.join(ROOT, 'scripts', 'mk_icons.py')])
print('app/www ok, build', build, 'index', len(s.encode('utf-8')), 'bytes')
