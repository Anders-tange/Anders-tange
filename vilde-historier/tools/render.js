// Render video.html → silent MP4 (1080x1920, 30 fps) + sound.json cue sheet.
// usage: node tools/render.js <slug> [fps]   → stories/<slug>/build/{video_silent.mp4,sound.json}
const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');const path=require('path');
(async()=>{
  const slug=process.argv[2];const fps=+(process.argv[3]||30);
  const root=path.resolve(__dirname,'..');const out=path.join(root,'stories',slug,'build');fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>{console.error('PAGEERR',e.message);process.exit(1);});
  await p.goto('file://'+path.join(root,'engine','player.html')+'?story='+encodeURIComponent(slug));
  const total=await p.evaluate(()=>window.ready);
  fs.writeFileSync(path.join(out,'sound.json'),JSON.stringify(await p.evaluate(()=>window.SOUND),null,1));
  const n=Math.ceil(total*fps);console.log('frames',n,'total',total.toFixed(2));
  const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-',
    '-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-r',String(fps),path.join(out,'video_silent.mp4')],{stdio:['pipe','inherit','inherit']});
  const t0=Date.now();
  for(let i=0;i<n;i++){
    const d=await p.evaluate(t=>window.grab(t,0.95),i/fps);
    const buf=Buffer.from(d.slice(d.indexOf(',')+1),'base64');
    if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
    if(i%300===0)console.log(i,'/',n,((Date.now()-t0)/1000).toFixed(0)+'s');
  }
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done',((Date.now()-t0)/1000).toFixed(0)+'s');
})();
