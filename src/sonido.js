'use strict';
// Música y efectos de Cruzando la Mate de Luna. Sólo Web Audio.
// Los compases tienen 12 semicorcheas. El bajo acentúa el 6/8 y las
// respuestas de la segunda voz marcan tres negras contra esos dos pulsos.
const feriaMusic=(()=>{
 const chords={
  G:[43,50,59,62,67],D:[38,45,57,62,66],C:[36,43,55,60,64],
  E:[40,47,55,59,64],A:[45,52,57,60,64],B:[35,42,54,59,63],
  F:[38,45,57,60,66],H:[43,50,55,59,64]
 };
 // Altura MIDI y duración de las frases, con el silencio escrito como cero.
 const phrases={
  paseo:[
   ['G','71:3 69 67:2 62:2 64 67:3'],['C','0:2 64 67 72:3 71 69:2 67:2'],
   ['D','66:2 69 74:3 0 72 71 69:2 66'],['G','67:4 62:2 0:2 59 62 67:2'],
   ['E','71:2 74 76:3 74:2 71:2 67:2'],['A','69:3 72 71 69 64:3 0:3'],
   ['F','66:2 69:2 72 74 72 69 66:2 64:2'],['G','62:2 67:4 0:3 62 64 66']
  ],
  cocina:[
   ['C','0 67 64:2 60:2 62 64 67:3 0'],['G','71:3 67:2 62 0:2 62 67:3'],
   ['A','60:2 64:2 69:2 72:3 69 67:2'],['D','66:4 62:2 0:3 62 64 66'],
   ['G','67:3 71 74:2 0:2 71 69:2 67'],['E','64:4 67:2 71:2 67 64:2 0'],
   ['A','64:3 69 72:2 0:2 69 67:2 64'],['D','62:2 66:3 69 62:3 0:3']
  ],
  vuelta:[
   ['C','76:3 72 67:2 69:3 67:2 0'],['G','71:2 67 62:2 59 62:3 0:3'],
   ['C','64:2 67 72:3 0:2 72 74:2 76'],['D','74:2 69:2 66:2 62:4 0:2'],
   ['E','0:2 67 71 76:2 79:2 76 74:2 71'],['C','72:3 67 64:2 60:3 64:2 67'],
   ['A','69:3 64 67:2 69:2 72 76:3'],['F','74:2 72:2 69 66 62:2 0 66 67 69']
  ],
  agua:[
   ['E','64:3 67 71:2 0:2 74 71:2 67'],['B','66:2 63:2 59:2 66:3 0:3'],
   ['E','67:3 69 71 74 76:3 74:2 71'],['C','72:2 67 64:3 60:3 0 64 67'],
   ['A','69:2 72 76:2 72 69:3 67:2 64'],['E','67:3 71 67 64 59:3 0:3'],
   ['B','63:2 66:2 71:2 75:2 71 69:2 66'],['E','64:4 59:2 64:3 0:3']
  ],
  yapa:[
   ['G','67 71 74 79:2 0 74 71 67 62:2 0'],['D','66 69 72 74:2 0 69:2 66 62:2 0'],
   ['C','64 67 72 76:2 72 67:2 64 60:2 64'],['D','66:2 62 69:2 66 74:3 0:3']
  ]
 };
 function score(section){
  return phrases[section].map(([chord,notes])=>{
   const cells=[];let i=0;
   for(const word of notes.split(' ')){
    const [note,len=1]=word.split(':').map(Number);
    if(note)cells[i]={note,len};i+=len
   }
   if(i!==12)throw Error('Compás incompleto en '+section);
   return {chord:chords[chord],cells}
  })
 }
 const build=(...parts)=>parts.flatMap(score);
 const suites={
  casa:[86,build('cocina','paseo')],calle:[102,build('paseo','vuelta','cocina','vuelta')],
  apuro:[116,build('vuelta','paseo','agua','vuelta')],tormenta:[109,build('agua','vuelta','agua','paseo')],
  yapa:[130,build('yapa','vuelta','yapa')],final:[97,build('paseo','cocina','vuelta')]
 };
 const hz=n=>440*2**((n-69)/12);
 function create(ac){
  const master=ac.createGain(),mix=ac.createDynamicsCompressor();
  mix.threshold.value=-13;mix.ratio.value=4;mix.knee.value=10;
  master.gain.value=.78;master.connect(mix).connect(ac.destination);
  const bus=level=>{const g=ac.createGain();g.gain.value=level;g.connect(master);return g};
  const melody=bus(0),effects=bus(1),rain=bus(0);
  const noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const drizzle=ac.createBufferSource(),damp=ac.createBiquadFilter();
  drizzle.buffer=noise;drizzle.loop=true;damp.frequency.value=2700;
  drizzle.connect(damp).connect(rain);drizzle.start();
  // Pulso angosto con armónicos limitados para que la melodía no fatigue.
  const partials=new Float32Array(13);
  for(let i=1;i<partials.length;i++)partials[i]=Math.sin(i*Math.PI*.27)/(i**1.37);
  const pulse=ac.createPeriodicWave(new Float32Array(13),partials);
  function amp(out,at,duration,volume,attack=.005,hold=.18){
   const g=ac.createGain(),v=g.gain;
   v.setValueAtTime(0,at);v.linearRampToValueAtTime(volume,at+attack);
   v.exponentialRampToValueAtTime(volume*.72,at+Math.max(attack,duration*hold));
   v.exponentialRampToValueAtTime(.00001,at+duration);g.connect(out);return g
  }
  function tone(out,at,f,span,volume,wave='triangle',to=f,sustain=.58){
   const o=ac.createOscillator();if(wave==='pulse')o.setPeriodicWave(pulse);else o.type=wave;
   o.frequency.setValueAtTime(f,at);
   if(to!==f)o.frequency.exponentialRampToValueAtTime(to,at+span*.89);
   o.connect(amp(out,at,span,volume,.005,sustain));o.start(at);o.stop(at+span+.01)
  }
  function tap(out,at,span,vol,cutoff,Q=.9){
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter();
   filter.type='bandpass';filter.frequency.value=cutoff;filter.Q.value=Q;
   src.buffer=noise;src.connect(filter).connect(amp(out,at,span,vol,.002,.1));
   src.start(at);src.stop(at+span)
  }
  function note(at,n,len,v,type,hold){tone(melody,at,hz(n),len,v,type,hz(n),hold)}
  function step(key,idx,at,s){
   const bars=suites[key][1],bar=Math.floor(idx/12),i=idx%12;
   const {cells,chord:c}=bars[bar%bars.length];
   const light=key==='casa',run=key==='yapa',wet=key==='tormenta';
   const lead=cells[i],answer=bar%8===3||bar%8===7;
   // Intercalar un descanso instrumental y cambiar de registro cada cuatro frases.
   const rest=bar%32>=20&&bar%32<24&&!run;
   if(lead&&!rest){
    const n=lead.note+(run&&bar%4===2?12:0);
    const length=s*lead.len;
    note(at,n,length*1.1,light?.073:.083,light||answer?'triangle':'pulse',.51);
    if(lead.len>=3){
     note(at+.012,n-12,length*.81,.026,'triangle',.37);
     note(at+s*1.5,n,Math.min(.2,length*.52),.013,'pulse',.19)
    }
   }
   if(i===0||i===6||(!light&&i===10)){
    note(at,c[i===0?0:1]+(i===10?12:0),s*(i===10?1.6:4.7),i===10?.06:.132,'triangle',.47)
   }
   if(i===2||i===6||i===10||rest&&i%2===0){
    const pick=(bar+i/2)%3;
    note(at,c[2+pick]+(rest?12:0),s*2.35,rest?.071:.04,'pulse',.15);
    if(i===6||rest)note(at+.018,c[2+(pick+1)%3],s*1.6,.028,'triangle',.18)
   }
   if(!light){
    if(i===0||i===8||bar%4===3&&i===10)tone(melody,at,142,.16,.107,'sine',51,.1);
    if(i===4||i===10){tap(melody,at,.086,.061,1700,1.6);tone(melody,at,516,.05,.022,'triangle',340,.05)}
    if(i%3===0||wet&&i%2===0)tap(melody,at,.047,.031,6400);
   }
  }
  let next=0,index=0,track='',on=true,sfx=true,wet=false,bed=-1,lastEngine=-1;
  function fade(g,value,at,tau=.035){g.gain.setTargetAtTime(value,at,tau)}
  function sync(state,now=ac.currentTime){
   const {theme,volume=1,raining=false,music=true,sounds=true}=state;
   if(sounds!==sfx){sfx=sounds;fade(effects,+sounds,now,.012)}
   if((raining&&sounds)!==wet){wet=raining&&sounds;fade(rain,wet?.082:0,now,.15)}
   if(theme!==track){
    track=theme;next=now+.04;index=0;
    fade(melody,0,now,.015);bed=-1
   }
   on=music&&!!track;
   const level=on?volume:0;
   if(level!==bed){fade(melody,level,now+(bed<0?.041:0),level===0?.02:.09);bed=level}
   if(!on)return;
   if(next<now-.03)next=now+.015;
   const s=60/suites[track][0]/6;
   while(next<now+.14){step(track,index++,next,s);next+=s}
  }
  function play(kind,role='',at=ac.currentTime){
   if(!sfx)return;
   const zip=(delay,a,b,time,v=.08,wave='triangle')=>tone(effects,at+delay,a,time,v,wave,b,.24);
   const hit=(delay,dur,vol,freq)=>tap(effects,at+delay,dur,vol,freq);
   const ding=(delay,n,d=.15,v=.085)=>zip(delay,hz(n),hz(n),d,v,'pulse');
   switch(kind){
    case 'move':zip(0,186,88,.066,.078);hit(0,.035,.034,850);break;
    case 'tick':zip(0,530,686,.053,.045,'pulse');break;
    case 'yes':ding(0,74,.075);ding(.055,79,.13);break;
    case 'safe':ding(0,67,.11);ding(.08,71,.18);break;
    case 'curb':ding(0,71);ding(.09,74);ding(.15,79);break;
    case 'target':ding(0,81,.11,.045);break;
    case 'win':[67,71,74,79].forEach((n,i)=>ding(i*.083,n,i===3?.37:.155));hit(.25,.21,.08,4500);break;
    case 'boing':zip(0,145,943,.15,.10,'pulse');zip(.15,941,455,.14,.047);break;
    case 'hit':hit(0,.27,.27,980);zip(0,169,47,.36,.17,'triangle');zip(.04,399,99,.19,.069,'pulse');break;
    case 'fly':zip(0,310,1190,.21,.065);zip(.21,1190,308,.32,.085);break;
    case 'dog':
     for(const [off,f] of [[0,421],[.135,342]]){
      hit(off,.105,.15,1060);
      zip(off,f*.67,f,.036,.082,'sawtooth');
      zip(off+.029,f,f*.44,.105,.122,'pulse');
      zip(off+.025,2*f,1.04*f,.099,.061,'sawtooth')
     }
     break;
    case 'bite':
     hit(0,.083,.28,3150);zip(0,250,64,.09,.15);
     hit(.049,.07,.16,1440);hit(.106,.13,.24,2300);hit(.158,.068,.13,830);break;
    case 'gulp':zip(0,570,167,.074,.115);zip(.06,169,424,.103,.103);break;
    case 'motor':
     if(at-lastEngine<1.8)break;lastEngine=at;
     zip(0,82,168,.3,.029,'sawtooth');zip(.29,150,72,.24,.018,'sawtooth');break;
    case 'signal':hit(0,.034,.21,1866);zip(.04,950,950,.116,.057,'pulse');zip(.21,950,950,.095,.047,'pulse');break;
    case 'squirt':zip(0,994,116,.27,.083,'triangle');hit(.02,.15,.067,2700);break;
    case 'straw':zip(0,548,780,.23,.06,'pulse');zip(.21,720,208,.11,.054);hit(0,.31,.11,4100);break;
    case 'wind':hit(0,.9,.15,600);zip(.05,510,148,.83,.058);break;
    case 'horn':
     for(const off of [0,.16]){
      zip(off,395,372,.115,.053,'pulse');zip(off,504,489,.11,.038,'pulse')
     }
     break;
    case 'brake':hit(0,.29,.13,1800);zip(0,1010,418,.24,.047,'sawtooth');break;
    case 'splash':hit(0,.23,.17,1950);zip(.04,520,94,.18,.062);break;
    case 'steam':hit(0,.51,.17,3600);hit(.14,.39,.095,5900);zip(.03,635,1200,.26,.038);break;
    case 'drop':zip(0,545,1080,.085,.064,'triangle');zip(.17,345,681,.092,.054);break;
    case 'talk':{
     const root=role==='Abuela'?302:role.startsWith('Vos')?205:role==='Un changuito'?382:152;
     const f=root*(.94+Math.random()*.13);
     zip(0,f,f*(role==='Abuela'?1.34:.84),.066,.046,'pulse');break
    }
   }
  }
  return {sync,play}
 }
 return {create}
})();
