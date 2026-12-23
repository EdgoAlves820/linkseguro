# LinkSeguro v1.0.0

**English** · [Português](README.pt-BR.md)

Check a link **before you click, pay, or hand over your data**. Paste the
address you received (WhatsApp, e-mail, ad…) and LinkSeguro shows the risk
signals in plain language, with the evidence behind each one.

It **never** says a site is "safe" or "guaranteed trustworthy". The verdict is
one of three honest bands:

- **No strong risk signals** (score below 20)
- **Caution: suspicious signals** (20 to 49)
- **High risk** (50 or more)

Anything that cannot be confirmed shows up as **"not verified"** — never as an
accusation.

## How to run

Requirement: [Node.js](https://nodejs.org) 20 or newer. Zero dependencies
(nothing to `npm install`).

**Windows:** double-click `iniciar.bat`. It opens your browser at
`http://127.0.0.1:4173`. Close the black window to stop.

**Any system:**

```bash
node server.js
# or
npm start
```

Then open `http://127.0.0.1:4173`. The server binds **only to 127.0.0.1**
(nobody outside your machine can reach it). `HOST` and `PORT` environment
variables can change that — at your own risk.

Tests: `npm test` (39 tests, using the built-in `node:test`).

## What it checks

**The address as written (without visiting anything):** HTTPS, an IP instead
of a name, famous-brand impersonation (bank/store/social network in a
subdomain or path under a different domain), known URL shorteners, the `@`
trick, punycode/homographs, excessive subdomains, too many hyphens/digits,
bait words ("promotion", "verify your account"…), unusual ports, very long or
encoded URLs, and frequently abused domain endings (.xyz, .top…). Brand
matching requires the brand as a whole word or glued to a bait word, so common
domains that merely contain a name (internacional, pineapple…) are not
accused; a one-letter typo in a long brand name also counts (nubamk).

**The passive visit (optional, on by default):** where the link really leads
(redirect chain and final domain — and the destination goes through the same
address analysis, so a shortener leading to a fake bank also picks up the
destination's brand impersonation, even if the visit itself fails), TLS
certificate validity (an invalid/expired/self-signed certificate is a risk
signal, not "not verified"), and domain age from the public registry (RDAP).

**The page (downloaded HTML, never executed):** title, password/card forms
sending data to a different domain or without encryption, CNPJ (Brazilian
company tax ID, with check-digit validation), contact info
(e-mail/phone/WhatsApp), returns/refunds mentions, and the third-party domains
the page loads.

Interface in **Portuguese, English and Spanish** (switching language also
re-translates the result already on screen), light/dark themes, local history
in the browser, copy the report or download it as `.md`. Its own visual
identity (shield + chain link, red/black) is built only with inline CSS and
SVG — no external fonts or images, so nothing leaks your visit to third
parties.

## Privacy and the tool's own security

- The analysis runs **on your machine**. The link is **not** sent to urlscan
  or any other public third-party scanning service.
- Only the **domain** (not the full URL) is looked up in public RDAP to learn
  its age. If that fails, it becomes "not verified". The same applies to the
  DNS-over-HTTPS lookup used only when the network uses proxy "fake-IP" DNS
  (198.18/15 range), to validate the real IP before connecting.
- The visit is **passive**: it does not run the page's JavaScript, submit
  forms, log in, or accept cookies.
- **Strong anti-SSRF:** DNS is resolved and any private/reserved IP
  (127.0.0.1, local network, cloud metadata, IPv4-mapped IPv6 in any form…)
  blocks the visit; the connection uses the already-validated IP (no second
  resolution); every redirect is revalidated (max. 5); there is an absolute
  deadline for the whole visit (a drip-feeding site cannot hang the analysis)
  and a cap on the downloaded body size. The RDAP lookup follows redirects
  manually, only to HTTPS hosts resolving to public IPs.
- The local server only accepts requests addressed to the machine itself
  (Host localhost/127.0.0.1) and, on the API, same-origin `Origin` — another
  website open in your browser cannot trigger analyses.

## Honest limits (what it does NOT do)

- **It does not guarantee safety.** A well-made scam on an old, bought or
  hijacked domain can pass with no strong signals. And a new, honest store can
  land in "caution".
- **It does not execute the page**, so it cannot see a scam that only appears
  after JavaScript, a click, a login, or a WhatsApp conversation.
- **It does not query blocklists** (Google Safe Browsing, PhishTank, etc.) or
  real-time reputation — this is signal analysis, not an antivirus.
- The brand and shortener lists are focused on Brazil and remain finite;
  impersonation of a brand outside the list may not be named (other signals
  still count). A brand that is also a common word (inter, caixa, apple) only
  counts in the domain together with a scam word (inter-seguranca,
  caixa-login) — inter-transportes and apple-pie are not accused.
- A CNPJ being present does **not** prove the store owns that CNPJ — check the
  number by searching for the company.
- Domain age does not apply to platform subdomains (vercel.app, github.io…)
  or shorteners; those show as "not verified".
- Pages behind a login, anti-bot blocking, or very heavy pages may come back
  as "not verified".
- Possible future work (not implemented): reputation sources (Safe Browsing,
  PhishTank) — needs careful key/privacy design —, a browser extension, and a
  full public suffix list.

When in doubt: do not pay, do not hand over passwords or codes, and confirm
through the company's official channels (the app or address you already know).

## Project structure

```
server.js          local server + /api/analyze API
lib/analyze.js     address and page analysis, risk score
lib/net.js         safe passive visit (anti-SSRF) + RDAP
public/            interface (HTML/CSS/JS, PT/EN/ES)
test/              tests with node:test
iniciar.bat        Windows shortcut
docs/              release notes
```

## License

[MIT](LICENSE) © 2026 DevFeraBoy.

---

A tool by **DevFeraBoy**. Need a professional website for your business?
From R$ 499: devferaboy@proton.me (Portuguese; basic English).
