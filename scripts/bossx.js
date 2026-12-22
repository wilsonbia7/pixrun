// features of a fight: node bossx.js <build> <part 0-3>
const { open, errors } = require('./lib');
const ALL=['tg','evren','albasti','karakus','yelbegen','atesdevi','elci','buzcan','kumcin','golge','kokboz'], LI={tg:0,evren:1,albasti:1,karakus:2,yelbegen:3,atesdevi:4,elci:5,buzcan:6,kumcin:7,golge:3,kokboz:8};
(async()=>{ const [,,B,pt]=process.argv; const ks=ALL.filter((_,i)=>i%4===+pt); const {page,logs,close}=await open(B,{dpr:1,w:390,h:844}); await page.evaluate(()=>{window.requestAnimationFrame=()=>0;window.__arnManual=true;PIXRUN.god(true);PIXRUN.start();});
 let bad=0; const ok=(c,t)=>{ if(!c){bad++;console.log('FAIL '+t);} };
 for (const k of ks) { const r=await page.evaluate(({k,L,DLY})=>{ const X=window.__px(),E=window.__ev,o={k}; const st=(n,f)=>{for(let i=0;i<n;i++){X.update(1/60);if(f&&f(i))return i;}return -1;};
   const begin=()=>{ if(E('FG.on'))E('arnEnd(true)'); PIXRUN.jump(L*E('WORLD_LEN')+500);st(5);PIXRUN.fight(k,0);st(200);E('ARN.auto=false;FB.gap=0');E('FH.max=1e6;FH.hp=1e6'); };
   // 1. parry: every attack listed for him
   begin(); o.pry={}; const M=E('PRY[ARN.kind]')||{}; for(const id of Object.keys(M)){ E(`fgRunEnd();FB.brk=0;FB.stg=0;FH.ctr=0;FH.x=0;FH.z=5;FB.x=0;FB.z=-1;FH.inv=0;FH.st='move';ARN.pryN=0;FB.ph=2;FB.oy=0;FB.gap=0`); const n0=E('ARN.taken'); E(`fgPick('${id}')`); let gl=0,wasPry=0,t=0,pr=-1; const D=DLY; st(420,()=>{t++; const p=E('FB.pry'); if(p>0&&!wasPry){gl++;pr=t+D;} if(t===pr)E("FG.inp.buf='atk';FG.inp.bufT=0.3;FG.inp.prS=0"); wasPry=p>0; return E('ARN.pryN')>0||(!E('FB.run')&&t>30);}); o.pry[id]=[E('ARN.pryN'),gl,E('ARN.taken')-n0,t]; st(20); }
   // 2. pieces: attack from each side until both are gone
   begin(); o.pt=[]; const n=E('FB.pt.length'); o.n=n; E('FB.hp=FB.max=1e5;FB.pt.forEach(q=>{q.hp=q.max=3000})'); for(let i=0;i<n;i++){ const w=E(`(()=>{const q=FB.pt.find(q=>!q.br);const v=ptAt(q),a=Math.hypot(v.x-FB.x,v.z-FB.z)<.25?FB.yaw:Math.atan2(v.x-FB.x,v.z-FB.z);FH.x=FB.x+Math.sin(a)*3;FH.z=FB.z+Math.cos(a)*3;for(let j=0;j<60&&!q.br;j++)fgPtHit(200,{big:true});return [q.d.n,q.br,q.o.visible,FB.off[q.d.id]]})()`); o.pt.push(w); st(30); }
   { const off=E('Object.keys(FB.off)'); const seen=new Set(); for(let i=0;i<60;i++){ E('fgRunEnd();FB.brk=0;FB.stg=0;FB.ph=3'); const id=E('(fgPick(),FB.cur&&FB.cur.id)'); seen.add(id);} E('fgRunEnd()'); o.off=off; o.leak=off.filter((x)=>seen.has(x)); o.left=[...seen].length; }
   return o; },{k,L:LI[k],DLY:+(process.env.DLY||9)});
  const P=Object.entries(r.pry).map(([a,v])=>a+':'+v.join('/')).join(' '); console.log(r.k,'pry(n/glow/taken/frames)',P,'| pt',JSON.stringify(r.pt),'left',r.left,'leak',r.leak.join());
  for (const [a,v] of Object.entries(r.pry)) ok(v[0]>0,k+' '+a+' not parried'); ok(r.n===2,k+' pieces '+r.n); ok(r.pt.every((w)=>w[1]&&!w[2]&&w[3]),k+' piece'); ok(!r.leak.length,k+' leak'); }
 const e=errors(logs); if(e.length){bad++;console.log(e.slice(0,6));} console.log('part',pt,bad?'BAD '+bad:'ok'); await close();})().catch(e=>{console.log('FAIL',e.message.slice(0,900));process.exit(1)});
