// node bosspic.js <build> <outdir> <keys csv>: portraits of the bosses with a clear background
const { open, errors } = require('/home/user/pixrun/scripts/lib'); const fs = require('fs');
const VW = { tg: [0.5, 0.52, 0.8], evren: [0.7, 0.6, 0.72], albasti: [0.45, 0.65, 0.66], karakus: [0.6, 0.5, 0.75], yelbegen: [0.5, 0.5, 0.85], atesdevi: [0.5, 0.55, 0.8], elci: [0.45, 0.6, 0.65], buzcan: [0.6, 0.55, 0.8], kumcin: [0.5, 0.6, 0.7], golge: [3.52, 0.76, 0.5], kokboz: [0.7, 0.55, 0.75] };
(async () => { const [, , B, out, ks] = process.argv; const { page, logs, close } = await open(B, { dpr: 0.5 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  for (const k of ks.split(',')) {
    const [ry, cy, cr] = VW[k];
    const url = await page.evaluate(([k, ry, cy, cr]) => { const X = window.__px(); PIXRUN.god(true); window.PIXRUN.start(); for (let i = 0; i < 5; i++) X.update(1 / 60); window.PIXRUN.fight(k, 0); window.__fgBot = 0; for (let i = 0; i < 60 * 3.4; i++) { X.update(1 / 60); window.__ev('if (FG.on) fgView(1/60)'); }
      return window.__ev(`(() => { itShot('mt:0', 32, 0, 0, 0); const root = ${k === 'tg'} ? TG.obj : crEnsure('${k}').root, par = root.parent, p0 = root.position.clone(), r0 = root.rotation.clone(), s0 = root.scale.clone(); let S = 768;
        ${k === 'golge'} && (() => { const R = CR.M.golge, P = new Proxy({}, { get: () => 0 }); R.root.traverse((o) => { if (o !== root && !R.nodes.includes(o)) o.visible = false; }); R.eqW.visible = false; for (let i = 0; i < 90; i++) BOS.golge.pose(R, P, { x: 0, z: 0 }, 1 / 60); })(); const LL = []; ITR.sc.traverse((o) => { if (o.isLight) { LL.push([o, o.intensity]); o.intensity *= 0.6; } }); root.visible = true; ITR.sc.add(root); root.position.set(0, 0, 0); root.rotation.set(0, ${ry}, 0); root.updateMatrixWorld(true);
        const bx = new THREE.Box3(); root.traverseVisible((o) => { if (o.isMesh && o.geometry && o.material !== undefined && !(o.material.transparent)) bx.expandByObject(o, false); });
        const s = bx.getSize(new THREE.Vector3()), c = bx.getCenter(new THREE.Vector3()), h = Math.max(s.x, s.y) * 0.5 * ${cr}; c.y = bx.min.y + s.y * ${cy};
        const cam = ITR.cam; cam.left = -h; cam.right = h; cam.top = h; cam.bottom = -h; cam.near = 0.01; cam.far = 80; cam.position.set(c.x, c.y + 4, c.z + 25); cam.lookAt(c); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        const rt = new THREE.WebGLRenderTarget(S, S), a = new Uint8Array(S * S * 4), b = new Uint8Array(S * S * 4), kT = renderer.getRenderTarget();
        renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(ITR.sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, S, S, a); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(ITR.sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, S, S, b); renderer.setRenderTarget(kT);
        par.add(root); root.position.copy(p0); root.rotation.copy(r0); root.scale.copy(s0); cam.near = 0.01; cam.far = 30; for (const [o, v] of LL) o.intensity = v;
        const [cv, g] = makeCanvas(S, S), im = g.createImageData(S, S), D = im.data, enc = (v) => { const q = Math.pow(clamp(v, 0, 255) / 255, 0.86), s = q * q * (3 - 2 * q); return clamp((q * 0.5 + s * 0.5) * 255, 0, 255); };
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = ((S - 1 - y) * S + x) * 4, j = (y * S + x) * 4, al = clamp(255 - (b[i] - a[i] + b[i + 1] - a[i + 1] + b[i + 2] - a[i + 2]) / 3, 0, 255), q = al > 4 ? 255 / al : 0; D[j] = enc(a[i] * q); D[j + 1] = enc(a[i + 1] * q); D[j + 2] = enc(a[i + 2] * q); D[j + 3] = al; }
        g.putImageData(im, 0, 0); const [o, og] = makeCanvas(384, 384); og.imageSmoothingQuality = 'high'; og.shadowColor = 'rgba(8,4,14,0.9)'; og.shadowBlur = 9; og.drawImage(cv, 0, 0, 384, 384); return o.toDataURL("image/webp", 0.8); })()`); }, [k, ry, cy, cr]);
    fs.writeFileSync(`${out}/${k}.webp`, Buffer.from(url.split(',')[1], 'base64')); await page.evaluate(() => window.__ev('MEY.on=false; arnEnd && arnEnd(false); toMenu()'));
  }
  const e = errors(logs); if (e.length) console.log(e.slice(0, 3).map((x) => x.slice(0, 400))); await close(); })().catch((e) => { console.log('FAIL', e.message.slice(0, 900)); process.exit(1); });
