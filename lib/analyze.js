'use strict';
/**
 * LinkSeguro — análise lexical da URL e sinais da página (HTML, sem executar).
 * Cada sinal: { id, level: 'ok'|'info'|'warn'|'danger'|'unknown', points, evidence }
 * Os textos (título/explicação) ficam na interface, em PT/EN/ES, por id.
 */

const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'cutt.ly', 'rebrand.ly', 'shorturl.at', 'rb.gy', 'encurtador.dev',
  'shorte.st', 'adf.ly', 'bc.vc', 'v.gd', 'qr.ae', 's.id', 'l1nq.com',
]);

// Plataformas onde qualquer pessoa publica um subdomínio (idade do domínio
// registrável NÃO diz nada sobre aquele site específico).
const PLATFORMS = [
  'vercel.app', 'netlify.app', 'github.io', 'gitlab.io', 'pages.dev',
  'web.app', 'firebaseapp.com', 'herokuapp.com', 'blogspot.com',
  'wordpress.com', 'wixsite.com', 'weebly.com', 'squarespace.com',
  'myshopify.com', 'loja2.com.br', 'lojaintegrada.com.br',
];

// Marca -> domínios registráveis oficiais (lista focada no Brasil, com os
// domínios oficiais de outros países das marcas globais mais imitadas).
const BRANDS = {
  nubank: ['nubank.com.br', 'nu.com.br', 'nubank.com'],
  itau: ['itau.com.br', 'itau.com'],
  bradesco: ['bradesco.com.br', 'bradesco.com'],
  santander: ['santander.com.br', 'santander.com'],
  bancodobrasil: ['bb.com.br', 'bancodobrasil.com.br'],
  bb: ['bb.com.br', 'bancodobrasil.com.br'],
  caixa: ['caixa.gov.br', 'caixa.com.br'],
  inter: ['bancointer.com.br', 'inter.co'],
  picpay: ['picpay.com', 'picpay.com.br'],
  sicoob: ['sicoob.com.br'],
  c6bank: ['c6bank.com.br', 'c6bank.com'],
  c6: ['c6bank.com.br', 'c6bank.com'],
  pagbank: ['pagbank.com.br', 'pagseguro.com.br'],
  pagseguro: ['pagseguro.com.br', 'pagbank.com.br'],
  ifood: ['ifood.com.br', 'ifood.com'],
  rappi: ['rappi.com.br', 'rappi.com'],
  mercadolivre: ['mercadolivre.com.br', 'mercadolibre.com'],
  mercadolibre: ['mercadolibre.com', 'mercadolibre.com.ar', 'mercadolibre.com.mx',
    'mercadolibre.cl', 'mercadolibre.com.co', 'mercadolibre.com.pe', 'mercadolibre.com.uy'],
  mercadopago: ['mercadopago.com.br', 'mercadopago.com', 'mercadopago.com.ar',
    'mercadopago.com.mx', 'mercadopago.cl', 'mercadopago.com.co'],
  amazon: ['amazon.com.br', 'amazon.com', 'amazon.de', 'amazon.co.uk', 'amazon.ca',
    'amazon.com.mx', 'amazon.es', 'amazon.fr', 'amazon.it', 'amazon.nl', 'amazon.pl',
    'amazon.se', 'amazon.com.au', 'amazon.co.jp', 'amazon.in', 'amazon.sg',
    'amazon.ae', 'amazon.sa', 'amazon.eg', 'amazon.com.tr', 'amazon.com.be',
    'amazon.ie', 'amazon.co.za'],
  shopee: ['shopee.com.br', 'shopee.com', 'shopee.sg', 'shopee.com.my', 'shopee.co.id',
    'shopee.co.th', 'shopee.vn', 'shopee.ph', 'shopee.tw', 'shopee.com.mx', 'shopee.cl',
    'shopee.com.co'],
  magalu: ['magazineluiza.com.br', 'magalu.com.br'],
  magazineluiza: ['magazineluiza.com.br', 'magalu.com.br'],
  americanas: ['americanas.com.br', 'americanas.com'],
  casasbahia: ['casasbahia.com.br'],
  netflix: ['netflix.com'],
  instagram: ['instagram.com', 'instagr.am'],
  facebook: ['facebook.com', 'fb.com', 'meta.com'],
  whatsapp: ['whatsapp.com', 'wa.me', 'whatsapp.net'],
  google: ['google.com', 'google.com.br', 'youtube.com', 'google.de', 'google.co.uk',
    'google.es', 'google.fr', 'google.it', 'google.ca', 'google.com.mx', 'google.com.ar',
    'google.cl', 'google.com.co', 'google.pt'],
  microsoft: ['microsoft.com', 'microsoft.com.br', 'live.com', 'outlook.com'],
  apple: ['apple.com', 'apple.com.br', 'icloud.com'],
  paypal: ['paypal.com', 'paypal.com.br'],
  correios: ['correios.com.br'],
  receita: ['gov.br'],
  gov: ['gov.br'],
};

// Marcas-palavra-comum: no domínio registrável, o token da marca ao lado de
// outra palavra comum NÃO é imitação (inter-transportes, caixa-de-ideias,
// apple-pie, receita-culinaria, bb-transportes). Só conta com palavra de
// golpe junto (inter-seguranca, caixa-login, receita-federal). Em
// subdomínio de domínio alheio (inter.algumacoisa.com) continua contando:
// ninguém coloca "inter" como subdomínio de outro site por acaso.
const COMMON_WORD_BRANDS = new Set(['inter', 'caixa', 'apple', 'bb', 'c6', 'gov', 'receita']);

// Palavras de golpe que, junto da marca, indicam imitação. Subconjunto das
// iscas: palavra neutra de comércio (loja, transportes, ideias, pie) não
// entra, para não acusar negócio honesto com nome comum.
const SCAM_CONTEXT_WORDS = new Set([
  'seguranca', 'seguro', 'conta', 'login', 'suporte', 'atendimento',
  'verificacao', 'verifique', 'oficial', 'promo', 'promocao', 'gratis',
  'premio', 'sorteio', 'urgente', 'atualize', 'atualizacao', 'boleto',
  'reembolso', 'acesso', 'entrar', 'pagamento', 'confirmacao', 'confirme',
  'validacao', 'desbloqueio', 'bloqueado', 'alerta', 'central', 'ajuda',
  'economica', 'federal', 'internetbanking', 'homebanking', 'cartao',
  'cartoes', 'credito', 'debito', 'senha', 'pix', 'emprestimo', 'saque',
  'cliente', 'clientes', 'banco', 'bank', 'pay',
]);

// Palavras que, coladas à marca, indicam imitação (nubankseguranca,
// segurancanubank, bb-seguranca, amazonprime...). Também servem como
// palavras de isca no endereço.
const BAIT_WORDS = [
  'promocao', 'promo', 'gratis', 'premio', 'sorteio', 'urgente', 'atualize',
  'atualizacao', 'verifique', 'verificacao', 'seguranca', 'seguro', 'atendimento',
  'suporte', 'login', 'conta', 'boleto', 'reembolso', 'oficial', 'acesso',
  'entrar', 'cliente', 'clientes', 'banco', 'bank', 'pay', 'pagamento',
  'confirmacao', 'confirme', 'validacao', 'desbloqueio', 'bloqueado', 'alerta',
  'central', 'ajuda', 'servico', 'servicos', 'online', 'digital', 'app', 'web',
  'oferta', 'ofertas', 'loja', 'store', 'shop', 'prime', 'assinatura',
  'economica', 'federal', 'internetbanking', 'homebanking',
];

// Palavras que coladas à marca indicam imitação (nubankcartoes, itaucartao),
// mas que sozinhas são comuns demais para contar como isca no endereço
// (cartao-de-credito.com.br não é golpe por ter "cartao" no nome).
const BRAND_GLUE_WORDS = [...BAIT_WORDS,
  'cartao', 'cartoes', 'credito', 'debito', 'senha', 'pix', 'emprestimo',
  'financiamento', 'saque', 'limite', 'fatura',
];

const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'click', 'link', 'online', 'site', 'website', 'fun',
  'icu', 'buzz', 'work', 'live', 'today', 'monster', 'quest', 'cfd',
  'sbs', 'rest', 'zip', 'mov', 'gq', 'tk', 'ml', 'ga', 'cf',
]);

// Sufixos de segundo nível comuns (domínio registrável = 3 rótulos).
const SECOND_LEVEL = new Set([
  'com.br', 'net.br', 'org.br', 'gov.br', 'edu.br', 'mil.br', 'art.br',
  'blog.br', 'eco.br', 'emp.br', 'ind.br', 'inf.br', 'pro.br', 'srv.br',
  'co.uk', 'org.uk', 'com.au', 'com.ar', 'com.mx', 'com.co', 'co.jp',
]);

function isIpHost(host) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':') || /^\[[0-9a-f:]+\]$/i.test(host);
}

/** Domínio registrável aproximado (sem lista pública completa de sufixos). */
function registrableDomain(host) {
  const h = String(host || '').toLowerCase().replace(/\.$/, '');
  if (!h || isIpHost(h)) return h;
  const labels = h.split('.').filter(Boolean);
  if (labels.length <= 2) return h;
  const last2 = labels.slice(-2).join('.');
  if (SECOND_LEVEL.has(last2)) return labels.slice(-3).join('.');
  return last2;
}

function platformOf(host) {
  const h = String(host || '').toLowerCase();
  return PLATFORMS.find((p) => h === p || h.endsWith('.' + p)) || null;
}

function normalizeInput(raw) {
  let s = String(raw || '').trim();
  if (!s) throw new Error('empty');
  if (s.length > 4096) throw new Error('too_long');
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
  const url = new URL(s);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('scheme');
  if (!url.hostname) throw new Error('host');
  return url;
}

function sig(id, level, points, evidence) {
  return { id, level, points, evidence: evidence == null ? '' : String(evidence) };
}

/** Decodifica sem quebrar: "%zz" e afins voltam como estão, nunca lançam. */
function safeDecode(s) {
  try { return decodeURIComponent(String(s || '')); } catch { return String(s || ''); }
}

/** Minúsculas sem acento, para comparar tokens (itaú -> itau). */
function fold(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** Quebra um rótulo em tokens por hífen/underscore (bb-seguranca -> [bb, seguranca]). */
function tokensOf(label) {
  return fold(label).split(/[-_]+/).filter(Boolean);
}

/**
 * A marca aparece neste token? Só conta token inteiro (bb, nubank) ou marca
 * colada a palavra de isca (nubankseguranca, segurancanubank, amazonprime).
 * Marca apenas contida numa palavra comum NÃO conta: internacional,
 * interativa, pineapple e caixadeideias não são imitação de inter/apple/caixa.
 */
function brandInToken(token, brand) {
  const t = fold(token);
  if (t === brand) return true;
  if (t.startsWith(brand)) {
    const rest = t.slice(brand.length);
    if (/^\d+$/.test(rest)) return true;
    return BRAND_GLUE_WORDS.some((w) => rest === w || (w.length >= 4 && rest.startsWith(w)));
  }
  if (t.endsWith(brand)) {
    const pre = t.slice(0, -brand.length);
    return BRAND_GLUE_WORDS.some((w) => pre === w || (w.length >= 4 && pre.endsWith(w)));
  }
  return false;
}

/**
 * Erro de uma letra na marca (nubamk, bradesko, whatsapl): distância de
 * edição 1 (troca, inserção, remoção ou transposição de letras vizinhas).
 * Critério para não criar falso positivo novo:
 * - só marcas com 6+ letras (marca curta gera palavra comum demais);
 * - mesma letra inicial (trocar a inicial é raro em golpe e comum em
 *   palavra legítima parecida);
 * - palavra comum a 1 letra de uma marca fica de fora pela lista de
 *   exceções (amazona, goggle, papal, picpau, magali, americana...);
 * - marcas que são palavra comum (correios, receita) não entram:
 *   "correio" e "receitas" são domínios legítimos plausíveis.
 */
const TYPO_EXCEPTIONS = new Set([
  'amazona', 'amason', 'amazin', 'goggle', 'googles', 'papal', 'picpau',
  'magali', 'americana', 'correio', 'receitas', 'shopper', 'facecook',
]);
const TYPO_BRAND_MIN = 6;

function editDistanceOne(a, b) {
  if (a === b) return false;
  const la = a.length; const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  if (la === lb) {
    const diff = [];
    for (let i = 0; i < la; i++) if (a[i] !== b[i]) diff.push(i);
    if (diff.length === 1) return true;
    // Transposição de vizinhas conta como um erro (nubnak).
    return diff.length === 2 && diff[1] === diff[0] + 1
      && a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]];
  }
  const [short, long] = la < lb ? [a, b] : [b, a];
  let i = 0; let j = 0; let skipped = false;
  while (i < short.length && j < long.length) {
    if (short[i] === long[j]) { i++; j++; } else {
      if (skipped) return false;
      skipped = true; j++;
    }
  }
  return true;
}

function brandTypoInToken(token, brand) {
  const t = fold(token);
  if (brand.length < TYPO_BRAND_MIN) return false;
  if (COMMON_WORD_BRANDS.has(brand) || brand === 'correios') return false;
  if (t.length < TYPO_BRAND_MIN - 1 || !/^[a-z]+$/.test(t)) return false;
  if (t[0] !== brand[0] || TYPO_EXCEPTIONS.has(t)) return false;
  return editDistanceOne(t, brand);
}

/** Há palavra de golpe entre os tokens (inteira ou colada a outra palavra)? */
function hasScamContext(tokens) {
  return tokens.some((t) => SCAM_CONTEXT_WORDS.has(t)
    || [...SCAM_CONTEXT_WORDS].some((w) => w.length >= 5 && (t.startsWith(w) || t.endsWith(w))));
}

function isOfficial(reg, officials) {
  return officials.some((o) => reg === o || reg.endsWith('.' + o));
}

/**
 * Funde os sinais do endereço inicial com os do destino final (após
 * redirecionamentos): mesmo sinal nos dois conta uma vez, com a maior
 * pontuação, e a evidência mostra os dois endereços. Sinal só do destino
 * entra normal, marcado com source:'final'.
 */
function mergeSignals(base, extra) {
  const out = base.map((s) => ({ source: 'initial', ...s }));
  const byId = new Map(out.map((s) => [s.id, s]));
  for (const s of extra) {
    const found = byId.get(s.id);
    if (!found) {
      const copy = { source: 'final', ...s };
      out.push(copy);
      byId.set(s.id, copy);
      continue;
    }
    if (s.points > found.points) {
      found.level = s.level;
      found.points = s.points;
    }
    if (s.evidence && found.evidence && s.evidence !== found.evidence
      && !found.evidence.includes(s.evidence)) {
      found.evidence = `${found.evidence} · ${s.evidence}`;
    } else if (s.evidence && !found.evidence) {
      found.evidence = s.evidence;
    }
    found.source = 'both';
  }
  // Destino sem HTTPS anula o "usa HTTPS" do endereço inicial (e vice-versa
  // o sinal de risco do inicial continua valendo).
  if (byId.has('http_no_tls') && byId.has('https_ok')
    && byId.get('http_no_tls').source === 'final') {
    return out.filter((s) => s.id !== 'https_ok');
  }
  return out;
}

/** Análise só da URL escrita (sem acessar nada). */
function analyzeUrl(url) {
  const signals = [];
  const host = url.hostname.toLowerCase();
  const reg = registrableDomain(host);
  const raw = url.href;

  // HTTPS
  if (url.protocol === 'https:') signals.push(sig('https_ok', 'ok', 0, host));
  else signals.push(sig('http_no_tls', 'danger', 20, host));

  // IP no lugar do domínio
  if (isIpHost(host)) signals.push(sig('ip_host', 'danger', 25, host));

  // Credenciais embutidas / @
  if (url.username || url.password) {
    signals.push(sig('embedded_credentials', 'danger', 30, url.username ? `${url.username}@${host}` : host));
  } else if (raw.includes('@')) {
    signals.push(sig('at_sign', 'warn', 10, '@'));
  }

  // Punycode / caracteres fora do ASCII no host
  if (host.includes('xn--')) signals.push(sig('punycode', 'warn', 15, host));
  else if (/[^\x00-\x7f]/.test(host)) signals.push(sig('unicode_host', 'warn', 15, host));

  const labels = host.split('.').filter(Boolean);
  const regLabels = reg.split('.').filter(Boolean).length;
  const subCount = Math.max(0, labels.length - regLabels);

  // Subdomínios excessivos (plataforma conhecida não conta como risco)
  const platform = platformOf(host);
  if (platform) {
    signals.push(sig('platform_host', 'info', 0, platform));
  } else if (subCount >= 3) {
    signals.push(sig('many_subdomains', 'danger', 15, host));
  } else if (subCount === 2) {
    signals.push(sig('some_subdomains', 'warn', 6, host));
  }

  // Hífens e números no domínio
  const mainLabel = reg.split('.')[0] || '';
  const hyphens = (mainLabel.match(/-/g) || []).length;
  const digits = (mainLabel.match(/\d/g) || []).length;
  if (hyphens >= 3) signals.push(sig('many_hyphens', 'warn', 10, reg));
  else if (hyphens === 2) signals.push(sig('some_hyphens', 'warn', 3, reg));
  if (mainLabel.length >= 6 && digits / mainLabel.length > 0.35) {
    signals.push(sig('many_digits', 'warn', 8, reg));
  }
  if (mainLabel.length >= 22) signals.push(sig('long_domain', 'warn', 6, reg));

  // Encurtador
  if (SHORTENERS.has(reg) || SHORTENERS.has(host)) {
    signals.push(sig('shortener', 'warn', 20, host));
  }

  // Porta não padrão
  if (url.port) signals.push(sig('custom_port', 'warn', 10, url.port));

  // URL muito longa / muito codificada
  if (raw.length > 220) signals.push(sig('very_long_url', 'warn', 8, String(raw.length)));
  else if (raw.length > 120) signals.push(sig('long_url', 'warn', 3, String(raw.length)));
  const encoded = (raw.match(/%[0-9a-f]{2}/gi) || []).length;
  if (encoded >= 8) signals.push(sig('encoded_url', 'warn', 8, String(encoded)));
  // Codificação quebrada (%zz): sinal próprio, nunca erro interno.
  if (/%(?![0-9a-f]{2})/i.test(raw)) signals.push(sig('malformed_encoding', 'warn', 6, '%'));

  // TLD frequentemente abusado (sinal fraco, sozinho não condena)
  const tld = labels[labels.length - 1] || '';
  if (SUSPICIOUS_TLDS.has(tld)) signals.push(sig('suspicious_tld', 'warn', 5, '.' + tld));

  // Palavras de urgência/promoção no host (token inteiro ou colada a outra
  // palavra: verifiqueconta, nubankseguranca; "conta" dentro de
  // "contabilidade" não conta).
  const hostTokens = labels.flatMap(tokensOf);
  const bait = BAIT_WORDS.filter((w) => hostTokens.some((t) =>
    t === w || (w.length >= 5 && (t.startsWith(w) || t.endsWith(w)))));
  const strongBait = bait.filter((w) => !['banco', 'bank', 'pay', 'app', 'web', 'loja', 'store', 'shop'].includes(w));
  if (strongBait.length >= 2) signals.push(sig('bait_words', 'warn', 10, strongBait.join(', ')));
  else if (strongBait.length === 1 && subCount >= 1) signals.push(sig('bait_words', 'warn', 4, strongBait[0]));

  // Imitação de marca: marca como token inteiro ou colada a palavra de isca
  // no subdomínio/rótulo principal/caminho, com domínio registrável diferente
  // do oficial. Marca só contida numa palavra comum não conta.
  const subLabels = labels.slice(0, Math.max(0, labels.length - regLabels));
  const subTokens = subLabels.flatMap(tokensOf);
  const mainTokens = tokensOf(mainLabel);
  const pathTokens = fold(safeDecode(url.pathname || '')).split(/[^a-z0-9]+/).filter(Boolean);
  for (const [brand, officials] of Object.entries(BRANDS)) {
    if (isOfficial(reg, officials)) continue;
    const inSub = subTokens.some((t) => brandInToken(t, brand));
    // Rótulo principal:
    // - marca colada a isca (nubankseguranca, nubankcartoes) sempre conta;
    // - marca distintiva como token, sozinha ou com outra palavra
    //   (nubank.xyz, nubank-atendimento) conta;
    // - marca-palavra-comum como token (inter, caixa, apple, bb, receita)
    //   só conta com palavra de golpe junto no domínio (inter-seguranca,
    //   caixa-login). Com palavra comum (inter-transportes,
    //   caixa-de-ideias, apple-pie) é negócio honesto plausível, não golpe.
    const inMain = mainTokens.some((t) => {
      if (!brandInToken(t, brand)) return false;
      if (t !== brand) return true;
      if (!COMMON_WORD_BRANDS.has(brand)) return true;
      return hasScamContext(mainTokens.filter((x) => x !== brand));
    });
    // Erro de uma letra na marca (nubamk.com), no domínio ou no subdomínio.
    const typoToken = [...mainTokens, ...subTokens].find((t) => brandTypoInToken(t, brand));
    if (inSub || inMain || typoToken) {
      const evidence = typoToken && !inSub && !inMain
        ? `${typoToken} ≈ ${brand} ≠ ${reg}` : `${brand} ≠ ${reg}`;
      signals.push(sig('brand_impersonation', 'danger', 35, evidence));
      break;
    }
    // No caminho: marca distintiva conta; marca-palavra-comum só com
    // contexto de golpe no caminho (exemplo.com/caixa/login), não em
    // exemplo.com/apple-pie.
    const inPath = pathTokens.some((t) => brandInToken(t, brand)
      && (t !== brand || !COMMON_WORD_BRANDS.has(brand) || hasScamContext(pathTokens)));
    if (inPath) {
      signals.push(sig('brand_in_path', 'warn', 12, `${brand} ≠ ${reg}`));
      break;
    }
  }

  return { signals, host, registrable: reg, platform, isShortener: SHORTENERS.has(reg) || SHORTENERS.has(host) };
}

/* ---------------- Página (HTML baixado, nunca executado) ---------------- */

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ');
}

function validCnpj(digits) {
  const d = digits.replace(/\D/g, '');
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  const calc = (len) => {
    let sum = 0; let pos = len - 7;
    for (let i = len; i >= 1; i--) { sum += Number(d[len - i]) * pos--; if (pos < 2) pos = 9; }
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return calc(12) === Number(d[12]) && calc(13) === Number(d[13]);
}

/** Atributos de uma tag, com ou sem aspas (action=https://x.y/z, type=password). */
function parseAttrs(tag) {
  const attrs = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
  let m;
  const body = String(tag || '').replace(/^<\/?[a-zA-Z][^\s/>]*/, '');
  while ((m = re.exec(body)) !== null) {
    const name = m[1].toLowerCase();
    const value = m[2] ?? m[3] ?? m[4] ?? '';
    attrs[name] = value.replace(/&amp;/gi, '&').replace(/&#0*38;/g, '&');
  }
  return attrs;
}

function analyzePage(html, finalUrl) {
  const signals = [];
  const info = { title: '', thirdParty: [], forms: 0 };
  if (!html) return { signals, info };
  const pageHost = finalUrl.hostname.toLowerCase();
  const pageReg = registrableDomain(pageHost);
  const text = stripTags(html);
  const lower = text.toLowerCase();

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  info.title = titleMatch ? stripTags(titleMatch[1]).trim().slice(0, 140) : '';
  if (!info.title) signals.push(sig('no_title', 'info', 0, ''));

  // Parece loja / pede pagamento?
  const commerce = /(r\$\s?\d|comprar|adicionar ao carrinho|carrinho|checkout|finalizar compra|pagar agora|boleto|pix)/i.test(text);

  // Formulários: senha/cartão enviando para outro domínio. Atributos com ou
  // sem aspas, formulário sem fechamento e campos de cartão variados contam.
  const formBlocks = html.match(/<form\b[^>]*>[\s\S]*?(?:<\/form\s*>|$)/gi) || [];
  info.forms = formBlocks.length;
  let crossDomainSensitive = '';
  let sensitiveForm = false;
  for (const block of formBlocks) {
    const openTag = block.match(/<form\b[^>]*>/i)?.[0] || '';
    const action = parseAttrs(openTag).action || '';
    let hasSensitive = false;
    const fieldTags = block.match(/<(?:input|select|textarea)\b[^>]*>/gi) || [];
    for (const tag of fieldTags) {
      const a = parseAttrs(tag);
      const type = (a.type || '').toLowerCase();
      const hints = fold([a.name, a.id, a.autocomplete, a.placeholder].filter(Boolean).join(' '));
      if (type === 'password'
        || /(cc-number|cc-csc|current-password|new-password)/.test(hints)
        || /(senha|password|passwd|card[-_ ]?number|numero[-_ ]?(do[-_ ]?)?cartao|cartao[-_ ]?(de[-_ ]?)?credito|credit[-_ ]?card|ccnum|numcartao|numerocartao|cvv|cvc)/.test(hints)) {
        hasSensitive = true;
        break;
      }
    }
    // Campo sensível fora de <input> reconhecível (ex.: texto solto no form).
    if (!hasSensitive && /type\s*=\s*["']?password\b/i.test(block)) hasSensitive = true;
    if (hasSensitive) {
      sensitiveForm = true;
      if (action) {
        try {
          const a = new URL(action, finalUrl.href);
          if ((a.protocol === 'http:' || a.protocol === 'https:')
            && registrableDomain(a.hostname) !== pageReg) crossDomainSensitive = a.hostname;
          if (a.protocol === 'http:') signals.push(sig('form_http', 'danger', 25, a.hostname));
        } catch { /* ação inválida: ignora */ }
      }
    }
  }
  if (crossDomainSensitive) {
    signals.push(sig('form_cross_domain', 'danger', 30, crossDomainSensitive));
  } else if (sensitiveForm) {
    signals.push(sig('sensitive_form', 'info', 0, pageHost));
  }

  // CNPJ
  const cnpjMatch = text.match(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/);
  if (cnpjMatch) {
    if (validCnpj(cnpjMatch[0])) signals.push(sig('cnpj_found', 'ok', 0, cnpjMatch[0]));
    else signals.push(sig('cnpj_invalid', 'warn', 12, cnpjMatch[0]));
  } else if (commerce) {
    signals.push(sig('cnpj_missing', 'warn', 8, ''));
  } else {
    signals.push(sig('cnpj_unknown', 'unknown', 0, ''));
  }

  // Contato
  const email = text.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)?.[0] || '';
  const phone = text.match(/\(?\d{2}\)?\s?9?\d{4}[-.\s]\d{4}/)?.[0] || '';
  const whatsapp = /(wa\.me\/|api\.whatsapp\.com|whatsapp)/i.test(html);
  const contacts = [email, phone, whatsapp ? 'WhatsApp' : ''].filter(Boolean);
  if (contacts.length) signals.push(sig('contact_found', 'ok', 0, contacts.slice(0, 3).join(' · ')));
  else if (commerce) signals.push(sig('contact_missing', 'warn', 8, ''));
  else signals.push(sig('contact_unknown', 'unknown', 0, ''));

  // Troca / devolução / reembolso
  if (/(troca|devolu|reembolso|arrependimento|garantia)/i.test(lower)) {
    signals.push(sig('returns_mentioned', 'ok', 0, ''));
  } else if (commerce) {
    signals.push(sig('returns_missing', 'warn', 4, ''));
  }

  // Domínios de terceiros carregados (src/href com ou sem aspas)
  const third = new Set();
  const resourceTags = html.match(/<(?:script|link|img|iframe|source|video)\b[^>]*>/gi) || [];
  for (const tag of resourceTags) {
    const a = parseAttrs(tag);
    const ref = a.src || a.href;
    if (!ref) continue;
    try {
      const u = new URL(ref, finalUrl.href);
      if ((u.protocol === 'http:' || u.protocol === 'https:') && registrableDomain(u.hostname) !== pageReg) {
        third.add(u.hostname.toLowerCase());
      }
    } catch { /* ignora */ }
  }
  info.thirdParty = [...third].sort().slice(0, 30);
  if (info.thirdParty.length > 25) signals.push(sig('many_third_party', 'warn', 4, String(third.size)));
  else if (info.thirdParty.length) signals.push(sig('third_party', 'info', 0, String(third.size)));

  return { signals, info };
}

/* ---------------- Nota ---------------- */

/**
 * Sinais ordenados por pontos decrescentes (o mais grave primeiro), estável
 * nos empates. Vale para a tela e para o relatório: quem lê vê primeiro o
 * que mais pesou na nota.
 */
function sortSignals(signals) {
  return [...signals].sort((a, b) => (b.points || 0) - (a.points || 0));
}

function scoreSignals(signals) {
  const raw = signals.reduce((acc, s) => acc + (s.points || 0), 0);
  const score = Math.min(100, Math.max(0, raw));
  const band = score >= 50 ? 'high' : score >= 20 ? 'attention' : 'low';
  return { score, band };
}

module.exports = {
  analyzeUrl, analyzePage, scoreSignals, sortSignals, normalizeInput, mergeSignals,
  registrableDomain, platformOf, validCnpj, isIpHost, safeDecode, parseAttrs,
  editDistanceOne,
};
