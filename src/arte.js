'use strict';
// La misma cuadrícula sirve para las ilustraciones grandes y el tablero.
const canvas = document.querySelector('#screen');
let ctx = canvas.getContext('2d', {alpha:false});
ctx.imageSmoothingEnabled=false;
const W=512,H=336, ink='#191732', navy='#282349',white='#fff4da', gold='#ffcf54', mint='#65efd1', coral='#ff685f';
let t=0;
const round=Math.round, sin=Math.sin, floor=Math.floor;
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))}
function group(x,y,s,draw,flip=false){
 ctx.save();ctx.translate(round(x),round(y));ctx.scale(flip?-s:s,s);draw();ctx.restore()
}
function box(x,y,w,h,c,b=ink,n=2){
 rect(x+n,y,w-n*2,h,b);rect(x,y+n,w,h-2*n,b);rect(x+n,y+n,w-2*n,h-2*n,c)
}
function disc(x,y,r,c){
 for(let j=-r;j<=r;j++){let k=round(Math.sqrt(r*r-j*j));rect(x-k,y+j,2*k+1,1,c)}
}
function line(x,y,X,Y,c,k=1){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y))));
 for(let j=0;j<=n;j++)rect(x+(X-x)*j/n,y+(Y-y)*j/n,k,k,c)
}
function hash(x){const f=sin(73.647*x+12.746)*37281.371;return f-floor(f)}
// Fuente 5x7 dibujada a mano. Cada cifra de cinco bits representa una fila.
const glyphs={
 A:'ehhhvhh',B:'uhhuhhu',C:'fgggggf',D:'uhhhhhu',E:'vggug gv',F:'vgguggg',
 G:'fggnhhf',H:'hhhvhhh',I:'e44444e',J:'72222ic',K:'hikokih',L:'ggggggv',
 M:'hrrlhhh',N:'hpljhhh',O:'ehhhhhe',P:'uhhuggg',Q:'ehhhlib',R:'uhhukih',
 S:'fgg e11u',T:'v444444',U:'hhhhhhe',V:'hhhhha4',W:'hhhllla',X:'hha4ahh',Y:'hha4444',Z:'v1248gv',
 0:'ehjlphe',1:'4c4444e',2:'eh1248v',3:'u11e11u',4:'26aiv22',5:'vggu11u',6:'egguhhe',7:'v124888',8:'ehhehhe',9:'ehhf11e',
 '!':'4444404','¡':'4044444','?':'eh12404','¿':'4048ghe','+':'004ev40','-':'000v000','/':'112448g',
 '.':'0000066',',':'0000064',':':'0660660','%':'pp248jj','(':'2488842',')':'8422248',
 '«':'005aka5','»':'00kahak','♥':'0avvve4','·':'0004000',"'":'4400000','=':'00v0v00','>':'08 42480','<':'0248420'
};
const chars={};
function glyph(ch){
 if(chars[ch])return chars[ch];
 const [letter,mark]=ch.normalize('NFD');
 const rows=(glyphs[letter]||'').replaceAll(' ','');
 let pixels=[];
 for(let y=0;y<rows.length;y++)for(let x=0;x<5;x++)if(parseInt(rows[y],32)&(16>>x))pixels.push([x,y]);
 if(mark) pixels.push(...(letter==='N'?[[0,-1],[1,-2],[2,-2],[3,-1],[4,-2]]:[[2,-1],[3,-2]]));
 return chars[ch]=pixels
}
function width(str,s=1){return (str.length*6-1)*s}
function print(str,x,y,s=1,c=white,align='center',shade=0){
 str=String(str).toUpperCase().replaceAll('…','...').replaceAll('—','-');
 x=round(x-(align==='center'?width(str,s)/2:align==='right'?width(str,s):0));
 if(shade)print(str,x,y+shade,s,ink,'left');
 for(const ch of str){
  for(const [a,b] of glyph(ch))rect(x+a*s,y+b*s,s,s,c);
  x+=6*s
 }
}
function words(str,x,y,w,s=2,c=white,align='left',gap=5){
 let row='';
 for(const piece of str.split(' ')){
   if(row && width(row+' '+piece,s)>w){print(row,x,y,s,c,align);row='';y+=7*s+gap}
   row+=(row?' ':'')+piece
 }
 print(row,x,y,s,c,align)
}
// Dibujos hechos por filas, con un color por carácter.
const colors={k:ink,b:'#3d3460',w:white,r:'#eb4148',R:'#ff8260',d:'#a02c4c',y:gold,Y:'#fff49a',o:'#e78441',O:'#ad4a30',s:'#f9af72',p:'#ffdb9c',h:'#553044',a:'#2f9ec4',A:'#6ee5e8',g:'#1b9777',G:'#6bd270',v:'#9586bd',V:'#dacee2',i:'#454278',u:'#134965',n:'#72517a',l:'#9ce448'};
const designs={
 hero:[
 '       kkkkkkk','     kkRRRRRRrkk','    kRrrrrrwwrrrk','   kRrrrrrwYwwrrk','   krrrrrrrwwrrrkkk','  kkddrrrrrrrrrRRRRkk','  kkkkhhkkkddddddddkk','  khhkkhssssssssssk','  khkksspppsssppssk',' kkhhksppppsspskpsk',' khhksppppkppppkppsk',' kkkkpssppkpppppppsk','   khssssppppssppsk','   kkhhsspppppppsk','     kkkosspssskk','    kAAakkkkkkak','   kAAaAAAaaAAaak','   kAaaAAAaaAAauk','  kkkkuaaaAAaaukk','  kpskuuaaaaaausk','  kpsskuuuuuuuksK','   kkkkiibbbiikk','      kiiiiikkik','     kkkibkkbikk','    krwwrkkkrwwrk','    kkkkkkkkkkkkk'],
 abuela:[
 '   kkkkk','  kVwwwVk',' kVwwwwVVkkkkkk',' kVVVVVwwwwwwVVk','  kkkVwwwVVwwwwVk','   kVwwVVssVVwwVk','   kVVVssppssVVVk','   kVVsspppsssVVk','  kVVspkkkkpkkkkk','  kVsskAwAkikAwAk','  kVssskkkpppkkksk','   kVsspppssspppsk','    kksssppkpppsk','     kkossssssskk','     kvkkkkkkkk','   kkvwvvvvvvwvk','  kvvvwwwwwwwwvvk','  kvvvwVwwwwwVvvk','  kkkkwVwwrrwVkkk','  ksskwVwrrrrVksk','   kskwVwwrrwVkk','    kvwwwwwwwwvk','   kvvvvvvvvvvvvk','   kkkkkkkkkkkkkk','    kbbbk  kbbbk','    kkkkk  kkkkk'],
 dog:[
 '          kk  kk','        kkoykkook','      kkOoyyyyook','     kOOOyywwywok','     kOOOyswkwkwkkk','     kOOOoswwwwwkkk','      kOOoswwwkwwk',' kk    kkoswwwwkk',' kyk  kkkrrrrrk','  kykkyyyookywk','   koyyyyooywwk','   koyyooooowwk','   koooookyywk','   koookkkoywk','   kywk  kywwk','   kkkk  kkkkk'],
 emp:[
 '     kkkkkkk','   kkYyyyYyykk','  kYyyooyyoyyYk',' kyyoyyyyyyyoyyk',' koyyyoyyoyyyyok','kYyyyyyyyyyyyyyYk','kyoyyoyoyyoyyoyok',' koooooooooooook','  kkkkkkkkkkkkk'],
 ach:[
 '      kkkk','    kkRrrrkk','   kRRwrrrrrk','  kRwwrrrrrrrk','  kRrrrrrdrrrk',' kRrrrrdrrrrddk',' krrrrrrrrrdddk',' kddddddddddddk',' kwwwwwwwwwwwwk','  kAaAAAAAAAak','  kwA aaaaAawk','   kwAaaaaawk','   kwwwwwwwak','    kkkkkkkk'],
 mila:[
 '   kkkkkkkkkkk','  kypypyyypyyyk',' kyyyyyyyyyyyyyk',' koooooooooooook','kGGgGGggGGggGGgGk',' krrrrrwwrrrwwrk','kOOoOOoOOOoOOoOOk',' kYYYYYYoooYYYYk',' kyyyyyyyyyyyyyk','  kkkkkkkkkkkkk'],
 hum:[
 '            kk','  kk      kkGk','  kGkk  kkGlgk','  kgGlkklllgk','   kgGlllGggk','  kkglGllggkk','  kgglglGgggk','  kgGllGlgggk','  kyyyyyyyyyk','  kgGllGggggk','  kgGlGlglggk','   kglGlgggk','   kgggggggk','    kkkkkkk'],
 pan:[
 '  kkkkkkkkkkkkkkk',' kyyYyyyyyyyyyyyykk','kryyrryyrryyrryyyrrk','kryryyryyryyryyryrrk',' kyYyyyyyYyyyyyyykk',' kooooooooooooook','  kkkkkkkkkkkkkk'],
 lim:[
 '        kkkk','     kkklGgk','    kyykkgk','   kYwYyyyk','  kYwYyyyyyk',' kYYYYyyyyyk',' kYYYyyyyyyk',' kyyyyyyyyok','  kyooooook','   kkkkkkk'],
 hot:[
 '      kkkk','      krrk','      krrk','     kkkkkk','    krrrrrrk','   kRrrrrrdk','   kRrrrrrdk','   kwYwwYYwk','   kwyrrYYwk','   kwYYYYYwk','   krrrrrrdk','   krrrrrrdk','    kkkkkkk']
};
const foods=['emp','ach','mila','hum','pan','lim','hot'];
const names=['Empanadas','Achilata','Milanesas','Humitas','Panchuques','El limón','El picante'];
const swatches=[gold,'#ff8089','#ef9350','#8ded87','#faa85a','#ffec5e',coral];
const spriteCache={};
function sprite(id,x,y,s=1,flip=false,frame=0){
 let key=id+':'+frame,atlas=spriteCache[key];
 if(!atlas){
  const lines=designs[id];atlas=document.createElement('canvas');
  atlas.width=Math.max(...lines.map(l=>l.length));atlas.height=lines.length;
  const pen=atlas.getContext('2d');
  lines.forEach((row,j)=>[...row].forEach((ch,i)=>{
    if(!colors[ch])return;
    const lift=frame===1&&id==='hero'&&j>22&&i>9;
    pen.fillStyle=colors[ch];pen.fillRect(i+(lift?1:0),j-(lift?1:0),1,1)
  }));
  spriteCache[key]=atlas
 }
 group(x,y,s,()=>ctx.drawImage(atlas,-floor(atlas.width/2),-atlas.height),flip)
}
function meal(n,x,y,s=1){sprite(foods[n],x,y,s)}
function dog(x,y,s=1,flip=false,hat=false){
 group(x,y,s,()=>{
  const bob=round(sin(t*7)*.6);sprite('dog',0,bob);
  if(hat){box(-2,-20+bob,11,6,white,ink,1);rect(-1,-15+bob,10,1,'#b5b6dd')}
  if(sin(t*3)>0)rect(5,-9+bob,2,2,coral)
 },flip)
}
function actor(id,x,y,s=1,flip=false,walking=false){
 const step=walking?floor(t*9)%2:0;
 const b=step||(sin(t*3)>0?0:1);
 sprite(id,x,y-b*s,s,flip,step);
 if(id==='hero'&&Math.floor(t*4)%15===0){
  group(x,y-b*s,s,()=>{rect(-1,-16,1,2,'#ffdb9c');rect(4,-17,1,2,'#ffdb9c');rect(-1,-15,2,1,ink);rect(4,-16,2,1,ink)},flip)
 }
}
function star(x,y,c=white,r=2){rect(x-r,y,2*r+1,1,c);rect(x,y-r,1,2*r+1,c)}
function shade(alpha=.65){rect(0,0,W,H,'rgba(13,10,35,'+alpha+')')}
function card(x,y,w,h,border=gold,bg=navy){
 box(x,y+4,w,h,ink,ink,4);box(x,y,w,h,border,ink,3);box(x+4,y+4,w-8,h-8,bg,bg,2)
}
