'use strict';
// El tablero usa casilleros, el tránsito se desplaza en píxeles por segundo.
// La simulación avanza a 60 Hz, independiente del refresco del monitor.
const lanes=[1,2,3,5,6,7];
const wideStops=[2,6,10,14,18];
const difficulties=[
 {id:'easy',name:'Fácil',stops:wideStops,walk:true,ice:6,description:'Podés caminar por la vereda del parque.'},
 {id:'normal',name:'Normal',stops:[4,7,10,13,16],walk:false,ice:4.5,description:'Entrada directa a los puestos centrados.'},
 {id:'hard',name:'Difícil',stops:wideStops,walk:false,ice:3.5,description:'Entrada directa a puestos más separados.'}
];
const difficultyFor=id=>difficulties.find(d=>d.id===id)??difficulties[1];
const stageNames=['La siesta','Se despertó Tucumán','Hora pico','Se viene el agua','¡Se largó!'];
const hints=[
 'Un golpe abre la caja. Si vuela una, Repulgue se la come.',
 'Se derrite al cruzar. Se enfría de nuevo en la platabanda.',
 'No cambies de dirección muy rápido o se te cae la torre.',
 'La olla pesa. Tus pasos tardan más. Buscá huecos grandes.',
 'La bandeja ocupa dos casilleros. Dejá espacio a los costados.',
 'Saltá dos casilleros por vez. Caé en un hueco entre los autos.',
 'El chorro te empuja dos lugares cuando vas de costado.'
];
const px=c=>16+24*c, py=r=>r===0?84:87+28*r;
const trafficColors=['#f86d50','#35bdad','#b78ee1','#76a6ea','#de485e','#eaae39'];
const vehicleWidth={bus:35,car:19,taxi:19,moto:11};
// Rectángulos interiores [izquierda, arriba, ancho, alto] en píxeles de Canvas.
// Las luces, la sombra y las puntas de los paragolpes quedan fuera.
function vehicleBoxes(car,x){
 x=Math.round(x);
 const y=py(car.r),right=car.dir>0;
 if(car.type==='bus')return [[x-32,y-14,64,21]];
 if(car.type==='moto')return [[x-8,y,16,6],[x-(right?4:2),y-10,6,10]];
 return [[x-16,y-3,32,10],[x-(right?11:9),y-9,20,6]]
}
function overlap([x,y,w,h],[a,b,u,v]){
 return x<a+u&&a<x+w&&y<b+v&&b<y+h
}
class Crossing{
 constructor(level,food,done=0,eaten=0,difficulty='normal'){
  this.rules=difficultyFor(difficulty);
  this.stops=this.rules.stops;
  this.level=level;this.food=food;this.done=done;this.bonus=food>4;
  this.time=0;this.cars=[];this.health=12;this.heat=1;this.wobble=0;
  this.spawn=10;this.safe=8;this.col=10;this.row=8;this.face=false;
  this.misses=0;this.lock=0;this.message='';this.msgTime=0;this.events=[];
  this.eaten=eaten;this.incident=null;this.complete=false;
  this.moving=null;this.lastDir='';this.sinceMove=2;
  this.speed=food===3?.32:food===5?.33:.21;
  const order=[0,2,1,3,5,4];
  for(let a=0;a<6;a++){
   const r=lanes[a],dir=r<4?-1:1;
   const v=([45,73,52,59,79,48][a]+level*8)*(food===4?.91:1);
   const count=[3,4,5,5,6][level];
   const space=[650,685,760,740,810][level]+(food===4?42:0);
   for(let j=0;j<count;j++){
    let type=level>0&&(a===1||a===4)&&j%2===0?'moto':(a+j)%3===0?'taxi':'car';
    if(level>=2&&(a===0||a===5)&&j<=1)type='bus';
    if(level>=2&&j===2&&(a===0||a===5))type='moto';
    if(level===0&&j===1&&(a===0||a===5))type='bus';
    let offset=j*space/count;
    if(level>=2&&(a===0||a===5)&&j===1)offset=94;
    this.cars.push({r,type,v:v*dir,dir,period:space,offset:offset+hash(4+order[a]*31+done*13+level)*space,
     w:vehicleWidth[type],color:type==='taxi'?'#f7f1dd':trafficColors[(j+a+level)%6]})
   }
  }
 }
 pos(car,when=this.time){
  return ((car.offset+car.v*when)%car.period+car.period)%car.period-65
 }
 trafficBoxes(){
  const x=Math.round(this.x),y=Math.round(this.y-this.jump);
  if(this.bonus)return this.food===5?[[x-7,y-7,14,13]]:[[x-6,y-7,12,14]];
  const boxes=[[x-7,y-9,14,15],[x-4,y+6,9,3]];
  if(this.food===4)boxes.push([x-21,y-17,42,5]);
  return boxes
 }
 touchesVehicle(car){
  // Conservamos el margen de carril y la distancia máxima del cruce original.
  if(Math.abs(py(car.r)-this.y)>=11)return false;
  const x=this.pos(car),hw=this.food===4?21:7;
  if(Math.abs(x-this.x)>=car.w+hw-3)return false;
  const player=this.trafficBoxes();
  return vehicleBoxes(car,x).some(box=>player.some(part=>overlap(part,box)))
 }
 showImpact(){
  return !!this.splat&&this.lock>0&&this.time<this.splat.until-1e-9
 }
 // Distancia al borde delantero, incluso si el vehículo aún no reapareció.
 entersIn(car){
  const x=this.pos(car),d=car.dir<0?x-512-car.w:-x-car.w;
  return ((d%car.period)+car.period)%car.period/Math.abs(car.v)
 }
 openStop(c=this.col){
  const i=this.stops.indexOf(c);
  return i>=0&&!(this.done&(1<<i))
 }
 deliver(){
  if(!this.bonus){
   if(!this.openStop())return;
   this.done|=1<<this.stops.indexOf(this.col)
  }
  this.complete=true;this.events.push('win')
 }
 hazards(when=this.time){
  if(this.level<3)return [];
  const a=[{c:4,r:6},{c:this.rules.id==='normal'?12:13,r:2},{c:17,r:5},{c:8,r:3}];
  return a.map(({c,r},i)=>{
   const phase=(when+i*1.7)%6;
   return {c,r,phase,wet:this.level===4,hit:this.level===4?phase>1.7&&phase<5.6:phase>1.8&&phase<2.75}
  })
 }
 notice(message,sec=1.5){this.message=message;this.msgTime=sec}
 movement(dx,dy){
  if(this.lock>0||this.moving||this.complete)return;
  if(this.row===0&&dy<0){
   if(this.openStop())this.deliver();
   return
  }
  let c=this.col+dx*(this.bonus?2:1),r=this.row+dy*(this.food===5?2:1);
  if(c<(this.food===4?1:0)||c>(this.food===4?19:20)||r>8||r<0)return;
  // Sólo en fácil se puede subir al parque fuera de una entrada libre.
  if(r===0&&!this.bonus&&!this.rules.walk&&!this.openStop(c))return;
  const dir=dx+','+dy;
  if(this.food===2&&this.row!==0&&this.lastDir&&dir!==this.lastDir&&this.sinceMove<.46){
   this.wobble+=.52;
   if(this.wobble>=1){this.hit('¡Se cayó la torre!');return}
  }
  this.lastDir=dir;this.sinceMove=0;
  if(dx)this.face=dx<0;
  this.moving={c,r,elapsed:0,duration:this.speed};
  this.events.push(this.bonus?'boing':'move')
 }
 hit(reason,cause=''){
  this.misses++;this.lock=.72;this.events.push('hit');
  this.splat={x:this.x??px(this.col),y:this.y??py(this.row),until:this.time+.15,walking:!!this.moving};
  this.moving=null;this.wobble=0;this.lastDir='';
  if(this.food===0){
   this.eaten++;
   this.lock=this.eaten===1?2.8:1.55;
   this.incident={duration:this.lock,cause,before:this.health,face:this.face};
   this.health--;reason='¡Se cayó una empanada!';
   if(!this.health){this.health=12;this.safe=8;this.spawn=10;reason='¡Otra docena, abuela!'}
  }
  this.heat=1;this.col=this.spawn;this.row=this.safe;
  this.notice(reason,1.12)
 }
 tick(dt){
  if(this.complete)return;
  if(this.incident){
   const old=1-this.lock/this.incident.duration;
   this.lock-=dt;
   const phase=1-this.lock/this.incident.duration;
   for(const [at,kind] of [[.14,'fly'],[.47,'dog'],[.61,'bite'],[.76,'gulp']]){
    if(old<at&&phase>=at)this.events.push(kind)
   }
   if(this.lock<=0){
    this.incident=null;this.lock=.14;this.splat=null;
    this.x=px(this.col);this.y=py(this.row);this.jump=0;
    this.msgTime=this.health===12?1.5:0
   }
   return
  }
  this.time+=dt;this.msgTime-=dt;this.sinceMove+=dt;this.lock-=dt;
  // Nueve cuadros dentro de la recuperación existente. El tránsito sigue su curso.
  if(this.showImpact())return;
  this.wobble=Math.max(0,this.wobble-dt*(this.sinceMove>.42?1.8:.34));
  let m=this.moving;
  if(m)m.elapsed+=dt;
  const k=m?Math.min(1,m.elapsed/m.duration):0;
  this.x=px(m?this.col+(m.c-this.col)*k:this.col);
  this.y=py(m?this.row+(m.r-this.row)*k:this.row);
  this.jump=m?sin(Math.PI*k)*(this.food===5?26:this.food===6?9:4):0;
  if(this.lock>0)return;
  if(this.food===1){
   if(this.row===0||this.row===4||this.row===8)this.heat=1;
   else this.heat-=dt/this.rules.ice;
   if(this.heat<=0){this.hit('¡Se derritió!');return}
  }
  if(!(this.food===5&&m&&k>.09&&k<.91)){
   for(const car of this.cars){
    if(this.touchesVehicle(car)){
     const cause=({moto:'La moto',bus:'El colectivo',taxi:'El taxi',car:'El auto'})[car.type];
     this.hit('¡Ojo con el tránsito!',cause);return
    }
   }
   for(const h of this.hazards()){
    if(h.hit&&Math.abs(py(h.r)-this.y)<10&&Math.abs(px(h.c)-this.x)<10){
     this.hit(h.wet?'¡Qué manera de llover!':'¡Naranjazo!',h.wet?'charco':'naranja');return
    }
   }
  }
  if(m&&k>=1){
   const from=this.row;
   this.col=m.c;this.row=m.r;this.moving=null;
   if(this.row===4||this.row===8){
    if(this.safe!==this.row&&this.row===4)this.events.push('safe');
    this.safe=this.row;this.spawn=this.col
   }
   if(this.row===0){
    this.wobble=0;this.lastDir='';this.msgTime=0;
    if(this.bonus||!this.rules.walk||(from!==0&&this.openStop()))this.deliver();
    else if(from!==0)this.events.push('curb');
    else if(this.openStop())this.events.push('target')
   }
  }
 }
 next(){
  this.safe=8;this.spawn=10;this.row=8;this.col=10;this.moving=null;
  this.complete=false;this.health=12;this.heat=1;this.wobble=0;
  this.msgTime=0;this.lastDir='';this.lock=.12;this.splat=null;this.tick(0)
 }
}
const countBits=n=>n.toString(2).replaceAll('0','').length;
function warning(g,car){
 const eta=g.entersIn(car);
 if(eta>1.2)return;
 const dir=car.dir,x=dir<0?501:10,y=py(car.r);
 group(x,y,1,()=>{
   const c=eta<.47?coral:gold;
   box(-9,-9,19,18,ink,c,1);
   for(let i=-1;i<=1;i+=2){
    line(i*3-2,-4,i*3+2,0,c,2);line(i*3+2,0,i*3-2,4,c,2)
   }
   rect(-8,6,Math.ceil(16*(1-eta/1.2)),1,white)
 },dir<0)
}
function empanadaScene(g){
 const {duration,cause,before}=g.incident,phase=1-g.lock/duration;
 if(phase<.115){
  const x=Math.min(472,Math.max(40,g.splat.x)),y=g.splat.y-30;
  box(x-34,y-12,68,23,coral,ink,2);print('¡PUM!',x,y-7,2,white);
  return
 }
 shade(.52);
 const caught=phase>=.61,flight=Math.max(0,Math.min(1,(phase-.14)/.47));
 const reason=cause==='charco'?'¡Resbalaste en el charco!':cause==='naranja'?'¡Te cayó una naranja!':'¡Te rozó '+(cause||'el auto')+'!';
 card(35,54,442,225,caught?gold:coral,navy);
 print(caught?'¡ÑAM!':reason,256,73,caught?3:2,caught?gold:white);
 const floorY=216;
 rect(42,floorY,428,4,'#6d5475');
 rect(42,floorY+4,428,8,'#3d304e');
 actor('hero',109,floorY,4,false);
 const tip=round((1-flight)*12);
 box(138,171-tip,76,17,'#eb9353',ink,2);rect(143,173-tip,66,3,white);
 if(before>1)meal(0,159,173-tip,1);
 if(before>2)meal(0,180,173-tip,1);
 const jump=round(Math.max(0,sin((phase-.425)*Math.PI/.37))*38);
 const dogX=385+Math.max(0,round(65*(1-flight)));
 dog(dogX,floorY-jump,4,true);
 if(!caught){
  const x=191+162*flight,y=164-12*flight-47*sin(Math.PI*flight);
  meal(0,x,y,2);star(x-23,y-9,white,3);
  if(phase>.31)print('!',dogX-5,135-jump,2,gold)
 }else{
  for(let i=0;i<8;i++){
   const k=(phase-.61)*130;rect(359-k*(.5+hash(i)),146+k*(.1+hash(i)*1.3),3,3,i%2?gold:white)
  }
  print('♥',404,128-jump,2,coral)
 }
 print('CAJA  '+(caught?before-1:before),128,240,2,white);
 print('REPULGUE  '+(caught?g.eaten:g.eaten-1),351,240,2,gold);
 print(caught?'¡Se la comió el perro!':'¡Se abrió la caja y voló una empanada!',256,261,1,mint)
}
function drawStreet(g){
 const storm=g.level===4,night=g.level>=3;
 rect(0,0,W,H,night?'#242344':'#24545a');
 for(let i=0;i<10;i++)tree(i*58,94,1,i%3===0);
 rect(0,68,W,33,night?'#6d5579':'#d69576');
 for(let j=0;j<=20;j++)rect(px(j)-11,75,22,20,night?'#876886':'#e5ae84');
 rect(0,98,W,4,night?'#9c839b':'#ffd084');
 // Canteros entre entradas. En fácil y en las yapas la vereda queda libre.
 if(!g.rules.walk&&!g.bonus){
  for(let c=0;c<=20;c++){
   if(g.openStop(c))continue;
   const x=px(c);
   box(x-11,84,22,12,night?'#883f48':'#bd5d46',ink,1);
   rect(x-10,86,20,2,night?'#b96858':'#f59962');
   for(let k=-1;k<=1;k++){
    disc(x+6*k,83+Math.abs(k),4,night?'#164650':'#146451');
    rect(x+6*k-2,80+Math.abs(k),5,2,night?'#2e7960':'#51b962')
   }
   rect(x+(c%2?4:-5),80,3,3,c%3?gold:coral)
  }
 }
 cord(0,28,512,8);
 for(let x of [8,503])lamp(x,76,1,night);
 for(const r of lanes){
  const y=py(r)-14;
  rect(0,y,W,28,night?(r%2?'#353653':'#3d3c5e'):(r%2?'#50536b':'#575c72'));
  for(let i=0;i<60;i++)rect(hash(r*88+i)*512,y+hash(r*22+i)*25,2+i%6,1,night?'#484568':'#676975');
  if(r!==3&&r!==7)for(let i=0;i<512;i+=30)rect(i+2,y+27,17,2,night?'#a5a3b6':'#d2c9b6');
  const dx=r<4?-1:1;
  for(let x of [15,490]){
   rect(x-6,y+13,13,2,'#ffffff38');
   line(x+dx*5,y+13,x,y+8,'#ffffff38',2);line(x+dx*5,y+13,x,y+18,'#ffffff38',2)
  }
 }
 const mid=py(4)-14;
 rect(0,mid,W,28,'#ffd889');rect(0,mid+2,W,24,night?'#295457':'#418454');
 for(let j=0;j<128;j++)rect(hash(j)*512,mid+hash(j+8)*21+3,3,2,j%3===0?'#74ad62':'#226258');
 for(let i=0;i<=20;i++){rect(px(i)-9,mid+7,19,14,night?'#607771':'#93ad74');rect(px(i)-9,mid+7,19,1,'#c1ca8e')}
 for(let x of [4,100,196,316,412,507]){
   disc(x,mid+4,5,'#1a554f');disc(x,mid+2,4,'#21945c');rect(x,mid,3,2,coral)
 }
 if(g.food===1)box(2,mid+8,10,10,mint,ink,1);
 tiles(297,39,night);rect(0,296,W,3,'#e7b690');
 for(let i=0;i<=20;i++)rect(px(i),299,1,5,'#573858');
}
// Una única capa para la calzada estática. Las flechas, la lluvia y el tránsito
// se dibujan aparte y siguen usando el reloj original de la simulación.
let streetLayer,streetKey='';
function paintCrossing(g){
 const storm=g.level===4,night=g.level>=3;
 const key=[g.level,g.food,g.rules.id,g.done].join('/');
 if(key!==streetKey){
  if(!streetLayer){
   streetLayer=document.createElement('canvas');streetLayer.width=W;streetLayer.height=H
  }
  const display=ctx;
  try{
   ctx=streetLayer.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=false;
   drawStreet(g);streetKey=key
  }finally{ctx=display}
 }
 ctx.drawImage(streetLayer,0,0);
 for(let i=0;i<5;i++){
   let x=px(g.stops[i]),lit=(g.done&(1<<i))!==0;
   stall(x,70,1,['#ed504e','#12bda8','#f19043','#9176d4','#358cd4'][i],lit,i);
   if(lit){box(x-16,58,32,14,ink,ink,2);print('LISTO',x,62,1,mint)}
   else if(!g.bonus){
    const ready=g.row===0&&g.col===g.stops[i],y=(ready?33:74)+round(sin(t*5+i)*2);
    if(ready)rect(x-15,95,30,3,mint);
    rect(x-3,y+4,7,11,ink);rect(x-2,y+4,5,10,ready?mint:gold);
    for(let j=0;j<7;j++){rect(x-j-1,y+j,2*j+3,2,ink);rect(x-j,y+j,2*j+1,1,ready?mint:gold)}
   }
 }
 for(const h of g.hazards()){
   const x=px(h.c),y=py(h.r);
   if(h.wet){
    let a=h.hit?11:4;rect(x-a,y-4,2*a,9,'#2776b2');rect(x-a+2,y-2,9,2,'#7dd4e5');
    if(h.hit)rect(x-7,y+4,13,1,'#9beefa')
   }else if(h.phase<2.75){
    rect(x-6,y+4,13,3,ink);
    if(h.hit){disc(x,y,7,ink);disc(x,y,6,'#ef772d');rect(x-2,y-8,5,3,'#6ed154');rect(x-2,y-3,2,2,gold)}
    else print('!',x,y-10,2,coral,'center',2)
   }
 }
 if(storm)for(let i=0;i<50;i++)rect(hash(i+12)*512,106+hash(i)*187,hash(i+2)*18+3,1,'#929dda55');
 for(const car of g.cars){
   const x=g.pos(car);if(x>-45&&x<557)vehicle(car.type,x,py(car.r)+10,car.color,car.dir,1,night)
 }
 for(const car of g.cars)warning(g,car);
 if(!g.incident&&!(g.complete&&g.food===0&&g.health<12))dog(35+sin(t*1.4)*13,332,1,sin(t*1.5)<0);
 if(!g.complete){
  const x=g.x??px(g.col),y=g.y??py(g.row),j=g.jump||0,impact=g.showImpact();
  if(g.row===8&&!g.moving&&!impact)for(let a=-1;a<=1;a+=2)star(x+a*17,y-3+sin(t*5)*3,gold,2);
  rect(x-10,y+9,21,4,ink);
  if(impact||g.lock<=0||floor(t*12)%2===0){
    if(g.bonus)meal(g.food,x,y+9-j,2);
    else{
     actor('hero',x,y+11-j,1,g.face,impact?g.splat.walking:!!g.moving);
     const offset=g.food===2?sin(t*10)*g.wobble*9:0;
     if(g.food===4)box(x-22,y-17-j,44,5,'#fff4c2',ink,1);
     if(g.food===0)box(x-11,y-16-j,23,5,'#eb9353',ink,1);
     for(let a=0;a<(g.food===4?2:g.food===2?2:1);a++)
       meal(g.food,x+(g.food===4?(a?10:-10):offset),y-14-j-(a&&g.food===2?5:0),1)
    }
  }
  if(g.lock>0&&g.splat){
   for(let a=0;a<9;a++){const r=g.incident?18:28*(.73-g.lock);star(g.splat.x+r*Math.cos(a*7),g.splat.y+r*sin(a*7),a%2?coral:gold,2)}
  }
 }
 if(g.level===3){
  for(let i=0;i<14;i++){const x=540-(hash(i)*540+g.time*66)%545;rect(x,79+hash(i+2)*221+6*sin(g.time*3+i),4,2,gold)}
 }
 if(storm){
  rain(g.time,210);
  if(g.time%13<.15&&g.time>1)rect(0,0,W,H,'#9dc5fa22')
 }
 rect(0,0,W,27,ink);rect(0,26,W,1,'#835a87');
 print('N'+(g.level+1),9,8,2,gold,'left');print(names[g.food],49,8,2,white,'left');
 if(g.food===0){
  const flying=g.incident&&g.lock>g.incident.duration*.39;
  const left=g.incident?g.incident.before-(flying?0:1):g.health;
  meal(0,184,18);print('X'+left,197,10,1,gold,'left');
  dog(241,21);print('X'+(g.eaten-(flying?1:0)),253,10,1,white,'left')
 }
 if(g.food===1||g.food===2){
   const v=g.food===1?g.heat:1-g.wobble;
   box(181,8,76,10,'#68415e',white,1);rect(183,10,v*72,6,v>.35?mint:coral)
 }
 if(!g.bonus){
  for(let i=0;i<5;i++)box(293+i*16,9,11,10,g.done&(1<<i)?mint:'#494366','#a2a0ba',1);
  print(countBits(g.done)+'/5',388,8,2,gold,'left')
 }else print('LA YAPA',342,8,2,gold);
 if(g.msgTime>0&&!g.complete&&!g.incident){
  let a=g.row===8?37:305,w=width(g.message,2)+18;
  box(256-w/2,a,w,23,ink,ink,2);print(g.message,256,a+4,2,white)
 }
 if(g.incident)empanadaScene(g)
}
