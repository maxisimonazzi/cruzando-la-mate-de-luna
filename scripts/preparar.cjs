'use strict';
// Solo prepara archivos locales. Ejemplo con dominio propio:
// node scripts/preparar.cjs https://ejemplo.org/juegos/mate/
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const scripts=['arte','escenarios','cruce','cine','historia','sonido','juego','movil'].map(n=>n+'.js');
const sources=['index.html','src/estilo.css',...scripts.map(f=>'src/'+f),'images/portada.png','images/icono.png','LICENSE'];
// La web y el HTML portátil conservan las rutas planas de las versiones anteriores.
const sourceByName=new Map(sources.map(file=>[path.basename(file),file]));
const files=[...sourceByName.keys()];
const read=name=>fs.readFileSync(path.join(root,sourceByName.get(name)));
const license=read('LICENSE').toString('utf8');
function check(name,bytes){
 if(name.endsWith('.png')){
  if(bytes.toString('ascii',1,4)!=='PNG')throw Error('PNG inválido '+name);
  const isCover=name==='portada.png';
  if(bytes.readUInt32BE(16)!==(isCover?1200:192)||bytes.readUInt32BE(20)!==(isCover?630:192))throw Error('Dimensiones de '+name);
  for(let p=8;p<bytes.length;p+=12+bytes.readUInt32BE(p)){
   const type=bytes.toString('ascii',p+4,p+8);
   if(!['IHDR','IDAT','IEND'].includes(type))throw Error('Bloque PNG inesperado en '+name)
  }
 }else if(/(?:[a-z]:[\\/]+Users[\\/]|file:\/\/|\/home\/|\/Users\/|[\w.-]+@[\w.-]+\.\w+|caBX|trainedAlgorithmicMedia|chatgpt|openai|blender)/i.test(bytes.toString('utf8'))){
  throw Error('Revisar datos internos en '+name)
 }
}
function webHtml(base){
 let html=read('index.html').toString('utf8');
 for(const [name,source] of sourceByName){
  if(name!==source)html=html.replaceAll('"'+source+'"','"'+name+'"');
 }
 if(!base)return html;
 const url=new URL(base);
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname.includes('&'))throw Error('Usá una URL HTTPS de la carpeta pública');
 if(!url.pathname.endsWith('/'))url.pathname+='/';
 const cover=new URL('portada.png',url).href;
 return html.replace('content="portada.png"','content="'+cover+'"')
  .replace('</head>','<link rel="canonical" href="'+url.href+'">\n<meta property="og:url" content="'+url.href+'">\n<meta name="twitter:image" content="'+cover+'">\n</head>')
}
function portable(){
 let html=webHtml().replace('<link rel="license" href="LICENSE">','<!--\n'+license+'\n-->')
 .replace('<link rel="stylesheet" href="estilo.css">',()=>'<style>\n'+read('estilo.css')+'\n</style>');
 for(const f of scripts)html=html.replace('<script src="'+f+'"></script>',()=>'<script>\n'+read(f)+'\n</script>');
 for(const f of ['icono.png','portada.png'])html=html.replaceAll('"'+f+'"','"data:image/png;base64,'+read(f).toString('base64')+'"');
 if(/<script src|<link rel="stylesheet"/.test(html))throw Error('Faltan recursos integrados');
 return html
}
function prepare(base){
 const dir=path.join(root,'dist');
 if(fs.existsSync(dir)){
  if(fs.lstatSync(dir).isSymbolicLink()||fs.readdirSync(dir,{withFileTypes:true}).some(f=>!files.includes(f.name)||!f.isFile()))throw Error('dist contiene elementos ajenos. Revisá la carpeta.');
 }else fs.mkdirSync(dir);
 const output=files.map(name=>{
  const bytes=name==='index.html'?Buffer.from(webHtml(base)):read(name);
  check(name,bytes);return {name,bytes}
 });
 for(const {name,bytes} of output)fs.writeFileSync(path.join(dir,name),bytes);
 console.log('Listo en dist/ · '+output.length+' archivos · '+(base?'URL configurada':'rutas relativas'))
}
if(require.main===module)prepare(process.argv[2]);
module.exports={prepare,portable};
