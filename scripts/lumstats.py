# brightness stats per frame: mean luma, 10th percentile, share of near-black pixels (whole frame below the HUD, and the road
# area in the lower middle where the runner and the obstacles are)
import sys, glob, os
from PIL import Image
def stats(f):
    im = Image.open(f).convert('RGB'); w, h = im.size
    def region(x0, y0, x1, y1):
        px = list(im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h))).resize((60, 60)).getdata())
        L = sorted((0.299 * r + 0.587 * g + 0.114 * b) / 255 for r, g, b in px)
        n = len(L)
        return sum(L) / n, L[n // 10], sum(1 for v in L if v < 0.07) / n
    return region(0, 0.08, 1, 1), region(0.15, 0.45, 0.85, 0.95)
rows = []
for f in sorted(glob.glob(os.path.join(sys.argv[1], 'd*.png'))):
    (m, p10, blk), (rm, rp10, rblk) = stats(f)
    rows.append((os.path.basename(f)[:-4], m, p10, blk, rm, rp10, rblk))
print('%-22s %6s %6s %6s | %6s %6s %6s' % ('frame', 'mean', 'p10', 'blk', 'road', 'rp10', 'rblk'))
for r in rows: print('%-22s %6.3f %6.3f %6.2f | %6.3f %6.3f %6.2f' % r)
bad = [r for r in rows if r[6] > 0.25 or r[3] > 0.35]
print('frames with >25%% near-black road or >35%% near-black frame: %d of %d' % (len(bad), len(rows)))
print('avg mean %.3f  avg road %.3f  worst road %.3f' % (sum(r[1] for r in rows) / len(rows), sum(r[4] for r in rows) / len(rows), min(r[4] for r in rows)))
