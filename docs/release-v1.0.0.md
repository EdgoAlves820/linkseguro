# LinkSeguro v1.0.0

**English** · [Português](#português)

Check a link **before you click, pay, or hand over your data**. Paste the
address you received (WhatsApp, e-mail, ad…) and LinkSeguro shows the risk
signals in plain language, with the evidence behind each one. It runs entirely
on your own machine and never sends the link to a public scanning service.

It **never** says a site is "safe" or "guaranteed trustworthy". The verdict is
one of three honest bands — **no strong risk signals**, **caution**, or
**high risk** — and anything that cannot be confirmed is shown as
"not verified", never as an accusation.

## Highlights

- **Address analysis:** brand impersonation (whole-word or brand-plus-bait
  matching, one-letter typos in long brands, common-word brands only with a
  scam word alongside), known shorteners, the `@` trick, punycode, IP hosts,
  bait words, abused domain endings.
- **Safe passive visit:** redirect chain and final domain (the destination is
  analyzed too, even if the visit fails), TLS certificate validity, and domain
  age via public RDAP — with strong anti-SSRF protection, no JavaScript
  execution, no forms, no login, no cookies.
- **Page signals:** password/card forms sending data to another domain, CNPJ
  (Brazilian company tax ID) with check-digit validation, contact info,
  returns mentions, third-party domains.
- **"What to do now"** guidance right under the verdict, signals ordered by
  severity, copy/downloadable Markdown report, local history.
- **Portuguese, English and Spanish** interface, light/dark themes,
  responsive, zero dependencies, Node.js >= 20.

## How to run

Requirement: [Node.js](https://nodejs.org) 20 or newer. Nothing to install.

- **Windows:** download the ZIP, extract it, and double-click `iniciar.bat`.
- **Any system:** `node server.js` (or `npm start`), then open
  `http://127.0.0.1:4173`.

The server binds only to 127.0.0.1 — nobody outside your machine can reach it.

## Honest limits

LinkSeguro is signal analysis, not an antivirus and not a guarantee. A
well-made scam on an old or hijacked domain can pass with no strong signals,
and a new honest store can land in "caution". It does not execute the page and
does not query blocklists or real-time reputation. The brand list is focused
on Brazil and remains finite. When in doubt, do not pay, do not hand over
passwords or codes, and confirm through the company's official channels.

MIT license. A tool by **DevFeraBoy** — professional websites from R$ 499:
devferaboy@proton.me (Portuguese; basic English).

---

## Português

Confira um link **antes de clicar, pagar ou passar seus dados**. Cole o
endereço recebido (WhatsApp, e-mail, anúncio…) e o LinkSeguro mostra os sinais
de risco em linguagem simples, com a evidência de cada um. Roda inteiramente
na sua máquina e nunca envia o link para um serviço de scan público.

Ele **nunca** diz que um site é "seguro" ou "confiável garantido". O veredito é
uma de três faixas honestas — **sem sinais fortes de risco**, **atenção** ou
**alto risco** — e o que não dá para confirmar aparece como "não verificado",
nunca como acusação.

## Destaques

- **Análise do endereço:** imitação de marca (marca como palavra inteira ou
  colada a palavra de isca, erro de uma letra em marca longa, marca que é
  palavra comum só com palavra de golpe junto), encurtadores conhecidos,
  truque do `@`, punycode, IP no lugar do nome, palavras de isca, final de
  domínio frequentemente abusado.
- **Visita passiva segura:** cadeia de redirecionamentos e domínio final (o
  destino também é analisado, mesmo se a visita falhar), validade do
  certificado TLS e idade do domínio via RDAP público — com anti-SSRF forte,
  sem executar JavaScript, sem formulário, sem login, sem cookies.
- **Sinais da página:** formulário de senha/cartão enviando para outro
  domínio, CNPJ com conferência dos dígitos, contato, menção a
  troca/devolução, domínios de terceiros.
- **"O que fazer agora"** logo abaixo do veredito, sinais ordenados por
  gravidade, relatório em Markdown para copiar/baixar, histórico local.
- Interface em **português, inglês e espanhol**, tema claro/escuro,
  responsivo, zero dependências, Node.js >= 20.

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org) 20 ou mais novo. Nada para
instalar.

- **Windows:** baixe o ZIP, extraia e dê dois cliques em `iniciar.bat`.
- **Qualquer sistema:** `node server.js` (ou `npm start`) e abra
  `http://127.0.0.1:4173`.

O servidor liga só em 127.0.0.1 — ninguém de fora da sua máquina acessa.

## Limites honestos

O LinkSeguro é análise de sinais, não antivírus nem garantia. Golpe bem feito
em domínio antigo ou invadido pode passar sem sinais fortes, e loja nova e
honesta pode cair em "atenção". Ele não executa a página e não consulta listas
de bloqueio nem reputação em tempo real. A lista de marcas é focada no Brasil
e continua finita. Em dúvida, não pague, não passe senha nem código, e
confirme pelos canais oficiais da empresa.

Licença MIT. Ferramenta do **DevFeraBoy** — site profissional a partir de
R$ 499: devferaboy@proton.me.
