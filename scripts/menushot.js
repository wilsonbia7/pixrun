// menu screenshot after the intro settles: node menushot.js <root> <out.png> [waitMs]
const { open, errors } = require('./lib');
(async () => {
  const [root, out, wait] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.waitForTimeout(+(wait || 4000));
  await page.screenshot({ path: out });
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
