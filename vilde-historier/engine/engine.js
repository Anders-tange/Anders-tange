// ============================================================
//  VILDE HISTORIER — animation engine for vertical explainer videos.
//  Shared by every story. A story (stories/<slug>/story.js) sets
//  window.SCENES; the player loads engine + story + voiceover timing.
//  Deterministic: renderFrame(t) draws the exact frame for time t.
// ============================================================
const W = 1080, H = 1920;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

const C = {
  ink:'#0b0b14', yellow:'#FFD60A', red:'#FF3355', white:'#ffffff', teal:'#2EE6C5',
  orange:'#FF8C1A', blue:'#3A86FF', skin:'#C98A5B', skinD:'#A86F45', concrete:'#8A8F9C',
  concreteD:'#5E6370', dirt:'#6B4A2E', dirtD:'#4A321E', green:'#2F6B3C', paper:'#F3E7CC'
};

// ---------- math / easing ----------
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const P=(t,a,b)=>clamp((t-a)/(b-a));
const lerp=(a,b,k)=>a+(b-a)*k;
const eo=k=>1-Math.pow(1-k,3);
const eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const eob=k=>{const c1=2.0,c3=c1+1;return 1+c3*Math.pow(k-1,3)+c1*Math.pow(k-1,2);};
const pop=(t,at,dur=.38)=>t<at?0:eob(P(t,at,at+dur));
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%100000)/100000;};}
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);};

// ---------- drawing primitives ----------
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function fillStroke(fill,lw=8,stroke=C.ink){if(fill){ctx.fillStyle=fill;ctx.fill();} if(lw){ctx.lineWidth=lw;ctx.lineJoin='round';ctx.strokeStyle=stroke;ctx.stroke();}}
function circle(x,y,r,fill,lw=8,stroke=C.ink){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);fillStroke(fill,lw,stroke);}
function txt(s,x,y,o={}){
  const {size=80,font='Anton',weight='',color=C.white,stroke=14,strokeColor=C.ink,align='center',base='middle',maxW=0,shadow=true}=o;
  let sz=size;
  ctx.font=`${weight} ${sz}px ${font}, 'Noto Color Emoji'`;
  if(maxW){const w=ctx.measureText(s).width;if(w>maxW){sz=sz*maxW/w;ctx.font=`${weight} ${sz}px ${font}, 'Noto Color Emoji'`;}}
  ctx.textAlign=align;ctx.textBaseline=base;ctx.lineJoin='round';
  if(shadow){ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle='rgba(0,0,0,.35)';ctx.strokeText(s,x+6,y+8);}ctx.fillText(s,x+6,y+8);ctx.restore();}
  if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=strokeColor;ctx.strokeText(s,x,y);}
  ctx.fillStyle=color;ctx.fillText(s,x,y);
  return sz;
}
function withT(x,y,s,rot,fn,alpha=1){ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);if(s!==1)ctx.scale(s,s);if(alpha<1)ctx.globalAlpha*=alpha;fn();ctx.restore();}

// Pill / chip label
function chip(s,x,y,t,at,o={}){
  if(t<at)return;
  const {bg=C.yellow,color=C.ink,size=48,rot=0,font='Mont',weight='900'}=o;
  const k=pop(t,at,.4);
  withT(x,y,k,rot,()=>{
    ctx.font=`${weight} ${size}px ${font}, 'Noto Color Emoji'`;
    const w=ctx.measureText(s).width+size*1.1,h=size*1.55;
    rr(-w/2+6,-h/2+9,w,h,h/2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();
    rr(-w/2,-h/2,w,h,h/2);fillStroke(bg,7);
    txt(s,0,3,{size,font,weight,color,stroke:0,shadow:false});
  });
}
// Rubber stamp slam
function stamp(s,x,y,t,at,o={}){
  if(t<at)return;
  const {color=C.red,size=130,rot=-0.08,fill='rgba(255,255,255,.0)'}=o;
  const k=P(t,at,at+.16);
  const sc=lerp(2.8,1,eo(k));
  withT(x,y,sc,rot,()=>{
    ctx.font=`${size}px Anton`;
    const w=ctx.measureText(s).width+size*.6,h=size*1.25;
    ctx.globalAlpha*=clamp(k*1.5);
    rr(-w/2,-h/2,w,h,18);ctx.fillStyle=fill;ctx.fill();
    ctx.lineWidth=14;ctx.strokeStyle=color;ctx.stroke();
    rr(-w/2+14,-h/2+14,w-28,h-28,10);ctx.lineWidth=4;ctx.stroke();
    txt(s,0,6,{size,color,stroke:0,shadow:false});
  });
}

// ---------- characters & props (original flat cartoon style) ----------
function drawGuy(x,y,s,o={}){ // bust, front facing, cap + mustache
  const {look=0,uniform='#E9D8A6',blink=false,mouth='flat',cap=true}=o;
  withT(x,y,s,0,()=>{
    // body
    ctx.beginPath();ctx.moveTo(-150,240);ctx.quadraticCurveTo(-150,90,-60,70);ctx.lineTo(60,70);ctx.quadraticCurveTo(150,90,150,240);ctx.closePath();
    fillStroke(uniform,10);
    ctx.beginPath();ctx.moveTo(-40,72);ctx.lineTo(0,120);ctx.lineTo(40,72);fillStroke(null,8);
    // neck
    rr(-32,30,64,50,10);fillStroke(C.skinD,8);
    // head
    ctx.beginPath();ctx.ellipse(0,-30,88,100,0,0,Math.PI*2);fillStroke(C.skin,10);
    // ears
    circle(-88,-20,18,C.skin,8);circle(88,-20,18,C.skin,8);
    ctx.beginPath();ctx.ellipse(0,-30,86,98,0,0,Math.PI*2);ctx.fillStyle=C.skin;ctx.fill();
    // hair sides
    ctx.fillStyle='#1b1410';rr(-86,-70,22,50,8);ctx.fill();rr(64,-70,22,50,8);ctx.fill();
    // cap
    if(cap){
      ctx.beginPath();ctx.moveTo(-92,-62);ctx.quadraticCurveTo(-90,-150,0,-152);ctx.quadraticCurveTo(90,-150,92,-62);ctx.closePath();fillStroke('#1d1d28',10);
      ctx.beginPath();ctx.moveTo(-92,-64);ctx.quadraticCurveTo(0,-40,120,-58);ctx.lineTo(118,-72);ctx.quadraticCurveTo(0,-62,-92,-76);ctx.closePath();fillStroke('#1d1d28',8);
      circle(0,-150,8,'#1d1d28',5);
    }
    // eyebrows
    ctx.lineCap='round';ctx.strokeStyle='#1b1410';ctx.lineWidth=12;
    ctx.beginPath();ctx.moveTo(-56,-46);ctx.lineTo(-20,-40);ctx.moveTo(56,-46);ctx.lineTo(20,-40);ctx.stroke();
    // eyes
    if(blink){ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-50,-18);ctx.lineTo(-22,-18);ctx.moveTo(22,-18);ctx.lineTo(50,-18);ctx.stroke();}
    else{circle(-36,-18,16,'#fff',6);circle(36,-18,16,'#fff',6);circle(-36+look*7,-18,7,C.ink,0);circle(36+look*7,-18,7,C.ink,0);}
    // nose
    ctx.beginPath();ctx.moveTo(-4,-6);ctx.quadraticCurveTo(-18,24,0,28);ctx.lineWidth=7;ctx.strokeStyle=C.skinD;ctx.stroke();
    // mustache
    ctx.beginPath();ctx.moveTo(-58,52);ctx.quadraticCurveTo(-40,26,0,32);ctx.quadraticCurveTo(40,26,58,52);ctx.quadraticCurveTo(30,42,0,46);ctx.quadraticCurveTo(-30,42,-58,52);ctx.closePath();fillStroke('#1b1410',4,'#1b1410');
    // mouth
    ctx.strokeStyle=C.ink;ctx.lineWidth=7;ctx.beginPath();
    if(mouth==='smirk'){ctx.moveTo(-18,62);ctx.quadraticCurveTo(10,70,30,56);}else if(mouth==='o'){ctx.ellipse(0,64,9,11,0,0,Math.PI*2);}else{ctx.moveTo(-18,62);ctx.lineTo(18,62);}
    ctx.stroke();
  });
}
function drawGuard(x,y,s,o={}){
  const {flip=1,shock=false}=o;
  withT(x,y,s,0,()=>{
    ctx.scale(flip,1);
    ctx.beginPath();ctx.moveTo(-140,230);ctx.quadraticCurveTo(-140,90,-60,72);ctx.lineTo(60,72);ctx.quadraticCurveTo(140,90,140,230);ctx.closePath();fillStroke('#2B4C8C',10);
    // badge & tie
    ctx.beginPath();ctx.moveTo(60,120);ctx.lineTo(80,110);ctx.lineTo(100,120);ctx.lineTo(96,146);ctx.lineTo(80,156);ctx.lineTo(64,146);ctx.closePath();fillStroke(C.yellow,5);
    ctx.beginPath();ctx.moveTo(-14,74);ctx.lineTo(14,74);ctx.lineTo(8,150);ctx.lineTo(0,162);ctx.lineTo(-8,150);ctx.closePath();fillStroke('#14213d',5);
    rr(-30,30,60,50,10);fillStroke('#E0A979',8);
    ctx.beginPath();ctx.ellipse(0,-24,82,92,0,0,Math.PI*2);fillStroke('#E0A979',10);
    // cap
    ctx.beginPath();ctx.moveTo(-90,-60);ctx.quadraticCurveTo(-80,-150,0,-150);ctx.quadraticCurveTo(80,-150,90,-60);ctx.closePath();fillStroke('#1F3A70',10);
    rr(-100,-72,200,26,12);fillStroke('#14213d',8);
    circle(0,-108,16,C.yellow,5);
    // face
    if(shock){circle(-32,-12,20,'#fff',6);circle(32,-12,20,'#fff',6);circle(-32,-12,6,C.ink,0);circle(32,-12,6,C.ink,0);
      ctx.beginPath();ctx.ellipse(0,46,16,22,0,0,Math.PI*2);fillStroke(C.ink,0);}
    else{circle(-32,-14,9,C.ink,0);circle(32,-14,9,C.ink,0);ctx.beginPath();ctx.moveTo(-20,44);ctx.quadraticCurveTo(0,54,20,44);ctx.lineWidth=7;ctx.strokeStyle=C.ink;ctx.stroke();}
  });
}
function drawCamera(x,y,s,ang,t,o={}){
  withT(x,y,s,0,()=>{
    rr(-12,-10,24,40,6);fillStroke('#555b66',6);
    ctx.rotate(ang);
    rr(-20,-26,120,52,12);fillStroke('#e8e8ee',7);
    rr(96,-18,26,36,6);fillStroke('#2a2a33',6);
    const on=Math.floor(t*3)%2===0;
    circle(10,-8,8,on?'#ff2a2a':'#5a1010',0);
    if(on){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(10,-8,0,10,-8,40);g.addColorStop(0,'rgba(255,40,40,.8)');g.addColorStop(1,'rgba(255,40,40,0)');ctx.fillStyle=g;ctx.fillRect(-30,-48,80,80);ctx.restore();}
  });
}
function drawMoto(x,y,s,t,o={}){
  const {rider=true,spin=t*14}=o;
  withT(x,y,s,0,()=>{
    const wheel=(wx)=>{circle(wx,40,46,'#222',10);circle(wx,40,18,'#bbb',6);ctx.save();ctx.translate(wx,40);ctx.rotate(spin);ctx.strokeStyle='#888';ctx.lineWidth=5;for(let i=0;i<3;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(-40,0);ctx.lineTo(40,0);ctx.stroke();}ctx.restore();};
    wheel(-95);wheel(105);
    ctx.beginPath();ctx.moveTo(-110,20);ctx.lineTo(-30,-20);ctx.lineTo(70,-28);ctx.lineTo(110,30);ctx.lineTo(30,40);ctx.lineTo(-60,40);ctx.closePath();fillStroke(C.red,9);
    rr(-60,-46,90,26,12);fillStroke('#222',7);
    ctx.beginPath();ctx.moveTo(70,-28);ctx.lineTo(96,-78);ctx.lineWidth=10;ctx.strokeStyle=C.ink;ctx.stroke();
    ctx.beginPath();ctx.moveTo(84,-80);ctx.lineTo(112,-80);ctx.stroke();
    circle(118,-20,12,C.yellow,6);
    if(rider){
      // rider from side: body leaning forward with cap
      ctx.beginPath();ctx.moveTo(-40,-40);ctx.lineTo(20,-150);ctx.lineTo(70,-140);ctx.lineTo(40,-40);ctx.closePath();fillStroke('#E9D8A6',8);
      ctx.beginPath();ctx.moveTo(40,-130);ctx.lineTo(100,-84);ctx.lineWidth=20;ctx.lineCap='round';ctx.strokeStyle=C.ink;ctx.stroke();ctx.lineWidth=11;ctx.strokeStyle='#E9D8A6';ctx.stroke();
      circle(52,-190,44,C.skin,8);
      ctx.beginPath();ctx.moveTo(10,-200);ctx.quadraticCurveTo(50,-252,96,-206);ctx.lineTo(120,-200);ctx.lineTo(96,-192);ctx.lineTo(10,-192);ctx.closePath();fillStroke('#1d1d28',7);
      ctx.beginPath();ctx.moveTo(70,-172);ctx.quadraticCurveTo(84,-178,94,-168);ctx.lineWidth=9;ctx.strokeStyle='#1b1410';ctx.stroke();
      circle(80,-188,5,C.ink,0);
    }
  });
}
function drawPrisonWall(x,y,w,h,o={}){
  const {tower=true,col=C.concrete}=o;
  rr(x,y,w,h,6);fillStroke(col,10);
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=4;
  for(let yy=y+40,r=0;yy<y+h;yy+=40,r++){ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+w,yy);ctx.stroke();
    for(let xx=x+(r%2?40:0);xx<x+w;xx+=80){ctx.beginPath();ctx.moveTo(xx,yy-40);ctx.lineTo(xx,yy);ctx.stroke();}}
  ctx.restore();
  // barbed wire
  ctx.strokeStyle='#cfd3da';ctx.lineWidth=4;ctx.beginPath();
  for(let xx=x;xx<=x+w;xx+=26){ctx.lineTo(xx,y-14+((xx/26)%2?-12:0));}ctx.stroke();
}
function drawTower(x,y,s,t,beam=true){
  withT(x,y,s,0,()=>{
    if(beam){
      const a=Math.sin(t*1.6)*0.55+Math.PI/2;
      ctx.save();ctx.globalCompositeOperation='lighter';
      const g=ctx.createRadialGradient(0,-150,10,0,-150,900);g.addColorStop(0,'rgba(255,240,170,.55)');g.addColorStop(1,'rgba(255,240,170,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-150);ctx.lineTo(Math.cos(a-.17)*1100,-150+Math.sin(a-.17)*1100);ctx.lineTo(Math.cos(a+.17)*1100,-150+Math.sin(a+.17)*1100);ctx.closePath();ctx.fill();ctx.restore();
    }
    rr(-40,-120,80,300,6);fillStroke(C.concreteD,9);
    rr(-80,-200,160,90,10);fillStroke('#3c4150',9);
    rr(-64,-186,128,50,6);fillStroke('#ffe9a3',6);
    ctx.beginPath();ctx.moveTo(-100,-200);ctx.lineTo(0,-260);ctx.lineTo(100,-200);ctx.closePath();fillStroke('#2a2e3a',9);
    circle(0,-150,16,'#fff8d0',6);
  });
}
function drawHouse(x,y,s,k){ // k: build progress 0..1
  withT(x,y,s,0,()=>{
    const wallK=clamp(k/0.7), roofK=P(k,0.6,1);
    const hh=170*wallK;
    if(hh>0){rr(-130,-hh,260,hh,4);fillStroke('#D9B48A',8);
      ctx.save();ctx.beginPath();ctx.rect(-130,-hh,260,hh);ctx.clip();ctx.strokeStyle='rgba(0,0,0,.15)';ctx.lineWidth=3;
      for(let yy=-20;yy>-170;yy-=22){ctx.beginPath();ctx.moveTo(-130,yy);ctx.lineTo(130,yy);ctx.stroke();}ctx.restore();
      if(wallK>0.6){rr(-30,-100,60,100,4);fillStroke('#6b4a2e',7);rr(56,-130,50,46,4);fillStroke('#9bd3ff',6);}
    }
    if(roofK>0){withT(0,-170,eob(roofK),0,()=>{ctx.beginPath();ctx.moveTo(-160,0);ctx.lineTo(0,-110);ctx.lineTo(160,0);ctx.closePath();fillStroke('#B5473A',9);});}
  });
}
function drawBill(x,y,s,rot){withT(x,y,s,rot,()=>{rr(-60,-30,120,60,8);fillStroke('#5FBF6A',6);circle(0,0,18,'#3f9a4c',4);txt('$',0,2,{size:30,font:'Mont',weight:'900',stroke:0,shadow:false,color:'#eaffea'});});}
function drawPadlock(x,y,s,k){withT(x,y,s,0,()=>{ctx.beginPath();ctx.arc(0,-60+(1-k)*-40,70,Math.PI,0);ctx.lineTo(70,-60+(1-k)*-40+50);ctx.moveTo(-70,-60+(1-k)*-40);ctx.lineTo(-70,-20);ctx.lineWidth=30;ctx.strokeStyle=C.ink;ctx.stroke();ctx.lineWidth=16;ctx.strokeStyle='#c9ced8';ctx.stroke();
  rr(-110,-40,220,170,26);fillStroke(C.yellow,10);circle(0,30,22,C.ink,0);rr(-8,30,16,50,4);ctx.fillStyle=C.ink;ctx.fill();});}
function drawShowerHead(x,y,s,t,water=1){
  withT(x,y,s,0,()=>{
    if(water>0){ctx.save();ctx.globalAlpha*=water;
      for(let i=0;i<14;i++){const sx=-80+i*12.3;const ph=(t*2.2+hash(i)*1)%1;
        for(let j=0;j<4;j++){const p=(ph+j*.25)%1;const yy=70+p*520;const xx=sx*(1+p*1.8);
          ctx.strokeStyle='rgba(120,200,255,'+(1-p)*.9+')';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx*(1.02),yy+34);ctx.stroke();}}
      ctx.restore();}
    rr(-14,-360,28,250,8);fillStroke('#b9c0cc',7);
    ctx.beginPath();ctx.moveTo(-14,-118);ctx.quadraticCurveTo(-14,-60,40,-40);ctx.lineWidth=0;
    ctx.beginPath();ctx.ellipse(0,40,120,44,0,Math.PI,0);ctx.lineTo(120,52);ctx.lineTo(-120,52);ctx.closePath();fillStroke('#d7dde6',9);
    rr(-40,-120,80,90,20);fillStroke('#b9c0cc',8);
    for(let i=-3;i<=3;i++)circle(i*28,62,5,'#5a6270',0);
  });
}
function drawHandcuffs(x,y,s,k){withT(x,y,s,0,()=>{
  ctx.lineWidth=26;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(-40,0);ctx.lineTo(40,0);ctx.stroke();ctx.lineWidth=12;ctx.strokeStyle='#cfd5df';ctx.stroke();
  const op=(1-k)*0.9;
  for(const sx of[-1,1]){ctx.save();ctx.translate(sx*130,0);ctx.beginPath();ctx.arc(0,0,80,sx>0?-op:Math.PI+op,(sx>0?-op:Math.PI+op)+Math.PI*2-op*2);ctx.lineWidth=40;ctx.strokeStyle=C.ink;ctx.stroke();ctx.lineWidth=24;ctx.strokeStyle='#cfd5df';ctx.stroke();ctx.restore();}
});}


let SCENES=[];

// ---------- caption timing ----------
function tokenize(s){
  const raw=s.split(/\s+/).filter(Boolean);const out=[];
  for(const r of raw){if(r==='–'||r==='-'){if(out.length)out[out.length-1].pause+=0.14;continue;}
    const emph=/\*/.test(r);const clean=r.replace(/\*/g,'');
    let pause=0;if(/[.!?]$/.test(clean))pause=0.26;else if(/…$/.test(clean))pause=0.36;else if(/[,:]$/.test(clean))pause=0.12;
    out.push({text:clean,emph,pause});}
  return out;
}
let TL=[],TOTAL=0;const VO_OFF=0.12;
function buildTimeline(){
  let t0=0;TL=[];
  SCENES.forEach((S,si)=>{
    const toks=tokenize(S.cap);let t=0.22,d;
    const vo=window.VO&&window.VO[si];const sp=window.VO_SPEED||1;
    if(vo){const ws=vo.words;
      toks.forEach((k,i)=>{const w=ws[Math.min(i,ws.length-1)];k.start=VO_OFF+(i<ws.length?w.start:w.end+0.15)/sp;k.end=VO_OFF+(i<ws.length?w.end:w.end+0.5)/sp;});
      d=Math.max(VO_OFF+vo.dur/sp+(si===0?0.12:0.3/sp),si===SCENES.length-1?3.0:0);
    } else {
    for(const k of toks){const letters=k.text.replace(/[^\p{L}\p{N}]/gu,'').length;
      k.start=t;const dur=clamp(0.15+0.037*letters,0.22,0.55);k.end=t+dur;t=k.end+k.pause;}
    d=t+0.35;}
    const norm=x=>x.toLowerCase().replace(/[*.,:…!?]/g,'');
    const w=key=>{const f=toks.find(k=>norm(k.text).startsWith(key.toLowerCase().replace(/[*.,:…!?]/g,'')));if(!f)throw new Error('cue word not found: '+key+' in scene '+si);return f.start;};
    const q=S.cue(w);
    // chunks for captions
    const chunks=[];let cur=[];
    toks.forEach((k,i)=>{cur.push(i);const len=cur.map(j=>toks[j].text).join(' ').length;
      if(cur.length>=3||k.pause>0||len>=15){chunks.push(cur);cur=[];}});
    if(cur.length)chunks.push(cur);
    TL.push({S,si,start:t0,dur:d,toks,q,chunks});
    t0+=d;
  });
  TOTAL=t0;
}

// ---------- sound cue export ----------
function soundEvents(){
  const ev=[];
  TL.forEach(sc=>{
    ev.push({t:Math.max(0,sc.start-0.08),type:sc.si===0?'hit':'whoosh'});
    for(const f of sc.S.fx){const [type,key,dur]=f;const lt=typeof key==='number'?key:sc.q[key];
      ev.push({t:sc.start+lt,type,dur:dur===99?(sc.dur-lt):dur||0});}
    sc.toks.forEach(k=>{if(k.emph)ev.push({t:sc.start+k.start,type:'blip'});});
  });
  return {total:TOTAL,vo_off:VO_OFF,vo_speed:window.VO_SPEED||1,events:ev.sort((a,b)=>a.t-b.t),scenes:TL.map((s,i)=>({start:s.start,dur:s.dur,vo:window.VO?window.VO[i].file:null}))};
}

// ---------- global layers ----------
const dust=[...Array(70)].map((_,i)=>({x:hash(i+1)*W,y:hash(i+101)*H,s:1+hash(i+7)*3.5,v:10+hash(i+3)*40}));
const grain=document.createElement('canvas');grain.width=grain.height=256;
{const g=grain.getContext('2d');const id=g.createImageData(256,256);const r=rng(42);for(let i=0;i<id.data.length;i+=4){const v=r()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255;}g.putImageData(id,0,0);}
let grainPat=null;

function shake(t){
  let a=0;const ev=window.__EV||[];
  for(const e of ev){if(e.type!=='impact'&&e.type!=='hit')continue;const dt=t-e.t;if(dt>=0&&dt<.5)a+=26*Math.exp(-dt*9);}
  return [Math.sin(t*93.1)*a,Math.cos(t*71.7)*a];
}

function drawCaption(sc,lt){
  const toks=sc.toks;let ai=-1;for(let i=0;i<toks.length;i++)if(lt>=toks[i].start)ai=i;
  if(ai<0)return;
  const chunk=sc.chunks.find(c=>c.includes(ai));
  const size=86;ctx.font=`900 ${size}px Mont, 'Noto Color Emoji'`;
  const words=chunk.map(i=>toks[i].text.toUpperCase());
  const space=size*0.5;const widths=words.map(s=>ctx.measureText(s).width);
  let total=widths.reduce((a,b)=>a+b,0)+space*(words.length-1);
  const maxW=900;const sc2=total>maxW?maxW/total:1;
  const y=1395;
  ctx.save();ctx.translate(540,y);ctx.scale(sc2,sc2);
  let x=-total/2;
  chunk.forEach((ti,j)=>{const k=toks[ti];const w=widths[j];
    if(lt>=k.start){
      const isActive=ti===ai;const p=Math.min(pop(lt,k.start,.22),1.06);const as=isActive?1+Math.min(.08,24/w):1;
      ctx.save();ctx.translate(x+w/2,0);ctx.scale(p*as,p*as);ctx.rotate(isActive?-0.02:0);
      if(isActive){rr(-w/2-12,-size*.62,w+24,size*1.22,18);ctx.fillStyle=k.emph?C.red:'#7B2FF7';ctx.fill();ctx.lineWidth=7;ctx.strokeStyle=C.ink;ctx.stroke();}
      txt(words[j],0,4,{size,font:'Mont',weight:'900',color:k.emph&&!isActive?C.yellow:C.white,stroke:16});
      ctx.restore();}
    x+=w+space;});
  ctx.restore();
}

function renderFrame(t){
  t=Math.min(t,TOTAL-1e-4);
  let sc=TL[TL.length-1];for(const s of TL){if(t>=s.start&&t<s.start+s.dur){sc=s;break;}}
  const lt=t-sc.start;
  // background
  const [c1,c2]=sc.S.bg;const g=ctx.createRadialGradient(540,800,50,540,900,1300);g.addColorStop(0,c1);g.addColorStop(1,c2);
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // rotating rays
  ctx.save();ctx.translate(540,800);ctx.rotate(t*0.08);ctx.globalAlpha=.07;ctx.fillStyle='#fff';
  for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-90,-1600);ctx.lineTo(90,-1600);ctx.closePath();ctx.fill();}ctx.restore();
  // dust
  for(const p of dust){const y=((p.y-t*p.v)%H+H)%H;circle(p.x+Math.sin(t+p.y)*10,y,p.s,'rgba(255,255,255,.18)',0);}
  // scene with entrance punch + shake
  const [sx,sy]=shake(t);
  const k=eo(P(lt,0,.32));
  ctx.save();
  ctx.translate(540+sx,800+sy+(1-k)*120);ctx.scale(lerp(1.12,1,k),lerp(1.12,1,k));ctx.translate(-540,-800);
  ctx.globalAlpha=clamp(k*1.6);
  sc.S.draw(lt,sc.dur,sc.q);
  ctx.restore();ctx.globalAlpha=1;
  // flash on cut
  if(lt<.12&&sc.si>0){ctx.fillStyle=`rgba(255,255,255,${(1-lt/.12)*.55})`;ctx.fillRect(0,0,W,H);}
  // captions
  ctx.save();ctx.translate(sx*.5,sy*.5);drawCaption(sc,lt);ctx.restore();
  // vignette
  const v=ctx.createRadialGradient(540,960,500,540,960,1250);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  // grain
  if(!grainPat)grainPat=ctx.createPattern(grain,'repeat');
  ctx.save();ctx.globalAlpha=.05;ctx.globalCompositeOperation='overlay';ctx.translate(hash(Math.floor(t*30))*256,hash(Math.floor(t*30)+9)*256);ctx.fillStyle=grainPat;ctx.fillRect(-256,-256,W+512,H+512);ctx.restore();
  // progress bar
  ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(0,0,W,10);ctx.fillStyle=C.yellow;ctx.fillRect(0,0,W*(t/TOTAL),10);
}


// ---------- boot (called by player.html once story scripts are loaded) ----------
window.initStory=async()=>{
  await document.fonts.load("900 80px Mont");await document.fonts.load("80px Anton");await document.fonts.ready;
  SCENES=window.SCENES;
  buildTimeline();
  const se=soundEvents();window.__EV=se.events;window.SOUND=se;window.TOTAL=TOTAL;
  return TOTAL;
};
window.renderFrame=renderFrame;
window.grab=(t,q=0.9)=>{renderFrame(t);return cv.toDataURL('image/jpeg',q);};
