'use strict';
// Ejecutar después de scripts/preparar.cjs con la misma URL de destino.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { portable } = require('../scripts/preparar.cjs');

const root = path.join(__dirname, '..');
const site = path.join(root, 'dist');
const read = file => fs.readFileSync(path.join(site, file), 'utf8');
const html = read('index.html');
const url = process.argv[2];
const resources = new Set(['index.html']);

function policy(document) {
  const meta = document.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  assert.ok(meta && meta.index < document.indexOf('<link '), 'La política debe preceder a los recursos');
  return Object.fromEntries(meta[1].split(';').map(rule => {
    const [key, ...values] = rule.trim().split(/\s+/);
    return [key, values];
  }));
}
const common = { 'default-src': ["'none'"], 'base-uri': ["'none'"], 'form-action': ["'none'"] };
assert.deepEqual(policy(html), {
  ...common, 'script-src': ["'self'"], 'style-src': ["'self'"], 'img-src': ["'self'"],
});

const offline = portable();
const embedded = policy(offline);
assert.doesNotMatch(offline, /<script src=|<link rel="stylesheet"/);
assert.match(offline, /href="data:image\/png;base64,/);
for (const tag of ['script', 'style']) {
  const blocks = [...offline.matchAll(new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>', 'g'))];
  assert.ok(blocks.length > 0, 'Falta ' + tag + ' integrado');
  const hashes = blocks.map(([, code]) => {
    const digest = createHash('sha256').update(code.replace(/\r\n?/g, '\n')).digest('base64');
    return "'sha256-" + digest + "'";
  });
  assert.deepEqual(embedded[tag + '-src'], hashes, 'Solo se admite el código integrado de ' + tag);
}
for (const [key, value] of Object.entries(common)) assert.deepEqual(embedded[key], value);
assert.deepEqual(embedded['img-src'], ['data:']);

// Todas las referencias que carga el navegador deben quedar en la carpeta publicada.
for (const [, file] of html.matchAll(/<(?:script|link)\b(?![^>]*rel="canonical")[^>]*\b(?:href|src)="([^"]+)"/g)) {
  assert.match(file, /^[\w.-]+$/, 'Ruta incorrecta en la web: ' + file);
  resources.add(file);
}
assert.ok(html.includes('<canvas ') && html.includes('id="screen"'));
assert.ok(resources.has('juego.js') && resources.has('estilo.css') && resources.has('icono.png'));
assert.ok(resources.has('LICENSE'));
resources.add('portada.png');
assert.deepEqual(fs.readdirSync(site).sort(), [...resources].sort(), 'Archivos faltantes o ajenos al sitio');
for (const file of resources) assert.ok(fs.statSync(path.join(site, file)).size > 0, file);

const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
for (const [, image] of readme.matchAll(/(?:src="|\]\()(images\/[\w.-]+\.png)/g)) {
  assert.ok(fs.existsSync(path.join(root, image)), 'Falta ' + image);
}
if (url) {
  const base = new URL(url.endsWith('/') ? url : url + '/').href;
  const cover = new URL('portada.png', base).href;
  assert.ok(html.includes('rel="canonical" href="' + base + '"'));
  assert.ok(html.includes('property="og:url" content="' + base + '"'));
  assert.ok(html.includes('property="og:image" content="' + cover + '"'));
  assert.ok(html.includes('name="twitter:image" content="' + cover + '"'));
} else {
  assert.ok(html.includes('property="og:image" content="portada.png"'));
}
console.log('OK · Sitio, rutas, portada, licencia y capturas. ' + resources.size + ' archivos para Pages.');
