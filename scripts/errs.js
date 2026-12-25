const { chromium } = require('playwright'); const path=require('path'), http=require('http'), fs=require('fs');
const ROOT=path.resolve(process.argv[2]);
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]); if(p==='/')p='/index.html'; const f=path.join(ROOT,p); if(!fs.existsSync(f)){r.writeHead(404);r.end();return;} r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r);});
srv.listen(0,'127.0.0.1',async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']}); const pg=await b.newPage({viewport:{width:390,height:844}});
pg.on('pageerror',e=>console.log('PAGEERR',e.message, (e.stack||'').split('\n').slice(0,3).join(' | '))); pg.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text());});
await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{timeout:120000}); await pg.waitForTimeout(15000); await b.close(); srv.close();});
