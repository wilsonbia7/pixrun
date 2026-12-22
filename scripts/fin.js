// the last fury of each boss: node fin.js <build> <boss csv> [shots prefix] ; a bot that plays the answer, one that ignores it, and auto
const { open, errors } = require('./lib');
const LI={tg:0,evren:1,albasti:1,karakus:2,yelbegen:3,atesdevi:4,elci:5,buzcan:6,kumcin:7,golge:3,kokboz:8};
(async()=>{ const [,,B,ks,pre]=process.argv; const {page,logs,close}=await open(B,{dpr:1,w:390,h:844}); await page.evaluate(()=>{window.requestAnimationFrame=()=>0;window.__arnManual=true;PIXRUN.god(true);PIXRUN.start();}); let bad=0;
 for (const k of ks.split(',')) for (const mode of (process.env.MODES||'win,lose,auto').split(',')) { await page.evaluate(({k,L,mode})=>{ const X=window.__px(),E=window.__ev; if(E('FG.on'))E('arnEnd(true)'); PIXRUN.jump(L*E('WORLD_LEN')+500);for(let i=0;i<5;i++)X.update(1/60);PIXRUN.fight(k,0);for(let i=0;i<200;i++)X.update(1/60);
   window.__fgBot=1; E(`window.__m='${mode}';ARN.auto=${mode==='auto'};FH.max=1e6;FH.hp=1e6;FB.hp=FB.max=1e6;FB.hp=.3e6;FB.ph=2;FB.gap=0;fgRunEnd();FB.wait=0;
    if(!window.__ob){window.__ob=fgBot;fgBot=function(dt){const h=FH,I=FG.inp,k=ARN.kind,M=FG.mk;I.mx=I.my=0;I.atk=false;if(window.__m==='auto'||!FB.cur||FB.cur.id!=='_fin'||window.__m==='lose')return; const go=(x,z,r)=>{if(Math.hypot(x-h.x,z-h.z)>(r||.6))fgSteer(x-h.x,z-h.z,1);};
     const at=()=>{if(!(I.bufT>0)){I.buf='atk';I.bufT=0.3;}};
     if(k==='tg'){if(M&&D2(M.x,M.z,h.x,h.z)<4)at();}
     else if(k==='evren'){if(M){go(M.x,M.z,1.6);if(D2(M.x,M.z,h.x,h.z)<2.2)at();}}
     else if(k==='albasti'){const d=distH();if(FB.T.cast)fgSteer(h.x-FB.x,h.z-FB.z,.5);}
     else if(k==='karakus'||k==='yelbegen'||k==='elci'||k==='kokboz'){if(M)go(M.x,M.z,.4);else if(k==='yelbegen'&&FG.cue&&FG.cue.t==='UZAKLAŞ!')fgSteer(h.x,h.z,1);}
     else if(k==='atesdevi'){let ax=0,az=0;for(const v of FG.tl){const s=v.s,d=D2(h.x,h.z,s.x,s.z);if(v.k===0&&v.T-v.t<.9&&d<s.r+.6){ax+=(h.x-s.x)/(d||1);az+=(h.z-s.z)/(d||1);}} if(ax||az){fgSteer(ax-h.x*.12,az-h.z*.12,1);}else if(Math.hypot(h.x,h.z)>1)fgSteer(-h.x,-h.z,.8);}
     else if(k==='buzcan'){const a=Math.atan2(h.x,h.z)+.5;go(offX(0,a,6.5),offZ(0,a,6.5));}
     else if(k==='kumcin'){if(M){go(M.x,M.z,1.8);if(D2(M.x,M.z,h.x,h.z)<2.6)at();}}
     else if(k==='golge'){if(FG.cue&&FG.cue.t!=='KIMILDAMA!'&&FG.cue.k>.22){go(FB.x,FB.z,2);if(distH()<3)at();}}};}`); window.__k=0; },{k,L:LI[k],mode});
  const run=(n)=>page.evaluate(([n,vw])=>{const X=window.__px(),E=window.__ev;let on=false;for(let i=0;i<n;i++){X.update(1/60);if(vw)E('FG.on&&fgView(1/60)');window.__k++;const f=E("FB.cur&&FB.cur.id==='_fin'");if(f&&!window.__s){window.__s={t:window.__k,tk:E('ARN.taken'),hp:E('FB.hp')};E('ARN.finOk=false');}if(window.__s&&!f){const s=window.__s;window.__s=null;return {T:+((window.__k-s.t)/60).toFixed(1),taken:E('ARN.taken')-s.tk,dhp:+(100*(s.hp-E('FB.hp'))/E('FB.max')).toFixed(1),ok:E('ARN.finOk'),brk:+E('FB.brk').toFixed(1),z:[E('FB.oy'),E('FB.rz'),E('FB.vis'),E('FB.hit'),E('FB.solid'),E('FB.guard'),E('FH.st'),E('FH.y'),E('FG.mk')===null,E('FG.lkA')].join()};}}return null;},[n,!!(pre&&mode==='win')]);
  let r=null,c=0,sh=0; while(!r&&c<2400){ r=await run(pre&&mode==='win'?45:300); c+=pre&&mode==='win'?45:300; if(pre&&mode==='win'&&!r&&(await page.evaluate(()=>!!window.__s))){ await page.evaluate(()=>window.__px().render(1/60)); await require('./snap')(page,`${pre}_${k}_${String(sh++).padStart(2,'0')}.png`);} }
  console.log(k.padEnd(9),mode.padEnd(5),JSON.stringify(r)); if(!r||(mode!=='lose'&&!r.ok)||(mode==='lose'&&r.ok)){bad++;console.log('  FAIL');} }
 const e=errors(logs); if(e.length){bad++;console.log(e.slice(0,6));} console.log(ks,bad?'BAD '+bad:'ok'); await close();})().catch(e=>{console.log('FAIL',e.message.slice(0,900));process.exit(1)});
