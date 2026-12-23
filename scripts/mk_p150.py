# V39: the end of a run shows what it gave and what is near
import sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p150')
# a fall in a chapter: the same nearest goals under the numbers
p.rep("lossCard(FG.loss, 8, y, W - 16, h, h > 200); } ubt(cp ? 'TAŞTAN DEVAM'", "lossCard(FG.loss, 8, y, W - 16, h, h > 200); } else if (!lc && b1 - y > 74) gnGoals(y, b1 - y - 4, 3); ubt(cp ? 'TAŞTAN DEVAM'")
p.rep("function resetRun() {\n  lndSet(); resetRun__v36();", "function resetRun() {\n  gnStart(); lndSet(); resetRun__v36();")
p.add(open('scripts/v39end.js', encoding='utf-8').read())
p.done()
