'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { server } = require('../server');
const pkg = require('../package.json');

let base;
before(async () => {
  await new Promise((res) => server.listen(0, '127.0.0.1', res));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

function get(pathname, headers = {}) {
  return new Promise((resolve, reject) => {
    http.get(base + pathname, { headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    }).on('error', reject);
  });
}

test('asset: gzip + no-cache com ETag (sem cache longo)', async () => {
  const r = await get(`/app.js?v=${pkg.version}`, { 'Accept-Encoding': 'gzip' });
  assert.equal(r.status, 200);
  assert.equal(r.headers['content-encoding'], 'gzip');
  assert.equal(r.headers['cache-control'], 'no-cache');
  assert.ok(r.headers['etag'], 'ETag presente');
  const plain = zlib.gunzipSync(r.body).toString('utf8');
  assert.match(plain, /applyTheme/);
  assert.ok(r.body.length < plain.length, 'gzip menor que o original');
  // Revalidação: mesmo ETag -> 304 sem corpo
  const again = await get(`/app.js?v=${pkg.version}`, { 'Accept-Encoding': 'gzip', 'If-None-Match': r.headers['etag'] });
  assert.equal(again.status, 304);
  assert.equal(again.body.length, 0);
});

test('HTML: gzip e no-cache; sem Accept-Encoding, sem gzip', async () => {
  const html = await get('/', { 'Accept-Encoding': 'gzip' });
  assert.equal(html.headers['content-encoding'], 'gzip');
  assert.equal(html.headers['cache-control'], 'no-cache');
  const css = await get(`/styles.css?v=${pkg.version}`);
  assert.equal(css.headers['cache-control'], 'no-cache');
  assert.equal(css.headers['content-encoding'], undefined, 'sem Accept-Encoding, sem gzip');
});

test('index: app.js com defer, assets na versão atual e CSP libera o script inline do tema', async () => {
  const html = (await get('/')).body.toString('utf8');
  assert.match(html, new RegExp(`app\\.js\\?v=${pkg.version.replace(/\./g, '\\.')}" defer`));
  assert.match(html, new RegExp(`styles\\.css\\?v=${pkg.version.replace(/\./g, '\\.')}"`));
  const inline = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(inline, 'script inline do tema existe');
  assert.ok(html.indexOf(inline[0]) < html.indexOf('styles.css'), 'tema antes do CSS');
  const hash = crypto.createHash('sha256').update(inline[1], 'utf8').digest('base64');
  const r = await get('/');
  assert.ok(r.headers['content-security-policy'].includes(`'sha256-${hash}'`), 'CSP contém o hash do script inline');
  assert.ok(!r.headers['content-security-policy'].includes("script-src 'self' 'unsafe-inline'"));
});

function post(pathname, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(base + pathname, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data), ...headers },
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    req.end(data);
  });
}

test('Host estranho é recusado (anti DNS-rebinding)', async () => {
  const r = await get('/', { Host: 'site-malicioso.example' });
  assert.equal(r.status, 403);
  const ok = await get('/', { Host: `localhost:${server.address().port}` });
  assert.equal(ok.status, 200);
});

test('Origin de outro site não dispara análise; mesma origem pode', async () => {
  const evil = await post('/api/analyze',
    { url: 'https://exemplo.com', live: false },
    { Origin: 'https://site-malicioso.example' });
  assert.equal(evil.status, 403);
  const own = await post('/api/analyze',
    { url: 'https://exemplo.com/%zz', live: false },
    { Origin: base });
  assert.equal(own.status, 200);
  const data = JSON.parse(own.body);
  assert.ok(data.signals.some((s) => s.id === 'malformed_encoding'));
});
