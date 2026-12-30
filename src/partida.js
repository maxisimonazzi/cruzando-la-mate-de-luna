'use strict';
// Solo esta parte del juego conoce las claves del navegador y el formato guardado.
const gameStore=(()=>{
 const key='mate-luna-1';
 // null significa que la clave no existe. undefined indica que no se pudo leer.
 function stored(name){try{return localStorage.getItem(name)}catch{return undefined}}
 function parse(raw){try{return JSON.parse(raw)}catch{return null}}
 function read(name){return parse(stored(name))}
 function write(name,value){
  try{
   if(value===null){localStorage.removeItem(name);return null}
   const raw=JSON.stringify(value);
   localStorage.setItem(name,raw);
   return raw
  }catch{return undefined}
 }
 const scoreOf=value=>Number.isInteger(value)&&value>=0&&value<=7250?value:0;
 const natural=value=>Number.isSafeInteger(value)&&value>=0?value:0;
 const record=scoreOf(read('mate-record')); // Marca histórica, sin modo conocido.
 const records=Object.fromEntries(difficulties.map(d=>[d.id,scoreOf(read('mate-best-'+d.id))]));

 function readSave(raw){
  const a=parse(raw);
  if(!a||![a.cleared,a.food,a.done].every(Number.isInteger)||
     a.cleared<0||a.cleared>=31||a.food< -1||a.food>4||a.done<0||a.done>31||
     (a.food>=0&&(a.cleared&(1<<a.food))))return null;
  const bonus=a.done===31&&(a.food===0||a.food===2)&&a.bonus===true;
  const safe=a.safe===4&&Number.isInteger(a.spawn)&&a.spawn>=0&&a.spawn<=20;
  const chain=Math.min(25,natural(a.streak));
  return {food:a.food,cleared:a.cleared,done:a.done,points:scoreOf(a.points),
   seconds:Number.isFinite(a.seconds)&&a.seconds>=0?a.seconds:0,
   totalHits:natural(a.totalHits),misses:natural(a.misses),eaten:natural(a.eaten),
   health:Number.isInteger(a.health)&&a.health>0&&a.health<=12?a.health:12,
   safe:safe?4:8,spawn:safe?a.spawn:10,bonus,bonusWon:bonus&&a.bonusWon===true,
   rule:difficulties.find(d=>d.id===a.rule)?.id||difficultyFor(read('mate-difficulty')).id,
   streak:chain,longest:Math.min(25,Math.max(chain,natural(a.longest)))}
 }
 let lastSave=stored(key),saved=readSave(lastSave);
 let temporary=lastSave===undefined;

 // Comparar justo antes de escribir, incluso si la pestaña se está cerrando.
 // Si otra pestaña guardó, conservar esa partida y avisar a quien llamó.
 function current(raw){
  if(raw===undefined||raw===lastSave)return true;
  lastSave=raw;
  saved=readSave(raw);
  temporary=false;
  return false
 }
 function save(value){
  const raw=stored(key);
  if(!current(raw))return false;
  saved=value;
  // Con el almacenamiento bloqueado se puede continuar en esta pestaña.
  const written=raw===undefined?undefined:write(key,value);
  temporary=written===undefined;
  if(!temporary)lastSave=written;
  return true
 }
 function finish(id,points){
  if(!current(stored(key)))return null;
  const name='mate-best-'+id,raw=stored(name);
  const previous=scoreOf(parse(raw));
  const best=Math.max(records[id],previous);
  records[id]=Math.max(points,best);
  // Un récord que solo está en memoria se vuelve a intentar al continuar.
  // El último punto de guardado se quita únicamente después de persistirlo.
  temporary=raw===undefined||(records[id]>previous&&write(name,records[id])===undefined);
  if(!temporary){
   const latest=stored(key);
   if(!current(latest))return null;
   temporary=latest===undefined||write(key,null)===undefined;
   if(!temporary)saved=lastSave=null
  }
  return {newBest:points>best}
 }
 function preferences(){
  return {difficulty:difficultyFor(read('mate-difficulty')),sound:read('mate-audio')!==false,
   music:read('mate-music')!==false,effects:read('mate-fx')!==false}
 }
 function saveAudio(sound,music,effects){
  write('mate-audio',sound);write('mate-music',music);write('mate-fx',effects)
 }
 return {
  get saved(){return saved},get temporary(){return temporary},
  isCurrent:()=>current(stored(key)),save,finish,
  record,records,preferences,saveAudio,
  saveDifficulty:id=>write('mate-difficulty',id)
 }
})();
