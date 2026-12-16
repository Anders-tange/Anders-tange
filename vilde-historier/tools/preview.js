// Renders preview stills of every scene: node tools/preview.js <slug> <out_dir> [frac,frac...]
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{
  const slug=process.argv[2];const out=process.argv[3];fs.mkdirSync(out,{recursive:true});const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.error('PAGEERR',e.message));p.on('console',m=>console.log('console:',m.text()));
  await p.goto('file://'+path.resolve(__dirname,'..','engine','player.html')+'?story='+encodeURIComponent(slug));
  const total=await p.evaluate(()=>window.ready);
  const sc=await p.evaluate(()=>window.SOUND.scenes);console.log('total',total.toFixed(2),'scenes',sc.map(s=>s.dur.toFixed(1)).join(' '));
  const fr=(process.argv[4]||'0.75').split(',').map(Number);let n=0;
  for(const [i,s] of sc.entries())for(const f of fr){const t=s.start+s.dur*f;const d=await p.evaluate(t=>window.grab(t,0.85),t);
    fs.writeFileSync(`${out}/s${String(i+1).padStart(2,'0')}_${f}.jpg`,Buffer.from(d.split(',')[1],'base64'));n++;}
  await b.close();console.log('wrote',n);
})();
