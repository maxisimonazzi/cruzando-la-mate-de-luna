'use strict';
// Paisaje del pedemonte y del parque.
function cloud(x,y,size,color,light){
 group(x,y,size,()=>{
  for(const [a,b,r] of [[-16,0,6],[-7,-3,8],[5,-6,10],[14,-1,6],[22,1,4]])disc(a,b,r,color);
  rect(-24,1,52,4,color);rect(9,7,29,2,color);rect(-30,5,7,1,color);
  rect(-8,-10,7,2,light);rect(2,-15,8,2,light);rect(12,-8,4,2,light)
 })
}
function sky(n=0){
 const sets=[['#277fc1','#66dbec','#fff6bd'],['#3965bd','#7ecee5','#ffce83'],['#564c99','#ff857a','#ffda86'],['#362c62','#9877bc','#ff9671'],['#262445','#56557d','#75819d']];
 const [a,b,c]=sets[n];
 rect(0,0,W,225,a);
 // Franjas de color de la puesta de sol
 const stops=n===2?['#38377c','#544697','#7a51a1','#a05ba4','#d26b94','#ed7b84','#ff9380','#ffa579','#ffbf77','#ffda89','#ffe99e']: [a,b,c];
 for(let i=0;i<stops.length;i++){const h=214/stops.length;rect(0,i*h,W,h+1,stops[i])}
 if(n<4){disc(276,165,38,'#ffffb4');for(let i=0;i<4;i++)rect(231,175+i*6,91,2+i,stops[stops.length-2])}
 for(let i=0;i<8;i++)cloud((hash(i)*620+t*(i%2+1)*1.5)%620-50,32+hash(i+44)*126,1+i%2,n===4?'#4b476a':n===2?'#ffac8c':white,n===4?'#7b7394':'#fff7bd')
 for(let i=0;i<30;i++)if(n===2||n===3)star(4+hash(i+55)*500,hash(i+88)*94,'#fff6bd',sin(t*2+i)>0?1:0);
 for(let z=0;z<3;z++){
  for(let x=0;x<512;x+=2){
   let y=148+z*18+24*sin(x*.013+z*.52-1.8)+8*sin(x*.048+z)+2*sin(x*.16)+hash(x+z)*3;
   rect(x,y,2,240-y,['#96547a','#573f72','#363561'][z])
  }
 }
 for(let i=0;i<68;i++){
  let x=i*8,y=166+hash(i+23)*36;
  rect(x,y,9,220-y,'#473662');rect(x+1,y,5,35,'#544575');
  if(i%4===2)rect(x+4,y-6,1,8,ink);
  for(let j=0;j<5;j++)if(hash(i*3+j)>.53)rect(x+2,y+3+j*5,2,2,gold)
 }
}
function tree(x,y,s=1,pink=false){
 const p=pink?['#482658','#953a75','#db4e87','#ff91ac']:['#142d46','#16505a','#1e826e','#55ad78'];
 group(x,y,s,()=>{
  rect(-3,-47,8,47,'#322440');rect(1,-28,2,26,'#75425a');
  line(-14,-42,-2,-19,'#322440',3);line(13,-39,2,-14,'#322440',2);
  for(let [a,b,r] of [[-16,-37,11],[-5,-36,13],[14,-39,12],[0,-50,16],[-13,-49,10],[12,-50,8]]){
   disc(a,b,r+1,p[0]);disc(a,b-2,r-1,p[1]);disc(a-1,b-5,r-4,p[2]);
   for(let i=0;i<8;i++)rect(a+hash(i+b)*13-9,b+hash(i*a)*9-12,3,2,p[3]);
  }
 })
}
function cord(x,y,w,drop=12){
 for(let i=0;i<=w;i++){
  const h=round(y+drop*sin(Math.PI*i/w));
  rect(x+i,h,1,2,ink);
  if(i%17===6){rect(x+i,h,2,5,ink);box(x+i-1,h+3,5,6,[gold,white,coral,mint][floor(i/17)%4],ink,1);rect(x+i,h+4,2,2,white)}
 }
}
function lamp(x,y,s=1,on=true){
 group(x,y,s,()=>{
  rect(-2,-50,4,50,ink);rect(-4,-8,8,8,ink);rect(0,-42,1,32,'#69547a');
  box(-6,-59,12,13,on?gold:'#a797ac',ink,2);rect(-8,-60,16,2,ink);rect(-5,-62,10,2,ink);rect(-1,-65,2,3,ink);
  if(on)rect(-3,-57,4,7,white)
 })
}
function tiles(start,h,night=false){
 rect(0,start,W,h,night?'#635677':'#d59177');
 for(let y=start;y<start+h;y+=9){
  rect(0,y,W,1,night?'#413e63':'#ab6e6d');
  for(let x=(floor(y/9)%2)*14-28;x<512;x+=28){
    rect(x,y,1,9,night?'#413e63':'#ab6e6d');
    rect(x+2,y+1,25,1,night?'#807090':'#edac84');
    rect(x+2+hash(y+x)*16,y+5,3,1,night?'#6a5f80':'#c38276')
  }
 }
}
function stall(x,y,s,col,done=false,index=0){
 group(x,y,s,()=>{
  rect(-24,-32,48,32,'#5b324e');rect(-21,-30,42,30,'#392344');
  for(let i=-1;i<=1;i+=2){rect(i*22-2,-36,4,36,ink);rect(i*22-1,-28,2,28,'#c56948')}
  const face=['#ef9969','#ffd295','#dc8256','#ffa670','#f2b881'][index];
  rect(-7,-16,14,10,col);box(-7,-24,14,11,face,ink,1);rect(-7,-23,13,2,'#47243e');rect(-4,-20,1,2,ink);rect(2,-20,1,2,ink);
  if(index%2===0)rect(-3,-17,6,1,ink);
  box(-26,-11,52,12,'#aa4e4b',ink,1);rect(-24,-10,48,2,'#ffb364');
  for(let m=-19;m<24;m+=7){rect(m,-7,1,7,'#863950');rect(m,-13,4,2,m%2?gold:mint)}
  for(let i=0;i<13;i++){
   let d=floor(i*.56);
   rect(-22-d,-41+i,44+d*2,1,ink);
   if(i===0)rect(-22,-42,44,1,ink);
   for(let j=0;j<9;j++){
     const step=(40+d*2)/9;
     rect(-20-d+floor(step*j),-41+i,Math.ceil(step),1,j%2?white:col)
   }
  }
  for(let j=0;j<9;j++){let a=-27+j*6;rect(a,-29,6,4,ink);rect(a+1,-29,5,3,j%2?'#ffdaa6':col)}
  if(done)for(let i=-20;i<=20;i+=8)star(i,-25+2*sin(i),gold,1)
 })
}
function streetSign(x,y,s=1){
 group(x,y,s,()=>{
  rect(-3,1,6,39,ink);rect(0,2,2,38,'#9190a3');
  box(-56,-12,112,18,'#174769',ink,2);rect(-52,-10,104,1,mint);
  print('AV. MATE DE LUNA',0,-6,1,white)
 })
}
function vehicle(type,x,y,color,dir=1,scale=1,night=false){
 group(x,y,scale,()=>{
  const L=type==='bus'?35:type==='moto'?11:19;
  rect(-L+2,-2,2*L-1,3,'#242039');
  if(type==='moto'){
   line(-7,-6,6,-6,color,3);line(6,-9,8,-4,ink,2);rect(-9,-10,12,4,color);
   rect(4,-11,4,3,gold);rect(-6,-16,7,7,ink);rect(-4,-15,5,5,'#47bed3');
   box(-5,-22,9,8,coral,ink,1);rect(0,-20,4,3,white);rect(-2,-10,4,6,ink);
  }else if(type==='bus'){
   box(-35,-24,70,21,color,ink,2);rect(-33,-22,65,3,white);rect(-33,-10,65,4,white);
   for(let i=-32;i<30;i+=9){rect(i,-19,8,8,ink);rect(i+1,-18,6,6,'#3c6481');rect(i+2,-18,2,2,'#89e1e9')}
   rect(17,-19,9,16,ink);rect(18,-17,3,12,'#335975');rect(22,-17,3,12,'#365575');
   rect(-23,-12,18,9,ink);group(-14,-11,1,()=>print('12',0,0,1,gold),dir<0);rect(29,-8,5,2,gold)
  }else{
   box(-19,-13,38,11,color,ink,2);box(-13,-19,24,11,color,ink,2);
   rect(-11,-17,19,6,ink);rect(-10,-16,7,4,'#438cac');rect(0,-16,7,4,'#438cac');
   rect(1,-16,2,3,'#8adde9');rect(-16,-10,31,1,'#ffffff88');rect(13,-9,5,3,'#fff7b5');rect(-18,-9,3,3,'#fb515b');rect(-4,-8,3,1,ink);
   if(type==='taxi'){rect(-4,-22,8,3,ink);rect(-3,-21,6,2,gold);rect(-9,-9,16,2,gold)}
  }
  for(let j of [-1,1]){
    const c=(L-(type==='moto'?4:8))*j;
    disc(c,-4,4,ink);disc(c,-4,2,'#b2adc2');rect(c-1,-4,2,1,'#585173')
  }
  if(night){rect(L-3,-9,3,3,'#fff9b1');for(let i=0;i<15;i++)rect(L+i,-9-floor(i*.25),1,3+floor(i*.55),'#ffee9555')}
 },dir<0)
}
function logo(){
 const title='MATE DE LUNA';
 const x=256-width(title,6)/2;
 function layer(offset,border,fill){
  for(let i=0;i<title.length;i++)
   for(let [u,v] of glyph(title[i]))rect(x+i*36+u*6+floor((6-v)/3)-border,67+v*7+offset-border,6+border*2,7+border*2,typeof fill==='string'?fill[v]||fill:fill[v])
 }
 layer(7,4,Array(7).fill(ink));layer(5,3,Array(7).fill('#a4324e'));layer(0,3,Array(7).fill(ink));
 layer(0,0,['#ffffd7','#ffef9e','#ffe285','#ffcf54','#ffbd3f','#ffa13d','#ff8640']);
 for(let i=0;i<title.length;i++)for(const [u,v] of glyph(title[i]))if(!glyph(title[i]).some(k=>k[0]===u&&k[1]===v-1))rect(x+i*36+u*6+floor((6-v)/3),67+v*7,6,2,white);
 box(138,22,236,35,ink,ink,4);box(140,20,232,34,'#167579',ink,3);
 rect(144,23,224,2,mint);print('CRUZANDO LA',256,28,3,white,'center',2);
 star(113,39,gold,5);star(396,39,gold,5);star(41,70,white,3);star(467,112,white,3)
}
function cover(){
 sky(2);
 for(let i=0;i<3;i++){let x=(t*12+80+i*18)%560-20;let y=142+sin(i*4)*11;line(x-4,y+sin(t*4)*2,x,y+2,ink);line(x,y+2,x+4,y+sin(t*4)*2,ink)}
 tree(5,221,2,true);tree(491,228,2);tree(422,222,1,true);tree(89,225,1);
 rect(0,209,W,46,'#2d2f4d');rect(0,211,W,3,'#bc7365');
 for(let i=0;i<14;i++)rect(i*45,235,27,2,'#eab77d');
 lamp(352,220,1);lamp(116,218,1);
 vehicle('bus',570-(t*20+122)%680,236,'#20aeac',-1,2,true);
 vehicle('car',(t*53+34)%600-49,251,'#eb5155',1,1,true);
 tiles(253,83,true);rect(0,253,W,4,'#ffc181');
 stall(478,269,2,'#e95062',true);
 cord(-20,132,159,28);cord(349,136,180,27);
 streetSign(81,186);
 rect(28,309,111,6,ink);rect(373,306,88,6,ink);
 actor('hero',76,312,4,false,true);box(94,272,62,13,'#fdb064',ink,2);
 for(let i=0;i<3;i++)meal(0,104+i*18,274+round(sin(t*4+i)),1);
 dog(411,309,4,true);
 logo();
 box(182,129,148,19,ink,ink,2);print('SAN MIGUEL DE TUCUMÁN',256,135,1,white);
}
function kitchen(){
 rect(0,0,W,H,'#e78965');
 for(let x=0;x<512;x+=22)rect(x,0,3,H,'#ee996b');
 box(130,12,236,121,'#ffbf78',ink,5);box(140,21,216,110,'#74d3e4','#923f49',3);
 cloud(263,65,2,white,'#ffffff');tree(177,133,1,true);tree(337,130);
 rect(245,20,6,110,'#a14a43');rect(135,76,226,5,'#a14a43');
 for(let x=123;x<370;x+=19){rect(x,0,20,32,ink);rect(x,0,18,30,x%2?white:coral)}
 for(let x of [0,383]){box(x,0,129,109,'#8c4246',ink,3);
  for(let i=0;i<2;i++){box(x+6+i*59,6,56,97,'#a95846','#702f43',3);rect(x+26+i*48,73,8,5,gold)}}
 for(let y=133;y<196;y+=18)for(let x=0;x<512;x+=18){rect(x,y,17,17,white);rect(x+6,y+6,5,5,'#80bfae')}
 rect(0,189,W,85,'#75334b');rect(0,190,W,10,'#efa451');tiles(237,100,true);
 box(195,42,101,47,'#225654',ink,2);print('DOMINGO',245,52,2,white);print('COCINA DE LA ABU',245,73,1,gold)
}
function rain(time,density=165){
 for(let i=0;i<density;i++){let x=hash(i+550)*552-15,y=(hash(i)*355+time*(145+i%6*22))%355-14;
  line(x-y*.09,y,x-y*.09-1,y+4+i%4,'#badbed88')
 }
}
