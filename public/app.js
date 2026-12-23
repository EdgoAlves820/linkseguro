'use strict';
/* LinkSeguro — interface PT/EN/ES. Trocar o idioma retraduz também o resultado. */

const I18N = {
pt: {
  lang_label:'Idioma', hero_title:'Confira o link antes de clicar, pagar ou passar seus dados.',
  hero_lead:'Cole o endereço que você recebeu (WhatsApp, e-mail, anúncio…) e o LinkSeguro mostra os sinais de risco em linguagem simples. Ele nunca diz que um site é “garantido”: mostra evidências para você decidir.',
  url_label:'Endereço do link', url_ph:'exemplo: loja.com.br/oferta', paste:'Colar', check:'Verificar link',
  checking:'Verificando…', live_label:'Também visitar a página de forma passiva (sem login, sem enviar nada) para ver redirecionamentos, certificado e idade do domínio',
  try:'Testar com:', example_suspect:'link suspeito (exemplo)', privacy:'Privacidade: a análise roda no seu computador. O link não é enviado para nenhum serviço de scan público. Só o domínio é consultado no registro público (RDAP) para saber a idade dele.',
  history:'Verificações recentes', clear:'Limpar', history_note:'O histórico fica só neste navegador.',
  how_title:'Como a nota funciona', how1_t:'1. O endereço',
  how1:'Imitação de banco/loja famosa, encurtador, IP no lugar do nome, letras trocadas, muitos subdomínios e outros truques comuns de golpe.',
  how2_t:'2. A visita passiva', how2:'Para onde o link realmente leva, se o certificado está válido e há quanto tempo o domínio existe. Sem executar a página e sem enviar dados.',
  how3_t:'3. A página', how3:'Formulário de senha/cartão mandando dados para outro domínio, CNPJ, contato e política de troca/devolução.',
  how_note:'Cada sinal soma pontos de risco. Abaixo de 20: sem sinais fortes. De 20 a 49: atenção. 50 ou mais: alto risco. O que não deu para confirmar aparece como “não verificado” — nunca como acusação.',
  foot_by:'— ferramenta do DevFeraBoy.', foot_cta:'Quer um site profissional para o seu negócio? A partir de R$ 499:',
  foot_warn:'Nenhuma ferramenta garante que um site é seguro. Em dúvida, não pague, não passe senha/código e confirme pelos canais oficiais da empresa.',
  score_label:'risco', of_100:'de 100',
  band_low:'Sem sinais fortes de risco', band_attention:'Atenção: sinais suspeitos', band_high:'Alto risco',
  band_low_p:'Não encontramos sinais fortes de golpe neste link. Isso NÃO é garantia: confira sempre o nome do site antes de pagar ou passar dados.',
  band_attention_p:'Encontramos sinais que merecem cuidado. Antes de pagar ou passar senha/código, confirme pelos canais oficiais da empresa.',
  band_high_p:'Este link tem sinais fortes de golpe. Não pague, não passe senha nem código. Se precisar do serviço, entre pelo aplicativo ou site oficial que você já conhece.',
  checked:'Link verificado', final:'Destino final', copy:'Copiar relatório', download:'Baixar relatório (.md)',
  copied:'Relatório copiado!', paste_fail:'Não consegui colar. Cole manualmente (Ctrl+V).',
  err_empty:'Cole um link primeiro.', err_invalid:'Esse endereço não parece válido. Confira e tente de novo.',
  err_server:'Não consegui verificar agora. O servidor local está rodando?',
  fact_final:'Para onde o link leva', fact_domain:'Domínio', fact_cert:'Certificado (cadeado)',
  fact_page:'Página', fact_third:'Domínios de terceiros na página',
  status:'resposta', redirects_n:'redirecionamento(s)', registered:'registrado em', expires:'expira em',
  age_days:'dias de idade', cert_until:'válido até', cert_issuer:'emitido por', days_left:'dias restantes',
  no_title_page:'(sem título)', forms_n:'formulário(s)', none:'nenhum', and_more:'e mais',
  group_risk:'Sinais de risco', group_ok:'Pontos que ajudam', group_unknown:'Não verificado',
  evidence:'Evidência', points:'pontos', source_initial:'no link recebido', source_final:'no destino final', source_both:'no link e no destino',
  advice_t:'O que fazer agora',
  advice_low:'Se for comprar, prefira pagar dentro do site oficial e desconfie de desconto bom demais ou urgência (“só hoje”).',
  advice_attention:'Não use o link recebido para pagar. Abra o aplicativo oficial ou digite o endereço conhecido por você e compare.',
  advice_high:'Apague a mensagem, não clique de novo e avise quem te enviou (pode ter sido hackeado). Se já passou dados, troque a senha e fale com seu banco.',
  report_title:'Relatório LinkSeguro', report_date:'Data', report_score:'Nota de risco',
  report_verdict:'Veredito', report_signals:'Sinais encontrados',
  signals:{
    https_ok:['Usa HTTPS (cadeado)','A conexão é criptografada. Golpista também consegue cadeado, então isso sozinho não prova nada — mas a falta dele seria pior.'],
    http_no_tls:['Sem HTTPS (sem cadeado)','Site que pede dados ou pagamento sem criptografia é um sinal forte de risco.'],
    ip_host:['Endereço é um número (IP), não um nome','Empresas de verdade usam nome de domínio. Link só com números costuma esconder quem é o dono.'],
    embedded_credentials:['Truque do “@” no endereço','Tudo antes do @ é ignorado pelo navegador: o site real é o que vem depois. Truque clássico para imitar marca famosa.'],
    at_sign:['“@” no endereço','Pode ser usado para disfarçar o destino real do link. Confira o domínio com atenção.'],
    punycode:['Nome com caracteres disfarçados (punycode)','Pode ser letra de outro alfabeto imitando uma letra comum (ex.: “а” no lugar de “a”) para fingir ser uma marca.'],
    unicode_host:['Caracteres especiais no nome do site','Pode ser imitação visual de uma marca conhecida. Compare letra por letra.'],
    platform_host:['Hospedado em plataforma conhecida','Qualquer pessoa pode publicar um site aí, inclusive golpista. A idade da plataforma não diz nada sobre este site específico.'],
    many_subdomains:['Subdomínios demais','Golpista coloca o nome da marca no começo do endereço para enganar o olho. O que importa é o final do domínio.'],
    some_subdomains:['Vários subdomínios','Confira qual é o domínio de verdade (a parte final antes da primeira barra).'],
    many_hyphens:['Muitos hífens no nome','Nomes como “banco-seguro-atualize-agora” são típicos de página falsa.'],
    some_hyphens:['Hífens no nome','Sinal fraco, mas comum em endereços criados às pressas para golpe.'],
    many_digits:['Muitos números no nome','Domínio cheio de números costuma ser descartável, criado para durar pouco.'],
    long_domain:['Nome de domínio muito longo','Pode tentar imitar uma marca juntando palavras de confiança.'],
    shortener:['Link encurtado','O encurtador esconde o destino real. Veja abaixo para onde ele leva de verdade.'],
    custom_port:['Porta incomum no endereço','Sites normais quase nunca mostram porta (ex.: :8080). Pode ser servidor improvisado.'],
    very_long_url:['Endereço muito longo','Links gigantes podem esconder o destino e dificultar a conferência.'],
    long_url:['Endereço longo','Confira o domínio com calma; o tamanho dificulta perceber truques.'],
    encoded_url:['Muitos códigos no endereço (%XX)','Codificação excessiva pode esconder palavras e o destino real.'],
    malformed_encoding:['Codificação quebrada no endereço','Há um código inválido (%zz e afins) no endereço. Link montado às pressas ou disfarçado merece conferência extra.'],
    suspicious_tld:['Final de domínio frequentemente abusado','Extensões baratas como .xyz/.top são muito usadas em golpe. Sozinho não condena, mas soma.'],
    bait_words:['Palavras de isca no endereço','Termos como “promoção”, “verifique”, “segurança” no nome são usados para pressionar você.'],
    brand_impersonation:['Imitação de marca famosa','O nome da marca aparece no endereço, mas o domínio de verdade é outro. É o truque mais comum de golpe.'],
    brand_in_path:['Marca famosa no caminho, domínio diferente','A marca aparece depois da barra, mas quem manda no site é outro domínio.'],
    many_redirects:['Muitos redirecionamentos','O link pula de endereço em endereço antes de chegar. Isso esconde o destino.'],
    redirects:['Redireciona para outro endereço','Veja o destino final abaixo e confira se é quem você esperava.'],
    final_domain_differs:['Destino final é outro domínio','O link promete uma coisa e leva para outro domínio. Confira se faz sentido.'],
    http_error:['A página respondeu com erro','O site existe, mas a página não carregou direito. Não dá para avaliar o conteúdo.'],
    cert_expired:['Certificado vencido','O cadeado está vencido: empresa organizada não deixa isso acontecer.'],
    cert_invalid:['Certificado inválido','O cadeado não confere (autoassinado, nome diferente do site ou emissor não confiável). Não passe senha nem pague aqui.'],
    cert_expiring:['Certificado perto de vencer','Sinal fraco; pode ser só descuido da empresa.'],
    cert_ok:['Certificado válido','O cadeado está em dia. Lembre: golpista também consegue certificado válido.'],
    cert_unknown:['Certificado não verificado','Não conseguimos confirmar o certificado nesta visita.'],
    page_unknown:['Conteúdo da página não verificado','A resposta não era uma página comum, então não analisamos o conteúdo.'],
    blocked_private:['Aponta para endereço interno/privado','O link tenta acessar rede interna. Bloqueamos por segurança — trate como suspeito.'],
    dns_failed:['Domínio não encontrado','O endereço não existe ou saiu do ar. Link de golpe costuma durar pouco.'],
    live_unknown:['Visita não concluída','Não conseguimos visitar a página (tempo esgotado ou bloqueio). O resultado é só do endereço.'],
    domain_very_new:['Domínio criado há poucos dias','Site de golpe costuma ser criado dias antes do ataque. Idade tão baixa é sinal forte.'],
    domain_new:['Domínio recente','Menos de 6 meses de existência. Empresa nova pode ser legítima, mas merece conferência extra.'],
    domain_age_ok:['Domínio com tempo de estrada','O domínio existe há um bom tempo, o que combina mais com empresa real.'],
    domain_age_unknown:['Idade do domínio não verificada','O registro público não respondeu. Não é acusação, só falta de informação.'],
    domain_age_platform:['Idade não se aplica aqui','É subdomínio de plataforma/encurtador: a idade do domínio principal não prova nada sobre esta página.'],
    live_skipped:['Visita passiva desligada','Você desmarcou a visita, então o resultado considera só o endereço escrito.'],
    no_title:['Página sem título','Página cuidada costuma ter título. Sinal fraco.'],
    form_http:['Formulário envia dados sem criptografia','Senha/cartão viajando sem cadeado pode ser interceptado. Não preencha.'],
    form_cross_domain:['Senha/cartão enviados para OUTRO domínio','Você digita numa página, mas os dados vão para outro dono. Sinal forte de golpe.'],
    sensitive_form:['Pede senha ou cartão','A página tem campo sensível. Só preencha se você chegou pelo canal oficial.'],
    cnpj_found:['CNPJ na página (dígitos válidos)','Mostra um CNPJ com dígitos conferindo. Vale pesquisar esse CNPJ para ver se a empresa é a mesma.'],
    cnpj_invalid:['CNPJ com dígitos inválidos','O número exibido não passa na conferência matemática. Pode ser inventado.'],
    cnpj_missing:['Loja sem CNPJ visível','Página que vende sem mostrar CNPJ foge do padrão de loja séria no Brasil.'],
    cnpj_unknown:['CNPJ não localizado','Não achamos CNPJ na página. Como ela não parece loja, não contamos como risco.'],
    contact_found:['Contato na página','Há e-mail, telefone ou WhatsApp visível. Teste o contato antes de pagar valores altos.'],
    contact_missing:['Loja sem contato visível','Vende, mas não mostra como falar com a empresa. Sinal de alerta.'],
    contact_unknown:['Contato não localizado','Não achamos contato na página. Como ela não parece loja, não contamos como risco.'],
    returns_mentioned:['Menciona troca/devolução','Falar de troca, devolução ou garantia é comportamento de loja séria.'],
    returns_missing:['Sem menção a troca/devolução','Loja séria costuma explicar troca e devolução (direito de 7 dias).'],
    many_third_party:['Muitos domínios de terceiros','A página carrega muita coisa de fora. Sozinho não é golpe, mas aumenta a superfície de risco.'],
    third_party:['Domínios de terceiros na página','Normal em sites reais (fontes, estatísticas, anúncios). Veja a lista nos detalhes.'],
  },
},
en: {
  lang_label:'Language', hero_title:'Check the link before you click, pay or share your data.',
  hero_lead:'Paste the address you received (WhatsApp, email, ad…) and LinkSeguro shows risk signals in plain language. It never calls a site “guaranteed safe”: it shows evidence so you can decide.',
  url_label:'Link address', url_ph:'example: store.com/offer', paste:'Paste', check:'Check link',
  checking:'Checking…', live_label:'Also visit the page passively (no login, nothing sent) to see redirects, certificate and domain age',
  try:'Try:', example_suspect:'suspicious link (example)', privacy:'Privacy: the analysis runs on your computer. The link is not sent to any public scan service. Only the domain is looked up in the public registry (RDAP) to check its age.',
  history:'Recent checks', clear:'Clear', history_note:'History stays only in this browser.',
  how_title:'How the score works', how1_t:'1. The address',
  how1:'Imitation of a famous bank/store, shorteners, IP instead of a name, swapped letters, many subdomains and other common scam tricks.',
  how2_t:'2. The passive visit', how2:'Where the link really leads, whether the certificate is valid and how old the domain is. Without running the page or sending data.',
  how3_t:'3. The page', how3:'Password/card forms sending data to another domain, company ID (CNPJ), contact info and return policy.',
  how_note:'Each signal adds risk points. Under 20: no strong signs. 20–49: caution. 50+: high risk. Anything we could not confirm shows as “not verified” — never as an accusation.',
  foot_by:'— a DevFeraBoy tool.', foot_cta:'Want a professional website for your business? From R$ 499:',
  foot_warn:'No tool can guarantee a site is safe. When in doubt, do not pay, do not share passwords/codes, and confirm through the company’s official channels.',
  score_label:'risk', of_100:'of 100',
  band_low:'No strong signs of risk', band_attention:'Caution: suspicious signs', band_high:'High risk',
  band_low_p:'We found no strong scam signs in this link. That is NOT a guarantee: always check the site name before paying or sharing data.',
  band_attention_p:'We found signs that deserve care. Before paying or sharing a password/code, confirm through the company’s official channels.',
  band_high_p:'This link has strong scam signs. Do not pay and do not share passwords or codes. If you need the service, use the official app or site you already know.',
  checked:'Checked link', final:'Final destination', copy:'Copy report', download:'Download report (.md)',
  copied:'Report copied!', paste_fail:'Could not paste. Paste manually (Ctrl+V).',
  err_empty:'Paste a link first.', err_invalid:'That address does not look valid. Check it and try again.',
  err_server:'Could not check right now. Is the local server running?',
  fact_final:'Where the link leads', fact_domain:'Domain', fact_cert:'Certificate (padlock)',
  fact_page:'Page', fact_third:'Third-party domains on the page',
  status:'response', redirects_n:'redirect(s)', registered:'registered on', expires:'expires on',
  age_days:'days old', cert_until:'valid until', cert_issuer:'issued by', days_left:'days left',
  no_title_page:'(no title)', forms_n:'form(s)', none:'none', and_more:'and more',
  group_risk:'Risk signals', group_ok:'Helpful points', group_unknown:'Not verified',
  evidence:'Evidence', points:'points', source_initial:'in the received link', source_final:'at the final destination', source_both:'in the link and the destination',
  advice_t:'What to do now',
  advice_low:'If buying, pay inside the official site and beware of too-good discounts or urgency (“today only”).',
  advice_attention:'Do not use the received link to pay. Open the official app or type the address you know and compare.',
  advice_high:'Delete the message, do not click again, and warn whoever sent it (they may have been hacked). If you already shared data, change your password and call your bank.',
  report_title:'LinkSeguro report', report_date:'Date', report_score:'Risk score',
  report_verdict:'Verdict', report_signals:'Signals found',
  signals:{
    https_ok:['Uses HTTPS (padlock)','The connection is encrypted. Scammers can get a padlock too, so this alone proves nothing — but missing it would be worse.'],
    http_no_tls:['No HTTPS (no padlock)','A site asking for data or payment without encryption is a strong risk sign.'],
    ip_host:['Address is a number (IP), not a name','Real companies use a domain name. Number-only links usually hide the owner.'],
    embedded_credentials:['The “@” trick in the address','Everything before the @ is ignored by the browser: the real site is what comes after. A classic brand-imitation trick.'],
    at_sign:['“@” in the address','Can be used to disguise the real destination. Check the domain carefully.'],
    punycode:['Name with disguised characters (punycode)','May be a letter from another alphabet imitating a common letter to fake a brand.'],
    unicode_host:['Special characters in the site name','May be a visual imitation of a known brand. Compare letter by letter.'],
    platform_host:['Hosted on a known platform','Anyone can publish there, including scammers. The platform’s age says nothing about this specific site.'],
    many_subdomains:['Too many subdomains','Scammers put the brand name at the start to fool the eye. What matters is the end of the domain.'],
    some_subdomains:['Several subdomains','Check the real domain (the final part before the first slash).'],
    many_hyphens:['Many hyphens in the name','Names like “bank-secure-update-now” are typical of fake pages.'],
    some_hyphens:['Hyphens in the name','A weak sign, but common in addresses created in a hurry for scams.'],
    many_digits:['Many digits in the name','Domains full of digits are usually disposable, made to last a short time.'],
    long_domain:['Very long domain name','May try to imitate a brand by joining trust words together.'],
    shortener:['Shortened link','The shortener hides the real destination. See below where it actually leads.'],
    custom_port:['Unusual port in the address','Normal sites almost never show a port (e.g. :8080). It may be an improvised server.'],
    very_long_url:['Very long address','Huge links can hide the destination and make checking harder.'],
    long_url:['Long address','Check the domain calmly; the length makes tricks harder to spot.'],
    encoded_url:['Many codes in the address (%XX)','Excessive encoding can hide words and the real destination.'],
    malformed_encoding:['Broken encoding in the address','There is an invalid code (%zz and the like) in the address. A hastily built or disguised link deserves extra checking.'],
    suspicious_tld:['Domain ending often abused','Cheap extensions like .xyz/.top are heavily used in scams. Alone it does not condemn, but it adds up.'],
    bait_words:['Bait words in the address','Terms like “promo”, “verify”, “security” in the name are used to pressure you.'],
    brand_impersonation:['Imitation of a famous brand','The brand name appears in the address, but the real domain is different. The most common scam trick.'],
    brand_in_path:['Famous brand in the path, different domain','The brand appears after the slash, but another domain owns the site.'],
    many_redirects:['Many redirects','The link jumps from address to address before arriving. That hides the destination.'],
    redirects:['Redirects to another address','Check the final destination below and whether it is who you expected.'],
    final_domain_differs:['Final destination is another domain','The link promises one thing and leads to another domain. Check if that makes sense.'],
    http_error:['The page returned an error','The site exists, but the page did not load properly. Content could not be assessed.'],
    cert_expired:['Expired certificate','The padlock is expired: an organized company does not let that happen.'],
    cert_invalid:['Invalid certificate','The padlock does not check out (self-signed, name mismatch or untrusted issuer). Do not share passwords or pay here.'],
    cert_expiring:['Certificate expiring soon','A weak sign; it may just be carelessness.'],
    cert_ok:['Valid certificate','The padlock is up to date. Remember: scammers can also get valid certificates.'],
    cert_unknown:['Certificate not verified','We could not confirm the certificate on this visit.'],
    page_unknown:['Page content not verified','The response was not a normal page, so we did not analyze the content.'],
    blocked_private:['Points to an internal/private address','The link tries to reach an internal network. We blocked it for safety — treat it as suspicious.'],
    dns_failed:['Domain not found','The address does not exist or is offline. Scam links usually last a short time.'],
    live_unknown:['Visit not completed','We could not visit the page (timeout or block). The result is based on the address only.'],
    domain_very_new:['Domain created a few days ago','Scam sites are usually created days before the attack. Such a low age is a strong sign.'],
    domain_new:['Recent domain','Less than 6 months old. A new company can be legitimate, but it deserves extra checking.'],
    domain_age_ok:['Domain with a track record','The domain has existed for a good while, which fits a real company better.'],
    domain_age_unknown:['Domain age not verified','The public registry did not answer. Not an accusation, just missing information.'],
    domain_age_platform:['Age does not apply here','It is a platform/shortener subdomain: the main domain’s age proves nothing about this page.'],
    live_skipped:['Passive visit turned off','You unchecked the visit, so the result considers only the written address.'],
    no_title:['Page without a title','A cared-for page usually has a title. Weak sign.'],
    form_http:['Form sends data without encryption','Password/card traveling without a padlock can be intercepted. Do not fill it in.'],
    form_cross_domain:['Password/card sent to ANOTHER domain','You type on one page, but the data goes to another owner. Strong scam sign.'],
    sensitive_form:['Asks for password or card','The page has a sensitive field. Only fill it in if you arrived via the official channel.'],
    cnpj_found:['Company ID (CNPJ) on the page, valid digits','Shows a CNPJ whose digits check out. Worth searching it to see if the company matches.'],
    cnpj_invalid:['CNPJ with invalid digits','The displayed number fails the math check. It may be made up.'],
    cnpj_missing:['Store without a visible CNPJ','A page that sells without showing a CNPJ breaks the pattern of a serious store in Brazil.'],
    cnpj_unknown:['CNPJ not found','We found no CNPJ on the page. Since it does not look like a store, we do not count it as risk.'],
    contact_found:['Contact info on the page','There is a visible email, phone or WhatsApp. Test the contact before paying large amounts.'],
    contact_missing:['Store without visible contact','It sells, but does not show how to reach the company. Warning sign.'],
    contact_unknown:['Contact not found','We found no contact on the page. Since it does not look like a store, we do not count it as risk.'],
    returns_mentioned:['Mentions returns/exchanges','Talking about returns or warranty is serious-store behavior.'],
    returns_missing:['No mention of returns','A serious store usually explains returns (7-day right in Brazil).'],
    many_third_party:['Many third-party domains','The page loads a lot from outside. Alone it is not a scam, but it widens the risk surface.'],
    third_party:['Third-party domains on the page','Normal on real sites (fonts, analytics, ads). See the list in the details.'],
  },
},
es: {
  lang_label:'Idioma', hero_title:'Revisa el enlace antes de hacer clic, pagar o dar tus datos.',
  hero_lead:'Pega la dirección que recibiste (WhatsApp, correo, anuncio…) y LinkSeguro muestra las señales de riesgo en lenguaje simple. Nunca dice que un sitio es “garantizado”: muestra evidencias para que decidas.',
  url_label:'Dirección del enlace', url_ph:'ejemplo: tienda.com/oferta', paste:'Pegar', check:'Verificar enlace',
  checking:'Verificando…', live_label:'También visitar la página de forma pasiva (sin iniciar sesión, sin enviar nada) para ver redirecciones, certificado y edad del dominio',
  try:'Probar con:', example_suspect:'enlace sospechoso (ejemplo)', privacy:'Privacidad: el análisis corre en tu computadora. El enlace no se envía a ningún servicio público de escaneo. Solo el dominio se consulta en el registro público (RDAP) para saber su edad.',
  history:'Verificaciones recientes', clear:'Limpiar', history_note:'El historial queda solo en este navegador.',
  how_title:'Cómo funciona la nota', how1_t:'1. La dirección',
  how1:'Imitación de banco/tienda famosa, acortadores, IP en vez de nombre, letras cambiadas, muchos subdominios y otros trucos comunes de estafa.',
  how2_t:'2. La visita pasiva', how2:'A dónde lleva realmente el enlace, si el certificado es válido y cuánto tiempo tiene el dominio. Sin ejecutar la página ni enviar datos.',
  how3_t:'3. La página', how3:'Formulario de contraseña/tarjeta enviando datos a otro dominio, CNPJ, contacto y política de devoluciones.',
  how_note:'Cada señal suma puntos de riesgo. Menos de 20: sin señales fuertes. De 20 a 49: atención. 50 o más: alto riesgo. Lo que no se pudo confirmar aparece como “no verificado”, nunca como acusación.',
  foot_by:'— herramienta de DevFeraBoy.', foot_cta:'¿Quieres un sitio profesional para tu negocio? Desde R$ 499:',
  foot_warn:'Ninguna herramienta garantiza que un sitio sea seguro. Ante la duda, no pagues, no des contraseña/código y confirma por los canales oficiales.',
  score_label:'riesgo', of_100:'de 100',
  band_low:'Sin señales fuertes de riesgo', band_attention:'Atención: señales sospechosas', band_high:'Alto riesgo',
  band_low_p:'No encontramos señales fuertes de estafa en este enlace. Eso NO es garantía: revisa siempre el nombre del sitio antes de pagar o dar datos.',
  band_attention_p:'Encontramos señales que merecen cuidado. Antes de pagar o dar contraseña/código, confirma por los canales oficiales de la empresa.',
  band_high_p:'Este enlace tiene señales fuertes de estafa. No pagues ni des contraseña o código. Si necesitas el servicio, entra por la app o el sitio oficial que ya conoces.',
  checked:'Enlace verificado', final:'Destino final', copy:'Copiar informe', download:'Descargar informe (.md)',
  copied:'¡Informe copiado!', paste_fail:'No pude pegar. Pega manualmente (Ctrl+V).',
  err_empty:'Pega un enlace primero.', err_invalid:'Esa dirección no parece válida. Revísala e inténtalo de nuevo.',
  err_server:'No pude verificar ahora. ¿El servidor local está corriendo?',
  fact_final:'A dónde lleva el enlace', fact_domain:'Dominio', fact_cert:'Certificado (candado)',
  fact_page:'Página', fact_third:'Dominios de terceros en la página',
  status:'respuesta', redirects_n:'redirección(es)', registered:'registrado el', expires:'vence el',
  age_days:'días de edad', cert_until:'válido hasta', cert_issuer:'emitido por', days_left:'días restantes',
  no_title_page:'(sin título)', forms_n:'formulario(s)', none:'ninguno', and_more:'y más',
  group_risk:'Señales de riesgo', group_ok:'Puntos que ayudan', group_unknown:'No verificado',
  evidence:'Evidencia', points:'puntos', source_initial:'en el enlace recibido', source_final:'en el destino final', source_both:'en el enlace y el destino',
  advice_t:'Qué hacer ahora',
  advice_low:'Si vas a comprar, paga dentro del sitio oficial y desconfía de descuentos demasiado buenos o urgencia (“solo hoy”).',
  advice_attention:'No uses el enlace recibido para pagar. Abre la app oficial o escribe la dirección que conoces y compara.',
  advice_high:'Borra el mensaje, no hagas clic de nuevo y avisa a quien te lo envió (puede haber sido hackeado). Si ya diste datos, cambia tu contraseña y habla con tu banco.',
  report_title:'Informe LinkSeguro', report_date:'Fecha', report_score:'Nota de riesgo',
  report_verdict:'Veredicto', report_signals:'Señales encontradas',
  signals:{
    https_ok:['Usa HTTPS (candado)','La conexión está cifrada. El estafador también consigue candado, así que esto solo no prueba nada, pero su ausencia sería peor.'],
    http_no_tls:['Sin HTTPS (sin candado)','Un sitio que pide datos o pago sin cifrado es una señal fuerte de riesgo.'],
    ip_host:['La dirección es un número (IP), no un nombre','Las empresas reales usan nombre de dominio. Un enlace solo con números suele esconder al dueño.'],
    embedded_credentials:['Truco de la “@” en la dirección','Todo antes de la @ lo ignora el navegador: el sitio real es lo que viene después. Truco clásico para imitar una marca.'],
    at_sign:['“@” en la dirección','Puede usarse para disfrazar el destino real. Revisa el dominio con atención.'],
    punycode:['Nombre con caracteres disfrazados (punycode)','Puede ser una letra de otro alfabeto imitando una letra común para fingir una marca.'],
    unicode_host:['Caracteres especiales en el nombre','Puede ser imitación visual de una marca conocida. Compara letra por letra.'],
    platform_host:['Alojado en plataforma conocida','Cualquiera puede publicar ahí, incluido un estafador. La edad de la plataforma no dice nada de este sitio.'],
    many_subdomains:['Demasiados subdominios','El estafador pone el nombre de la marca al inicio para engañar la vista. Lo que importa es el final del dominio.'],
    some_subdomains:['Varios subdominios','Revisa cuál es el dominio real (la parte final antes de la primera barra).'],
    many_hyphens:['Muchos guiones en el nombre','Nombres como “banco-seguro-actualiza-ahora” son típicos de página falsa.'],
    some_hyphens:['Guiones en el nombre','Señal débil, pero común en direcciones creadas con prisa para estafar.'],
    many_digits:['Muchos números en el nombre','Un dominio lleno de números suele ser desechable, creado para durar poco.'],
    long_domain:['Nombre de dominio muy largo','Puede intentar imitar una marca juntando palabras de confianza.'],
    shortener:['Enlace acortado','El acortador esconde el destino real. Mira abajo a dónde lleva de verdad.'],
    custom_port:['Puerto inusual en la dirección','Los sitios normales casi nunca muestran puerto (ej.: :8080). Puede ser un servidor improvisado.'],
    very_long_url:['Dirección muy larga','Los enlaces enormes pueden esconder el destino y dificultar la revisión.'],
    long_url:['Dirección larga','Revisa el dominio con calma; el tamaño dificulta ver los trucos.'],
    encoded_url:['Muchos códigos en la dirección (%XX)','La codificación excesiva puede esconder palabras y el destino real.'],
    malformed_encoding:['Codificación rota en la dirección','Hay un código inválido (%zz y similares) en la dirección. Un enlace armado con prisa o disfrazado merece revisión extra.'],
    suspicious_tld:['Terminación de dominio muy abusada','Extensiones baratas como .xyz/.top se usan mucho en estafas. Sola no condena, pero suma.'],
    bait_words:['Palabras gancho en la dirección','Términos como “promoción”, “verifica”, “seguridad” se usan para presionarte.'],
    brand_impersonation:['Imitación de marca famosa','El nombre de la marca aparece, pero el dominio real es otro. Es el truco de estafa más común.'],
    brand_in_path:['Marca famosa en la ruta, dominio distinto','La marca aparece después de la barra, pero el sitio es de otro dominio.'],
    many_redirects:['Muchas redirecciones','El enlace salta de dirección en dirección antes de llegar. Eso esconde el destino.'],
    redirects:['Redirige a otra dirección','Mira el destino final abajo y confirma si es quien esperabas.'],
    final_domain_differs:['El destino final es otro dominio','El enlace promete una cosa y lleva a otro dominio. Revisa si tiene sentido.'],
    http_error:['La página respondió con error','El sitio existe, pero la página no cargó bien. No se pudo evaluar el contenido.'],
    cert_expired:['Certificado vencido','El candado está vencido: una empresa organizada no deja que eso pase.'],
    cert_invalid:['Certificado inválido','El candado no coincide (autofirmado, nombre distinto del sitio o emisor no confiable). No des contraseña ni pagues aquí.'],
    cert_expiring:['Certificado por vencer','Señal débil; puede ser solo descuido.'],
    cert_ok:['Certificado válido','El candado está al día. Recuerda: el estafador también consigue certificado válido.'],
    cert_unknown:['Certificado no verificado','No pudimos confirmar el certificado en esta visita.'],
    page_unknown:['Contenido no verificado','La respuesta no era una página común, así que no analizamos el contenido.'],
    blocked_private:['Apunta a una dirección interna/privada','El enlace intenta acceder a una red interna. Lo bloqueamos por seguridad: trátalo como sospechoso.'],
    dns_failed:['Dominio no encontrado','La dirección no existe o está fuera de línea. El enlace de estafa suele durar poco.'],
    live_unknown:['Visita no completada','No pudimos visitar la página (tiempo agotado o bloqueo). El resultado es solo de la dirección.'],
    domain_very_new:['Dominio creado hace pocos días','El sitio de estafa suele crearse días antes del ataque. Una edad tan baja es señal fuerte.'],
    domain_new:['Dominio reciente','Menos de 6 meses. Una empresa nueva puede ser legítima, pero merece revisión extra.'],
    domain_age_ok:['Dominio con trayectoria','El dominio existe desde hace tiempo, lo que encaja mejor con una empresa real.'],
    domain_age_unknown:['Edad del dominio no verificada','El registro público no respondió. No es acusación, solo falta de información.'],
    domain_age_platform:['La edad no aplica aquí','Es subdominio de plataforma/acortador: la edad del dominio principal no prueba nada de esta página.'],
    live_skipped:['Visita pasiva desactivada','Desmarcaste la visita, así que el resultado considera solo la dirección escrita.'],
    no_title:['Página sin título','Una página cuidada suele tener título. Señal débil.'],
    form_http:['Formulario envía datos sin cifrado','Contraseña/tarjeta sin candado puede ser interceptada. No lo completes.'],
    form_cross_domain:['Contraseña/tarjeta enviadas a OTRO dominio','Escribes en una página, pero los datos van a otro dueño. Señal fuerte de estafa.'],
    sensitive_form:['Pide contraseña o tarjeta','La página tiene un campo sensible. Complétalo solo si llegaste por el canal oficial.'],
    cnpj_found:['CNPJ en la página (dígitos válidos)','Muestra un CNPJ cuyos dígitos coinciden. Vale buscar ese CNPJ para ver si la empresa es la misma.'],
    cnpj_invalid:['CNPJ con dígitos inválidos','El número mostrado no pasa la comprobación matemática. Puede ser inventado.'],
    cnpj_missing:['Tienda sin CNPJ visible','Una página que vende sin mostrar CNPJ se sale del patrón de tienda seria en Brasil.'],
    cnpj_unknown:['CNPJ no localizado','No encontramos CNPJ. Como no parece tienda, no lo contamos como riesgo.'],
    contact_found:['Contacto en la página','Hay correo, teléfono o WhatsApp visible. Prueba el contacto antes de pagar montos altos.'],
    contact_missing:['Tienda sin contacto visible','Vende, pero no muestra cómo hablar con la empresa. Señal de alerta.'],
    contact_unknown:['Contacto no localizado','No encontramos contacto. Como no parece tienda, no lo contamos como riesgo.'],
    returns_mentioned:['Menciona devoluciones','Hablar de devolución o garantía es comportamiento de tienda seria.'],
    returns_missing:['Sin mención a devoluciones','Una tienda seria suele explicar devoluciones (derecho de 7 días en Brasil).'],
    many_third_party:['Muchos dominios de terceros','La página carga mucho desde fuera. Solo no es estafa, pero amplía el riesgo.'],
    third_party:['Dominios de terceros en la página','Normal en sitios reales (fuentes, estadísticas, anuncios). Mira la lista en los detalles.'],
  },
},
};

const $ = (s) => document.querySelector(s);
let lang = localStorage.getItem('linkseguro-lang') || (navigator.language || 'pt').slice(0, 2);
if (!I18N[lang]) lang = 'pt';
let lastResult = null;

function t(key) { return I18N[lang][key] || I18N.pt[key] || key; }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function applyLang() {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  $('#lang').value = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  renderHistory();
  if (lastResult) renderResult(lastResult, false);
}

/* Tema (o script inline no <head> já aplicou antes da primeira pintura) */
function applyTheme(theme) {
  if (theme !== 'light' && theme !== 'dark') theme = 'dark';
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('linkseguro-theme', theme);
}
const params = new URLSearchParams(location.search);
const paramTheme = params.get('theme');
applyTheme((paramTheme === 'light' || paramTheme === 'dark') ? paramTheme
  : (document.documentElement.dataset.theme || localStorage.getItem('linkseguro-theme')
    || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')));
$('#themeBtn').addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});
if (params.get('lang') && I18N[params.get('lang')]) lang = params.get('lang');
$('#lang').addEventListener('change', (e) => {
  lang = e.target.value;
  localStorage.setItem('linkseguro-lang', lang);
  applyLang();
});

/* Histórico local */
function getHistory() {
  try { return JSON.parse(localStorage.getItem('linkseguro-history') || '[]'); } catch { return []; }
}
function saveHistory(entry) {
  const list = [entry, ...getHistory().filter((h) => h.url !== entry.url)].slice(0, 10);
  localStorage.setItem('linkseguro-history', JSON.stringify(list));
  renderHistory();
}
function renderHistory() {
  const list = getHistory();
  $('#historyBox').hidden = list.length === 0;
  $('#historyList').innerHTML = list.map((h, i) => `
    <li><button type="button" data-h="${i}">
      <span class="h-score ${esc(h.band)}">${h.score}/100</span>
      <span class="h-url">${esc(h.url)}</span>
      <span class="h-date">${esc(new Date(h.at).toLocaleDateString(lang === 'pt' ? 'pt-BR' : lang))}</span>
    </button></li>`).join('');
  $('#historyList').querySelectorAll('[data-h]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('#url').value = list[Number(btn.dataset.h)].url;
      $('#form').requestSubmit();
    });
  });
}
$('#clearHistory').addEventListener('click', () => {
  localStorage.removeItem('linkseguro-history');
  renderHistory();
});

/* Verificação */
async function check(url) {
  const btn = $('#checkBtn');
  const err = $('#error');
  err.hidden = true;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>${esc(t('checking'))}`;
  try {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, live: $('#live').checked }),
    });
    const data = await res.json();
    if (!res.ok) {
      err.textContent = data.error === 'invalid_url' ? t('err_invalid') : t('err_server');
      err.hidden = false;
      return;
    }
    lastResult = data;
    renderResult(data, true);
    saveHistory({ url: data.normalizedUrl, score: data.score, band: data.band, at: data.checkedAt });
  } catch {
    err.textContent = t('err_server');
    err.hidden = false;
  } finally {
    btn.disabled = false;
    btn.innerHTML = `${CHECK_ICON}<span data-i18n="check">${esc(t('check'))}</span>`;
  }
}

$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const url = $('#url').value.trim();
  if (!url) { $('#error').textContent = t('err_empty'); $('#error').hidden = false; return; }
  check(url);
});
document.querySelectorAll('[data-example]').forEach((chip) => {
  chip.addEventListener('click', () => { $('#url').value = chip.dataset.example; check(chip.dataset.example); });
});
$('#pasteBtn').addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    if (text) { $('#url').value = text.trim(); $('#url').focus(); }
  } catch { toast(t('paste_fail')); $('#url').focus(); }
});

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  setTimeout(() => { el.hidden = true; }, 2600);
}

const svgIcon = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  danger: svgIcon('<path d="M12 3 2.5 20h19z"/><path d="M12 9.5V14"/><path d="M12 17.2h.01"/>'),
  warn: svgIcon('<path d="M12 3 2.5 20h19z"/><path d="M12 9.5V14"/><path d="M12 17.2h.01"/>'),
  ok: svgIcon('<path d="m4.5 12.5 5 5 10-11"/>'),
  info: svgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.8h.01"/>'),
  unknown: svgIcon('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3A2.6 2.6 0 1 1 12 12.4V14"/><path d="M12 17.2h.01"/>'),
};
const FACT_ICONS = {
  final: svgIcon('<circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="5" r="2.5"/><path d="M7.5 19H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h.5" stroke-dasharray="3 3"/>'),
  cert: svgIcon('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  domain: svgIcon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a13.5 13.5 0 0 1 0 18 13.5 13.5 0 0 1 0-18z"/>'),
  page: svgIcon('<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>'),
  third: svgIcon('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="10" cy="18" r="2.5"/><path d="m8.2 7.2 7.3.5M7.3 8.3l1.6 7.2M16.4 10.2l-4.3 5.7"/>'),
};
const ADVICE_ICONS = {
  high: svgIcon('<path d="M12 2l8 3.5V11c0 5-3.4 8.7-8 11-4.6-2.3-8-6-8-11V5.5z"/><path d="M12 8v4.5"/><path d="M12 15.7h.01"/>'),
  attention: svgIcon('<path d="M12 2l8 3.5V11c0 5-3.4 8.7-8 11-4.6-2.3-8-6-8-11V5.5z"/><path d="M12 8v4.5"/><path d="M12 15.7h.01"/>'),
  low: svgIcon('<path d="M12 2l8 3.5V11c0 5-3.4 8.7-8 11-4.6-2.3-8-6-8-11V5.5z"/><path d="m8.5 11.5 2.5 2.5 4.5-5"/>'),
};
const CHECK_ICON = svgIcon('<path d="M12 2l8 3.5V11c0 5-3.4 8.7-8 11-4.6-2.3-8-6-8-11V5.5z"/><path d="m8.5 11.5 2.5 2.5 4.5-5"/>');

function signalHtml(s) {
  const dict = I18N[lang].signals[s.id] || I18N.pt.signals[s.id] || [s.id, ''];
  return `<li class="signal ${esc(s.level)}">
    <span class="ic" aria-hidden="true">${ICONS[s.level] || 'i'}</span>
    <div>
      <h4>${esc(dict[0])}</h4>
      <p>${esc(dict[1])}</p>
      ${s.evidence ? `<p class="evidence">${esc(t('evidence'))}: <code>${esc(s.evidence)}</code>${s.source ? ` <span class="src">(${esc(t('source_' + s.source))})</span>` : ''}</p>` : ''}
    </div>
    ${s.points > 0 ? `<span class="points">+${s.points}</span>` : ''}
  </li>`;
}

function renderResult(r, scroll) {
  const box = $('#result');
  const color = r.band === 'high' ? 'var(--danger)' : r.band === 'attention' ? 'var(--warn)' : 'var(--ok)';
  const circumference = 2 * Math.PI * 44;
  const offset = circumference * (1 - r.score / 100);
  // Mais grave primeiro dentro de cada grupo (ordenação estável nos empates).
  const ordered = [...r.signals].sort((a, b) => (b.points || 0) - (a.points || 0));
  const risk = ordered.filter((s) => s.level === 'danger' || s.level === 'warn' || s.points > 0);
  const ok = ordered.filter((s) => (s.level === 'ok' || s.level === 'info') && !(s.points > 0));
  const unknown = ordered.filter((s) => s.level === 'unknown');

  let facts = '';
  if (r.live && r.live.ok) {
    const chain = r.live.chain.map((c) => `<li>${esc(c.url)} <span class="tag">(${c.status})</span></li>`).join('');
    facts += `<div class="fact"><h3><span class="fact-ic">${FACT_ICONS.final}</span>${esc(t('fact_final'))}</h3><ol>${chain}</ol>
      <p class="tag">${esc(t('status'))} ${r.live.status} · ${r.live.chain.length - 1} ${esc(t('redirects_n'))}</p></div>`;
    if (r.live.cert) {
      facts += `<div class="fact"><h3><span class="fact-ic">${FACT_ICONS.cert}</span>${esc(t('fact_cert'))}</h3>
        <p>${esc(t('cert_until'))} ${esc(new Date(r.live.cert.validTo).toLocaleDateString(lang === 'pt' ? 'pt-BR' : lang))}
        ${r.live.cert.daysLeft != null ? `(${r.live.cert.daysLeft} ${esc(t('days_left'))})` : ''}</p>
        ${r.live.cert.issuer ? `<p class="tag">${esc(t('cert_issuer'))} ${esc(r.live.cert.issuer)}</p>` : ''}</div>`;
    }
  }
  if (r.rdap) {
    facts += `<div class="fact"><h3><span class="fact-ic">${FACT_ICONS.domain}</span>${esc(t('fact_domain'))}</h3>
      <p><strong>${esc(r.rdap.domain)}</strong>${r.rdap.ageDays != null ? ` · ${r.rdap.ageDays} ${esc(t('age_days'))}` : ''}</p>
      ${r.rdap.registered ? `<p class="tag">${esc(t('registered'))} ${esc(r.rdap.registered)}${r.rdap.expires ? ` · ${esc(t('expires'))} ${esc(r.rdap.expires)}` : ''}</p>` : ''}</div>`;
  }
  if (r.page) {
    facts += `<div class="fact"><h3><span class="fact-ic">${FACT_ICONS.page}</span>${esc(t('fact_page'))}</h3>
      <p>${esc(r.page.title || t('no_title_page'))}</p>
      <p class="tag">${r.page.forms} ${esc(t('forms_n'))}</p></div>`;
    const third = r.page.thirdParty || [];
    facts += `<div class="fact"><h3><span class="fact-ic">${FACT_ICONS.third}</span>${esc(t('fact_third'))} (${third.length})</h3>
      <p class="tag">${third.length ? esc(third.slice(0, 12).join(', ')) + (third.length > 12 ? ` … ${esc(t('and_more'))} ${third.length - 12}` : '') : esc(t('none'))}</p></div>`;
  }

  box.className = 'result band-' + r.band;
  box.innerHTML = `
    <div class="verdict">
      <div class="score-ring" role="img" aria-label="${r.score} ${esc(t('of_100'))}">
        <svg viewBox="0 0 108 108"><circle class="ticks" cx="54" cy="54" r="50"/><circle class="track" cx="54" cy="54" r="44"/>
        <circle class="bar" cx="54" cy="54" r="44" stroke="${color}"
          stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/></svg>
        <div class="score-num"><b>${r.score}</b><span>${esc(t('score_label'))}</span></div>
      </div>
      <div class="verdict-text">
        <span class="band ${esc(r.band)}">${esc(t('band_' + r.band))}</span>
        <p>${esc(t('band_' + r.band + '_p'))}</p>
      </div>
    </div>
    <div class="advice ${esc(r.band)}"><h3><span class="advice-ic">${ADVICE_ICONS[r.band] || ADVICE_ICONS.attention}</span>${esc(t('advice_t'))}</h3><p>${esc(t('advice_' + r.band))}</p></div>
    <p class="checked-url"><b>${esc(t('checked'))}:</b> ${esc(r.normalizedUrl)}
      ${r.live && r.live.finalUrl && r.live.finalUrl !== r.normalizedUrl ? `<br><b>${esc(t('final'))}:</b> ${esc(r.live.finalUrl)}` : ''}</p>
    <div class="result-actions">
      <button type="button" class="btn" id="copyBtn">${svgIcon('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>')}<span>${esc(t('copy'))}</span></button>
      <button type="button" class="btn" id="dlBtn">${svgIcon('<path d="M12 3v12"/><path d="m6.5 10.5 5.5 5.5 5.5-5.5"/><path d="M4 21h16"/>')}<span>${esc(t('download'))}</span></button>
    </div>
    ${facts ? `<div class="facts">${facts}</div>` : ''}
    ${risk.length ? `<h3 class="group-title"><span class="dot danger"></span>${esc(t('group_risk'))} (${risk.length})</h3>
      <ul class="signals">${risk.map(signalHtml).join('')}</ul>` : ''}
    ${ok.length ? `<h3 class="group-title"><span class="dot ok"></span>${esc(t('group_ok'))} (${ok.length})</h3>
      <ul class="signals">${ok.map(signalHtml).join('')}</ul>` : ''}
    ${unknown.length ? `<h3 class="group-title"><span class="dot unknown"></span>${esc(t('group_unknown'))} (${unknown.length})</h3>
      <ul class="signals">${unknown.map(signalHtml).join('')}</ul>` : ''}
    `;
  box.hidden = false;
  $('#copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(reportMarkdown(r)); toast(t('copied')); }
    catch { toast(t('paste_fail')); }
  });
  $('#dlBtn').addEventListener('click', () => {
    const blob = new Blob([reportMarkdown(r)], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `linkseguro-${r.host.replace(/[^a-z0-9.-]/gi, '_')}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  if (scroll) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function reportMarkdown(r) {
  const lines = [
    `# ${t('report_title')}`,
    '',
    `- **${t('checked')}:** ${r.normalizedUrl}`,
  ];
  if (r.live && r.live.finalUrl && r.live.finalUrl !== r.normalizedUrl) {
    lines.push(`- **${t('final')}:** ${r.live.finalUrl}${r.live.ok ? ` (${t('status')} ${r.live.status})` : ''}`);
  }
  lines.push(
    `- **${t('report_date')}:** ${new Date(r.checkedAt).toLocaleString(lang === 'pt' ? 'pt-BR' : lang)}`,
    `- **${t('report_score')}:** ${r.score}/100`,
    `- **${t('report_verdict')}:** ${t('band_' + r.band)}`,
    '',
    `> ${t('band_' + r.band + '_p')}`,
    '',
    `## ${t('report_signals')}`,
    '',
  );
  for (const s of [...r.signals].sort((a, b) => (b.points || 0) - (a.points || 0))) {
    const dict = I18N[lang].signals[s.id] || I18N.pt.signals[s.id] || [s.id, ''];
    lines.push(`- **[${s.level}${s.points ? ` +${s.points}` : ''}] ${dict[0]}** — ${dict[1]}${s.evidence ? ` (${t('evidence')}: \`${s.evidence}\`)` : ''}`);
  }
  lines.push('', '---', `LinkSeguro v${r.version} · DevFeraBoy · devferaboy@proton.me`, t('foot_warn'));
  return lines.join('\n');
}

applyLang();

/* Link direto: ?url=...&auto=1 (útil para testar/compartilhar a ferramenta local) */
if (params.get('url')) {
  $('#url').value = params.get('url');
  if (params.get('auto') === '1') check(params.get('url'));
}
