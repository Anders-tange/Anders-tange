// SKABELON – kopiér mappen til stories/<ny-slug>/ og skriv scenerne.
// Hver scene:
//   cap  : den talte replik. *ord* = fremhævet. Skal matche speaken ord for ord.
//   bg   : baggrundsgradient [inderst, yderst]
//   cue  : navngivne tidspunkter ud fra talte ord, fx w('fanget') = når "fanget" siges
//   fx   : lydeffekter [type, cue-navn eller sekunder, (varighed)]
//          typer: impact pop blip whoosh tickrun beep lock splash roll cash build dig air
//                 moto steps crack zoom siren clank plane tap
//   draw(t,d,q): tegner scenen. t = sekunder inde i scenen, d = scenens længde, q = cue-tider.
// Hjælpere fra engine/engine.js: txt, chip, stamp, pop, P, eo, eob, withT, rr, circle, fillStroke,
//   drawGuy, drawGuard, drawCamera, drawMoto, drawPrisonWall, drawTower, drawHouse, drawBill,
//   drawPadlock, drawShowerHead, drawHandcuffs. Farver: C.yellow, C.red, C.white, C.ink, ...
// Layout (1080×1920): grafik i y 300–1230, undertekster ved y≈1395. Hold dig fra de nederste ~450 px
// og højre kant (TikTok/Reels-knapper).
window.SCENES = [
 {cap:"Det her er en *hook*, der får folk til at stoppe op.", bg:['#2a0f3a','#07040f'],
  cue:w=>({hook:w('hook')}), fx:[['impact','hook']],
  draw(t,d,q){
    txt('VILDE',540,420,{size:150});
    if(t>=q.hook){withT(540,580,pop(t,q.hook),-0.03,()=>txt('HISTORIER',0,0,{size:150,color:C.yellow}));}
    drawGuy(540,900,1.2,{look:Math.sin(t*2)*.8});
  }},
 {cap:"Her forklarer du *hvad* der skete – med tal, datoer og en tegning.", bg:['#0f2a3a','#030a10'],
  cue:w=>({what:w('hvad'),num:w('tal')}), fx:[['pop','what'],['tickrun','num',0.8]],
  draw(t,d,q){
    chip('1. AKT',540,340,t,.1,{size:52,bg:C.white});
    stamp('2026',540,620,t,q.what,{size:180});
    chip('📍 STED',540,900,t,q.num,{size:44,bg:C.yellow});
  }},
 {cap:"Følg for flere vilde historier!", bg:['#3a0f2a','#0c030a'],
  cue:w=>({}), fx:[['pop',0.4]],
  draw(t,d,q){
    txt('FLERE?',540,560,{size:170,color:C.yellow});
    withT(540,830,pop(t,.4),0,()=>{rr(-300,-90,600,180,90);fillStroke(C.red,10);txt('+ FØLG',0,8,{size:96,stroke:0});});
  }},
];
