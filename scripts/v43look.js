/* ===================== V43 · A CALMER ROAD =====================
   The road and the bridge wear their big stones only (art/v42/sade43.py yol), fewer pools, fewer small plants beside it, so the barriers are what you see.
   ASSET SLOT (calm roads): G<land>r / G<land>b from art/v42/w/Y<land>r.webp, Y<land>b.webp ===================== */
for (const q of ST40) { q.s *= 0.5; q.m *= 0.75; }
WAY_FS = WAY_FS.replace('0.95 + 0.05 * floor(tn * 3.0)', '0.97 + 0.03 * floor(tn * 3.0)').replace(/uWs > 0\.0 && pd/g, 'uWs > 9.0 && pd');   // no pools: what lies on the road and does nothing looks like a trap
