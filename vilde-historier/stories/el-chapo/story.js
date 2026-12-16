// Story: Sådan slap El Chapo ud (2015)
// Each scene: cap = spoken line (*word* = emphasis; must match the voiceover word-for-word),
// bg = background gradient, cue = named times from spoken words, fx = sound effects,
// draw(t, d, q) = draws the scene at local time t (scene length d, cue times q).
window.SCENES = [
 {cap:"Han slap ud af Mexicos *mest* *sikre* fængsel… gennem sit eget *brusebad*.", bg:['#2a0f3a','#07040f'],
  cue:w=>({title:w('mest'),shower:w('brusebad')}), fx:[['impact','title'],['impact','shower'],['splash','shower']],
  draw(t,d,q){
    const z=1+t*0.03;
    const dim=P(t,q.shower-.1,q.shower+.2);
    withT(540,980,z,0,()=>{ctx.translate(-540,-980);
      drawTower(220,820,1,t);drawTower(860,820,1,t+1.7);
      drawPrisonWall(60,820,960,330);
      rr(420,930,240,220,8);fillStroke('#2a2e3a',9);
      for(let i=0;i<6;i++){rr(440+i*36,930,14,220,4);fillStroke('#9aa1ad',4);}
    });
    if(dim>0){ctx.fillStyle=`rgba(5,5,15,${dim*.72})`;ctx.fillRect(0,0,W,H);}
    txt('MEXICOS',540,370,{size:150,color:C.white,maxW:900});
    if(t>=q.title){const k=pop(t,q.title);withT(540,540,k,-0.03,()=>{txt('MEST SIKRE',0,0,{size:150,color:C.yellow});});}
    if(t>=q.title+.15){const k=pop(t,q.title+.15);withT(540,640,k,0.02,()=>{chip('FÆNGSEL 🔒',0,0,1,0,{size:62,bg:C.white});});}
    if(t>=q.shower){const k=pop(t,q.shower,.5);withT(540,1090,k,0,()=>{drawShowerHead(0,0,1.1,t,1);});
      const k2=pop(t,q.shower+.35);withT(850,880,k2,0.2,()=>txt('?!',0,0,{size:200,color:C.red}));}
  }},
 {cap:"Mød Joaquín Guzmán. Bedre kendt som *El* *Chapo*. Lederen af Sinaloa-kartellet.", bg:['#3a2410','#0c0703'],
  cue:w=>({name:w('Joaquín'),chapo:w('El'),cartel:w('Lederen')}), fx:[['pop','name'],['impact','chapo'],['pop','cartel']],
  draw(t,d,q){
    const k=eo(P(t,0,.55));
    withT(540,820+(1-k)*900,1,-0.03,()=>{
      rr(-410+10,-470+14,820,960,30);ctx.fillStyle='rgba(0,0,0,.4)';ctx.fill();
      rr(-410,-470,820,960,30);fillStroke(C.paper,10);
      rr(-120,-500,240,60,12);fillStroke('#c9b48a',8);
      txt('SAGSMAPPE',-300,-392,{size:44,font:'Mont',weight:'900',color:'#7a5a2e',stroke:0,shadow:false,align:'left'});
      txt('TOPHEMMELIG',300,-392,{size:30,font:'Mont',weight:'900',color:C.red,stroke:0,shadow:false,align:'right'});
      // mugshot frame
      rr(-300,-340,600,500,18);fillStroke('#c7ccd6',9);
      ctx.save();rr(-300,-340,600,500,18);ctx.clip();
      ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=4;for(let yy=-320;yy<160;yy+=40){ctx.beginPath();ctx.moveTo(-300,yy);ctx.lineTo(300,yy);ctx.stroke();}
      drawGuy(0,-80,1.18,{look:Math.sin(t*1.5)*.6,blink:(t%2.6)>2.45,mouth:t>q.chapo?'smirk':'flat'});
      ctx.restore();
      rr(-300,-340,600,500,18);fillStroke(null,9);
      txt('JOAQUÍN GUZMÁN',0,230,{size:84,color:C.ink,stroke:0,shadow:false,maxW:700});
      if(t>=q.cartel)chip('LEDER AF SINALOA-KARTELLET',0,350,t,q.cartel,{size:40,bg:C.ink,color:C.yellow});
    });
    stamp('“EL CHAPO”',560,820,t,q.chapo,{size:150,rot:-0.12});
  }},
 {cap:"Og han havde gjort det før. I *2001* flygtede han gemt i en *vasketøjsvogn* – hjulpet af bestukne vagter.", bg:['#0f2a3a','#030a10'],
  cue:w=>({year:w('2001'),cart:w('gemt'),guard:w('bestukne')}), fx:[['impact','year'],['roll','cart'],['cash','guard']],
  draw(t,d,q){
    chip('FLUGT NR. 1',540,330,t,.15,{size:52,bg:C.white});
    if(t>=q.year){const k=pop(t,q.year);withT(540,500,k,-0.04,()=>txt('2001',0,0,{size:230,color:C.yellow}));}
    drawPrisonWall(-20,700,1120,420);
    rr(760,820,240,300,6);fillStroke('#1a1d26',9);
    chip('PUENTE GRANDE-FÆNGSLET',540,660,t,q.year+.4,{size:36,bg:C.ink,color:C.white});
    // guard + money
    if(t>=q.guard){const k=pop(t,q.guard,.4);withT(880,960,k*0.85,0,()=>drawGuard(0,0,1,{}));
      for(let i=0;i<6;i++){const p=P(t,q.guard+i*.12,q.guard+i*.12+1.2);if(p<=0)continue;
        drawBill(880+Math.sin(i*2.1+t*3)*170*(1-p*.5),760-p*260+Math.cos(i)*40,0.9,Math.sin(t*4+i)*.5);}
      chip('BESTUKKET 💸',880,1220,t,q.guard+.2,{size:40,bg:'#5FBF6A'});
    }
    // laundry cart
    const cx=lerp(-320,1350,eio(P(t,q.cart-.3,d-.1)));
    const bob=Math.sin(t*22)*4;
    withT(cx,1040+bob,1,0,()=>{
      for(const wx of[-110,110]){circle(wx,110,30,'#222',8);}
      ctx.beginPath();ctx.moveTo(-170,-40);ctx.lineTo(170,-40);ctx.lineTo(140,90);ctx.lineTo(-140,90);ctx.closePath();fillStroke('#9aa3b2',9);
      ctx.save();ctx.beginPath();ctx.moveTo(-170,-40);ctx.lineTo(170,-40);ctx.lineTo(140,90);ctx.lineTo(-140,90);ctx.closePath();ctx.clip();
      ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=5;for(let i=-160;i<170;i+=34){ctx.beginPath();ctx.moveTo(i,-40);ctx.lineTo(i*.85,90);ctx.stroke();}ctx.restore();
      const cl=['#f4f4f4','#7fb3ff','#ffffff','#ffd1dc','#dfe7ef','#9fe0c9'];
      for(let i=0;i<7;i++){circle(-130+i*44,-46-Math.sin(i*1.7)*16,46,cl[i%cl.length],7);}
      // peeking eyes
      const peek=P(t,q.cart+.3,q.cart+.6);
      if(peek>0){circle(-14,-86,15*peek,'#fff',5);circle(22,-86,15*peek,'#fff',5);const lk=Math.sin(t*3)*6;circle(-14+lk,-86,6*peek,C.ink,0);circle(22+lk,-86,6*peek,C.ink,0);}
    });
  }},
 {cap:"I *2014* bliver han fanget igen og sendt til *Altiplano*. Kameraer døgnet rundt. Ingen slipper ud herfra…", bg:['#2a2a33','#08080c'],
  cue:w=>({year:w('2014'),alti:w('Altiplano'),cams:w('Kameraer'),day:w('døgnet'),lock:w('Ingen')}),
  fx:[['impact','year'],['impact','alti'],['beep','cams'],['pop','day'],['lock','lock']],
  draw(t,d,q){
    stamp('FANGET · 2014',540,360,t,q.year,{size:110,rot:-0.05});
    // fortress
    const by=1150;
    rr(110,by-430,860,430,10);fillStroke('#7d8391',10);
    rr(70,by-540,170,540,10);fillStroke('#6b7180',10);rr(840,by-540,170,540,10);fillStroke('#6b7180',10);
    for(let r=0;r<3;r++)for(let c=0;c<9;c++){rr(270+c*62,by-380+r*96,30,52,4);fillStroke('#1d2029',5);for(let b=0;b<2;b++){ctx.fillStyle='#9aa1ad';ctx.fillRect(276+c*62+b*12,by-380+r*96,4,52);}}
    rr(440,by-120,200,120,6);fillStroke('#1d2029',8);
    if(t>=q.alti){const k=pop(t,q.alti);withT(540,by-470,k,0,()=>{rr(-230,-44,460,88,12);fillStroke(C.ink,6);txt('ALTIPLANO',0,4,{size:70,color:C.yellow,stroke:0});});}
    // cameras + scan beams
    const cams=[[160,by-560,0.6],[920,by-560,2.5],[110,by-260,0.3],[970,by-260,2.8]];
    cams.forEach((c,i)=>{const at=q.cams+i*.14;if(t<at)return;const k=pop(t,at);
      const ang=c[2]+Math.sin(t*1.3+i)*.35;
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35*k;ctx.fillStyle='rgba(255,40,70,1)';
      ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.lineTo(c[0]+Math.cos(ang-.18)*700,c[1]+Math.sin(ang-.18)*700);ctx.lineTo(c[0]+Math.cos(ang+.18)*700,c[1]+Math.sin(ang+.18)*700);ctx.closePath();ctx.fill();ctx.restore();
      drawCamera(c[0],c[1],k*0.9,ang,t);});
    chip('📹 24/7 OVERVÅGNING',540,by+70,t,q.day,{size:42,bg:C.red,color:C.white});
    if(t>=q.lock){const k=pop(t,q.lock,.45);withT(540,930,k*1.05,0,()=>drawPadlock(0,0,1,P(t,q.lock+.2,q.lock+.45)));}
  }},
 {cap:"…troede de. *Halvanden* *kilometer* væk køber hans folk en grund, bygger et hus – og begynder at *grave*.", bg:['#1f3a1f','#050c05'],
  cue:w=>({dist:w('Halvanden'),plot:w('grund'),build:w('bygger'),dig:w('grave')}),
  fx:[['tickrun','dist',1.0],['pop','plot'],['build','build'],['dig','dig']],
  draw(t,d,q){
    // map panel
    rr(50,300,980,940,40);fillStroke('#3f7a45',10);
    ctx.save();rr(50,300,980,940,40);ctx.clip();
    const rg=rng(7);for(let i=0;i<22;i++){const x=60+rg()*960,y=310+rg()*920,w=100+rg()*180,h=80+rg()*140;ctx.fillStyle=['#4b8a4f','#5a9a52','#36693b','#6f9e55'][i%4];ctx.fillRect(x,y,w,h);}
    ctx.strokeStyle='#d8c9a3';ctx.lineWidth=26;ctx.beginPath();ctx.moveTo(50,820);ctx.bezierCurveTo(400,760,700,900,1030,840);ctx.stroke();
    ctx.restore();
    rr(50,300,980,940,40);fillStroke(null,10);
    // prison compound top-left
    rr(110,360,340,270,14);fillStroke('#9aa1ad',9);rr(150,400,260,190,8);fillStroke('#c5cad3',6);
    for(let i=0;i<4;i++){rr(170+i*60,430,40,130,4);fillStroke('#7d8391',4);}
    chip('🏛️ FÆNGSLET',280,670,t,0.1,{size:36,bg:C.white});
    // house plot bottom-right
    const hx=800,hy=1060;
    if(t>=q.plot){const k=pop(t,q.plot);withT(hx,hy-60,k,0,()=>{ctx.setLineDash([18,12]);rr(-150,-130,300,220,10);ctx.lineWidth=7;ctx.strokeStyle=C.yellow;ctx.stroke();ctx.setLineDash([]);});}
    drawHouse(hx,hy,0.8,P(t,q.build,q.build+1.1));
    if(t>=q.plot&&t<q.build+.4)chip('SOLGT ✅',hx,hy-250,t,q.plot+.1,{size:36,bg:C.yellow});
    // distance line
    const dk=eio(P(t,q.dist-.1,q.dist+1.0));
    const ax=hx-40,ay=hy-150,bx=300,by=640;
    if(dk>0){ctx.setLineDash([26,18]);ctx.lineDashOffset=-t*60;ctx.lineWidth=12;ctx.strokeStyle=C.white;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(lerp(ax,bx,dk),lerp(ay,by,dk));ctx.stroke();ctx.setLineDash([]);
      const mx=lerp(ax,bx,.5)+90,my=lerp(ay,by,.5);
      withT(mx,my,pop(t,q.dist-.1),0,()=>{rr(-150,-60,300,120,60);fillStroke(C.ink,6);txt((1.5*dk).toFixed(1).replace('.',',')+' KM',0,6,{size:72,color:C.yellow,stroke:0});});}
    // digging
    if(t>=q.dig){
      const k=pop(t,q.dig);
      for(let i=0;i<10;i++){const ph=((t-q.dig)*1.6+i/10)%1;const a=-Math.PI/2+(hash(i)-.5)*1.6;ctx.globalAlpha=1-ph;circle(hx+Math.cos(a)*ph*200,hy-40+Math.sin(a)*ph*200+ph*ph*160,14,C.dirt,4);ctx.globalAlpha=1;}
      withT(hx+170,hy-120+Math.sin(t*12)*14,k,Math.sin(t*12)*.25-.5,()=>txt('⛏️',0,0,{size:120,stroke:0}));
      chip('GRAVER… 🤫',hx-40,hy+110,t,q.dig+.15,{size:40,bg:C.orange});
    }
  }},
 {cap:"Tunnelen: *halvanden* *kilometer* lang og *ti* *meter* under jorden. Med lys, ventilation… og en *motorcykel* på skinner.", bg:['#3a2410','#0c0703'],
  cue:w=>({len:w('halvanden'),deep:w('ti'),light:w('lys'),vent:w('ventilation'),moto:w('motorcykel')}),
  fx:[['whoosh_s',0.05],['impact','len'],['impact','deep'],['tickrun','light',0.9],['air','vent'],['moto','moto',2.2]],
  draw(t,d,q){
    const gy=560, ty=930, th=140, x0=170, x1=900;
    // sky
    rr(40,300,1000,940,36);ctx.save();ctx.clip();
    let g=ctx.createLinearGradient(0,300,0,gy);g.addColorStop(0,'#10173a');g.addColorStop(1,'#2a3570');ctx.fillStyle=g;ctx.fillRect(0,300,W,gy-300);
    for(let i=0;i<30;i++){circle(60+hash(i)*960,320+hash(i+50)*200,2+hash(i+9)*2.5,'rgba(255,255,255,'+(0.4+0.6*Math.abs(Math.sin(t*2+i)))+')',0);}
    // ground strata
    g=ctx.createLinearGradient(0,gy,0,1240);g.addColorStop(0,'#7a5634');g.addColorStop(1,'#3b2614');ctx.fillStyle=g;ctx.fillRect(0,gy,W,700);
    ctx.fillStyle='#4f8a3f';ctx.fillRect(0,gy-10,W,22);
    for(let i=0;i<5;i++){ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=6;ctx.beginPath();for(let x=0;x<=W;x+=40)ctx.lineTo(x,gy+80+i*120+Math.sin(x*.01+i)*14);ctx.stroke();}
    for(let i=0;i<40;i++){circle(hash(i*3)*W,gy+40+hash(i*7)*640,4+hash(i)*7,'rgba(40,25,10,.5)',0);}
    // surface buildings
    drawPrisonWall(60,gy-160,280,160,{});chip('FÆNGSEL',200,gy-210,t,0,{size:30,bg:C.white});
    drawHouse(860,gy,0.62,1);chip('HUSET',860,gy-210,t,0,{size:30,bg:C.white});
    // shafts
    const rev=eio(P(t,0.05,1.1));
    ctx.fillStyle='#1a120a';ctx.fillRect(x0-30,gy,60,(ty-gy)*rev);ctx.fillRect(x1-30,gy,60,(ty-gy)*rev);
    // tunnel body (reveals from house side)
    const tl=lerp(x1+30,x0-30,rev);
    rr(tl,ty,x1+30-tl,th,24);fillStroke('#20160d',8,'#120c06');
    // rails
    ctx.strokeStyle='#8f8f8f';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(tl+10,ty+th-22);ctx.lineTo(x1+20,ty+th-22);ctx.stroke();
    ctx.strokeStyle='#5b4a3a';ctx.lineWidth=8;for(let x=tl+20;x<x1+20;x+=36){ctx.beginPath();ctx.moveTo(x,ty+th-30);ctx.lineTo(x,ty+th-12);ctx.stroke();}
    // vent pipe
    if(t>=q.vent){const k=P(t,q.vent,q.vent+.5);ctx.lineWidth=16;ctx.strokeStyle='#c4c9d2';ctx.beginPath();ctx.moveTo(x1,ty+18);ctx.lineTo(lerp(x1,x0,k),ty+18);ctx.stroke();
      ctx.setLineDash([16,30]);ctx.lineDashOffset=t*120;ctx.strokeStyle=C.teal;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x1,ty+18);ctx.lineTo(lerp(x1,x0,k),ty+18);ctx.stroke();ctx.setLineDash([]);}
    // lights
    const nb=9;for(let i=0;i<nb;i++){const bx=x0+40+i*(x1-x0-80)/(nb-1);const on=t>=q.light+i*.08;
      if(on){ctx.save();ctx.globalCompositeOperation='lighter';const gg=ctx.createRadialGradient(bx,ty+40,0,bx,ty+40,90);gg.addColorStop(0,'rgba(255,220,120,.7)');gg.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=gg;ctx.fillRect(bx-90,ty-50,180,180);ctx.restore();}
      circle(bx,ty+40,10,on?'#fff3b0':'#55483a',4);}
    // moto
    if(t>=q.moto){const mk=((t-q.moto)/2.2)%1;drawMoto(lerp(x0+40,x1-40,eio(mk)),ty+th-66,0.42,t);}
    // depth marker
    if(t>=q.deep){const k=pop(t,q.deep);const mx=560;ctx.strokeStyle=C.yellow;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(mx,gy+16);ctx.lineTo(mx,gy+16+(ty-gy-24)*clamp(k));ctx.stroke();
      ctx.beginPath();ctx.moveTo(mx-20,gy+36);ctx.lineTo(mx,gy+16);ctx.lineTo(mx+20,gy+36);ctx.stroke();
      ctx.beginPath();ctx.moveTo(mx-20,ty-28);ctx.lineTo(mx,ty-8);ctx.lineTo(mx+20,ty-28);ctx.stroke();
      chip('10 M DYBT',mx+170,(gy+ty)/2,t,q.deep,{size:46,bg:C.yellow});}
    ctx.restore();rr(40,300,1000,940,36);fillStroke(null,10);
    if(t>=q.len){chip('↔ 1,5 KM',540,ty+th+90,t,q.len,{size:56,bg:C.white});}
    if(t>=q.light)chip('💡 LYS',230,1180,t,q.light,{size:34,bg:C.yellow});
    if(t>=q.vent)chip('🌀 LUFT',850,1180,t,q.vent,{size:34,bg:C.teal});
  }},
 {cap:"Den 11. juli 2015, klokken *20.52*, går El Chapo ud til bruseren i sin celle. Det *eneste* sted, kameraet ikke kan se.", bg:['#0a2236','#02070d'],
  cue:w=>({clock:w('20.52'),walk:w('går'),shower:w('bruseren'),blind:w('eneste')}),
  fx:[['beep',0.1],['impact','clock'],['steps','walk',1.4],['impact','blind']],
  draw(t,d,q){
    // clock
    withT(540,350,pop(t,0.05),0,()=>{rr(-260,-70,520,140,24);fillStroke('#120608',8);
      txt('11.07.2015',-130,2,{size:44,font:'Mont',weight:'800',color:'#ff8a8a',stroke:0,shadow:false});
      const on=t<q.clock||Math.floor(t*2)%2===0;txt('20'+(on?':':' ')+'52',120,4,{size:96,color:C.red,stroke:0,shadow:false});});
    // cell
    const cx0=130,cy0=470,cw=820,ch=760;
    rr(cx0,cy0,cw,ch,10);fillStroke('#a7adb8',14);
    ctx.save();rr(cx0,cy0,cw,ch,10);ctx.clip();ctx.strokeStyle='rgba(0,0,0,.12)';ctx.lineWidth=3;for(let x=cx0;x<cx0+cw;x+=60){ctx.beginPath();ctx.moveTo(x,cy0);ctx.lineTo(x,cy0+ch);ctx.stroke();}for(let y=cy0;y<cy0+ch;y+=60){ctx.beginPath();ctx.moveTo(cx0,y);ctx.lineTo(cx0+cw,y);ctx.stroke();}ctx.restore();
    // bars (door) on top wall
    for(let i=0;i<9;i++){rr(380+i*34,cy0-12,14,26,4);fillStroke('#3b3f4a',4);}
    // bed
    rr(720,520,200,360,16);fillStroke('#6e7fa3',8);rr(740,535,160,80,14);fillStroke('#ffffff',6);
    // toilet + sink
    circle(560,1170,34,'#f4f6fa',7);rr(620,1160,80,50,10);fillStroke('#f4f6fa',6);
    // shower zone (bottom-left), behind half wall
    const sx=cx0+14,sy=920,sw=290,sh=ch-(sy-cy0)-14;
    // camera cone
    const camX=cx0+cw-30,camY=cy0+30;
    ctx.save();rr(cx0,cy0,cw,ch,10);ctx.clip();
    ctx.globalAlpha=.30+.08*Math.sin(t*4);ctx.fillStyle='#ff2a4a';ctx.beginPath();ctx.moveTo(camX,camY);ctx.lineTo(cx0-200,cy0+200);ctx.lineTo(cx0-100,cy0+ch+300);ctx.lineTo(camX-100,cy0+ch+300);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
    // shower area (camera can't see)
    rr(sx,sy,sw,sh,6);ctx.fillStyle='#6aa9d6';ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=3;for(let x=sx;x<sx+sw;x+=36){ctx.beginPath();ctx.moveTo(x,sy);ctx.lineTo(x,sy+sh);ctx.stroke();}for(let y=sy;y<sy+sh;y+=36){ctx.beginPath();ctx.moveTo(sx,y);ctx.lineTo(sx+sw,y);ctx.stroke();}
    if(t>=q.blind){const k=P(t,q.blind,q.blind+.3);ctx.save();ctx.beginPath();ctx.rect(sx,sy,sw,sh);ctx.clip();ctx.globalAlpha=.55*k;ctx.strokeStyle='#0b0b14';ctx.lineWidth=10;for(let i=-sh;i<sw;i+=30){ctx.beginPath();ctx.moveTo(sx+i,sy+sh);ctx.lineTo(sx+i+sh,sy);ctx.stroke();}ctx.restore();}
    ctx.restore();
    circle(sx+sw/2,sy+sh/2+20,16,'#3b5d7a',5);
    // half wall
    ctx.lineCap='round';ctx.lineWidth=26;ctx.strokeStyle='#5E6370';ctx.beginPath();ctx.moveTo(cx0,sy);ctx.lineTo(sx+sw-70,sy);ctx.stroke();
    ctx.beginPath();ctx.moveTo(sx+sw,sy);ctx.lineTo(sx+sw,sy+170);ctx.stroke();
    drawCamera(camX,camY,0.8,Math.PI*0.78,t);
    // guy top-down walking
    const wk=eio(P(t,q.walk,q.shower+.5));
    const path=[[810,930],[620,990],[480,1060],[sx+sw/2,sy+sh/2-10]];
    const seg=wk*(path.length-1),si=Math.min(path.length-2,Math.floor(seg)),sk=seg-si;
    const gx=lerp(path[si][0],path[si+1][0],sk),gy=lerp(path[si][1],path[si+1][1],sk);
    const step=wk>0&&wk<1?Math.sin(t*16)*6:0;
    ctx.beginPath();ctx.ellipse(gx,gy+70,70,18,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fill();drawGuy(gx,gy-40+step,0.42,{look:-1,blink:(t%2.2)>2.05});
    if(t>=q.blind){chip('BLIND VINKEL 🙈',sx+sw/2+60,sy-70,t,q.blind,{size:42,bg:C.yellow,rot:-0.04});}
    if(t>=q.walk)chip('📹',camX-40,camY+90,t,q.walk,{size:34,bg:C.red});
  }},
 {cap:"Under gulvet: et hul på *50* *gange* *50* *centimeter*. Han kravler ned, hopper på motorcyklen… og *forsvinder*.", bg:['#141414','#030303'],
  cue:w=>({hole:w('50'),climb:w('kravler'),moto:w('hopper'),gone:w('forsvinder')}),
  fx:[['crack','hole'],['whoosh','climb'],['moto','moto',99],['zoom','gone'],['impact','gone']],
  draw(t,d,q){
    if(t<q.climb-.05){
      // A: shower floor close-up with hole
      rr(60,320,960,900,30);ctx.fillStyle='#6aa9d6';ctx.fill();
      ctx.save();rr(60,320,960,900,30);ctx.clip();ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=5;for(let x=60;x<1020;x+=120){ctx.beginPath();ctx.moveTo(x,320);ctx.lineTo(x,1220);ctx.stroke();}for(let y=320;y<1220;y+=120){ctx.beginPath();ctx.moveTo(60,y);ctx.lineTo(1020,y);ctx.stroke();}ctx.restore();
      rr(60,320,960,900,30);fillStroke(null,10);
      const k=eob(P(t,q.hole-.2,q.hole+.3));const s=300*clamp(k,0,1.2);
      if(s>0){rr(540-s/2,770-s/2,s,s,6);fillStroke('#050505',10);
        const g=ctx.createRadialGradient(540,770,0,540,770,s*.6);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(40,30,20,.6)');ctx.fillStyle=g;rr(540-s/2,770-s/2,s,s,6);ctx.fill();
        // ladder top
        for(let i=0;i<4;i++){ctx.fillStyle='#8a6a40';ctx.fillRect(490,770-s/2+20+i*60*(s/300),100,10);}
      }
      if(t>=q.hole+.25){const a=P(t,q.hole+.25,q.hole+.6);ctx.strokeStyle=C.yellow;ctx.lineWidth=7;
        ctx.beginPath();ctx.moveTo(390,600);ctx.lineTo(390+300*a,600);ctx.stroke();ctx.beginPath();ctx.moveTo(740,620);ctx.lineTo(740,620+300*a);ctx.stroke();
        chip('50 CM',540,560,t,q.hole+.3,{size:44});chip('50 CM',850,770,t,q.hole+.4,{size:44,rot:Math.PI/2});}
    } else if(t<q.moto){
      // B: shaft descent
      const lt=t-q.climb;
      rr(60,320,960,900,30);ctx.fillStyle='#4a321e';ctx.fill();
      ctx.save();rr(60,320,960,900,30);ctx.clip();
      for(let i=0;i<30;i++){const y=((hash(i)*900-lt*700)%900+900)%900+320;circle(80+hash(i+3)*920,y,6+hash(i+8)*14,'rgba(20,12,5,.5)',0);}
      rr(390,300,300,960,0);fillStroke('#120c06',8);
      for(let i=0;i<12;i++){const y=((i*90-lt*700)%1080+1080)%1080+240;ctx.fillStyle='#a07a48';ctx.fillRect(420,y,240,14);}
      ctx.fillStyle='#a07a48';ctx.fillRect(420,300,18,960);ctx.fillRect(642,300,18,960);
      drawGuy(540,700+Math.sin(lt*10)*10,0.9,{look:0,mouth:'o'});
      ctx.restore();rr(60,320,960,900,30);fillStroke(null,10);
      chip('⬇️ 10 METER NED',540,1180,t,q.climb+.1,{size:44,bg:C.yellow});
    } else {
      // C: tunnel ride (scrolling)
      const lt=t-q.moto;
      const sp=900+lt*500;
      const goneK=eio(P(t,q.gone,q.gone+.5));
      rr(60,320,960,900,30);ctx.fillStyle='#2c1e12';ctx.fill();
      ctx.save();rr(60,320,960,900,30);ctx.clip();
      rr(-20,640,1120,420,60);fillStroke('#140d07',0);
      for(let i=0;i<8;i++){const x=((i*180-lt*sp)%1440+1440)%1440-180;circle(x,690,12,'#fff3b0',4);const g=ctx.createRadialGradient(x,690,0,x,690,140);g.addColorStop(0,'rgba(255,220,120,.45)');g.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=g;ctx.fillRect(x-140,560,280,280);}
      ctx.strokeStyle='#999';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,1012);ctx.lineTo(W,1012);ctx.stroke();
      ctx.strokeStyle='#5b4a3a';ctx.lineWidth=10;for(let i=0;i<16;i++){const x=((i*80-lt*sp)%1280+1280)%1280-100;ctx.beginPath();ctx.moveTo(x,1000);ctx.lineTo(x-14,1030);ctx.stroke();}
      for(let i=0;i<14;i++){const y=700+hash(i)*300;const x=((hash(i+4)*1400-lt*sp*1.6)%1400+1400)%1400-200;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+160,y);ctx.stroke();}
      drawMoto(lerp(520,1500,goneK),930+Math.sin(lt*30)*4,1.05,t);
      ctx.restore();rr(60,320,960,900,30);fillStroke(null,10);
      if(t>=q.gone){const k=P(t,q.gone,q.gone+.12);const j=(hash(Math.floor(t*30))-.5)*24;
        ctx.save();ctx.globalCompositeOperation='lighter';
        txt('FORSVUNDET',540+j,760,{size:150,color:'rgba(255,0,80,.8)',stroke:0,shadow:false});txt('FORSVUNDET',540-j,770,{size:150,color:'rgba(0,220,255,.8)',stroke:0,shadow:false});ctx.restore();
        withT(540,765,lerp(1.6,1,eo(k)),0,()=>txt('FORSVUNDET',0,0,{size:150,color:C.white}));}
    }
  }},
 {cap:"Da vagterne endelig opdager det, er han for længst *væk*.", bg:['#3a0a12','#0d0204'],
  cue:w=>({gone:w('væk')}), fx:[['siren',0.0,99],['impact','gone']],
  draw(t,d,q){
    // bars backdrop
    for(let i=0;i<9;i++){rr(80+i*115,330,26,860,10);fillStroke('#525866',7);}
    rr(60,330,960,40,10);fillStroke('#3d424e',7);rr(60,1150,960,40,10);fillStroke('#3d424e',7);
    // siren
    const a=t*7;
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(const off of[0,Math.PI]){const g=ctx.createRadialGradient(540,300,0,540,300,1100);g.addColorStop(0,off?'rgba(60,120,255,.55)':'rgba(255,40,60,.6)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(540,300);ctx.lineTo(540+Math.cos(a+off-.3)*1400,300+Math.sin(a+off-.3)*1400);ctx.lineTo(540+Math.cos(a+off+.3)*1400,300+Math.sin(a+off+.3)*1400);ctx.closePath();ctx.fill();}
    ctx.restore();
    rr(480,270,120,60,20);fillStroke('#ff3355',7);
    drawGuard(300,820,1.0,{shock:true,flip:Math.sin(t*5)>0?1:-1});
    drawGuard(780,840,1.0,{shock:true,flip:Math.sin(t*5+1.5)>0?-1:1});
    withT(300,560,pop(t,.2),0.15,()=>txt('?!',0,0,{size:120,color:C.yellow}));
    withT(800,580,pop(t,.45),-0.15,()=>txt('!!',0,0,{size:120,color:C.yellow}));
    chip('TOM CELLE',540,1090,t,.6,{size:48,bg:C.white});
    stamp('VÆK!',540,470,t,q.gone,{size:190,rot:-0.1});
    const fl=0.22*(0.5+0.5*Math.sin(t*14));ctx.fillStyle=`rgba(255,0,40,${fl})`;ctx.fillRect(0,0,W,H);
  }},
 {cap:"Men friheden varer kun et halvt år. I januar *2016* bliver han *fanget* igen – og senere udleveret til *USA*.", bg:['#0b2a2a','#020909'],
  cue:w=>({cal:w('2016'),cuff:w('fanget'),usa:w('udleveret')}),
  fx:[['pop','cal'],['clank','cuff'],['impact','cuff'],['plane','usa']],
  draw(t,d,q){
    chip('⏳ KUN ET HALVT ÅR',540,340,t,.2,{size:48,bg:C.white});
    if(t>=q.cal){const k=pop(t,q.cal);withT(540,560,k,-0.04,()=>{rr(-200,-140,400,280,24);fillStroke(C.white,9);rr(-200,-140,400,90,[24,24,0,0]);fillStroke(C.red,9);
      txt('JANUAR',0,-94,{size:52,color:C.white,stroke:0,shadow:false});txt('2016',0,40,{size:130,color:C.ink,stroke:0,shadow:false});
      circle(-120,-140,14,'#999',5);circle(120,-140,14,'#999',5);});}
    const mapK=P(t,q.usa-.2,q.usa+.3);
    if(t>=q.cuff&&mapK<1){const k=pop(t,q.cuff);ctx.save();ctx.globalAlpha*=1-mapK;withT(540,860,k,0,()=>drawHandcuffs(0,0,1,P(t,q.cuff,q.cuff+.25)));
      chip('📍 LOS MOCHIS, SINALOA',540,1030,t,q.cuff+.2,{size:38,bg:C.ink,color:C.white});ctx.restore();}
    if(t>=q.usa){
      const k=eio(P(t,q.usa,q.usa+1.4));
      const ax=220,ay=1150,bx=860,by=930;const cx=540,cy=820;
      chip('🇲🇽 MEXICO',ax,ay+20,t,q.usa,{size:38,bg:C.white});chip('🇺🇸 USA',bx,by-70,t,q.usa+.15,{size:44,bg:C.yellow});
      ctx.setLineDash([20,16]);ctx.lineWidth=8;ctx.strokeStyle=C.white;ctx.beginPath();
      for(let i=0;i<=40*k;i++){const u=i/40;const x=(1-u)*(1-u)*ax+2*(1-u)*u*cx+u*u*bx,y=(1-u)*(1-u)*ay+2*(1-u)*u*(cy+60)+u*u*by;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.setLineDash([]);
      const u=k,x=(1-u)*(1-u)*ax+2*(1-u)*u*cx+u*u*bx,y=(1-u)*(1-u)*ay+2*(1-u)*u*(cy+60)+u*u*by;
      txt('✈️',x,y-20,{size:90,stroke:0});
      chip('UDLEVERET 2017',540,1200,t,q.usa+1.0,{size:40,bg:C.red,color:C.white});
    }
  }},
 {cap:"I dag afsoner han *livstid* i USA's mest sikre fængsel. Ingen er nogensinde flygtet derfra.", bg:['#1d1d2e','#05050a'],
  cue:w=>({life:w('livstid'),adx:w('USA\'s'),zero:w('Ingen')}),
  fx:[['impact','life'],['pop','adx'],['impact','zero']],
  draw(t,d,q){
    // mountains
    ctx.fillStyle='#2b3350';ctx.beginPath();ctx.moveTo(40,1000);ctx.lineTo(260,690);ctx.lineTo(420,900);ctx.lineTo(620,640);ctx.lineTo(860,930);ctx.lineTo(1040,760);ctx.lineTo(1040,1000);ctx.closePath();ctx.fill();
    ctx.fillStyle='#e8eef8';for(const[mx,my]of[[260,690],[620,640],[1040,760]]){ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(mx-50,my+70);ctx.lineTo(mx+50,my+70);ctx.closePath();ctx.fill();}
    // supermax low building
    rr(90,900,900,260,10);fillStroke('#a6abb5',10);
    for(let i=0;i<12;i++){rr(130+i*72,960,16,60,3);fillStroke('#2a2e3a',4);}
    rr(470,1040,140,120,6);fillStroke('#2a2e3a',8);
    // fences
    ctx.strokeStyle='#d7dbe2';ctx.lineWidth=4;for(let x=40;x<1050;x+=30){ctx.beginPath();ctx.moveTo(x,1170);ctx.lineTo(x,1230);ctx.stroke();}
    ctx.beginPath();ctx.moveTo(40,1175);ctx.lineTo(1050,1175);ctx.stroke();
    for(let x=40;x<1050;x+=22){circle(x,1168,6,null,3,'#d7dbe2');}
    stamp('LIVSTID',540,420,t,q.life,{size:200,rot:-0.06});
    chip('📍 ADX FLORENCE · COLORADO',540,620,t,q.adx,{size:40,bg:C.white});
    if(t>=q.zero){const k=pop(t,q.zero);withT(540,820,k,0.03,()=>{rr(-300,-80,600,160,30);fillStroke(C.ink,8);txt('FLUGTER: 0',0,6,{size:100,color:C.yellow,stroke:0});});}
  }},
 {cap:"Følg for flere vilde historier! 👀", bg:['#3a0f2a','#0c030a'],
  cue:w=>({}), fx:[['pop',0.4],['tap',1.3]],
  draw(t,d,q){
    txt('VIL DU HAVE',540,430,{size:110,color:C.white});
    txt('FLERE?',540,560,{size:170,color:C.yellow});
    const tap=t>1.3&&t<1.55;
    withT(540,830,pop(t,.4)*(tap?0.92:1+0.04*Math.sin(t*6)),0,()=>{rr(-300,-90,600,180,90);fillStroke(tap||t>1.4?'#2a2a35':C.red,10);
      txt(t>1.4?'✓ FØLGER':'+ FØLG',0,8,{size:96,color:C.white,stroke:0});});
    const hk=P(t,.7,1.3);withT(lerp(760,600,eio(hk)),lerp(1150,900,eio(hk)),1,-0.3,()=>txt('👆',0,0,{size:150,stroke:0}));
    for(let i=0;i<8;i++){const p=P(t,1.4+i*.08,2.6+i*.08);if(p<=0||p>=1)continue;ctx.globalAlpha=1-p;txt('❤️',540+Math.sin(i*2.3)*260*p,830-p*520,{size:70+hash(i)*40,stroke:0});ctx.globalAlpha=1;}
  }},
];
