'use strict';
/**
 * Verificação ao vivo passiva e segura:
 * - Resolve o DNS e BLOQUEIA IPs privados/reservados (anti-SSRF).
 * - Conecta no IP já validado (lookup fixado), sem nova resolução.
 * - Valida cada redirecionamento (máx. 5), timeouts e limite de corpo.
 * - Não executa JavaScript, não envia formulário, não faz login.
 */
const dns = require('node:dns').promises;
const http = require('node:http');
const https = require('node:https');
const net = require('node:net');

const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 8000;
const DEADLINE_MS = 15000; // teto absoluto da visita inteira (todos os saltos)
const MAX_BODY = 512 * 1024;

function ipv4ToInt(ip) {
  return ip.split('.').reduce((acc, p) => (acc << 8) + Number(p), 0) >>> 0;
}

/** IPv6 -> 8 grupos de 16 bits, ou null se inválido. Aceita ::, zona e IPv4 embutido. */
function parseIpv6(addr) {
  let a = String(addr || '').toLowerCase().replace(/^\[|\]$/g, '');
  const zone = a.indexOf('%');
  if (zone >= 0) a = a.slice(0, zone);
  if (!a.includes(':')) return null;
  // IPv4 embutido no fim (::ffff:127.0.0.1) vira dois grupos hex.
  const v4 = a.match(/(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const octets = v4.slice(1).map(Number);
    if (octets.some((o) => o > 255)) return null;
    const hi = ((octets[0] << 8) | octets[1]).toString(16);
    const lo = ((octets[2] << 8) | octets[3]).toString(16);
    a = a.slice(0, v4.index) + hi + ':' + lo;
  }
  const halves = a.split('::');
  if (halves.length > 2) return null;
  const parsePart = (part) => {
    if (!part) return [];
    const groups = part.split(':');
    if (groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
    return groups.map((g) => parseInt(g, 16));
  };
  const left = parsePart(halves[0]);
  const right = halves.length === 2 ? parsePart(halves[1]) : [];
  if (left === null || right === null) return null;
  if (halves.length === 1) return left.length === 8 ? left : null;
  const missing = 8 - left.length - right.length;
  if (missing < 1) return null;
  return [...left, ...Array(missing).fill(0), ...right];
}

function ipv4IsPrivate(n) {
  const ranges = [
    [0x00000000, 8],   // 0.0.0.0/8
    [0x0a000000, 8],   // 10/8 privado
    [0x64400000, 10],  // 100.64/10 CGNAT
    [0x7f000000, 8],   // 127/8 loopback
    [0xa9fe0000, 16],  // 169.254/16 link-local
    [0xac100000, 12],  // 172.16/12 privado
    [0xc0000000, 24],  // 192.0.0/24
    [0xc0000200, 24],  // 192.0.2/24 TEST-NET-1
    [0xc0a80000, 16],  // 192.168/16 privado
    [0xc6120000, 15],  // 198.18/15 benchmark
    [0xc6336400, 24],  // 198.51.100/24 TEST-NET-2
    [0xcb007100, 24],  // 203.0.113/24 TEST-NET-3
    [0xe0000000, 4],   // 224/4 multicast
    [0xf0000000, 4],   // 240/4 reservado (inclui broadcast)
  ];
  return ranges.some(([base, bits]) => {
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return (n & mask) === (base & mask);
  });
}

function isPrivateIp(ip) {
  if (!ip) return true;
  const addr = String(ip).toLowerCase().replace(/^\[|\]$/g, '');
  if (net.isIPv4(addr)) return ipv4IsPrivate(ipv4ToInt(addr));
  const g = parseIpv6(addr);
  if (!g) return true; // não é IP válido: trata como bloqueado
  const embeddedV4 = ((g[6] << 16) | g[7]) >>> 0;
  // :: (unspecified), ::1 (loopback) e IPv4 compatível ::a.b.c.d (legado)
  if (g.slice(0, 6).every((x) => x === 0)) {
    if (g[6] === 0 && (g[7] === 0 || g[7] === 1)) return true;
    return ipv4IsPrivate(embeddedV4);
  }
  // IPv4 mapeado ::ffff:a.b.c.d em qualquer forma (::ffff:7f00:1 inclusive)
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) {
    return ipv4IsPrivate(embeddedV4);
  }
  // NAT64 64:ff9b::/96 (público, embute IPv4) e 64:ff9b:1::/48 (local)
  if (g[0] === 0x0064 && g[1] === 0xff9b) {
    if (g[2] === 0x0001) return true;
    return ipv4IsPrivate(embeddedV4);
  }
  if (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) return true; // 100::/64 descarte
  if ((g[0] & 0xfe00) === 0xfc00) return true;  // fc00::/7 unique-local
  if ((g[0] & 0xffc0) === 0xfe80) return true;  // fe80::/10 link-local
  if ((g[0] & 0xffc0) === 0xfec0) return true;  // fec0::/10 site-local (legado)
  if ((g[0] & 0xff00) === 0xff00) return true;  // ff00::/8 multicast
  if (g[0] === 0x2001 && g[1] === 0x0db8) return true; // 2001:db8::/32 documentação
  if (g[0] === 0x2001 && g[1] === 0x0002) return true; // 2001:2::/48 benchmark
  if (g[0] === 0x2001 && (g[1] & 0xfff0) === 0x0010) return true; // ORCHID (legado)
  if (g[0] === 0x2001 && (g[1] & 0xfff0) === 0x0020) return true; // ORCHIDv2
  if ((g[0] & 0xfff0) === 0x3ff0) return true;  // 3fff::/20 documentação
  if (g[0] === 0x5f00) return true;             // 5f00::/16 SRv6 SIDs
  // 6to4 2002::/16 embute o IPv4 nos grupos 1-2
  if (g[0] === 0x2002) return ipv4IsPrivate(((g[1] << 16) | g[2]) >>> 0);
  return false;
}

const BLOCKED_HOSTNAMES = new Set(['localhost', 'metadata.google.internal']);

/**
 * 198.18.0.0/15 é a faixa "benchmark" que proxies com DNS fake-IP
 * (Clash, Surge e similares) usam para mapear domínios públicos.
 * Nesse caso o IP do sistema não é o real: validamos o IP de verdade
 * via DNS-over-HTTPS e conectamos só nele, se for público.
 */
function isFakeIpRange(ip) {
  if (!net.isIPv4(ip)) return false;
  const n = ipv4ToInt(ip);
  return ((n & 0xfffe0000) >>> 0) === 0xc6120000; // 198.18.0.0/15
}

async function dohResolve(host) {
  const endpoints = [
    (name, type) => `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
    (name, type) => `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
  ];
  for (const make of endpoints) {
    try {
      const out = [];
      for (const type of ['A', 'AAAA']) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        try {
          const res = await fetch(make(host, type), {
            signal: controller.signal,
            headers: { Accept: 'application/dns-json' },
          });
          if (!res.ok) continue;
          const data = await res.json();
          for (const ans of data.Answer || []) {
            if (ans.type === 1 && net.isIPv4(ans.data)) out.push({ address: ans.data, family: 4 });
            if (ans.type === 28 && net.isIPv6(ans.data)) out.push({ address: ans.data, family: 6 });
          }
        } finally { clearTimeout(timer); }
      }
      if (out.length) return out;
    } catch { /* tenta o próximo */ }
  }
  return [];
}

/** Resolve e valida: devolve [{address, family}] só com IPs públicos. */
async function resolvePublic(hostname) {
  const host = String(hostname || '').toLowerCase().replace(/\.$/, '');
  if (!host || BLOCKED_HOSTNAMES.has(host) || host.endsWith('.local') || host.endsWith('.internal')) {
    throw Object.assign(new Error('blocked_host'), { code: 'BLOCKED' });
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw Object.assign(new Error('blocked_ip'), { code: 'BLOCKED' });
    return [{ address: host, family: net.isIPv6(host) ? 6 : 4 }];
  }
  let records;
  try {
    records = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    throw Object.assign(new Error('dns_failed'), { code: 'DNS' });
  }
  if (!records.length) throw Object.assign(new Error('dns_failed'), { code: 'DNS' });
  // DNS fake-IP de proxy: valida o IP real via DoH antes de conectar.
  if (records.every((r) => isFakeIpRange(r.address))) {
    const real = await dohResolve(host);
    if (!real.length) throw Object.assign(new Error('dns_failed'), { code: 'DNS' });
    if (real.some((r) => isPrivateIp(r.address))) {
      throw Object.assign(new Error('blocked_ip'), { code: 'BLOCKED' });
    }
    return real;
  }
  // Se QUALQUER endereço for privado, bloqueia tudo (anti DNS-rebinding).
  if (records.some((r) => isPrivateIp(r.address))) {
    throw Object.assign(new Error('blocked_ip'), { code: 'BLOCKED' });
  }
  return records;
}

/**
 * Erro de certificado TLS -> motivo simples. Sem isso, certificado inválido
 * (expirado, autoassinado, nome errado) cairia em "não verificado" com
 * 0 pontos, porque o Node recusa a conexão antes de qualquer resposta.
 */
function classifyTlsError(err) {
  const code = String((err && err.code) || '');
  const msg = String((err && err.message) || '');
  if (code === 'CERT_HAS_EXPIRED' || /certificate has expired/i.test(msg)) return 'expired';
  if (['DEPTH_ZERO_SELF_SIGNED_CERT', 'SELF_SIGNED_CERT_IN_CHAIN'].includes(code)
    || /self[- ]signed/i.test(msg)) return 'self_signed';
  if (code === 'ERR_TLS_CERT_ALTNAME_INVALID' || /altname|does not match/i.test(msg)) return 'name_mismatch';
  if (['UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY',
    'UNABLE_TO_GET_ISSUER_CERT', 'CERT_UNTRUSTED', 'INVALID_CA',
    'CERT_SIGNATURE_FAILURE', 'CERT_NOT_YET_VALID', 'CERT_REVOKED'].includes(code)
    || /unable to verify|certificate/i.test(msg)) return 'untrusted';
  return null;
}

function requestOnce(url, addresses, budgetMs) {
  return new Promise((resolve, reject) => {
    const isHttps = url.protocol === 'https:';
    const lib = isHttps ? https : http;
    const pinned = addresses[0];
    const req = lib.request({
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: 'GET',
      // Sem agente global: com NODE_USE_ENV_PROXY, o Node mandaria a
      // requisição por um proxy do ambiente e o lookup fixado no IP
      // validado seria contornado. A conexão é sempre direta no IP validado.
      agent: false,
      servername: isHttps && !net.isIP(url.hostname) ? url.hostname : undefined,
      // Lookup fixado no IP já validado: sem segunda resolução.
      lookup: (hostname, options, cb) => {
        if (typeof options === 'function') { cb = options; options = {}; }
        if (options && options.all) cb(null, [pinned]);
        else cb(null, pinned.address, pinned.family);
      },
      headers: {
        'User-Agent': 'LinkSeguro/1.0 (verificacao passiva; sem login)',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
        'Accept-Encoding': 'identity',
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.5',
      },
      timeout: Math.max(1, Math.min(TIMEOUT_MS, budgetMs || TIMEOUT_MS)),
    }, (res) => {
      // Captura o certificado já: depois do corpo, res.socket pode ser null.
      let cert = null;
      try {
        if (isHttps && res.socket && res.socket.getPeerCertificate) {
          const c = res.socket.getPeerCertificate();
          if (c && c.valid_to) {
            cert = {
              validFrom: c.valid_from || '',
              validTo: c.valid_to || '',
              issuer: (c.issuer && (c.issuer.O || c.issuer.CN)) || '',
              authorized: res.socket.authorized === true,
            };
          }
        }
      } catch { cert = null; }
      const chunks = [];
      let size = 0;
      let truncated = false;
      res.on('data', (chunk) => {
        size += chunk.length;
        if (size > MAX_BODY) { truncated = true; req.destroy(); return; }
        chunks.push(chunk);
      });
      res.on('end', () => finish());
      res.on('close', () => finish());
      let done = false;
      function finish() {
        if (done) return; done = true;
        resolve({
          status: res.statusCode || 0,
          headers: res.headers || {},
          body: Buffer.concat(chunks).toString('utf8'),
          truncated,
          cert,
        });
      }
    });
    // Deadline absoluto desta requisição: conta mesmo se o servidor
    // responder a conta-gotas (o timeout de socket só conta inatividade).
    const hardTimer = setTimeout(() => {
      req.destroy(Object.assign(new Error('timeout'), { code: 'TIMEOUT' }));
    }, Math.max(1, budgetMs || TIMEOUT_MS));
    if (hardTimer.unref) hardTimer.unref();
    req.on('timeout', () => req.destroy(Object.assign(new Error('timeout'), { code: 'TIMEOUT' })));
    req.on('error', (e) => { clearTimeout(hardTimer); reject(e); });
    req.on('close', () => clearTimeout(hardTimer));
    req.end();
  });
}

/**
 * Busca a página seguindo redirecionamentos validados um a um.
 * Devolve { finalUrl, chain: [{url,status}], status, html, cert, truncated }
 */
async function fetchSafe(startUrl, opts = {}) {
  const deadlineMs = opts.deadlineMs || DEADLINE_MS;
  const resolver = opts.resolver || resolvePublic;
  const startedAt = Date.now();
  const remaining = () => deadlineMs - (Date.now() - startedAt);
  const timeoutError = (chain) => Object.assign(new Error('timeout'), { code: 'TIMEOUT', chain });
  let current = new URL(startUrl.href);
  const chain = [];
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (current.protocol !== 'http:' && current.protocol !== 'https:') {
      throw Object.assign(new Error('bad_scheme'), { code: 'SCHEME', chain, attemptedUrl: current.href });
    }
    if (remaining() <= 0) throw Object.assign(timeoutError(chain), { attemptedUrl: current.href });
    let addresses;
    try {
      addresses = await Promise.race([
        resolver(current.hostname),
        new Promise((_, reject) => {
          const t = setTimeout(() => reject(timeoutError(chain)), remaining());
          if (t.unref) t.unref();
        }),
      ]);
    } catch (e) {
      // O endereço tentado vai junto no erro: quem chamou analisa o destino
      // mesmo quando a visita falha (DNS, bloqueio, timeout).
      if (e && !e.chain) e.chain = chain;
      if (e && !e.attemptedUrl) e.attemptedUrl = current.href;
      throw e;
    }
    if (remaining() <= 0) throw Object.assign(timeoutError(chain), { attemptedUrl: current.href });
    let res;
    try {
      res = await requestOnce(current, addresses, Math.min(TIMEOUT_MS, remaining()));
    } catch (e) {
      const tlsReason = current.protocol === 'https:' ? classifyTlsError(e) : null;
      if (tlsReason) {
        throw Object.assign(new Error('tls_invalid'), {
          code: 'TLS', tlsReason, attemptedUrl: current.href,
          chain: [...chain, { url: current.href, status: 0 }],
        });
      }
      if (e && !e.chain) e.chain = chain;
      if (e && !e.attemptedUrl) e.attemptedUrl = current.href;
      throw e;
    }
    chain.push({ url: current.href, status: res.status });
    const location = res.headers.location;
    if ([301, 302, 303, 307, 308].includes(res.status) && location) {
      if (hop === MAX_REDIRECTS) {
        let attemptedUrl = current.href;
        try { attemptedUrl = new URL(location, current.href).href; } catch { /* mantém o atual */ }
        throw Object.assign(new Error('too_many_redirects'), { code: 'REDIRECTS', chain, attemptedUrl });
      }
      current = new URL(location, current.href);
      continue;
    }
    const type = String(res.headers['content-type'] || '');
    return {
      finalUrl: current,
      chain,
      status: res.status,
      html: /text\/html|application\/xhtml/i.test(type) || !type ? res.body : '',
      contentType: type,
      cert: res.cert,
      truncated: res.truncated,
    };
  }
  throw Object.assign(new Error('too_many_redirects'), {
    code: 'REDIRECTS', chain, attemptedUrl: current.href,
  });
}

/**
 * Idade/registro do domínio via RDAP público. Só o domínio é consultado.
 * Redirecionamentos são manuais e validados um a um (só HTTPS, teto de
 * saltos, destino resolvendo para IP público) para a consulta não virar
 * caminho alternativo de SSRF. Limite restante, honesto: o fetch resolve o
 * DNS de novo ao conectar (não fixa o IP validado como a visita passiva),
 * então um DNS que mudasse entre a validação e a conexão não é barrado aqui;
 * o risco é baixo porque os destinos são os servidores RDAP oficiais
 * alcançados a partir de rdap.org, e nenhum dado nosso vai na requisição.
 */
async function rdapDomain(domain, opts = {}) {
  const fetchImpl = opts.fetchImpl || fetch;
  const resolver = opts.resolver || resolvePublic;
  const budgetMs = opts.timeoutMs || 5000;
  const startedAt = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), budgetMs);
  try {
    let url = new URL(`https://rdap.org/domain/${encodeURIComponent(domain)}`);
    let data = null;
    for (let hop = 0; hop <= 5; hop++) {
      if (url.protocol !== 'https:') return null;
      // Valida o destino antes de conectar (bloqueia IP privado/localhost),
      // dentro do mesmo orçamento total da consulta.
      const remainingMs = budgetMs - (Date.now() - startedAt);
      if (remainingMs <= 0) return null;
      try {
        await Promise.race([
          resolver(url.hostname),
          new Promise((_, reject) => {
            const t = setTimeout(() => reject(new Error('rdap_timeout')), remainingMs);
            if (t.unref) t.unref();
          }),
        ]);
      } catch { return null; }
      const res = await fetchImpl(url.href, {
        signal: controller.signal,
        headers: { Accept: 'application/rdap+json', 'User-Agent': 'LinkSeguro/1.0' },
        redirect: 'manual',
      });
      if ([301, 302, 303, 307, 308].includes(res.status)) {
        const location = res.headers && typeof res.headers.get === 'function'
          ? res.headers.get('location') : (res.headers || {}).location;
        if (!location || hop === 5) return null;
        url = new URL(location, url.href);
        continue;
      }
      if (!res.ok) return null;
      const text = await res.text();
      if (text.length > 1024 * 1024) return null;
      data = JSON.parse(text);
      break;
    }
    if (!data) return null;
    const events = Array.isArray(data.events) ? data.events : [];
    const find = (action) => events.find((e) => e.eventAction === action)?.eventDate || '';
    const registered = find('registration');
    const expires = find('expiration');
    const ageDays = registered
      ? Math.max(0, Math.floor((Date.now() - new Date(registered).getTime()) / 86400000))
      : null;
    return {
      domain,
      registered: registered ? registered.slice(0, 10) : '',
      expires: expires ? expires.slice(0, 10) : '',
      ageDays,
      status: Array.isArray(data.status) ? data.status.slice(0, 4) : [],
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = {
  isPrivateIp, isFakeIpRange, resolvePublic, fetchSafe, rdapDomain,
  classifyTlsError, parseIpv6, MAX_REDIRECTS,
};
