'use strict';
// El parque, los actores y los planos de reacción se dibujan en la misma
// cuadrícula de 512 x 336 del juego. Las escenas usan el reloj de su página.
const fraction=x=>Math.max(0,Math.min(1,x));
Object.assign(designs,{
 sentado:[...designs.dog.slice(0,9),
 '        kyyyyyk','  kk   kyyoowwk','  kyk kyyyoowwk','   kykoyykoywwk','    kooyykooywk',
 '   kyykkkkwwywwk','   kkkkkkkkkkkkk'],
 siesta:[
 '       kkkkk          kk','     kkyyyyykk    kk kyyk','   kkyyyyyyyykk kyykkoyk',
 '  kyyyoyyyyyyykkoyyyyyyk',' kyyyooyyyyyykkOOoywwyykk',' kyyooyyyyyyrkOOOywwwwwwkk',
 'kyyoyykkkkkrrkOOoywkkwkkwkk','koyykkoyyyykkooyywwwwwwwkkk',
 'koookoyyyywwkkkywwwwkwkwkk',' kkkkkkkkkkkkkkkkkkkkkkkk'],
 toma:[
 ' kk',' kyk',' kykk kkkk      kk','  kykkkyyykk kkkykk','  kyyyyyyyykkyyokyk',
 '  kooyyoyyrkOOoyyk','  koooyooyrkOOoyyykk','  kooookoyrkOoywwwykk',
 '  koyykkkoykkoywwkwykk','  kywk  kyyk kywwwwkkk','  kywk  kywk  kwwwwkk',
 '  kkkk  kkkk   kkkk'],
 cliente:[
 '       kkkkkkkkk','     kkhhhhhhhhhhkk','    khhhhhhhhhhhhkk','   khhkkkssssskkkhhk',
 '   khkpppppppppppkhk','   khkpppppppppppkhk','   khkppkkppppkkpphk',
 '   ksspwwwwppwwwwpsk','  kpsppwwkwppwwkwpspk','  kpsppwwkwppwwkwpspk',
 '  kssppppppsspppppssk','   kkppppppsspppppkk','    ksppkkkkkkkkppk',
 '    ksppphhhhhhppsk','     ksspppppppssk','      kkssssssskk',
 '     kggkkkkkkkgGkk','    kggGGGwkwGGGGggk','   kgGGGGGwwwGGGGGggk',
 '   kgGGGGGGGGGGGGGggk','   kgggGGGGGGGGGGgggk','   kppkggGGGGGGggkppk',
 '   ksskggggggggggkssk','    kkkkkkkkkkkkkkkk']
});
designs.picante=designs.cliente.map(row=>row.replace(/p/g,'R').replace(/s/g,'r'));

function parasol(x,y,r,color){
 rect(x-3,y,6,r+11,ink);rect(x-1,y,2,r+7,'#e9ad78');
 const h=round(r*.51);
 for(let i=0;i<h;i++){
  const k=round(r*Math.sqrt(1-((h-i)/h)**2));
  rect(x-k-2,y+i,2*k+4,1,ink);
  if(i>2){
   rect(x-k,y+i,2*k,1,color);
   rect(x-floor(k*.47),y+i,2*floor(k*.47),1,white)
  }
 }
 rect(x-r,y+h,2*r,3,ink);
 for(let i=-1;i<=1;i++)disc(x+i*(r-4),y+h+2,3,ink);
 rect(x-2,y-4,5,8,ink)
}
function reposera(x,y,s=1){
 group(x,y,s,()=>{
  line(-17,0,14,-19,ink,3);line(15,0,-13,-20,ink,3);
  line(-17,0,14,-19,white);line(15,0,-13,-20,white);
  line(-14,-10,-21,-33,ink,5);line(-13,-10,-20,-32,mint,3);
  box(-15,-13,34,6,mint,ink,1);
  for(let i=0;i<5;i++)rect(-13+i*6,-12,3,4,white)
 })
}
function parkExtras(level){
 // Una fila que crece con la tarde, el vendedor de maní y un mate en la vereda.
 const count=[1,3,5,8,10][level];
 for(let i=0;i<count;i++){
  const x=174+i*24,y=180+round(2*sin(t*3+i))+i%3*4;
  const skin=['#efa067','#ffcb91','#b16a48'][i%3];
  box(x-8,y-20,17,19,swatches[i%5],ink,2);
  box(x-8,y-33,17,16,skin,ink,2);
  rect(x-7,y-33,15,5,ink);rect(x+3,y-26,2,3,ink);
  rect(x-6,y-3,5,9,ink);rect(x+3,y-3,5,9,ink);
  if(level===4&&i%3===1)parasol(x,y-53,26,swatches[(i+1)%5])
 }
 const x=44+round(3*sin(t*.9));
 box(x-8,129,17,18,'#ffbd89',ink,2);rect(x-8,127,21,6,'#326692');
 rect(x+2,135,2,3,ink);box(x-11,143,23,17,mint,ink,1);
 line(x+10,149,x+19,138+round(3*sin(6*t)),'#ffbd89',4);
 for(const i of [-22,22]){disc(x+i,188,7,ink);disc(x+i,188,3,white)}
 rect(x-24,119,4,55,ink);rect(x+21,119,4,55,ink);
 for(let i=0;i<7;i++)box(x-31+i*9,114,11,12,i%2?gold:coral,ink,1);
 box(x-30,151,61,32,'#a04b3d',ink,2);box(x-28,155,57,19,'#713855',ink,1);
 print('MANÍ',x,159,1,gold);print('CALIENTE',x,167,1,white);
 for(let k=-2;k<=2;k++)for(let j=0;j<6;j++)rect(x+k*8-j,151-2*j,1+2*j,2,j===5?gold:white);
 // Reposera, termo y bombilla.
 reposera(466,195,1.35);
 rect(450,147,15,28,navy);box(448,133,18,17,'#ffc289',ink,2);
 rect(449,134,16,4,ink);rect(459,141,2,3,ink);
 line(455,158,475,157,'#ffb26f',4);box(470,151,11,12,'#88454c',ink,2);
 line(475,153,480,143,white,2);box(492,169,11,26,mint,ink,2);rect(494,167,7,5,ink)
}
function park(level){
 sky(level);
 for(let x=0;x<546;x+=76)tree(x,192,1.55,x%3===0);
 tiles(190,147,level>=3);parkExtras(level);lamp(22,197,2,level>=2);
 cord(0,11,512,28);
 if(level===4)rain(t,150)
}
function waitingDog(level,x,y,s){
 group(x,y,s,()=>{
  const wave=sin(t*5);
  rect(-14,0,28,2,'#21193288');
  if(level===0||level===4){
   if(level===4)parasol(4,-36,18,coral);
   sprite('sentado',0,1,1,true);
   line(4,-3,10,-6+round(2*wave),ink,3);
   line(5,-2,10,-5+round(2*wave),gold,1);
   if(level===4){
    star(-11,-14,white,1);star(11,-18+wave,white,1);
    rect(8,-16,6,4,ink);rect(9,-16,4,3,gold)
   }
  }else if(level===1){
   rect(-17,-21,2,22,ink);rect(15,-21,2,22,ink);
   box(-19,-24,38,6,'#b85442',ink,1);rect(-17,-23,34,2,'#ffba69');
   for(let i=0;i<6;i++)rect(-18+6*i,-18,6,2,i%2?white:coral);
   sprite('siesta',0,round(wave*.6),1,true);
   print('Z',-10,-13-round(wave),1,white,'center',1)
  }else if(level===2){
   sprite('toma',3,round(.6*wave),1,true);
   rect(-7,-2,2,wave>0?4:2,coral);
   box(-14,-1,14,5,'#1680b8',ink,1);rect(-13,-1,12,2,mint);
   if(wave>0){rect(-15,-3,1,2,mint);rect(-2,-4,1,2,white)}
  }else{
   reposera(0,0,.77);sprite('sentado',0,-7,1,true);
   rect(-9,-19,9,2,ink);rect(-8,-18,3,2,ink);rect(-4,-18,3,2,ink);
   rect(-7,-19,1,1,white);rect(-3,-19,1,1,white)
  }
 })
}
function surprise(x,y,s,look=0){
 group(x,y,s,()=>{
  for(const i of [-1,1]){
   const p=i*3;
   box(p-2,-2,5,5,white,ink,1);
   rect(p+look,0,1,2,ink)
  }
  rect(-1,3,3,1,ink)
 })
}
function wipedOut(x,y,s,age,wet=false){
 const bob=round(sin(age*10)*1.7);
 sprite('hero',x,y+bob,s);
 surprise(x+2*s,y-16*s+bob,s,age<.65?1:0);
 group(x,y+bob,s,()=>{
  rect(1,-13,3,2,ink);rect(2,-12,2,1,coral);
  for(let i=0;i<(wet?7:2);i++){
   const k=(age*1.4+i*.31)%1;
   rect(i%2?8+i%3:-6-i%3,-18+floor(15*k),1,2,'#8edbff')
  }
  if(wet){
   rect(-5,-7,3,3,'#326692');rect(3,-10,3,3,'#326692');rect(-7,-22,2,1,white);
   rect(-6,-21,3,1,'#862e53');rect(4,-22,1,2,'#a2dcea');
   rect(9,-20,1,2,'#a2dcea');rect(-6,-17,1,2,'#a2dcea')
  }
 })
}
function arrival(g,age){
 const l=g.level;
 park(l);
 box(95,15,322,34,navy,ink,2);print('PARQUE AVELLANEDA',256,25,2,gold);
 const x=120-65*(1-fraction(age/.37));
 rect(x-42,224,88,6,'#21193277');
 wipedOut(x,226,5,age,l===4);
 if(l===4){
  ctx.save();ctx.beginPath();ctx.rect(0,56,269,174);ctx.clip();rain(t,235);ctx.restore();
  for(let i=0;i<3;i++)rect(x-52+i*32,224+round(sin(t*9+i)),23,2,'#6da2c6')
 }
 waitingDog(l,357,211,l===4?4:5);
 if(age>.32)print('?!',x+73,91-round(6*Math.abs(sin(6*age))),3,gold,'center',3);
 const lines=['¿Ya estás acá, Repulgue?','¿Hasta dormiste la siesta?','¿Me dejaste un poquito de agua?','¿Y a vos quién te armó la reposera?','¡Yo hecho sopa y vos sequito!'];
 card(12,236,488,90,mint);
 print('¡ENTREGADO! 1/5',38,252,2,mint,'left');print('+'+g.award+' PTS',475,252,2,gold,'right');
 print(lines[l],256,288,2,white);
 if(g.food===0&&g.health<12)print('QUEDAN '+g.health+' EMPANADAS',256,310,1,gold)
}

function boardSign(label,x,y,w){
 box(x-w/2,y,w,34,ink,gold,2);print(label,x,y+11,2,white)
}
function achilata(age,juice){
 const k=juice?1:fraction((age-.12)/1.05);
 const shake=juice?0:round(sin(age*40)*k*1.6);
 sprite('cliente',114+shake,232,7);
 if(!juice&&age>.37){
  surprise(121+shake,123,6,1);print('!',201,66,4,gold,'center',3)
 }
 box(221,28,252,58,navy,white,3);print('ACHILATA',347,juice?37:49,2,white);
 if(juice){
  line(291,50,291+112*fraction(age/.33),36,coral,4);
  if(age>.42)print('JUGUITO DE FRUTILLA',347,63,2,gold)
 }
 // El hielo pierde altura a la vez que sube el nivel del jugo.
 box(257,210,205,20,'#a45946',ink,3);
 box(307,140,83,72,'#f5edf0',ink,4);
 rect(312,round(171-24*k),73,round(34+24*k),'#ef3758');
 for(let i=0;i<9;i++){
  const h=(1-k)*(14+sin(Math.PI*i/8)*28);
  if(h>0)rect(312+i*8,145-h,9,round(h+28),'#ef3758');
  if(h>3)rect(312+i*8,145-h,8,4,'#ff987c')
 }
 rect(318,166,6,29,'#ffb3ad');rect(312,143,73,3,white);
 if(!juice&&age>.45&&age<1.22)disc(397,146+62*fraction((age-.45)*1.3),3,coral);
 if(juice){
  line(360,173,382,108,ink,8);line(362,173,384,110,mint,4);
  if(age>.62){star(416,132,gold,6);star(281,158,white,4)}
 }
}
function hotSauce(tag,age){
 const burn=tag==='fuego',hit=tag!=='gota'||age>.49;
 const k=burn?fraction(age/.28):0,x=360+round(k*sin(age*38)*2);
 sprite(k>.3?'picante':'cliente',x,228,7);
 if(burn){
  for(const dir of [-1,1])for(let j=0;j<5;j++){
   const f=(age*1.4+j/5)%1;
   const a=x+dir*(65+28*sin(f*2)+sin(17*f)*6),b=124-f*90;
   const r=round(3+f*7);
   disc(a,b,r+2,'#a099be');disc(a+1,b-2,r,white)
  }
  surprise(x+6,119,6,0);
  box(x-15,145,42,28,ink,ink,4);rect(x-9,162,30,8,coral);
  if(age>.45){print('¡',x-100,48,4,gold,'center',3);print('!',x+98,48,4,gold,'center',3)}
 }
 sprite('hero',91,228,5);
 box(62,202,244,28,'#9c4a40',ink,3);meal(2,220,207,5);
 if(!hit){meal(6,186,105,3);disc(221,103+age*102,5,coral)}
 else{disc(222,160,5,coral);if(burn)meal(1,139,202,3)}
}
function tasting(age){
 const show=age>.83;
 if(!show){
  actor('hero',140,224,6);boardSign('¡Dejame a mí!',315,50,196);
  meal(3,316,214,5);meal(3,393,213,5)
 }else{
  // La pila de chalas deja sólo dos humitas cerradas sobre la mesa.
  const y=223+2*sin(age*4);
  sprite('hero',132,y,7);
  disc(164,y-49,40,ink);disc(163,y-50,36,'#2f9ec4');
  rect(118,y-76,40,42,'#2f9ec4');rect(118,y-76,46,8,'#6ee5e8');
  rect(164,y-74,13,6,'#6ee5e8');rect(176,y-68,7,8,'#6ee5e8');
  rect(134,y-94,22,5,ink);rect(156,y-99,5,5,ink);
  box(104,y-46,32,25,'#ffbc81',ink,4);
  line(193,173,228,112,ink,7);line(195,175,230,113,white,3);
  box(183,y-55,21,21,'#ffbc81',ink,3);
  disc(232,106,10,ink);disc(233,105,7,'#cce3e8');
  box(236,204,275,21,'#bc5d47',ink,3);
  for(let i=0;i<25;i++){
   const x=249+hash(i+10)*130,yy=199-hash(i+2)*Math.max(12,67-Math.abs(x-313)*.65);
   const s=i%2?1:-1;
   line(x,yy,x+s*18,yy-9,ink,10);line(x+2,yy+1,x+s*18,yy-8,i%3?'#96bc48':'#e6c05a',7);
   line(x+1,yy+4,x+s*19,yy-5,'#f5ee9d',2)
  }
  meal(3,415,202,3);meal(3,463,202,3);
  if(age>1.2)star(210,65,white,4)
 }
 if(age>.49&&age<1.15)shade(1-fraction(Math.abs(age-.83)*3.3))
}
function panchuque(age,hired){
 const k=hired?1:fraction((age-.11)/.91);
 actor('hero',86,226,5);
 box(151,187,297,32,'#a5533e',ink,3);
 const x=320+round(49*k);
 dog(x,200,5,true);
 box(158,179,129,10,white,ink,2);
 box(168,150,107,29,'#f19b47',ink,4);rect(176,154,94,5,'#ffe08b');
 box(258,152,16,25,'#612d45',ink,3);
 if(!hired){
  if(k<1){
   const start=265+56*fraction((k-.52)/.48);
   line(start,162,x-41,151,ink,11);line(start+2,164,x-39,153,'#ce4148',7)
  }
  if(k>.12&&k<.91)for(let i=0;i<3;i++)rect(x-71-i*6,140+i*6,15,2,white)
 }else{
  // Una cofia blanca para el nuevo empleado.
  for(const a of [-14,0,14]){disc(x-14+a,112,12,ink);disc(x-14+a,112,9,white)}
  box(x-37,112,45,15,white,ink,2);
  if(age>.27){star(302,107,gold,6);star(399,97,gold,6)}
 }
}
function finalPortrait(age){
 rect(0,0,W,H,'#262440');
 for(let j=0;j<26;j++){
  const x=(j*37)%512;
  rect(x,30+hash(j)*96,14,180,j%3?'#403456':'#54386c');
  rect(x+4,135,4,8,j%4?'#996174':gold)
 }
 rain(t,75);
 // Mira el botón y después a cámara. El plano se sostiene sin diálogo.
 const scale=age<.14?11:13;
 const y=scale*26+17;
 sprite('hero',238,y,scale);
 surprise(238+scale*2,y-scale*16,scale,age<1.2?1:0);
 for(let j=0;j<6;j++){
  const k=(age*.55+.17*j)%1;
  const x=[168,349,137,340,160,319][j];
  rect(x,85+k*141,5,12,'#75b8e7');rect(x+1,90+k*141,2,5,white)
 }
 if(age>1.37)print('?!',426,90,5,gold,'center',4);
 rect(0,0,W,14,ink);rect(0,310,W,26,ink)
}
function drawFinalScene(age,credits=false){
 const tag=credits?'':sceneTag(),press=credits?2.3:.72;
 const f=tag==='semáforo'?1:credits||tag==='botón'?fraction((age-press)/.41):0;
 const stop=tag==='semáforo'||(tag==='botón'||credits)&&age>=press;
 if(tag==='sorpresa'||tag==='botón'&&age>=closeUpAt){
  finalPortrait(tag==='sorpresa'?3.1:age-closeUpAt);return
 }
 park(4);
 rect(0,103,W,111,'#454564');tiles(213,123,true);
 for(let i=0;i<9;i++)rect(i*64,156,42,3,'#ebe09e');
 for(let i=0;i<6;i++)rect(253,108+i*17,86,9,'#a9abc1');
 const dist=age<press&&!stop?press-age:0;
 const run=tag==='vuelta'||tag==='pregunta';
 const gap=34*(1-f)**2;
 vehicle('bus',run?(t*124)%700-93:170-gap-dist*164,148,'#2bafb1',1,2,true);
 vehicle('taxi',run?594-(t*112)%709:393+gap+dist*164,202,white,-1,2,true);
 rect(345,48,9,189,ink);rect(347,62,2,159,'#817490');
 box(328,34,43,74,'#353859',ink,4);
 for(let j=0;j<2;j++){
  disc(349,55+31*j,14,ink);
  disc(349,55+31*j,11,j===Number(stop)?(stop?mint:coral):'#463751')
 }
 box(338,191,23,27,gold,ink,2);disc(349,204,7,ink);disc(349,204,5,stop?mint:coral);
 if(!credits){
  const walk=tag==='botón',x=walk?226+fraction(age/press)*77:stop?303:226;
  wipedOut(107,236,4,age,true);
  rain(t,135);parasol(x-20,86,56,'#ec4a57');
  actor('abuela',x,237,4,false,walk&&!stop);
  if(stop){rect(318,199,30,10,ink);rect(318,201,27,6,'#ffc580');star(365,188,white,4)}
 }else{
  rain(t,155);
  const u=fraction((age-2.85)/3),x=age<2.3?Math.min(310,187+age*54):310-18*u;
  dog(x,247-u*136+(u>0&&u<1?round(2*sin(17*age)):0),age>4.4?2:3,age>2.85,true);
  if(age>1.9&&age<2.85){
   const stretch=fraction((age-1.9)/.4);
   line(310,229,310+36*stretch,229-26*stretch,ink,9);
   line(312,230,312+36*stretch,230-26*stretch,gold,6);
   if(stop)star(359,193,white,4)
  }
 }
}
