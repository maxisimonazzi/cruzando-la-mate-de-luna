'use strict';
// Ejecutar después de scripts/preparar.cjs con la misma URL de destino.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const site = path.join(root, 'dist');
const read = file => fs.readFileSync(path.join(site, file), 'utf8');
const html = read('index.html');
const url = process.argv[2];
const resources = new Set(['index.html']);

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
