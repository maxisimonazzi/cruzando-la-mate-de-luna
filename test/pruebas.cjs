// Ejecutar con node test/pruebas.cjs. Sólo usa módulos incluidos en Node.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Crossing,difficulties}=new Function('const floor=Math.floor,sin=Math.sin;'+
 fs.readFileSync(path.join(__dirname,'../src/arte.js'),'utf8').match(/function hash[^\n]+/)[0]+
 fs.readFileSync(path.join(__dirname,'../src/cruce.js'),'utf8')+';return {Crossing,difficulties}')();
const dt=1/60;
// Los mismos cruces que en el selector. Se cuentan cuadros desde el arranque.
for(const {id} of difficulties){
 const pan=new Crossing(3,4,0,0,id);
 for(let i=1;i<=122;i++){
  if([79,94,109].includes(i))pan.movement(0,-1);
  pan.tick(dt)
 }
 assert.equal(pan.misses,0,'El capó pasa por debajo de la bandeja');
 for(let i=0;i<15;i++)pan.tick(dt);
 assert.equal(pan.misses,1,'El auto alcanza el cuerpo');
 const hum=new Crossing(3,3,0,0,id);
 for(let i=1;i<=141;i++){
  if([61,81,101,121].includes(i))hum.movement(0,-1);
  hum.tick(dt);
  assert.equal(hum.misses,0,'Los pies ya salieron del carril')
 }
 hum.movement(0,1);
 for(let i=0;i<20;i++)hum.tick(dt);
 assert.equal(hum.misses,1,'Al volver al carril toca el auto');
 const ach=new Crossing(4,1,0,0,id);
 for(let i=1;i<=129;i++){
  if(i===33)ach.movement(0,-1);
  ach.tick(dt)
 }
 assert.equal(ach.misses,1);
 const start=ach.time,at=ach.y;
 for(let i=0;i<9;i++){
  assert.ok(ach.showImpact());
  assert.equal(ach.y,at);
  ach.tick(dt)
 }
 assert.ok(Math.abs(ach.time-start-9*dt)<1e-8);
 assert.equal(ach.showImpact(),false);
 assert.equal(ach.y,311);
 assert.equal(ach.misses,1)
}
// El extremo de la bandeja sí puede chocar contra la parte alta del colectivo.
for(const dir of [-1,1]){
 const p=new Crossing(4,4);
 p.row=dir===1?7:1;
 const bus=p.cars.find(v=>v.r===p.row&&v.type==='bus');
 p.cars=[{...bus,offset:256+65-dir*50}];
 p.tick(0);
 assert.equal(p.misses,1)
}
console.log('OK · Bandeja, altura del paso y nueve cuadros visibles sin frenar el tránsito.');
function walk(g,dx,dy){
 g.movement(dx,dy);
 assert.ok(g.moving);
 for(let i=0;i<15||g.moving;i++)g.tick(dt)
}
// Prueba recorridos por tiempo. Sólo avanza desde zonas seguras, nunca quita autos.
function crossHalf(g){
 for(let frames=0;frames<=60*120;frames+=6){
  let probe=Object.assign(Object.create(Crossing.prototype),g,{events:[]});
  for(let i=0;i<(g.food===5?2:4);i++){
   walk(probe,0,-1);
   if(probe.misses>0)break
  }
  if(!probe.misses){Object.assign(g,probe);return frames*dt}
  for(let i=0;i<6;i++)g.tick(dt)
 }
 throw Error('Sin paso para '+[g.level,g.food,g.row,g.col])
}
assert.deepEqual(new Crossing(0,0).stops,[4,7,10,13,16]);
for(const {id} of difficulties)for(let level=0;level<5;level++){
 let times=[];
 for(let f=0;f<7;f++){
  const g=new Crossing(level,f,0,0,id);
  for(let i=0;i<(f>4?1:5);i++){
   const col=f>4?10:g.stops[i];
   const wait1=crossHalf(g);
   assert.equal(g.row,4);
   for(let n=0;n<32;n++)g.tick(dt);
   while(g.col!==col)walk(g,Math.sign(col-g.col),0);
   for(let n=0;n<32;n++)g.tick(dt);
   const wait2=crossHalf(g);
   assert.ok(g.complete);
   assert.equal(g.misses,0);
   times.push(wait1+wait2);
   g.next();
   for(let n=0;n<12;n++)g.tick(dt)
  }
  if(f<5)assert.equal(g.done,31)
 }
 console.log(id,'· nivel',level+1,'· espera media y máxima en segundos', (times.reduce((a,b)=>a+b,0)/times.length).toFixed(1),Math.max(...times).toFixed(1))
}
let g=new Crossing(4,0,1);
g.row=4;g.safe=4;g.spawn=2;g.hit();
assert.equal(g.col,2);assert.equal(g.health,11);assert.equal(g.done,1);
for(let n=0;n<11;n++)g.hit();
assert.equal(g.row,8);assert.equal(g.health,12);assert.equal(g.done,1);
g=new Crossing(3,1);g.row=4;g.heat=.2;g.tick(dt);assert.equal(g.heat,1);
g=new Crossing(1,2);walk(g,1,0);walk(g,-1,0);walk(g,1,0);g.movement(-1,0);assert.equal(g.misses,1);
g=new Crossing(2,3);assert.ok(g.speed>new Crossing(2,0).speed);
console.log('OK · 375 entregas, 30 yapas y controles de mecánicas.');
// En normal y difícil sólo se accede desde la columna del puesto libre.
for(const id of ['normal','hard']){
 const expected=id==='normal'?[4,7,10,13,16]:[2,6,10,14,18];
 for(const mask of [0,1,2,4,8,16,15,30,31])for(let col=0;col<=20;col++){
  const p=new Crossing(0,0,mask,0,id);
  p.row=1;p.col=col;p.movement(0,-1);
  const i=expected.indexOf(col);
  assert.equal(!!p.moving,i>=0&&(mask&(1<<i))===0);
  assert.equal(p.done,mask)
 }
}
// Sólo el modo fácil permite caminar hasta el último puesto por la vereda.
for(let level=0;level<5;level++)for(let food=0;food<5;food++){
 const p=new Crossing(level,food,15,0,'easy');
 crossHalf(p);
 for(let i=0;i<40;i++)p.tick(dt);
 crossHalf(p);
 assert.equal(p.row,0);
 assert.equal(p.complete,false);
 assert.equal(p.done,15);
 const health=p.health;
 for(let i=0;i<1080;i++)p.tick(dt);
 assert.equal(p.health,health);
 assert.equal(p.heat,1);
 assert.equal(p.misses,0);
 for(let i=0;i<8;i++)walk(p,1,0);
 assert.equal(p.col,18);
 p.movement(0,-1);
 assert.ok(p.complete);assert.equal(p.done,31)
}
console.log('OK · Llegada desde el centro al puesto derecho en las 25 combinaciones de comida y nivel.');
g=new Crossing(1,0);g.tick(dt);g.hit('choque','El colectivo');
const clock=g.time;
while(g.incident)g.tick(dt);
assert.equal(g.time,clock);
assert.equal(g.health,11);assert.equal(g.eaten,1);
assert.deepEqual(g.events,['hit','fly','dog','bite','gulp']);
g.next();assert.equal(g.health,12);assert.equal(g.eaten,1);
for(const car of g.cars){
 const delta=g.entersIn(car);
 const front=g.pos(car,g.time+delta)+car.dir*car.w;
 assert.ok(Math.abs(front-(car.dir===1?0:512))<.01)
}
console.log('OK · Avisos del borde, pausa del tránsito y secuencia de Repulgue.');
require('./partida.test.cjs');
