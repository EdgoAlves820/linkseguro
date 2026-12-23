# Changelog — LinkSeguro

## v1.0.0 — 2026-12-23

**English**

First public release. LinkSeguro checks a link before you click, pay, or hand
over your data, and shows risk signals in plain language with the evidence
behind each one. It never promises a site is "safe": the verdict is one of
three honest bands (no strong risk signals / caution / high risk), and
anything that cannot be confirmed is shown as "not verified".

- Address analysis: HTTPS, IP instead of a name, famous-brand impersonation
  (whole-word or brand-plus-bait matching, one-letter typos in long brands,
  common-word brands only with a scam word alongside), known shorteners, the
  `@` trick, punycode/homographs, excessive subdomains, hyphens/digits, bait
  words, unusual ports, long/encoded URLs, frequently abused domain endings.
- Safe passive visit: redirect chain and final domain (the destination is
  analyzed too, even when the visit fails), TLS certificate validity
  (invalid/expired/self-signed is a risk signal), and domain age via public
  RDAP. Strong anti-SSRF: private/reserved IPs blocked on every hop
  (including IPv4-mapped IPv6 in any form), connection pinned to the
  validated IP, absolute visit deadline, body size cap, no JavaScript
  execution, no forms, no login, no cookies. The link is never sent to a
  public third-party scanning service.
- Page signals: title, password/card forms sending data to another domain or
  without encryption, CNPJ with check-digit validation, contact info,
  returns/refunds mentions, third-party domains.
- "What to do now" guidance right under the verdict, signals ordered from
  most to least severe, copy/downloadable Markdown report, local history.
- Interface in Portuguese, English and Spanish (language switch re-translates
  the result on screen), light/dark themes, responsive layout, own visual
  identity (shield + chain link) with inline CSS/SVG only — no external fonts
  or images.
- Zero dependencies, Node.js >= 20, server bound to 127.0.0.1 only,
  `iniciar.bat` for Windows, gzip + ETag revalidation, theme applied before
  first paint.
- 39 automated tests with `node:test`, CI on Node 20 and 22. MIT license.

**Português**

Primeiro lançamento público. O LinkSeguro confere um link antes de você
clicar, pagar ou passar seus dados, e mostra os sinais de risco em linguagem
simples, com a evidência de cada um. Ele nunca promete que um site é
"seguro": o veredito é uma de três faixas honestas (sem sinais fortes de
risco / atenção / alto risco), e o que não dá para confirmar aparece como
"não verificado".

- Análise do endereço: HTTPS, IP no lugar do nome, imitação de marca famosa
  (marca como palavra inteira ou colada a palavra de isca, erro de uma letra
  em marca longa, marca que é palavra comum só com palavra de golpe junto),
  encurtadores conhecidos, truque do `@`, punycode/homógrafo, subdomínios
  excessivos, hífens/números, palavras de isca, porta incomum, URL
  longa/codificada, final de domínio frequentemente abusado.
- Visita passiva segura: cadeia de redirecionamentos e domínio final (o
  destino também é analisado, mesmo quando a visita falha), validade do
  certificado TLS (inválido/expirado/autoassinado é sinal de risco) e idade
  do domínio via RDAP público. Anti-SSRF forte: IP privado/reservado
  bloqueado em cada salto (incluindo IPv4 mapeado em IPv6 em qualquer forma),
  conexão fixada no IP validado, deadline absoluto da visita, limite de
  tamanho do corpo, sem executar JavaScript, sem formulário, sem login, sem
  cookies. O link nunca é enviado para serviço de scan público de terceiro.
- Sinais da página: título, formulário de senha/cartão enviando para outro
  domínio ou sem criptografia, CNPJ com conferência dos dígitos, contato,
  menção a troca/devolução, domínios de terceiros.
- Bloco "O que fazer agora" logo abaixo do veredito, sinais ordenados do mais
  grave para o menos grave, relatório em Markdown para copiar/baixar,
  histórico local.
- Interface em português, inglês e espanhol (trocar o idioma retraduz o
  resultado na tela), tema claro/escuro, layout responsivo, identidade visual
  própria (escudo + elo de corrente) só com CSS/SVG inline — sem fonte nem
  imagem externa.
- Zero dependências, Node.js >= 20, servidor só em 127.0.0.1, `iniciar.bat`
  para Windows, gzip com revalidação por ETag, tema aplicado antes da
  primeira pintura.
- 39 testes automatizados com `node:test`, CI em Node 20 e 22. Licença MIT.
