// Story #2: Brøndby-røveriet (10. august 2008) – Danmarks største røveri.
// Fakta (dec. 2026): DR, da.wikipedia, TV 2 Kosmopol, The Local. Ingen navne på gerningsmænd.

// ---------- story-specific props ----------
function drawLoader(x,y,s,t,o={}){ // wheel loader (gummiged), facing right
  const {bucket=0,spin=t*10}=o;
  withT(x,y,s,0,()=>{
    const wheel=(wx,r)=>{circle(wx,0,r,'#1e1e24',10);circle(wx,0,r*.45,'#f2b705',6);ctx.save();ctx.translate(wx,0);ctx.rotate(spin);ctx.fillStyle='#1e1e24';for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.fillRect(-6,r*.2,12,r*.25);}ctx.restore();};
    rr(-230,-150,300,110,18);fillStroke('#f2b705',9);           // rear body
    rr(-190,-300,170,160,14);fillStroke('#f2b705',9);           // cab
    rr(-170,-280,130,100,8);fillStroke('#9fd3ff',7);
    ctx.beginPath();ctx.moveTo(60,-110);ctx.lineTo(210,-160+bucket*60);ctx.lineWidth=34;ctx.strokeStyle=C.ink;ctx.stroke();ctx.lineWidth=20;ctx.strokeStyle='#e0a500';ctx.stroke();
    withT(230,-150+bucket*60,1,bucket*.4,()=>{ctx.beginPath();ctx.moveTo(-20,-70);ctx.lineTo(80,-80);ctx.lineTo(100,60);ctx.lineTo(-10,40);ctx.closePath();fillStroke('#c98f00',9);
      for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(100,40-i*30);ctx.lineTo(122,34-i*30);ctx.lineWidth=8;ctx.strokeStyle=C.ink;ctx.stroke();}});
    wheel(-150,72);wheel(40,72);
  });
}
function drawTruck(x,y,s,o={}){ // garbage truck facing right
  const {col='#3c8d4f'}=o;
  withT(x,y,s,0,()=>{
    rr(-260,-210,330,180,16);fillStroke(col,9);
    for(let i=0;i<5;i++){ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(-240+i*64,-200,28,160);}
    rr(70,-170,140,140,18);fillStroke('#e8e8ee',9);rr(110,-150,80,60,8);fillStroke('#9fd3ff',6);
    circle(-170,-20,46,'#1e1e24',9);circle(130,-20,46,'#1e1e24',9);circle(-170,-20,16,'#aaa',5);circle(130,-20,16,'#aaa',5);
  });
}
function drawFire(x,y,s,t,k=1){
  withT(x,y,s*k,0,()=>{
    ctx.save();ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(0,-80,10,0,-80,260);g.addColorStop(0,'rgba(255,170,40,.55)');g.addColorStop(1,'rgba(255,80,0,0)');ctx.fillStyle=g;ctx.fillRect(-260,-340,520,520);ctx.restore();
    const cols=['#ff4d1a','#ff8c1a','#ffd60a'];
    cols.forEach((c,j)=>{const sc=1-j*.28;ctx.beginPath();ctx.moveTo(-110*sc,0);
      for(let i=0;i<=6;i++){const xx=-110*sc+i*(220*sc/6);const hh=(150+60*Math.sin(t*9+i*1.7+j))*sc*(i%2?1:.55);ctx.lineTo(xx,-hh);}
      ctx.lineTo(110*sc,0);ctx.closePath();fillStroke(c,j?0:7);});
  });
}
function drawSmoke(x,y,t,n=8){for(let i=0;i<n;i++){const p=((t*.45+i/n)%1);ctx.globalAlpha=(1-p)*.55;circle(x+Math.sin(i*2.3+t)*40*p+p*60,y-p*420,40+p*70,'#3a3a44',0);}ctx.globalAlpha=1;}
function drawCaltrop(x,y,s,r=0){withT(x,y,s,r,()=>{ctx.lineCap='round';for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-26);ctx.lineWidth=12;ctx.strokeStyle=C.ink;ctx.stroke();ctx.lineWidth=6;ctx.strokeStyle='#c9ced8';ctx.stroke();}});}
function drawRobber(x,y,s,t,o={}){ // masked figure, cartoon, vest
  const {run=0,flip=1}=o;
  withT(x,y,s,0,()=>{ctx.scale(flip,1);
    const leg=Math.sin(t*14)*run*22;
    ctx.lineCap='round';ctx.lineWidth=26;ctx.strokeStyle='#3d3d4c';
    ctx.beginPath();ctx.moveTo(-18,60);ctx.lineTo(-18-leg,150);ctx.moveTo(18,60);ctx.lineTo(18+leg,150);ctx.stroke();
    rr(-60,-60,120,140,30);fillStroke('#55556a',8);
    rr(-52,-40,104,90,14);fillStroke('#4b5a3c',6); // vest
    for(let i=0;i<3;i++){rr(-40+i*28,-20,20,26,4);fillStroke('#3a4630',3);}
    circle(0,-110,56,'#3a3a48',8);
    rr(-36,-126,72,24,12);fillStroke(C.skin,4);circle(-16,-114,6,C.ink,0);circle(16,-114,6,C.ink,0);
  });
}
function drawCar(x,y,s,col,t,o={}){withT(x,y,s,0,()=>{
  ctx.beginPath();ctx.moveTo(-150,0);ctx.lineTo(-140,-60);ctx.lineTo(-70,-70);ctx.lineTo(-30,-120);ctx.lineTo(70,-120);ctx.lineTo(110,-70);ctx.lineTo(150,-60);ctx.lineTo(155,0);ctx.closePath();fillStroke(col,8);
  rr(-20,-110,80,40,6);fillStroke('#9fd3ff',5);
  if(o.police){rr(-20,-140,60,20,6);fillStroke(Math.floor(t*6)%2?C.blue:C.red,5);rr(-140,-40,290,18,4);ctx.fillStyle='#fff';ctx.fill();}
  for(const wx of[-90,95]){circle(wx,0,32,'#1e1e24',8);circle(wx,0,12,'#bbb',4);}
});}
function drawStack(x,y,s){withT(x,y,s,0,()=>{for(let i=0;i<4;i++){rr(-70,-i*26,140,24,6);fillStroke(i%2?'#5FBF6A':'#4fae5a',5);}rr(-16,-80,32,100,4);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fill();});}
function drawBag(x,y,s){withT(x,y,s,0,()=>{ctx.beginPath();ctx.moveTo(-60,-60);ctx.quadraticCurveTo(-90,60,0,70);ctx.quadraticCurveTo(90,60,60,-60);ctx.closePath();fillStroke('#c9a36a',8);rr(-34,-84,68,30,10);fillStroke('#a8834a',6);txt('KR',0,10,{size:44,font:'Mont',weight:'900',color:'#5a3d17',stroke:0,shadow:false});});}
function moneyCounter(x,y,t,a,b,max=60){const k=eio(P(t,a,b));withT(x,y,pop(t,a),0,()=>{rr(-260,-80,520,160,30);fillStroke(C.ink,8);txt(Math.round(max*k)+' MIO. KR.',0,8,{size:96,color:C.yellow,stroke:0});});}

window.SCENES = [
 {cap:"En *gummiged* kørte direkte gennem en mur i Brøndby... og bag muren lå *60* *millioner* *kroner*.", bg:['#2a1a08','#0a0602'],
  cue:w=>({loader:w('gummiged'),wall:w('mur'),money:w('60')}), fx:[['roll','loader'],['impact','wall'],['crack','wall'],['cash','money']],
  draw(t,d,q){
    const hit=q.wall+.25;
    // money behind wall
    if(t>hit){for(let i=0;i<6;i++){drawStack(640+(i%3)*130,1040-Math.floor(i/3)*120,1);} }
    // wall
    const broke=t>hit;
    ctx.save();
    for(let r=0;r<9;r++)for(let c=0;c<3;c++){const bx=560+c*90+(r%2?45:0),by=560+r*60;
      let dx=0,dy=0,rot=0;if(broke&&r>2&&r<8){const p=t-hit;dx=(c+1)*220*p+hash(r*7+c)*100*p;dy=-200*p+900*p*p;rot=p*(hash(r+c)*6-3);}
      withT(bx+dx,by+dy,1,rot,()=>{rr(-44,-28,88,56,4);fillStroke('#9a9ca6',6);});}
    ctx.restore();
    const lx=lerp(-300,440,eo(P(t,q.loader-.4,hit)))+(t>hit?Math.sin((t-hit)*40)*8*Math.exp(-(t-hit)*5):0);
    drawLoader(lx,1150,1,t,{bucket:Math.sin(t*2)*.2});
    txt('BRØNDBY',540,380,{size:120});
    if(t>=q.money)moneyCounter(540,560,t,q.money,q.money+1.2);
  }},
 {cap:"Det her er *Danmarks* *største* *røveri*. Søndag den 10. august 2008, tidligt om morgenen.", bg:['#1a2350','#050815'],
  cue:w=>({title:w('Danmarks'),date:w('Søndag'),dawn:w('tidligt')}), fx:[['impact','title'],['pop','date'],['whoosh_s','dawn']],
  draw(t,d,q){
    const dawn=P(t,q.dawn-.3,d);
    const g=ctx.createLinearGradient(0,700,0,1250);g.addColorStop(0,`rgba(255,140,60,${.0+dawn*.5})`);g.addColorStop(1,`rgba(255,200,120,${dawn*.6})`);ctx.fillStyle=g;ctx.fillRect(0,700,W,560);
    circle(540,1180-dawn*160,110,`rgba(255,214,10,${.3+dawn*.7})`,0);
    ctx.fillStyle='#0c1022';for(let i=0;i<14;i++){const h=120+hash(i)*260;ctx.fillRect(i*80-10,1250-h,74,h);ctx.fillStyle='#ffd77a';for(let w=0;w<6;w++)if(hash(i*9+w)>.6)ctx.fillRect(i*80+10+(w%2)*30,1250-h+20+Math.floor(w/2)*40,14,18);ctx.fillStyle='#0c1022';}
    stamp('DANMARKS STØRSTE',540,400,t,q.title,{size:110,rot:-0.04});
    if(t>=q.title+.3){withT(540,540,pop(t,q.title+.3),0.03,()=>txt('RØVERI',0,0,{size:170,color:C.red}));}
    if(t>=q.date){withT(540,800,pop(t,q.date),-0.03,()=>{rr(-230,-120,460,240,24);fillStroke(C.white,9);rr(-230,-120,460,80,[24,24,0,0]);fillStroke(C.red,9);
      txt('SØNDAG',0,-80,{size:46,stroke:0,shadow:false});txt('10. AUG 2008',0,30,{size:76,color:C.ink,stroke:0,shadow:false});});}
  }},
 {cap:"Målet: *Dansk* *Værdihåndtering*. Stedet, hvor bankernes kontanter bliver talt og opbevaret.", bg:['#13283a','#03080d'],
  cue:w=>({sign:w('Dansk'),xray:w('Stedet'),count:w('talt')}), fx:[['pop','sign'],['whoosh_s','xray'],['tickrun','count',1.2]],
  draw(t,d,q){
    chip('🎯 MÅLET',540,340,t,.1,{size:52,bg:C.red,color:C.white});
    rr(90,560,900,620,14);fillStroke('#7d8391',10);
    ctx.fillStyle='#5E6370';ctx.fillRect(90,560,900,40);
    for(let i=0;i<8;i++){rr(130+i*108,640,60,30,4);fillStroke('#20242e',4);}
    rr(430,1040,220,140,6);fillStroke('#3a3f4c',8);
    if(t>=q.sign){withT(540,480,pop(t,q.sign),0,()=>{rr(-380,-50,760,100,14);fillStroke(C.ink,6);txt('DANSK VÆRDIHÅNDTERING',0,4,{size:56,color:C.white,stroke:0,maxW:700});});}
    if(t>=q.xray){const k=eo(P(t,q.xray,q.xray+.5));ctx.save();rr(130,700,820,320,12);ctx.clip();
      ctx.fillStyle=`rgba(20,40,70,${k*.92})`;ctx.fillRect(130,700,820,320);
      ctx.globalAlpha=k;for(let i=0;i<5;i++)drawStack(220+i*150,960,0.8);for(let i=0;i<5;i++)drawStack(220+i*150,840,0.8);
      ctx.restore();ctx.globalAlpha=1;rr(130,700,820,320,12);fillStroke(null,7,C.teal);
      chip('RØNTGEN-VIEW',780,700,t,q.xray+.2,{size:28,bg:C.teal});}
    if(t>=q.count)chip('💵 BANKERNES KONTANTER',540,1250,t,q.count,{size:42,bg:C.yellow});
  }},
 {cap:"Men først skulle politiet holdes væk. Røverne stillede stjålne *skraldebiler* ved politistationen... og satte *ild* til dem.", bg:['#141a2e','#04060c'],
  cue:w=>({trucks:w('skraldebiler'),station:w('politistationen'),fire:w('ild')}), fx:[['roll','trucks'],['impact','fire'],['crack','fire']],
  draw(t,d,q){
    // police station
    rr(140,420,800,420,12);fillStroke('#c9ced8',10);rr(140,420,800,80,[12,12,0,0]);fillStroke(C.blue,10);
    txt('POLITI',540,462,{size:60,stroke:0,shadow:false});
    for(let i=0;i<4;i++){rr(190+i*190,560,110,90,6);fillStroke('#9fd3ff',6);}
    rr(400,700,280,140,6);fillStroke('#30343f',8);drawCar(540,830,.7,'#ffffff',t,{police:true});
    ctx.fillStyle='#2b2b33';ctx.fillRect(0,840,W,420);ctx.strokeStyle=C.yellow;ctx.lineWidth=8;ctx.setLineDash([40,30]);ctx.beginPath();ctx.moveTo(0,1050);ctx.lineTo(W,1050);ctx.stroke();ctx.setLineDash([]);
    const k1=eo(P(t,q.trucks-.3,q.trucks+.9)),k2=eo(P(t,q.trucks,q.trucks+1.2));
    drawTruck(lerp(-400,340,k1),1080,.85);drawTruck(lerp(1500,790,k2),1080,.85,{col:'#2f7a43'});
    if(t>=q.fire){const fk=eob(P(t,q.fire,q.fire+.5));drawSmoke(320,860,t);drawSmoke(780,860,t+.4);drawFire(300,1060,1.1,t,fk);drawFire(780,1060,1.1,t+.5,fk);}
    chip('🚫 POLITIET SPÆRRET INDE',540,1260,t,q.fire+.3,{size:40,bg:C.red,color:C.white});
  }},
 {cap:"På vejene rundt om spredte de *partisansøm*, så ingen biler kunne følge efter.", bg:['#1d2a1d','#050a05'],
  cue:w=>({spikes:w('partisansøm'),chase:w('biler')}), fx:[['tickrun','spikes',1.0],['crack','chase']],
  draw(t,d,q){
    rr(60,320,960,920,36);fillStroke('#4a6b45',10);
    ctx.save();rr(60,320,960,920,36);ctx.clip();
    ctx.strokeStyle='#3b3b44';ctx.lineWidth=90;ctx.lineCap='butt';
    ctx.beginPath();ctx.moveTo(60,600);ctx.lineTo(1020,700);ctx.moveTo(400,320);ctx.lineTo(560,1240);ctx.moveTo(60,1050);ctx.lineTo(1020,980);ctx.stroke();
    ctx.restore();rr(60,320,960,920,36);fillStroke(null,10);
    chip('🏦',560,820,t,0,{size:60,bg:C.white});
    const spots=[[200,612],[330,625],[700,668],[860,684],[440,420],[470,560],[530,980],[545,1120],[250,1040],[820,990]];
    spots.forEach((p,i)=>{const at=q.spikes+i*.08;if(t<at)return;for(let j=0;j<3;j++)drawCaltrop(p[0]+(j-1)*26,p[1]+hash(i*3+j)*20-10,pop(t,at)*.8,hash(i+j)*3);});
    // chasing police car stops
    if(t>=q.chase-.4){const k=eo(P(t,q.chase-.4,q.chase+.3));const x=lerp(1100,900,k);drawCar(x,700,.55,'#fff',t,{police:true});
      if(t>q.chase+.3){withT(x-40,600,pop(t,q.chase+.3),-0.1,()=>txt('PSSST!',0,0,{size:64,color:C.yellow}));}}
    if(t>=q.spikes)chip('⚠️ PARTISANSØM',540,1290,t,q.spikes+.1,{size:44,bg:C.yellow});
  }},
 {cap:"Så kom *gummigeden*. Den bragede gennem muren, og bevæbnede mænd i *skudsikre* *veste* stormede ind.", bg:['#2a0e0e','#0a0303'],
  cue:w=>({loader:w('gummigeden'),crash:w('bragede'),men:w('bevæbnede'),vest:w('skudsikre')}),
  fx:[['roll','loader'],['impact','crash'],['crack','crash'],['steps','men',1.6]],
  draw(t,d,q){
    const hit=q.crash+.15;const broke=t>hit;
    // wall side view with hole
    rr(620,300,420,940,0);fillStroke('#8a8c96',10);
    ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=4;for(let y=340;y<1240;y+=50){ctx.beginPath();ctx.moveTo(620,y);ctx.lineTo(1040,y);ctx.stroke();}
    if(broke){const k=eob(P(t,hit,hit+.3));ctx.beginPath();ctx.ellipse(640,900,120*k,200*k,0,0,Math.PI*2);fillStroke('#120a06',8);
      for(let i=0;i<12;i++){const p=P(t,hit,hit+1.2);ctx.globalAlpha=1-p;rr(640+Math.cos(i)*300*p,900+Math.sin(i*1.7)*200*p+400*p*p,30,22,4);fillStroke('#9a9ca6',4);ctx.globalAlpha=1;}
      drawSmoke(660,1000,t,6);}
    const lx=lerp(-400,330,eo(P(t,q.loader-.2,hit)))-(broke?eo(P(t,hit+.5,q.men))*520:0);
    drawLoader(lx,1180,1.05,t,{bucket:broke?.4:0});
    if(t>=q.men){for(let i=0;i<4;i++){const at=q.men+i*.25;if(t<at)continue;const p=P(t,at,at+1.3);drawRobber(lerp(-120,620,p),1010+(i%2)*40,.9,t+i,{run:1});}}
    if(t>=q.vest)chip('🦺 SKUDSIKRE VESTE',330,420,t,q.vest,{size:42,bg:C.white});
  }},
 {cap:"Omkring *tyve* mand var med. Alt var planlagt i flere måneder – næsten som i en *film*.", bg:['#1c1630','#06040c'],
  cue:w=>({count:w('tyve'),plan:w('planlagt'),film:w('film')}), fx:[['tickrun','count',1.4],['pop','plan'],['impact','film']],
  draw(t,d,q){
    // 20 robbers grid
    const grid=t<q.plan+.2;
    if(grid){for(let i=0;i<20;i++){const at=q.count-.2+i*.06;if(t<at)continue;drawRobber(170+(i%5)*185,520+Math.floor(i/5)*190,.55*pop(t,at),t+i);}
      const n=Math.min(20,Math.max(0,Math.floor((t-q.count+.2)/.06)+1));withT(540,1270,pop(t,q.count),0,()=>{rr(-170,-70,340,140,30);fillStroke(C.ink,8);txt('≈ '+n,0,6,{size:90,color:C.yellow,stroke:0});});}
    else{
      // plan board
      withT(540,780,eo(P(t,q.plan,q.plan+.4)),-0.02,()=>{rr(-430,-430,860,800,20);fillStroke('#b58a5a',10);rr(-400,-400,800,740,10);fillStroke('#d9b48a',6);
        const notes=[[-260,-260,'KORT'],[120,-280,'BILER'],[-220,40,'TIDSPLAN'],[200,20,'VAGTER'],[-20,240,'FLUGT']];
        notes.forEach((n,i)=>{if(t<q.plan+.2+i*.15)return;withT(n[0],n[1],1,hash(i)*.3-.15,()=>{rr(-110,-70,220,140,6);fillStroke(['#fff59d','#ffccbc','#c8e6c9','#bbdefb','#ffe0b2'][i],5);txt(n[2],0,4,{size:34,font:'Mont',weight:'900',color:C.ink,stroke:0,shadow:false});circle(0,-62,10,C.red,4);});});
        ctx.strokeStyle=C.red;ctx.lineWidth=5;ctx.beginPath();notes.forEach((n,i)=>{i?ctx.lineTo(n[0],n[1]-62):ctx.moveTo(n[0],n[1]-62);});ctx.stroke();});
      chip('📅 FLERE MÅNEDERS PLANLÆGNING',540,1270,t,q.plan+.3,{size:38,bg:C.white});
      if(t>=q.film){withT(820,420,pop(t,q.film),0.15,()=>txt('🎬',0,0,{size:170,stroke:0}));}
    }
  }},
 {cap:"Kort efter var de væk i flugtbiler... med omkring *60* *millioner* *kroner*.", bg:['#0e1e2a','#02060a'],
  cue:w=>({cars:w('flugtbiler'),money:w('60')}), fx:[['zoom','cars'],['cash','money']],
  draw(t,d,q){
    ctx.fillStyle='#2b2b33';ctx.fillRect(0,820,W,360);ctx.strokeStyle=C.yellow;ctx.lineWidth=8;ctx.setLineDash([60,40]);ctx.lineDashOffset=t*900;ctx.beginPath();ctx.moveTo(0,1000);ctx.lineTo(W,1000);ctx.stroke();ctx.setLineDash([]);
    for(let i=0;i<14;i++){const y=840+hash(i)*320;const x=((hash(i+4)*1400-t*1600)%1400+1400)%1400-200;ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+180,y);ctx.stroke();}
    const cols=['#22222c','#3a3a48','#1c2a3a'];
    cols.forEach((c,i)=>{const at=q.cars-.3+i*.2;if(t<at)return;const k=P(t,at,d);drawCar(lerp(-200,1400,eio(k))-i*0,920+i*90,.95,c,t);});
    if(t>=q.cars)for(let i=0;i<5;i++)drawBag(200+i*170,660+Math.sin(t*3+i)*14,.7*pop(t,q.cars+.2+i*.1));
    if(t>=q.money)moneyCounter(540,400,t,q.money,q.money+1.1);
  }},
 {cap:"Men politiet gav ikke op. De fulgte *sporene*, og én efter én blev røverne *anholdt*.", bg:['#0f1f3a','#03070f'],
  cue:w=>({clues:w('sporene'),arrest:w('anholdt')}), fx:[['beep',0.2],['tickrun','clues',1.0],['impact','arrest']],
  draw(t,d,q){
    if(t<q.arrest-.15){
      rr(80,340,920,820,30);fillStroke('#e9e2cf',10);
      const pts=[[220,480],[460,600],[350,840],[700,520],[820,800],[600,1000],[260,1060]];
      ctx.strokeStyle=C.red;ctx.lineWidth=6;ctx.beginPath();const n=Math.floor(clamp((t-q.clues+.3)/.18,0,pts.length));pts.slice(0,n).forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
      pts.slice(0,Math.max(n,1)).forEach((p,i)=>{circle(p[0],p[1],18,C.red,5);});
      const mx=lerp(200,760,(Math.sin(t*1.2)+1)/2),my=lerp(500,950,(Math.cos(t*.9)+1)/2);
      withT(mx,my,1,0,()=>{circle(0,0,90,'rgba(160,220,255,.25)',12);ctx.beginPath();ctx.moveTo(64,64);ctx.lineTo(150,150);ctx.lineWidth=28;ctx.strokeStyle=C.ink;ctx.stroke();});
      chip('🔎 POLITIET FØLGER SPORENE',540,1240,t,.4,{size:40,bg:C.white});
    } else {
      for(let i=0;i<6;i++){const at=q.arrest+i*.18;const x=200+(i%3)*340,y=560+Math.floor(i/3)*420;
        rr(x-140,y-170,280,330,16);fillStroke('#c7ccd6',8);drawRobber(x,y+40,.8,t);
        if(t>=at)stamp('ANHOLDT',x,y+60,t,at,{size:54,rot:-0.2});}
    }
  }},
 {cap:"Over et *dusin* mænd blev dømt. Hovedmanden fik *ti* *års* fængsel.", bg:['#2a2410','#0a0803'],
  cue:w=>({dozen:w('dusin'),judged:w('dømt'),ten:w('ti')}), fx:[['pop','dozen'],['clank','judged'],['impact','judged'],['impact','ten']],
  draw(t,d,q){
    // gavel
    const swing=t<q.judged?-0.6+Math.sin(t*3)*.1:-0.6+eob(P(t,q.judged-.1,q.judged+.1))*.6;
    withT(700,760,1,swing,()=>{rr(-30,0,60,320,10);fillStroke('#8a5a2e',8);rr(-130,-70,260,120,24);fillStroke('#6b4423',9);});
    rr(380,900,320,70,14);fillStroke('#6b4423',9);
    if(t>=q.dozen)chip('12+ DØMT',300,420,t,q.dozen,{size:64,bg:C.white});
    stamp('DØMT',540,560,t,q.judged,{size:150,rot:-0.08});
    if(t>=q.ten){withT(540,1140,pop(t,q.ten),0.03,()=>{rr(-300,-100,600,200,30);fillStroke(C.ink,9);txt('10 ÅRS FÆNGSEL',0,8,{size:82,color:C.yellow,stroke:0});});}
  }},
 {cap:"Men da dommene faldt, manglede det meste af *pengene* *stadig*. Så hvor blev de af?", bg:['#18122a','#050309'],
  cue:w=>({money:w('pengene'),ask:w('Så')}), fx:[['whoosh_s','money'],['impact','ask']],
  draw(t,d,q){
    // empty vault crate
    withT(540,720,1,-0.35,()=>{rr(-300,-40,600,40,10);fillStroke('#7d8391',9);});rr(240,720,600,400,20);fillStroke('#5E6370',10);rr(280,760,520,320,12);fillStroke('#14151c',8);txt('0 KR.',540,940,{size:90,color:'#55596a',stroke:0,shadow:false});txt('PENGEBOKS',540,1080,{size:40,font:'Mont',weight:'900',color:C.white,stroke:0,shadow:false});
    for(let i=0;i<14;i++){const at=q.money+i*.06;if(t<at)continue;const p=P(t,at,at+2.2);ctx.globalAlpha=1-p*.8;drawBill(540+Math.sin(i*2.4)*80+Math.sin(i*1.3)*380*p,900-p*600-hash(i)*80,.9,t*3+i);ctx.globalAlpha=1;}
    if(t>=q.money)chip('STØRSTEDELEN: VÆK 💨',540,1230,t,q.money+.2,{size:42,bg:C.yellow});
    if(t>=q.ask){withT(540,520,pop(t,q.ask,.5)*(1+.05*Math.sin(t*6)),0,()=>txt('?',0,0,{size:340,color:C.red}));}
  }},
 {cap:"Skriv dit bud i *kommentarerne* – og følg for flere vilde historier!", bg:['#3a0f2a','#0c030a'],
  cue:w=>({cmt:w('kommentarerne'),follow:w('følg')}), fx:[['pop','cmt'],['tap','follow']],
  draw(t,d,q){
    withT(540,560,pop(t,.1),0,()=>{rr(-380,-150,760,300,60);fillStroke(C.white,10);ctx.beginPath();ctx.moveTo(-200,140);ctx.lineTo(-260,240);ctx.lineTo(-120,148);fillStroke(C.white,0);
      txt('💬 DIT BUD?',0,-50,{size:76,color:C.ink,stroke:0,shadow:false});
      for(let i=0;i<3;i++)circle(-60+i*60,60,18*(0.6+0.4*Math.abs(Math.sin(t*5+i))),'#999',0);});
    if(t>=q.follow){const tap=t>q.follow+.5;withT(540,960,pop(t,q.follow)*(tap?1:1+0.04*Math.sin(t*6)),0,()=>{rr(-300,-90,600,180,90);fillStroke(tap?'#2a2a35':C.red,10);txt(tap?'✓ FØLGER':'+ FØLG',0,8,{size:96,stroke:0});});}
  }},
];
