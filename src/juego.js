'use strict';
const reader=document.querySelector('#reader');
const keySave='mate-luna-1';
let mode='title',age=0,focus=0,point={x:-1,y:-1},buttons=[],transition=0;
let story=[],page=0,nextStory=null,pausedFrom,pausedAge,pausedFocus,board,held='',queued='',repeat=0,grace=0;
let food=0,cleared=0,stage=0,points=0,totalHits=0,seconds=0;
let audioCtx,mixer,sound=true,music=true,effects=true,eaten=0,revealed=false;
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,value){try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(value))}catch{}}
const scoreOf=value=>Number.isInteger(value)&&value>=0&&value<=7250?value:0;
const natural=value=>Number.isSafeInteger(value)&&value>=0?value:0;
let difficulty=difficultyFor(read('mate-difficulty')),runRule=difficulty;
const record=scoreOf(read('mate-record')); // Marca histórica, sin modo conocido.
const records=Object.fromEntries(difficulties.map(d=>[d.id,scoreOf(read('mate-best-'+d.id))]));
let streak=0,longest=0,newBest=false;
function grade(n){
 if(n===7250)return 'Leyenda de la Mate de Luna';
 if(n>=6750)return 'Maestro del cruce';
 if(n>=6000)return 'Changuito ligero';
 if(n>=5000)return 'Llegaste de casualidad';
 return 'Repulgue comió de lo lindo'
}
function readSave(){
 const a=read(keySave);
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
  rule:difficulties.find(d=>d.id===a.rule)?.id||difficulty.id,
  streak:chain,longest:Math.min(25,Math.max(chain,natural(a.longest)))}
}
let saved=readSave(),trial=null;
sound=read('mate-audio')!==false;
music=read('mate-music')!==false;effects=read('mate-fx')!==false;
function checkpoint(active=true){
 if(trial)return;
 const g=active?board:null;
 const bonus=!!g?.bonus;
 saved={version:2,rule:runRule.id,food:active?food:-1,cleared,done:bonus?31:g?.done||0,
  points,seconds,totalHits,eaten,streak,longest,bonus,bonusWon:bonus&&g.complete,
  misses:g?.misses||0,health:g?.health??12,safe:g?.safe??8,spawn:g?.spawn??10};
 write(keySave,saved)
}
function saveCrossing(){
 if(mode==='play'||(mode==='pause'&&pausedFrom==='play'))checkpoint()
}
function unlock(){
 if(!sound||!window.AudioContext)return;
 if(!audioCtx){
  audioCtx=new AudioContext();
  mixer=feriaMusic.create(audioCtx)
 }
 if(audioCtx.state==='suspended')audioCtx.resume()
}
function fx(kind){
 if(sound&&effects&&mixer)mixer.play(kind,mode==='dialog'?story[page][1]:'')
}
function audioState(){
 const tag=mode==='dialog'?sceneTag():'';
 const finale=mode==='dialog'&&story===ending;
 const gag=mode==='play'&&board?.incident;
 const inGame=['intro','play','delivered'].includes(mode);
 let theme=stage===4?'tormenta':stage>=2?'apuro':'calle';
 if(mode==='credits')theme='final';
 else if(mode==='pause'||(finale&&tag!=='vuelta'))theme='';
 else if(inGame&&board?.bonus)theme='yapa';
 else if(!inGame&&(!tag||story===prologue||tag==='antes'))theme='casa';
 const quiet=gag||['cofia','jugo','gota','reposera','vaso','doble'].includes(tag);
 const hush=mode==='dialog'&&['fuego','cata','fideo','nombre'].includes(tag);
 const volume=hush?0:quiet?.12:mode==='dialog'?.37:mode==='delivered'?.4:mode==='intro'?.62:.81;
 return {theme,volume,sounds:sound&&effects,music:sound&&music,
  raining:stage===4&&(mode==='dialog'||mode==='credits'||inGame)&&tag!=='antes'&&tag!=='botón'}
}
function toggleSound(which='all'){
 if(which==='all'){
  if(!sound||(!music&&!effects)){
   sound=true;if(!music&&!effects)music=effects=true
  }else sound=false
 }else{
  if(which==='music')music=!(sound&&music);
  if(which==='effects')effects=!(sound&&effects);
  if(!sound)sound=true
 }
 write('mate-audio',sound);write('mate-music',music);write('mate-fx',effects);
 unlock();if(mixer)mixer.sync(audioState());fx('yes')
}
const pressed=new Set();
const touchMedia=window.matchMedia?.('(pointer:coarse), (max-width:700px)');
const touchUI=()=>!!touchMedia?.matches;
const portraitUI=()=>touchUI()&&window.innerHeight>window.innerWidth;
function clearKeys(){held=queued='';pressed.clear();pointers.clear()}
function change(name,wipe=true){
 mode=name;age=0;focus=0;buttons=[];clearKeys();repeat=0;point.x=-1;
 if(wipe)transition=.27;
 reader.textContent=({title:'Cruzando la Mate de Luna. Modo '+difficulty.name,options:'Opciones de dificultad. Modo '+difficulty.name,practice:'Probar niveles',result:'Prueba terminada',choose:'Elegí una comida',intro:hints[board?.food],play:'Cruzá hasta un puesto con flecha',dialog:story[page]?.[2],pause:'Pausa',credits:'Fin',help:'Cómo jugar'})[name]||''
}
function sceneTag(){return story[page]?.[0]}
function lineAge(){return age-(textDelays[sceneTag()]||0)}
function sceneCues(from,to){
 const beat=sceneBeats[sceneTag()];
 if(!beat)return;
 for(let i=1;i<beat.length;i++){
  const [when,sound]=beat[i];
  if(from<when&&when<=to)fx(sound)
 }
}
function advanceDialog(){
 const tag=sceneTag();
 // Incluso si apurás el final, primero se ve la mano en el botón.
 const stop=tag==='botón'&&age<.92 ? .92 : sceneBeats[tag]?.[0]||0;
 if(age<stop){
  sceneCues(age,stop);age=stop;revealed=true
 }else if(!revealed&&lineAge()*39<story[page][2].length)revealed=true;
 else turnPage()
}
function cut(scenes,after){
 story=scenes;page=0;revealed=false;nextStory=after;change('dialog');fx('talk')
}
function turnPage(){
 if(page+1>=story.length){nextStory();return}
 page++;age=0;revealed=false;reader.textContent=story[page][2]||'La abuela aprieta el botón del semáforo.';
 if(!textDelays[sceneTag()]&&!['botón','fideo'].includes(sceneTag()))fx('talk')
}
function selectMenu(){
 stage=countBits(cleared);
 change('choose');
 focus=foods.slice(0,5).findIndex((_,i)=>!(cleared&(1<<i)))
}
function newGame(){
 runRule=difficulty;streak=longest=0;newBest=false;
 eaten=food=cleared=stage=points=totalHits=seconds=0;board=null;saved=null;write(keySave,null);
 cut(prologue,selectMenu)
}
function continueGame(){
 const state=saved;
 ({food,cleared,points,totalHits,seconds,eaten,streak,longest}=state);
 runRule=difficultyFor(state.rule);stage=countBits(cleared);newBest=false;
 if(food===-1)selectMenu();
 else if(state.bonusWon)cut(afterBonus[food],finishFood);
 else if(state.bonus)startRound(food===0?5:6,0,state);
 else if(state.done===31)foodScene();
 else startRound(food,state.done,state)
}
function startRound(n,done=0,resume=null){
 if(n<5)food=n;
 const rules=trial?difficulties[trial.rule]:runRule;
 board=new Crossing(stage,n,done,eaten,rules.id);
 if(resume){
  board.misses=resume.misses;board.health=resume.health;
  board.row=board.safe=resume.safe;board.col=board.spawn=resume.spawn
 }
 board.tick(0);checkpoint();
 if(trial&&n<5)beginPlay();else change('intro')
}
function openPractice(){
 if(!trial)trial={level:4,rule:difficulties.indexOf(difficulty),dish:0,elapsed:0};
 board=null;story=[];nextStory=null;
 change('practice')
}
function chooseTrial(row,dir){
 const key=['level','rule','dish'][row];
 const size=[stageNames.length,difficulties.length,5][row];
 trial[key]=(trial[key]+dir+size)%size;
 focus=row;
 reader.textContent=trialSummary()
}
function trialSummary(){
 return 'Nivel '+(trial.level+1)+' · '+difficulties[trial.rule].name+' · '+names[trial.dish]
}
function runTrial(){
 stage=trial.level;streak=longest=0;
 trial.elapsed=0;
 eaten=cleared=points=totalHits=seconds=0;
 startRound(trial.dish)
}
function foodScene(){cut(tales[food],()=>{
 if(food===0||food===2)startRound(food===0?5:6);
 else finishFood()
})}
function finishFood(){
 if(trial){change('result');return}
 cleared|=1<<food;
 if(cleared===31){
  cut(ending,()=>{
   newBest=points>records[runRule.id];
   if(newBest){records[runRule.id]=points;write('mate-best-'+runRule.id,points)}
   saved=null;write(keySave,null);
   change('credits')
  })
 }else{checkpoint(false);selectMenu()}
}
function beginPlay(){
 board.events.length=0;grace=.12;change('play')
}
function delivered(){
 if(board.bonus){cut(afterBonus[food],finishFood);return}
 if(board.done===31)foodScene();
 else{board.next();change('play',false);grace=.2}
}
function pause(){
 if(mode==='pause'){mode=pausedFrom;age=pausedAge;held=queued='';focus=pausedFocus;buttons=[];transition=0;return}
 if(!['play','intro','choose','dialog','delivered'].includes(mode))return;
 saveCrossing();pausedFrom=mode;pausedAge=age;pausedFocus=focus;change('pause',false)
}
function goHome(){saveCrossing();trial=null;change('title');board=null;story=[];nextStory=null}
function cycle(dir){
 const max=mode==='title'?(saved?5:4):mode==='options'?difficulties.length+1:mode==='choose'?5:mode==='pause'?(trial?5:4):mode==='confirm'?2:mode==='practice'?5:mode==='result'?3:0;
 if(!max)return;
 do{focus=(focus+dir+max)%max}while(mode==='choose'&&(cleared&(1<<focus)));fx('tick')
}
function command(n=focus){
 if(mode==='title'){
  if(saved&&n===0)continueGame();
  else if(n===(saved?1:0)){if(saved)change('confirm');else newGame()}
  else if(n===(saved?2:1))openPractice();
  else if(n===(saved?3:2)){change('options');focus=difficulties.indexOf(difficulty)}
  else change('help')
 }else if(mode==='practice'){
  if(n===4)goHome();else runTrial()
 }else if(mode==='result'){
  if(n===0)openPractice();else if(n===1)runTrial();else goHome()
 }else if(mode==='options'){
  if(difficulties[n]){
   difficulty=difficulties[n];
   write('mate-difficulty',difficulty.id)
  }
  goHome()
 }else if(mode==='help')goHome();
 else if(mode==='confirm'){if(n===1)newGame();else goHome()}
 else if(mode==='choose'){
  if(n>=0&&n<5&&!(cleared&(1<<n))){
   food=n;
   if(stage)cut(interludes[stage],()=>startRound(n));
   else startRound(n)
  }
 }
 else if(mode==='intro')beginPlay();
 else if(mode==='dialog'&&age>.1)advanceDialog();
 else if(mode==='pause'){
  if(!n)pause();
  else if(trial&&n===1)openPractice();
  else if(trial&&n===2)runTrial();
  else if(n===(trial?3:1))toggleSound('music');
  else if(n===(trial?4:2))toggleSound('effects');
  else goHome()
 }else if(mode==='delivered'&&age>.24)delivered();
 else if(mode==='credits'&&age>5.8)goHome()
}
const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
function keydown(key){
 unlock();
 if(key==='m'||key==='M'){toggleSound();return}
 if(key==='n'||key==='N'){toggleSound('music');return}
 if(key==='f'||key==='F'){toggleSound('effects');return}
 if(key==='Escape'||key==='p'||key==='P'){
  if(['help','confirm','options','practice'].includes(mode))goHome();
  else if(mode==='result')openPractice();else pause();
  return
 }
 if(mode==='practice'&&/^[1-5]$/.test(key)){
  trial.level=Number(key)-1;focus=0;reader.textContent=trialSummary();fx('tick');return
 }
 if(arrows[key]){
   if(mode==='play'){if(!board.incident&&!(board.lock>0&&board.splat)){pressed.delete(key);pressed.add(key);held=queued=key;repeat=0}}
   else if(mode==='practice'&&focus<3&&arrows[key][0]){
    chooseTrial(focus,arrows[key][0]);fx('tick')
   }
   else cycle(key==='ArrowUp'||key==='ArrowLeft'?-1:1);
   return
 }
 if([' ','Enter'].includes(key)){
  if(mode==='play'&&board.rules.walk&&board.row===0&&!board.moving){board.movement(0,-1);return}
  if(mode!=='play'){if(mode!=='dialog')fx('yes');command()}
 }
}
function keyup(key){pressed.delete(key);if(held===key)held=[...pressed].at(-1)||''}
function normalized(k){return ({w:'ArrowUp',a:'ArrowLeft',s:'ArrowDown',d:'ArrowRight'})[k.toLowerCase()]||k}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.target?.closest?.('#mobile button')&&['Enter',' '].includes(e.key))return;
 const k=normalized(e.key);
 if(arrows[k]||[' ','Enter','Escape','p','P','m','M','n','N','f','F'].includes(k)||(mode==='practice'&&/^[1-5]$/.test(k))){
  e.preventDefault();if(!e.repeat)keydown(k)
 }
});
window.addEventListener('keyup',e=>keyup(normalized(e.key)));
function focusLost(){clearKeys();if(mode==='play')pause();if(audioCtx)audioCtx.suspend()}
window.addEventListener('blur',focusLost);
window.addEventListener('pagehide',saveCrossing);
document.addEventListener('visibilitychange',()=>{if(document.hidden)focusLost()});
function mouseAt(e){
 const b=canvas.getBoundingClientRect();
 return {x:(e.clientX-b.left)*512/b.width,y:(e.clientY-b.top)*336/b.height}
}
function over(x,y,w,h,p=point){return p.x>=x&&p.y>=y&&p.x<x+w&&p.y<y+h}
function targetAt(p){return buttons.slice().reverse().find(b=>over(b.x,b.y,b.w,b.h,p))}
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 point=mouseAt(e);const button=targetAt(point);
 canvas.style.cursor=button||mode==='dialog'?'pointer':'default';
 if(button?.index>=0&&focus!==button.index){focus=button.index;fx('tick')}
});
canvas.addEventListener('pointerleave',()=>point.x=-1);
// Cada contacto mantiene su dirección. Soltar la última tecla recupera la anterior.
const pointers=new Map();
function touchKey(e,key){
 const old=pointers.get(e.pointerId);
 if(old===key)return;
 if(old){pointers.delete(e.pointerId);if(![...pointers.values()].includes(old))keyup(old)}
 if(key){pointers.set(e.pointerId,key);keydown(key)}
}
function releaseTap(e){touchKey(e,'')}
function dragKey(e){
 const el=document.elementFromPoint(e.clientX,e.clientY);
 if(arrows[el?.dataset?.key])return el.dataset.key;
 const b=document.querySelector('#pad').getBoundingClientRect();
 const dx=(e.clientX-b.left)/b.width-.5,dy=(e.clientY-b.top)/b.height-.5;
 if(Math.max(Math.abs(dx),Math.abs(dy))>.55||Math.hypot(dx,dy)<.12)return '';
 return Math.abs(dy)>Math.abs(dx)?(dy<0?'ArrowUp':'ArrowDown'):(dx<0?'ArrowLeft':'ArrowRight')
}
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();unlock();canvas.focus({preventScroll:true});
 const p=mouseAt(e),b=targetAt(p);
 if(b){if(mode!=='dialog')fx('yes');b.action();return}
 if(['dialog','credits','delivered'].includes(mode))command();
 else if(mode==='play'){
  const dx=p.x-board.x,dy=p.y-board.y;
  touchKey(e,Math.abs(dy)>=Math.abs(dx)?(dy<0?'ArrowUp':'ArrowDown'):(dx<0?'ArrowLeft':'ArrowRight'));
  canvas.setPointerCapture(e.pointerId)
 }
});
for(const el of [canvas,...document.querySelectorAll('nav button')]){
 for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,releaseTap)
}
for(const el of document.querySelectorAll('nav button')){
 el.addEventListener('pointerdown',e=>{
  e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('on');touchKey(e,el.dataset.key)
 });
 el.addEventListener('pointermove',e=>{
  if(arrows[el.dataset.key]&&el.hasPointerCapture(e.pointerId)&&mode==='play'){
   touchKey(e,dragKey(e));
   for(const b of document.querySelectorAll('#pad button'))b.classList.toggle('on',[...pointers.values()].includes(b.dataset.key))
  }
 });
 el.addEventListener('lostpointercapture',()=>{
  el.classList.remove('on');
  for(const b of document.querySelectorAll('#pad button'))b.classList.toggle('on',[...pointers.values()].includes(b.dataset.key))
 })
}
function addButton(x,y,w,h,action,index=-1){buttons.push({x,y,w,h,action,index})}
function button(label,x,y,w,i,small=false,act=()=>command(i),force=false){
 const selected=force||i===focus,h=small?24:31;
 const left=x-w/2;
 addButton(left,y,w,h+3,act,i);
 box(left,y+3,w,h,ink,ink,3);
 box(left,y,w,h,selected?'#dc773d':'#443960',ink,3);
 rect(left+3,y+3,w-6,h-9,selected?gold:navy);
 rect(left+4,y+3,w-8,2,selected?'#fff1ae':'#695583');
 const s=small?1:2;
 print(label,x,y+(small?8:8),s,selected?ink:white);
 if(selected){
  const k=left+10+round(sin(t*6)*2);
  for(let a=0;a<5;a++)rect(k+a,y+floor(h/2)-5+a,1,9-2*a,ink)
 }
}
function soundButton(x=475,y=7,sz=22){
 const c=sound&&(music||effects)?white:'#aa98a9';
 box(x,y,sz,sz,ink,ink,3);
 rect(x+4,y+9,4,5,c);for(let i=0;i<4;i++)rect(x+7+i,y+9-i,1,5+2*i,c);
 if(sound&&(music||effects)){rect(x+13,y+9,2,5,c);rect(x+16,y+7,1,9,c)}
 else{line(x+13,y+8,x+17,y+13,coral);line(x+13,y+13,x+17,y+8,coral)}
 if(touchUI()){const d=x===447?5:9;addButton(x-d,y-d,sz+2*d,sz+2*d,toggleSound)}
 else addButton(x,y,sz,sz,toggleSound)
}
function title(){
 cover();if(portraitUI())return;
 let y=saved?172:189;
 box(204,y-21,104,17,ink,ink,2);
 print((saved?'SEGUIR ':'MODO ')+(saved?difficultyFor(saved.rule):difficulty).name,256,y-16,1,mint);
 if(saved){button('CONTINUAR',256,y,164,0);y+=36}
 button(saved?'NUEVA PARTIDA':'JUGAR',256,y,164,saved?1:0,!!saved);y+=saved?28:38;
 button('PROBAR NIVELES',256,y,164,saved?2:1,true);
 button('OPCIONES',256,y+29,164,saved?3:2,true);
 button('CÓMO JUGAR',256,y+58,164,saved?4:3,true);
 soundButton(481,6);
 const id=saved?.rule||difficulty.id;
 print(records[id]?'RÉCORD  '+records[id]+' PTS':record?'RÉCORD ANTERIOR  '+record+' PTS':touchUI()?'CRUCETA  +  A':'FLECHAS  +  ENTER',256,321,1,white,'center',2)
}
function optionsScreen(){
 cover();shade(.65);card(34,11,444,310,mint);
 print('OPCIONES',256,29,3,gold,'center',2);
 print('ELEGÍ LA DIFICULTAD',256,60,1,white);
 difficulties.forEach((d,i)=>{
  const y=77+i*55,active=i===focus,chosen=d===difficulty;
  const fg=active?ink:white;
  box(56,y,400,49,active?gold:ink,chosen?mint:ink,2);
  if(active)print('>',68,y+9,2,ink,'left');
  print(d.name,87,y+9,2,fg,'left');
  print(d.description,87,y+32,1,fg,'left');
  if(records[d.id])print(records[d.id]+' PTS',195,y+13,1,fg,'left');
  else if(chosen)print('ACTUAL',195,y+13,1,active?navy:mint,'left');
  // Vista previa de los cinco accesos y la vereda.
  const x=356;
  rect(x-75,y+22,151,2,active?'#c07a3c':'#705880');
  for(const col of d.stops){
   const cx=x+(col-10)*7;
   rect(cx-5,y+15,11,7,white);
   rect(cx-7,y+12,15,5,coral);
   for(let n=-1;n<=1;n++)rect(cx-1+n*5,y+12,2,5,white);
   rect(cx-2,y+18,5,5,navy)
  }
  if(d.walk)rect(x-75,y+25,151,2,active?'#167579':mint)
  addButton(56,y,400,49,()=>command(i),i)
 });
 print('PARA PARTIDAS NUEVAS · LA GUARDADA CONSERVA SU MODO',256,247,1,mint);
 button('VOLVER',256,269,158,difficulties.length)
}
function clockText(time){
 const seconds=Math.floor(time+1e-6);
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
function practiceScreen(){
 cover();shade(.64);card(32,9,448,315,mint);
 print('PROBAR NIVELES',256,26,3,gold,'center',2);
 print('NO CAMBIA TU PARTIDA NI TU RÉCORD',256,56,1,white);
 const choices=[
  ['NIVEL '+(trial.level+1)+' / 5',stageNames[trial.level]],
  ['DIFICULTAD',difficulties[trial.rule].name],
  ['COMIDA',names[trial.dish]]
 ];
 choices.forEach(([label,value],i)=>{
  const y=73+i*50,selected=i===focus,fg=selected?gold:white;
  box(54,y,404,45,ink,selected?gold:'#514975',2);
  print(label,256,y+8,1,selected?gold:mint);
  print(value,256,y+21,2,white);
  if(i===2)meal(trial.dish,154,y+34,1);
  if(i===1){
   for(const col of difficulties[trial.rule].stops)rect(138+(col-2)*2,y+23,4,7,mint)
  }
  for(const dx of [-1,1]){
   const x=256+dx*177;
   box(x-19,y+4,38,37,selected?'#543e52':navy,ink,1);
   for(let k=0;k<=7;k++)rect(x+dx*(5-k),y+21-k,3,2*k+3,fg)
  }
  addButton(54,y,55,45,()=>chooseTrial(i,-1),i);
  addButton(109,y,349,45,()=>chooseTrial(i,1),i)
 });
 print(touchUI()?'TOCÁ LAS FLECHAS Y DESPUÉS PROBAR':'IZQ / DER PARA CAMBIAR   ·   ENTER PARA JUGAR',256,230,1,mint);
 button('PROBAR',256,247,187,3,false,()=>runTrial(),focus<3);
 button('VOLVER',256,286,187,4,true)
}
function practiceResult(){
 paintCrossing(board);shade(.68);card(57,27,398,282,mint);
 print('PRUEBA COMPLETA',256,48,2,gold);
 print(trialSummary(),256,76,1,white);
 [['CRUCES',clockText(seconds)],['TOTAL',clockText(trial.elapsed)],['GOLPES',String(totalHits)]].forEach(([label,value],i)=>{
  const x=146+i*110;
  print(label,x,102,1,mint);print(value,x,119,2,white)
 });
 print('TOTAL CON DIÁLOGOS Y ENTREGAS, SIN PAUSAS',256,149,1,white);
 button('CAMBIAR NIVEL',256,171,248,0);
 button('REPETIR',256,213,248,1);
 button('IR AL INICIO',256,255,248,2)
}
function chalkboard(){
 kitchen();shade(.48);
 const f=focus;
 card(51,17,410,300,'#feaa58','#124450');
 rect(58,24,396,286,'#154a48');
 print('PEDIDOS DE HOY',256,39,3,white,'center',2);
 print('NIVEL '+(stage+1)+' / 5   ·   '+stageNames[stage],256,73,1,gold);
 for(let i=0;i<5;i++){
  const y=91+i*34,done=cleared&(1<<i);
  if(i===f){box(78,y,356,31,gold,ink,2);print('>',92,y+9,2,ink)}
  const color=i===f?ink:done?'#86aaa0':white;
  meal(i,126,y+25,1);print(names[i],153,y+9,2,color,'left');
  print(done?'5/5':'0/5',390,y+9,2,color,'center');
  if(done)rect(148,y+14,163,2,'#ef917a');
  else addButton(78,y,356,32,()=>command(i),i)
 }
 print('¿QUÉ LLEVAMOS, CHANGO?',256,274,2,mint);
 print('ELEGÍ UNA COMIDA',256,298,1,white);
 soundButton()
}
function hazardTip(level){
 return level===3?'El signo de alerta anuncia naranjas.':level===4?'Esquivá los charcos grandes.':''
}
function helpScreen(){
 cover();shade(.66);card(28,12,456,310,mint);
 print('CÓMO JUGAR',256,29,3,gold);
 const rows=[
  ['01',touchUI()?'Usá la cruceta o tocá el tablero.':'Usá flechas o WASD para cruzar.'],
  ['02','Esperá en la platabanda. Mirá las flechas de los bordes.'],
  ['03',difficulty.walk?'Caminá por la vereda del parque y subí frente al puesto.':'Entrá al puesto con flecha desde el último carril.'],
  ['04','¡Cuidado con las naranjas y los charcos grandes!']
 ];
 rows.forEach(([id,line],i)=>{
  const y=70+i*46;
  print(id,53,y,2,mint,'left');words(line,97,y,366,2,white,'left',4)
 });
 print(touchUI()?'II  PAUSA     A  ACEPTAR':'ESC  PAUSA     M  SONIDO     ENTER  ACEPTAR',256,256,1,mint);
 button('VOLVER',256,272,162,0)
}
function intro(){
 paintCrossing(board);if(portraitUI())return;
 shade(.66);card(41,43,430,250,board.bonus?mint:gold);
 const f=board.food;
 print((board.bonus?'LA YAPA':'NIVEL '+(stage+1)+' / 5')+'  ·  '+board.rules.name,256,62,1,mint);
 print(board.bonus?names[f]:stageNames[stage],256,84,3,white,'center',2);
 meal(f,256,157+round(sin(t*5)*2),3);
 print(board.bonus?'LLEGÁ AL PARQUE':names[f]+' · '+countBits(board.done)+'/5',256,162,2,swatches[f]);
 if(!board.bonus)print(board.rules.walk?'CAMINÁ POR LA VEREDA Y SUBÍ FRENTE A UNA FLECHA.':'ENTRÁ DIRECTO DESDE EL ÚLTIMO CARRIL A UNA FLECHA.',256,181,1,mint);
 words(hints[f],256,board.bonus?184:194,396,2,white,'center',4);
 if(!board.bonus&&stage>=3)print(hazardTip(stage),256,234,1,gold);
 button('CRUZAR',256,248,160,0)
}
function drawDialog(){
 const [tag,speaker,sentence]=story[page];
 sceneArt(tag,age,food,stage);
 if(portraitUI())return;
 if(tag==='botón'){soundButton();return}
 card(13,239,486,87,white,ink);
 if(speaker){
  const w=width(speaker)+22;
  box(30,229,w,20,gold,ink,2);print(speaker,41,236,1,ink,'left')
 }
 const n=revealed?sentence.length:Math.max(0,Math.min(sentence.length,Math.floor(lineAge()*39)+1));
 // Ajustar el renglón con la frase entera evita que una palabra salte al escribirse.
 let line='',offset=0,y=257;
 for(const word of sentence.split(' ')){
  if(line&&width(line+' '+word,2)>444){
   print(line.slice(0,Math.max(0,n-offset)),34,y,2,white,'left');
   offset+=line.length+1;line='';y+=20
  }
  line+=(line?' ':'')+word
 }
 print(line.slice(0,Math.max(0,n-offset)),34,y,2,white,'left');
 const ready=n===sentence.length&&age>=(sceneBeats[tag]?.[0]||0);
 if(ready&&sin(t*6)>-.4)print('>',473,299,2,gold);
 print((touchUI()?'A':'ENTER')+(ready?' · SEGUIR':' · VER TODO'),411,306,1,mint);
 soundButton()
}
function drawGame(){
 paintCrossing(board);if(portraitUI())return;
 soundButton(447,1);
 rect(484,7,4,13,white);rect(492,7,4,13,white);addButton(474,0,38,touchUI()?37:27,pause)
}
function delivery(){
 if(!board.bonus&&countBits(board.done)===1){
  arrival(board,age);return
 }
 paintCrossing(board);shade(.28);
 for(let a=0;a<35;a++){
  const x=board.x+Math.cos(a*4.72)*age*105;
  const y=71+sin(a*4.72)*age*118+age*age*109;
  rect(x,y,3,4,[mint,gold,coral,white][a%4])
 }
 const index=board.stops.indexOf(board.col);
 const quips=[
   ['¡Todavía queman!','¡Llegaron las doce!','¡Ni una menos!','¡Mirá lo que es ese juguito!','¡De matambre, como en casa!'],
   ['¡Bien heladita!','¡Una para el calor!','¡Me pintó la lengua!','¡Me congelé!','¡Otra de frutilla!'],
   ['¿Es con todo?','¡Más mayonesa!','¡Qué belleza!','¡Uno sin tomate!','¿Es para compartir?'],
   ['¿Dulce o salada?','¡Mirá ese choclo!','¡Calentita!','¡Pesaba la olla!','¿Y el quesito?'],
   ['¡Uno con mostaza!','¡Pasame la servilleta!','¡Mirá qué largo!','¡Hay fila, che!','¡Cuidado con el perro!']
 ];
 card(78,119,356,98,mint);
 print(board.bonus?'¡LLEGASTE!':'¡ENTREGADO! '+countBits(board.done)+'/5',256,136,2,white);
 let reply=board.bonus?'¡QUÉ MANERA DE CRUZAR!':quips[food][index];
 if(board.food===0&&board.health<12){
  reply=board.health===11?'¿Once? ¡Repulgue!':'¡El perro ya cenó!';
   dog(256,117,2,true)
 }
 print(reply,256,163,2,gold);
 print('+'+board.award+' PTS'+(!board.bonus&&streak>=3?'  ·  RACHA DE '+streak:''),256,192,1,mint)
}
function drawPause(){
 if(board)paintCrossing(board);else kitchen();
 if(trial){
  shade();card(74,19,364,297,mint);
  print('PRUEBA EN PAUSA',256,40,2,gold);
  print(trialSummary(),256,67,1,white);
  print('CRUCES  '+clockText(seconds)+'   ·   TOTAL  '+clockText(trial.elapsed),256,83,1,mint);
  ['SEGUIR','CAMBIAR NIVEL','REPETIR','MÚSICA   '+(sound&&music?'SÍ':'NO'),'EFECTOS  '+(sound&&effects?'SÍ':'NO')].forEach((label,i)=>button(label,256,103+i*40,258,i));
  return
 }
 shade();card(85,32,342,273);
 print('PAUSA',256,52,3,gold);print(runRule.name+'   ·   '+points+' PTS   ·   '+totalHits+' GOLPES',256,86,1,mint);
 button('SEGUIR',256,106,255,0);
 button('MÚSICA   '+(sound&&music?'SÍ':'NO'),256,147,255,1);
 button('EFECTOS  '+(sound&&effects?'SÍ':'NO'),256,188,255,2);
 button('IR AL INICIO',256,229,255,3);
 print('RACHA  '+streak+'   ·   MEJOR RACHA  '+longest+'   ·   '+clockText(seconds),256,279,1,mint)
}
function credits(){
 drawFinalScene(age,true);
 box(13,17,212,143,ink,ink,3);
 print(age>=5.8?'FIN':'LA FERIA',119,age>=5.8?32:37,age>=5.8?4:3,gold);
 print(runRule.name+'  ·  25 PEDIDOS',119,74,1,white);print(points+' PTS',119,92,2,mint);
 print(newBest?'¡NUEVO RÉCORD!':'RÉCORD  '+records[runRule.id],119,115,1,gold);
 print(Math.floor(seconds/60)+' MIN  '+floor(seconds%60)+' S   ·   '+totalHits+' GOLPES',119,132,1,white);
 const lines=['UNA HISTORIA DE TUCUMÁN','PROTAGONISTA   VOS','COCINA   LA ABUELA','TRÁNSITO   REPULGUE',eaten?'REPULGUE SE COMIÓ '+eaten:'¡NO PERDISTE NI UNA EMPANADA!','GRACIAS POR JUGAR'];
 box(12,263,488,57,ink,ink,3);
 print(lines[Math.min(lines.length-1,floor(age/2.3))],256,275,2,white);
 if(age>=5.8){
  box(13,164,212,51,navy,ink,3);print(grade(points),119,175,1,gold);
  print('MEJOR RACHA  '+longest,119,195,1,mint)
 }
 if(age>=11.5)print(touchUI()?'TOCÁ PARA VOLVER':'ENTER PARA VOLVER',256,302,1,gold)
 if(age<.52)shade(1-age/.52)
}
function draw(){
 buttons=[];
 if(typeof syncMobile==='function'&&portraitUI()&&!['play','delivered','title','dialog','credits','intro'].includes(mode)){
  syncMobile();return
 }
 if(mode==='title')title();
 if(mode==='options')optionsScreen();
 if(mode==='practice')practiceScreen();
 if(mode==='result')practiceResult();
 if(mode==='choose')chalkboard();
 if(mode==='intro')intro();
 if(mode==='play')drawGame();
 if(mode==='dialog')drawDialog();
 if(mode==='delivered')delivery();
 if(mode==='pause')drawPause();
 if(mode==='help')helpScreen();
 if(mode==='credits')credits();
 if(mode==='confirm'){
  cover();shade(.6);card(66,89,380,162);
  print('¿BORRAR EL PROGRESO?',256,117,2,white);
  button('VOLVER',256,153,221,0);button('EMPEZAR DE CERO',256,196,221,1)
 }
 if(typeof syncMobile==='function')syncMobile();
 if(transition>0){
  const k=transition/.27;
  for(let i=0;i<21;i++)rect(0,i*16,512*Math.min(1,k*(1+i%3*.35)),16,ink)
 }
}
function update(dt){
 const old=age;age+=dt;transition=Math.max(0,transition-dt);
 if(trial&&mode!=='practice'&&mode!=='pause'&&mode!=='result')trial.elapsed+=dt;
 if(mode!=='pause')t+=dt;
 if(mode==='dialog'){
  const tag=sceneTag(),line=story[page][2];
  if(!revealed&&lineAge()>=0&&lineAge()<line.length/39&&floor(old*9)!==floor(age*9)&&tag!=='botón'&&tag!=='fideo')fx('talk');
  sceneCues(old,age);
  if(tag==='botón'&&age>=closeUpAt+3)turnPage()
 }
 if(mode==='credits'&&old<2.3&&age>=2.3)fx('signal');
 if(mode==='credits'&&old<2.6&&age>=2.6)fx('dog');
 if(mode==='delivered'&&age>=2.1)delivered();
 if(mode!=='play')return;
 seconds+=dt;repeat-=dt;grace-=dt;
 if((queued||held)&&grace<=0&&repeat<=0&&!board.moving&&board.lock<=0){
  board.movement(...arrows[queued||held]);queued='';repeat=.24
 }
 board.tick(dt);
 for(const a of board.events){if(a==='hit'){clearKeys();totalHits++;eaten=board.eaten;checkpoint();reader.textContent=board.incident?'Una empanada sale volando y Repulgue se la come.':board.message}else if(a==='safe')checkpoint();fx(a)}
 board.events.length=0;
 for(const car of board.cars){
  const eta=board.entersIn(car);
  if(!board.incident&&car.type==='moto'&&eta<=.7&&eta>.7-dt&&Math.abs(car.r-board.row)<=2)fx('motor')
 }
 if(board.complete){
  board.award=board.bonus?500:Math.max(50,250-25*board.misses);
  if(!board.bonus){streak=board.misses?0:streak+1;longest=Math.max(longest,streak)}
  points+=board.award;board.misses=0;
  checkpoint();change('delivered',false)
 }
}
let prev=performance.now(),acc=0;
function frame(now){
 acc+=Math.min(.1,(now-prev)/1000);prev=now;
 while(acc>=1/60){update(1/60);acc-=1/60}
 if(mixer)mixer.sync(audioState());
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
