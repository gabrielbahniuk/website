# 02 — Conceitos do redesign

- **Etapa:** 2 (Conceitos) de `docs/redesign/00-brief.md`
- **Data da pesquisa e dos testes:** 24/12/2026
- **Base do repo:** `c9b4210` (`docs: add research audit of current site`), branch local `t3/redesign-concepts-doc`
- **Escopo:** somente este arquivo foi criado. Nenhum protótipo, HTML, CSS ou asset foi alterado. As capturas de referências, páginas de teste e resultados de Chrome ficaram em `/tmp/opencode/concepts/` (fora do repo) e **não** foram commitadas.
- **Navegador de teste:** `/usr/bin/google-chrome` **159.0.8154.112** headless, controlado via Playwright-core **1.66.1** (já instalado em `/tmp/opencode/audit`, nada foi instalado na máquina). Viewports de captura: desktop 1440×900 e mobile 390×844 (e 320×700 para os testes da referência). Contraste calculado por conversão OKLCH → sRGB → luminância relativa WCAG 2.x.
- **Como ler:** a seção 2 reúne os fatos confirmados e os marcadores `[TODO: ...]`; as seções 4, 5 e 6 são autossuficientes para um implementador que só tenha este documento e as regras do brief. Os textos do site estão em inglês; a especificação está em português.

---

## 1. Pesquisa de referências

### 1.1 Robby Leonardi — `http://www.rleonardi.com/` e `http://www.rleonardi.com/interactive-resume/`

**Método:** as duas páginas foram abertas no Chrome 159 via CDP/Playwright em 1440×900 e em viewport mobile (390×844 com emulação `isMobile`/`hasTouch` e UA Android; também 320×700). Rolei a home até o fim (4 posições) e o currículo interativo em 14 posições (28.270 px de altura em 1440; 31.172 px em 390), procurei o código-fonte de CSS/JS e testei teclado, JS desligado, movimento reduzido, formulário e pedidos de rede. Capturas em `/tmp/opencode/concepts/shots/rleonardi-*`.

#### O que ainda funciona

- **Identidade visual autoral e imediata.** A home é um pôster ilustrado com três portais ("Interactive Resume", "Illustration Portfolio", "Design Portfolio"), cada um com botão "LAUNCH WEBSITE". A paleta saturada (azul, amarelo, verde, laranja) e o personagem consistente criam reconhecimento em segundos — algo que o site atual, 100% textual, não tem (U-05/U-06).
- **A metáfora do currículo interativo funciona emocionalmente.** Rolar a página conduz o personagem por um mundo que muda de bioma (floresta → cidade → mar → fábrica → nuvens → contato). Cada bloco ("About", "Skills", "Working Experience 1/2/3", "Contact") aparece como parte da paisagem. É memorável e faz o visitante querer rolar até o fim.
- **O conteúdo textual está no DOM.** Os blocos de experiência, formação, habilidades e contato são texto real no HTML (não tudo imagem), e há link para o PDF impresso do currículo. A navegação por rolagem usa o scroll nativo da página (`window.scrollY` mudou com a roda do mouse; seta para baixo também rolou).
- **A página de contato tem formulário e confirmação visual**, e a home liga claramente aos três trabalhos e aos perfis sociais.

#### O que envelheceu

| Problema | Evidência medida em 24/12/2026 |
|---|---|
| **Mobile quebrado / sem layout responsivo** | Nenhuma das duas páginas tem `<meta name="viewport">`. Em emulação mobile o layout viewport fica em **1200 px** na home e **980 px** no currículo; a página aparece como desktop reduzido, com texto minúsculo e instruções quase ilegíveis ("Swipe from right to left"). A home usa larguras fixas de 1200 px no CSS. |
| **Semântica e leitores de tela** | Home: sem `lang`, sem `<h1>`–`<h3>`, 14 links dos quais **10 não têm texto acessível** (ícones de redes sociais sem `aria-label`), sem meta description. Currículo: 0 headings, 16 `<img>` com `alt=""`, **135 URLs distintas de `background-image`** no CSS e 330 elementos com `background-image` computado (títulos de seção como "ABOUT", "SKILLS", "CONTACT" são imagens de fundo). Formulário de contato: `input#email-address`, `input#email-subject`, `textarea#email-message` e `input#send-email` **sem `<label>`, `aria-label` ou placeholder**. |
| **Dependência total de JS** | Com JavaScript desligado o currículo mostra apenas **"PLEASE TURN ON YOUR JAVASCRIPT"** (bloco `<noscript>`); a home perde a interação e os ícones. O currículo carrega jQuery 3.3.1, jQuery UI, 7 scripts próprios e `main.js` com **21 ocorrências de `setInterval`**. |
| **Peso e tempo até a informação** | Currículo: **125 requisições** na carga inicial (≈500 KB somando `Content-Length`), **28.270 px** de altura em 1440, preloader e rolagem longa até Experiência/Contato. A home são 12–14 requisições de imagens PNG/WOFF. |
| **Movimento e acessibilidade de foco** | **0 ocorrências de `prefers-reduced-motion`** no CSS do currículo e no `main.js`; o mundo continua se movendo/animando sob a preferência. Foco usa apenas o outline padrão `1px auto`; a ordem de `Tab` no currículo começa por 12 links de prêmios/imprensa com thumblinks de 152×17 px antes de chegar ao conteúdo. |
| **Não é um portfólio de engenheiro legível em 10 segundos** | Na primeira tela não há nome acessível, cargo, resumo nem contato; o contato só aparece ao final de ~28 mil px de rolagem (no formulário) e a home só tem ícones. O visitante precisa "jogar" para descobrir fatos básicos. |

#### O que o CSS atual permite fazer melhor

- **Rolagem nativa + scroll-driven animations**: `animation-timeline: scroll()` / `view-timeline` substituem o motor jQuery/`setInterval` e o scroll sequestrado; o scroll do navegador continua nativo e o conteúdo não depende da animação.
- **Um palco sticky com SVG/CSS geométrico** no lugar de 135 imagens de fundo: o cenário pode ser composto por formas e gradientes leves, com o mesmo tom autoral, sem 125 requisições.
- **Layout responsivo de verdade**: CSS Grid, `clamp()`, container queries e composição mobile própria (não um desktop de 980 px encolhido); a informação essencial (nome, função, contato) cabe na primeira tela em 320 px.
- **HTML semântico e nativo**: headings reais, `<details>`/`<summary>` para paradas e notas, links com nomes acessíveis, formulário só com `<label>` (ou, melhor, `mailto:` sem formulário), foco visível de 3 px, `lang` e metadados completos.
- **`prefers-reduced-motion` com desenho alternativo**: mapa/rota estática com marcadores por parada, em vez de só congelar uma animação.
- **Tema claro/escuro e contraste AA** com `oklch()`/`light-dark()` — a referência não tem tema nem contraste verificado.

#### Consequência para o conceito B

O brief pedia um "currículo jogável" no espírito da referência, mas autorizava propor outro formato se a análise indicasse algo melhor. **Mantenho a alma da referência** — um avatar que viaja pela página conforme a rolagem e um mundo que muda de terreno — e **descarto o que envelheceu**: não há fases no estilo plataforma, não há rolagem horizontal, não há arte copiada, não há preloader, não há jQuery e nada depende de JS. O conceito **B. A Travessia** vira uma **rota vertical de altitude**, com palco sticky, perfil de elevação desenhado em SVG/CSS, avatar pixel do próprio `favicon.svg` (loiro, de óculos) e paradas em `<details>`. O resumo e o contato ficam sempre a um clique no topo. O formato de "jogo de fases" foi substituído pela **rota de travessia** porque: (1) no mobile o plataforma lateral é inviável sem reescrever tudo; (2) o valor real da referência é a continuidade visual da rolagem, não a mecânica de jogo; (3) uma rota vertical funciona sem JS, com leitor de tela e com movimento reduzido; (4) a informação não fica presa atrás de 28 mil px de rolagem.

---

### 1.2 Outras referências abertas de verdade

Todas abaixo foram abertas no Chrome 159 em 24/12/2026 (desktop 1440×900 e mobile 390×844), com rolagem e capturas em `/tmp/opencode/concepts/shots/ref-*`; metadados em `/tmp/opencode/concepts/data/ref-*.json`. As lições são decisões pontuais a aprender, não layouts a copiar. **Não abri** as três últimas (declaradas no fim da tabela).

| # | Referência | Categoria | O que foi observado | Lição concreta para este redesign |
|---|---|---|---|---|
| 1 | [lynnandtonic.com](https://lynnandtonic.com/) | Portfólio dev/ilustração (fora do template) | Página única de 900 px em desktop, 11 requisições; "sumário" de livro impresso com líderes pontilhados e numerais romanos (ABOUT I … GIFS VI), papel granulado, fonte display serifada própria, "v. XIX", botão de sol. No mobile o mesmo sumário vira uma coluna legível. | **Sumário como índice de livro** funciona quando o site é curto e autoral; e uma textura sutil de papel cria calidez sem imagem pesada. Em B e C o índice pode ser editorial; em A, o "specimen" pode ter essa precisão de folha técnica. |
| 2 | [rauno.me](https://rauno.me/) | Portfólio de interação (dev/design) | Desktop 1440: faixa horizontal de painéis (scrollHeight 900, overflow-x), tipo gigante dentro de cartões, marcador de posição em ticks finos no topo; no mobile vira uma tira horizontal. Detalhes milimétricos de microinteração. | **Um marcador de posição discreto** (régua/ticks) orienta sem barras de progresso chamativas. Também lembra o risco de navegação só horizontal: em B usamos rolagem vertical nativa. |
| 3 | [nerdy.dev](https://nerdy.dev/) | Blog/arquivo dev | Sidebar com filtros e contagens ("all 499", "notes 401", "css 297"…), lista de anos, cartões de post com ícones e tags; arquivo enorme (scrollHeight 383 mil px). | **Contagens e categorias explícitas** ajudam a ler um arquivo; ao usar ícones junto de texto, o ícone é decorativo e o rótulo textual carrega o significado. O oposto do excesso: não criar filtro JS se uma lista curta resolve. |
| 4 | [robbowen.digital](https://robbowen.digital/) | Portfólio de creative developer | Ilustração de rosto desenhada em linha (roxo/ciano) integrada ao texto, padrões de hachura, serifada grande, selo "HIRE ME" persistente no cabeçalho; 5 requisições. | **Uma ilustração autoral + um convite de contato persistente** dá identidade e conversão sem parede de logos. Não copiar a abertura "Hi, my name is…" (está na lista de evitar do brief); e o avatar deve ser o do próprio dono. |
| 5 | [ciechanow.ski](https://ciechanow.ski/) | Artigo interativo / ciência | Coluna de leitura clara e calma, depois um palco preto full-bleed com figura interativa (lua arrastável), texto real em HTML, parágrafos curtos; no mobile a coluna continua legível antes do palco. | **Separar leitura calma de palco interativo escuro** funciona: o conteúdo primeiro, a interação como figura. Em A, o "palco" de raio-X é uma camada extra, nunca um pré-requisito para ler. |
| 6 | [maggieappleton.com](https://maggieappleton.com/) | Ensaios visuais / "jardim" | Hero com uma frase enorme em serifada ("Maggie makes visual essays about…"), cartões de ensaios, estante "Library" com capas reais de livros, papel quente, bastante respiro; 16 requisições. | **Deixar uma frase honesta carregar o hero** e usar artefatos reais (capas, títulos) para livros — como não temos títulos confirmados, usar `[TODO: título]` em vez de inventar capas. |
| 7 | [csszengarden.com](https://csszengarden.com/) | Mostruário histórico de CSS | Layout em duas colunas: texto do manifesto + lista "Select a design"; a mesma marcação HTML trocando de skin; tipografia própria e paleta calma. | **Separar conteúdo de apresentação é uma história que pode ser mostrada** — base direta do conceito A: o mesmo HTML serve à leitura editorial e à camada de inspeção. |
| 8 | [poolsuite.net](https://poolsuite.net/) | Produto/entretenimento retrô | Metáfora de sistema operacional antigo: janela com player, dock inferior com "apps" (Player, Newsroom, Mixtapes, Club Poolsuite…), fundo rosa, tipografia pixel/mono; 79+ requisições com rádio, analytics e Facebook. | **Uma metáfora de objeto consistente** (janela + dock) pode organizar a descoberta; mas janelas pequenas com texto minúsculo e muitos embeds de terceiros são riscos de acessibilidade e GDPR. Usar a ideia de "objeto", nunca os embeds. |
| 9 | [bruno-simon.com](https://bruno-simon.com/) | Portfólio 3D / WebGL | Cena 3D em tela cheia com carro dirigível; primeira tela sem texto legível de portfólio; 74 requisições, inclui Google Fonts e Google Analytics. | **Uma cena única marcante** prende atenção, mas não pode ser a única porta de entrada: sem WebGL/JS o visitante não lê nada. Levar a confiança da cena única, não a dependência tecnológica nem rastreadores. |
| 10 | [teenage.engineering](https://teenage.engineering/) | Design de produto / hardware (fora do mundo dev) | Preto e branco, grade de produtos numerada (calendário do advento 1–25), navegação icônica com legendas ("products", "store", "latest", "finder"), tipografia técnica miúda, produtos como render. | **Células numeradas + legendas utilitárias** dão ar de catálogo industrial e ajudam a indexar; ao mesmo tempo, o texto minúsculo deles é um alerta para não repetir o erro: nossos rótulos ficam em `rem` ≥ 0,8125 e contraste AA. |
| 11 | [stripe.press](https://stripe.press/) | Editora / livros (fora do mundo dev) | Fundo preto, capas de livros como objetos de arte, títulos serifados, legendas mono minúsculas, catálogo vertical; na primeira captura a tela ficou preta por alguns segundos antes dos livros aparecerem. | **Tratar projetos como objetos de catálogo** com direção de arte forte; e **nunca deixar a primeira tela em branco esperando animação/JS** (o conteúdo aparece imediatamente). |
| 12 | [pudding.cool](https://pudding.cool/) | Jornalismo visual / editorial (fora do mundo dev) | Grade de "issues" numeradas (#230, #229…), datas, filtros com ícones e rótulos, capas coloridas, wordmark desenhado; no mobile vira coluna única limpa. | **Metadados de revista (número + data)** tornam um índice escaneável e memorável — útil para a "Movements"/"Holdings" de C e para o sumário de A. |
| 13 | [play.date](https://play.date/) | Jogo / hardware (fora do mundo dev) | Amarelo saturado + carvão, tipografia grossa arredondada, produto como herói, adesivo inclinado de oferta, carrossel horizontal de jogos, blocos de cor; usa analytics de terceiros. | **Uma cor saturada + tipo robusto + produto como herói** dá energia de brinquedo sem gradiente; usar quando o conceito for lúdico (B), sem os adesivos de oferta nem rastreadores. |
| 14 | [fontsinuse.com](https://fontsinuse.com/) | Arquivo de tipografia / impresso (fora do mundo dev) | Filtros com contagens explícitas ("All 35442 / Staff Picks 6453 / Blog 171"), grade de espécimes com legenda de tipografia e créditos, cabeçalho denso. | **Contagem e metadados de espécime** ao lado de cada item dão credibilidade de arquivo; e mostrar a fonte como parte da identidade combina com A (o próprio site como espécime). |
| 15 | [pentagram.com](https://www.pentagram.com/) | Estúdio de design (fora do mundo dev) | Projeto em imagem full-bleed com legenda pequena e estruturada ("We design Brand Identity for Arts & Culture", data), cabeçalho simples; banner de cookies grande no canto inferior direito. | **Trabalho em palco cheio + legenda estruturada** (o quê / para quem / quando) parece case study de verdade. E como o site não usa cookies, não deve existir banner de cookies — só uma política clara. |
| 16 | [monumentvalleygame.com](https://www.monumentvalleygame.com/) | Jogo (fora do mundo dev) | Cena de jogo em tela cheia, chrome mínimo (título, seletor de jogos no topo, som), título central, seta de rolagem; no mobile a cena é recomposta (recorte vertical), não apenas reduzida. | **Pouco chrome sobre uma cena forte** e **recomposição mobile própria** em vez de escala: em B, o palco sticky some no mobile e vira faixa estática; as paradas continuam legíveis. |
| 17 | [kinfolk.com](https://www.kinfolk.com/) | Revista / editorial (fora do mundo dev) | "ISSUE 62 / THE CRAFT ISSUE" centralizado em serifada, capa em destaque, muito espaço em branco, "Buy \| Read" discreto; 102 requisições, Vimeo, analytics, cookie banner. | **Respiro e enquadramento de capa** comunicam cuidado editorial; para C, o "extrato" pode usar a mesma compostura de capa (cabeçalho, período, número) sem o peso de terceiros. |

**Não consegui abrir / não renderizaram conteúdo:**

| Referência | Resultado em 24/12/2026 | Tratamento |
|---|---|---|
| [vitsoe.com](https://www.vitsoe.com/) | HTTP **503** em Chrome (desktop e mobile) e `curl`; título "Vitsœ – back shortly", 1 requisição, corpo "Our website is taking a short break". | Não usei como referência; registrar como indisponível na data. |
| [moma.org/collection](https://www.moma.org/collection/) | `curl` → **403** (não aberto no Chrome). | Não usado. |
| [metmuseum.org](https://www.metmuseum.org/) | `curl` → **429** (não aberto no Chrome). | Não usado; se for necessário referência de museu, tentar outra instituição em outra data. |

**O que os três conceitos pegam e recusam das referências:** pegam a ideia de índice/sumário (Lynn, Pudding), a camada de inspeção como conteúdo (CSS Zen Garden, Ciechanowski), o objeto/catálogo (Teenage, Stripe Press, Fonts in Use, Kinfolk), o palco único (Monument Valley, Playdate) e a rota contínua (Rleonardi); recusam terminal falso, digitação, bento grid, gradiente roxo, glassmorphism, cursor customizado, barras de porcentagem, parede de logos, abertura "Hi, I'm…", dependência de JS/WebGL, rastreadores/embeds de terceiros e texto minúsculo.

---

## 2. Fatos confirmados e marcadores compartilhados

**Use somente o que está abaixo; onde faltar fato, mantenha o marcador visível `[TODO: ...]` (não invente, não esconda).** As fontes públicas permitidas são as do brief (site atual, repos públicos do GitHub e páginas públicas da Scalable Capital).

### 2.1 Confirmado

- **Nome:** Gabriel Bahniuk. **Função:** Senior Software Engineer. **Empresa atual:** Scalable Capital.
- **Foco (do site atual):** "Focus on clarity, simplicity, and compliance across high-traffic and highly regulated journeys." / "User experience, front-end architecture, and what still matters after the first release."
- **GitHub desde 2014.** Contato atual: `hello@gabrielbahniuk.dev`, `linkedin.com/in/gabriel-dias-bahniuk/`, `github.com/gabrielbahniuk`.
- **Projetos na Scalable Capital:** Overnight Savings Account (`https://de.scalable.capital/en/newsroom/scalable-overnight` → 200); Kids' accounts — ex-"Kids Depots" (`https://de.scalable.capital/en/kidsaccounts` → 200, confirmar nome oficial em inglês e link); Transactions Export (**sem URL pública válida**; os links antigos dão 404).
- **Projetos paralelos:** ISTA EcoTrend Reporter — repositório público `https://github.com/gabrielbahniuk/ista-ecotrend-reporter` (descrição pública: "ISTA EcoTrend consumption & costs"; Python; sem demo/Pages configurado). Pocket Guide for Brazilians in Germany — site publicado `https://gabrielbahniuk.github.io/guia-brasileiros-alemanha/` e repositório `https://github.com/gabrielbahniuk/guia-brasileiros-alemanha`; guia em português com links e roteiro por fases (antes de vir, primeira semana, primeiros 90 dias), por tema e por cidade (Stuttgart e região).
- **Vida fora do trabalho (atividades):** snowboard, bike, academia, livros, tecnologia, viagens. Picos/estações, rotas, rotina, títulos/autores, destinos e marcas pessoais são **fatos não confirmados** → `[TODO: ...]`.
- **Trajetória:** Senior Software Engineer na Scalable Capital; GitHub desde 2014. Empresas anteriores, cargos, datas, cidades, formação e idiomas → `[TODO: ...]`.
- **Origem/travessia:** "do Brasil à Alemanha" (brief); cidade no Brasil, cidade atual na Alemanha, tempo de casa e idiomas → `[TODO: ...]`.
- **Imagem:** único asset visual do repo é `favicon.svg` (avatar pixel: cabelo loiro, óculos, camiseta azul). Não há foto; confirmar uso do avatar.
- **Legal:** corrigir os textos conforme `docs/redesign/01-audit.md` §5 (remover frases de template, citar Cloudflare, atualizar RStV/TMG → MStV/DDG, data de atualização, `h1` = título real). Qualquer armazenamento em `localStorage` (tema e, em A, estado do raio-X) precisa constar na política de privacidade; `[CONFERIR COM FONTE JURÍDICA]`.

### 2.2 Marcadores `[TODO: ...]` e decisões pendentes

- **Contato/identidade:** cidade atual e cidade de origem; idiomas e níveis; link do CV em PDF (`[TODO: link do CV]`); confirmar `hello@gabrielbahniuk.dev`, LinkedIn e GitHub; confirmar uso do avatar pixel; confirmar se pode anunciar disponibilidade freelance — **até lá, todo CTA é convite neutro** ("Email me", "Get in touch", "Send a note"), nunca "available for freelance".
- **Trajetória:** `[TODO: empresas anteriores, cargos, períodos, cidades]`; `[TODO: formação]`; `[TODO: desde quando na Scalable Capital]`.
- **Projetos:** para Overnight, Kids' accounts e Transactions Export: `[TODO: problema, papel, stack/escopo, resultado, ano]`; confirmar link/nome de Kids' accounts; decidir Transactions Export (URL pública ou remover/estudo de caso sem link); para ISTA EcoTrend Reporter: `[TODO: o que motivou, papel, status, resultado, ano]`; para o Pocket Guide: `[TODO: ano, papel, o que melhoraria]`.
- **Interesses:** `[TODO: pico/estação de snowboard]`, `[TODO: rota favorita de bike]`, `[TODO: rotina/marca na academia]`, `[TODO: livro atual e último indicado — título e autor]`, `[TODO: próximo destino e lugar favorito]`, `[TODO: tema/experimento recente de tecnologia]`.
- **Legal:** `[TODO: data de atualização das páginas legais]`; `[CONFERIR COM FONTE JURÍDICA]` para os textos da política/Impressum e para a menção ao `localStorage` funcional (chave `theme`; em A, opcionalmente `xray`).

> Regra de implementação: nenhum `[TODO: ...]` vira link (`<a href="#">`); renderize como `<span class="todo">[TODO: ...]</span>` visível. Nenhum texto de exemplo some "na versão final": o dono responde a lista e o implementador substitui o marcador pelo fato confirmado.

---

## 3. Os três conceitos em uma frase

- **A. Raio-X** — um portfólio editorial impecável que, ao ligar o modo raio-X, revela a mesma página por baixo: grid, tokens, ordem de foco, contrastes, rótulos e a regra de CSS de cada efeito.
- **B. A Travessia** — o portfólio como uma rota vertical de altitude do Brasil à Alemanha: o avatar pixel sobe o perfil enquanto a página rola, e carreira, projetos e a vida fora do trabalho são paradas e desvios no terreno.
- **C. O Extrato** — o portfólio como um extrato financeiro levado a sério: posição, movimentações, lançamentos expansíveis, notas explicativas e uma versão impressa em A4 impecável.

### 3.1 Comparação dos três

| Eixo | A. Raio-X | B. A Travessia | C. O Extrato |
|---|---|---|---|
| **Estrutura** | Documento editorial em grade de 12 colunas com trilho de inspeção persistente; a mesma árvore HTML ganha uma camada de anotação técnica quando o modo raio-X está ligado. Seções: Hero + painel "esta página, inspecionada" → About → Selected work (linhas expansíveis) → Career log → Outside the viewport → Contact. | Perfil de elevação vertical: cabeçalho fixo com "Summary" sempre visível → hero-trilha (texto + horizonte) → resumo curto → rota longa com palco sticky (terreno, linha de trilha, avatar) e paradas em cartões `<details>` → desvios (interesses como terrenos) → contato. | Folha de extrato centralizada (papel + tinta verde + carimbo vermelho): índice numerado sticky → 01 Posição → 02 Movimentações (tabela cronológica) → 03 Lançamentos (linhas `<details name>` exclusivas, com carimbo) → 04 Notas explicativas (interesses) → 05 Remessa/Contato → rodapé; impressão A4 vira o documento completo. |
| **Navegação** | Barra superior fixa com âncoras (About, Work, Career, Outside, Contact) + interruptor "X-ray view" + tema; breakdowns em `<details>` inline; trilho de inspeção mostra a regra CSS. Sem menu escondido. | "Summary" fixo e sempre visível (inclusive 320 px), que pula a rota e leva ao resumo; lista de paradas no topo da rota; paradas em `<details name="stops">` (acordeão exclusivo); link "Follow the route". | Índice "01–05" fixo no desktop e em fluxo no mobile; linhas de lançamento em `<details name="holdings">` (uma aberta por vez); âncoras por seção; botão opcional "Print statement" (1 linha de JS) e `@media print`. |
| **Tipografia** | **Space Grotesk** (display, texto e UI) + **JetBrains Mono** (anotações, código, rótulos); geométrica, técnica, com ar de folha de especificação. | **Fraunces** (display, títulos de parada, números) + **Atkinson Hyperlegible** (texto e UI); serifa expressiva e quente + sans funcional de alta legibilidade; ar de mapa/guia de viagem. | **Source Serif 4** (títulos, texto corrido, tabela) + **IBM Plex Mono** (números de referência, datas, valores, carimbos); serifa de extrato + mono de coluna contábil; `font-variant-numeric: tabular-nums lining-nums`. |
| **Cor** | Papel quente `oklch(0.972 0.008 85)` + tinta `oklch(0.22 0.015 65)` + **ultramar** `oklch(0.43 0.19 264)`; no raio-X o fundo vira azul-papel (`0.955 0.025 235`) com linhas azul-aço e anotações em azul profundo; escuro: tinta `0.94 0.01 85` sobre `0.17 0.012 70`, acento azul-claro `0.80 0.095 250`; raio-X escuro `0.20 0.04 255` com ciano `0.84 0.12 200`. | Dia: papel-creme `0.965 0.018 105`, tinta verde-escura `0.24 0.025 165`, **verde pinheiro** `0.42 0.10 155`, sol `0.82 0.15 88`, argila `0.56 0.14 42`, céu `0.90 0.04 230`; noite: azul-noite `0.20 0.03 255`, tinta `0.94 0.012 95`, verde-luz `0.82 0.12 150`, sol `0.86 0.14 88`. | Papel `0.975 0.012 95`, tinta `0.22 0.012 150`, **verde-razão** `0.38 0.075 155`, **carimbo vermelho** `0.48 0.18 25`, linhas `0.80 0.018 95`; escuro: verde-carvo `0.18 0.015 160`, tinta `0.94 0.012 95`, verde-claro `0.80 0.10 155`, carimbo `0.70 0.15 28`. |
| **Movimento** | **Movimento acionado por clique** (interruptor): varredura de "raio-X" uma vez com `@property`/keyframes e `linear()`, grid e anotações aparecem em fade/escala curta; nada rola sozinho, sem scroll-linked. | **Movimento contínuo ligado à rolagem** nativa: `view-timeline` na rota; avatar, linha de trilha e camadas de terreno (paralaxe leve) animam por `animation-timeline` com `linear()`; nada de scroll hijack. | **Movimento acionado por clique + impressão**: linha de lançamento abre/fecha com `::details-content` + `interpolate-size`, carimbo entra com keyframe de pressão; `@media print` expande tudo em A4; nenhum movimento contínuo nem ligado à rolagem. |

As três colunas diferem em todos os cinco eixos: não há "mesmo site com outra pele". O elemento comum é só a regra de acessibilidade e o conteúdo confirmado.
---

## 4. Conceito A — Raio-X

### 4.1 A ideia

Um portfólio editorial impecável que, ao ligar o interruptor **X-ray view**, revela a mesma página por baixo: a grade de 12 colunas, os tokens, as anotações de cada bloco com a regra de CSS que o posiciona, e uma nota de inspeção acessível. O conteúdo é o mesmo nas duas camadas — a segunda camada só mostra **como** a primeira foi feita. É a especialidade do dono (clareza, arquitetura front-end e o que continua importando depois do primeiro release) demonstrada em vez de descrita.

**Por que é forte:** o visitante comum vê um site editorial calmo, legível e rápido; o engenheiro que abre o DevTools (ou liga o raio-X) encontra um sistema de grade, tokens e decisões documentadas. Não depende de animação para existir.

### 4.2 Público, trajetória e interesses dentro da ideia

- **Recrutador (10 s):** hero com nome, cargo, empresa atual, foco, e-mail como botão primário e link para o trabalho. "About" em 2 parágrafos com fatos confirmados e `[TODO]` visíveis; "Career log" com a linha do tempo; rodapé com CV `[TODO]` e links.
- **Cliente:** "Selected work" com uma linha por projeto (contexto + `[TODO]` de problema/papel/resultado) e página de detalhe por projeto; contato direto, sem promessa de disponibilidade.
- **Dev:** o interruptor de raio-X, as anotações com regras reais de CSS, o HTML semântico, zero dependência de JS para conteúdo/navegação, e a honestidade de expor as decisões (por exemplo, "12 colunas, gap 1.5rem, medida de 58ch").
- **Trajetória:** seção "Career log" escrita como um **registro de inspeção**: "Today — Senior Software Engineer, Scalable Capital"; "Then — [TODO: empresas anteriores, cargos e períodos]"; "2014 — GitHub"; "Origin — Brazil → Germany [TODO: cidades e ano]". O raio-X acrescenta uma anotação de "estado atual" sobre a linha do tempo, sem inventar datas.
- **Interesses (não é lista de hobbies):** a seção **"Outside the viewport"** é, de propósito, a única parte **fora da grade** — uma faixa que quebra as 12 colunas. No modo normal ela é uma nota humana; no modo raio-X, cada interesse recebe a anotação `off-grid by design — not part of the spec`. A ideia central é: o que o raio-X mostra é a estrutura; o que nenhum raio-X mostra é a pessoa. Os seis interesses confirmados (snowboard, bike, academia, livros, tecnologia, viagens) entram como seis notas com `[TODO]` de detalhe factual.
- **Primeira tela em 320 px:** nome, cargo e o botão/e-mail `hello@gabrielbahniuk.dev` visíveis antes de qualquer rolagem (orçamento de altura na §4.6).

### 4.3 Wireframes

**Desktop 1440×900 (largura máxima 1200 px; grade de 12 colunas, gap 1.5rem):**

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ GB  Gabriel Bahniuk     About  Work  Career  Outside  Contact    [X-ray view  ○]  [◐] │ sticky, 64px
├──────────────────────────────────────────────────────────────────────────────────────┤
│ ┆ 12 col guides ┆ (linhas de grade visíveis só no modo raio-X)                         │
│ 01 / HERO                                                    ┌ anotação (só raio-X) ┐ │
│ Senior Software Engineer · Scalable Capital                  │ .hero {              │ │
│ Gabriel Bahniuk                                              │   grid-column:       │ │
│ I build clear, simple interfaces for high-traffic,           │   1 / span 8;        │ │
│ highly regulated products — with an eye on user              │ }                    │ │
│ experience, front-end architecture, and what still           └──────────────────────┘ │
│ matters after the first release.                                                     │
│ [ Email me ]   [ See selected work ↓ ]       hello@gabrielbahniuk.dev                 │
│ Germany · GitHub since 2014 · [TODO: CV em PDF]                                      │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ 02 / ABOUT                                8 colunas                      4 colunas   │
│ § About                                                                              │
│ Parágrafo 1 (Senior SWE, Scalable Capital; foco confirmado).   Now      Senior SWE…   │
│ Parágrafo 2 (antes: [TODO]; formação: [TODO]; idiomas: [TODO];  Focus    clarity…     │
│ Brazil → Germany [TODO: cidades/ano]).                         Since    2014 (GitHub)│
│                                                                CV       [TODO: link] │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ 03 / SELECTED WORK                                                                    │
│ § Selected work   (intro em 1 frase)                                                  │
│ 01  Overnight Savings Account      Scalable Capital          [TODO: ano]        →     │
│ 02  Kids’ accounts                 Scalable Capital          [TODO: ano]        →     │
│ 03  Transactions Export            Scalable Capital          [TODO: ano / link] →     │
│ 04  ISTA EcoTrend Reporter         Independent · Python      [TODO: ano]        →     │
│ 05  Pocket Guide for Brazilians…   Independent · Web         [TODO: ano]        →     │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ 04 / CAREER LOG                                                                       │
│ Today   Senior Software Engineer, Scalable Capital · [TODO: desde quando, time]       │
│ [TODO]  [empresa anterior, cargo, período, uma linha]                                 │
│ Earlier [TODO: demais empresas, formação]                                              │
│ 2014    GitHub — first public repositories · [TODO: o que eu construía]               │
│ Origin  Brazil → Germany · [TODO: cidade de origem, cidade atual, ano]                │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ 05 / OUTSIDE THE VIEWPORT  ← faixa deliberadamente FORA da grade (full-bleed)         │
│ § Outside the viewport    "The parts that never fit in a spec."                       │
│ ┌ Snowboard ────────┐ ┌ Bikes ────────────┐ ┌ Gym ───────────────┐                    │
│ │ [TODO: pico/…]    │ │ [TODO: rota/…]    │ │ [TODO: rotina/…]   │                    │
│ └───────────────────┘ └───────────────────┘ └────────────────────┘                    │
│ ┌ Books ────────────┐ ┌ Technology ───────┐ ┌ Travel ────────────┐                    │
│ │ Atual: [TODO…]    │ │ [TODO: experimento]│ │ [TODO: destino…]  │                    │
│ └───────────────────┘ └───────────────────┘ └────────────────────┘                    │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ 06 / CONTACT                                                                          │
│ § Get in touch   Parágrafo curto + [ Email me ] hello@gabrielbahniuk.dev              │
│ LinkedIn ↗   GitHub ↗   CV [TODO: link do CV em PDF]                                  │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ © 2026 Gabriel Bahniuk · Impressum · Privacy · Back to top                            │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

**Mobile 320×568 (uma coluna; largura mínima suportada 320 px, sem overflow horizontal):**

```text
┌────────────────────────────────┐
│ GB  [X-ray view ○]       [◐]   │ header compacto ~52px, sticky
├────────────────────────────────┤
│ About · Work · Career ·        │ nav em 2 linhas, links ≥ 44px de altura
│ Outside · Contact              │ (ou 1 linha com 12.5px; cabem 5 âncoras)
├────────────────────────────────┤
│ Senior Software Engineer ·     │ eyebrow 13px
│ Scalable Capital               │
│ Gabriel Bahniuk                │ h1 clamp(2rem…), 1–2 linhas
│ I build clear, simple          │ lead 16px/1.55
│ interfaces for high-traffic,   │
│ highly regulated products —    │
│ with an eye on user            │
│ experience, front-end          │
│ architecture, and what still   │
│ matters after the first        │
│ release.                       │
│ ┌────────────────────────────┐ │
│ │ Email me                   │ │ 48px, alvo ≥44px, mailto:
│ └────────────────────────────┘ │
│ hello@gabrielbahniuk.dev       │ 14px, visível na 1ª tela
│ See selected work ↓            │ link de texto 44px
├────────────────────────────────┤ ← corte em 568px fica DEPOIS do e-mail
│ Germany · GitHub since 2014 ·  │
│ [TODO: CV em PDF]              │
├────────────────────────────────┤
│ About (1 coluna)               │
│ Selected work (linhas empilhadas: nº, título, contexto, ano, seta) │
│ Career log (lista vertical)    │
│ Outside the viewport (1 coluna, 6 notas, ainda full-bleed)          │
│ Get in touch + links           │
│ footer legal                   │
└────────────────────────────────┘
```

### 4.4 Paleta em `oklch` e contraste calculado

O tema claro é o padrão; o escuro vem por `prefers-color-scheme: dark`, com sobrescrita opcional persistida em `localStorage.theme` (um botão visível "Theme: light/dark" que só aparece quando há JS). O raio-X troca o fundo para azul-papel e as anotações para azul profundo/ciano. **Todos os pares de texto abaixo foram calculados por conversão OKLCH → sRGB → luminância WCAG 2.x; nenhum par de texto ficou abaixo de 4,5:1 e nenhuma fronteira interativa ficou abaixo de 3:1** (script em `/tmp/opencode/concepts/final-contrast.mjs`, 0 falhas).

**Tokens (tema claro / escuro):**

| Token | Claro (oklch / hex) | Escuro (oklch / hex) | Uso |
|---|---|---|---|
| `--bg` | `oklch(0.972 0.008 85)` `#f8f5f0` | `oklch(0.17 0.012 70)` `#130f0a` | fundo da página |
| `--surface` | `oklch(0.945 0.01 85)` `#f0ece5` | `oklch(0.22 0.015 70)` `#1f1913` | cartões, faixa "Outside", hover de linhas |
| `--ink` | `oklch(0.22 0.015 65)` `#201913` | `oklch(0.94 0.01 85)` `#eeebe4` | texto principal |
| `--muted` | `oklch(0.43 0.02 65)` `#584e45` | `oklch(0.78 0.015 85)` `#bcb7ad` | texto secundário, metadados |
| `--accent` | `oklch(0.43 0.19 264)` `#1541b6` | `oklch(0.80 0.095 250)` `#8ec3f9` | links, botão primário, foco de marca |
| `--visited` | `oklch(0.42 0.13 315)` `#67327d` | `oklch(0.84 0.10 315)` `#e3b7f8` | links visitados |
| `--hover` | `oklch(0.30 0.16 264)` `#021e7c` | `oklch(0.92 0.035 250)` `#d4e7fc` | hover de link/botão |
| `--accentInk` | `oklch(0.98 0.005 85)` `#faf8f5` | `oklch(0.18 0.02 70)` `#171008` | texto sobre `--accent`/`--hover` |
| `--line` | `oklch(0.84 0.012 85)` `#cecac2` | `oklch(0.34 0.015 75)` `#3d372f` | réguas decorativas (não essenciais) |
| `--controlBorder` | `oklch(0.56 0.015 75)` `#7a736b` | `oklch(0.60 0.015 85)` `#848076` | borda de controles (switch, botão secundário) |
| `--focus` | `oklch(0.38 0.18 264)` `#0c33a0` | `oklch(0.85 0.07 240)` `#a4d5f7` | anel de foco (sempre com `outline-offset: 3px`) |
| `--xrayBg` | `oklch(0.955 0.025 235)` `#e1f3ff` | `oklch(0.20 0.04 255)` `#091628` | fundo no modo raio-X |
| `--xraySurface` | `oklch(0.92 0.035 235)` `#cfe9f9` | `oklch(0.25 0.045 255)` `#122237` | cartão de anotação |
| `--xrayInk` | `oklch(0.24 0.05 250)` `#0a2036` | `oklch(0.93 0.015 230)` `#deeaf0` | texto no modo raio-X |
| `--xrayMuted` | `oklch(0.40 0.05 250)` `#334a62` | `oklch(0.80 0.03 230)` `#abc2ce` | texto secundário no raio-X |
| `--xrayAccent` | `oklch(0.42 0.10 250)` `#194f81` | `oklch(0.84 0.12 200)` `#54e2e9` | links no raio-X |
| `--xrayLine` | `oklch(0.55 0.09 240)` `#3a78a1` | `oklch(0.56 0.09 245)` `#437aa6` | grade e bordas das anotações |

**Contraste (WCAG 2.x; texto ≥ 4,5:1, não-texto ≥ 3:1):**

| Par | Claro | Escuro | Mínimo |
|---|---:|---:|---|
| `--ink` / `--bg` | 15.99 | 16.05 | 4,5 texto ✓ |
| `--ink` / `--surface` | 14.77 | 14.54 | 4,5 ✓ |
| `--muted` / `--bg` | 7.51 | 9.56 | 4,5 ✓ |
| `--muted` / `--surface` | 6.93 | 8.66 | 4,5 ✓ |
| `--accent` / `--bg` | 7.87 | 10.30 | 4,5 ✓ |
| `--accent` / `--surface` | 7.26 | 9.33 | 4,5 ✓ |
| `--visited` / `--bg` | 8.34 | 11.31 | 4,5 ✓ |
| `--visited` / `--surface` | 7.70 | 10.24 | 4,5 ✓ |
| `--hover` / `--bg` | 13.14 | 15.15 | 4,5 ✓ |
| `--accentInk` / `--accent` (botão) | 8.05 | 10.14 | 4,5 ✓ |
| `--accentInk` / `--hover` (botão hover) | 13.45 | 14.91 | 4,5 ✓ |
| `--focus` / `--bg` (anel offset) | 9.71 | 12.23 | 3,0 ✓ |
| `--controlBorder` / `--bg` | 4.30 | 4.85 | 3,0 ✓ |
| `--xrayInk` / `--xrayBg` | 14.48 | 14.78 | 4,5 ✓ |
| `--xrayInk` / `--xraySurface` | 13.05 | 13.06 | 4,5 ✓ |
| `--xrayMuted` / `--xrayBg` | 8.09 | 9.76 | 4,5 ✓ |
| `--xrayAccent` / `--xrayBg` (links) | 7.44 | 11.58 | 4,5 ✓ |
| `--accent` / `--xrayBg` (links no raio-X) | 7.52 | 9.75 | 4,5 ✓ |
| `--visited` / `--xrayBg` | 7.97 | 10.70 | 4,5 ✓ |
| `--hover` / `--xrayBg` | 12.55 | 14.33 | 4,5 ✓ |
| `--focus` / `--xrayBg` | 9.28 | 11.57 | 3,0 ✓ |
| `--controlBorder` / `--xrayBg` | 4.11 | 4.59 | 3,0 ✓ |
| `--xrayLine` / `--xrayBg` (grade) | 4.22 | 3.93 | 3,0 ✓ |

> **Regra de foco:** o anel usa `outline: 3px solid var(--focus); outline-offset: 3px;` — ele fica justaposto ao fundo (`--bg`/`--xrayBg`, ≥9:1), nunca à cor do botão. `--focus` sobre `--accent` daria só 1.23:1 (claro) / 1.19:1 (escuro), por isso o offset é obrigatório. Para botões sobre `--xraySurface`, os pares verificados são `--visited`/`--xraySurface` 7.18 / 9.46 e `--hover`/`--xraySurface` 11.31 / 12.67.

**Declaração com fallback (hex antes de `oklch`):**

```css
:root {
  color-scheme: light;
  --bg: #f8f5f0; --bg: oklch(0.972 0.008 85);
  --surface: #f0ece5; --surface: oklch(0.945 0.01 85);
  --ink: #201913; --ink: oklch(0.22 0.015 65);
  --muted: #584e45; --muted: oklch(0.43 0.02 65);
  --accent: #1541b6; --accent: oklch(0.43 0.19 264);
  --visited: #67327d; --visited: oklch(0.42 0.13 315);
  --hover: #021e7c; --hover: oklch(0.30 0.16 264);
  --accentInk: #faf8f5; --accentInk: oklch(0.98 0.005 85);
  --line: #cecac2; --line: oklch(0.84 0.012 85);
  --controlBorder: #7a736b; --controlBorder: oklch(0.56 0.015 75);
  --focus: #0c33a0; --focus: oklch(0.38 0.18 264);
  --xrayBg: #e1f3ff; --xrayBg: oklch(0.955 0.025 235);
  --xraySurface: #cfe9f9; --xraySurface: oklch(0.92 0.035 235);
  --xrayInk: #0a2036; --xrayInk: oklch(0.24 0.05 250);
  --xrayMuted: #334a62; --xrayMuted: oklch(0.40 0.05 250);
  --xrayAccent: #194f81; --xrayAccent: oklch(0.42 0.10 250);
  --xrayLine: #3a78a1; --xrayLine: oklch(0.55 0.09 240);
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --bg: #130f0a; --bg: oklch(0.17 0.012 70);
    --surface: #1f1913; --surface: oklch(0.22 0.015 70);
    --ink: #eeebe4; --ink: oklch(0.94 0.01 85);
    --muted: #bcb7ad; --muted: oklch(0.78 0.015 85);
    --accent: #8ec3f9; --accent: oklch(0.80 0.095 250);
    --visited: #e3b7f8; --visited: oklch(0.84 0.10 315);
    --hover: #d4e7fc; --hover: oklch(0.92 0.035 250);
    --accentInk: #171008; --accentInk: oklch(0.18 0.02 70);
    --line: #3d372f; --line: oklch(0.34 0.015 75);
    --controlBorder: #848076; --controlBorder: oklch(0.60 0.015 85);
    --focus: #a4d5f7; --focus: oklch(0.85 0.07 240);
    --xrayBg: #091628; --xrayBg: oklch(0.20 0.04 255);
    --xraySurface: #122237; --xraySurface: oklch(0.25 0.045 255);
    --xrayInk: #deeaf0; --xrayInk: oklch(0.93 0.015 230);
    --xrayMuted: #abc2ce; --xrayMuted: oklch(0.80 0.03 230);
    --xrayAccent: #54e2e9; --xrayAccent: oklch(0.84 0.12 200);
    --xrayLine: #437aa6; --xrayLine: oklch(0.56 0.09 245);
  }
}
```

Os hex são arredondamentos dos mesmos valores `oklch`; o contraste foi calculado a partir dos valores `oklch` (os pares hex têm a mesma ordem de grandeza, com diferença de arredondamento). O tema escuro manual (se o botão existir) usa `:root[data-theme="light"|"dark"]` com os mesmos blocos; sem JS, o botão não é renderizado e o site segue o sistema.

### 4.5 Tipografia (licenças abertas)

| Papel | Fonte | Licença | Links | Pesos / uso |
|---|---|---|---|---|
| Display, texto e UI | **Space Grotesk** | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Space+Grotesk) · [GitHub](https://github.com/floriankarsten/space-grotesk) · [OFL.txt](https://raw.githubusercontent.com/floriankarsten/space-grotesk/master/OFL.txt) | variável 300–700; usar 400, 500, 700; H1/H2/H3, corpo, botões, nav |
| Anotações, rótulos, código, dados | **JetBrains Mono** | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/JetBrains+Mono) · [GitHub](https://github.com/JetBrains/JetBrainsMono) · [OFL.txt](https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/OFL.txt) | 400, 600; anotações do raio-X, eyebrow, números, metadados, `data-css` |

Todos os links acima responderam **HTTP 200** em 24/12/2026. Auto-hospedar os `.woff2` (subset latin; incluir latin-ext se necessário), `font-display: swap`, `<link rel="preload" as="font" type="font/woff2" crossorigin>` só para o peso variável de Space Grotesk; nenhuma requisição a terceiros em runtime.

- Stack de fallback: `font-family: "Space Grotesk", "Avenir Next", "Segoe UI", system-ui, sans-serif;` e `font-family: "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;`.
- Escala em `rem` (respeita o tamanho de fonte do navegador): h1 `clamp(2.25rem, 7vw, 5.25rem)`, line-height .95, letter-spacing -0.03em, `text-wrap: balance`; h2 `clamp(1.5rem, 3vw, 2.25rem)`; h3 `1.25rem`; corpo `1rem`/1.6; lead `clamp(1.125rem, 2vw, 1.375rem)`/1.5; anotações mono `0.8125rem`/1.5 (nunca abaixo de 13px); eyebrow mono `0.8125rem`, caixa alta, tracking .08em. Medida de texto 58ch.
- Números e códigos: `font-variant-numeric: tabular-nums` em contadores/listas; `code, .annotation { font-family: var(--mono); }`.

### 4.6 Layout, ordem de conteúdo e comportamento responsivo

- **Grade:** container `max-inline-size: 75rem` (1200 px), padding inline `clamp(1rem, 4vw, 3rem)`; 12 colunas, gap 1.5rem; gutter externo de 0 a ≥64rem; breakpoint principal `48rem` (768 px): abaixo dele, coluna única; entre 48rem e 64rem, 8 colunas. A grade é real no CSS (`grid-template-columns: repeat(12, minmax(0, 1fr))`), e os mesmos valores aparecem nas anotações do raio-X.
- **Ordem no DOM = ordem de leitura:** skip link → `header` (marca, `nav` com 5 âncoras, interruptor X-ray, botão de tema) → `main` com `#about`, `#work`, `#career`, `#outside`, `#contact` → `footer` legal. A camada de raio-X (grade, scan, anotações dos blocos) é gerada por pseudo-elementos e um `div.xray-layer aria-hidden="true"`; **não há conteúdo duplicado no DOM**.
- **Primeira tela em 1440×900:** header 64 px + hero com no máximo 520 px de altura; nome, cargo, e-mail e botão primário visíveis sem rolagem; a coluna de anotação à direita só existe com o raio-X ligado e não desloca o hero (posicionada na gutter/coluna 9–12).
- **Primeira tela em 320×568:** header ~52 px + nav ~44 px; h1 em 1–2 linhas (`clamp(2rem, 11vw, 2.5rem)`), lead com no máximo 4–5 linhas em 320 px, botão "Email me" de 48 px e o endereço `hello@gabrielbahniuk.dev` como texto de 14 px logo abaixo — tudo dentro dos primeiros ~430 px. O restante (meta, About…) fica abaixo da dobra. Nada de overflow horizontal: `min-inline-size: 0`, quebra de palavras longas só onde necessário, imagens/fontes com `max-inline-size: 100%`.
- **Âncoras:** `scroll-margin-block-start: 5.5rem` para compensar o header sticky; `scroll-behavior: smooth` só dentro de `@media (prefers-reduced-motion: no-preference)`.
- **JS permitido (poucas linhas, com motivo):** lembrar o tema em `localStorage` (`theme`) e mostrar o botão de tema só quando o JS estiver ativo; o interruptor de raio-X é 100% HTML/CSS (checkbox + `:has()`), sem JS, e não persiste entre páginas. Sem JS: todo o conteúdo, âncoras e o raio-X funcionam; o tema segue o sistema.
- **Nenhuma imagem de conteúdo:** só fontes próprias + `favicon.svg`; texturas são gradientes CSS.

### 4.7 Textos propostos (inglês; `[TODO: ...]` visível)

**Metadados:** `<title>Gabriel Bahniuk — Senior Software Engineer</title>`; `meta description`: "Gabriel Bahniuk is a Senior Software Engineer at Scalable Capital, focused on clarity, simplicity, and compliance across high-traffic, highly regulated user journeys. Based in Germany."; `og:title`/`og:description` iguais; `og:image` próprio `[TODO: gerar 1200×630 com tipografia da marca]`; `theme-color` claro `#f8f5f0` / escuro `#130f0a`.

**Header:** marca "Gabriel Bahniuk" (monograma "GB" visível abaixo de 48rem); nav: "About", "Work", "Career", "Outside", "Contact"; switch: "X-ray view"; botão de tema (quando JS): `Theme: light` / `Theme: dark` (aria-label "Switch color theme; current: light").

**Hero:**
- Eyebrow: `Senior Software Engineer · Scalable Capital`
- H1: `Gabriel Bahniuk`
- Lead: `I build clear, simple interfaces for high-traffic, highly regulated products — with an eye on user experience, front-end architecture, and what still matters after the first release.`
- Primário: `Email me` → `mailto:hello@gabrielbahniuk.dev` (o endereço aparece como texto visível ao lado/abaixo: `hello@gabrielbahniuk.dev`)
- Secundário: `See selected work ↓` → `#work`
- Meta: `Germany · GitHub since 2014 · [TODO: link do CV em PDF]` (o TODO não é link; renderizar `<span class="todo">[TODO: link do CV em PDF]</span>`)

**About:**
- H2: `About`
- P1: `I'm a Senior Software Engineer at Scalable Capital. My focus is clarity, simplicity and compliance across high-traffic, highly regulated journeys — the user experience, the front-end architecture, and what still matters after the first release.`
- P2: `Before Scalable Capital: [TODO: empresas anteriores, cargos e períodos]. Education: [TODO: formação]. Languages: [TODO: idiomas e níveis]. My path so far runs from Brazil to Germany — [TODO: cidade de origem, cidade atual e ano da mudança].`
- Rail de fatos: `Now — Senior Software Engineer, Scalable Capital`; `Focus — clarity, simplicity, compliance`; `Public code — GitHub since 2014`; `Based — Germany [TODO: cidade atual]`; `CV — [TODO: link do CV em PDF]`.

**Selected work:**
- H2: `Selected work`
- Intro: `Three products at Scalable Capital and two independent projects. Each row opens a short write-up of the problem, my role and the outcome.`
- Rows (título — contexto — resumo — ano — link):
  1. `Overnight Savings Account` — `Scalable Capital` — `A savings product page for a regulated banking offer. [TODO: problema, meu papel, resultado e ano].` — `[TODO: ano]` — interno: `projects/overnight-savings-account.html`; externo na página: `View product page ↗` → `https://de.scalable.capital/en/newsroom/scalable-overnight`
  2. `Kids’ accounts` — `Scalable Capital` — `A savings product for children. [TODO: problema, meu papel, resultado e ano; confirmar nome oficial e URL].` — `[TODO: ano]` — externo: `View product page ↗` → `https://de.scalable.capital/en/kidsaccounts`
  3. `Transactions Export` — `Scalable Capital` — `An export feature for transactions. [TODO: problema, meu papel, resultado e ano].` — `[TODO: ano]` — link externo: `[TODO: confirmar se existe URL pública; até lá, sem link externo e manter só a página de detalhe]`
  4. `ISTA EcoTrend Reporter` — `Independent · Python` — `A Python tool that reads ISTA EcoTrend consumption and cost data. [TODO: o que motivou, meu papel, status, resultado e ano].` — `[TODO: ano]` — externo: `View repository ↗` → `https://github.com/gabrielbahniuk/ista-ecotrend-reporter`
  5. `Pocket Guide for Brazilians in Germany` — `Independent · Web` — `A practical guide in Portuguese for Brazilians moving to Germany, organized by phase, topic and city (Stuttgart and the region). [TODO: ano, meu papel e o que eu melhoraria].` — `[TODO: ano]` — externos: `Open the guide ↗` → `https://gabrielbahniuk.github.io/guia-brasileiros-alemanha/` e `Repository ↗` → `https://github.com/gabrielbahniuk/guia-brasileiros-alemanha`

> Se o dono decidir remover "Transactions Export" (sem URL pública), apagar a linha 3 e renumerar; o mesmo vale para "Kids’ accounts" enquanto o nome/link não for confirmado.

**Career log:**
- H2: `Career log`
- Intro: `Where I've been, in inspection order.`
- Entradas:
  - `Today — Senior Software Engineer, Scalable Capital. Focus: clarity, simplicity and compliance across high-traffic, highly regulated journeys. [TODO: desde quando, time e produtos].`
  - `Then — [TODO: empresa anterior, cargo, período e uma linha sobre o que eu fazia].`
  - `Earlier — [TODO: demais empresas, cargos, períodos; formação].`
  - `2014 — GitHub. Public repositories since 2014. [TODO: o que eu estava estudando ou construindo na época].`
  - `Origin — Brazil → Germany. [TODO: cidade de origem, cidade atual e ano da mudança].`
- Link: `Download CV [TODO: link do CV em PDF]` (o TODO não é link).

**Outside the viewport:**
- H2: `Outside the viewport`
- Intro: `The parts of me that never fit in a spec:`
- Seis notas (cada uma um `<article>`/`<li>` na faixa off-grid):
  - `Snowboard` — `[TODO: pico ou estação, tipo de terreno e frequência].`
  - `Bikes` — `[TODO: rota favorita, tipo de pedal e frequência].`
  - `Gym` — `[TODO: rotina e frequência].`
  - `Books` — `Currently reading: [TODO: título e autor]. Last one I'd recommend: [TODO: título e autor].`
  - `Technology` — `Recent experiment: [TODO: tema ou experimento recente].`
  - `Travel` — `Next stop: [TODO: destino]. Favourite so far: [TODO: lugar].`
- Fecho: `None of this appears in the grid. That's the point.`
- Anotação só no raio-X, em cada nota: `off-grid by design — not part of the spec`.

**Contact:**
- H2: `Get in touch`
- Texto: `For roles, projects, or a question, email is the best way to reach me.`
- Botão: `Email me` → `mailto:hello@gabrielbahniuk.dev` · texto `hello@gabrielbahniuk.dev`
- Links: `LinkedIn ↗` → `https://www.linkedin.com/in/gabriel-dias-bahniuk/`; `GitHub ↗` → `https://github.com/gabrielbahniuk`; `CV — [TODO: link do CV em PDF]`.
- Sem formulário (evita spam, campos sem rótulo como na referência e dependência do script da Cloudflare). Sem promessa de disponibilidade.

**Footer:** `© 2026 Gabriel Bahniuk · Impressum · Privacy · Back to top`. Linha opcional: `Built with HTML and CSS. No analytics, no cookies.` (verdadeiro se o único armazenamento for `localStorage.theme`; ver §8).

**Anotações do modo raio-X (conteúdo real, curto, em `<details>` acessível + `data-css`):** cada seção tem um `data-css` com a regra que a posiciona, por exemplo:
- Hero: `.hero { grid-column: 1 / span 8; }`
- About: `.about { display: grid; grid-template-columns: 8fr 4fr; gap: 1.5rem; }`
- Work: `.work-list { display: grid; gap: 0; border-block-start: 1px solid var(--line); }`
- Outside: `.outside { margin-inline: calc(50% - 50vw); /* breaks the grid on purpose */ }`
- Link global: `a { color: var(--accent); text-underline-offset: .18em; } :focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }`

### 4.8 Momento "uau": o interruptor de raio-X

**Técnica:** um `<input type="checkbox" id="xray">` visível em um `<label class="switch">` + `body:has(#xray:checked)` troca os tokens para o modo azul-papel, acende uma grade de 12 colunas pseudo-elemento (`repeating-linear-gradient`), mostra as anotações `attr(data-css)` e dispara uma varredura única com `linear()`. Sem JS, sem classes, sem estado duplicado; o teclado usa o próprio checkbox nativo (Espaço).

**Snippet testado (Chrome 159.0.8154.112, arquivo de teste `/tmp/opencode/concepts/test/a-xray.html`, fora do repo; o CSS do switch, do tema e dos tokens está na §4.4/§4.9 e foi omitido aqui por brevidade — no teste ele ocupa 44 px de alvo e tem foco visível):**

```html
<label class="switch" for="xray">
  <input type="checkbox" id="xray">
  <span class="track" aria-hidden="true"></span>
  <span>X-ray view</span>
</label>

<div class="xray-layer" aria-hidden="true">
  <div class="xray-grid"><span></span>…12 spans…</div>
</div>
<div class="scan" aria-hidden="true"></div>

<section class="hero" data-css=".hero { grid-column: 1 / span 8; }">
  <p>Senior Software Engineer</p>
  <h1>Gabriel Bahniuk</h1>
  <a href="mailto:hello@gabrielbahniuk.dev">hello@gabrielbahniuk.dev</a>
</section>
<div class="notes">
  <p class="no-has-note">Inspection notes: 12-column grid, gap 1.5rem; body 1rem/1.55; accent 7.87:1 on paper.</p>
  <details><summary>Inspection notes</summary><p>12-column grid, gap 1.5rem; body 1rem/1.55; accent 7.87:1.</p></details>
</div>
```

```css
body { background: var(--bg); color: var(--ink); transition: background-color .35s, color .35s; }
.page { position: relative; max-inline-size: 75rem; margin: 0 auto; padding: clamp(1.5rem, 5vw, 4rem); }
.layout { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 1.5rem; }
.hero { grid-column: 1 / span 8; position: relative; }
.hero h1 { font-size: clamp(2.5rem, 6vw, 4.5rem); line-height: .95; }

/* camada de raio-X: só aparece com o checkbox marcado */
.xray-layer { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .35s; }
.xray-layer::before {
  content: ""; position: absolute; inset: 0;
  background-image:
    repeating-linear-gradient(to right, var(--xrayLine) 0 1px, transparent 1px calc(100% / 12)),
    repeating-linear-gradient(to bottom, color-mix(in oklch, var(--xrayLine) 45%, transparent) 0 1px, transparent 1px 1.75rem);
  mask-image: linear-gradient(to bottom, #000 0 90%, transparent);
}
.xray-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 1.5rem; inline-size: 100%; block-size: 100%; }
.xray-grid span { border-inline: 1px dashed color-mix(in oklch, var(--xrayLine) 65%, transparent); }

body:has(#xray:checked) { background: var(--xrayBg); color: var(--xrayInk); }
body:has(#xray:checked) .xray-layer { opacity: 1; }
body:has(#xray:checked) .hero::after {
  content: attr(data-css); display: block; margin-top: 1.5rem; padding: .75rem 1rem;
  border: 1px solid var(--xrayLine);
  background: color-mix(in oklch, var(--xrayBg) 82%, transparent);
  color: var(--xrayInk); font: 600 .875rem/1.4 ui-monospace, monospace;
}
body:has(#xray:checked) a { color: var(--xrayAccent); }
body:has(#xray:checked) .top { border-color: var(--xrayLine); }

.scan { position: absolute; inset: 0; pointer-events: none; opacity: 0;
  background: linear-gradient(to bottom, transparent, color-mix(in oklch, var(--xrayAccent) 18%, transparent), transparent); }
body:has(#xray:checked) .scan { animation: scan 1.1s linear(0, 0.25 20%, 0.8 65%, 1) both; }
@keyframes scan { from { opacity: .9; translate: 0 -100%; } to { opacity: 0; translate: 0 100%; } }

/* fallback para navegadores sem :has(): a nota de inspeção fica no fluxo normal */
@supports selector(:has(*)) { .no-has-note { display: none; } }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 0s !important; animation: none !important; }
  .scan { display: none; }
}
```

**O que foi observado no Chrome 159 (teste automatizado via Playwright-core, sem instalar nada):**
- `CSS.supports('selector(:has(*))') === true`, `CSS.supports('color: oklch(0.4 0.1 250)') === true`.
- Com o foco no checkbox, `Space` marcou `checked: true`; o fundo passou de `oklch(0.972 0.008 85)` para o azul-papel (interpolado no frame de transição), `.xray-layer` foi de `opacity: 0` a 1; `::after` do hero passou a retornar `".hero { grid-column: 1 / span 8; }"`; `.scan` rodou com `animation: scan 1.1s`; clicar no `<label>` (também a 390 px) marcou o checkbox.
- **Movimento reduzido:** com `reducedMotion: 'reduce'`, o mesmo toggle funciona, a transição de fundo é `0s`, `.scan` tem `animation: none` e `display: none`, o fundo vira `oklch(0.955 0.025 235)` imediatamente e a anotação aparece — a versão desenhada é "sem varredura e sem transição", com a grade e o texto de inspeção completos.
- **Fallback sem `:has()` (simulado removendo as regras `body:has(...)` e a regra de ocultação):** a página continua completa com o hero e a nota de inspeção visível no fluxo (`.no-has-note` em `display: block`); o checkbox deixa de ter efeito visual (esperado). Em navegador sem `:has()`, as anotações chegam como conteúdo normal e o tema segue o sistema. (Não foi possível desligar `:has()` no Chrome 159; a simulação foi feita por edição do CSS de teste.)
- **JS desligado:** idêntico ao caminho normal (o snippet não tem JS). O botão de tema, que depende de JS para persistir, é ocultado sem JS; o tema segue o `prefers-color-scheme`.

**No conceito completo:** o mesmo padrão vale para cada seção: `data-css` com a regra real + um `<details>` "Inspection notes" sempre presente no DOM (o `::after` é só o visual; leitores de tela e navegadores sem `:has()` leem a nota em `<details>`). A grade é `aria-hidden` e tem `pointer-events: none`; nenhum texto fica sobre a grade com contraste reduzido (os tokens do modo raio-X são os da §4.4). O `::after` não deve carregar informação única — a regra e a explicação também estão no `<details>`.

### 4.9 Estados de interação e acessibilidade

| Elemento | Repouso | Hover | Foco (teclado) | Ativo / Aberto | Visitado |
|---|---|---|---|---|---|
| Link em texto | `--accent`, sublinhado 1px, `text-underline-offset: .18em` | `--hover`, sublinhado 2px | `outline: 3px solid var(--focus); outline-offset: 3px;` (sobre `--bg` 9.71/12.23; no raio-X 9.28/11.57) | `--hover`, `translate: 0 1px` (sem animação em reduced motion) | `--visited` (8.34/11.31) |
| Botão primário "Email me" | fundo `--accent`, texto `--accentInk` (8.05/10.14), borda 2px `--accent`, altura 48px | fundo `--hover`, texto `--accentInk` (13.45/14.91) | anel `--focus` 3px, offset 3px, sobre `--bg` | `translate: 0 1px`; sem `opacity` | mesmo do repouso (é um `mailto:`) |
| Botão secundário "See work" | transparente, borda 2px `--accent`, texto `--accent` (7.87/10.30) | fundo `--accent`, texto `--accentInk` | anel `--focus` offset 3px | `translate: 0 1px` | — |
| Nav / âncora | `--muted` (7.51/9.56) | `--ink` | anel `--focus` offset 3px | sem estado "current" falso (não há scroll spy); `:target` só estiliza a seção | — |
| Switch X-ray | trilho 44×24 px, borda 2px `--controlBorder` (4.30/4.85), rótulo visível "X-ray view", alvo ≥44px | borda `--accent` | `input:focus-visible + .track { outline: 3px solid var(--focus); outline-offset: 3px; }` | marcado: trilho `--accent`, polegar `--bg`, transição de 250ms (0s em reduced motion) | — |
| Botão de tema (só com JS) | texto visível "Theme: light/dark", 44px | fundo `--surface`, texto `--ink` | anel `--focus` | estado atual no texto e em `aria-label` | — |
| Linhas de "Selected work" | linha com borda `--line`; seta `→` | fundo `--surface`, seta desloca 4px (`translate` 0s em reduced motion) | anel `--focus` offset −3px (dentro da linha) | `translate: 0 1px` | `--visited` no título se já visitado (7.70/10.24) |
| `summary` de notas (páginas de projeto) | 44px mínimo, marcador `+` | `--surface` | anel `--focus` | aberto: marcador vira `−`; sem animação em reduced motion | — |

- Skip link: primeiro foco, aparece no canto superior esquerdo com fundo `--accent` e texto `--accentInk`; Enter move o foco para `<main id="main" tabindex="-1">`.
- Alvos de toque ≥44×44 px (links de nav com padding vertical; botões 48px; switch 44px). Nenhum menu escondido; nenhum `cursor` customizado.
- Leitores de tela: `html lang="en"`; um `h1`; seções com `aria-labelledby`; nav com `aria-label="Primary"`; switch é checkbox nativo com rótulo "X-ray view"; o modo raio-X **não** altera a ordem de foco nem esconde conteúdo; `data-css` só é mostrado visualmente e tem equivalente em `<details>`.
- `prefers-reduced-motion: reduce`: transições 0s, varredura removida, setas não deslizam, `scroll-behavior: auto`; a grade do raio-X e as anotações aparecem instantaneamente (continua sendo um recurso útil, não uma animação).
- Zoom de 200% e texto até 200%: layout em `rem`, uma coluna abaixo de 48rem; nada de `overflow: hidden` em texto; `prefers-contrast: more` opcional: aumentar bordas para 2px e remover sombras.

### 4.10 Página de detalhe de projeto

Rota sugerida: `projects/<slug>.html` (estática; uma página por linha de "Selected work"). Reutiliza header/footer, tokens e o interruptor X-ray. Layout: coluna de 8 colunas para o texto + 4 colunas para um cartão de metadados (Contexto, Papel, Período, Status, Links), com breadcrumb.

```text
┌──────────────────────────────────────────────────────────────────────┐
│ [header igual ao da home]                                            │
│ Selected work / Overnight Savings Account                            │
│ H1  Overnight Savings Account                    [Scalable Capital]  │
│ Lede: uma frase com [TODO: problema em uma frase]                    │
│ ┌──────────────────────────────────────┐ ┌─────────────────────────┐ │
│ │ 01 The problem   [TODO: 1–2 parágrafos]│ │ Context  Scalable Capital│ │
│ │ 02 What I did    [TODO: escopo e papel]│ │ Role     [TODO: papel]   │ │
│ │ 03 Outcome       [TODO: resultado]     │ │ Timeline [TODO: período] │ │
│ │ 04 What I'd keep / change [TODO]       │ │ Status   [TODO: status]  │ │
│ │ 05 Stack & constraints [TODO: stack]   │ │ Links    [View product↗] │ │
│ └──────────────────────────────────────┘ └─────────────────────────┘ │
│ [← All work]       [Próximo projeto →]        [Email me]              │
│ [footer]                                                              │
└──────────────────────────────────────────────────────────────────────┘
```

- Mobile 320: uma coluna; metadados viram uma lista de definição compacta abaixo do lede (não escondida em accordion); links externos com alvo de 44px; nada de tabelas largas.
- **Copy do molde (exemplo com Overnight Savings Account; trocar o que está entre `[ ]` por fatos confirmados; nunca inventar):**
  - Breadcrumb: `Selected work / Overnight Savings Account`
  - H1: `Overnight Savings Account`
  - Lede: `[TODO: o problema, em uma frase].`
  - Meta: `Context — Scalable Capital`; `Role — [TODO: meu papel]`; `Timeline — [TODO: período]`; `Status — [TODO: status]`; `Link — View product page ↗ (https://de.scalable.capital/en/newsroom/scalable-overnight)`.
  - `01 The problem` — `[TODO: qual era o problema, para quem, e por que importava].`
  - `02 What I did` — `[TODO: escopo, decisões de arquitetura front-end, colaboração, constraints regulatórios].`
  - `03 Outcome` — `[TODO: resultado; só números confirmados].`
  - `04 What I'd keep or change` — `[TODO: o que ainda importa depois do primeiro release].`
  - `05 Stack and constraints` — `[TODO: tecnologias e restrições].`
  - Nota lateral do raio-X (visível no modo raio-X): `Project pages share the same grid and tokens as the home page; the metadata card spans columns 9–12.`
- Para ISTA e Pocket Guide, usar a mesma estrutura; o que já é público confirmado pode entrar: ISTA = repositório Python, lê dados de consumo e custos do ISTA EcoTrend; Pocket Guide = guia em português por fases, temas e cidades (Stuttgart e região), site publicado. Papel, motivação, status e resultados continuam `[TODO]`.

### 4.11 Páginas legais neste conceito

- Mesmo cabeçalho/rodapé; sem interruptor X-ray (não é conteúdo de portfólio) e com o botão de tema apenas se houver JS; `h1` = título real ("Impressum" / "Privacy policy"), não o nome; `lang="en"` e `lang="de"` nos termos alemães.
- Layout: coluna única de 68ch, `max-inline-size: 44rem`, tipografia Space Grotesk 1rem/1.65, links sublinhados com `--accent`/`--visited`; índice local opcional com âncoras; nada de raio-X.
- Texto integral corrigido na **§8** (vale para os três conceitos), incluindo `Last updated: [TODO: data]`, Cloudflare, MStV/DDG e a menção ao `localStorage` funcional `theme`. `imprint` deve usar `id="service-provider"` (não `#tmg`).

### 4.12 Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Anotações do raio-X divergirem do CSS real ("mentir" na inspeção) | Poucas anotações, derivadas de tokens/medidas únicas; cada `data-css` e `<details>` revisado no mesmo PR que mudar o CSS; teste de review compara os valores. |
| `:has()` não suportado (navegadores antigos) | O modo é aprimoramento: fallback com notas em `<details>` visíveis no fluxo (testado por simulação); tema segue o sistema; nenhum conteúdo depende do modo. |
| Poluição visual/contraste no modo azul | Tokens de raio-X próprios, todos os pares AA verificados; grade com `pointer-events: none` e opacidade baixa; texto nunca sobre linha de grade sem fundo. |
| `::after` com `attr(data-css)` não ser lido de forma consistente por leitores de tela | A mesma informação existe em `<details>` no DOM normal; `::after` é redundância visual; testar com leitor de tela na etapa de protótipo. |
| Interesses virarem lista de hobbies | Integrados como "Outside the viewport" com a quebra de grade deliberada e a anotação "not part of the spec"; copy em primeira pessoa e `[TODO]` para fatos. |
| Conteúdo não confirmado virar fato | Regra dos `[TODO]` visíveis (§2.2) e lista de perguntas (§9); nenhum TODO é link. |
| Peso da folha de estilo duplicando tokens claro/escuro/raio-X | ~1 folha CSS pequena, sem imagens; medir no protótipo (orçamento: ≤ 30 KB de CSS sem compressão, 2 arquivos de fonte woff2 no máximo). |
| Persistência de tema sem JS / com JS | Botão oculto sem JS; `localStorage.theme` só após ação explícita; privacidade atualizada (§8). |
| Contraste de foco sobre botão | Offset obrigatório de 3px; pares `--focus`/`--bg` e `--focus`/`--xrayBg` ≥ 9:1. |

**Esforço estimado:** baixo–médio. É o conceito mais próximo do que já existe (HTML/CSS puro, três páginas + páginas de projeto), sem animação contínua nem SVG complexo; o custo maior é o conteúdo `[TODO]` e a disciplina de manter as anotações verdadeiras. **Funciona melhor para:** recrutadores e devs que valorizam clareza e execução; é o mais seguro para SEO/performance/impressão.

---

## 5. Conceito B — A Travessia

### 5.1 A ideia

O portfólio como uma **rota vertical de altitude** do Brasil à Alemanha: um palco sticky mostra o céu, o terreno e a linha da trilha; o avatar pixel (o do `favicon.svg`) sobe pela página conforme a rolagem nativa e cada parada — carreira, projetos, chegada — é um cartão `<details>` que se abre sobre a paisagem. Os interesses são **desvios** da rota. Tudo com HTML e CSS (scroll-driven animations), sem uma linha de JS para a animação e com um link "Summary" sempre visível para quem não quer fazer o percurso.

**Relação com a referência (análise em §1.1):** mantenho a alma de `rleonardi.com/interactive-resume` — continuidade visual durante a rolagem e um mundo que acompanha o visitante — e descarto o que envelheceu: sem fases de plataforma, sem rolagem horizontal, sem preloader, sem jQuery/`setInterval`, sem 135 imagens de fundo, sem layout fixo de 980 px. A rota é **vertical**, o layout é responsivo de verdade, a informação não depende de JS e o resumo/contato estão a um clique. Nenhuma arte, fase ou layout da referência é copiado.

### 5.2 Público, trajetória e interesses dentro da ideia

- **Recrutador (10 s):** header sticky com a marca e o link "Summary" sempre visível; hero com nome, cargo, empresa, e-mail e "Follow the route"; a seção "Summary" logo após o hero repete o essencial em texto (para quem pulou a rota); paradas de carreira e projetos com `<details>`; contato no fim e no Summary. Em 320 px, o hero textual vem antes da cena e cabe na primeira tela com o e-mail.
- **Cliente:** paradas de projetos com problema/papel/resultado `[TODO]`, link para a página de detalhe e para o site/repo quando existe; CTA de contato neutro ("Email me"); sem promessa de disponibilidade.
- **Dev:** a rota é uma vitrine de scroll-driven CSS: `view-timeline-name: --route` em `.route`, `animation-timeline: --route; animation-range: contain` no avatar, na linha preenchida e em duas camadas de terreno; `<details name="stops">` nativo; fallback estático com `@supports not (animation-timeline: view())`; `prefers-reduced-motion` recebe um **mapa estático desenhado** (sem palco sticky, com marcadores por parada).
- **Trajetória:** as paradas da rota, em ordem narrativa: **Start — Brazil**; **Public code — GitHub since 2014**; **Earlier career — [TODO: empresas, cargos e períodos]** (uma ou mais paradas se houver mais de uma empresa); **as três paradas de projetos da Scalable Capital**; **as duas de projetos independentes**; **Arrival — Germany [TODO: cidade e ano]**; **Now — Senior Software Engineer, Scalable Capital [TODO: desde quando, time]**. As paradas são um `<ol>`: os números são visuais e a ordem pode ser reordenada quando as datas forem confirmadas. **Atenção implementador:** a ordem de 09/10 (chegada × cargo atual) e a posição de 03 dependem de datas que ainda são `[TODO]`; não invente cronologia, mantenha a ordem acima até a resposta do dono e reordene o `<ol>` depois.
- **Interesses (integrados como desvios):** depois da rota, a seção **"Detours"** mostra seis desvios que saem da linha principal — Snowboard, Bikes, Gym, Books, Technology, Travel — cada um com um traço pontilhado que "sai" da trilha e uma nota curta com `[TODO]` de fato. A ideia: a rota principal é o trabalho; os desvios são o que mantém o resto em pé. Não é uma lista de ícones de hobbies: são pontos fora da linha, no mesmo mapa.

### 5.3 Wireframes

**Desktop 1440×900:**

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ GB  Gabriel Bahniuk · Senior Software Engineer       Summary ↗      [◐]      │ header sticky 64px
├──────────────────────────────────────────────────────────────────────────────┤
│  HERO (masthead ~78svh; céu em gradiente, sol CSS, silhueta de terreno)       │
│                                                                              │
│  A route from Brazil to Germany          [cena: sol/sky, morros em camadas]  │
│  Gabriel Bahniuk                                                             │
│  Senior Software Engineer at Scalable Capital                                │
│  I build clear, simple interfaces for high-traffic, regulated products.     │
│  hello@gabrielbahniuk.dev · [ Email me ]                                     │
│  Follow the route ↓   ·   In a hurry? Jump to the summary ↓                  │
├──────────────────────────────────────────────────────────────────────────────┤
│  #summary  ── Summary                                                        │
│  "I'm a Senior Software Engineer at Scalable Capital…"    Now  Senior SWE…   │
│  [TODO: empresas anteriores, formação, idiomas, cidades]  Focus clarity…      │
│  [ Email me ]  ·  Download CV [TODO: link]               Since 2014 GitHub   │
├──────────────────────────────────────────────────────────────────────────────┤
│  #route  .route { view-timeline-name: --route; }                             │
│  ┌─────────────────────────── PALCO STICKY (100svh) ──────────────────────┐  │
│  │  céu ░░░░░░░░░░░░░░░░░░░░  (gradiente sky → bg)                        │  │
│  │  (avatar)  ← sobe de ~12svh a ~78svh conforme a rolagem                 │  │
│  │    │ linha da trilha (preenche de cima para baixo)                      │  │
│  │  ~~~ montanhas ao fundo (paralaxe ±3%) ~~~                              │  │
│  │  ▁▂▃▄▅▆▇ terreno de argila (paralaxe ∓4%) ▇▆▅▄▃▂▁                      │  │
│  └─────────────────────────────────────────────────────────────────────────┘  │
│                    ┌── cartão de parada (coluna à direita) ───────────────┐   │
│                    │ ▸ 01  Start — Brazil                                 │   │
│                    │    [TODO: cidade e ano]                              │   │
│                    ├──────────────────────────────────────────────────────┤   │
│                    │ ▸ 02  Public code — GitHub since 2014               │   │
│                    │    (fechado; abre como <details name="stops">)       │   │
│                    ├──────────────────────────────────────────────────────┤   │
│                    │ ▾ 03  Earlier career — [TODO: empresas…]  (aberto)  │   │
│                    │    [TODO: cargos, períodos, uma linha cada]          │   │
│                    ├──────────────────────────────────────────────────────┤   │
│                    │ … 04–06 projetos Scalable · 07–08 independentes …    │   │
│                    │ … 09 Arrival — Germany · 10 Now — Scalable Capital   │   │
│                    └──────────────────────────────────────────────────────┘   │
├──────────────────────────────────────────────────────────────────────────────┤
│  #detours  ── Detours                                                       │
│  "The route isn't only work."                                                │
│   ╌╌╮ Snowboard  [TODO…]      ╌╌╮ Bikes [TODO…]       ╌╌╮ Gym [TODO…]        │
│   ╌╌╮ Books      [TODO…]      ╌╌╮ Technology [TODO…]  ╌╌╮ Travel [TODO…]     │
├──────────────────────────────────────────────────────────────────────────────┤
│  #contact  ── Get in touch                                                   │
│  "For roles, projects, or a question, email is the best way to reach me."   │
│  [ Email me ] hello@gabrielbahniuk.dev · LinkedIn ↗ · GitHub ↗ · CV [TODO]  │
├──────────────────────────────────────────────────────────────────────────────┤
│  © 2026 Gabriel Bahniuk · Impressum · Privacy · Back to top                  │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Mobile 320×568 (palco sticky desligado; rota vira mapa estático com marcadores):**

```text
┌────────────────────────────────┐
│ GB  Gabriel Bahniuk   Summary  │ header sticky ~56px (theme no summary/footer)
├────────────────────────────────┤  ← abaixo de 56rem o header mostra "GB", "Summary" e [◐]
│ A route from Brazil to Germany │
│ Gabriel Bahniuk                │ h1 clamp(2.125rem, 11vw, 2.75rem)
│ Senior Software Engineer at    │
│ Scalable Capital               │
│ I build clear, simple…         │ linha curta (sem o lead longo no mobile? ver §5.6)
│ hello@gabrielbahniuk.dev       │ visível na 1ª tela
│ [ Email me ]    Follow route ↓ │ botões 48px
│ ── cena: horizonte 96px ──     │
├────────────────────────────────┤ ← corte em 568px depois do botão/e-mail
│ Summary (texto + fatos)        │
├────────────────────────────────┤
│ The route                      │
│ ╭ faixa-mapa estática 120px ╮  │ terreno + trilha + marcadores 01…10
│ ╰───────────────────────────╯  │
│ 01 · Start — Brazil      [+]   │ cada parada é um <details>; 56px mínimo
│ 02 · Public code…        [+]   │ (abre nativo, um por vez com name="stops")
│ 03 · Earlier career…     [+]   │
│ … 04–10 …                      │
├────────────────────────────────┤
│ Detours (1 coluna, 6 notas)    │
├────────────────────────────────┤
│ Get in touch + links           │
│ footer legal                   │
└────────────────────────────────┘
```

### 5.4 Paleta em `oklch` e contraste calculado

Dia = papel-creme, tinta verde-escura, verde pinheiro, sol, argila e céu; noite = azul-noite, tinta clara, verde-luz, sol e céu escuro. O tema segue o sistema; o botão de tema (JS) persiste em `localStorage.theme` e fica oculto sem JS. **Todos os pares foram calculados com o mesmo script (`final-contrast.mjs`, 0 falhas).**

| Token | Claro (oklch / hex) | Escuro (oklch / hex) | Uso |
|---|---|---|---|
| `--bg` | `oklch(0.965 0.018 105)` `#f5f4e7` | `oklch(0.20 0.03 255)` `#0c1723` | fundo / horizonte inferior |
| `--surface` | `oklch(0.985 0.008 100)` `#fbfaf4` | `oklch(0.25 0.03 250)` `#162330` | cartões de parada, header, hover |
| `--ink` | `oklch(0.24 0.025 165)` `#14231c` | `oklch(0.94 0.012 95)` `#edebe2` | texto principal |
| `--muted` | `oklch(0.43 0.03 165)` `#41554c` | `oklch(0.78 0.02 95)` `#bbb7a9` | texto secundário, metadados |
| `--accent` | `oklch(0.42 0.10 155)` `#095c34` | `oklch(0.82 0.12 150)` `#89da9b` | links, botão primário, marcadores |
| `--visited` | `oklch(0.43 0.09 105)` `#575203` | `oklch(0.84 0.10 105)` `#d4cf80` | links visitados |
| `--hover` | `oklch(0.30 0.06 155)` `#0f3620` | `oklch(0.93 0.08 150)` `#c2f8cc` | hover de link/botão |
| `--accentInk` | `oklch(0.985 0.008 100)` `#fbfaf4` | `oklch(0.20 0.03 165)` `#071a13` | texto sobre `--accent`/`--hover` |
| `--line` | `oklch(0.55 0.05 155)` `#5a7b65` | `oklch(0.66 0.05 200)` `#6e9c9e` | trilha e divisórias (≥3:1) |
| `--controlBorder` | `oklch(0.56 0.05 155)` `#5d7e68` | `oklch(0.66 0.05 200)` `#6e9c9e` | borda de controles e cartões |
| `--sun` | `oklch(0.82 0.15 88)` `#ecbd3a` | `oklch(0.86 0.14 88)` `#f7cb58` | sol, avatar (com contorno `--ink`) |
| `--clay` | `oklch(0.56 0.14 42)` `#b65329` | `oklch(0.70 0.12 45)` `#dc855d` | camada de terreno da frente (decorativa) |
| `--sky` | `oklch(0.90 0.04 230)` `#c4e4f4` | `oklch(0.28 0.05 255)` `#172a41` | topo do céu / faixa do hero (decorativa) |
| `--focus` | `oklch(0.42 0.16 265)` `#2043a3` | `oklch(0.86 0.13 90)` `#f2cd64` | anel de foco (offset 3px) |

| Par | Claro | Escuro | Mínimo |
|---|---:|---:|---|
| `--ink` / `--bg` | 14.77 | 15.19 | 4,5 ✓ |
| `--ink` / `--surface` | 15.64 | 13.41 | 4,5 ✓ |
| `--muted` / `--bg` | 7.22 | 9.06 | 4,5 ✓ |
| `--muted` / `--surface` | 7.65 | 7.99 | 4,5 ✓ |
| `--accent` / `--bg` | 7.30 | 10.84 | 4,5 ✓ |
| `--accent` / `--surface` | 7.72 | 9.57 | 4,5 ✓ |
| `--visited` / `--bg` | 7.27 | 11.20 | 4,5 ✓ |
| `--visited` / `--surface` | 7.70 | 9.89 | 4,5 ✓ |
| `--hover` / `--bg` | 12.05 | 15.14 | 4,5 ✓ |
| `--hover` / `--surface` | 12.75 | 13.36 | 4,5 ✓ |
| `--accentInk` / `--accent` (botão) | 7.72 | 10.76 | 4,5 ✓ |
| `--accentInk` / `--hover` (botão hover) | 12.75 | 15.02 | 4,5 ✓ |
| `--focus` / `--bg` | 7.95 | 11.81 | 3,0 ✓ |
| `--focus` / `--surface` | 8.42 | 10.42 | 3,0 ✓ |
| `--controlBorder` / `--bg` | 4.11 | 5.95 | 3,0 ✓ |
| `--line` / `--bg` | 4.29 | 5.95 | 3,0 ✓ |
| `--ink` / `--sky` (texto sobre a faixa de céu) | 12.21 | 12.25 | 4,5 ✓ |
| `--muted` / `--sky` | 5.97 | 7.30 | 4,5 ✓ |
| `--focus` / `--sky` | 6.57 | 9.52 | 3,0 ✓ |

- O avatar tem fundo `--sun` com texto/ícone em `--ink` e contorno de 3px em `--ink` (contraste `--ink`/`--sun` alto; verificar no protótipo com o SVG). O terreno e o céu são camadas decorativas (`aria-hidden`), nunca carregam texto.
- Fallback hex antes de `oklch` exatamente como na §4.4 (mesma estrutura de declaração dupla); o contraste dos hex é equivalente.
- Se o texto passar sobre a faixa `--sky` (ex.: cena do hero), usar `--ink`/`--muted` e nunca `--clay` como fundo de texto.

### 5.5 Tipografia (licenças abertas)

| Papel | Fonte | Licença | Links | Pesos / uso |
|---|---|---|---|---|
| Display, títulos de parada, números, hero | **Fraunces** | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Fraunces) · [GitHub](https://github.com/undercasetype/Fraunces) · [OFL.txt](https://raw.githubusercontent.com/undercasetype/Fraunces/master/OFL.txt) | variável (eixos `opsz` 9–144, `wght` 100–900; `SOFT`/`WONK` opcionais); usar 400–600 e itálico para "Detours" e números de parada |
| Texto e UI | **Atkinson Hyperlegible** | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Atkinson+Hyperlegible) · [GitHub](https://github.com/googlefonts/atkinson-hyperlegible) · [OFL.txt](https://raw.githubusercontent.com/googlefonts/atkinson-hyperlegible/main/OFL.txt) | 400 e 700 (itálico se necessário); corpo, botões, nav, summaries |

Links verificados **HTTP 200** em 24/12/2026; o repositório da Atkinson tem `license: ofl-1.1` e branch `main`; Fraunces idem. Auto-hospedar `.woff2` com subset latin, `font-display: swap`; preload só de Fraunces (arquivo variável) se o teste de performance pedir.

- Fallbacks: `"Fraunces", "Iowan Old Style", "Palatino Linotype", Georgia, serif;` e `"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif;`.
- Escala em `rem`: h1 hero `clamp(2.5rem, 8vw, 6rem)` line-height .95, `text-wrap: balance`; títulos de parada (h3) `clamp(1.375rem, 2.2vw, 1.875rem)` em Fraunces 600; h2 de seção `clamp(1.75rem, 3.5vw, 2.5rem)`; corpo Atkinson `1rem`/1.6; lead `clamp(1.0625rem, 1.8vw, 1.25rem)`; metadados/rótulos Atkinson 700 `0.8125rem` caixa alta tracking .06em (sem fonte mono; B não usa mono). Acessibilidade da Atkinson é o motivo da escolha para texto longo.
- Números das paradas em Fraunces itálico (grandes, decorativos) e a ordem real fica no `<ol>` — leitores de tela anunciam a posição da lista.

### 5.6 Layout, ordem de conteúdo e comportamento responsivo

- **Palco (`.stage`):** `position: sticky; top: 0; block-size: 100svh; overflow: clip;` com `background: linear-gradient(to bottom, var(--sky), var(--bg) 70%)`; duas camadas de terreno `clip-path: polygon(...)` (frente `--clay` com opacidade .85, fundo `--accent` com opacidade .32) e a trilha em `left: clamp(2rem, 10vw, 9rem)` (3px) com preenchimento que escala de `scale: 1 0` a `1 1`; o avatar de 2.5rem viaja `translate: 0 12svh → 0 78svh`. O palco é `aria-hidden="true"` e `pointer-events: none`.
- **Cartões de parada:** coluna à direita com `padding: 3rem 1rem 3rem clamp(5rem, 18vw, 20rem); max-inline-size: 70rem; margin-inline-start: auto; display: grid; gap: 1.5rem`. Cada parada é `li > details.stop` com `summary` de altura mínima 56px; no desktop, para dar ritmo à rolagem, cada parada ocupa `min-block-size: 60svh` (o conteúdo aberto cresce além disso). O `.route` tem `view-timeline-name: --route; view-timeline-axis: block;` e os `.stop` ficam em `position: relative; z-index: 2` acima do palco.
- **Altura da rota:** com 10 paradas × ~60svh, a rota tem ~600svh; a animação é `animation-range: contain`, então o avatar percorre do topo da rota ao fim dela, independente do número de paradas. Testado com 3 paradas (360svh): avatar de 96 px a 624 px em viewport de 800 px, `scale` da trilha de `1 0` a `1 1`, terreno de `3%` a `-3%` (fundo) e `-4%` a `4%` (frente).
- **Abaixo de 56rem (mobile e tablet):** o palco sticky é **desligado** (`position: static; block-size: auto; min-height: 12rem`): vira uma faixa-mapa estática no topo da seção `#route`, com a trilha completa e marcadores; o avatar some; cada parada ganha um marcador estático inline antes do título; `.stops` vira uma coluna com padding normal; `.stop` sem altura mínima. Nada de sticky em 320/390 px — evita jank e segue a lição de recomposição do Monument Valley.
- **Hero:** desktop com texto à esquerda (7 colunas) e cena à direita; mobile com texto primeiro e faixa de horizonte de 96 px depois. Em 320×568: header 56 px + eyebrow 16 + h1 1–2 linhas (~76 px) + cargo 2 linhas (~44 px) + lead curto 3 linhas (~72 px) + e-mail 20 px + botão 48 px + link 44 px ≈ 420 px → e-mail e botão dentro da primeira tela. O lead no mobile pode ser o mesmo (4–5 linhas, ~100 px) e ainda cabe antes de 568 px; validar no protótipo.
- **Ordem no DOM:** skip link → header → `main`: hero → `#summary` → `#route` (palco decorativo + `<ol class="stops">`) → `#detours` → `#contact` → footer. O palco aparece antes das paradas no DOM mas é decorativo; a leitura vai direto para a lista ordenada.
- **Header:** sticky, fundo `--surface` (sólido), borda inferior `--line`; à esquerda "Gabriel Bahniuk" (desktop) ou "GB" (mobile), à direita o link **"Summary"** (sempre visível, 44px) e o botão de tema 44px (só com JS; sem JS, só "Summary"). O link "Summary" aponta para `#summary`; na página de projeto aponta para `index.html#summary`. Não há menu escondido: o header mantém só "Summary" e tema; as demais seções são alcançáveis rolando ou pelo mini-índice dentro do Summary (`The route · Detours · Contact`).
- **Navegação secundária:** no fim do Summary, uma linha de âncoras de texto `The route · Detours · Contact` (em fluxo, sem sticky) para quem quer pular; o header mantém só "Summary". Na página de projeto, o header mantém "Summary" + "All stops" (ver §5.10).
- **JS permitido:** apenas persistir `theme` (e mostrar o botão de tema). A rota, o acordeão e as âncoras funcionam sem JS. `scroll-behavior: smooth` só em `no-preference` (e o link "Summary" é âncora nativa).
- **Imagens:** nenhuma imagem de conteúdo; o avatar é `favicon.svg` inline (ou `<svg><use>`), as camadas são CSS (`clip-path`, gradientes). Fontes auto-hospedadas.

### 5.7 Textos propostos (inglês; `[TODO: ...]` visível)

**Metadados:** `<title>Gabriel Bahniuk — Senior Software Engineer</title>`; `meta description`: "Gabriel Bahniuk is a Senior Software Engineer at Scalable Capital. A route from Brazil to Germany through career, projects and detours — with a summary first if you're in a hurry."; `og:image` próprio `[TODO: gerar 1200×630 com a cena da rota]`; `theme-color` claro `#f5f4e7` / escuro `#0c1723`.

**Header:** marca "Gabriel Bahniuk" (mobile "GB"); link `Summary`.

**Hero:**
- Eyebrow: `A route from Brazil to Germany`
- H1: `Gabriel Bahniuk`
- Cargo: `Senior Software Engineer at Scalable Capital`
- Lead: `I build clear, simple interfaces for high-traffic, regulated products — and I care about user experience, front-end architecture and what still matters after the first release.`
- E-mail: `hello@gabrielbahniuk.dev` · botão `Email me` → `mailto:hello@gabrielbahniuk.dev`
- Link: `Follow the route ↓` → `#route`
- Nota: `In a hurry? Jump to the summary ↓` → `#summary`

**Summary (`#summary`):**
- H2: `Summary`
- P1: `I'm a Senior Software Engineer at Scalable Capital. My focus is clarity, simplicity and compliance across high-traffic, highly regulated journeys.`
- P2: `Before Scalable Capital: [TODO: empresas anteriores, cargos e períodos]. Education: [TODO: formação]. Languages: [TODO: idiomas e níveis]. I moved from Brazil to Germany — [TODO: cidade de origem, cidade atual e ano].`
- Rail: `Now — Senior Software Engineer, Scalable Capital`; `Focus — clarity, simplicity, compliance`; `Public code — GitHub since 2014`; `Based — Germany [TODO: cidade atual]`; `CV — [TODO: link do CV em PDF]`.
- Ações: `Email me`; `Download CV [TODO: link do CV em PDF]`.
- Mini-índice: `The route · Detours · Contact` (âncoras `#route`, `#detours`, `#contact`).

**The route (`#route`):**
- H2: `The route`
- Intro: `Ten stops from Brazil to the current role. Scroll to move the line, or open any stop to read it.`
- Paradas (`<ol>` de `<details name="stops">`; todas fechadas por padrão para o palco não ser empurrado — os títulos das paradas já informam o suficiente para rolar):
  1. `Start — Brazil` — `[TODO: cidade e ano]. [TODO: o que eu fazia antes de vir para a Alemanha e qual foi minha primeira formação].`
  2. `Public code — GitHub since 2014` — `I've had a GitHub account since 2014. [TODO: o que eu estava estudando ou construindo na época].` Link: `GitHub ↗` → `https://github.com/gabrielbahniuk`
  3. `Earlier career — [TODO: empresas anteriores]` — `[TODO: uma linha por empresa: nome, cargo, período e o que fazia].` (Se houver mais de uma empresa, dividir em paradas 03a, 03b… na mesma lista; a ordem cronológica depende das datas.)
  4. `Overnight Savings Account — Scalable Capital` — `A savings product page for a regulated banking offer. [TODO: problema, meu papel, resultado e ano].` Links: `Read the case →` (página de detalhe) e `View product page ↗` → `https://de.scalable.capital/en/newsroom/scalable-overnight`
  5. `Kids’ accounts — Scalable Capital` — `A savings product for children. [TODO: problema, meu papel, resultado e ano; confirmar nome oficial e URL].` Links: `Read the case →` e `View product page ↗` → `https://de.scalable.capital/en/kidsaccounts`
  6. `Transactions Export — Scalable Capital` — `An export feature for transactions. [TODO: problema, meu papel, resultado e ano].` Link: `Read the case →` (sem link externo até `[TODO: confirmar URL pública]`; se o dono remover o projeto, apagar esta parada).
  7. `ISTA EcoTrend Reporter — Independent` — `A Python tool that reads ISTA EcoTrend consumption and cost data. [TODO: o que motivou, meu papel, status, resultado e ano].` Links: `Read the case →` e `View repository ↗` → `https://github.com/gabrielbahniuk/ista-ecotrend-reporter`
  8. `Pocket Guide for Brazilians in Germany — Independent` — `A practical guide in Portuguese for Brazilians moving to Germany, organized by phase, topic and city (Stuttgart and the region). [TODO: ano, meu papel e o que eu melhoraria].` Links: `Read the case →`, `Open the guide ↗` → `https://gabrielbahniuk.github.io/guia-brasileiros-alemanha/`, `Repository ↗` → `https://github.com/gabrielbahniuk/guia-brasileiros-alemanha`
  9. `Arrival — Germany` — `[TODO: cidade atual e ano da mudança]. [TODO: o que mudou na prática].`
  10. `Now — Senior Software Engineer, Scalable Capital` — `Focus: clarity, simplicity and compliance across high-traffic, highly regulated journeys. [TODO: desde quando, time e produtos].` Link: `Email me` → `mailto:hello@gabrielbahniuk.dev`

**Detours (`#detours`):**
- H2: `Detours`
- Intro: `The route isn't only work. These are the trails off the main line:`
- Notas (seis `<details>` ou cartões simples com um traço pontilhado decorativo; recomendo cartões simples para não competir com o acordeão das paradas):
  - `Snowboard` — `[TODO: pico ou estação, tipo de terreno e frequência].`
  - `Bikes` — `[TODO: rota favorita, tipo de pedal e frequência].`
  - `Gym` — `[TODO: rotina e frequência].`
  - `Books` — `Currently reading: [TODO: título e autor]. Last one I'd recommend: [TODO: título e autor].`
  - `Technology` — `Recent experiment: [TODO: tema ou experimento recente].`
  - `Travel` — `Next stop: [TODO: destino]. Favourite so far: [TODO: lugar].`

**Contact (`#contact`):**
- H2: `Get in touch`
- Texto: `For roles, projects, or a question, email is the best way to reach me.`
- Botão: `Email me` → `mailto:hello@gabrielbahniuk.dev` · texto `hello@gabrielbahniuk.dev`
- Links: `LinkedIn ↗` → `https://www.linkedin.com/in/gabriel-dias-bahniuk/`; `GitHub ↗` → `https://github.com/gabrielbahniuk`; `CV — [TODO: link do CV em PDF]`.
- Sem formulário e sem promessa de disponibilidade.

**Footer:** `© 2026 Gabriel Bahniuk · Impressum · Privacy · Back to top`. (Opcional: `Built with HTML and CSS. No analytics, no cookies.` — válido se o único armazenamento for `localStorage.theme`; ver §8.)

### 5.8 Momento "uau": a rota que se desenha com a rolagem

**Técnica:** `view-timeline-name: --route` no container `.route`; `.traveller`, `.trail-fill`, `.terrain` e `.terrain--back` usam `animation-timeline: --route; animation-range: contain` (o trecho da rolagem em que o container cruza a viewport). O palco é `position: sticky` dentro da rota; o avatar sobe, a linha preenche e as camadas de terreno fazem paralaxe. Sem listeners de scroll, sem JS. A linha e o avatar são puramente visuais — o conteúdo são os `<details>`.

**Snippet testado (Chrome 159, `/tmp/opencode/concepts/test/b-route.html`, fora do repo; no teste o avatar é "GB" e há 3 paradas):**

```html
<main>
  <section class="route" aria-label="Route">
    <div class="stage" aria-hidden="true">
      <div class="terrain terrain--back"></div>
      <div class="terrain"></div>
      <div class="trail"><div class="trail-fill"></div></div>
      <div class="traveller">GB<!-- no protótipo: avatar favicon.svg inline --></div>
    </div>
    <div class="stops">
      <article class="stop" tabindex="0"><h2><span class="static-marker"></span>01 · Start — Brazil</h2><p>Where the route begins. [TODO: city].</p></article>
      <article class="stop" tabindex="0"><h2><span class="static-marker"></span>02 · GitHub since 2014</h2><p>First public commits.</p></article>
      <article class="stop" tabindex="0"><h2><span class="static-marker"></span>03 · Scalable Capital</h2><p>Senior Software Engineer, current.</p></article>
    </div>
  </section>
</main>
```

```css
.route { position: relative; min-height: 360vh; view-timeline-name: --route; view-timeline-axis: block; }
.stage {
  position: sticky; top: 0; block-size: 100svh; overflow: clip;
  background: linear-gradient(to bottom, var(--sky), var(--bg) 70%);
}
.terrain {
  position: absolute; inset: auto 0 0 0; block-size: 30%; background: var(--clay);
  clip-path: polygon(0 70%, 18% 35%, 36% 58%, 58% 18%, 78% 50%, 100% 22%, 100% 100%, 0 100%);
  opacity: .85; animation: terrain linear both; animation-timeline: --route; animation-range: contain;
}
.terrain--back {
  block-size: 45%; background: var(--accent); opacity: .32;
  clip-path: polygon(0 60%, 22% 26%, 44% 48%, 66% 12%, 86% 42%, 100% 30%, 100% 100%, 0 100%);
  animation-name: terrain-back;
}
.trail { position: absolute; left: clamp(2rem, 10vw, 9rem); top: 0; bottom: 0; inline-size: 3px;
  background: color-mix(in oklch, var(--line) 35%, transparent); }
.trail-fill { position: absolute; inset: 0; background: var(--line); transform-origin: 50% 0;
  animation: draw linear both; animation-timeline: --route; animation-range: contain; }
.traveller {
  position: absolute; left: clamp(2rem, 10vw, 9rem); top: 0; inline-size: 2.5rem; block-size: 2.5rem;
  margin-inline-start: -1.2rem; border-radius: 50%; background: var(--sun); border: 3px solid var(--ink);
  display: grid; place-items: center; font-size: .75rem; font-weight: 800; color: var(--ink);
  animation: travel linear both; animation-timeline: --route; animation-range: contain;
}
.stops { position: relative; z-index: 2; display: grid; gap: 1.5rem;
  padding: 3rem 1rem 3rem clamp(5rem, 18vw, 20rem); max-inline-size: 70rem; margin-inline-start: auto; }
.stop { background: var(--surface); border: 1px solid var(--line); border-radius: 1rem;
  padding: 1.25rem; min-block-size: 60svh; }
.stop:focus-visible { outline: 3px solid var(--focus); outline-offset: 4px; }

@keyframes draw { from { scale: 1 0; } to { scale: 1 1; } }
@keyframes travel { from { translate: 0 12svh; } to { translate: 0 78svh; } }
@keyframes terrain { from { translate: -4% 0; } to { translate: 4% 0; } }
@keyframes terrain-back { from { translate: 3% 0; } to { translate: -3% 0; } }

.static-marker { display: none; }
@supports not (animation-timeline: view()) {
  .traveller { display: none; }
  .static-marker { display: inline-block; inline-size: 1rem; block-size: 1rem; border-radius: 50%;
    background: var(--accent); margin-inline-end: .5rem; }
  .route { min-height: auto; }
  .stage { position: static; block-size: auto; min-height: 14rem; }
  .stops { padding-top: 1rem; }
}
@media (prefers-reduced-motion: reduce) {
  .traveller { display: none; }
  .terrain, .terrain--back, .trail-fill { animation: none; }
  .trail-fill { transform: scaleY(1); }
  .static-marker { display: inline-block; inline-size: 1rem; block-size: 1rem; border-radius: 50%;
    background: var(--accent); margin-inline-end: .5rem; }
  .route { min-height: auto; }
  .stage { position: static; block-size: auto; min-height: 12rem; }
  .stops { padding-top: 1rem; }
  .stop { min-block-size: auto; }
}
```

**O que foi observado no Chrome 159 (teste automatizado):**
- `CSS.supports('animation-timeline: view()') === true`; `scroll()` e `linear()` também.
- Em viewport 1280×800 com a rota de 3 paradas (360vh), em cinco posições de rolagem (0, 25, 50, 75 e 100% da faixa `contain`): o avatar ficou em `y = 96, 228, 360, 492, 624 px` (subida linear), `.trail-fill` teve `scale` `1 0 → 1 0.25 → 1 0.5 → 1 0.75 → 1 1`, o terreno de fundo (`.terrain--back`) foi de `translate: 3%` a `-3%` e o da frente (`.terrain`) de `-4%` a `4%`, e `.stage` permaneceu `position: sticky` em todas.
- **Movimento reduzido (`reducedMotion: 'reduce'`):** em todas as posições, `.traveller` ficou `display: none`, `.static-marker` visível (`inline-block`), `.stage` estático, `.stop` com altura automática; a linha aparece completa (mapa estático com marcadores por parada), sem qualquer animação. É a versão desenhada, não "a mesma cena congelada".
- **Fallback sem scroll-driven (simulado com override de CSS, já que o Chrome 159 suporta):** `.stage` estático, `route` com altura do conteúdo, marcadores inline visíveis, as 3 paradas presentes e legíveis (alturas 480 px no teste), sem avatar; a página continua completa. O bloco `@supports not (animation-timeline: view())` é a regra que produz esse estado.
- **Sem JS:** idêntico (o snippet não tem JS).

**Integração no conceito completo:** o snippet vira `<ol class="stops">` com `<li><details class="stop" name="stops"><summary>…</summary>…</details></li>`. O `<details>` recebe o fundo `--surface`, borda, raio e `min-block-size: 60svh` no desktop; o `summary` tem 56 px mínimos, marcador próprio (`+`/`−`), e o conteúdo aberto cresce. Abaixo de 56rem e em `prefers-reduced-motion`, além das regras acima, vale `@media (max-width: 56rem) { … }` com o mesmo estado estático do fallback (palco não sticky, avatar oculto, `.stop { min-block-size: auto; }`). O avatar final é o `favicon.svg` inline (confirmar uso com o dono; se não, monograma "GB" em `--sun`).

### 5.9 Estados de interação e acessibilidade

| Elemento | Repouso | Hover | Foco (teclado) | Ativo / Aberto | Visitado |
|---|---|---|---|---|---|
| Link em texto | `--accent`, sublinhado 1px | `--hover`, sublinhado 2px | anel `--focus` 3px, offset 3px (sobre `--bg` 7.95/11.81; sobre `--sky` 6.57/9.52) | `translate: 0 1px` (0s em reduced motion) | `--visited` (7.27/11.20) |
| Botão primário "Email me" | fundo `--accent`, texto `--accentInk` (7.72/10.76), borda 2px `--accent`, altura 48px | fundo `--hover`, texto `--accentInk` (12.75/15.02) | anel `--focus` offset 3px | `translate: 0 1px` | igual ao repouso |
| Botão secundário "Follow the route" | transparente, borda 2px `--accent`, texto `--accent` (7.30/10.84) | fundo `--accent`, texto `--accentInk` | anel `--focus` offset 3px | `translate: 0 1px` | — |
| Header / link "Summary" | header `--surface`; link `--ink` (15.64/13.41), 44px | `--accent` + sublinhado | anel `--focus` dentro do header (offset −3px para não cortar) | — | — |
| Parada (`summary` de `<details>`) | cartão `--surface`, borda 1px `--line`; título em Fraunces `--ink`; marcador `+` em `--accent`; alvo 56px | fundo `--bg` (mantém o contraste), título `--accent` (7.30/10.84 sobre `--bg`) | anel `--focus` 3px, offset 4px | aberto: marcador vira `−`, corpo visível; exclusividade por `name="stops"`; sem animação de altura (abre nativo) | — |
| Links dentro do cartão | `--accent` (7.72/9.57 sobre surface) | `--hover` | anel `--focus` | `translate: 0 1px` | `--visited` (7.70/9.89) |
| Cartão de desvio | `--surface` ou transparente sobre `--bg`, borda `--line` | fundo `--surface` | se clicável, anel `--focus` | — | — |
| Botão de tema (JS) | "Theme: light/dark" visível, 44px | fundo `--surface` | anel `--focus` | estado no texto e `aria-label` | — |

- `<details>` é nativo: foco no `summary`, `Enter`/`Espaço` abrem/fecham. O marcador visual (`summary::marker` ou `::before`) nunca é a única indicação de estado — o conteúdo aberto aparece no DOM e `details[open]` pode ser lido por leitores de tela.
- O palco e as camadas decorativas são `aria-hidden="true"`; o avatar não é foco nem informa conteúdo essencial. Cada parada tem título próprio; a lista é um `<ol>` (leitor anuncia "lista ordenada, 10 itens").
- Navegação: header sticky com "Summary" sempre visível (inclusive 320 px, alvo 44px). Sem menu hambúrguer, sem sequestro de rolagem; a rolagem é nativa do navegador.
- Alvos de toque ≥44px (links do header/footer com padding; botões 48px; summaries 56px).
- `prefers-reduced-motion: reduce`: estado estático idêntico ao fallback (mapa estático, marcadores inline, sem sticky, sem avatar, sem animações); nenhum conteúdo ou link depende da animação.
- Contraste: tokens da §5.4; textos sobre `--sky` só com `--ink`/`--muted` (≥5.97:1); nunca texto sobre `--clay`.
- Tema escuro: `color-scheme: dark`, camadas de terreno e céu trocam para os tokens `--sky`/`--clay` escuros; contraste dos cartões verificado (13.41–15.19:1).
- Página de detalhe: mesma tabela de estados; "Summary" no header aponta para `index.html#summary`; link "← All stops" para `index.html#route`.

### 5.10 Página de detalhe de projeto

Reutiliza header sticky ("GB"/"Gabriel Bahniuk", "Summary", "All stops", tema), tokens e a faixa-mapa estática no topo (mapa com o marcador da parada atual em `--accent`).

```text
┌──────────────────────────────────────────────────────────────────────┐
│ GB  Gabriel Bahniuk        Summary   All stops                [◐]     │
│ ╭ faixa-mapa estática: trilha + marcador na parada atual ╮           │
│ H1  Overnight Savings Account        [Scalable Capital · TODO: ano]  │
│ Lede: [TODO: o problema em uma frase]                                │
│ ┌─────────────────────────────┐ ┌──────────────────────────────────┐ │
│ │ 01 The problem  [TODO]      │ │ Context   Scalable Capital       │ │
│ │ 02 What I did   [TODO]      │ │ Role      [TODO: meu papel]      │ │
│ │ 03 Outcome      [TODO]      │ │ Timeline  [TODO: período]        │ │
│ │ 04 What I'd keep / change   │ │ Status    [TODO: status]         │ │
│ │ 05 Stack & constraints      │ │ Links     View product page ↗    │ │
│ └─────────────────────────────┘ └──────────────────────────────────┘ │
│ [← All stops]   [Next stop →]                    [Email me]          │
│ footer legal                                                         │
└──────────────────────────────────────────────────────────────────────┘
```

- Mobile 320: coluna única; a faixa-mapa vira um traço horizontal de 8 px com um marcador; metadados em lista de definição; sem sticky stage (a página de detalhe não precisa de animação de rota — é leitura).
- **Copy do molde (igual ao de A, com o vocabulário de B; exemplo Overnight Savings Account):**
  - Breadcrumb: `The route / Overnight Savings Account`; retorno: `← All stops` (`index.html#route`); "Summary" do header → `index.html#summary`.
  - Sobretítulo: `04 · Scalable Capital · [TODO: ano]` (o número corresponde à posição da parada na lista; atualizar se reordenar).
  - H1: `Overnight Savings Account`
  - Lede: `[TODO: o problema, em uma frase].`
  - Meta (cartão): `Context — Scalable Capital`; `Role — [TODO: meu papel]`; `Timeline — [TODO: período]`; `Status — [TODO: status]`; `Link — View product page ↗ (https://de.scalable.capital/en/newsroom/scalable-overnight)`.
  - `01 The problem` — `[TODO: qual era o problema, para quem e por que importava].`
  - `02 What I did` — `[TODO: escopo, decisões de front-end/arquitetura, colaboração e restrições regulatórias].`
  - `03 Outcome` — `[TODO: resultado; só números confirmados].`
  - `04 What I'd keep or change` — `[TODO: o que ainda importa depois do primeiro release].`
  - `05 Stack and constraints` — `[TODO: tecnologias e restrições].`
  - Ações finais: `[← All stops]` · `[Next stop →]` · `[Email me]`.
- Para ISTA e Pocket Guide, a mesma estrutura, com o que já é público confirmado (ISTA = repositório Python que lê consumo e custos do ISTA EcoTrend; Pocket Guide = guia em português por fases, temas e cidades — Stuttgart e região — com site publicado) e `[TODO]` no papel, motivação, status e resultado.
- Para projetos sem URL pública (Transactions Export enquanto `[TODO]`), o cartão de metadados mostra `Links — [TODO: confirmar URL pública]` sem link falso.

### 5.11 Páginas legais neste conceito

- Mesmo papel-creme/azul-noite, Fraunces para o título da página (`h1` = "Imprint"/"Privacy policy") e Atkinson no corpo; header simplificado com "← Back to home" e tema (se JS); sem palco, sem rota animada, sem distrações; largura de leitura 68ch.
- Texto integral corrigido na **§8** (mesmo para A/B/C), com `Last updated: [TODO: data]`, Cloudflare, MStV/DDG e `localStorage.theme`. Em B, o tema é a única API de armazenamento; a página legal não usa animações de rota.

### 5.12 Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Scroll-driven animations são Baseline recente (Chrome 115+, Safari 26+, Firefox 159+; ver `03-tech-stack` §3) | O conteúdo é HTML normal; fallback `@supports not (animation-timeline: view())` testado por simulação e `prefers-reduced-motion` com mapa estático testado. Nada é escondido esperando animação. |
| Custo de performance do palco sticky + camadas em telas grandes | Só `translate`/`scale` animados; 2 camadas decorativas; `overflow: clip`; sem `box-shadow`/filtros animados; testar em 1440 e em aparelho Android médio; abaixo de 56rem o sticky é desligado. |
| iOS/Safari: `100svh` e barra dinâmica | Usar `min-block-size: 100svh` com fallback `100vh` declarado antes; evitar `100dvh` em elemento sticky; testar no protótipo (Safari 27+ suporta `animation-timeline`; browsers antigos caem no fallback estático). |
| Rota longa (10 paradas) cansar | Cartões com altura mínima moderada (~55–60svh), `name="stops"` (uma aberta por vez), link "Summary" sempre à vista e mini-índice no Summary; validar tempo até o contato. |
| Avatar / arte copiada da referência | Usar apenas o `favicon.svg` do próprio dono (ou monograma "GB"); nenhum personagem, cenário ou fase da referência; terreno é `clip-path` geométrico próprio. Confirmar uso do avatar com o dono. |
| Ordem das paradas sugerir cronologia não confirmada | `<ol>` reordenável; copy com `[TODO: ano/período]`; nota explícita no código (comentário) de que a ordem 09/10 e a posição de 03 dependem das datas do dono. |
| Acordeão `<details name>` em navegadores antigos (Safari < 17.2, Firefox < 130) | Sem `name`, vários podem abrir juntos — comportamento aceitável; não é requisito de conteúdo. |
| Contraste do texto sobre a cena | Texto só sobre `--bg`/`--surface`/`--ink`; se sobre `--sky`, pares verificados 12.21/5.97/6.57 (claro) e 12.25/7.30/9.52 (escuro). |
| Fontes variáveis pesadas | Subset latin, só dois arquivos woff2; medir no protótipo; fallback Georgia/system sans se a fonte falhar. |
| Interesses virarem lista | "Detours" como parte do mapa (traços que saem da linha), não cards de ícones; copy em primeira pessoa com `[TODO]`. |

**Esforço estimado:** médio–alto. É o conceito com mais desenho e risco de performance/acabamento (palco, camadas, avatar, responsividade própria do mapa, detalhe de projeto), mas o mais memorável e o que mais se aproxima do "uau" da referência sem repetir seus erros. **Funciona melhor para:** causas com ênfase em identidade e narrativa (clientes, devs e recrutadores que rolam até o fim); exige mais validação visual e de performance no protótipo.

---

## 6. Conceito C — O Extrato

### 6.1 A ideia

O portfólio como um **extrato financeiro levado a sério**: posição, movimentações, lançamentos expansíveis, notas explicativas e remessa — com tipografia tabular, linhas finas, carimbos e uma versão impressa em A4 impecável via `@media print`. O humor está na precisão: um engenheiro que trabalha com produtos financeiros regulados apresenta a própria carreira no formato de um documento que ele sabe ler e defender. Sem números financeiros falsos, sem jargão decorativo: cada seção é um bloco real do documento.

**Por que é forte:** é o conceito com a identidade mais "autoral" sem depender de animação contínua; o `<details name>` exclusivo + `@media print` que expande tudo transforma o próprio documento em CV em uma página; e a estética é o oposto do template de portfólio dev.

### 6.2 Público, trajetória e interesses dentro da ideia

- **Recrutador (10 s):** primeira tela = cabeçalho do extrato ("Statement · 2026", "Gabriel Bahniuk"), h1 com o nome, cargo + empresa, e-mail como botão primário; "01 — Position" resume em uma tabela de fatos; "02 — Movements" dá a trajetória; "Print statement" (só com JS) e o `@media print` entregam um CV em A4 limpo. Em 320 px, nome/cargo/e-mail ficam acima da dobra antes do índice.
- **Cliente:** "03 — Holdings": cada projeto é um lançamento `<details>` que abre em problema / meu papel / resultado / ano `[TODO]`, com carimbo do contexto (Scalable Capital / Independent) e links externos quando existem. "05 — Remittance" é o contato, com convite neutro.
- **Dev:** a tabela `<details name="holdings">` com `::details-content` + `interpolate-size: allow-keywords` + carimbo animado, e a folha de estilo de impressão que força todos os `<details>` fechados a aparecerem no papel. É uma aula de HTML nativo e CSS de impressão; o "uau" técnico é imprimir a página.
- **Trajetória:** seção **"02 — Movements"**, uma tabela de lançamentos contábeis com colunas Ref / Period / Entry / Detail: `Present — Senior Software Engineer, Scalable Capital`; `2014 — GitHub`; `Brazil → Germany [TODO: ano, cidades]`; `[TODO: empresas anteriores, cargos e períodos]`; `[TODO: formação]`. As datas ausentes são `[TODO]`; nenhuma linha inventa período.
- **Interesses (integrados como notas explicativas):** seção **"04 — Notes to the statement"** — em um extrato de verdade, as notas explicam os itens que não cabem nas tabelas. Seis notas numeradas: Snowboard, Bikes, Gym, Books, Technology, Travel, cada uma com uma frase e `[TODO]` de fato. Fecho: `These notes are unaudited.` A pessoa entra como nota de rodapé do próprio balanço — é o humor da precisão, sem lista de hobbies com ícones.

### 6.3 Wireframes

**Desktop 1440×900 (folha central de 1088 px; grade interna de 13rem + 1fr; índice sticky à esquerda):**

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│  STATEMENT · 2026                                     GABRIEL BAHNIUK        │ meta mono 13px
│  ══════════════════════════════════════════════════════════════════════════  │ régua 3px ink
│  INDEX (sticky)   │  ┌────────────────────────────────────────────────────┐  │
│  01 Position      │  │ 01 — POSITION                                      │  │
│  02 Movements     │  │ Gabriel Bahniuk                                    │  │ h1 400 clamp(2.25…4.25rem)
│  03 Holdings      │  │ Senior Software Engineer · Scalable Capital        │  │
│  04 Notes         │  │ I build clear, simple interfaces for high-traffic, │  │
│  05 Remittance    │  │ highly regulated products — with an eye on user    │  │
│                   │  │ experience, front-end architecture, and what still │  │
│                   │  │ matters after the first release.                   │  │
│  ── (linha fina)  │  │ [ Email me ]   hello@gabrielbahniuk.dev   [Print]  │  │
│  Ref GB · 2026    │  │ ────────────────────────────────────────────────── │  │
│                   │  │ PRESENT POSITION   Senior SWE, Scalable Capital    │  │
│                   │  │ BASED IN           Germany [TODO: cidade atual]     │  │
│                   │  │ FROM               Brazil [TODO: cidade de origem]  │  │
│                   │  │ PUBLIC CODE        GitHub since 2014                │  │
│                   │  │ FOCUS              clarity, simplicity, compliance  │  │
│                   │  │ CV                 [TODO: link do CV em PDF]        │  │
│                   │  ├────────────────────────────────────────────────────┤  │
│                   │  │ 02 — MOVEMENTS                                     │  │
│                   │  │ REF    PERIOD     ENTRY                DETAIL       │  │
│                   │  │ ──────────────────────────────────────────────────  │  │
│                   │  │ M-01   Present    Senior SWE — Scalable Capital · focus… │
│                   │  │ M-02   2014       GitHub · public account opened   │  │
│                   │  │ M-03   [TODO]     [empresa anterior, cargo]        │  │
│                   │  │ M-04   [TODO]     Brazil → Germany · [TODO: ano]   │  │
│                   │  ├────────────────────────────────────────────────────┤  │
│                   │  │ 03 — HOLDINGS                  (uma aberta por vez) │  │
│                   │  │ H-01  Overnight Savings Account    Scalable Capital [−]│
│                   │  │   ┌ carimbo: Scalable Capital ──┐                    │  │
│                   │  │   │ Problem: [TODO]. Role: [TODO].│                   │  │
│                   │  │   │ Outcome: [TODO]. Year: [TODO].│                   │  │
│                   │  │   └── View product page ↗ ──────┘                    │  │
│                   │  │ H-02  Kids’ accounts               Scalable Capital [+]│
│                   │  │ H-03  Transactions Export          Scalable Capital [+]│
│                   │  │ H-04  ISTA EcoTrend Reporter       Independent      [+]│
│                   │  │ H-05  Pocket Guide for Brazilians  Independent      [+]│
│                   │  ├────────────────────────────────────────────────────┤  │
│                   │  │ 04 — NOTES TO THE STATEMENT                        │  │
│                   │  │ Note 1 Snowboard [TODO…]   Note 2 Bikes [TODO…]     │  │
│                   │  │ Note 3 Gym [TODO…]         Note 4 Books [TODO…]     │  │
│                   │  │ Note 5 Technology [TODO…]  Note 6 Travel [TODO…]    │  │
│                   │  │ These notes are unaudited.                          │  │
│                   │  ├────────────────────────────────────────────────────┤  │
│                   │  │ 05 — REMITTANCE / GET IN TOUCH                     │  │
│                   │  │ [ Email me ]  hello@gabrielbahniuk.dev              │  │
│                   │  │ LinkedIn ↗ · GitHub ↗ · CV [TODO: link]             │  │
│                   │  └────────────────────────────────────────────────────┘  │
│  footer: © 2026 Gabriel Bahniuk · Impressum · Privacy · Back to top          │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Mobile 320×568 (uma coluna; índice vira grade de 2 colunas depois do bloco de posição):**

```text
┌────────────────────────────────┐
│ STATEMENT · 2026               │ meta mono ~40px
│ GABRIEL BAHNIUK                │
│ ══════════════════════════════ │ régua 3px
│ 01 — POSITION                  │
│ Gabriel Bahniuk                │ h1 clamp(2rem, 10vw, 2.5rem)
│ Senior Software Engineer ·     │
│ Scalable Capital               │
│ I build clear, simple…         │ lead 3–4 linhas
│ ┌────────────────────────────┐ │
│ │ Email me                   │ │ 48px
│ └────────────────────────────┘ │
│ hello@gabrielbahniuk.dev       │ ← visível na 1ª tela (corte em 568px depois ou no índice)
│                                │
│ PRESENT POSITION  Senior SWE…  │ tabela de posição empilhada
│ BASED IN          Germany [TODO]│
│ …                              │
│ ┌ INDEX ─────────────────────┐ │
│ │ 01 Position │ 02 Movements │ │ grade 2 col, links 44px
│ │ 03 Holdings │ 04 Notes     │ │
│ │ 05 Remittance               │ │
│ └────────────────────────────┘ │
│ 02 — MOVEMENTS                 │
│ M-01 · Present                 │
│ Senior Software Engineer —     │ linhas viram blocos empilhados;
│ Scalable Capital               │ rótulos via data-label
│ …                              │
│ 03 — HOLDINGS                  │
│ H-01  Overnight Savings   [−]  │ summary 56px; número | nome | +/−
│ ┌ carimbo ──────────────────┐  │
│ │ Problem / Role / Outcome  │  │
│ └───────────────────────────┘  │
│ H-02  Kids’ accounts      [+]  │
│ …                              │
│ 04 — NOTES (1 coluna)          │
│ 05 — REMITTANCE                │
│ footer legal                   │
└────────────────────────────────┘
```

### 6.4 Paleta em `oklch` e contraste calculado

Extrato = papel quente, tinta verde-escura, verde-razão, carimbo vermelho e linhas finas; noite = verde-carvo, tinta clara, verde-claro e carimbo rosado. O tema segue o sistema; botão de tema (JS) persiste em `localStorage.theme`. **Todos os pares abaixo foram calculados pelo mesmo script (0 falhas) e os pares de texto passam AA; os de controle passam 3:1.**

| Token | Claro (oklch / hex) | Escuro (oklch / hex) | Uso |
|---|---|---|---|
| `--paper` | `oklch(0.975 0.012 95)` `#f9f7ee` | `oklch(0.18 0.015 160)` `#0c140f` | papel / fundo da página |
| `--surface` | `oklch(0.945 0.015 95)` `#f0ede2` | `oklch(0.235 0.018 160)` `#17211b` | hover de linhas, blocos de nota, cabeçalho de tabela |
| `--ink` | `oklch(0.22 0.012 150)` `#171c18` | `oklch(0.94 0.012 95)` `#edebe2` | texto principal, réguas fortes |
| `--muted` | `oklch(0.42 0.02 150)` `#465047` | `oklch(0.78 0.018 100)` `#bab8ab` | metadados, rótulos, texto secundário |
| `--accent` | `oklch(0.38 0.075 155)` `#1a4e30` | `oklch(0.80 0.10 155)` `#88d1a2` | links, botão primário, números |
| `--visited` | `oklch(0.40 0.09 260)` `#294778` | `oklch(0.82 0.09 250)` `#97c9fd` | links visitados |
| `--hover` | `oklch(0.26 0.06 155)` `#042c17` | `oklch(0.93 0.06 155)` `#c9f4d7` | hover de link/botão |
| `--accentInk` | `oklch(0.98 0.01 95)` `#faf8f1` | `oklch(0.18 0.015 160)` `#0c140f` | texto sobre `--accent`/`--hover` |
| `--stamp` | `oklch(0.48 0.18 25)` `#ac1922` | `oklch(0.70 0.15 28)` `#ed7668` | carimbos e status |
| `--line` | `oklch(0.80 0.018 95)` `#c1beb1` | `oklch(0.38 0.018 160)` `#3a453f` | linhas finas decorativas |
| `--controlBorder` | `oklch(0.56 0.02 150)` `#6d786e` | `oklch(0.62 0.02 160)` `#7c8a82` | borda de controles e foco de input |
| `--focus` | `oklch(0.42 0.14 25)` `#892122` | `oklch(0.86 0.13 90)` `#f2cd64` | anel de foco (offset 3px) |

| Par | Claro | Escuro | Mínimo |
|---|---:|---:|---|
| `--ink` / `--paper` | 16.07 | 15.73 | 4,5 ✓ |
| `--ink` / `--surface` | 14.71 | 13.91 | 4,5 ✓ |
| `--muted` / `--paper` | 7.80 | 9.38 | 4,5 ✓ |
| `--muted` / `--surface` | 7.14 | 8.30 | 4,5 ✓ |
| `--accent` / `--paper` | 8.99 | 10.44 | 4,5 ✓ |
| `--accent` / `--surface` | 8.23 | 9.23 | 4,5 ✓ |
| `--visited` / `--paper` | 8.64 | 10.80 | 4,5 ✓ |
| `--visited` / `--surface` | 7.91 | 9.55 | 4,5 ✓ |
| `--hover` / `--paper` | 14.17 | 15.59 | 4,5 ✓ |
| `--hover` / `--surface` | 12.97 | 13.78 | 4,5 ✓ |
| `--accentInk` / `--accent` (botão) | 9.12 | 10.44 | 4,5 ✓ |
| `--accentInk` / `--hover` (botão hover) | 14.37 | 15.59 | 4,5 ✓ |
| `--stamp` / `--paper` (carimbo) | 6.69 | 6.58 | 4,5 ✓ |
| `--stamp` / `--surface` | 6.13 | 5.82 | 4,5 ✓ |
| `--focus` / `--paper` (anel offset) | 8.46 | 12.23 | 3,0 ✓ |
| `--focus` / `--surface` | 7.75 | 10.81 | 3,0 ✓ |
| `--controlBorder` / `--paper` | 4.29 | 5.20 | 3,0 ✓ |
| `--controlBorder` / `--surface` | 3.93 | 4.60 | 3,0 ✓ |

- `--focus` sobre `--accent` dá apenas 1.06 (claro) / 1.17 (escuro); por isso o anel usa `outline-offset: 3px` e fica sobre `--paper`/`--surface` (≥7.75:1). Em `summary`, o anel é interno (`outline-offset: -3px`, como no teste) e fica sobre `--paper`/`--surface`.
- **Impressão:** paleta própria em `@media print` — `--paper: #fff`, `--ink: #111`, `--muted: #444`, `--line: #bbb`, `--stamp: #7a1010`; contrastes sobre branco: `#111`/`#fff` 18.88, `#444`/`#fff` 9.74, `#7a1010`/`#fff` 11.00 (todos AA). Sem cores de tema escuro no papel.
- Fallback hex antes de `oklch` como na §4.4.

### 6.5 Tipografia (licenças abertas)

| Papel | Fonte | Licença | Links | Pesos / uso |
|---|---|---|---|---|
| Títulos, texto corrido, tabela | **Source Serif 4** | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Source+Serif+4) · [GitHub](https://github.com/adobe-fonts/source-serif) · [LICENSE.md](https://raw.githubusercontent.com/adobe-fonts/source-serif/release/LICENSE.md) | variável (optical size + weight); 400, 600, 700; itálico para notas |
| Números, datas, refs, metadados, carimbos | **IBM Plex Mono** | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/IBM+Plex+Mono) · [GitHub](https://github.com/IBM/plex) · [LICENSE.txt](https://raw.githubusercontent.com/IBM/plex/master/LICENSE.txt) | 400, 600; `font-variant-numeric: tabular-nums lining-nums` |

Links verificados **HTTP 200** em 24/12/2026 (o `LICENSE.txt` do Plex retornou 200 no branch `master`). Auto-hospedar `.woff2` com subset latin, `font-display: swap`; sem requisições a terceiros. (DM Mono foi descartada por não ter URL de licença estável no ramo principal; IBM Plex Mono é a escolha.)

- Fallbacks: `"Source Serif 4", Georgia, "Times New Roman", serif;` e `"IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;`.
- Escala em `rem`: h1 `clamp(2.25rem, 6vw, 4.25rem)` line-height 1, `text-wrap: balance`; h2 de seção `clamp(1.5rem, 2.5vw, 2rem)` com número mono `01 —` acima; corpo `1.0625rem`/1.65 (medida 66ch); tabela `0.9375rem`/1.5; metadados e carimbos mono `0.8125rem` (13px) caixa alta, tracking .08em; nunca títulos de seção em 11px como no site atual. Números alinhados em coluna com `font-variant-numeric: tabular-nums lining-nums` em tabelas, índice, datas e valores.

### 6.6 Layout, ordem de conteúdo e comportamento responsivo

- **Folha:** `body` papel; `<article class="sheet">` com `max-inline-size: 68rem` (1088 px), `margin-inline: auto`, padding inline `clamp(1rem, 4vw, 3rem)`, borda superior 3px `--ink`; bloco `.meta` full width do sheet com "Statement · 2026" e "Gabriel Bahniuk" em mono 13px, borda inferior 1px `--ink`.
- **Grade desktop (≥64rem):** `display: grid; grid-template-columns: 13rem minmax(0, 1fr); column-gap: clamp(1.5rem, 4vw, 3.5rem);`. O `<nav id="index">` fica na coluna 1 (`grid-column: 1; grid-row: 1 / span 10; position: sticky; top: 2rem; align-self: start;`) e as seções na coluna 2. O DOM vem na ordem de leitura: **meta → 01 Position (hero + fatos) → nav índice → 02 Movements → 03 Holdings → 04 Notes → 05 Remittance → footer** — no desktop, o índice aparece à esquerda do hero e das seções (posicionamento por grid, sem duplicar conteúdo); no mobile ele aparece depois do bloco 01, fora da primeira tela.
- **Mobile (<64rem):** uma coluna; `.meta` quebra em 2 linhas se precisar; hero com h1, cargo, lead e botão; índice vira grade de 2 colunas com links de 44px; tabela de movimentações vira blocos empilhados (mesmo `<table>` semântico com `display: block` e rótulos `data-label` visíveis); holdings com summary em `2rem | 1fr | 1.5rem`.
- **Primeira tela em 1440×900:** meta (~40px) + régua + índice à esquerda + hero à direita; nome, cargo, lead, botão e e-mail visíveis sem rolagem; o restante do Position aparece ao rolar.
- **Primeira tela em 320×568:** meta 40 px + régua + "01 — POSITION" 16 px + h1 1–2 linhas (~80 px) + cargo 2 linhas (~44 px) + lead 3–4 linhas (~96 px) + botão 48 px + e-mail 20 px ≈ 390–420 px; o corte em 568 px cai na tabela de posição/índice, **depois do e-mail**. Sem overflow horizontal; tabelas e URLs longas quebram com `overflow-wrap: anywhere`.
- **Ordem de tabulação:** skip link → "Email me" → "Print statement" (se JS) → índice (01…05) → tabela/links de Movements → summaries de Holdings (H-01…H-05) → links internos das linhas abertas → notas (sem links) → contato → footer. Os links do corpo de cada holding vêm depois do summary no DOM, então o Tab só os alcança quando a linha está aberta (comportamento nativo de `<details>`).
- **JS permitido:** (1) persistir `theme`; (2) mostrar e ligar o botão "Print statement" (`window.print()`); ambos ocultos/ausentes sem JS. Todo o resto é HTML/CSS; sem JS, Ctrl/Cmd+P imprime igual e o botão não aparece (nada de botão morto).
- **`@media print`:** ver §6.8; `@page { size: A4; margin: 18mm 16mm; }`; esconde header/índice/botões/footer-nav; força todos os `details` fechados a mostrar conteúdo; adiciona URLs após links externos; evita quebra dentro de linhas e notas.
- **Imagens:** nenhuma; tudo tipografia e réguas CSS.

### 6.7 Textos propostos (inglês; `[TODO: ...]` visível)

**Metadados:** `<title>Gabriel Bahniuk — Senior Software Engineer</title>`; `meta description`: "Gabriel Bahniuk — Senior Software Engineer at Scalable Capital. Statement 2026: position, movements, selected holdings, notes, and how to get in touch."; `og:image` próprio `[TODO: gerar 1200×630 como mini-extrato com tipografia]`; `theme-color` claro `#f9f7ee` / escuro `#0c140f`.

**Bloco meta da folha:** `Statement · 2026` (esquerda) e `Gabriel Bahniuk` (direita).

**01 — Position:**
- Rótulo de seção em mono: `01 — POSITION` (visual; o `<h2>` acessível pode ser "Position" com número decorativo `aria-hidden`, ou o próprio "01 — Position").
- H1: `Gabriel Bahniuk`
- Linha de cargo: `Senior Software Engineer · Scalable Capital`
- Lead: `I build clear, simple interfaces for high-traffic, highly regulated products — with an eye on user experience, front-end architecture, and what still matters after the first release.`
- Ações: `Email me` → `mailto:hello@gabrielbahniuk.dev`; texto `hello@gabrielbahniuk.dev`; `Print statement` (botão, só com JS; `aria-label="Print this statement"`).
- Tabela de posição (`<dl>`):
  - `Present position` — `Senior Software Engineer, Scalable Capital`
  - `Based in` — `Germany [TODO: cidade atual]`
  - `From` — `Brazil [TODO: cidade de origem]`
  - `Public code` — `GitHub since 2014` (link `https://github.com/gabrielbahniuk`)
  - `Focus` — `clarity, simplicity and compliance across high-traffic and highly regulated journeys`
  - `CV` — `[TODO: link do CV em PDF]` (sem link enquanto TODO)

**Índice:** `01 Position` → `#position`; `02 Movements` → `#movements`; `03 Holdings` → `#holdings`; `04 Notes` → `#notes`; `05 Remittance` → `#remittance`. `nav aria-label="Statement contents"`.

**02 — Movements:**
- H2: `Movements`
- Intro: `Where I've been, in order. [TODO: datas e ordem cronológica a confirmar].` (a frase entre colchetes é instrução interna; no site publicar só: `Where I've been, in order.`)
- Tabela (`<table>` com `<caption class="visually-hidden">Movements</caption>`, `thead` e `tbody`; colunas Ref, Period, Entry, Detail; em mobile cada `<tr>` vira bloco com `data-label`):
  - `M-01` | `Present` | `Senior Software Engineer — Scalable Capital` | `Focus: clarity, simplicity and compliance across high-traffic, highly regulated journeys. [TODO: desde quando, time e produtos].`
  - `M-02` | `2014` | `GitHub` | `Public account opened. [TODO: o que eu estava estudando ou construindo na época].` Link `github.com/gabrielbahniuk`
  - `M-03` | `[TODO: período]` | `[TODO: empresa anterior, cargo]` | `[TODO: uma linha sobre escopo e resultado].`
  - `M-04` | `[TODO: período]` | `[TODO: formação ou outro marco]` | `[TODO: detalhe].`
  - `M-05` | `[TODO: ano]` | `Brazil → Germany` | `[TODO: cidade de origem, cidade atual e o que motivou a mudança].`

**03 — Holdings:**
- H2: `Holdings`
- Intro: `Projects in record. Open a holding to see the problem, my role and the outcome.`
- Linhas (`details.item name="holdings"`; H-01 começa `open`; as demais fechadas):
  - **H-01 — Overnight Savings Account** (carimbo no corpo: `Scalable Capital`; selo no summary: `Scalable Capital`, em `--stamp` e opacidade cheia; ver nota abaixo):
    - `Problem: [TODO: qual era o problema].`
    - `Role: [TODO: meu papel].`
    - `Outcome: [TODO: resultado; só números confirmados].`
    - `Year: [TODO: ano].`
    - Link: `View product page ↗` → `https://de.scalable.capital/en/newsroom/scalable-overnight`
  - **H-02 — Kids’ accounts** (carimbo: `Scalable Capital`):
    - `Problem: [TODO]. Role: [TODO]. Outcome: [TODO]. Year: [TODO].`
    - Link: `View product page ↗` → `https://de.scalable.capital/en/kidsaccounts` (`[TODO: confirmar nome oficial e URL]`)
  - **H-03 — Transactions Export** (carimbo: `Scalable Capital`):
    - `Problem: [TODO]. Role: [TODO]. Outcome: [TODO]. Year: [TODO].`
    - Link externo: `[TODO: confirmar URL pública; até lá, nenhum link]`.
  - **H-04 — ISTA EcoTrend Reporter** (carimbo: `Independent · Python`):
    - `Independent project in Python. Reads ISTA EcoTrend consumption and cost data. [TODO: o que motivou, meu papel, status, resultado e ano].`
    - Link: `View repository ↗` → `https://github.com/gabrielbahniuk/ista-ecotrend-reporter`
  - **H-05 — Pocket Guide for Brazilians in Germany** (carimbo: `Independent · Web`):
    - `A practical guide in Portuguese for Brazilians moving to Germany, organized by phase, topic and city (Stuttgart and the region). [TODO: ano, meu papel e o que eu melhoraria].`
    - Links: `Open the guide ↗` → `https://gabrielbahniuk.github.io/guia-brasileiros-alemanha/`; `Repository ↗` → `https://github.com/gabrielbahniuk/guia-brasileiros-alemanha`

> **Sobre o carimbo:** no teste visual o carimbo dizia "Filed · 2026", o que seria um fato inventado se aplicado a todos. No conceito final, o carimbo de cada linha traz o **contexto confirmado** (`Scalable Capital`, `Independent · Python`, `Independent · Web`) e, se o dono confirmar, `[TODO: ano]`; o estado aberto/fechado é indicado pelo controle `+`/`−`, não por um status inventado. O selo pequeno no summary (`H-01`) pode mostrar o contexto abreviado; nos 320 px, o selo aparece apenas dentro do corpo aberto.
>
> **Se "Transactions Export" sair:** remover H-03 e renomear H-04/H-05; não há contagem fixa no texto.

**04 — Notes to the statement:**
- H2: `Notes to the statement`
- Intro: `Items that don't appear in the tables above, but explain how the rest adds up.`
- `<ol>` de seis notas:
  1. `Snowboard` — `[TODO: pico ou estação, tipo de terreno e frequência].`
  2. `Bikes` — `[TODO: rota favorita, tipo de pedal e frequência].`
  3. `Gym` — `[TODO: rotina e frequência].`
  4. `Books` — `Currently reading: [TODO: título e autor]. Last one I'd recommend: [TODO: título e autor].`
  5. `Technology` — `Recent experiment: [TODO: tema ou experimento recente].`
  6. `Travel` — `Next stop: [TODO: destino]. Favourite so far: [TODO: lugar].`
- Fecho: `These notes are unaudited.`

**05 — Remittance:**
- H2: `Remittance` (com subtítulo visual "Get in touch" ou usar apenas `Get in touch` como h2 e "Remittance" como rótulo mono; recomendo: rótulo mono `05 — REMITTANCE`, `<h2>Get in touch</h2>`).
- Texto: `For roles, projects, or a question, email is the best way to reach me.`
- Botão: `Email me` → `mailto:hello@gabrielbahniuk.dev` · texto `hello@gabrielbahniuk.dev`
- Linhas: `LinkedIn` → `https://www.linkedin.com/in/gabriel-dias-bahniuk/`; `GitHub` → `https://github.com/gabrielbahniuk`; `CV` → `[TODO: link do CV em PDF]`.
- Sem formulário; sem promessa de disponibilidade.

**Footer:** `© 2026 Gabriel Bahniuk · Impressum · Privacy · Back to top`. Em impressão: `Gabriel Bahniuk · Statement 2026 · [TODO: URL do site]` + número de página gerado por `@page`? (`@page` não gera número em todos os browsers sem `@page` margin boxes, que têm suporte limitado; não prometer.) Apenas linha de rodapé com URL e data `[TODO: data de emissão]`.

### 6.8 Momento "uau": acordeão exclusivo com carimbo + impressão que abre tudo

**Técnica:** `<details name="holdings">` agrupa as linhas (uma aberta por vez), `::details-content` + `interpolate-size: allow-keywords` anima a altura do conteúdo, o carimbo entra com um keyframe de "pressão" (`scale 1.6 → .94 → 1`), e em `@media print` o conteúdo fechado é forçado a aparecer (`block-size: auto !important; content-visibility: visible !important; opacity: 1 !important`), transformando o extrato interativo em um documento A4 completo. `prefers-reduced-motion` desliga transição e animação — o acordeão continua funcionando.

**Snippet testado (Chrome 159, `/tmp/opencode/concepts/test/c-extrato.html`, fora do repo; ajustado com o teste de reduced motion e impressão):**

```html
<article class="sheet">
  <div class="meta"><span>Statement · 2026</span><span>Gabriel Bahniuk</span></div>
  <h1>Gabriel Bahniuk</h1>
  <p>Senior Software Engineer</p>
  <section class="ledger" aria-label="Holdings">
    <details class="item" name="ledger" open>
      <summary><span class="num">01</span><span class="name">Overnight Savings Account</span><span class="status">Scalable Capital</span></summary>
      <div class="body"><div class="stamp">Scalable Capital</div><p>Problem: [TODO]. Role: [TODO]. Outcome: [TODO].</p></div>
    </details>
    <details class="item" name="ledger">
      <summary><span class="num">02</span><span class="name">Kids’ accounts</span><span class="status">Scalable Capital</span></summary>
      <div class="body"><div class="stamp">Scalable Capital</div><p>Problem: [TODO]. Role: [TODO]. Outcome: [TODO].</p></div>
    </details>
    <details class="item" name="ledger">
      <summary><span class="num">03</span><span class="name">Pocket Guide for Brazilians in Germany</span><span class="status">Independent</span></summary>
      <div class="body"><div class="stamp">Independent</div><p>A guide for Brazilians moving to Germany.</p></div>
    </details>
  </section>
</article>
```

```css
:root { interpolate-size: allow-keywords; } /* habilita animar block-size: auto */
details.item { border-bottom: 1px solid var(--line); }
details.item summary {
  list-style: none; cursor: pointer; min-height: 56px; padding: 1rem .25rem;
  display: grid; grid-template-columns: 3.5rem 1fr auto; align-items: baseline; gap: 1rem;
}
details.item summary::-webkit-details-marker { display: none; }
summary .num { font: 13px/1.2 ui-monospace, monospace; color: var(--muted); }
summary .name { font-size: 1.25rem; }
summary .status {
  font: 13px/1.2 ui-monospace, monospace; color: var(--stamp); border: 1px solid currentColor;
  padding: .2rem .45rem; border-radius: .2rem; transform: rotate(-2deg); transition: scale .2s;
}
details[open] summary .status { scale: 1.04; }
details.item summary:focus-visible { outline: 3px solid var(--focus); outline-offset: -3px; }

/* conteúdo expansível só onde ::details-content existe; sem suporte, abre nativo */
details.item::details-content {
  block-size: 0; overflow: hidden; opacity: 0;
  transition: block-size .35s cubic-bezier(.2,.7,.2,1), opacity .25s, content-visibility .35s allow-discrete;
}
details.item[open]::details-content { block-size: auto; opacity: 1; }

.body { display: grid; grid-template-columns: 3.5rem 1fr; gap: 1rem; padding: 0 .25rem 1.25rem; }
.body .stamp {
  grid-column: 2; justify-self: start; color: var(--stamp); border: 2px solid currentColor;
  border-radius: .25rem; padding: .35rem .7rem; font: 700 13px/1 ui-monospace, monospace;
  letter-spacing: .12em; text-transform: uppercase; rotate: -3deg;
  animation: stamp .45s cubic-bezier(.2,1.4,.4,1) both;
}
@keyframes stamp { from { opacity: 0; scale: 1.6; } 60% { opacity: 1; scale: .94; } to { scale: 1; } }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 0s !important; animation: none !important; }
  details.item::details-content { transition-duration: 0s !important; } /* fecha a brecha do teste */
}

@media print {
  :root { --paper: #fff; --ink: #111; --muted: #444; --line: #bbb; --stamp: #7a1010; }
  body { padding: 0; background: #fff; color: #111; font-size: 11pt; }
  .no-print { display: none !important; }
  .sheet { max-width: none; }
  details.item::details-content {
    block-size: auto !important; opacity: 1 !important;
    content-visibility: visible !important; overflow: visible !important;
  }
  details.item .body { display: grid !important; }
  .body .stamp { animation: none; }
  details.item { break-inside: avoid; }
  a[href^="http"]::after { content: " (" attr(href) ")"; font-size: 9pt; color: #444; }
}
```

**O que foi observado no Chrome 159 (teste automatizado):**
- `CSS.supports('selector(::details-content)') === true`; `CSS.supports('interpolate-size: allow-keywords') === true`; `'name' in document.createElement('details') === true`. (`CSS.supports('selector(:starting-style)')` deu `false` no Chrome 159 — não foi usado.)
- **Exclusividade:** estado inicial `[open, fechado, fechado]`; clique no summary 2 → `[fechado, aberto, fechado]`. Durante a transição (60 ms) a linha 2 tinha 148 px de altura, `::details-content` com `block-size: 88.9531px` e `opacity: .295838`; após 500 ms, 238 px, `block-size: 179.188px`, `opacity: 1`. O carimbo entrou com o keyframe.
- **Movimento reduzido:** o primeiro teste mostrou que `transition-duration: 0s !important` no seletor universal **não** zerava a transição de `::details-content` (continuava `0.35s, 0.25s, 0.35s`). Corrigido com `details.item::details-content { transition-duration: 0s !important; }`; repetido o teste: transição `0s`, linha 2 abriu com altura final imediata (179.188 px de conteúdo) e o carimbo ficou com `animation: none`. **Implementador: incluir essa regra específica.**
- **Impressão:** com `emulateMedia({ media: 'print' })`, as três linhas — inclusive as duas fechadas (`open: false`) — ficaram com `content-visibility: visible`, corpo em `display: grid`, altura do corpo 173 px e altura total 224/232 px; o PDF A4 gerado (`format: 'A4'`, `printBackground: true`) saiu com **1 página** (33 KB; contagem por `/Type /Page`). A URL dos links externos impressa entre parênteses foi incluída no snippet.
- **Fallback sem `::details-content` (simulado removendo as regras de `::details-content`):** o clique continua alternando nativamente: alturas `[238, 59, 59]` → `[59, 238, 59]`, corpo aberto com 179 px. Sem animação, funcional. O `@supports not selector(::details-content)` é opcional; a ausência do seletor já é ignorada com segurança.
- **Sem JS:** idêntico (o snippet não tem JS; o botão "Print statement" é o único acréscimo dependente de JS e fica oculto).

**No conceito completo:** o snippet usa `name="holdings"`; o resumo de cada linha tem o contexto no lugar do status inventado; o botão "Print statement" fica em `no-print` e só é exibido por JS. Em `@media print`, o índice sticky, o header, o botão e o footer-nav somem; `@page { size: A4; margin: 18mm 16mm; }`; o bloco `.meta` permanece como cabeçalho do extrato. O controle `+`/`−` do summary entra como acabamento explícito no HTML: `<span class="toggle" aria-hidden="true"></span>` no summary, com `.toggle::before { content: "+"; color: var(--accent); }` e `details[open] .toggle::before { content: "−"; }` (não faz parte do snippet testado, que foca no acordeão, no carimbo e na impressão; o estado expandido já é exposto nativamente pelo `<details>`). Com 5 holdings, cada linha pode ter 200–300 px; `break-inside: avoid` evita cortar um lançamento no meio — validar no PDF real com todo o conteúdo preenchido (o teste cobriu 3 linhas e 1 página).

### 6.9 Estados de interação e acessibilidade

| Elemento | Repouso | Hover | Foco (teclado) | Ativo / Aberto | Visitado |
|---|---|---|---|---|---|
| Link em texto | `--accent` (8.99/10.44), sublinhado 1px | `--hover` (14.17/15.59), sublinhado 2px | anel `--focus` 3px, offset 3px (sobre paper 8.46/12.23) | `translate: 0 1px` (0s em reduced motion) | `--visited` (8.64/10.80) |
| Botão primário "Email me" | fundo `--accent`, texto `--accentInk` (9.12/10.44), borda 2px `--accent`, altura 48px | fundo `--hover`, texto `--accentInk` (14.37/15.59) | anel `--focus` offset 3px | `translate: 0 1px` | igual ao repouso |
| Botão "Print statement" (JS) | transparente, borda 2px `--controlBorder` (4.29/5.20 sobre paper), texto `--ink` | fundo `--surface`, texto `--ink` | anel `--focus` offset 3px | `translate: 0 1px` | — |
| Link do índice | `--muted` (7.80/9.38), número em `--accent`; bloco 44px | fundo `--surface`, texto `--ink` | anel `--focus` 3px, offset 1px | sem estado "current" por scroll (sem JS); `aria-current` não é usado | — |
| `summary` de holding | linha com borda `--line`; `num` mono `--muted`; `name` `--ink`; selo `--stamp` **em opacidade cheia** (6.69/6.58 sobre paper; nunca reduzir opacidade de texto) com `rotate(-2deg)`; altura ≥56px; cursor pointer | fundo `--surface` (`--ink`/surface 14.71/13.91; selo 6.13/5.82) | anel `--focus` 3px, `outline-offset: -3px` | **aberto:** `details[open]` → conteúdo visível, selo com `scale: 1.04`; carimbo entra com keyframe (0s em reduced motion); controle `+` vira `−` | — |
| Linha fechada | `+` em `--accent`, `aria-hidden="true"` (o nome acessível vem do texto do summary) | — | — | — | — |
| Links internos de uma holding aberta | `--accent` sobre `--paper` | `--hover` | anel `--focus` | `translate: 0 1px` | `--visited` |
| Botão de tema (JS) | "Theme: light/dark", 44px | fundo `--surface` | anel `--focus` | estado no texto/`aria-label` | — |

- **Acordeão nativo:** foco no `summary`, `Enter`/`Espaço` alternam; `name="holdings"` garante uma linha aberta por vez onde suportado (Chrome 120+, Safari 17.2+, Firefox 130+); em navegadores antigos, várias podem abrir — o conteúdo continua correto. O summary não usa `aria-expanded` manual (o `<details>` nativo já expõe o estado expandido/colapsado).
- **Fechado ≠ escondido de leitores de tela:** o conteúdo fechado de `<details>` não é exposto até abrir (comportamento nativo), mas a impressão e o HTML completo contêm tudo. No `@media print`, forçar a visibilidade também garante o PDF; para leitores de tela, o usuário abre cada linha com o teclado.
- **Tabela de movimentações:** `<table>` real com `<caption>` (visualmente oculta) e `<th scope="col">`; no mobile, `display: block` mantém a semântica de tabela no DOM (leitores de tela ainda anunciam tabela; alguns podem ler na ordem linear — testar com NVDA/VoiceOver no protótipo). Alternativa se o teste apontar problema: lista de definição `<dl>` no mobile, mas isso duplicaria conteúdo — preferir a tabela com `data-label`.
- **Ordem de foco:** skip link → "Email me" → "Print statement" (se JS) → índice → tabela (links) → summaries → links do corpo aberto → contato → footer. Sem armadilha de foco.
- **`prefers-reduced-motion`:** transições 0s (incluindo `::details-content`, ver §6.8), sem keyframe de carimbo; índices/âncoras sem smooth scroll; o acordeão abre instantaneamente.
- **Contraste:** todos os pares da §6.4; o selo de contexto fica sempre em opacidade cheia (na primeira versão do teste ele usava `opacity: .55` em repouso, o que reprovava AA — foi removido; o estado aberto se distingue por `scale: 1.04` e pelo conteúdo visível); o carimbo nunca é a única informação do estado (o controle `+`/`−` e o conteúdo aberto também indicam); em impressão, preto/cinza/vermelho sobre branco ≥ 9.7:1.
- **Alvos de toque:** summaries ≥56px, links do índice 44px, botões 48px, links do corpo com padding vertical para ≥44px.
- **Tema escuro:** `color-scheme: dark`; `--paper` verde-carvo; carimbo `--stamp` rosado (6.58:1 no papel escuro); o `@media print` força a paleta clara mesmo se o tema escuro estiver ativo.

### 6.10 Página de detalhe de projeto

Uma "holding" individual: mesma folha, sem índice (ou com migalha "← Back to statement"), um único lançamento já aberto (não é `<details>`, é conteúdo normal) com carimbo do contexto.

```text
┌──────────────────────────────────────────────────────────────────────┐
│ STATEMENT · 2026                              GABRIEL BAHNIUK        │
│ ════════════════════════════════════════════════════════════════════ │
│ ← Back to statement                                                  │
│ H-01 · HOLDING                                    [carimbo Scalable] │
│ H1  Overnight Savings Account                                        │
│ Lede: [TODO: o problema em uma frase]                                │
│ ┌────────────────────────────────────┐ ┌───────────────────────────┐ │
│ │ 01 Problem     [TODO: 1–2 parágrafos]│ │ Context   Scalable Capital│ │
│ │ 02 Role        [TODO: o que eu fiz]  │ │ Role      [TODO]          │ │
│ │ 03 Outcome     [TODO: resultado]     │ │ Period    [TODO: período] │ │
│ │ 04 Notes       [TODO: o que mudaria] │ │ Status    [TODO: status]  │ │
│ │ 05 Stack       [TODO: stack]         │ │ Link      View product ↗  │ │
│ └────────────────────────────────────┘ └───────────────────────────┘ │
│ [← All holdings]                       [Next holding →]   [Email me]  │
│ footer legal                                                         │
└──────────────────────────────────────────────────────────────────────┘
```

- Mobile 320: uma coluna; cabeçalho do holding com `H-01 · HOLDING`, carimbo abaixo do título; meta em `<dl>` empilhada; botões de navegação em pilha; sem tabelas largas.
- Copy do molde: breadcrumb `← Back to statement` (`index.html#holdings`); sobretítulo mono `H-01 · HOLDING`; H1 `Overnight Savings Account`; lede `[TODO: o problema em uma frase]`; meta (Context, Role, Period, Status, Link); seções `01 Problem`, `02 Role`, `03 Outcome`, `04 Notes` (o que eu manteria/mudaria), `05 Stack and constraints`, todas com `[TODO]` até confirmação; navegação `← All holdings` / `Next holding →` / `Email me`. O `@media print` da página de detalhe imprime o caso em A4 (mesmas regras; sem `details` para forçar, mas mantendo `break-inside` e URLs).

### 6.11 Páginas legais neste conceito

- Mesma folha e tipografia (Source Serif 4 + IBM Plex Mono), `h1` = "Imprint"/"Privacy policy", bloco `.meta` com "Statement · 2026" não se aplica: usar `Legal · Imprint` ou simplesmente "Gabriel Bahniuk" à direita; sem índice numérico, sem carimbos decorativos; largura de leitura 68ch; links e foco com os mesmos tokens.
- Texto integral corrigido na **§8** (comum a A/B/C), incluindo `Last updated: [TODO: data]`, Cloudflare, MStV/DDG e `localStorage.theme`. Em C, `@media print` das páginas legais é desejável (mesmas regras de forçar visibilidade não se aplicam; apenas paleta clara e URLs); não é obrigatório.

### 6.12 Riscos e mitigação

| Risco | Mitigação |
|---|---|
| `interpolate-size` tem suporte limitado (Chrome/Edge; sem Safari/Firefox na tabela de `03-tech-stack` §3) | A animação é só aprimoramento: sem suporte, o `<details>` abre/fecha instantaneamente com layout correto (fallback testado removendo as regras de `::details-content`). Nada de conteúdo depende da animação. |
| `::details-content` é Baseline recente (Chrome 131+, Safari 18.4+, Firefox 143+) | Regras de transição só se aplicam onde o seletor existe; o `<details>` nativo funciona em qualquer caso. `@supports not selector(::details-content)` documentado. |
| `details name` exclusivo em navegadores antigos | Várias linhas podem abrir juntas; sem impacto de conteúdo ou acessibilidade. |
| Impressão: conteúdo de `<details>` fechado não sair no PDF | Regras de `@media print` forçam `content-visibility: visible`, `block-size: auto`, `display: grid` e `opacity: 1`; testado com Chrome `emulateMedia('print')` e PDF de 1 página; validar com as 5 linhas e conteúdo real preenchido; considerar `details[open]`? não — forçar via CSS mantém o estado da tela. |
| `content-visibility`/`::details-content` e quebras de página | `break-inside: avoid` por linha; `@page` A4 com margens; testar PDF de 2+ páginas; não usar `overflow: hidden` no body de impressão. |
| Humor da precisão virar números/status falsos | Nenhum valor, período ou status inventado; carimbos usam contexto confirmado; status financeiro decorativo só como metáfora de documento ("Statement"), nunca como fato sobre a pessoa; `[TODO]` visível. |
| Tabela de movimentações em telas estreitas | Layout empilhado com `data-label` e `overflow-wrap: anywhere`; testar em 320 px e com zoom 200%; se leitores de tela reclamarem, ajustar marcação no protótipo. |
| "Print statement" sem JS | Botão ausente sem JS (não criar botão morto); `@media print` funciona com Ctrl/Cmd+P mesmo sem JS. |
| Página longa com muitas `<details>` fechadas | O HTML completo permanece no DOM e é indexável; primeira linha aberta; índice sticky no desktop e no topo (após o hero) no mobile. |
| Fonte serifada + mono pesando | Subset latin, dois woff2; `font-display: swap`; medir no protótipo; fallback Georgia/mono do sistema. |
| Interesses parecerem piada ou lista | "Notes to the statement" com seis notas numeradas, texto em primeira pessoa e `[TODO]`; fecho "These notes are unaudited." mantém o tom de precisão sem esconder a pessoa. |

**Esforço estimado:** médio. A folha é HTML/CSS simples (sem animação contínua, sem SVG complexo), mas o polimento de impressão (`@media print`, paginação, fontes, tabelas) e o cuidado de conteúdo levam tempo. **Funciona melhor para:** recrutadores e clientes que apreciam precisão e um CV imprimível; devs que gostam de HTML nativo e detalhes de craft; é o segundo mais recomendado, muito próximo de A em segurança e execução.

---

## 7. Verificação, evidências e limites

### 7.1 O que foi testado de verdade (Chrome 159.0.8154.112 headless via Playwright-core 1.66.1, 24/12/2026)

| Verificação | Método | Resultado |
|---|---|---|
| Referência rleonardi (home + interactive resume) | Chrome desktop 1440×900 e mobile emulado 390×844/320×700; rolagem; CDP/rede; DOM; teclado; JS off; reduced motion; CSS/JS baixados | Evidências na §1.1: resume 28.270 px de altura, 125 requisições, 135 `background-image` únicos, 0 headings, 16 `img alt=""`, formulário sem labels, 21 `setInterval`, sem viewport meta (mobile 980 px), sem `prefers-reduced-motion`, JS off = "PLEASE TURN ON YOUR JAVASCRIPT"; home fixa em 1200 px, sem `lang`, 10 de 14 links sem texto acessível |
| 17 outras referências | Chrome 1440×900 + 390×844, rolagem, capturas e metadados em `/tmp/opencode/concepts/` | 17 abertas e inspecionadas; 3 não abriram (vitsoe.com 503; moma.org/collection 403; metmuseum.org 429) — declaradas na §1.2 |
| Paletas A/B/C (claro/escuro + impressão C) | Cálculo OKLCH → linear sRGB → luminância relativa WCAG 2.x; script `/tmp/opencode/concepts/final-contrast.mjs` | **0 falhas**: todos os pares de texto ≥ 4,5:1; todos os de controle/foco ≥ 3:1; pares de hover de botão verificados (A 13.45/14.91; B 12.75/15.02; C 14.37/15.59); pares no modo raio-X A verificados |
| Links das fontes e licenças | `curl` HTTP status em 24/12/2026 | Space Grotesk, JetBrains Mono, Fraunces, Atkinson Hyperlegible, Source Serif 4, IBM Plex Mono: Google Fonts, GitHub e arquivo de licença **200** (todos SIL OFL 1.1; API do GitHub confirma `ofl-1.1` para Space Grotesk, Fraunces, Atkinson; os demais têm OFL nos arquivos/LICENSE) |
| Wow A (raio-X) | `test/test-a.cjs` + `test/test-fallbacks.cjs` | `:has()` e `oklch()` suportados; Espaço e clique no label marcam o checkbox; fundo, camada, `attr(data-css)`, scan e reduced motion conforme §4.8; fallback sem `:has()` simulado por remoção das regras: nota de inspeção visível, página completa |
| Wow B (rota) | `test/test-b.cjs` + `test-b2.cjs` | `animation-timeline: view()`/`scroll()`, `linear()` e `offset-path` suportados; avatar 96→228→360→492→624 px em 5 posições; trilha `scale` 1 0→1 1; terrenos ±3%/±4%; sticky constante; reduced motion estático com marcadores; fallback sem scroll-driven (override) completo e legível |
| Wow C (extrato) | `test/test-c.cjs` + `test-fallbacks.cjs` | `::details-content`, `interpolate-size` e `details name` suportados; exclusividade `[true,false,false]`→`[false,true,false]`; transição 148 px/opacity .296 no meio → 238 px/opacity 1 ao fim; reduced motion 0s (após correção da regra específica) e sem animação de carimbo; impressão força as 3 linhas fechadas/abertas visíveis (corpo 173 px) e gera PDF A4 de 1 página; fallback sem `::details-content` alterna nativamente (`[238,59,59]`→`[59,238,59]`) |
| Fatos públicos | Site atual, HTML/CSS, páginas públicas e APIs do GitHub (`curl`, já registrados na auditoria) | Somente os fatos da §2.1; todo o resto é `[TODO: ...]`; nenhum TODO vira link |

**Arquivos de teste e capturas:** todos em `/tmp/opencode/concepts/` (fora do repositório; não commitados): `test/a-xray.html`, `test/b-route.html`, `test/c-extrato.html`, `test/test-*.cjs`, `shots/test-*.png`, `shots/test-c-print.pdf`, `final-contrast.mjs`. Nenhum protótipo do site, HTML ou CSS do repositório foi criado ou alterado nesta etapa.

### 7.2 Checagem dos itens do brief (§2 do `00-brief.md`)

| Item exigido | Onde está |
|---|---|
| Referências pesquisadas (≥10 abertas de verdade, algumas fora do mundo dev), lição concreta, falhas declaradas | §1.1 (rleonardi) e §1.2 (17 abertas + 3 declaradas) |
| Três conceitos com: ideia em uma frase | §3 e §4.1/§5.1/§6.1 |
| Wireframe ASCII desktop e mobile | §4.3, §5.3, §6.3 |
| Paleta em `oklch` | §4.4, §5.4, §6.4 (com hex de fallback e contraste calculado nos dois temas) |
| Tipografia com fontes de licença aberta | §4.5, §5.5, §6.5 (links, licença, fallback, escala em rem) |
| Momento "uau" e como construí-lo em CSS (+ fallback e reduced motion) | §4.8, §5.8, §6.8 (snippets testados no Chrome 159, resultados, fallback, reduced motion) |
| Comportamento com movimento reduzido (versão desenhada) | §4.8/§4.9, §5.8/§5.9, §6.8/§6.9 |
| Riscos | §4.12, §5.12, §6.12 |
| Textos propostos (inglês, 1ª pessoa, `[TODO]`, sem inventar) | §4.7, §5.7, §6.7; páginas de projeto §4.10/§5.10/§6.10; legais §8 |
| Interesses nos três conceitos, integrados à ideia central | A: "Outside the viewport" fora da grade (§4.2/§4.7); B: "Detours" (§5.2/§5.7); C: "Notes to the statement" (§6.2/§6.7) |
| Trajetória nos três | A: "Career log"; B: paradas da rota; C: "Movements" |
| Três públicos na mesma página | §4.2, §5.2, §6.2 (e primeira tela com nome, cargo e contato em 320 px nas §4.3/§4.6, §5.3/§5.6, §6.3/§6.6) |
| Diferentes em estrutura, navegação, tipografia, cor e movimento | Tabela §3.1 e seções 4–6 |
| Páginas legais corrigidas (template, Cloudflare, MStV/DDG, `h1`, data) | §8 |
| Nada de copiar arte, fases ou layout das referências | §1.1 (decisão sobre B), §5.12, §6.12 |

### 7.3 O que não foi verificado (e fica explícito)

- **Layouts 320/1440:** os wireframes, orçamentos de primeira tela e alturas de seção são especificações calculadas; não houve protótipo nesta etapa (a etapa 4 é que os constrói). O implementador deve medir no Chrome em 320×568, 390×844 e 1440×900, nos dois temas, com zoom 200% e texto ampliado 200%.
- **Navegadores diferentes do Chrome 159:** scroll-driven animations em Safari 26/27 e Firefox 159/162, `:has()`, `details name`, `::details-content` e `interpolate-size` só foram testados no Chrome 159; os fallbacks foram simulados removendo/substituindo regras CSS, não em motores reais sem suporte. O `03-tech-stack` §3 registra o suporte declarado; validar em Safari/Firefox na etapa de review.
- **Leitores de tela e axe:** não foram executados nesta etapa (não há protótipo); os contrastes foram calculados, não medidos por axe. A etapa 5 exige axe e teclado.
- **Fontes reais:** os snippets usaram fontes do sistema; o carregamento dos `.woff2` auto-hospedados, o subset e o CLS das fontes serão medidos no protótipo.
- **PDF de impressão com o conteúdo real:** o teste cobriu 3 linhas de exemplo (1 página A4). Com 5 holdings preenchidas, o extrato pode passar de 1 página; validar quebras com `break-inside: avoid` e o rodapé.
- **Conteúdo:** todos os fatos não confirmados permanecem `[TODO: ...]`; nenhum e-mail de teste foi enviado; LinkedIn não foi aberto (bloqueio 999 já registrado na auditoria); a revisão jurídica dos textos da §8 não foi feita.
- **Escolha do conceito:** não foi feita nesta etapa; a recomendação da §10 é uma opinião para orientar a decisão do dono antes dos protótipos.

---

## 8. Textos legais corrigidos (comuns aos três conceitos, para revisão jurídica)

Os textos abaixo estão em inglês, alinhados ao restante do site, e partem do conteúdo atual de `impressum.html` e `datenschutz.html` com as correções da auditoria (`01-audit.md` §5). **Não são aconselhamento jurídico.** Tudo marcado com `[CONFERIR COM FONTE JURÍDICA]` ou `[TODO: ...]` precisa ser validado por advogado/consultor de proteção de dados e/ou confirmado com o dono antes de publicar.

**Regras iguais nos três conceitos:**
- `h1` = título real da página (`Imprint`, `Privacy Policy`), nunca o nome; o nome fica no header/footer.
- Remover as frases de template ("Adjust this section…", "Describe concrete periods…").
- Citar Cloudflare na política, além do GitHub Pages; substituir "§ 55 Abs. 2 RStV" por "§ 18 Abs. 2 MStV" (com a ressalva de aplicabilidade) e o antigo `#tmg` por `id="service-provider"`, citando `§ 5 DDG` conforme revisão jurídica.
- `Last updated: [TODO: data]` visível no topo do Imprint e da Política.
- Mencionar o armazenamento funcional em `localStorage` da chave `theme` (botão de tema). Nenhum dos três conceitos persiste o estado do raio-X, da rota ou do extrato; nenhum usa cookies, analytics ou formulário.
- Links externos com `rel="noopener noreferrer"`; endereço `c/o Block Services` mantido até confirmação do dono.

### 8.1 Impressum (`impressum.html`)

- `<title>Imprint — Gabriel Bahniuk</title>`; `h1`: `Imprint`; hint: `Legal notice under German law (Impressum).`; `Last updated: [TODO: data].`

```html
<h2 id="service-provider">Service provider</h2>
<p>Service provider within the meaning of § 5 DDG [CONFERIR COM FONTE JURÍDICA: confirmar a menção e a aplicabilidade do § 5 DDG]:</p>
<address>
  <strong>Gabriel Dias Bahniuk</strong><br />
  c/o Block Services<br />
  Stuttgarter Str. 106<br />
  70736 Fellbach<br />
  Germany
</address>

<h2 id="contact">Contact</h2>
<p>Email: <a href="mailto:hello@gabrielbahniuk.dev">hello@gabrielbahniuk.dev</a></p>

<h2 id="content-resp">Responsible for content</h2>
<p>
  Responsible for editorial content under § 18 Abs. 2 MStV:
  Gabriel Dias Bahniuk, c/o Block Services, Stuttgarter Str. 106, 70736 Fellbach, Germany.
  [CONFERIR COM FONTE JURÍDICA: confirmar se o § 18 Abs. 2 MStV se aplica a este portfólio
  pessoal; se não houver oferta jornalístico-editorial, avaliar remover esta seção.]
</p>

<h2 id="liability-content">Liability for content</h2>
<p>
  I make every effort to keep the information on this site accurate and up to date. However, I
  cannot guarantee completeness or correctness. Obligations to remove or block the use of
  information under applicable law are unaffected.
</p>

<h2 id="liability-links">Liability for links</h2>
<p>
  This site may contain links to external third-party websites. I have no influence over their
  content. The respective provider or operator is responsible for their content. Linked pages
  were checked for possible legal violations when the links were created; no unlawful content
  was apparent at that time. If you notice an issue with a linked page, please let me know.
</p>

<h2 id="copyright">Copyright</h2>
<p>
  Content and works on this site created by Gabriel Dias Bahniuk are subject to copyright.
  Duplication, processing, or distribution beyond what is permitted by law requires prior
  written consent.
</p>
```

> **Conferir com fonte jurídica:** `§ 5 DDG` (sucessor do `§ 5 TMG`), `§ 18 Abs. 2 MStV` (sucessor do `§ 55 Abs. 2 RStV`), endereço `c/o Block Services` atual e publicável, e se o Impressum precisa de telefone ou de outro dado de contato rápido. O `id="tmg"` some; âncoras antigas para `#tmg` (se houver) não são preservadas.

### 8.2 Política de privacidade (`datenschutz.html`)

- `<title>Privacy Policy — Gabriel Bahniuk</title>`; `h1`: `Privacy Policy`; hint: `Information under the EU General Data Protection Regulation (GDPR) and related rules (Datenschutzerklärung).`; `Last updated: [TODO: data].`

```html
<h2 id="controller">Controller</h2>
<address>
  <strong>Gabriel Dias Bahniuk</strong><br />
  c/o Block Services<br />
  Stuttgarter Str. 106<br />
  70736 Fellbach<br />
  Germany
</address>
<p>Email: <a href="mailto:hello@gabrielbahniuk.dev">hello@gabrielbahniuk.dev</a></p>

<h2 id="hosting">Hosting and delivery</h2>
<p>
  This website is served as static files. Personal data may be processed by the hosting provider
  and the content delivery network when you access the site (e.g. server logs).
</p>
<p>
  <strong>Hosting provider</strong><br />
  This site is hosted with <strong>GitHub Pages</strong>. The infrastructure is operated by
  <strong>GitHub, Inc.</strong> (USA) and, for European users, <strong>GitHub B.V.</strong>
  (Netherlands).<br />
  GitHub B.V., Prins Bernhardplein 200, 1097 JB Amsterdam, The Netherlands<br />
  GitHub, Inc., 88 Colin P. Kelly Jr. St., San Francisco, CA 94107, USA<br />
  Privacy information:
  <a href="https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement" rel="noopener noreferrer">GitHub Privacy Statement</a>
  (covers GitHub services including Pages).
</p>
<p>
  <strong>Content delivery network</strong><br />
  This website is delivered through Cloudflare, which operates a global content delivery network
  and acts as a reverse proxy in front of the hosting provider. Cloudflare may process connection
  data such as your IP address, request metadata, browser/device information, and security or
  error-reporting data (including network error reports) to deliver content, protect against
  abuse, and keep the service reliable.<br />
  Provider: Cloudflare, Inc. [TODO: confirmar entidade contratante, representante na UE e endereço].
  Privacy information:
  <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener noreferrer">Cloudflare Privacy Policy</a>.
</p>

<h2 id="visit-data">Data processed when you visit</h2>
<p>
  When you retrieve pages from this site, the hosting provider (GitHub Pages) and the content
  delivery network (Cloudflare) may temporarily process technical data such as IP address, date
  and time of the request, transferred data volume, requested page, browser/device information,
  and similar log or security data for delivery, security and stable operation. The exact scope
  depends on the respective provider — see their documentation linked above.
</p>

<h2 id="legal-basis">Legal basis</h2>
<p>
  Processing necessary to make this website available is generally based on
  <strong>Article 6(1)(f) GDPR</strong> (legitimate interest in secure, reliable operation and
  abuse prevention), and, where applicable, on <strong>Article 6(1)(b) GDPR</strong> if a
  contract-like relationship exists. If you contact me by email, the data you send is processed
  to handle your request [CONFERIR COM FONTE JURÍDICA: confirmar base legal e prazo de
  armazenamento de e-mails].
</p>

<h2 id="cookies-tracking">Cookies and tracking</h2>
<p>
  This site does not use analytics or marketing trackers, and it sets no cookies.
</p>
<p>
  <strong>Theme preference</strong><br />
  The color theme control is functional. If you use the theme button, your choice (light or dark)
  is stored in your browser's <code>localStorage</code> under the key <code>theme</code> so that it
  persists across pages and visits. This value stays on your device, is not shared with me or with
  third parties, and is not used for tracking. You can delete it at any time by clearing site data
  in your browser. Without JavaScript, no value is stored and the site follows your system
  preference. [CONFERIR COM FONTE JURÍDICA: confirmar a base legal deste armazenamento funcional
  (por exemplo, Art. 6(1)(f) GDPR e/ou § 25 Abs. 2 TDDDG) e a redação aplicável.]
</p>

<h2 id="external-links">External services</h2>
<p>
  Links (e.g. to LinkedIn, GitHub, Scalable Capital, or an employer website) lead to independent
  providers. If you follow those links, their privacy policies apply there.
</p>

<h2 id="retention">Retention</h2>
<p>
  Log data is retained according to the settings and policies of the hosting provider (GitHub)
  and the content delivery network (Cloudflare). [TODO: confirmar com fonte jurídica e com os
  provedores os prazos concretos ou referenciar as políticas de retenção de cada um.]
</p>

<h2 id="rights">Your rights</h2>
<p>If GDPR applies to the processing, you may have rights including:</p>
<ul>
  <li>Access (Art. 15 GDPR)</li>
  <li>Rectification (Art. 16)</li>
  <li>Erasure (“right to be forgotten”, Art. 17)</li>
  <li>Restriction of processing (Art. 18)</li>
  <li>Data portability (Art. 20)</li>
  <li>Objection (Art. 21)</li>
  <li>Withdraw consent where processing is based on consent (Art. 7(3))</li>
  <li>Lodge a complaint with a supervisory authority (Art. 77)</li>
</ul>
<p>Contact me at the email above to exercise these rights where applicable.</p>

<h2 id="changes">Changes</h2>
<p>
  Last updated: [TODO: data]. I may update this policy when the site or hosting setup changes.
  The version on this page applies at the time of your visit.
</p>
```

> **Conferir com fonte jurídica:** entidades aplicáveis da Cloudflare (contratante, representante na UE, DPA, subprocessadores), prazos de retenção, transferências internacionais, menção a Network Error Logging (NEL) e ao script de ofuscação de e-mail (recomendação: **desligar** o Email Obfuscation, T-01, para o `mailto:` funcionar sem JS e remover o script; se desligado, não mencionar o script), base legal do `localStorage.theme` e do § 25 TDDDG, endereço do controlador, autoridade supervisora competente, frases condicionais ("If GDPR applies"), versão em alemão vs. inglês e a menção ao Scalable Capital entre os links externos. Se a Cloudflare for removida da entrega, remover o bloco "Content delivery network" e ajustar "Data processed when you visit". A frase "No analytics, no cookies" do rodapé continua verdadeira em A/B/C porque só há `localStorage.theme`.

### 8.3 Apresentação por conceito

- **A. Raio-X:** página em coluna de 68ch, tokens de papel/tinta, sem interruptor X-ray, botão de tema só com JS; `h1` = título.
- **B. A Travessia:** papel-creme/azul-noite, Fraunces no `h1` e Atkinson no corpo, header mínimo ("← Back to home" + tema), sem palco nem animação de rota.
- **C. O Extrato:** mesma folha tipográfica (Source Serif 4 + IBM Plex Mono), cabeçalho sem "Statement · 2026" (usar "Legal" ou o nome), sem índice numérico e sem carimbos; `@media print` com a paleta clara.

---

## 9. Lista única de perguntas de conteúdo e decisões para o dono

**Identidade e contato**
1. Confirmar e-mail público (`hello@gabrielbahniuk.dev`), LinkedIn (`https://www.linkedin.com/in/gabriel-dias-bahniuk/`), GitHub (`https://github.com/gabrielbahniuk`) e o link do CV em PDF (`[TODO: link do CV em PDF]`).
2. Confirmar se o avatar do `favicon.svg` pode ser usado como imagem do site (em B, como avatar viajante; nos demais, como ícone). Se não, usar o monograma "GB".
3. Cidade atual na Alemanha e cidade de origem no Brasil; ano da mudança; idiomas e níveis.
4. Posso anunciar disponibilidade para freelance/trabalhos? **Até a resposta, nenhum conceito anuncia disponibilidade** (CTAs neutros: "Email me", "Get in touch").
5. Confirmar "Based in Germany" / "Brazil → Germany" como formulação pública (usada nos três conceitos).

**Trajetória**
6. Desde quando estou na Scalable Capital, time/produtos e escopo atual (o que posso dizer publicamente sem informação interna).
7. Empresas anteriores, cargos, períodos e uma linha sobre cada uma; formação; o que eu estava estudando ou construindo quando abri o GitHub em 2014.

**Projetos**
8. Para cada um dos três projetos da Scalable Capital (Overnight Savings Account, Kids' accounts, Transactions Export): qual era o problema, qual foi o meu papel, qual foi o resultado (só números/afirmações que eu possa tornar públicos) e o ano.
9. Kids' accounts: confirmar o nome oficial em inglês e a URL `https://de.scalable.capital/en/kidsaccounts`; confirmar o link público de Overnight (`https://de.scalable.capital/en/newsroom/scalable-overnight`).
10. Transactions Export: confirmar se existe URL pública substituta; se não, decidir entre manter só a página de detalhe (sem link externo) ou remover o projeto dos três conceitos.
11. ISTA EcoTrend Reporter: o que motivou, meu papel, status atual, resultado e ano; confirmar que a descrição pública "ISTA EcoTrend consumption & costs" e o repositório estão corretos.
12. Pocket Guide for Brazilians in Germany: ano, meu papel e o que eu melhoraria; confirmar que o site publicado (`https://gabrielbahniuk.github.io/guia-brasileiros-alemanha/`) é a versão oficial do guia.

**Interesses (fatos que viram copy)**
13. Snowboard: pico(s) ou estação(ões), tipo de terreno/estilo e frequência.
14. Bikes: rota favorita, tipo de pedal e frequência.
15. Academia: rotina e frequência.
16. Livros: título e autor do livro atual e do último que eu recomendaria.
17. Tecnologia: tema ou experimento recente que eu queira mencionar.
18. Viagens: próximo destino e lugar favorito até agora.

**Legal e operação**
19. Data de atualização para `Last updated` das páginas legais e data de emissão do "Statement" em C, se quiser data.
20. Revisão jurídica dos textos da §8: aplicabilidade do `§ 18 Abs. 2 MStV`, menção ao `§ 5 DDG`, endereço `c/o Block Services`, entidades/DPA/prazos da Cloudflare (ou remoção), base legal do `localStorage.theme`, autoridade supervisora e versão em alemão.
21. Confirmar que a Cloudflare continua na entrega e que o Email Obfuscation será desligado (T-01); sem isso, o `mailto:` continua dependendo de JS em produção.
22. Confirmar que nenhum dos três conceitos terá formulário de contato (todos usam `mailto:` e links diretos).

**Decisões de design para a etapa 4**
23. Aprovar o conjunto de fontes auto-hospedadas (Space Grotesk + JetBrains Mono; Fraunces + Atkinson Hyperlegible; Source Serif 4 + IBM Plex Mono) e os subsets latin.
24. Responder aos `[TODO]` acima antes (ou durante) a implementação dos protótipos; até lá, os marcadores ficam visíveis e não viram links.
25. Escolher qual conceito (ou quais) vai para a etapa 4 — ver recomendação abaixo.

---

## 10. Mudanças em relação ao brief, recomendação e próximos passos

### 10.1 O que mudou em relação ao brief (e por quê)

- **B — "currículo jogável" → "rota vertical de altitude".** O brief descrevia um jogo de fases no espírito do currículo interativo do Robby Leonardi e autorizava propor outro formato se a análise indicasse algo melhor. A análise em §1.1 mostrou que o que ainda funciona é a **continuidade visual da rolagem** e que o que envelheceu foi a mecânica dependente de JS, o layout fixo de 980/1200 px, as 135 imagens de fundo e o formato de fases laterais. B mantém um avatar que viaja pela página e um cenário que muda com a rolagem, mas troca fases/plataforma por uma **rota vertical** com paradas em `<details name>`, palco sticky via scroll-driven CSS e um "Summary" sempre visível. Sem arte, fases ou layout copiados; sem preloader; sem JS na animação.
- **A e C foram mantidos como no brief**, com dois reforços: A ganha a camada de inspeção acessível (as anotações também em `<details>`, não só em `attr()`), e C ganha a garantia de impressão que **abre os `<details>` fechados** via CSS, transformando o extrato em CV A4.
- **Formulário de contato removido nos três:** contato por `mailto:` e links diretos, o que elimina o problema de campos sem rótulo da referência e a dependência do script de ofuscação da Cloudflare; a auditoria já recomenda desligar o Email Obfuscation.
- **Interesses integrados à ideia central** em vez de lista de hobbies: A = "Outside the viewport" (a única parte fora da grade); B = "Detours" (traços fora da rota); C = "Notes to the statement" (notas de rodapé do extrato).
- **Textos legais** já corrigidos na §8 para os três conceitos (Cloudflare, MStV/DDG, remoção de frases de template, `h1` correto, data `[TODO]`, menção ao `localStorage.theme`).

### 10.2 Recomendação para escolher antes da etapa 4

- **1ª escolha: A. Raio-X.** É o que melhor equilibra identidade, clareza em 10 segundos, acessibilidade, performance e manutenção; o "uau" (abrir o DevTools e encontrar uma grade e anotações verdadeiras) é exatamente o que o dono descreveu como objetivo, e o risco de implementação é o menor dos três. Também é o que mais diretamente demonstra a especialidade em front-end/regulados sem depender de ilustração.
- **2ª escolha: C. O Extrato.** Quase tão seguro quanto A, com personalidade forte e um diferencial raro (impressão A4 impecável). O esforço extra está no polimento de impressão e no cuidado para o humor não virar números/status inventados.
- **3ª escolha: B. A Travessia.** É o mais memorável e o mais próximo da inspiração declarada, mas o de maior custo de acabamento e risco (palco, câmera, avatar, performance, responsividade do mapa). Vale se a prioridade for impacto visual e houver apetite para iterar no protótipo.

Nenhuma escolha foi feita nesta etapa: a decisão é do dono após ler este documento, e os protótipos da etapa 4 só começam depois dela.

### 10.3 Estado da entrega

- Branch: `t3/redesign-concepts-doc` (base `c9b4210`, branch local; sem push, PR ou merge).
- Único arquivo criado/alterado: `docs/redesign/02-concepts.md`.
- Bloqueios: nenhum bloqueio técnico. Permanecem como pendências de conteúdo os `[TODO: ...]` da §2.2/§9 e a revisão jurídica da §8; nenhum deles impede a escolha do conceito, mas todos devem ser resolvidos antes de publicar os textos.
