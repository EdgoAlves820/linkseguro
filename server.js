'use strict';
/**
 * LinkSeguro v1.0.0 — servidor local, zero dependências (Node >= 20).
 * Liga só em 127.0.0.1 por padrão. HOST/PORT por variável de ambiente.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { analyzeUrl, analyzePage, scoreSignals, sortSignals, normalizeInput, registrableDomain, mergeSignals } = require('./lib/analyze');
const { fetchSafe, rdapDomain } = require('./lib/net');

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4173);
const PUBLIC_DIR = path.join(__dirname, 'public');
const VERSION = '1.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

// Limite simples de requisições por IP (a ferramenta roda local, mas por segurança).
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 30;
}

async function handleAnalyze(req, res) {
  if (rateLimited(req.socket.remoteAddress || 'local')) {
    return sendJson(res, 429, { error: 'rate_limit' });
  }
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 16384) return sendJson(res, 413, { error: 'too_large' });
  }
  let payload;
  try { payload = JSON.parse(raw || '{}'); } catch { return sendJson(res, 400, { error: 'bad_json' }); }

  let url;
  try {
    url = normalizeInput(payload.url);
  } catch (e) {
    return sendJson(res, 400, { error: 'invalid_url', detail: e.message });
  }

  const lexical = analyzeUrl(url);
  let signals = lexical.signals.map((s) => ({ source: 'initial', ...s }));
  let finalLexical = null;
  const result = {
    version: VERSION,
    input: String(payload.url || '').trim(),
    normalizedUrl: url.href,
    host: lexical.host,
    registrable: lexical.registrable,
    platform: lexical.platform,
    live: null,
    rdap: null,
    page: null,
    signals,
    checkedAt: new Date().toISOString(),
  };

  const live = payload.live !== false;
  if (live) {
    try {
      const fetched = await fetchSafe(url);
      result.live = {
        ok: true,
        finalUrl: fetched.finalUrl.href,
        finalHost: fetched.finalUrl.hostname.toLowerCase(),
        chain: fetched.chain,
        status: fetched.status,
        cert: fetched.cert,
        truncated: fetched.truncated,
      };
      // O destino também passa pela análise de endereço: encurtador que leva
      // a um falso banco precisa somar a imitação de marca do destino.
      if (fetched.finalUrl.href !== url.href) {
        finalLexical = analyzeUrl(fetched.finalUrl);
        signals = mergeSignals(signals, finalLexical.signals);
        result.signals = signals;
      }
      const redirects = fetched.chain.length - 1;
      if (redirects >= 3) signals.push({ id: 'many_redirects', level: 'warn', points: 8, evidence: String(redirects) });
      else if (redirects > 0) signals.push({ id: 'redirects', level: 'info', points: 0, evidence: String(redirects) });

      const finalReg = registrableDomain(fetched.finalUrl.hostname);
      if (finalReg !== lexical.registrable) {
        signals.push({ id: 'final_domain_differs', level: lexical.isShortener ? 'info' : 'warn', points: lexical.isShortener ? 0 : 8, evidence: `${lexical.registrable} → ${finalReg}` });
      }
      if (fetched.status >= 400) {
        signals.push({ id: 'http_error', level: 'info', points: 0, evidence: String(fetched.status) });
      }
      // Certificado
      if (fetched.finalUrl.protocol === 'https:') {
        if (fetched.cert && fetched.cert.validTo) {
          const daysLeft = Math.floor((new Date(fetched.cert.validTo).getTime() - Date.now()) / 86400000);
          result.live.cert.daysLeft = daysLeft;
          if (daysLeft < 0) signals.push({ id: 'cert_expired', level: 'danger', points: 20, evidence: fetched.cert.validTo });
          else if (daysLeft <= 14) signals.push({ id: 'cert_expiring', level: 'warn', points: 2, evidence: String(daysLeft) });
          else signals.push({ id: 'cert_ok', level: 'ok', points: 0, evidence: fetched.cert.issuer || '' });
        } else {
          signals.push({ id: 'cert_unknown', level: 'unknown', points: 0, evidence: '' });
        }
      }
      // Sinais da página
      if (fetched.html) {
        const page = analyzePage(fetched.html, fetched.finalUrl);
        result.page = page.info;
        signals.push(...page.signals);
      } else {
        signals.push({ id: 'page_unknown', level: 'unknown', points: 0, evidence: fetched.contentType || '' });
      }
    } catch (e) {
      result.live = { ok: false, error: e.code || 'FETCH', chain: e.chain || [] };
      // Visita falhou (certificado ruim, timeout, DNS depois de redirecionar):
      // o último endereço tentado ainda é analisado e fundido, para o
      // encurtador que leva a um falso banco não perder os pontos de
      // imitação do destino só porque a página não abriu.
      const attempted = e.attemptedUrl
        || (e.chain && e.chain.length ? e.chain[e.chain.length - 1].url : '');
      let attemptedHost = lexical.host;
      if (attempted && attempted !== url.href) {
        try {
          const attemptedUrl = new URL(attempted);
          attemptedHost = attemptedUrl.hostname.toLowerCase();
          finalLexical = analyzeUrl(attemptedUrl);
          signals = mergeSignals(signals, finalLexical.signals);
          result.signals = signals;
          result.live.finalUrl = attemptedUrl.href;
          result.live.finalHost = attemptedHost;
        } catch { /* endereço tentado inválido: fica só o inicial */ }
      }
      if (e.code === 'TLS') {
        // Certificado inválido é sinal forte, não "não verificado".
        const expired = e.tlsReason === 'expired';
        signals.push({
          id: expired ? 'cert_expired' : 'cert_invalid',
          level: 'danger', points: expired ? 25 : 30,
          evidence: e.tlsReason || '', source: 'final',
        });
        result.live.tlsReason = e.tlsReason || '';
      } else if (e.code === 'BLOCKED') {
        signals.push({ id: 'blocked_private', level: 'danger', points: 30, evidence: attemptedHost });
      } else if (e.code === 'DNS') {
        signals.push({ id: 'dns_failed', level: 'warn', points: 10, evidence: attemptedHost });
      } else {
        signals.push({ id: 'live_unknown', level: 'unknown', points: 0, evidence: e.code || '' });
      }
    }

    // Idade do domínio (RDAP) — só faz sentido para domínio registrável real.
    // Vale o destino (inclusive o tentado quando a visita falhou), não o
    // encurtador: é a idade do domínio final que interessa.
    const reg = result.live && result.live.finalUrl
      ? registrableDomain(new URL(result.live.finalUrl).hostname)
      : lexical.registrable;
    const platform = (finalLexical && finalLexical.platform) || lexical.platform;
    const effectiveShortener = finalLexical ? finalLexical.isShortener : lexical.isShortener;
    if (!platform && !effectiveShortener && reg.includes('.') && !/^\d+\.\d+\.\d+\.\d+$/.test(reg)) {
      result.rdap = await rdapDomain(reg);
      if (result.rdap && result.rdap.ageDays != null) {
        const age = result.rdap.ageDays;
        if (age < 30) signals.push({ id: 'domain_very_new', level: 'danger', points: 25, evidence: `${reg} · ${age}` });
        else if (age < 180) signals.push({ id: 'domain_new', level: 'warn', points: 10, evidence: `${reg} · ${age}` });
        else signals.push({ id: 'domain_age_ok', level: 'ok', points: 0, evidence: `${reg} · ${age}` });
      } else {
        signals.push({ id: 'domain_age_unknown', level: 'unknown', points: 0, evidence: reg });
      }
    } else if (platform || effectiveShortener) {
      signals.push({ id: 'domain_age_platform', level: 'unknown', points: 0, evidence: platform || reg });
    }
  } else {
    signals.push({ id: 'live_skipped', level: 'unknown', points: 0, evidence: '' });
  }

  // Mais grave primeiro, na tela e no relatório.
  signals = sortSignals(signals);
  result.signals = signals;
  const { score, band } = scoreSignals(signals);
  result.score = score;
  result.band = band;
  return sendJson(res, 200, result);
}

// CSP: o script inline mínimo do tema (no <head>, antes do CSS) é liberado
// pelo hash SHA-256 do conteúdo exato dele — sem 'unsafe-inline' para script.
const CSP = (() => {
  let scriptSrc = "'self'";
  try {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
    const inline = html.match(/<script>([\s\S]*?)<\/script>/);
    if (inline) {
      const hash = crypto.createHash('sha256').update(inline[1], 'utf8').digest('base64');
      scriptSrc += ` 'sha256-${hash}'`;
    }
  } catch { /* sem hash, só 'self' */ }
  return `default-src 'self'; style-src 'self' 'unsafe-inline'; script-src ${scriptSrc}; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'`;
})();

const GZIP_EXTS = new Set(['.html', '.css', '.js', '.svg']);

function serveStatic(req, res, url) {
  const pathname = url.pathname;
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const file = path.join(PUBLIC_DIR, rel);
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('404');
  }
  const ext = path.extname(file).toLowerCase();
  let body = fs.readFileSync(file);
  // Sem cache longo: os assets são versionados por ?v=, mas cache longo
  // prenderia o navegador num app.js/styles.css antigo após uma atualização
  // com o mesmo número. Fica no-cache com ETag: o
  // navegador revalida e recebe 304 (sem baixar de novo) se nada mudou.
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': CSP,
    'Referrer-Policy': 'no-referrer',
    'Vary': 'Accept-Encoding',
  };
  if (GZIP_EXTS.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    body = zlib.gzipSync(body);
    headers['Content-Encoding'] = 'gzip';
  }
  headers['ETag'] = `"${crypto.createHash('sha256').update(body).digest('hex').slice(0, 32)}"`;
  if ((req.headers['if-none-match'] || '').includes(headers['ETag'])) {
    res.writeHead(304, headers);
    return res.end();
  }
  headers['Content-Length'] = body.length;
  res.writeHead(200, headers);
  res.end(body);
}

// Só aceita requisição endereçada à própria máquina (anti DNS-rebinding) e,
// na API, Origin da própria origem: outro site aberto no navegador não pode
// disparar análises no LinkSeguro local.
function allowedHostHeader(hostHeader) {
  if (!hostHeader) return false;
  let host = String(hostHeader).trim().toLowerCase();
  if (host.startsWith('[')) {
    const end = host.indexOf(']');
    if (end < 0) return false;
    host = host.slice(1, end);
  } else {
    host = host.split(':')[0];
  }
  const allowed = new Set(['localhost', '127.0.0.1', '::1']);
  if (process.env.HOST) allowed.add(String(process.env.HOST).toLowerCase());
  return allowed.has(host);
}

function allowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // cliente sem Origin (curl, teste): Host já foi conferido
  try {
    const o = new URL(origin);
    return (o.protocol === 'http:' || o.protocol === 'https:')
      && o.host.toLowerCase() === String(req.headers.host || '').toLowerCase()
      && allowedHostHeader(o.host);
  } catch { return false; }
}

const server = http.createServer(async (req, res) => {
  try {
    if (!allowedHostHeader(req.headers.host)) {
      return sendJson(res, 403, { error: 'forbidden_host' });
    }
    const isApi = req.url && req.url.startsWith('/api/');
    if (isApi && !allowedOrigin(req)) {
      return sendJson(res, 403, { error: 'forbidden_origin' });
    }
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (req.method === 'POST' && url.pathname === '/api/analyze') return await handleAnalyze(req, res);
    if (req.method === 'GET' && url.pathname === '/api/health') return sendJson(res, 200, { ok: true, version: VERSION });
    if (req.method === 'GET') return serveStatic(req, res, url);
    res.writeHead(405); res.end();
  } catch (e) {
    console.error(e);
    if (!res.headersSent) sendJson(res, 500, { error: 'internal' });
  }
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`LinkSeguro v${VERSION} rodando em http://${HOST}:${PORT}`);
    console.log('Feche esta janela (ou Ctrl+C) para parar.');
  });
}

module.exports = { server, allowedHostHeader, allowedOrigin };
