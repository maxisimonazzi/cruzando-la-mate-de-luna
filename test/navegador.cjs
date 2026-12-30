'use strict';
// Prueba opcional con Playwright. El sitio se sirve desde dist/ sin salir a la red.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { portable } = require('../scripts/preparar.cjs');
const root = path.join(__dirname, '..');
const origin = 'https://juego.test/';

async function verifyCampaign(page, context) {
  // La primera pestaña queda en la portada sin partida mientras la otra juega.
  await page.reload();
  const start = page.getByRole('button', { name: 'Jugar', exact: true });
  await start.waitFor();
  const other = await context.newPage();
  other.setDefaultTimeout(5000);
  await other.goto(origin);
  await other.getByRole('button', { name: 'Jugar', exact: true }).tap();
  const choose = other.getByRole('button', { name: 'Empanadas', exact: true });
  for (let i = 0; i < 8 && !(await choose.isVisible()); i++) {
    await other.getByRole('button', { name: 'Seguir', exact: true }).tap();
  }
  await choose.tap();
  await other.getByRole('button', { name: 'Cruzar' }).waitFor();
  await page.bringToFront();
  await start.tap();
  await page.locator('#mobile').getByText('La partida cambió en otra pestaña.').waitFor();
  assert.match(await page.getByRole('status').textContent(), /otra pestaña/);
  await page.getByRole('button', { name: /Continuar/ }).tap();
  await page.getByRole('button', { name: 'Cruzar' }).waitFor();
  assert.match(await page.locator('#mobile').innerText(), /empanadas/i);
  console.log('OK · Web · campaña, aviso entre pestañas y continuación desde el menú.');
}

async function verify(browser, edition, url) {
  const context = await browser.newContext({ viewport: { width: 620, height: 620 }, hasTouch: true });
  const errors = [];
  try {
    context.on('weberror', event => errors.push(event.error().message));
    context.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await context.route(/^https?:/, route => {
      const request = route.request().url();
      if (url === origin && request.startsWith(origin)) {
        const file = request.slice(origin.length) || 'index.html';
        if (/^[\w-]+\.[a-z]+$/.test(file)) return route.fulfill({ path: path.join(root, 'dist', file) });
      }
      errors.push('Recurso externo ' + request);
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const button = name => page.getByRole('button', { name, exact: true });
    const view = name => page.locator('main[data-view="' + name + '"]').waitFor();
    await page.goto(url);
    await view('title');
    assert.ok(await page.locator('#screen').isVisible(), 'Portada en ventana cuadrada');
    await page.setViewportSize({ width: 390, height: 844 });
    await button('Probar niveles').tap();
    await button('Comida siguiente').tap();
    await button('Probar').tap();
    await view('play');
    assert.match(await page.locator('#mobile').innerText(), /achilata/i);
    await button('Arriba').tap();
    await button('Pausa o volver').tap();
    await view('pause');
    await button('Seguir').tap();
    await view('play');
    assert.match(await page.getByRole('status').textContent(), /Cruzá/, 'Al seguir se anuncia el juego');
    await page.setViewportSize({ width: 844, height: 390 });
    await page.locator('#mobile').waitFor({ state: 'hidden' });
    assert.ok(await page.locator('#screen').isVisible(), 'Tablero en horizontal');
    await page.keyboard.press('Escape');
    await page.locator('#reader', { hasText: 'Pausa' }).waitFor({ state: 'attached' });
    await page.keyboard.press('Enter');
    assert.match(await page.getByRole('status').textContent(), /Cruzá/, 'Al seguir con teclado se anuncia el juego');
    await page.setViewportSize({ width: 390, height: 844 });
    await view('play');
    if (url === origin) await verifyCampaign(page, context);
    console.log('OK · ' + edition + ' · portada, práctica, cruceta, pausa, teclado y rotación.');
  } finally {
    await context.close();
    assert.deepEqual(errors, [], edition + ' debe cargar sin errores ni pedidos externos');
  }
}

async function main() {
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'mate-'));
  const file = path.join(temp, 'juego.html');
  try {
    fs.writeFileSync(file, portable());
    await verify(browser, 'Fuentes', pathToFileURL(path.join(root, 'index.html')).href);
    await verify(browser, 'Web', origin);
    await verify(browser, 'Portátil', pathToFileURL(file).href);
  } finally {
    await browser.close();
    if (fs.existsSync(file)) fs.unlinkSync(file);
    fs.rmdirSync(temp);
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
