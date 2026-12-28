'use strict';
const prologue=[
 ['cocina','Abuela','Chango, ¿me cruzás un pedidito al parque Avellaneda?'],
 ['cocina','Vos','Sí, abu. ¿A qué puesto?'],
 ['cocina','Abuela','A los cinco.'],
 ['pedidos','Vos','¡Acá hay veinticinco cajas!'],
 ['pedidos','Abuela','Pero me las pidieron todas juntas.'],
 ['socio','Vos','¿Y Repulgue viene a ayudarme?'],
 ['socio','Abuela','Sí. Apenas se te cae algo, él levanta.']
];
// Las claves de tiempo viven dentro de las páginas existentes. Al adelantar
// se muestra el remate de la animación antes de abandonar la página.
const sceneBeats={
 naranjazo:[1.04,[.98,'tick']],charco:[.72,[.27,'splash']],
 socio:[.52,[.42,'dog']],bocina:[.84,[.47,'horn']],doble:[1.38,[.84,'brake']],
 botón:[1.18,[.72,'signal'],[.91,'brake']],cofia:[.42,[.31,'dog']],fideo:[1.03,[.42,'straw']],
 gota:[.62,[.44,'squirt']],fuego:[.7,[.32,'steam']],vaso:[1.24,[.63,'drop']],
 jugo:[.75,[.26,'straw']],reposera:[1.18,[.17,'wind']],nombre:[.46,[.32,'dog']],
 limón:[1.34,[.26,'boing']],botella:[1.34,[.19,'fly']],antes:[1.42,[.25,'tick'],[.82,'tick']],
 cata:[1.23,[.68,'bite'],[1.04,'gulp']]
};
const textDelays={fuego:.54,jugo:.52,cata:1.15,doble:.53,reposera:.46,cofia:.28};
const closeUpAt=1.18;
// Las conversaciones de la avenida siguen al reloj, no al menú.
const interludes=[
 [],
 [['bocina','Abuela','Si escuchás una moto, esperá.'],['feria','Vos','¿A que pase?'],['feria','Abuela','A que pase la otra.']],
 [['feria','Vos','¿No hay un colectivo que me deje ahí enfrente?'],['feria','Puestero','Hace media hora que espero el 12.'],['doble','Puestero','Mirá. Ahora vienen los dos juntos.']],
 [['feria','Abuela','¡Ojo con los naranjos, chango!'],['naranjazo','Vos','¿Por qué? ... Ah. ¿Y si guardamos la reposera?']],
 [['charco','Abuela','Esquivá los charcos grandes. Igual son dos gotitas.'],['reposera','Vos','Ahí va la reposera.']]
];
const tales=[
 [['feria','Puestero','Mirá ese repulgue...'],['nombre','Vos','¿Qué hizo ahora?'],['feria','Puestero','¡El de la empanada, chango! ¿Y el limón?'],['limón','Abuela','¡Atajalo, que ahí va!']],
 [['feria','Achilatero','La última me la guardé para mí.'],['vaso','Achilatero','Che... ¿y el hielo de mi achilata?'],['jugo','Achilatero','¡Juguito de frutilla! ¡Bien fresquito el juguito!']],
 [['feria','Cliente','Te pedí el sánguche con todo.'],['feria','Vos','Tiene huevo, jamón, queso, tomate, lechuga...'],['feria','Cliente','Le falta el picante, amigo.'],['botella','Abuela','Decime cuándo.']],
 [['feria','Puestera','¿Y cómo sabemos cuáles son las dulces?'],['humitas','Abuela','Las dulces tenían dos nuditos. ¿Por qué?'],['antes','Vos, un rato antes','Les desato las chalas. Así les ahorro el trabajo.'],['cata','Vos','Me faltan dos y te digo.']],
 [['feria','Un changuito','¿Me hacés un panchuque sin salchicha?'],['feria','Puestero','Mirá, ya están todos hechos...'],['fideo','Repulgue','¡SLUUURP!'],['cofia','Puestero','Arrancás el lunes. ¡El que sigue!']]
];
const afterBonus=[
 [['limón listo','Puestero','¡Ahora sí!'],['nombre','Vos','Repulgue, te juro que esta vez hablaba de la empanada.']],
 [],
 [['gota','Cliente','¡AHÍ, AHÍ, AHÍ! ¡YA ESTÁ, HERMANO!'],['gota lista','Vos','Era una gotita.'],['fuego','Cliente','¡UNA ACHILATA, POR FAVOR!']]
];
const ending=[
 ['vuelta','Abuela','Muy bien, changuito. Vamos a casa.'],
 ['pregunta','Vos','Abu... ¿y vos cómo cruzaste?'],
 ['botón','',''],
 ['sorpresa','Vos','¿Y ESE BOTÓN ESTABA AHÍ?'],
 ['semáforo','Abuela','Toda la vida, chango.']
];
function sceneArt(tag,age,food,level){
 if(['vuelta','pregunta','botón','sorpresa','semáforo'].includes(tag)){drawFinalScene(age);return}
 const inside=['cocina','pedidos','antes','socio'].includes(tag);
 if(inside)kitchen();else park(level);
 if(inside){
  actor('abuela',392,228,5,true);actor('hero',108,231,5,false);
  if(tag!=='socio')dog(47,235,2);
  const n=tag==='pedidos'?5:tag==='antes'?3:0;
  if(n){
   box(154,190,200,50,'#884344',ink,3);rect(152,189,205,11,'#ea9855');
   for(let row=0;row<n;row++)for(let a=0;a<5;a++){
    const y=191-row*21, x=169+39*a;
    box(x-17,y-8,36,12,'#ec9752',ink,2);
    meal(n===3?3:row,x,y-4);
    if(tag==='antes'){
     const moment=age*11-row*5-a;
     if(moment<=0){
      rect(x-5,y-12,11,2,gold);
      if((row+a)%2===0)rect(x-5,y-15,11,2,gold)
     }else{
      rect(x-5,y-11,10,1,'#6bd270');
      if(moment<2)line(x-5,y-10,x+5+moment*4,y-10+moment*6,gold)
     }
    }
   }
   if(tag==='antes'){box(156,39,192,53,ink,ink,2);print('UN RATO ANTES',252,58,2,gold,'center',2);shade(.1)}
  }else{
   if(tag==='socio'){
    dog(255,235,5,true);
    box(183,89,144,32,ink,gold,2);print('REPULGUE',255,98,2,white);
    if(age>.45)print('♥',300,133,3,coral);
    return
   }
   // Ventilador de pie.
   rect(241,160,8,68,ink);box(213,221,65,10,'#6acccb',ink,2);
   disc(245,153,39,ink);disc(245,153,36,'#51b9c4');
   for(let i=0;i<3;i++){let a=t*7+i*2*Math.PI/3;line(241,149,241+Math.cos(a)*27,149+sin(a)*27,white,8)}
   disc(245,153,9,ink);disc(245,153,5,gold)
  }
  return
 }
 if(tag==='vaso'||tag==='jugo'){achilata(age,tag==='jugo');return}
 if(['gota','gota lista','fuego'].includes(tag)){hotSauce(tag,age);return}
 if(tag==='cata'){tasting(age);return}
 if(tag==='fideo'||tag==='cofia'){panchuque(age,tag==='cofia');return}
 const between=story===interludes[level];
 if(tag==='doble'||tag==='bocina'){
  rect(0,124,W,90,'#444361');
  for(let x=0;x<512;x+=44)rect(x,171,23,2,'#ffde96');
  if(tag==='doble'){
   for(let j=0;j<2;j++)vehicle('bus',Math.max(245,535-age*224)+j*152,204,'#20aeac',-1,2)
  }else{
   const x=584-age*465;
   vehicle('taxi',x,191,white,-1,2);
   if(age>.45&&age<.96)print('¡PI PI!',x,120,2,gold,'center',2)
  }
  wipedOut(103,229,4,age);return
 }
 stall(343,191,4,swatches[food],true,food);
 if(between){
  const slip=tag==='charco'?fraction(age*1.5):0;
  if(tag==='charco'){
   box(67,218,102,12,'#257abd',navy,2);
   for(let i=0;i<6;i++)rect(85+i*14,215-24*sin(Math.PI*slip)*Math.abs(sin(i+1)),4,5,'#8deaff')
  }
  actor('hero',111+slip*46,225-16*sin(slip*Math.PI),5);actor('abuela',397,231,4,true);
  if(tag==='naranjazo'){
   if(age<.48)print('!',183,151,3,coral,'center',2);
   else{
    const y=34+179*fraction((age-.48)*2)**2;
    disc(182,y,12,ink);disc(182,y,10,'#ff7d19');rect(181,y-15,9,5,'#73d562');
    if(age>.98)star(165,206,gold,5)
   }
  }
  if(tag==='reposera'){
   const x=552-fraction(age/2.3)*640;
   reposera(x,111+14*sin(age*5),2);rain(t,95)
  }
  return
 }
 if(tag==='feria'&&page===0){
  // La primera entrega se puede pasar rápido. Repetimos la pista en el puesto.
  waitingDog(level,59,218,2.6);wipedOut(173,227,4,age,level===4);meal(food,222,202,3)
 }else if(tag==='nombre'){
  wipedOut(105,227,6,age);
  dog(288,223,6,true);print('?',284,83+round(3*sin(t*5)),4,gold,'center',3)
 }else{
  actor('hero',112,227,5);
  if(tag==='feria')meal(food,172,202,3)
 }
 if(tag==='limón'||tag==='botella'){
  actor('abuela',405,224,4,true);
  const u=fraction(age/1.32);
  meal(tag==='limón'?5:6,363-195*u,144+22*u-66*sin(u*Math.PI),3)
 }
 if(tag==='humitas'){
  actor('abuela',399,226,4,true);
  for(let i=0;i<3;i++){
   meal(3,195+i*64,209,4);rect(176+i*64,178,37,3,gold);
   if(i!==1)rect(176+i*64,171,37,3,gold)
  }
 }
 if(tag==='limón listo'){meal(0,305,199,5);meal(5,366,153,3)}
}
