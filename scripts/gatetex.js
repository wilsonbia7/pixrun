// Dump each world's gate sign texture and check the name fits inside the stripes.
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2]);
  const r = await page.evaluate(() => {
    const X = window.__px(), out = [];
    X.scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.width > 10 && o.geometry.parameters.height === 2.1 && o.material.map) out.push({ w: o.geometry.parameters.width, img: o.material.map.image.toDataURL ? o.material.map.image.toDataURL() : null, cw: o.material.map.image.width }); });
    return out;
  });
  const fs = require('fs'); fs.mkdirSync(process.argv[3], { recursive: true });
  r.forEach((q, i) => { if (q.img) fs.writeFileSync(require('path').join(process.argv[3], 'gate_tex_' + i + '.png'), Buffer.from(q.img.split(',')[1], 'base64')); console.log(i, 'plane', q.w, 'canvas', q.cw); });
  console.log('errors', errors(logs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
