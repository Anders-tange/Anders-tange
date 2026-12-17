// EN version of Story #3 (Louvre heist) for the English test channel.
// Original: (19. oktober 2025). Format A "Sådan gjorde de".
// Fakta (dec. 2026): France 24, PBS, Al Jazeera, CBS, NPR, Wikipedia. Ingen navne på mistænkte.

// ---------- story-specific props ----------
const GOLD='#F5C542',GOLDD='#C9971C',GLASS='#9fd3ff',STONE='#d9c9a3',STONED='#b8a57c';

function drawPyramid(x,y,s,o={}){ // glass pyramid
  const {glow=0}=o;
  withT(x,y,s,0,()=>{
    if(glow){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,-120,20,0,-120,360);g.addColorStop(0,`rgba(120,200,255,${.35*glow})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(-400,-500,800,600);ctx.restore();}
    ctx.beginPath();ctx.moveTo(-260,0);ctx.lineTo(0,-300);ctx.lineTo(260,0);ctx.closePath();fillStroke('rgba(140,200,255,.55)',10);
    ctx.save();ctx.beginPath();ctx.moveTo(-260,0);ctx.lineTo(0,-300);ctx.lineTo(260,0);ctx.closePath();ctx.clip();
    ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;
    for(let i=1;i<6;i++){ctx.beginPath();ctx.moveTo(-260,-i*50);ctx.lineTo(260,-i*50);ctx.stroke();}
    for(let i=-6;i<=6;i++){ctx.beginPath();ctx.moveTo(i*44,0);ctx.lineTo(0,-300);ctx.stroke();}
    ctx.restore();
    ctx.beginPath();ctx.moveTo(-260,0);ctx.lineTo(0,-300);ctx.lineTo(260,0);ctx.closePath();fillStroke(null,10);
  });
}
function drawFacade(x,y,w,h,o={}){ // classical palace wall with two floors of windows
  const {win=-1,broken=0}=o;
  rr(x,y,w,h,8);fillStroke(STONE,10);
  ctx.fillStyle=STONED;ctx.fillRect(x+5,y+h*.5-8,w-10,16);ctx.fillRect(x+5,y+20,w-10,14);
  const n=Math.max(2,Math.floor(w/170));
  for(let f=0;f<2;f++)for(let i=0;i<n;i++){
    const wx=x+(i+.5)*(w/n)-45,wy=y+(f?h*.58:h*.1),wh=h*.3;
    rr(wx,wy,90,wh,[45,45,6,6]);fillStroke(f===0&&i===win&&broken?'#141824':GLASS,7);
    if(!(f===0&&i===win&&broken)){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(wx+45,wy+10);ctx.lineTo(wx+45,wy+wh);ctx.moveTo(wx,wy+wh*.55);ctx.lineTo(wx+90,wy+wh*.55);ctx.stroke();}
  }
}
function winPos(x,y,w,h,i){const n=Math.max(2,Math.floor(w/170));return [x+(i+.5)*(w/n),y+h*.1+h*.15];}

function drawLiftTruck(x,y,s,ext,o={}){ // truck with telescopic furniture lift; ext 0..1, returns basket pos
  const {ang=-1.05,flip=1,t=0}=o;let bx=0,by=0;
  withT(x,y,s,0,()=>{ctx.scale(flip,1);
    rr(-240,-150,300,120,14);fillStroke('#e8e8ee',9);
    rr(60,-190,150,160,18);fillStroke('#ff7a1a',9);rr(110,-170,80,60,8);fillStroke(GLASS,6);
    circle(-160,-20,42,'#1e1e24',9);circle(140,-20,42,'#1e1e24',9);circle(-160,-20,14,'#aaa',4);circle(140,-20,14,'#aaa',4);
    // ladder rails
    const L=260+ext*720;
    withT(-120,-150,1,ang,()=>{
      rr(0,-22,L,44,8);fillStroke('#c9ced8',8);
      ctx.strokeStyle=C.ink;ctx.lineWidth=5;for(let i=30;i<L-10;i+=40){ctx.beginPath();ctx.moveTo(i,-20);ctx.lineTo(i,20);ctx.stroke();}
    });
    bx=-120+Math.cos(ang)*L;by=-150+Math.sin(ang)*L;
    // basket / platform (kept level)
    rr(bx-80,by-10,160,70,10);fillStroke('#ff7a1a',8);
    ctx.strokeStyle=C.ink;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(bx-80,by+20);ctx.lineTo(bx+80,by+20);ctx.stroke();
  });
  return [x+bx*s*flip,y+by*s];
}
function drawWorker(x,y,s,t,o={}){ // figure in yellow hi-vis vest + helmet
  const {flip=1,arm=0}=o;
  withT(x,y,s,0,()=>{ctx.scale(flip,1);
    ctx.lineCap='round';ctx.lineWidth=24;ctx.strokeStyle='#2c2f3a';
    ctx.beginPath();ctx.moveTo(-16,60);ctx.lineTo(-18,140);ctx.moveTo(16,60);ctx.lineTo(18,140);ctx.stroke();
    rr(-55,-55,110,130,28);fillStroke('#3a3f50',8);
    rr(-50,-45,100,100,12);fillStroke('#e8ff2a',6);
    ctx.fillStyle='#cfd8dc';ctx.fillRect(-50,-5,100,12);ctx.fillRect(-50,25,100,12);
    ctx.lineWidth=20;ctx.strokeStyle='#3a3f50';ctx.beginPath();ctx.moveTo(40,-30);ctx.lineTo(90,-30-arm*40);ctx.stroke();
    circle(0,-100,48,C.skin,8);rr(-34,-118,68,22,10);fillStroke('#2a2a35',4);
    circle(-14,-104,5,C.ink,0);circle(14,-104,5,C.ink,0);
    ctx.beginPath();ctx.arc(0,-118,52,Math.PI,0);ctx.closePath();fillStroke(C.yellow,7);
  });
}
function drawGrinder(x,y,s,t,on=1){ // angle grinder with spinning disc
  withT(x,y,s,-.2,()=>{
    rr(-180,-30,200,60,24);fillStroke('#2bb24c',8);rr(-240,-20,80,40,14);fillStroke('#222',6);
    circle(60,0,70,'#9aa0ad',8);
    ctx.save();ctx.translate(60,0);ctx.rotate(t*40*on);ctx.strokeStyle='rgba(30,30,40,.6)';ctx.lineWidth=5;for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(64,0);ctx.stroke();}ctx.restore();
    circle(60,0,16,'#444',5);
  });
}
function drawSparks(x,y,t,n=26){
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){const p=(t*2.4+hash(i))%1;const a=-.4+hash(i+9)*1.6+Math.PI*.5;const r=40+p*360;
    const sx=x+Math.cos(a)*r,sy=y+Math.sin(a)*r+p*p*200;
    ctx.globalAlpha=1-p;ctx.strokeStyle=i%3?'#ffd60a':'#ff8c1a';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-Math.cos(a)*30,sy-Math.sin(a)*30);ctx.stroke();}
  ctx.restore();ctx.globalAlpha=1;
}
function drawCrown(x,y,s,rot=0,o={}){ // generic imperial-style crown with arches
  const {dent=0}=o;
  withT(x,y,s,rot,()=>{
    // velvet cap
    ctx.beginPath();ctx.moveTo(-150,-20);ctx.quadraticCurveTo(-140,-205+dent*-40,0,-200);ctx.quadraticCurveTo(140,-205+dent*40,150,-20);ctx.closePath();fillStroke('#8e1b3a',8);
    // fleurons on the band
    for(let i=0;i<5;i++){const fx=-136+i*68,h=i%2?60:95;ctx.beginPath();ctx.moveTo(fx-30,-30);ctx.lineTo(fx,-30-h);ctx.lineTo(fx+30,-30);ctx.closePath();fillStroke(GOLD,7);circle(fx,-30-h*.55,11,i%2?'#2fbf71':'#e9f6ff',4);}
    // arches
    ctx.lineWidth=22;ctx.strokeStyle=C.ink;
    for(const k of[-1,1]){ctx.beginPath();ctx.moveTo(k*150,-20);ctx.quadraticCurveTo(k*130,-210+dent*k*40,0,-200);ctx.stroke();}
    ctx.lineWidth=12;ctx.strokeStyle=GOLD;
    for(const k of[-1,1]){ctx.beginPath();ctx.moveTo(k*150,-20);ctx.quadraticCurveTo(k*130,-210+dent*k*40,0,-200);ctx.stroke();}
    for(let i=0;i<8;i++){const k=i/7;const a=-1+k*2;circle(a*120*(1-Math.abs(a)*.1),-40-(1-a*a)*150,9,'#fff',3);}
    // orb + cross
    circle(0,-225,30,GOLD,8);rr(-7,-290,14,50,4);fillStroke(GOLD,5);rr(-22,-275,44,14,4);fillStroke(GOLD,5);
    // band
    rr(-170,-40,340,90,24);fillStroke(GOLD,9);
    for(let i=0;i<5;i++){circle(-120+i*60,5,18,i%2?'#2fbf71':'#e9f6ff',5);}
    for(let i=0;i<9;i++)circle(-150+i*37.5,-28,5,'#fff',0);
  });
}
function drawNecklace(x,y,s,col='#2fbf71'){
  withT(x,y,s,0,()=>{
    ctx.lineWidth=10;ctx.strokeStyle=GOLDD;ctx.beginPath();ctx.arc(0,-40,110,.15*Math.PI,.85*Math.PI);ctx.stroke();
    for(let i=0;i<7;i++){const a=(.2+i*.1)*Math.PI;circle(Math.cos(a)*110,-40+Math.sin(a)*110,i===3?26:14,i===3?col:'#e9f6ff',5);}
    ctx.beginPath();ctx.moveTo(0,96);ctx.lineTo(-18,124);ctx.lineTo(0,150);ctx.lineTo(18,124);ctx.closePath();fillStroke(col,5);
  });
}
function drawTiara(x,y,s,col='#3A86FF'){
  withT(x,y,s,0,()=>{
    ctx.beginPath();ctx.moveTo(-120,20);ctx.quadraticCurveTo(0,-30,120,20);ctx.lineWidth=18;ctx.strokeStyle=C.ink;ctx.stroke();ctx.lineWidth=10;ctx.strokeStyle=GOLD;ctx.stroke();
    for(let i=0;i<5;i++){const xx=-80+i*40,h=i===2?90:55;ctx.beginPath();ctx.moveTo(xx-14,-2+Math.abs(xx)*.15);ctx.lineTo(xx,-h);ctx.lineTo(xx+14,-2+Math.abs(xx)*.15);ctx.closePath();fillStroke(GOLD,5);circle(xx,-h+18,i===2?14:9,i===2?col:'#e9f6ff',4);}
  });
}
function drawCase(x,y,w,h,o={}){ // display case on a plinth
  const {broken=0}=o;
  rr(x-w/2-10,y,w+20,220,10);fillStroke('#3b2a5a',9);
  rr(x-w/2,y-h,w,h,8);
  if(!broken){ctx.fillStyle='rgba(160,215,255,.22)';ctx.fill();ctx.lineWidth=8;ctx.strokeStyle=C.ink;ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x-w/2+20,y-h+30);ctx.lineTo(x-w/2+60,y-h+90);ctx.stroke();}
  else{ctx.lineWidth=8;ctx.strokeStyle=C.ink;ctx.stroke();
    ctx.strokeStyle='rgba(220,240,255,.85)';ctx.lineWidth=4;
    for(let i=0;i<9;i++){const a=hash(i*5)*Math.PI*2;ctx.beginPath();ctx.moveTo(x,y-h/2);ctx.lineTo(x+Math.cos(a)*w*.6,y-h/2+Math.sin(a)*h*.6);ctx.stroke();}}
}
function drawShard(x,y,s,r){withT(x,y,s,r,()=>{ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(24,14);ctx.lineTo(-18,22);ctx.closePath();ctx.fillStyle='rgba(190,230,255,.8)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();});}
function drawScooter(x,y,s,t,o={}){ // scooter + rider in black helmet, facing right
  const {flip=1,lean=0}=o;
  withT(x,y,s,lean,()=>{ctx.scale(flip,1);
    circle(-110,0,46,'#1e1e24',9);circle(120,0,46,'#1e1e24',9);circle(-110,0,16,'#aaa',4);circle(120,0,16,'#aaa',4);
    ctx.beginPath();ctx.moveTo(-170,-30);ctx.quadraticCurveTo(-150,-110,-30,-100);ctx.lineTo(40,-40);ctx.lineTo(90,-40);ctx.lineTo(120,-150);ctx.lineTo(150,-150);ctx.lineTo(130,-30);ctx.lineTo(60,0);ctx.lineTo(-150,0);ctx.closePath();fillStroke('#2b2d3a',8);
    rr(110,-170,60,22,8);fillStroke('#555',5);
    // rider
    ctx.lineCap='round';ctx.lineWidth=24;ctx.strokeStyle='#1a1a22';ctx.beginPath();ctx.moveTo(-40,-110);ctx.lineTo(40,-60);ctx.lineTo(60,-20);ctx.stroke();
    rr(-90,-230,100,130,30);fillStroke('#1a1a22',8);
    ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(-10,-200);ctx.lineTo(120,-160);ctx.stroke();
    circle(-40,-275,50,'#111',8);rr(-20,-295,62,30,12);fillStroke('#3a4a66',4);
  });
}
function drawPlane(x,y,s,rot=0){withT(x,y,s,rot,()=>{
  rr(-240,-36,480,72,36);fillStroke('#f3f5f9',8);
  ctx.beginPath();ctx.moveTo(-40,0);ctx.lineTo(-120,150);ctx.lineTo(-60,150);ctx.lineTo(60,0);ctx.closePath();fillStroke('#cfd6e3',8);
  ctx.beginPath();ctx.moveTo(-200,-20);ctx.lineTo(-250,-120);ctx.lineTo(-190,-120);ctx.lineTo(-140,-30);ctx.closePath();fillStroke(C.blue,8);
  for(let i=0;i<7;i++)circle(-120+i*44,-6,9,GLASS,3);
  ctx.beginPath();ctx.moveTo(200,-30);ctx.quadraticCurveTo(250,-10,236,20);ctx.lineTo(200,20);ctx.closePath();fillStroke('#2a3550',5);
});}
function drawStopwatch(x,y,s,frac,label){withT(x,y,s,0,()=>{
  rr(-24,-190,48,40,8);fillStroke('#c9ced8',7);
  circle(0,0,160,C.white,12);
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,140,-Math.PI/2,-Math.PI/2+Math.PI*2*frac);ctx.closePath();ctx.fillStyle='rgba(255,51,85,.85)';ctx.fill();
  circle(0,0,96,C.white,0);
  txt(label,0,6,{size:76,color:C.ink,stroke:0,shadow:false});
});}
function drawSuspect(x,y,s){withT(x,y,s,0,()=>{
  rr(-70,-40,140,170,40);fillStroke('#6a7090',8);circle(0,-100,60,'#6a7090',8);
  txt('?',0,-96,{size:80,color:C.white,stroke:0,shadow:false});
});}
function streetScene(t,scroll=0){
  ctx.fillStyle='#2b2b33';ctx.fillRect(0,1020,W,260);
  ctx.strokeStyle='#e8e8ee';ctx.lineWidth=10;ctx.setLineDash([60,50]);ctx.lineDashOffset=scroll;ctx.beginPath();ctx.moveTo(0,1150);ctx.lineTo(W,1150);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#8f8a7a';ctx.fillRect(0,990,W,30);
}

window.SCENES = [
 {cap:"Four men stole the *crown* *jewels* from the world's most visited *museum…* with a *furniture* *lift*.", bg:['#24123f','#07030f'],
  cue:w=>({crown:w('crown'),museum:w('museum'),lift:w('furniture')}), fx:[['pop','crown'],['whoosh_s','museum'],['roll','lift'],['impact','lift']],
  draw(t,d,q){
    const pk=eo(P(t,q.museum-.4,q.museum+.4));
    drawPyramid(540,1240,1.25*pk+.001,{glow:pk});
    if(t>=q.crown){withT(540,660,pop(t,q.crown,.5)*(1+.03*Math.sin(t*4)),Math.sin(t*2)*.05,()=>drawCrown(0,0,1.15));
      ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<8;i++){const a=t*1.5+i*.8;circle(540+Math.cos(a)*260,600+Math.sin(a*1.3)*140,6+3*Math.sin(t*8+i),'rgba(255,240,180,.9)',0);}ctx.restore();}
    if(t>=q.lift){const k=eo(P(t,q.lift-.3,q.lift+.5));drawLiftTruck(lerp(1500,760,k),1250,.8,.05,{});
      stamp('FURNITURE LIFT?!',540,860,t,q.lift+.35,{size:96,rot:-0.06,color:C.yellow});}
    txt('LOUVRE',540,250,{size:130,color:C.white});
  }},
 {cap:"Sunday, October *nineteenth,* *2025.* The *Louvre* in Paris has just opened, and it's packed with *tourists*.", bg:['#1a3150','#060c18'],
  cue:w=>({date:w('nineteenth'),paris:w('Louvre'),open:w('opened'),crowd:w('tourists')}), fx:[['impact','date'],['pop','paris'],['tickrun','crowd',1.0]],
  draw(t,d,q){
    // sky + morning sun
    circle(860,560,90,'rgba(255,214,10,.9)',0);
    drawFacade(60,700,960,420,{});
    drawPyramid(540,1240,.9,{});
    if(t>=q.date){withT(540,430,pop(t,q.date),-0.03,()=>{rr(-260,-130,520,260,24);fillStroke(C.white,9);rr(-260,-130,520,84,[24,24,0,0]);fillStroke(C.red,9);
      txt('SUNDAY',0,-88,{size:48,stroke:0,shadow:false});txt('OCT 19, 2025',0,30,{size:84,color:C.ink,stroke:0,shadow:false});});}
    if(t>=q.open)chip('🕘 JUST OPENED',540,640,t,q.open,{size:44,bg:C.yellow});
    if(t>=q.crowd){for(let i=0;i<22;i++){const at=q.crowd+i*.05;if(t<at)continue;const x=70+(i*97)%940,y=1180+(i%3)*30;
      withT(x,y+Math.sin(t*6+i)*4,pop(t,at),0,()=>{rr(-22,-10,44,60,14);fillStroke(['#FF3355','#3A86FF','#2EE6C5','#FF8C1A','#7B2FF7'][i%5],5);circle(0,-30,20,[C.skin,'#f1c9a5','#8d5a3b'][i%3],5);});}}
  }},
 {cap:"Outside, a *truck* pulls up with a *lift*. The kind *movers* use.", bg:['#18324a','#050b12'],
  cue:w=>({truck:w('truck'),lift:w('lift'),move:w('movers')}), fx:[['roll','truck'],['build','lift',1.2],['pop','move']],
  draw(t,d,q){
    streetScene(t);
    const k=eo(P(t,q.truck-.5,q.truck+.6));
    const ext=eio(P(t,q.lift,q.lift+1.4));
    drawLiftTruck(lerp(-500,620,k),1120,1.05,ext,{ang:-1.0});
    if(t>=q.lift)chip('↗ LIFT',300,520,t,q.lift+.2,{size:52,bg:C.white});
    if(t>=q.move){withT(780,520,pop(t,q.move),0.05,()=>{rr(-140,-100,280,200,12);fillStroke('#c98f4a',8);ctx.fillStyle='#a8743a';ctx.fillRect(-140,-20,280,24);txt('📦',0,-40,{size:60,stroke:0,shadow:false});});
      chip('MOVING COMPANY?',540,780,t,q.move+.3,{size:46,bg:C.yellow});}
  }},
 {cap:"Two men in *yellow* *vests* ride it up to an upstairs *window*. *Nobody* bats an eye.", bg:['#1d2f4a','#060b14'],
  cue:w=>({vests:w('yellow'),win:w('window'),nobody:w('Nobody')}), fx:[['pop','vests'],['build','vests',1.4],['blip','win'],['whoosh_s','nobody']],
  draw(t,d,q){
    const fx=80,fy=380,fw=920,fh=620;
    drawFacade(fx,fy,fw,fh,{});
    streetScene(t);
    const [wx,wy]=winPos(fx,fy,fw,fh,3);
    const ext=eio(P(t,q.vests-.6,q.win+.3));
    const [bx,by]=drawLiftTruck(240,1140,.85,lerp(.15,.62,ext),{ang:-0.62});
    drawWorker(bx-30,by-120,.7,t,{});drawWorker(bx+30,by-120,.7,t,{arm:.5});
    if(t>=q.win){ctx.save();ctx.lineWidth=10;ctx.strokeStyle=C.red;const r=80+8*Math.sin(t*8);ctx.beginPath();ctx.arc(wx,wy,r,0,Math.PI*2);ctx.stroke();ctx.restore();
      chip('UPSTAIRS',wx,wy-140,t,q.win,{size:40,bg:C.red,color:C.white});}
    if(t>=q.vests)chip('🦺 YELLOW VESTS',300,300,t,q.vests,{size:44,bg:'#e8ff2a'});
    if(t>=q.nobody){for(let i=0;i<5;i++){const x=120+i*200;withT(x,1250,pop(t,q.nobody+i*.06),0,()=>{circle(0,0,46,[C.skin,'#f1c9a5','#8d5a3b'][i%3],7);circle(-14,-6,7,C.ink,0);circle(14,-6,7,C.ink,0);rr(-12,16,24,6,3);ctx.fillStyle=C.ink;ctx.fill();});}
      chip('😐 NOBODY NOTICES',540,1290-140,t,q.nobody+.3,{size:42,bg:C.white});}
  }},
 {cap:"With an angle *grinder,* they *cut* through the glass and walk straight into the *Apollo* *Gallery*.", bg:['#2a160a','#0a0503'],
  cue:w=>({grind:w('grinder'),cut:w('cut'),inside:w('Apollo')}), fx:[['tickrun','grind',2.0],['crack','inside'],['whoosh','inside']],
  draw(t,d,q){
    const broke=t>=q.inside-.15;
    // close-up window
    rr(240,330,600,820,[300,300,20,20]);fillStroke(STONE,14);
    rr(300,390,480,720,[240,240,10,10]);
    if(!broke){ctx.fillStyle=GLASS;ctx.fill();ctx.lineWidth=10;ctx.strokeStyle=C.ink;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(540,400);ctx.lineTo(540,1110);ctx.moveTo(300,760);ctx.lineTo(780,760);ctx.stroke();}
    else{ctx.fillStyle='#120a1e';ctx.fill();ctx.lineWidth=10;ctx.strokeStyle=C.ink;ctx.stroke();
      // gallery glimpse: gold ceiling
      ctx.save();rr(300,390,480,720,[240,240,10,10]);ctx.clip();const g=ctx.createLinearGradient(0,390,0,1100);g.addColorStop(0,'#7a5a18');g.addColorStop(1,'#1a1008');ctx.fillStyle=g;ctx.fillRect(300,390,480,720);
      for(let i=0;i<6;i++){circle(360+i*80,520,22,GOLD,5);}drawCase(540,1050,220,160,{});ctx.restore();
      for(let i=0;i<16;i++){const p=P(t,q.inside-.15,q.inside+1.4);drawShard(540+(hash(i)-.5)*500*p+(hash(i)-.5)*200,760+(hash(i+4)-.5)*400+p*p*700,1,t*4+i);}}
    // cut line progress
    if(t>=q.grind&&!broke){const k=P(t,q.cut-.2,q.inside-.2);ctx.save();ctx.strokeStyle='#ff8c1a';ctx.lineWidth=8;ctx.setLineDash([2,0]);ctx.beginPath();ctx.ellipse(540,760,200,300,0,-Math.PI/2,-Math.PI/2+Math.PI*2*k);ctx.stroke();ctx.restore();
      const a=-Math.PI/2+Math.PI*2*k;const gx=540+Math.cos(a)*200,gy=760+Math.sin(a)*300;
      drawSparks(gx,gy,t);drawGrinder(gx+150,gy+30,.9,t);}
    if(t<q.grind)drawGrinder(lerp(1300,760,eo(P(t,0,q.grind))),760,.9,t,0);
    if(t>=q.inside)chip('APOLLO GALLERY',540,1240,t,q.inside+.1,{size:46,bg:GOLD});
  }},
 {cap:"This is where France keeps its *crown* *jewels*. They *smash* two cases and grab *eight* pieces.", bg:['#2a1f05','#0b0802'],
  cue:w=>({jewels:w('crown'),smash:w('smash'),eight:w('eight')}), fx:[['pop','jewels'],['impact','smash'],['crack','smash'],['tickrun','eight',1.0]],
  draw(t,d,q){
    // gilded gallery backdrop
    for(let i=0;i<5;i++){rr(60+i*200,280,160,420,[80,80,0,0]);fillStroke('rgba(245,197,66,.18)',5,'rgba(245,197,66,.5)');}
    const broke=t>=q.smash;
    const items=[[300,920,'n'],[300,800,'t'],[780,920,'n2'],[780,800,'t2']];
    const taken=t>=q.eight;
    items.forEach((it,i)=>{const gone=taken?eo(P(t,q.eight+i*.15,q.eight+i*.15+.4)):0;
      withT(it[0],it[1]-gone*500,1,0,()=>{},1);
      ctx.globalAlpha=1-gone;
      if(it[2][0]==='n')drawNecklace(it[0],it[1]-gone*500,.8,it[2]==='n'?'#2fbf71':'#3A86FF');else drawTiara(it[0],it[1]-gone*500,.9,it[2]==='t'?'#3A86FF':'#e9f6ff');
      ctx.globalAlpha=1;});
    drawCase(300,1040,340,360,{broken:broke});drawCase(780,1040,340,360,{broken:broke});
    if(broke){for(let i=0;i<20;i++){const p=P(t,q.smash,q.smash+1.2);drawShard((i%2?300:780)+(hash(i)-.5)*400*p,900+p*p*500-hash(i+2)*100,1,t*5+i);}
      withT(540,520,pop(t,q.smash),-0.08,()=>txt('SMASH!',0,0,{size:140,color:C.red}));}
    if(t>=q.jewels)chip('👑 FRANCE’S CROWN JEWELS',540,320,t,q.jewels,{size:44,bg:GOLD});
    if(taken){const n=Math.min(8,Math.floor(1+P(t,q.eight,q.eight+1)*7));withT(540,1240,pop(t,q.eight),0,()=>{rr(-230,-70,460,140,30);fillStroke(C.ink,8);txt(n+' PIECES',0,6,{size:80,color:C.yellow,stroke:0});});}
  }},
 {cap:"They're inside for just *four* *minutes*. The loot is worth about *eighty-eight* *million* *euros*.", bg:['#0f2a24','#030a08'],
  cue:w=>({four:w('four'),loot:w('loot'),money:w('eighty-eight')}), fx:[['tickrun','four',1.6],['impact','money'],['cash','money']],
  draw(t,d,q){
    const fk=P(t,q.four-.2,q.loot);
    drawStopwatch(540,620,1.25,fk,fk>=1?'4:00':'0:'+String(Math.floor(fk*240)%60).padStart(2,'0').replace(/^/,'')+'');
    if(fk<1){/* show minutes:seconds */}
    withT(540,620,1.25,0,()=>{});
    if(t>=q.four)chip('⏱ 4 MIN INSIDE',540,330,t,q.four,{size:48,bg:C.red,color:C.white});
    if(t>=q.loot){const k=eio(P(t,q.money-.1,q.money+1.1));withT(540,1080,pop(t,q.loot),0,()=>{rr(-330,-100,660,200,34);fillStroke(C.ink,9);txt('€ '+Math.round(88*k)+'M',0,8,{size:110,color:GOLD,stroke:0});});
      if(t>=q.money)chip('≈ $100 MILLION',540,1250,t,q.money+.6,{size:44,bg:C.white});}
  }},
 {cap:"Down on the street, two *scooters* are waiting. *Seven* *minutes* in, they vanish into *traffic*.", bg:['#1b2238','#05070f'],
  cue:w=>({sc:w('scooters'),seven:w('Seven'),gone:w('traffic')}), fx:[['moto','sc',99],['impact','seven'],['zoom','gone']],
  draw(t,d,q){
    drawFacade(-40,330,1160,620,{win:3,broken:1});
    const go=t>=q.seven;const sp=go?P(t,q.seven,q.gone+.4):0;
    streetScene(t,-sp*2000);
    const vx=eo(P(t,q.sc-.4,q.sc+.4));
    const run=eio(sp)*1400;
    drawScooter(lerp(-300,300,vx)+run,1150,.8,t,{lean:go?-0.05:0});
    drawScooter(lerp(-500,620,vx)+run*1.1,1210,.8,t+1,{lean:go?-0.05:0});
    if(go){for(let i=0;i<6;i++){ctx.globalAlpha=.5;ctx.strokeStyle='#fff';ctx.lineWidth=6;const x=lerp(300,900,sp)+run*.6-200-i*60;ctx.beginPath();ctx.moveTo(x,1080+i*20);ctx.lineTo(x-160,1080+i*20);ctx.stroke();}ctx.globalAlpha=1;}
    if(t>=q.seven){withT(820,280,pop(t,q.seven)*.6,0,()=>drawStopwatch(0,0,1,7/8,'7:00'));}
    if(t>=q.gone)stamp('GONE',400,300,t,q.gone,{size:130,rot:-0.08});
  }},
 {cap:"But as they flee, they *drop* the Empress's *crown*. With over *thirteen* *hundred* *diamonds*.", bg:['#2c0f2f','#0b030c'],
  cue:w=>({drop:w('drop'),crown:w('crown'),dia:w('thirteen')}), fx:[['whoosh_s','drop'],['clank','crown'],['impact','crown'],['tickrun','dia',1.2]],
  draw(t,d,q){
    ctx.fillStyle='#3a3a44';ctx.fillRect(0,1060,W,220);ctx.fillStyle='#6b6b78';for(let i=0;i<12;i++)ctx.fillRect(i*96,1060,90,10);
    const land=q.crown;
    let cy,rot;
    if(t<land){const p=P(t,q.drop-.2,land);cy=lerp(220,980,p*p);rot=p*2.2;}
    else{const b=t-land;cy=980-Math.abs(Math.sin(b*9))*120*Math.exp(-b*4);rot=2.2+.3*Math.sin(b*9)*Math.exp(-b*4)+ .5;}
    if(t>=q.drop-.2)drawCrown(540,cy,1.05,rot,{dent:t>=land?1:0});
    if(t<q.drop)drawScooter(lerp(-200,1300,P(t,0,q.drop+.4)),1180,.7,t,{});
    if(t>=land){withT(540,1120,pop(t,land),0,()=>txt('CLANK!',0,0,{size:90,color:C.yellow}));chip('⚠️ DAMAGED',820,860,t,land+.3,{size:40,bg:C.red,color:C.white});}
    if(t>=q.dia){const n=Math.round(1354*eio(P(t,q.dia,q.dia+1.2)));withT(540,420,pop(t,q.dia),0,()=>{rr(-330,-80,660,160,30);fillStroke(C.ink,8);txt('💎 '+n.toLocaleString('en-US'),0,6,{size:96,color:'#e9f6ff',stroke:0});});
      chip('+ 56 EMERALDS',540,560,t,q.dia+1.2,{size:40,bg:'#2fbf71'});}
  }},
 {cap:"A week later, the first *arrests*. One of them at the *airport,* trying to leave the *country*.", bg:['#0f2038','#03070d'],
  cue:w=>({arrest:w('arrests'),air:w('airport'),out:w('country')}), fx:[['siren','arrest',1.6],['clank','arrest'],['plane','air',1.8],['impact','out']],
  draw(t,d,q){
    // runway
    ctx.fillStyle='#2b2b33';ctx.fillRect(0,1000,W,280);ctx.strokeStyle='#fff';ctx.lineWidth=10;ctx.setLineDash([70,50]);ctx.beginPath();ctx.moveTo(0,1140);ctx.lineTo(W,1140);ctx.stroke();ctx.setLineDash([]);
    // tower
    rr(840,620,80,380,6);fillStroke('#c9ced8',8);rr(800,560,160,90,20);fillStroke('#7d8391',8);rr(815,575,130,40,8);fillStroke(GLASS,5);
    const pk=P(t,q.air-.3,d);
    drawPlane(lerp(-200,700,eo(pk)),lerp(1060,1000,pk),.9,0);
    if(t>=q.out){withT(400,800,pop(t,q.out),0,()=>{circle(0,0,140,'rgba(255,51,85,.15)',10,C.red);ctx.beginPath();ctx.moveTo(-100,-100);ctx.lineTo(100,100);ctx.lineWidth=18;ctx.strokeStyle=C.red;ctx.stroke();});
      chip('✈️ STOPPED',400,1000-40,t,q.out+.2,{size:44,bg:C.red,color:C.white});}
    if(t>=q.arrest){drawHandcuffs(540,500,.9,eo(P(t,q.arrest,q.arrest+.4)));stamp('ARRESTED',540,330,t,q.arrest+.1,{size:110,rot:-0.06});}
  }},
 {cap:"*Four* suspects are awaiting trial. But the *eight* *jewels?* They're *still* *missing*. Where do you think they are?", bg:['#1a1230','#05030b'],
  cue:w=>({four:w('Four'),eight:w('eight'),gone:w('still'),ask:w('Where')}), fx:[['pop','four'],['whoosh_s','eight'],['impact','gone'],['pop','ask']],
  draw(t,d,q){
    for(let i=0;i<4;i++){const at=q.four+i*.1;if(t<at)continue;withT(195+i*230,520,pop(t,at),0,()=>{drawSuspect(0,0,.95);});
      ctx.strokeStyle='#8a8fa8';ctx.lineWidth=8;}
    if(t>=q.four){ctx.strokeStyle='#5e6378';ctx.lineWidth=10;for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(90+i*112,330);ctx.lineTo(90+i*112,700);ctx.stroke();}
      chip('⚖️ AWAITING TRIAL',540,760,t,q.four+.4,{size:42,bg:C.white});}
    if(t>=q.eight){drawCase(540,1180,460,240,{broken:1});
      for(let i=0;i<8;i++){const at=q.eight+i*.07;if(t<at)continue;withT(330+(i%4)*140,970+Math.floor(i/4)*90,pop(t,at),0,()=>{ctx.setLineDash([10,8]);rr(-50,-35,100,70,14);fillStroke(null,5,'#8a8fa8');ctx.setLineDash([]);txt('?',0,4,{size:44,color:'#8a8fa8',stroke:0,shadow:false});});}}
    if(t>=q.gone)stamp('STILL MISSING',540,900,t,q.gone,{size:100,rot:-0.06});
    if(t>=q.ask){withT(540,1240,pop(t,q.ask),0,()=>{rr(-300,-60,600,120,60);fillStroke(C.yellow,8);txt('💬 YOUR GUESS?',0,6,{size:64,color:C.ink,stroke:0,shadow:false});});}
  }},
 {cap:"*Follow* for more wild true stories!", bg:['#3a0f2a','#0c030a'],
  cue:w=>({follow:w('Follow')}), fx:[['tap','follow']],
  draw(t,d,q){
    withT(540,660,pop(t,.05)*(1+.03*Math.sin(t*3)),Math.sin(t*2)*.04,()=>drawCrown(0,0,1.1));
    txt('WILD TRUE STORIES',540,250,{size:96,color:C.yellow});
    const tap=t>q.follow+.9;withT(540,980,pop(t,q.follow)*(tap?1:1+0.04*Math.sin(t*6)),0,()=>{rr(-300,-90,600,180,90);fillStroke(tap?'#2a2a35':C.red,10);txt(tap?'✓ FOLLOWING':'+ FOLLOW',0,8,{size:96,stroke:0});});
  }},
];
