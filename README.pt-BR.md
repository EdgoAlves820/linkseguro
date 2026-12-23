# LinkSeguro v1.0.0

[English](README.md) · **Português**

Confira um link **antes de clicar, pagar ou passar seus dados**. Você cola o
endereço recebido (WhatsApp, e-mail, anúncio…) e o LinkSeguro mostra os sinais
de risco em linguagem simples, com evidência de cada sinal.

Ele **nunca** diz que um site é "seguro" ou "confiável garantido". O veredito é
uma de três faixas honestas:

- **Sem sinais fortes de risco** (nota abaixo de 20)
- **Atenção: sinais suspeitos** (20 a 49)
- **Alto risco** (50 ou mais)

O que não dá para confirmar aparece como **"não verificado"** — nunca como acusação.

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org) 20 ou mais novo. Zero dependências
(nada para instalar com `npm install`).

**Windows:** dê dois cliques em `iniciar.bat`. Ele abre o navegador em
`http://127.0.0.1:4173`. Feche a janela preta para parar.

**Qualquer sistema:**

```bash
node server.js
# ou
npm start
```

Depois abra `http://127.0.0.1:4173`. O servidor liga **só em 127.0.0.1**
(ninguém de fora da sua máquina acessa). Para mudar, use as variáveis
`HOST` e `PORT` — por sua conta e risco.

Testes: `npm test` (39 testes, usando o `node:test` embutido).

## O que ele verifica

**O endereço escrito (sem acessar nada):** HTTPS, IP no lugar do nome,
imitação de marca famosa (banco/loja/rede social em subdomínio ou caminho com
domínio diferente), encurtador conhecido, truque do `@`, punycode/homógrafo,
subdomínios excessivos, muitos hífens/números, palavras de isca
("promoção", "verifique"…), porta incomum, URL muito longa/codificada,
final de domínio frequentemente abusado (.xyz, .top…).

**A visita passiva (opcional, ligada por padrão):** para onde o link realmente
leva (cadeia de redirecionamentos e domínio final — e o destino passa pela
mesma análise de endereço, então encurtador que leva a um falso banco soma a
imitação de marca do destino), validade do certificado TLS (certificado
inválido/expirado/autoassinado é sinal de risco, não "não verificado") e
idade do domínio via registro público (RDAP).

**A página (HTML baixado, sem executar):** título, formulário de senha/cartão
enviando para outro domínio ou sem criptografia, CNPJ (com conferência dos
dígitos), contato (e-mail/telefone/WhatsApp), menção a troca/devolução e os
domínios de terceiros carregados.

Interface em **português, inglês e espanhol** (trocar o idioma retraduz também
o resultado já na tela), tema claro/escuro, histórico local no navegador,
copiar relatório e baixar relatório em `.md`. Identidade visual própria
(escudo + elo de corrente, vermelho/preto) feita só com CSS e SVG inline —
sem fonte nem imagem externa, para não pesar nem vazar a visita para terceiros.

## Privacidade e segurança da própria ferramenta

- A análise roda **na sua máquina**. O link **não** é enviado para urlscan nem
  para nenhum serviço de scan público de terceiro.
- Só o **domínio** (não a URL completa) é consultado no RDAP público para
  saber a idade dele. Se falhar, vira "não verificado". O mesmo vale para a
  consulta DNS-over-HTTPS usada só quando a rede usa DNS "fake-IP" de proxy
  (faixa 198.18/15), para validar o IP real antes de conectar.
- A visita é **passiva**: não executa JavaScript da página, não envia
  formulário, não faz login, não aceita cookies.
- **Anti-SSRF forte:** o DNS é resolvido e qualquer IP privado/reservado
  (127.0.0.1, rede local, metadados de nuvem, IPv4 mapeado em IPv6 em
  qualquer forma…) bloqueia a visita; a conexão usa o IP já validado (sem
  segunda resolução); cada redirecionamento é revalidado (máx. 5); há
  deadline absoluto da visita inteira (site que responde a conta-gotas não
  prende a análise) e limite de tamanho do corpo baixado. A consulta RDAP
  segue redirecionamentos manualmente, só para HTTPS resolvendo para IP
  público.
- O servidor local só aceita requisição endereçada à própria máquina
  (Host localhost/127.0.0.1) e, na API, Origin da própria origem — outro
  site aberto no navegador não consegue disparar análises.

## Limites honestos (o que ele NÃO faz)

- **Não garante segurança.** Site de golpe bem feito, em domínio antigo
  comprado ou invadido, pode passar sem sinais fortes. E loja nova e honesta
  pode cair em "atenção".
- **Não executa a página**, então não vê golpe que só aparece depois de
  JavaScript, clique, login ou conversa no WhatsApp.
- **Não consulta listas de bloqueio** (Google Safe Browsing, PhishTank etc.)
  nem reputação em tempo real — é análise de sinais, não antivírus.
- A lista de marcas e encurtadores é focada no Brasil e continua finita;
  imitação de marca fora da lista pode não ser nomeada (outros sinais ainda
  contam). A detecção exige a marca como palavra inteira ou colada a palavra
  de isca, para não acusar domínios comuns que só contêm o nome
  (internacional, pineapple…). Marca que também é palavra comum (inter,
  caixa, apple) só conta no domínio com palavra de golpe junto
  (inter-seguranca, caixa-login) — inter-transportes e apple-pie não são
  acusados. Erro de uma letra em marca longa também conta (nubamk), com
  exceções para palavra comum parecida (amazona, goggle, papal, magali…).
- CNPJ presente **não** prova que a loja é a dona daquele CNPJ — confira o
  número pesquisando a empresa.
- Idade do domínio não se aplica a subdomínio de plataforma
  (vercel.app, github.io…) nem a encurtador; nesses casos aparece como
  "não verificado".
- Páginas atrás de login, bloqueio anti-robô ou muito pesadas podem voltar
  como "não verificado".
- Evolução futura (não implementada): consultar fontes de reputação
  (Safe Browsing, PhishTank) — exige chave/privacidade bem pensadas —,
  extensão de navegador e lista pública completa de sufixos de domínio.

Em dúvida: não pague, não passe senha nem código, e confirme pelos canais
oficiais da empresa (aplicativo ou endereço que você já conhece).

## Estrutura

```
server.js          servidor local + API /api/analyze
lib/analyze.js     análise do endereço e da página, nota de risco
lib/net.js         visita passiva segura (anti-SSRF) + RDAP
public/            interface (HTML/CSS/JS, PT/EN/ES)
test/              testes com node:test
iniciar.bat        atalho para Windows
docs/              notas de lançamento
```

## Licença

[MIT](LICENSE) © 2026 DevFeraBoy.

---

Ferramenta do **DevFeraBoy**. Quer um site profissional para o seu negócio?
A partir de R$ 499: devferaboy@proton.me
