'use strict';
/* Precisão da detecção: marcas, destino do redirecionamento e certificado. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const https = require('node:https');
const { sortSignals } = require('../lib/analyze');
const TEST_CERT = `-----BEGIN CERTIFICATE-----
MIIDTDCCAjSgAwIBAgIUPgfjRkdq4SveBVk0+F9mir0m4uowDQYJKoZIhvcNAQEL
BQAwIzEhMB8GA1UEAwwYbnViYW5rLXNlZ3VyYW5jYS5leGFtcGxlMB4XDTI2MTIy
MzEzNTAwM1oXDTM2MTIyMDEzNTAwM1owIzEhMB8GA1UEAwwYbnViYW5rLXNlZ3Vy
YW5jYS5leGFtcGxlMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2XVf
BCLOeEcYIjvtz49ELvkoyPV0usPoXJAYNAwtrADfgufYAeuMs0nOBb9KMR0pijJ3
zjyLswOz0MCHUw+eFAgDnafQC9QJaJwNtR43DWkz6hsojt6+gpPZajY+o128Q+gR
zPwQjMd6pE1G++zfDCB61Of8mq446YLqD9OCGoIl+q9htUluJ9v5SlfqQhKtAE0R
MDzWU1kHGxNsCapjfAHuDhUU2fy0KNrRn4SpfgUjr3moSZuB/tGoyVzvzwoA9eGB
CDavdBEuBhTz6XcGzfMhQ3pbHIq/kt285V7tPfWSqa6M4p8C0tm5rr2wzn3JZwZ/
73V7tcUatMppjuDL0QIDAQABo3gwdjAdBgNVHQ4EFgQUCnbhSE+mUXriFCFwYdwM
f7oX79kwHwYDVR0jBBgwFoAUCnbhSE+mUXriFCFwYdwMf7oX79kwDwYDVR0TAQH/
BAUwAwEB/zAjBgNVHREEHDAaghhudWJhbmstc2VndXJhbmNhLmV4YW1wbGUwDQYJ
KoZIhvcNAQELBQADggEBACGcDurn4Wb3HRhHdpiUusVpXkelO8xn8R0gI7k9kA68
3KTgiufVr+yto2wFt11c2ewMFrNB9SEkRvOhszcGJ9xkNtdH4peVXyGF1L8XF9Ub
QmzXewkyjbt5bl7/o1voLTOfYxJ25a3H6Fsqit6Qy9QBHOj9fIkzIdXR09zVSJCl
Yh3ZKEhs5jnxjioCZ8HURIo1gSuXasE7Z5Ajrw3wsm3oPydSreRJY6RnxytO4u+X
YVMOm9ZYSNqRNrxx3Gm+XI3I3xF1TZJOt6wVioana58cffjclHQpX6XUNIRrwxj5
34cNQJZMbPVQRhpJq0oCuwxpc1vBfLVSW5Sl4CuB8BY=
-----END CERTIFICATE-----`;
const TEST_KEY = `-----BEGIN PRIVATE KEY-----
MIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQDZdV8EIs54Rxgi
O+3Pj0Qu+SjI9XS6w+hckBg0DC2sAN+C59gB64yzSc4Fv0oxHSmKMnfOPIuzA7PQ
wIdTD54UCAOdp9AL1AlonA21HjcNaTPqGyiO3r6Ck9lqNj6jXbxD6BHM/BCMx3qk
TUb77N8MIHrU5/yarjjpguoP04IagiX6r2G1SW4n2/lKV+pCEq0ATREwPNZTWQcb
E2wJqmN8Ae4OFRTZ/LQo2tGfhKl+BSOveahJm4H+0ajJXO/PCgD14YEINq90ES4G
FPPpdwbN8yFDelscir+S3bzlXu099ZKprozinwLS2bmuvbDOfclnBn/vdXu1xRq0
ymmO4MvRAgMBAAECggEAGUfW4wE05bDGMnyrGf063QckYbB/gJLz+Yba+XoM+Tkk
wvA3IYoD0ngbFnn1ox4TzTguy3AogYhFqFgpo1NmekewO+zdd/KPoXS69zprBgkb
+vRrU6i7lyyfEwT5ZT6pe2+IWj9XoTYzoNRHE1SnXZ6NCSFrMYRdo3APzAU30+Lk
mwT3IjGR2clZw2Ohkgx07D47mgnIcnde9LQQMf9+HxO41YRGf72+kFjl4Ldz0Y6T
pNRClturPSL58v4ERVNZEsDoytQbA1a41Ef0GTdjUbIVFicufFF7JvLT5zbM7Ttz
pIel6qYWbWVsjtCPWnZp0TtaefTHAJ+fN+bWY8Nt7QKBgQD5mfvHdJfldrMwrf3W
pGijhaUbtHxePxeR/I9sQodsP5qD/UBi7OyAoYsKy0mNxh+YJB3/Qq+Yu62LnceG
ECiP1GjNV5SNoCDTVuDEr6Djf+X/iSFTlfNj4cA6UDRFvALHP8TbaJpkw8D/cUQH
5lwQ2swUkLJBhOYwa/ppbMwSfwKBgQDfCHK/vsV9sVqpVnM+me8E62nFKD4M4tX9
Zi8peUMEL73wFsY/FHfZAasG/BpuTq5d5tIwD/OJARNpaQGHms6LkhmYUIpIBDKb
s2CojPJx5JmwUb3GZElbNP8skJLG0miAFSnSMXmcXNo7jy/eOsMxsD3sc6dF+Jpg
RVDyxg5ZrwKBgDZyeJHRxTCw6/W6fpzL0GebR6D7hgWpDaMyzLZ47MGYPkR8ggcS
V6TXmFUKc0kR5uJxPnnoOhW/GuRRzqxX6gE1/IaOjEE4pPB1CyLcjOQTikBr0XFC
TI2FOUF/LWfo01JTfsW907AXY4pVUtnGTl7+23XA+qGANBZr93v316xRAoGADMaF
HCqnUV3ZXZ3QGCPlJxj9BAgcFczgiRVTWkLR7el2LcyAKpjXjJyl2U6TjQIAxuwz
2gDv6Echf4Y+SjA56JDD2o+yfBGRfI232a/JK3D2xLzJ7BVOhmTwwPK/FZhz1/Je
ZOXkm2pOLd8z1Lz09WGtCmBNkpp87UrLKjziEY0CgYBe++Zp46jRDNcCccn/NBiO
/+wAS7IfVQNA3wW3kruyfkBdN2XbXGDUb+5lKUyRm3ByvFtPWziTotQui3fYnHCV
WhReWOyzbaReTXl3D6oCuCeKav8jAmTVsFFxp/Cy/vZ9b3mXI+Zc+SPbHg+vmHV8
VOuZoq9OAGlX3m/iajVPAA==
-----END PRIVATE KEY-----`;

const { analyzeUrl, analyzePage, scoreSignals, normalizeInput, mergeSignals } = require('../lib/analyze');
const { isPrivateIp, classifyTlsError, fetchSafe, rdapDomain } = require('../lib/net');

const ids = (url) => analyzeUrl(normalizeInput(url)).signals.map((s) => s.id);
const scoreOf = (url) => scoreSignals(analyzeUrl(normalizeInput(url)).signals);

test('marca contida em palavra comum não é imitação (falsos positivos)', () => {
  for (const url of [
    'https://internacional.com.br', 'https://interativa.com.br',
    'https://pineapple.com', 'https://caixadeideias.com.br',
    'https://amazon.de', 'https://amazon.co.uk', 'https://contabilidade.com.br',
  ]) {
    assert.ok(!ids(url).includes('brand_impersonation'), url);
    assert.equal(scoreOf(url).band, 'low', url);
  }
});

test('bb-seguranca e marcas novas pontuam; oficiais não', () => {
  assert.ok(ids('https://bb-seguranca.com').includes('brand_impersonation'));
  assert.ok(scoreOf('https://bb-seguranca.com').score >= 35);
  for (const [fake, official] of [
    ['https://sicoob-seguranca.com', 'https://www.sicoob.com.br'],
    ['https://c6-seguranca.com', 'https://c6bank.com.br'],
    ['https://pagbank-atendimento.com', 'https://pagbank.com.br'],
    ['https://ifood-promocao.com', 'https://ifood.com.br'],
    ['https://americanas-ofertas.com', 'https://americanas.com.br'],
    ['https://casasbahia-promo.com', 'https://casasbahia.com.br'],
    ['https://nubankseguranca.com', 'https://nubank.com.br'],
  ]) {
    assert.ok(ids(fake).includes('brand_impersonation'), fake);
    assert.ok(!ids(official).includes('brand_impersonation'), official);
  }
  // O imitador clássico continua alto risco.
  assert.equal(scoreOf('http://nubank-seguranca.verifique-conta.xyz/login').band, 'high');
});

test('codificação quebrada (%zz) vira sinal, nunca exceção', () => {
  const found = ids('https://exemplo.com/%zz');
  assert.ok(found.includes('malformed_encoding'));
  assert.ok(ids('https://exemplo.com/%zz/nubank').includes('brand_in_path'));
});

test('destino final é analisado e fundido sem duplicar (encurtador -> falso banco)', () => {
  const initial = analyzeUrl(normalizeInput('https://bit.ly/3abc')).signals;
  const final = analyzeUrl(normalizeInput('http://nubank-seguranca.verifique-conta.xyz/login')).signals;
  const merged = mergeSignals(initial, final);
  const brand = merged.find((s) => s.id === 'brand_impersonation');
  assert.ok(brand, 'imitação de marca do destino entra');
  assert.equal(brand.source, 'final');
  assert.ok(merged.some((s) => s.id === 'shortener' && s.source === 'initial'));
  assert.ok(merged.some((s) => s.id === 'http_no_tls'));
  assert.ok(!merged.some((s) => s.id === 'https_ok'), 'HTTPS do inicial não mascara destino HTTP');
  assert.equal(scoreSignals(merged).band, 'high');
  // Mesmo sinal nos dois endereços conta uma vez, com as duas evidências.
  const both = mergeSignals(
    analyzeUrl(normalizeInput('https://exemplo.xyz/a')).signals,
    analyzeUrl(normalizeInput('https://outro.xyz/b')).signals,
  );
  const tlds = both.filter((s) => s.id === 'suspicious_tld');
  assert.equal(tlds.length, 1);
  assert.equal(tlds[0].points, 5);
  assert.equal(tlds[0].source, 'both');
});

test('sinal com pontos de risco nunca é nível positivo', () => {
  const samples = [
    'https://exemplo.xyz/', 'https://a-b-c.exemplo.com/', 'https://exemplo.com/' + 'a'.repeat(130),
  ].flatMap((u) => analyzeUrl(normalizeInput(u)).signals);
  samples.push(...analyzePage(
    '<title>Loja</title><p>Comprar R$ 10 no Pix</p>',
    new URL('https://loja.example/'),
  ).signals);
  for (const s of samples) {
    if (s.points > 0) assert.ok(['warn', 'danger'].includes(s.level), `${s.id}:${s.level}:${s.points}`);
  }
  const tld = analyzeUrl(normalizeInput('https://exemplo.xyz/')).signals
    .find((s) => s.id === 'suspicious_tld');
  assert.equal(tld.level, 'warn');
});

test('erro de certificado TLS é classificado (não vira "não verificado")', () => {
  assert.equal(classifyTlsError({ code: 'CERT_HAS_EXPIRED' }), 'expired');
  assert.equal(classifyTlsError({ code: 'DEPTH_ZERO_SELF_SIGNED_CERT' }), 'self_signed');
  assert.equal(classifyTlsError({ code: 'SELF_SIGNED_CERT_IN_CHAIN' }), 'self_signed');
  assert.equal(classifyTlsError({ code: 'ERR_TLS_CERT_ALTNAME_INVALID' }), 'name_mismatch');
  assert.equal(classifyTlsError({ code: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' }), 'untrusted');
  assert.equal(classifyTlsError({ code: 'ECONNRESET' }), null);
});

test('isPrivateIp fecha IPv4 mapeado/compatível e faixas IPv6 reservadas', () => {
  for (const ip of [
    '::ffff:7f00:1', '::ffff:127.0.0.1', '::127.0.0.1', '::1', '::',
    'fe80::1', 'febf::1', 'fec0::1', 'fc00::1', 'fdff::1', 'ff02::1',
    '2001:db8::1', '100::1', '64:ff9b::7f00:1', '64:ff9b:1::1',
    '2002:7f00:1::', '3fff::1',
  ]) assert.equal(isPrivateIp(ip), true, ip);
  for (const ip of [
    '::ffff:808:808', '64:ff9b::808:808', '2002:808:808::',
    '2606:2800:220:1:248:1893:25c8:1946', '8.8.8.8',
  ]) assert.equal(isPrivateIp(ip), false, ip);
});

test('formulário com atributos sem aspas e campo de cartão variado', () => {
  const unquoted = '<title>x</title><form action=https://coletor.xyz/r method=post>'
    + '<input type=password name=senha></form>';
  assert.ok(analyzePage(unquoted, new URL('https://exemplo.com/')).signals
    .some((s) => s.id === 'form_cross_domain'));
  const card = '<title>x</title><form action=https://coletor.xyz/r>'
    + '<input name=numeroCartao><input name=cvv></form>';
  assert.ok(analyzePage(card, new URL('https://exemplo.com/')).signals
    .some((s) => s.id === 'form_cross_domain'));
  const autocomplete = '<title>x</title><form action=https://coletor.xyz/r>'
    + '<input autocomplete=cc-number></form>';
  assert.ok(analyzePage(autocomplete, new URL('https://exemplo.com/')).signals
    .some((s) => s.id === 'form_cross_domain'));
  const third = analyzePage(
    '<title>x</title><script src=https://cdn.outro.com/a.js></script>',
    new URL('https://exemplo.com/'),
  );
  assert.deepEqual(third.info.thirdParty, ['cdn.outro.com']);
});

test('deadline absoluto: servidor a conta-gotas não prende a visita', async () => {
  const drip = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    const timer = setInterval(() => res.write('x'), 50);
    res.on('close', () => clearInterval(timer));
  });
  await new Promise((r) => drip.listen(0, '127.0.0.1', r));
  try {
    const started = Date.now();
    await assert.rejects(
      () => fetchSafe(new URL(`http://127.0.0.1:${drip.address().port}/`), {
        deadlineMs: 400,
        resolver: async () => [{ address: '127.0.0.1', family: 4 }],
      }),
      (e) => e.code === 'TIMEOUT',
    );
    assert.ok(Date.now() - started < 3000, 'cortou perto do deadline');
  } finally {
    drip.closeAllConnections?.();
    await new Promise((r) => drip.close(r));
  }
});

test('RDAP: redirecionamento manual validado (sem virar SSRF)', async () => {
  const resolver = async (host) => {
    if (host === '127.0.0.1' || host === 'localhost') {
      throw Object.assign(new Error('blocked'), { code: 'BLOCKED' });
    }
    return [{ address: '93.184.216.34', family: 4 }];
  };
  const json = (obj) => ({
    ok: true, status: 200, headers: { get: () => null },
    text: async () => JSON.stringify(obj),
  });
  const redirect = (location) => ({
    ok: false, status: 302, headers: { get: (h) => (h === 'location' ? location : null) },
    text: async () => '',
  });
  const events = { events: [{ eventAction: 'registration', eventDate: '2000-01-01T00:00:00Z' }] };
  // Redirect HTTPS válido é seguido.
  let calls = 0;
  const ok = await rdapDomain('exemplo.com', {
    resolver,
    fetchImpl: async () => (++calls === 1 ? redirect('https://rdap.exemplo.net/domain/exemplo.com') : json(events)),
  });
  assert.equal(ok.registered, '2000-01-01');
  // Redirect para HTTP ou para endereço privado é recusado.
  assert.equal(await rdapDomain('exemplo.com', {
    resolver, fetchImpl: async () => redirect('http://rdap.exemplo.net/domain/exemplo.com'),
  }), null);
  assert.equal(await rdapDomain('exemplo.com', {
    resolver, fetchImpl: async () => redirect('https://127.0.0.1/domain/exemplo.com'),
  }), null);
});

test('marca-palavra-comum com palavra comum não é imitação; com golpe junto, é', () => {
  for (const url of [
    'https://inter-transportes.com.br', 'https://caixa-de-ideias.com.br',
    'https://apple-pie.com', 'https://receita-culinaria.com.br',
    'https://bb-transportes.com.br', 'https://exemplo.com/apple-pie',
  ]) {
    assert.ok(!ids(url).includes('brand_impersonation'), url);
    assert.ok(!ids(url).includes('brand_in_path'), url);
    assert.equal(scoreOf(url).band, 'low', url);
  }
  for (const url of [
    'https://inter-seguranca.com', 'https://caixa-login.com',
    'https://bb-seguranca.com', 'https://receita-federal.com',
    'https://inter.algumacoisa.com', 'https://exemplo.com/caixa/login',
  ]) {
    assert.ok(ids(url).some((id) => id.startsWith('brand_')), url);
  }
  assert.equal(scoreOf('https://inter-transportes.com.br').score, 0);
  assert.equal(scoreOf('https://apple-pie.com').score, 0);
});

test('marca colada a cartao/cartoes pontua; cartao sozinho não é isca', () => {
  assert.ok(ids('https://nubankcartoes.com').includes('brand_impersonation'));
  assert.ok(ids('https://itaucartao.com').includes('brand_impersonation'));
  assert.ok(scoreOf('https://nubankcartoes.com').score >= 35);
  assert.ok(!ids('https://cartao-de-credito.com.br').includes('bait_words'));
  assert.equal(scoreOf('https://cartao-de-credito.com.br').band, 'low');
});

test('erro de uma letra na marca pontua; palavra comum parecida não', () => {
  for (const url of [
    'https://nubamk.com', 'https://bradesko.com', 'https://whatsapl.com',
    'https://nubnak.com', 'https://instagran.com',
  ]) {
    assert.ok(ids(url).includes('brand_impersonation'), url);
    assert.ok(scoreOf(url).score >= 35, url);
  }
  for (const url of [
    'https://amazona.com.br', 'https://goggle.com', 'https://papal.com',
    'https://picpau.com.br', 'https://magali.com.br', 'https://correio.com.br',
    'https://receitas.com.br', 'https://americana.com.br',
    'https://nubank.com.br', 'https://amazon.de',
  ]) {
    assert.ok(!ids(url).includes('brand_impersonation'), url);
  }
});

test('sinais ordenados por pontos decrescentes, estável nos empates', () => {
  const input = [
    { id: 'a', points: 5 }, { id: 'b', points: 35 }, { id: 'c', points: 0 },
    { id: 'd', points: 20 }, { id: 'e', points: 35 }, { id: 'f', points: 0 },
  ];
  assert.deepEqual(sortSignals(input).map((s) => s.id), ['b', 'e', 'd', 'a', 'c', 'f']);
  assert.deepEqual(input.map((s) => s.id), ['a', 'b', 'c', 'd', 'e', 'f'], 'não muta a lista');
  const real = sortSignals(analyzeUrl(normalizeInput(
    'http://nubank-seguranca.verifique-conta.xyz/login')).signals);
  assert.equal(real[0].id, 'brand_impersonation');
  assert.equal(real[0].points, 35);
});

test('redirecionamento para destino com certificado ruim: destino é analisado', async () => {
  // Certificado autoassinado DE TESTE (só para este servidor local de teste,
  // domínio .example que não existe): fecha a ressalva de que a correção do
  // certificado só tinha sido conferida no código.
  const tlsServer = https.createServer({ cert: TEST_CERT, key: TEST_KEY }, (req, res) => {
    res.end('<title>login</title>');
  });
  await new Promise((r) => tlsServer.listen(0, '127.0.0.1', r));
  const redirector = http.createServer((req, res) => {
    res.writeHead(302, {
      Location: `https://nubank-seguranca.example:${tlsServer.address().port}/login`,
    });
    res.end();
  });
  await new Promise((r) => redirector.listen(0, '127.0.0.1', r));
  try {
    const resolver = async () => [{ address: '127.0.0.1', family: 4 }];
    const err = await fetchSafe(
      new URL(`http://encurtador.example:${redirector.address().port}/abc`),
      { resolver },
    ).then(() => null, (e) => e);
    assert.ok(err, 'a visita falha no certificado autoassinado');
    assert.equal(err.code, 'TLS');
    assert.equal(err.tlsReason, 'self_signed');
    assert.match(err.attemptedUrl, /nubank-seguranca\.example/);
    // Como o servidor faz: analisa o destino tentado e funde os sinais.
    const merged = mergeSignals(
      analyzeUrl(normalizeInput('https://bit.ly/abc')).signals,
      analyzeUrl(new URL(err.attemptedUrl)).signals,
    );
    const brand = merged.find((s) => s.id === 'brand_impersonation');
    assert.ok(brand, 'imitação do destino entra mesmo com a visita falhando');
    assert.equal(brand.source, 'final');
  } finally {
    tlsServer.closeAllConnections?.();
    redirector.closeAllConnections?.();
    await Promise.all([
      new Promise((r) => tlsServer.close(r)),
      new Promise((r) => redirector.close(r)),
    ]);
  }
});

test('falha de DNS após redirecionar também carrega o destino tentado', async () => {
  const redirector = http.createServer((req, res) => {
    res.writeHead(302, { Location: 'https://nubank-seguranca.example/login' });
    res.end();
  });
  await new Promise((r) => redirector.listen(0, '127.0.0.1', r));
  try {
    const resolver = async (host) => {
      if (host.includes('nubank')) throw Object.assign(new Error('dns_failed'), { code: 'DNS' });
      return [{ address: '127.0.0.1', family: 4 }];
    };
    const err = await fetchSafe(
      new URL(`http://encurtador.example:${redirector.address().port}/abc`),
      { resolver },
    ).then(() => null, (e) => e);
    assert.equal(err.code, 'DNS');
    assert.match(err.attemptedUrl, /nubank-seguranca\.example/);
  } finally {
    redirector.closeAllConnections?.();
    await new Promise((r) => redirector.close(r));
  }
});
