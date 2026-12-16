// Story #4: Hulereddningen i Thailand (Tham Luang, 23. juni – 10. juli 2018). Format E – overlevelse.
// Test: VO_SPEED 1.15 (første tempo-test). Fakta: Wikipedia, National Geographic, Reuters/Yahoo-tidslinje, History.com.
window.VO_SPEED = 1.15;

// ---------- story-specific props ----------
const ROCK='#5b4a3a',ROCKD='#3d3127',WATER='rgba(40,140,220,.75)',JERSEY='#e8343f';

function mountain(t,o={}){ // cross-section: mountain with winding tunnel; returns tunnel points
  const {water=0,glow=0}=o;
  ctx.beginPath();ctx.moveTo(-20,1290);ctx.lineTo(160,700);ctx.lineTo(330,560);ctx.lineTo(520,380);ctx.lineTo(700,520);ctx.lineTo(880,460);ctx.lineTo(1100,1290);ctx.closePath();fillStroke(ROCK,10);
  ctx.save();ctx.clip();for(let i=0;i<40;i++){circle(hash(i)*1080,400+hash(i+50)*900,10+hash(i+9)*30,ROCKD,0);}ctx.restore();
  const pts=[[90,1180],[250,1120],[360,1180],[500,1090],[620,1150],[760,1060],[900,1110]];
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.lineWidth=70;ctx.strokeStyle=C.ink;ctx.stroke();ctx.lineWidth=56;ctx.strokeStyle='#1a1410';ctx.stroke();
  if(water>0){ // fill tunnel with water up to fraction
    const n=pts.length-1,end=water*n;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<=Math.ceil(end);i++){const k=Math.min(1,end-(i-1));ctx.lineTo(lerp(pts[i-1][0],pts[i][0],k),lerp(pts[i-1][1],pts[i][1],k));}
    ctx.lineWidth=46;ctx.strokeStyle=WATER;ctx.stroke();}
  if(glow){ctx.save();ctx.globalCompositeOperation='lighter';circle(900,1110,40+10*Math.sin(t*4),`rgba(255,214,10,${.35*glow})`,0);ctx.restore();}
  return pts;
}
function kid(x,y,s,t,o={}){ // small boy in red football jersey
  const {wave=0,col=JERSEY,sit=0,sleep=0}=o;
  withT(x,y,s,0,()=>{
    ctx.lineCap='round';ctx.lineWidth=16;ctx.strokeStyle='#23232c';
    if(!sit){ctx.beginPath();ctx.moveTo(-10,40);ctx.lineTo(-12,90);ctx.moveTo(10,40);ctx.lineTo(12,90);ctx.stroke();}
    else{ctx.beginPath();ctx.moveTo(-10,40);ctx.lineTo(-40,52);ctx.moveTo(10,40);ctx.lineTo(40,52);ctx.stroke();}
    rr(-32,-30,64,76,18);fillStroke(col,6);
    if(wave){ctx.lineWidth=12;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(26,-18);ctx.lineTo(48,-50-10*Math.sin(t*10));ctx.stroke();}
    circle(0,-58,28,C.skinD,6);rr(-28,-84,56,16,8);fillStroke('#1b1b22',0);
    if(sleep){ctx.lineWidth=4;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(-14,-60);ctx.lineTo(-4,-60);ctx.moveTo(4,-60);ctx.lineTo(14,-60);ctx.stroke();}
    else{circle(-9,-60,4,C.ink,0);circle(9,-60,4,C.ink,0);}
  });
}
function coach(x,y,s,t,o={}){kid(x,y,s*1.2,t,{...o,col:'#2b6cd8'});}
function diver(x,y,s,t,o={}){ // scuba diver, horizontal, facing right, headlamp
  const {lamp=1,kick=1}=o;
  withT(x,y,s,0,()=>{
    if(lamp){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(110,-40,10,330,-40,260);g.addColorStop(0,'rgba(255,245,190,.7)');g.addColorStop(1,'rgba(255,245,190,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(110,-40);ctx.lineTo(520,-200);ctx.lineTo(520,120);ctx.closePath();ctx.fill();ctx.restore();}
    const f=Math.sin(t*8)*kick*18;
    ctx.lineCap='round';ctx.lineWidth=22;ctx.strokeStyle='#1d2533';ctx.beginPath();ctx.moveTo(-90,0);ctx.lineTo(-170,-10+f);ctx.moveTo(-90,10);ctx.lineTo(-170,20-f);ctx.stroke();
    ctx.fillStyle='#f2b705';ctx.beginPath();ctx.moveTo(-170,-10+f);ctx.lineTo(-230,-30+f);ctx.lineTo(-220,10+f);ctx.closePath();ctx.fill();
    rr(-110,-36,200,72,34);fillStroke('#1d2533',7);
    rr(-70,-70,130,34,16);fillStroke('#c9ced8',6); // tank
    circle(100,-20,40,'#1d2533',7);rr(92,-42,40,30,10);fillStroke(GLASS_,5);
    circle(118,-56,12,'#ffd60a',4);
  });
}
const GLASS_='#9fd3ff';
function wrappedKid(x,y,s,t){withT(x,y,s,0,()=>{ // sedated boy wrapped, full-face mask, being towed
  rr(-130,-34,240,68,32);fillStroke('#e46b1a',7);ctx.strokeStyle=C.ink;ctx.lineWidth=4;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-100+i*55,-32);ctx.lineTo(-100+i*55,32);ctx.stroke();}
  circle(130,-4,36,C.skinD,6);rr(108,-30,48,50,18);fillStroke('rgba(160,215,255,.85)',5);
  rr(-60,-58,90,22,10);fillStroke('#c9ced8',5);
});}
function rain(t,k=1){ctx.strokeStyle='rgba(170,210,255,.6)';ctx.lineWidth=4;for(let i=0;i<70*k;i++){const x=(hash(i)*1200+t*120)%1200-60,y=(hash(i+7)*1300+t*900)%1300+200;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-12,y+40);ctx.stroke();}}
function cloud(x,y,s){withT(x,y,s,0,()=>{circle(-80,0,70,'#4a5466',7);circle(0,-30,90,'#4a5466',7);circle(90,0,70,'#4a5466',7);rr(-150,0,300,60,30);fillStroke('#4a5466',0);});}
function dayCounter(x,y,t,at,n){if(t<at)return;withT(x,y,pop(t,at),0,()=>{rr(-150,-90,300,180,22);fillStroke(C.white,8);rr(-150,-90,300,60,[22,22,0,0]);fillStroke(C.red,8);txt('DAG',0,-60,{size:38,stroke:0,shadow:false});txt(String(n),0,26,{size:92,color:C.ink,stroke:0,shadow:false});});}

window.SCENES = [
 {cap:"*Tretten* mennesker sad fanget *fire* *kilometer* inde i et bjerg… og *vandet* *steg*.", bg:['#10233a','#03070d'],
  cue:w=>({n:w('Tretten'),km:w('fire'),water:w('vandet')}), fx:[['pop','n'],['whoosh_s','km'],['splash','water'],['rumble','water',2]],
  draw(t,d,q){
    const wk=eio(P(t,q.water,d));
    mountain(t,{water:wk*.86,glow:1});
    if(t>=q.n){for(let i=0;i<13;i++){const at=q.n+i*.04;if(t<at)continue;withT(870+(i%5)*16-30,1098-Math.floor(i/5)*14,pop(t,at),0,()=>circle(0,0,7,i===12?'#2b6cd8':JERSEY,2));}
      chip('13 FANGET',900,960,t,q.n+.3,{size:40,bg:C.red,color:C.white});}
    if(t>=q.km){const k=eo(P(t,q.km,q.km+.8));ctx.strokeStyle=C.yellow;ctx.lineWidth=8;ctx.setLineDash([24,16]);ctx.beginPath();ctx.moveTo(90,1240);ctx.lineTo(lerp(90,900,k),1240);ctx.stroke();ctx.setLineDash([]);
      chip('4 KM',lerp(90,900,k*.5),1240,t,q.km+.2,{size:46,bg:C.yellow});}
    txt('FANGET I BJERGET',540,280,{size:100});
  }},
 {cap:"*Juni* *2018.* *Tolv* drenge fra et fodboldhold og deres *træner* går ind i en *grotte* i Thailand.", bg:['#1e3d2a','#06110a'],
  cue:w=>({date:w('Juni'),twelve:w('Tolv'),coach:w('træner'),cave:w('grotte')}), fx:[['impact','date'],['steps','twelve',1.6],['pop','coach'],['whoosh_s','cave']],
  draw(t,d,q){
    // jungle hill with cave mouth
    ctx.beginPath();ctx.moveTo(0,1260);ctx.quadraticCurveTo(300,640,760,700);ctx.quadraticCurveTo(1000,740,1080,900);ctx.lineTo(1080,1260);ctx.closePath();fillStroke('#2f6b3c',10);
    for(let i=0;i<9;i++){circle(120+i*110,760+Math.abs(Math.sin(i))*80,60,'#3f8a4d',7);}
    ctx.beginPath();ctx.ellipse(800,1130,170,140,0,Math.PI,0);ctx.closePath();fillStroke('#0d0a08',10);
    ctx.fillStyle='#6b4a2e';ctx.fillRect(0,1240,W,40);
    if(t>=q.date){withT(540,420,pop(t,q.date),-0.03,()=>{rr(-230,-110,460,220,24);fillStroke(C.white,9);rr(-230,-110,460,76,[24,24,0,0]);fillStroke(C.red,9);txt('THAILAND',0,-72,{size:44,stroke:0,shadow:false});txt('JUNI 2018',0,30,{size:86,color:C.ink,stroke:0,shadow:false});});}
    if(t>=q.twelve){const walk=P(t,q.twelve,d);for(let i=0;i<12;i++){const x=lerp(60,760,clamp(walk*1.2-i*.05))-i*50;if(x>740)continue;kid(x,1160+Math.sin(t*12+i)*3,.85,t);}
      chip('12 DRENGE',260,640,t,q.twelve,{size:44,bg:JERSEY,color:C.white});}
    if(t>=q.coach){coach(lerp(-100,700,clamp(P(t,q.coach,d)*1.1)),1150,.85,t);chip('+ TRÆNER',260,740,t,q.coach,{size:40,bg:'#2b6cd8',color:C.white});}
    if(t>=q.cave)chip('GROTTEN',800,940,t,q.cave,{size:44,bg:C.yellow});
  }},
 {cap:"Mens de er derinde, begynder *monsunregnen*. Grotten fyldes med *vand* bag dem.", bg:['#1a2536','#04070c'],
  cue:w=>({rain:w('monsunregnen'),water:w('vand')}), fx:[['rumble','rain',3],['splash','water'],['whoosh','water']],
  draw(t,d,q){
    const rk=P(t,q.rain-.3,q.rain+.6);
    const wk=eio(P(t,q.water-.4,d));
    mountain(t,{water:wk*.6});
    for(let i=0;i<13;i++)circle(880+(i%5)*14-30,1100-Math.floor(i/5)*12,6,JERSEY,2);
    if(rk>0){ctx.globalAlpha=rk;cloud(260,330,1.1);cloud(760,300,1.3);rain(t,rk);ctx.globalAlpha=1;}
    if(t>=q.rain)chip('🌧️ MONSUN',540,500,t,q.rain,{size:52,bg:C.white});
    if(t>=q.water){withT(260,1000,pop(t,q.water),0,()=>{txt('→',0,0,{size:120,color:'#6ec3ff'});});}
  }},
 {cap:"*Udgangen* er *væk*. De kravler længere ind og finder en lille *klippehylde* over vandet.", bg:['#0e1a26','#02050a'],
  cue:w=>({exit:w('Udgangen'),gone:w('væk'),ledge:w('klippehylde')}), fx:[['impact','gone'],['steps','ledge',1.0],['pop','ledge']],
  draw(t,d,q){
    // dark chamber, ledge, water below
    const lv=Math.sin(t*1.5)*8;
    ctx.fillStyle=ROCKD;ctx.fillRect(0,300,W,980);
    ctx.beginPath();ctx.moveTo(380,820);ctx.lineTo(1080,760);ctx.lineTo(1080,900);ctx.lineTo(420,900);ctx.closePath();fillStroke(ROCK,10);
    ctx.fillStyle=WATER;ctx.fillRect(0,980+lv,W,300);ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=5;for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(i*150,1000+lv+Math.sin(t*3+i)*6);ctx.lineTo(i*150+80,1000+lv+Math.sin(t*3+i+1)*6);ctx.stroke();}
    if(t>=q.ledge){for(let i=0;i<13;i++){const at=q.ledge+i*.04;if(t<at)continue;const x=470+(i%7)*85,y=790-Math.floor(i/7)*-50+(i%7)*-7;withT(0,0,1,0,()=>{(i===12?coach:kid)(x,y,.6*pop(t,at),t,{sit:1});});}
      chip('KLIPPEHYLDEN',700,660,t,q.ledge+.3,{size:44,bg:C.yellow});}
    stamp('UDGANG',300,500,t,q.exit,{size:96,rot:-0.06,color:C.white});
    if(t>=q.gone){ctx.strokeStyle=C.red;ctx.lineWidth=16;ctx.beginPath();ctx.moveTo(120,440);ctx.lineTo(480,560);ctx.stroke();}
  }},
 {cap:"*Ingen* *mad*. Kun vand, der *drypper* fra loftet. Træneren lærer dem at *meditere* for at spare på kræfterne.", bg:['#1c1630','#06040c'],
  cue:w=>({food:w('Ingen'),drip:w('drypper'),med:w('meditere')}), fx:[['impact','food'],['blip','drip'],['blip',5.0],['air','med',2]],
  draw(t,d,q){
    if(t>=q.food){withT(300,520,pop(t,q.food),0,()=>{circle(0,0,110,C.white,9);circle(0,0,70,'#e7e9ee',5);ctx.strokeStyle=C.red;ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(-90,-90);ctx.lineTo(90,90);ctx.stroke();});chip('0 MAD',300,680,t,q.food+.2,{size:44,bg:C.red,color:C.white});}
    if(t>=q.drip){rr(560,300,460,40,10);fillStroke(ROCK,8);const p=((t-q.drip)*1.4)%1;withT(790,350+p*360,1,0,()=>{ctx.beginPath();ctx.moveTo(0,-30);ctx.quadraticCurveTo(24,10,0,22);ctx.quadraticCurveTo(-24,10,0,-30);fillStroke('#6ec3ff',5);});chip('💧 DRIKKEVAND',790,780,t,q.drip+.3,{size:40,bg:C.white});}
    if(t>=q.med){const k=pop(t,q.med);withT(540,1120,k,0,()=>{coach(0,0,1.1,t,{sit:1,sleep:1});for(let i=0;i<4;i++)kid(-330+i*220+(i>1?100:0),40,.8,t,{sit:1,sleep:1});
        ctx.save();ctx.globalCompositeOperation='lighter';circle(0,-80,170+10*Math.sin(t*2),'rgba(180,140,255,.12)',0);ctx.restore();});
      withT(540,880,pop(t,q.med+.3),0,()=>txt('ÅNDEDRÆT IND… UD…',0,0,{size:54,color:'#cdb8ff'}));}
  }},
 {cap:"Udenfor leder over *ti* *tusind* mennesker. *Dykkere* fra hele verden flyver til Thailand.", bg:['#2a2410','#0a0803'],
  cue:w=>({crowd:w('ti'),divers:w('Dykkere'),fly:w('flyver')}), fx:[['tickrun','crowd',1.2],['plane','fly',2.0],['pop','divers']],
  draw(t,d,q){
    const n=Math.round(10000*eio(P(t,q.crowd,q.crowd+1.2)));
    if(t>=q.crowd){withT(540,420,pop(t,q.crowd),0,()=>{rr(-300,-90,600,180,30);fillStroke(C.ink,8);txt(n.toLocaleString('da-DK')+'+',0,8,{size:110,color:C.yellow,stroke:0});});
      for(let i=0;i<60;i++){const at=q.crowd+i*.02;if(t<at)continue;const x=40+(i%15)*70,y=1080+Math.floor(i/15)*50;withT(x,y,pop(t,at)*.6,0,()=>{rr(-22,-10,44,60,14);fillStroke(['#FF3355','#3A86FF','#2EE6C5','#FF8C1A','#f2b705','#7B2FF7'][i%6],5);circle(0,-30,20,[C.skin,'#f1c9a5','#8d5a3b',C.skinD][i%4],5);});}}
    if(t>=q.fly){for(let i=0;i<3;i++){const p=P(t,q.fly+i*.3,q.fly+i*.3+2.2);if(p<=0)continue;withT(lerp(1300,-300,p),620+i*110,.45,-.04,()=>{rr(-240,-36,480,72,36);fillStroke('#f3f5f9',8);ctx.beginPath();ctx.moveTo(40,0);ctx.lineTo(120,140);ctx.lineTo(60,140);ctx.lineTo(-60,0);ctx.closePath();fillStroke('#cfd6e3',8);ctx.beginPath();ctx.moveTo(200,-20);ctx.lineTo(250,-120);ctx.lineTo(190,-120);ctx.lineTo(140,-30);ctx.closePath();fillStroke(['#3A86FF','#FF3355','#2EE6C5'][i],8);});}}
    if(t>=q.divers)chip('🤿 DYKKERE FRA HELE VERDEN',540,900,t,q.divers,{size:42,bg:C.white});
  }},
 {cap:"Efter *ni* *dage* dukker to britiske *dykkere* op af det mørke vand. *Alle* *tretten* *lever*.", bg:['#061424','#010307'],
  cue:w=>({nine:w('ni'),divers:w('dykkere'),all:w('Alle')}), fx:[['tickrun','nine',1.0],['splash','divers'],['impact','all'],['cash','all']],
  draw(t,d,q){
    const lv=Math.sin(t*1.5)*6;
    ctx.fillStyle='#0b1b2b';ctx.fillRect(0,1000+lv,W,280);
    if(t>=q.divers){const k=eo(P(t,q.divers-.2,q.divers+.8));diver(lerp(-300,260,k),1040+lv,1,t);diver(lerp(-500,90,k),1110+lv,.9,t+1);}
    // kids on ledge lit by lamps
    rr(560,880,520,60,10);fillStroke(ROCK,8);
    const lit=t>=q.divers+.5;for(let i=0;i<13;i++){const x=600+(i%7)*68,y=860-(i>=7?40:0);ctx.globalAlpha=lit?1:.35;(i===12?coach:kid)(x,y,.5,t,{sit:1,wave:lit&&i%3===0});ctx.globalAlpha=1;}
    dayCounter(220,420,t,q.nine,Math.min(10,Math.floor(1+P(t,q.nine,q.nine+.9)*9)));
    if(t>=q.all){withT(700,520,pop(t,q.all),0.03,()=>{rr(-260,-90,520,180,30);fillStroke('#2fbf71',9);txt('13/13 LEVER ✓',0,8,{size:76,color:C.white,stroke:0});});}
  }},
 {cap:"Men hvordan får man *børn*, der ikke kan *dykke*, ud gennem *kilometervis* af oversvømmede gange?", bg:['#14233a','#03070f'],
  cue:w=>({kids:w('børn'),dive:w('dykke'),km:w('kilometervis')}), fx:[['pop','kids'],['blip','dive'],['whoosh_s','km'],['beep','km']],
  draw(t,d,q){
    mountain(t,{water:.86,glow:1});
    if(t>=q.kids){withT(540,560,pop(t,q.kids),0,()=>{kid(0,0,1.6,t);});}
    if(t>=q.dive)chip('🚫🤿 KAN IKKE DYKKE',540,320,t,q.dive,{size:44,bg:C.red,color:C.white});
    if(t>=q.km){for(let i=0;i<5;i++){withT(200+i*150,980-(i%2)*60,pop(t,q.km+i*.12),0,()=>txt('?',0,0,{size:90,color:C.yellow}));}}
  }},
 {cap:"Svaret var *vildt*. Drengene blev *bedøvet* og trukket ud af dykkerne. *Én* ad *gangen*.", bg:['#0a2a33','#02090b'],
  cue:w=>({wild:w('vildt'),sed:w('bedøvet'),one:w('Én')}), fx:[['impact','wild'],['pop','sed'],['whoosh','one'],['tickrun','one',1.0]],
  draw(t,d,q){
    ctx.fillStyle='rgba(40,140,220,.35)';ctx.fillRect(0,300,W,980);
    ctx.strokeStyle='#f2e3b3';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,880);ctx.lineTo(W,840);ctx.stroke(); // guide rope
    if(t>=q.wild)stamp('VILDT',540,420,t,q.wild,{size:120,rot:-0.06,color:C.yellow});
    if(t>=q.sed){const k=P(t,q.sed-.2,d);const x=lerp(-200,1300,k);diver(x,900,.9,t);wrappedKid(x-330,930,.9,t);ctx.strokeStyle=C.yellow;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-190,920);ctx.lineTo(x-240,930);ctx.stroke();
      chip('😴 BEDØVET + ILTMASKE',540,600,t,q.sed+.2,{size:40,bg:C.white});}
    if(t>=q.one){const n=Math.min(13,Math.floor(1+P(t,q.one,q.one+1.4)*12));withT(540,1180,pop(t,q.one),0,()=>{rr(-220,-70,440,140,30);fillStroke(C.ink,8);txt(n+' / 13 UDE',0,6,{size:76,color:'#2fbf71',stroke:0});});}
  }},
 {cap:"Det kostede et liv. Den tidligere marinedykker *Saman* *Kunan* døde, mens han bragte *ilt* ind til dem.", bg:['#15151c','#050507'],
  cue:w=>({life:w('liv'),name:w('Saman'),o2:w('ilt')}), fx:[['air','life',2]],
  draw(t,d,q){
    // calm, respectful: oxygen tanks + candle
    for(let i=0;i<3;i++){rr(240+i*120,640,90,340,40);fillStroke('#c9ced8',8);rr(270+i*120,600,30,50,8);fillStroke('#7d8391',6);}
    withT(780,940,1,0,()=>{rr(-40,-160,80,200,10);fillStroke('#f3e7cc',7);ctx.save();ctx.globalCompositeOperation='lighter';circle(0,-200,60+6*Math.sin(t*5),'rgba(255,190,80,.25)',0);ctx.restore();
      ctx.beginPath();ctx.moveTo(0,-240-4*Math.sin(t*7));ctx.quadraticCurveTo(22,-195,0,-170);ctx.quadraticCurveTo(-22,-195,0,-240-4*Math.sin(t*7));fillStroke('#ffb347',4);});
    if(t>=q.name){withT(540,420,Math.min(1,P(t,q.name,q.name+.6)),0,()=>{txt('SAMAN KUNAN',0,0,{size:100,color:C.white});txt('1980 – 2018',0,90,{size:50,font:'Mont',weight:'900',color:'#aab',stroke:0,shadow:false});},Math.min(1,P(t,q.name,q.name+.6)));}
    if(t>=q.o2)chip('BRAGTE ILT IND',300,1060,t,q.o2,{size:40,bg:C.white});
  }},
 {cap:"Men den *tiende* *juli* var *alle* *tretten* ude af bjerget. *I* *live*.", bg:['#2f6b8a','#0b2430'],
  cue:w=>({date:w('tiende'),all:w('alle'),alive:w('I')}), fx:[['pop','date'],['tickrun','all',1.0],['impact','alive'],['cash','alive']],
  draw(t,d,q){
    circle(860,420,110,'rgba(255,214,10,.95)',0);
    ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<12;i++){ctx.save();ctx.translate(860,420);ctx.rotate(i*Math.PI/6+t*.3);ctx.fillStyle='rgba(255,214,10,.12)';ctx.fillRect(0,-12,400,24);ctx.restore();}ctx.restore();
    ctx.beginPath();ctx.moveTo(0,1260);ctx.quadraticCurveTo(300,760,760,820);ctx.lineTo(1080,1000);ctx.lineTo(1080,1260);ctx.closePath();fillStroke('#2f6b3c',10);
    if(t>=q.all){for(let i=0;i<13;i++){const at=q.all+i*.06;if(t<at)continue;const x=110+(i%7)*140,y=1080+Math.floor(i/7)*110;(i===12?coach:kid)(x,y+Math.abs(Math.sin(t*6+i))*-20,.8*pop(t,at),t,{wave:1});}}
    if(t>=q.date){withT(270,470,pop(t,q.date),-0.03,()=>{rr(-190,-90,380,180,22);fillStroke(C.white,8);rr(-190,-90,380,60,[22,22,0,0]);fillStroke('#2fbf71',8);txt('REDDET',0,-60,{size:38,stroke:0,shadow:false});txt('10. JULI',0,28,{size:76,color:C.ink,stroke:0,shadow:false});});}
    if(t>=q.alive)stamp('13/13 I LIVE',540,720,t,q.alive,{size:100,rot:-0.05,color:'#2fbf71'});
  }},
 {cap:"*Følg* for flere vilde historier!", bg:['#3a0f2a','#0c030a'],
  cue:w=>({follow:w('Følg')}), fx:[['tap','follow']],
  draw(t,d,q){
    withT(540,620,pop(t,.05),0,()=>{diver(-60,0,1.1,t);});
    txt('VILDE HISTORIER',540,280,{size:96,color:C.yellow});
    const tap=t>q.follow+.9;withT(540,980,pop(t,q.follow)*(tap?1:1+0.04*Math.sin(t*6)),0,()=>{rr(-300,-90,600,180,90);fillStroke(tap?'#2a2a35':C.red,10);txt(tap?'✓ FØLGER':'+ FØLG',0,8,{size:96,stroke:0});});
  }},
];
