'use strict';
// La cruceta y las entradas de teclado comparten la lógica del juego. En vertical
// los menús y el diálogo se leen a tamaño de pantalla sin deformar la avenida.
const mobile=document.querySelector('#mobile'),cabinet=document.querySelector('main');
let lastPanel='';
function syncMobile(){
 if(!portraitUI()){
  if(lastPanel){mobile.replaceChildren();lastPanel='';delete cabinet.dataset.view}
  return
 }
 const tag=mode==='dialog'?sceneTag():'';
 const view=tag==='botón'?'cine':mode;
 const key=[view,stage,food,page,tag,mode==='dialog'?story[page][2]:'',
  trial?.rule,trial?.dish,trial?.level,sound,music,effects,difficulty.id,gameStore.saved?.done,saveNotice,
  mode==='credits'?Math.min(5,floor(age/2.3))+'-'+(age>5.8):'',
  mode==='play'?board.msgTime>0?board.message:board.done:''].join('|');
 if(lastPanel!==key){
  lastPanel=key;cabinet.dataset.view=view;mobile.replaceChildren();
  buildPanel(view);
  canvas.setAttribute('aria-label','Cruzando la Mate de Luna. Tocá el tablero o usá la cruceta.');
 }
 if(view==='dialog'){
  const s=story[page][2],n=revealed?s.length:Math.max(0,Math.floor(lineAge()*39)+1);
  const line=mobile.querySelector('.sentence'),text=s.slice(0,n);
  if(line.textContent!==text)line.textContent=text;
  const label=n>=s.length&&age>=(sceneBeats[tag]?.[0]||0)?'Seguir':'Ver todo';
  const next=mobile.querySelector('.next');
  if(next.textContent!==label)next.textContent=label
 }
}
function buildPanel(view){
 function add(type,text,klass='',parent=mobile){
  const node=document.createElement(type);node.className=klass;node.textContent=text;parent.append(node);return node
 }
 function btn(text,action,klass='',parent=mobile){
  const b=add('button',text,klass,parent);
  b.addEventListener('click',()=>{
   if(!b.isConnected)return;
   unlock();if(!['dialog','cine','play'].includes(view)&&action!==toggleSound)fx('yes');
   action();lastPanel='';syncMobile()
  });
  return b
 }
 const choose=(label,n,primary=false)=>btn(label,()=>command(n),primary?'primary':'');
 const back=()=>btn('Volver',goHome,'back');
 const info=text=>add('p',text,'info');
 const head=text=>add('h2',text);
 function audio(){
  const on=sound&&(music||effects);
  const bar=add('div','','bar');
  const b=btn(on?'Sonido · Sí':'Sonido · No',toggleSound,'small',bar);
  b.setAttribute('aria-pressed',String(on));
  return bar
 }
 function actions(){
  const bar=audio();
  btn('Ⅱ  Pausa',pause,'small',bar)
 }
 if(view==='title'){
  const saved=gameStore.saved;
  const rule=saved?difficultyFor(saved.rule):difficulty;
  const bar=audio();
  add('strong',rule.name+(records[rule.id]?' · '+records[rule.id]+' pts':''),'',bar);
  if(saveNotice)info(saveNotice);
  if(saved)choose('Continuar · Nivel '+(countBits(saved.cleared)+1),0,true);
  choose(saved?'Nueva partida':'Jugar',saved?1:0,!saved);
  choose('Probar niveles',saved?2:1);
  const pair=add('div','','bar');
  btn('Opciones',()=>command(saved?3:2),'',pair);
  btn('Cómo jugar',()=>command(saved?4:3),'',pair);
  const hint=add('div','','turn');
  const pet=add('canvas','','',hint);pet.width=23;pet.height=18;
  const dogAtlas=spriteCache['dog:0'];
  if(dogAtlas)pet.getContext('2d').drawImage(dogAtlas,1,1);
  add('span','Girá el celu para ver la avenida más grande.','',hint)
 }else if(view==='options'){
  head('Dificultad');
  difficulties.forEach((d,i)=>{
   const b=choose((d===difficulty?'✓ ':'')+d.name+(records[d.id]?' · '+records[d.id]+' pts':''),i,d===difficulty);
   add('small',d.description,'',b)
  });
  info('Se aplica a partidas nuevas. La guardada conserva su dificultad.');
  if(record)info('Récord anterior sin modo · '+record+' pts');
  back()
 }else if(view==='confirm'){
  head('¿Empezar de nuevo?');info('Se va a borrar la partida guardada.');
  choose('Conservar partida',0,true);choose('Borrar y jugar',1)
 }else if(view==='help'){
  head('Cómo jugar');
  for(const line of ['Tocá el tablero o deslizá el dedo por la cruceta. Mantené para seguir caminando.',
   'Descansá en la platabanda. Las flechas del borde avisan si viene un vehículo.',
   difficulty.walk?'Podés caminar por la vereda del parque. Subí justo frente al puesto.':'Desde el último carril, entrá directo a un puesto con flecha.',
   'El signo de alerta anuncia una naranja. Cuando llueve, esquivá los charcos grandes.'])info(line);
  info('En la calle real, cruzá por la senda con el semáforo a favor.');back()
 }else if(view==='practice'){
  head('Probar niveles');
  info('Tu partida y tus récords quedan a salvo.');
  const values=[(trial.level+1)+' · '+stageNames[trial.level],difficulties[trial.rule].name,names[trial.dish]];
  ['Nivel','Dificultad','Comida'].forEach((label,i)=>{
   const row=add('div','','picker');
   for(const step of [-1,1]){
    const b=btn(step<0?'◀':'▶',()=>chooseTrial(i,step),'',row);
    b.setAttribute('aria-label',label+(step<0?' anterior':' siguiente'));
    if(step<0){const tag=add('div','','',row);add('small',label,'',tag);add('strong',values[i],'',tag)}
   }
  });
  btn('Probar',runTrial,'primary');back()
 }else if(view==='choose'){
  head('Pedidos de hoy');info('Nivel '+(stage+1)+' · '+stageNames[stage]);
  names.slice(0,5).forEach((name,i)=>{
   const done=!!(cleared&(1<<i));choose(name+(done?'  ✓  5/5':''),i,!done&&i===focus).disabled=done
  });actions()
 }else if(view==='intro'){
  head(board.bonus?'La yapa · '+names[board.food]:stageNames[stage]);
  info(board.bonus?'Llegá al parque':names[food]+' · '+board.rules.name+' · '+countBits(board.done)+'/5');
  info(hints[board.food]);
  if(!board.bonus&&stage>=3)info(hazardTip(stage));
  btn('Cruzar',beginPlay,'primary');actions()
 }else if(view==='dialog'||view==='cine'){
  if(view==='dialog'){
   const [tag,speaker]=story[page];add('strong',speaker,'speaker');
   const line=add('p','','sentence');line.onclick=()=>command();
   btn('Seguir',()=>command(),'primary next')
  }else btn('Seguir',()=>command(),'back');
  actions()
 }else if(view==='play'){
  const bar=audio();
  add('strong','N'+(stage+1)+' · '+names[board.food]+(board.bonus?'':' '+countBits(board.done)+'/5'),'',bar);
  info(board.msgTime>0?board.message:'Deslizá el dedo por las flechas o tocá la avenida.')
 }else if(view==='delivered'){
  head(board.bonus?'¡Llegaste!':'Entrega '+countBits(board.done)+' de 5');
  info('+'+board.award+' pts · '+points+' en total'+(streak>=3?' · Racha de '+streak:''));
  btn('Seguir',()=>command(),'primary')
 }else if(view==='pause'){
  head(trial?'Prueba en pausa':'Pausa');
  info(trial?trialSummary():runRule.name+' · '+points+' pts · '+totalHits+' golpes');
  info(trial?'Cruces '+clockText(seconds)+' · Total '+clockText(trial.elapsed):'Racha '+streak+' · Mejor racha '+longest);
  choose('Seguir',0,true);
  if(trial){choose('Cambiar nivel',1);choose('Repetir',2)}
  choose('Música · '+(sound&&music?'Sí':'No'),trial?3:1);
  choose('Efectos · '+(sound&&effects?'Sí':'No'),trial?4:2);
  if(!trial){
   if(gameStore.temporary)info(temporaryNotice);
   choose('Ir al inicio',3)
  }
 }else if(view==='result'){
  head('Prueba completa');info(trialSummary());
  info('Cruces '+clockText(seconds)+' · Total '+clockText(trial.elapsed)+' · '+totalHits+' golpes');
  choose('Cambiar nivel',0,true);choose('Repetir',1);choose('Ir al inicio',2)
 }else if(view==='credits'){
  head(grade(points));info(runRule.name+' · '+points+' pts · '+totalHits+' golpes');
  if(gameStore.temporary)info(pendingNotice);
  info('Mejor racha de entregas sin golpes · '+longest);
  if(age>=11.5)btn('Volver al inicio',goHome,'primary')
 }
}
