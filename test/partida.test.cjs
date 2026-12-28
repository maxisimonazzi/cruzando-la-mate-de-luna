'use strict';
// Ejercita las entradas y la persistencia reales en memoria, sin abrir el navegador.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const sources=['arte','cruce','historia','juego'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8')).join('\n');
function session(store=new Map()){
 const localStorage={setItem:(key,v)=>store.set(key,v),getItem:key=>store.get(key)??null,removeItem:key=>store.delete(key)};
 const stub={addEventListener(){},getContext:()=>({})};
 const context=vm.createContext({window:stub,localStorage,performance,requestAnimationFrame(){},
  document:{...stub,querySelector:()=>stub,querySelectorAll:()=>[]}});
 const run=code=>vm.runInContext(code,context);
 run(sources+ `
 function tickN(n){for(let i=0;i<n;i++)update(1/60)}
 function launch(foodId,rule=1){difficulty=difficulties[rule];newGame();startRound(foodId);beginPlay();tickN(24)}
 function pressTest(k){keydown(k);keyup(k)}
 function sixHits(){
  for(let i=0;i<2500&&totalHits<6;i++){
   if(!board.moving&&board.lock<=0&&board.row===8)pressTest('ArrowUp');
   tickN(1)
  }
 }
 function finishTestDelivery(){board.col=10;board.row=0;board.deliver();tickN(1)}
 `);
 return run
}
for(const exit of ['reload','menu']){
 const store=new Map();let run=session(store);
 run('launch(0);sixHits()');
 assert.equal(run('totalHits'),6);
 const elapsed=run('seconds');
 if(exit==='menu')run('pause();command(3)');
 else run=session(store);
 run('command(0)');
 assert.equal(run('board.misses'),6);assert.equal(run('seconds'),elapsed);
 assert.equal(run('board.health'),6);assert.equal(run('eaten'),6);
 run('beginPlay();finishTestDelivery()');
 assert.equal(run('points'),100);assert.equal(run('totalHits'),6)
}
{
 const run=session();run('launch(3);pause()');
 const state=run('JSON.stringify([board,seconds,points])');
 run('tickN(240)');assert.equal(run('JSON.stringify([board,seconds,points])'),state);
 run("pause();keydown('ArrowRight');pressTest('ArrowUp')");
 assert.equal(run('held'),'ArrowRight');
 run("clearKeys();board.hit('test');tickN(1);pressTest('ArrowRight');tickN(90)");
 assert.equal(run('board.col'),10);assert.equal(run('board.moving'),null);
 run("pressTest('m');pressTest('n')");assert.ok(run('music&&sound&&effects'));
 run("pressTest('f');pressTest('m');pressTest('m')");assert.ok(run('sound&&music&&!effects'))
}
{
 const store=new Map();
 let run=session(store);
 run('launch(1,0);board.row=board.safe=4;board.col=board.spawn=6;pause();command(3);command(3);command(2)');
 run=session(store);run('command(0)');
 assert.equal(run('board.rules.id'),'easy');assert.equal(run('difficulty.id'),'hard');
 assert.equal(run('board.row'),4);assert.equal(run('board.col'),6);
 const prior=JSON.stringify([...store]);
 run('goHome();openPractice();runTrial();sixHits();pause();goHome()');
 assert.equal(JSON.stringify([...store]),prior)
}
{
 const store=new Map();let run=session(store);
 run('launch(2);board.done=31;startRound(6);beginPlay();board.hit("test");tickN(1)');
 run=session(store);run('continueGame()');assert.equal(run('board.food'),6);
 assert.equal(run('totalHits'),1);
 run('beginPlay();finishTestDelivery()');assert.equal(run('points'),500);
 run=session(store);run('continueGame()');
 assert.ok(run('mode==="dialog"&&story===afterBonus[2]&&points===500'))
}
{
 const store=new Map([['mate-luna-1',JSON.stringify({food:0,done:2,cleared:0})],['mate-record','7100']]);
 let run=session(store);run('continueGame()');
 assert.ok(run('board.done===2&&board.health===12&&board.misses===0&&seconds===0&&points===0&&record===7100'));
 for(let i=0;i<3;i++){
  run('launch(4,'+i+');cleared=15;points='+(5000+i*100)+';finishFood();nextStory()');
  assert.equal(store.get('mate-best-'+['easy','normal','hard'][i]),String(5000+i*100))
 }
 assert.equal(store.get('mate-record'),'7100');
 assert.equal(run('grade(7250)'),'Leyenda de la Mate de Luna');
 run('launch(1);finishTestDelivery()');assert.equal(run('streak'),1);
 run('board.next();beginPlay();board.misses=20;board.col=4;board.row=0;board.deliver();tickN(1)');
 assert.equal(run('points'),300);assert.equal(run('streak'),0);assert.equal(run('longest'),1)
}
for(let i=0;i<3;i++){
 const run=session();
 run('launch(1,'+i+');board.row=7;board.cars=[]');
 run('tickN(Math.round(board.rules.ice*60)-1)');assert.equal(run('totalHits'),0);
 run('tickN(2)');assert.equal(run('totalHits'),1)
}
console.log('OK · Guardado, salida, recarga, yapa, pausa, controles, audio, puntuación, racha, modos y práctica.');
