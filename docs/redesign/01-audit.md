# 01 — Análise do site atual

- **Base analisada:** `8690446` (branch atual `t3/redesign-audit-research`; código do site igual a `3764beb`)
- **Data da análise:** 24/12/2026
- **Site de produção testado:** <https://gabrielbahniuk.dev/>
- **Escopo:** Etapa 1 (Análise) de `docs/redesign/00-brief.md`. Nenhum HTML, CSS ou arquivo fora de `docs/redesign/` foi alterado.
- **Páginas:** `index.html`, `impressum.html`, `datenschutz.html`; CSS em `styles.css`; único asset visual `favicon.svg`.

Este documento cobre UI, UX, estética, acessibilidade, conteúdo, textos legais, performance, SEO e configuração técnica observável. Cada achado traz **severidade**, **escopo** (`vale para qualquer redesign` ou `só no layout atual`), **local**, **evidência** (arquivo:linha, medida ou screenshot) e **correção proposta**. Fatos não verificáveis estão declarados como não verificados.

---

## 1. Resumo executivo

O site é tecnicamente enxuto e rápido (3 arquivos locais, ~17 KB sem compressão, zero JS próprio, zero cookies, FCP/LCP de 324 ms em produção), com HTML semântico básico correto, skip link funcional, foco visível, `prefers-reduced-motion` respeitado e tema claro/escuro funcionando só com CSS — inclusive sem JS.

Os problemas que mais pesam hoje:

1. **Conteúdo insuficiente para a promessa de portfólio:** 2 dos 3 links de "Work" dão 404, projetos são só nomes em pills sem problema/papel/resultado, o About é uma frase abstrata e não há trajetória, stack, localização, idiomas nem CV. Um recrutador entende "quem" e "onde trabalha", mas não "o que fez" nem "como falar" na primeira tela em mobile.
2. **Conformidade legal:** a política de privacidade publica duas instruções de template; não menciona a Cloudflare, que está ativa na entrega (headers, script e robots.txt); o Impressum cita `§ 55 Abs. 2 RStV` e o id `#tmg`, anteriores ao MStV/DDG; e a seção de cookies descreve de forma imprecisa um estado de tema que não é armazenado em lugar nenhum.
3. **Acessibilidade WCAG AA:** todos os links no tema claro têm contraste **3,33:1** (visitados **4,00:1**) por causa de `opacity: .8` — axe acusa 6/8/9 nós no claro em index/impressum/datenschutz. Além disso: fontes em `px` ignoram o tamanho configurado no navegador (h2 de seção = 11 px), headings das páginas legais invertidos (h1 é o nome), toggle fora de landmark (`region`) e pills com fronteira de 1,14–1,65:1 (WCAG 1.4.11).
4. **Produção quebrada sem JS e sem HTTPS obrigatório:** o Cloudflare reescreve todos os `mailto:` para `/cdn-cgi/l/email-protection#...` (404 quando clicado sem JS, com "[email protected]" visível nas páginas legais) e `http://gabrielbahniuk.dev/` responde 200 em texto puro, sem redirecionar para HTTPS; também faltam headers de segurança.
5. **SEO/social incompletos:** home com `<title>` só "Gabriel Bahniuk", sem `og:image`/`twitter:image`, sem `sitemap.xml` (404), sem JSON-LD (`Person`), robots.txt gerido pela Cloudflare sem `Sitemap`.
6. **Estética/UX:** coluna única de 624 px úteis em 1440 px (43% da largura), hierarquia plana, tipografia de sistema que muda conforme o SO, pills que parecem chips estáticos, toggle flutuante isolado e contato só no rodapé (fora da primeira tela em 320 px).

O único achado classificado como **Crítico** é o texto de template publicado na política de privacidade, que exige correção imediata. As correções para aplicar já no site atual estão na seção 8; as perguntas para o dono estão na seção 9.

### Legenda

| Severidade | Significado |
|---|---|
| **Crítica** | Risco legal/compliance direto ou função principal comprometida; corrigir imediatamente, antes de qualquer redesign. |
| **Alta** | Problema sério que afeta usuários reais, requisito WCAG AA, conteúdo principal ou segurança/privacidade. |
| **Média** | Afeta experiência, percepção de qualidade, SEO ou manutenção de forma relevante, mas contornável. |
| **Baixa** | Polimento, consistência ou oportunidade de melhoria. |

| Escopo | Significado |
|---|---|
| `vale para qualquer redesign` | Requisito ou princípio que precisa ser verdadeiro em qualquer versão futura (e, quando indicado, também no site atual). |
| `só no layout atual` | Diz respeito à estrutura/visual específicos de hoje e será naturalmente substituído pelo redesign. |

---

## 2. Método, ferramentas e evidências

- **Chrome:** `/usr/bin/google-chrome` 159.0.8154.112, headless, controlado via CDP com `playwright-core` 1.66.1 (instalado só em `/tmp/opencode/audit`, fora do repo).
- **Servidor local:** `python3 -m http.server 8123 --bind 127.0.0.1` na raiz do checkout.
- **Viewports:** 320×800, 768×1024, 1440×900, com `colorScheme` `light` e `dark` (via emulação de mídia/CDP; sem janela real do Chrome).
- **Screenshots full-page:** 18 imagens (3 páginas × 3 larguras × 2 temas) + 6 viewports da home (`*-viewport.png`), mais 3 capturas de produção (2 da home e 1 das páginas legais com JS desligado). Todas em `docs/redesign/screenshots/current/`; metadados de dimensões/overflow em `docs/redesign/screenshots/current/capture-report.json`. As 18 imagens full-page obrigatórias foram abertas e inspecionadas visualmente, além das capturas de produção e do viewport mobile da home.
- **axe-core:** 4.14.1 injetado via Playwright, regras `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` e `best-practice`, nas 3 páginas × 2 temas × larguras 320 e 1440 (12 execuções; resultados iguais entre 320/1440).
- **Teclado:** navegação por `Tab`/`Shift+Tab`/`Enter`/`Space` nas 3 páginas; registro de foco, outline, ordem e ativação do skip link e do toggle.
- **Contraste:** cálculo WCAG a partir dos valores computados de `color`, `background-color` e `opacity` (incluindo composição de `opacity` sobre o fundo e estado `:visited`; axe não testa `:visited`).
- **Preferência de fonte do navegador:** CDP `Page.setFontSizes({ standard: 32, fixed: 26 })` com comparação dos tamanhos computados.
- **Outros:** `Page.setFontSizes`, `CSS.getPlatformFontsForNode` (fontes realmente renderizadas), emulação `prefers-reduced-motion`, viewport 320 com injeção de espaçamento de texto (WCAG 1.4.12), teste com JS desligado no local e na produção.
- **Produção:** `curl` (status, headers, HTML, `robots.txt`, `sitemap.xml`, 404), Playwright com e sem JS (requests, tamanhos, FCP/LCP/TTFB/CLS, cookies/storage, href dos e-mails), GitHub API pública para metadados dos dois repos citados.
- **Validação HTML:** `html-validate` 11.30.0 local (configuração recomendada, com a regra estilística `void-style` desligada).
- **Limitações do ambiente:** os screenshots refletem fontes de fallback do Linux (ver U-05): o `h1` renderizou em **Liberation Serif** e o corpo em **DejaVu Sans**, não nas fontes de macOS/iOS/Windows. Não foi executado Lighthouse; as métricas de performance são medições próprias via Playwright/CDP sem throttling de rede. Nenhum dado pessoal do dono foi enviado a serviços externos.

### Inventário de screenshots

| Página | 320 claro/escuro | 768 claro/escuro | 1440 claro/escuro |
|---|---|---|---|
| Home | `index-320-light.png`, `index-320-dark.png` | `index-768-light.png`, `index-768-dark.png` | `index-1440-light.png`, `index-1440-dark.png` |
| Impressum | `impressum-320-light.png`, `impressum-320-dark.png` | `impressum-768-light.png`, `impressum-768-dark.png` | `impressum-1440-light.png`, `impressum-1440-dark.png` |
| Datenschutz | `datenschutz-320-light.png`, `datenschutz-320-dark.png` | `datenschutz-768-light.png`, `datenschutz-768-dark.png` | `datenschutz-1440-light.png`, `datenschutz-1440-dark.png` |

Extras: `index-{320,768,1440}-{light,dark}-viewport.png` (primeira tela da home), `production-index-1440-light.png`, `production-index-320-dark.png`, `production-impressum-1440-light-nojs.png`, `capture-report.json`.

Dimensões registradas (full-page): home 1243 px em 320 / 1024 px em 768 / 900 px em 1440; impressum 2161 / 1371 / 1386 px; datenschutz 4076 / 2474 / 2489 px. Em todas as 18 combinações, `scrollWidth === innerWidth` (sem rolagem horizontal).

---

## 3. Confirmação do que já estava no brief

| Item do brief | Status em 24/12/2026 | Evidência principal |
|---|---|---|
| Kids Depots e Transactions Export dão 404 | **Confirmado** | `curl -L` → 404 nas duas URLs de `index.html:67,70`; Overnight → 200. `https://de.scalable.capital/en/kidsaccounts` → 200, título "Scalable Kids’ accounts \| Scalable Capital". Nenhum substituto verificado para Transactions Export. |
| Projetos são só nomes em pills | **Confirmado** | `index.html:60-85`; screenshots `index-1440-light.png`, `index-320-light.png`. |
| About abstrato; sem trajetória, stack, localização, idiomas, CV | **Confirmado** | `index.html:53-58`, `43-48`; nenhum outro conteúdo no repo. |
| "Pocket Guide for brazilians" e site publicado | **Confirmado** | `index.html:82` com "brazilians" minúsculo; repo aponta `homepage` para `https://gabrielbahniuk.github.io/guia-brasileiros-alemanha/` (`has_pages: true`), que responde 200 com título "Guia rápido para brasileiros na Alemanha". |
| "Kids Depots" mistura inglês/alemão; Scalable usa "Kids’ accounts" | **Confirmado** | Página EN candidate `/en/kidsaccounts` com título "Scalable Kids’ accounts". |
| Instruções de template publicadas na política | **Confirmado** | `datenschutz.html:85-86` e `104-105`; visível em `datenschutz-1440-light.png`. |
| Cloudflare não citada na política | **Confirmado** | Headers `server: cloudflare`, `cf-ray`, `cf-cache-status`, `report-to: https://a.nel.cloudflare.com/...`; script `/cdn-cgi/scripts/.../email-decode.min.js`; robots.txt com "Cloudflare Managed Content". Política só cita GitHub Pages (`datenschutz.html:58-72`). |
| Impressum cita RStV e id `#tmg` | **Confirmado** | `impressum.html:59` (`§ 55 Abs. 2 RStV`), `impressum.html:45` (`id="tmg"`). |
| Links no tema claro com contraste ~3,3:1 (visitados ~4,0:1) | **Confirmado com números** | axe: 3,33:1 em 6/8/9 nós (index/impressum/datenschutz); cálculo: 3,33:1 em repouso, 4,00:1 visitado, 6,80:1 hover (opacity 1). |
| Fontes em `px` ignorem configuração do navegador; títulos 11 px | **Confirmado** | CDP com padrão 32 px: root 32 px, body 17 px, h1 44 px, h2 11 px, link 14 px (`styles.css:38-44`). |
| Tema se perde ao navegar; rótulo não informa estado atual | **Confirmado** | Após alternar na home, navegar para `impressum.html` zera `checked` e volta ao fundo claro (local e produção). Snapshot ARIA: `checkbox "Invert color theme compared to system setting" [checked]`. |
| Legal: `h1` é o nome e título real é `h2` | **Confirmado** | `impressum.html:37,42`; `datenschutz.html:37,42`; outline computado e screenshots. |
| Cloudflare reescreve `mailto:`; sem JS não funciona | **Confirmado e ampliado** | Produção reescreve os 4 e-mails das 3 páginas para `/cdn-cgi/l/email-protection#...`; sem JS o destino responde 404 e as páginas legais exibem `[email protected]` (`production-impressum-1440-light-nojs.png`). |
| Faltam `og:image`, sitemap, `Person`; `<title>` da home é só o nome | **Confirmado** | 0 `og:image`/`twitter:image`/JSON-LD nas 3 páginas; `/sitemap.xml` → 404; `/robots.txt` → 200 gerido pela Cloudflare sem `Sitemap`; `<title>Gabriel Bahniuk</title>` (15 caracteres). |
| Deploy direto da `main`/raiz, sem build | **Confirmado localmente; configuração do Pages não verificável daqui** | Sem `.github/workflows`, arquivos estáticos na raiz; produção serve GitHub Pages atrás da Cloudflare. |
| **Novo:** HTTP sem redirect para HTTPS e headers de segurança ausentes | **Confirmado** | `http://gabrielbahniuk.dev/` → 200 em texto puro; `http://www...` → 301 para `http://gabrielbahniuk.dev/`; sem HSTS/CSP/X-Content-Type-Options/Referrer-Policy/Permissions-Policy. |
| **Novo:** `robots.txt` é conteúdo gerido pela Cloudflare | **Confirmado** | 200 com comentário "Cloudflare Managed Content", `Allow: /`, bloqueios de bots de IA, sem `Sitemap`. |

---

## 4. Achados

### 4.1 Conteúdo e copy

#### C-01 — Dois dos três links de "Work" estão quebrados (404)
- **Severidade:** Alta
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:67` (Kids Depots), `index.html:70` (Transactions Export)
- **Evidência:** Em 24/12/2026, `GET` com redirect: `/newsroom/kinderdepots-fruehstart-rente` → **404**; `/produkt-news/transaktionen-exportieren` → **404**; `/en/newsroom/scalable-overnight` → 200. Candidato para o primeiro: `https://de.scalable.capital/en/kidsaccounts` → 200 (`<title>Scalable Kids’ accounts | Scalable Capital</title>`). Para o segundo não foi verificado nenhum substituto público. Evidência visual: `index-1440-light.png` (pills "Kids Depots" e "Transactions Export").
- **Correção:** Trocar o link de Kids Depots pelo candidato `/en/kidsaccounts` (confirmar com o dono se é a página oficial atual e qual o nome EN). Remover "Transactions Export" ou apontar para URL pública válida quando o dono fornecer. Adicionar verificação automática de links no CI (com allowlist para o LinkedIn, que responde 999 a `curl`).

#### C-02 — Projetos são só nomes; não dizem problema, papel nem resultado
- **Severidade:** Alta
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:60-85`; screenshots `index-1440-light.png`, `index-320-light.png`
- **Evidência:** Os 5 itens de "Work" e "Experiments" são apenas links com nome em pills. Não há descrição do que era o produto, qual foi o papel do Gabriel, stack, período, resultado ou métrica. Um recrutador entende "Senior Software Engineer, Currently at Scalable Capital", mas não consegue citar uma entrega ou impacto em 10 segundos.
- **Correção:** Transformar cada projeto em um bloco/estudo de caso com **problema → papel → stack/escopo → resultado** (métricas ou fatos só confirmados pelo dono; usar `[TODO: ...]` no protótipo). Começar pelos 3 projetos da Scalable e pelos 2 side projects; levar o detalhamento para páginas próprias se necessário.

#### C-03 — About abstrato e ausência de fatos de carreira
- **Severidade:** Alta
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:43-48` e `53-58`
- **Evidência:** About = "Focus on clarity, simplicity, and compliance across high-traffic and highly regulated journeys." O restante da página só informa cargo atual e empresa atual. Não há empresas anteriores, datas, trajetória, stack/tecnologias, localização/fuso, idiomas, formação ou link para CV. (O Impressum tem endereço em Fellbach, mas não há declaração de localização profissional na home.)
- **Correção:** Bio concreta em primeira pessoa com trajetória (empresas/datas quando confirmadas), stack real, localização/fuso, idiomas e link de CV. Nada deve ser inventado: usar `[TODO: ...]` e a lista de perguntas da seção 9.

#### C-04 — "Pocket Guide for brazilians in Germany": capitalização e link para o repo em vez do site publicado
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:82`
- **Evidência:** Texto com "brazilians" minúsculo. O `href` aponta para `https://github.com/gabrielbahniuk/guia-brasileiros-alemanha`; a API pública do GitHub mostra `homepage: "https://gabrielbahniuk.github.io/guia-brasileiros-alemanha/"` e `has_pages: true`; o site publicado responde 200 e tem título "Guia rápido para brasileiros na Alemanha".
- **Correção:** Corrigir para "Pocket Guide for Brazilians in Germany" e linkar para o guia publicado (opcionalmente oferecendo também o código no GitHub). Confirmar com o dono qual é o título/casing oficial e se o guia é projeto/ferramenta e não "experimento".

#### C-05 — "Kids Depots" mistura inglês e alemão
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:67`
- **Evidência:** O nome em inglês "Kids Depots" deriva do alemão "Kinderdepots"; a página EN da Scalable usa "Scalable Kids’ accounts" (título 200 em `/en/kidsaccounts`).
- **Correção:** Padronizar para "Kids’ accounts" (ou o nome oficial em inglês confirmado pelo dono) alinhado à URL C-01.

#### C-06 — Contato só no rodapé e fora da primeira tela em 320 px
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:88-105`; `styles.css:398-440`; `index-320-light.png`, `index-320-light-viewport.png`
- **Evidência:** Home em 320 px tem 1243 px de altura; na janela de 320×800 o rodapé com Email/LinkedIn/GitHub fica abaixo da dobra (o screenshot de viewport termina em "Experiments"). Não há CTA de contato no header nem no main. Em 1440 px o rodapé aparece na primeira tela, mas discreto e em 14 px.
- **Correção:** Incluir um convite claro de contato na primeira tela (email e/ou LinkedIn) e repetir no rodapé; usar `mailto:` funcional (ver T-01). Confirmar antes se pode anunciar disponibilidade para freelance (brief).

#### C-07 — Taxonomia "Experiments" e falta de descrição dos side projects
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:75-85`
- **Evidência:** A seção agrupa sob "Experiments": **ISTA EcoTrend Reporter** (repo API: descrição "ISTA EcoTrend consumption & costs", Python, criado em 2026-04-30, `homepage` vazio, `has_pages: false`) e **Pocket Guide** (repo de 2019, `homepage` aponta para o site publicado, `has_pages: true`). O guia é um produto publicado, não um experimento; ISTA pode ser ferramenta/projeto real. Nenhum tem descrição na página.
- **Correção:** Renomear a seção ("Side projects", "Tools & guides" ou similar, a decidir com o dono), dar uma linha de descrição por item e avaliar separar guia publicado de experimento. Verificar com o dono se ISTA tem demo ou se é só repo.

---

### 4.2 UI, UX e estética

#### U-01 — Coluna única estreita com muito espaço vazio em telas largas
- **Severidade:** Média
- **Escopo:** `só no layout atual`
- **Local:** `styles.css:36` (`--measure-max: 672px`), `styles.css:192-201`; screenshots `index-1440-light.png`, `index-1440-dark.png`, `index-768-light.png`
- **Evidência:** `body` tem `max-width: 672px` com `padding: 48px 24px 64px` → 624 px úteis. Em 1440 px isso ocupa 43% da largura, com ~408 px de margem de cada lado. O conteúdo termina por volta de y≈692 px; a página inteira cabe na primeira tela, com grande área vazia. Sensação de README/rascunho, não de portfólio autoral.
- **Correção:** O redesign deve substituir a coluna genérica por composição com identidade (direções A/B/C do brief), usando melhor o espaço em desktop sem abandonar uma medida confortável de leitura nos textos longos. Não é só alargar a coluna.

#### U-02 — Hierarquia visual plana e títulos de seção minúsculos (11 px)
- **Severidade:** Média
- **Escopo:** `só no layout atual`
- **Local:** `styles.css:38`, `styles.css:218-259`; screenshots `index-1440-light.png`, `index-320-light.png`, páginas legais
- **Evidência:** h1 44 px serif; intro 18 px; corpo 17 px; h2 "About/Work/Experiments" 11 px uppercase com `letter-spacing: .12em` e cor muted; pills 14 px; rodapé 14 px muted. Work e Experiments têm exatamente o mesmo peso visual; nenhum projeto ou CTA se destaca. Nas páginas legais o título real ("Imprint"/"Privacy policy", 32 px) é menor que o nome no h1 (44 px).
- **Correção:** Escala tipográfica com saltos claros e títulos de seção legíveis (≥14 px ou tratamento editorial forte); diferenciar projetos de links secundários e destacar contato; no redesign, construir hierarquia própria.

#### U-03 — Pills parecem chips estáticos, não links
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `styles.css:300-347`; screenshots `index-320-light.png`, `index-1440-light.png`, `index-1440-dark.png`
- **Evidência:** `a.pill` usa `text-decoration: none`, cor de texto igual ao corpo (`color: var(--fg)`), fundo/borda com contraste muito baixo contra a página (1,14–1,29:1 no claro; 1,22–1,65:1 no escuro) e `:visited` idêntico ao não visitado (sem distinção de visitado). O hover muda pouco o fundo. Sem ícone de link externo, seta ou sublinhado, a forma sugere tag/chip informativo. O detalhamento WCAG 1.4.11 está em A-06.
- **Correção:** Dar affordance inequívoca de link: sublinhado, seta/ícone externo, ou botão com contorno/fundo ≥3:1 contra o fundo da página; manter foco visível e considerar estado visitado. Regra para qualquer redesign: não usar cápsula decorativa como único sinal de interatividade.

#### U-04 — Toggle de tema flutuante e isolado, só com ícone
- **Severidade:** Baixa
- **Escopo:** `só no layout atual` (posição); estado acessível em A-02
- **Local:** `styles.css:442-463`; `index.html:29-39`; `index-1440-light.png`, `index-320-light.png`
- **Evidência:** `.theme-bar` é `position: fixed; top: 16px; right: 16px`. Em 1440 px, o botão fica em x=1380–1424 enquanto a coluna de conteúdo termina em x=1032 — visualmente descolado. Em 320 px fica em x=260–304, e o texto do h1 (não a caixa) termina em x≈244,7: há ~15 px de folga, sem sobreposição real. O controle tem apenas ícone (☾/☀), sem rótulo visível; alvo 44×44 está correto.
- **Correção:** Integrar o seletor de tema ao header ou rodapé (ou dar rótulo visível) e evitar flutuar isolado em telas largas; manter alvo ≥44 px. A semântica/estado do controle é tratada em A-02.

#### U-05 — Tipografia genérica e dependente do sistema operacional
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `styles.css:3-4`, `218-225`; `favicon.svg` (único ativo de marca)
- **Evidência:** `--serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`; `--font: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Com CDP `CSS.getPlatformFontsForNode` neste Linux, o h1 renderizou em **Liberation Serif** e o corpo em **DejaVu Sans** — ou seja, os screenshots não mostram a mesma fonte que macOS/iOS/Windows. Sem fontes próprias, a identidade visual varia por plataforma e fica genérica.
- **Correção:** No redesign, escolher fontes de licença aberta e auto-hospedar (woff2, subset, `font-display: swap`, preload apenas do essencial), sem CDNs de terceiros (GDPR + performance). Se optar por stack de sistema, que seja decisão deliberada e testada nos três SOs.

#### U-06 — Nenhum elemento visual/identidade na página além do favicon
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html` (sem `<img>`, `<svg>` ou canvas), `favicon.svg`
- **Evidência:** O único ativo visual do repo é o favicon SVG com avatar pixel (loiro, óculos, camiseta azul), que não aparece na página. Os screenshots mostram uma página 100% textual. Para um portfólio com foco em front-end, falta oportunidade de mostrar ofício visual.
- **Correção:** Aproveitar o avatar/marca ou criar composição visual própria nos conceitos; confirmar com o dono se o avatar pixel pode ser usado como identidade e se há foto/outros assets.

#### U-07 — Rodapé mobile longo (links empilhados) e ritmo apertado no rodapé
- **Severidade:** Baixa
- **Escopo:** `só no layout atual`
- **Local:** `styles.css:398-440`; `index-320-light.png`
- **Evidência:** Em `max-width: 480px`, `.footer-links` vira coluna com 6 links (LinkedIn, GitHub, Email, Imprint, Privacy policy e, nas legais, Home), cada um com `min-height: 44px` e gap de 8 px, gerando ~260 px só de rodapé. Os alvos de toque são bons (44 px), mas a página em 320 px chega a 1243 px na home e 4076 px no datenschutz, com um bloco final desproporcional.
- **Correção:** No layout atual, usar grade de 2 colunas ou links inline com área de toque adequada; no redesign, desenhar rodapé compacto e intencional que quebre bem em 320 px.

---

### 4.3 Acessibilidade

#### Resultados reais de axe-core (4.14.1) — 24/12/2026

Configuração: regras `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`. Resultados idênticos em 320 e 1440.

| Página | Tema claro (violações / passes) | Tema escuro (violações / passes) |
|---|---|---|
| `index.html` | 2 violações: `color-contrast` (6 nós, 3,33:1), `region` (1) / 35 passes | 1 violação: `region` (1) / 35 passes |
| `impressum.html` | 2 violações: `color-contrast` (8 nós, 3,33:1), `region` (1) / 37 passes | 1 violação: `region` (1) / 37 passes |
| `datenschutz.html` | 2 violações: `color-contrast` (9 nós, 3,33:1), `region` (1) / 38 passes | 1 violação: `region` (1) / 38 passes |

- `color-contrast` (impacto **serious**): todos os links apontados com foreground `#708cac` sobre `#fafafa` (3,33:1); inclui "Scalable Capital", rodapé, "← Back to home", e-mail e links das páginas legais. No escuro, 0 violações de contraste.
- `region` (impacto **moderate**): `#invert-theme` não está contido em landmark, nas 3 páginas e nos 2 temas.
- `incomplete`: vazio em todas as execuções.
- Confirmação manual de contraste (não coberto pelo axe):

| Elemento / estado | Claro | Escuro | Mínimo |
|---|---:|---:|---:|
| Texto normal (`--fg` sobre `--bg`) | 16,67:1 | 15,86:1 | 4,5:1 |
| Texto muted | 6,41:1 | 7,43:1 | 4,5:1 |
| Link em repouso (opacity 0,8) | **3,33:1** | 10,46:1 | 4,5:1 |
| Link com cor cheia (sem opacity) | 4,86:1 | 16,05:1 | 4,5:1 |
| Link visitado (opacity 0,8) | **4,00:1** | 10,09:1 | 4,5:1 |
| Link visitado (cor cheia) | 6,34:1 | 15,49:1 | 4,5:1 |
| Link hover (opacity 1) | 6,80:1 | 17,91:1 | 4,5:1 |
| Foco (`--focus-ring` sobre `--bg`) | 4,86:1 | 11,76:1 | 3:1 (não-texto) |
| Fundo do pill vs fundo da página | **1,14:1** | **1,22:1** | 3:1 (1.4.11) |
| Borda do pill vs fundo da página | **1,29:1** | **1,65:1** | 3:1 (1.4.11) |
| Fundo do pill em hover vs fundo | **1,26:1** | **1,38:1** | 3:1 (1.4.11) |
| Texto do pill vs fundo do pill | 14,60:1 | 12,98:1 | 4,5:1 |

#### Resultados reais de teclado — 24/12/2026

- **Ordem na home:** Skip link → toggle (`#invert-theme`) → "Scalable Capital" → "Overnight Savings Account" → "Kids Depots" → "Transactions Export" → "ISTA EcoTrend Reporter" → "Pocket Guide for brazilians in Germany" → rodapé (LinkedIn → GitHub → Email → Imprint → Privacy policy). Sem armadilha de foco.
- **Ordem nas legais:** Skip link → toggle → "← Back to home" → e-mail inline → (na privacidade: GitHub Privacy Statement) → rodapé. Sem armadilha.
- **Foco visível:** todos os links focados exibem `outline: solid 2px rgb(77, 113, 153)` (claro) / `rgb(184, 206, 245)` (escuro); o toggle foca o label 44×44 via `#invert-theme:focus-visible + .theme-toggle-label` com o mesmo outline. Todos os focáveis têm indicador visível.
- **Skip link:** primeiro `Tab` mostra "Skip to main content" em (16, 16, 199×40), contraste/opacidade final 1 (`opacity` em transição 0,82 no instante da captura) e outline 2 px. `Enter` muda `location.hash` para `#main`; `document.activeElement` fica em `BODY` (o `<main>` não tem `tabindex="-1"`), e o próximo `Tab` já vai para o primeiro link do conteúdo ("Overnight Savings Account") — o bypass funciona, sem foco visível no destino (ver A-07).
- **Toggle:** `Space` alterna `checked` de `false` → `true`, `color-scheme` de `light dark` → `dark only`, fundo de `rgb(250, 250, 250)` → `rgb(18, 18, 18)` e ícone `☾` → `☀`. Porém navegar para `impressum.html` zera o estado (A-02).
- **Reduced motion:** com `prefers-reduced-motion: reduce`, `transition-duration` dos links e pills computa `0s`.
- **Text spacing (WCAG 1.4.12):** com `line-height: 1.5`, `letter-spacing: .12em`, `word-spacing: .16em` e `p { margin-bottom: 2em }` injetados, não há overflow horizontal em 1440 nem em 320.
- **Reflow (320 px):** sem rolagem horizontal em nenhuma das 18 combinações; 320 px equivalente a 400% em 1280 px.
- **Alvos de toque:** toggle 44×44, links do rodapé 44 px de altura, pills 36 px de altura (acima do mínimo 24 px da WCAG 2.5.8; ver A-08).

#### A-01 — Contraste dos links no tema claro abaixo de AA (3,33:1; visitados 4,00:1)
- **Severidade:** Alta
- **Escopo:** `vale para qualquer redesign`
- **Local:** `styles.css:62` (`--link-rest-opacity: 0.80`), `styles.css:265-289` (`a { opacity: var(--link-rest-opacity) }`); todas as páginas
- **Evidência:** axe-core: `color-contrast` serious no tema claro em `index.html` (6 nós), `impressum.html` (8 nós) e `datenschutz.html` (9 nós), todos 3,33:1 (`#708cac` sobre `#fafafa`); 0 no tema escuro. Cálculo manual: repouso 3,33:1, visitado 4,00:1, hover 6,80:1; sem opacity, repouso 4,86:1 e visitado 6,34:1. Mínimo AA para texto normal é 4,5:1. Os links do rodapé e o link "Scalable Capital" em `index-1440-light.png` aparecem visivelmente lavados.
- **Correção:** Remover `opacity` dos links (usar cores de token que já passem: `#4d7199` = 4,86:1 e `#5f5688` = 6,34:1 no claro; manter hover ≥4,5:1) ou escurecer os tokens até todos os estados passarem 4,5:1 com a opacidade. Reexecutar axe e o cálculo de visitado. **Corrigir já no site atual.**

#### A-02 — Toggle de tema não informa estado atual, não persiste e não atualiza `theme-color`
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:29-39`, `impressum.html:23-33`, `datenschutz.html:23-33`, `styles.css:79-89`, `442-508`; `meta theme-color` em `index.html:21-22`, `impressum.html:15-16`, `datenschutz.html:15-16`
- **Evidência:** Snapshot ARIA do toggle: `checkbox "Invert color theme compared to system setting" [checked]` — o nome é estático, não diz se o tema atual é claro ou escuro, e o ícone é `aria-hidden`. Após alternar na home (fundo escuro) e clicar em "Imprint", a página nova abre com `checked=false` e `rgb(250, 250, 250)`; o mesmo ocorreu em produção (`prodThemeAfterNav`). `cookies=[]`, `localStorage=[]`, `sessionStorage=[]`: não há persistência alguma. O `meta name="theme-color"` tem apenas media queries de `prefers-color-scheme`, então continua `#fafafa` no sistema claro mesmo quando o usuário força o tema escuro na página.
- **Correção:** Usar um controle com estado atual acessível (ex.: `<button aria-pressed>` ou switch com rótulo "Dark theme" atualizado; texto visível ou `aria-label` dinâmico), persistir a escolha em `localStorage` (poucas linhas de JS; manter o fallback CSS-only sem JS, que hoje funciona), aplicar `data-theme` cedo no `<head>` para evitar flash e atualizar `meta theme-color`. Se `localStorage` for adicionado, refletir na política de privacidade (ver L-04). **Vale para qualquer redesign**; corrigir também no atual.

#### A-03 — Tamanhos de fonte em `px` ignoram a preferência do navegador; h2 de seção = 11 px
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `styles.css:38-44` e usos em `197`, `221`, `228`, `234`, `253`, `324`, `400`
- **Evidência:** Com CDP `Page.setFontSizes({ standard: 32 })`, `document.documentElement` fica com 32 px, mas os elementos computam: body 17 px, h1 44 px, h2 11 px, intro 18 px, link 14 px — nada mudou. `--font-size-overline: 11px` é usado nos títulos de seção (uppercase + `letter-spacing: .12em`), abaixo de 12 px e pouco legível.
- **Correção:** Expressar a escala em `rem` (ex.: body `1.0625rem`, h1 `clamp(2rem, 5vw, 2.75rem)`, overline mínimo `0.875rem` ou tratamento alternativo) e testar com o tamanho padrão do navegador em 32 px/200% de zoom. **Vale para qualquer redesign**; corrigir já no atual.

#### A-04 — Hierarquia de headings invertida nas páginas legais
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `impressum.html:37,42,45...`; `datenschutz.html:37,42,48...`; `styles.css:358-380`
- **Evidência:** O `h1` das duas páginas é "Gabriel Bahniuk" (44 px) e o título real "Imprint"/"Privacy policy" é `h2.legal-page-title` (32 px); todas as seções também são `h2` (11 px). O outline computado mostra h1 (nome) → h2 (título) → h2 (seções) no mesmo nível hierárquico. Em leitor de tela, o título do documento é o nome, não a página.
- **Correção:** `h1` = título real da página; nome vira texto/link de marca no header (não heading) ou `p`; seções permanecem `h2` (idealmente com `<section aria-labelledby>`). Manter um único `h1` por página. **Vale para qualquer redesign**; corrigir já no atual.

#### A-05 — Toggle de tema fora de landmark (`region`)
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:29-39`, `impressum.html:23-33`, `datenschutz.html:23-33`
- **Evidência:** axe `region` (moderate) em todas as 3 páginas, nos 2 temas, em 320 e 1440: `#invert-theme` não está dentro de landmark. O `.theme-bar` fica entre o skip link e o `<header>`.
- **Correção:** Mover o controle para dentro do `<header>` (landmark `banner`) ou de um landmark apropriado; manter skip link, header/main/footer/nav. Reexecutar axe até 0 violações. **Vale para qualquer redesign**; corrigir já no atual.

#### A-06 — Fronteira dos pills abaixo de 3:1 (WCAG 1.4.11)
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `styles.css:68-70`, `314-347`
- **Evidência:** Medições: fundo do pill vs fundo da página 1,14:1 (claro) / 1,22:1 (escuro); borda vs fundo 1,29:1 / 1,65:1; hover 1,26:1 / 1,38:1. Como não há sublinhado e a cor do texto é a mesma do corpo, a forma do pill é o único indicador de que é um link; WCAG 1.4.11 (AA) exige ≥3:1 para informação visual necessária a identificar componentes de UI. O axe não testa 1.4.11 automaticamente. Texto e foco estão OK (14,6:1 / 4,86:1 etc.).
- **Correção:** Elevar contraste de borda/fundo para ≥3:1 contra a página ou usar sublinhado/ícone/estilo de link que não dependa só da cápsula; validar manualmente nos dois temas. **Vale para qualquer redesign.**

#### A-07 — Skip link não move o foco visível para o `<main>`
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:28,52`; `impressum.html:22,40`; `datenschutz.html:22,40`; `styles.css:161-190`
- **Evidência:** Primeiro `Tab` mostra o skip link corretamente (16,16, 199×40, contraste final 1, outline 2 px `#4d7199`). `Enter` define `location.hash="#main"`, mas `document.activeElement` continua `BODY` (main não é focável) e não há indicador visual no destino; o próximo `Tab` vai direto para o primeiro link de `main` ("Overnight Savings Account"). O bypass funciona na prática no Chrome, mas não há foco programático no destino.
- **Correção:** Adicionar `tabindex="-1"` ao `<main id="main">` (com estilo de foco discreto/adequado) para que o foco se mova ao destino; manter o skip link como primeiro focável. **Vale para qualquer redesign.**

#### A-08 — Altura dos pills (36 px) abaixo da recomendação de toque (44 px)
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `styles.css:314-324`
- **Evidência:** `a.pill` tem `min-height: 36px`; links do rodapé e toggle têm 44 px. WCAG 2.5.8 (AA) exige mínimo 24×24 px — portanto **não há falha** —, mas 36 px fica abaixo da recomendação de conforto de 44 px em toque, com pills em várias linhas no mobile (`index-320-light.png`).
- **Correção:** Se o redesign usar pills/botões, usar alvo ≥44 px em telas de toque; se usar links de texto, garantir espaçamento e sublinhado. **Vale para qualquer redesign.**

---

### 4.4 Textos legais

#### L-01 — Instruções de template publicadas na política de privacidade
- **Severidade:** Crítica
- **Escopo:** `vale para qualquer redesign`
- **Local:** `datenschutz.html:85-86` (Legal basis) e `datenschutz.html:104-105` (Retention)
- **Evidência:** Texto visível em produção e em `datenschutz-1440-light.png`/`datenschutz-1440-dark.png`: *"Adjust this section if your host or setup requires a different characterisation."* e *"Describe concrete periods here after you confirm them with the provider."* São instruções editoriais de template, não texto jurídico final.
- **Correção:** Remover as duas frases e substituir pelos textos propostos na seção 5 (com campos `[CONFERIR COM FONTE JURÍDICA]`/`[TODO]` revisados). **Prioridade máxima no site atual.**

#### L-02 — Cloudflare não é mencionada na política de privacidade
- **Severidade:** Alta
- **Escopo:** `vale para qualquer redesign`
- **Local:** `datenschutz.html:58-72` (só GitHub Pages), `76-79` ("depends on your hosting provider")
- **Evidência:** Produção responde com `server: cloudflare`, `cf-ray`, `cf-cache-status: DYNAMIC`, header `report-to` apontando para `https://a.nel.cloudflare.com/report/v4?...` (Network Error Logging da Cloudflare); o HTML tem `<script src="/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js">` injetado; `/robots.txt` traz "Cloudflare Managed Content". A política só descreve GitHub Pages/GitHub, Inc./GitHub B.V.
- **Correção:** Adicionar seção sobre a Cloudflare como CDN/proxy reverso/segurança: entidade contratante e representante na UE, papel de operadora/subprocessadora, dados de conexão e logs de segurança/erro (incluindo NEL), transferências internacionais, DPA e link para a política de privacidade da Cloudflare. **Confirmar redação, entidades, prazos e base de transferência com fonte jurídica/DPA** antes de publicar (texto proposto na seção 5). Se a Cloudflare for removida da entrega, a política deve refletir isso. **Corrigir já no atual.**

#### L-03 — Impressum com referências desatualizadas (RStV e TMG)
- **Severidade:** Alta
- **Escopo:** `vale para qualquer redesign`
- **Local:** `impressum.html:59` (`§ 55 Abs. 2 RStV`), `impressum.html:45` (`id="tmg"`)
- **Evidência:** A linha 59 diz *"Under applicable German law (e.g. § 55 Abs. 2 RStV), responsible for editorial content..."*. O RStV foi sucedido pelo MStV; a responsabilidade por conteúdo jornalístico-editorial é hoje tratada no `§ 18 Abs. 2 MStV`. O id `#tmg` remete ao TMG, substituído pelo DDG (Digitale-Dienste-Gesetz) desde maio/2024. Não há links internos para `#tmg` no repo, mas o id é um deep link público. O `h2` diz apenas "Service provider", sem citar `§ 5 DDG`.
- **Correção:** Atualizar a referência para `§ 18 Abs. 2 MStV` **somente se** a seção se aplicar a um portfólio pessoal (confirmar com advogado; pode ser mais adequado remover a seção de responsabilidade editorial se não houver oferta jornalístico-editorial). Renomear `id="tmg"` para `id="service-provider"` (ou `ddg`). Revisar o Impressum inteiro com fonte jurídica: requisitos do `§ 5 DDG`, endereço, telefone/e-mail, e se o endereço `c/o Block Services` está correto e atual. Texto proposto na seção 5. **Corrigir já no atual.**

#### L-04 — Seção de cookies/tema descreve armazenamento que não existe
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `datenschutz.html:90-94`
- **Evidência:** *"The theme toggle is a simple page control and does not set a persistent cross-site cookie by design; preferences are not synced across visits unless your browser does so on its own."* Na prática não há cookie, `localStorage` nem `sessionStorage` (verificado em produção: `cookies=[]`, `ls=[]`, `ss=[]`); o estado do checkbox vive só no DOM e some na navegação. A frase sugere que o navegador poderia sincronizar algo, o que não acontece, e é vaga sobre o que é armazenado (nada).
- **Correção:** Reescrever de forma precisa (texto proposto na seção 5): o site não usa cookies, analytics, trackers nem armazenamento local/sessão; o controle de tema é CSS-only e reinicia a cada carregamento/navegação. Se o redesign adicionar `localStorage` para lembrar o tema (recomendado em A-02), divulgar esse armazenamento funcional e a base legal, com validação jurídica. **Vale para qualquer redesign.**

#### L-05 — Páginas legais sem data de última atualização/versão
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `datenschutz.html:122-126`; `impressum.html` (sem data)
- **Evidência:** A seção "Changes" diz *"The version on this page applies at the time of your visit"*, mas não há data nem número de versão em nenhuma das páginas legais. Não é possível saber quando o texto mudou.
- **Correção:** Incluir "Last updated: [data]" no topo ou rodapé das duas páginas legais e manter um registro simples de versões (data + resumo) no repo. **Vale para qualquer redesign.**

#### L-06 — Pontos que dependem de confirmação factual/jurídica (não são erros comprovados)
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `impressum.html:45-61`; `datenschutz.html:48-126`
- **Evidência/Pontos:** (1) endereço `c/o Block Services, Stuttgarter Str. 106, 70736 Fellbach` — confirmar se é endereço atual de correspondência/notificação e se pode permanecer público; (2) seção "Responsible for content": confirmar aplicabilidade do `§ 18 Abs. 2 MStV` a portfólio pessoal; (3) requisitos do `§ 5 DDG` (nome, endereço, e-mail, telefone?); (4) "If GDPR applies to the processing" soa hesitante para usuários na UE; (5) autoridade supervisora competente não é nomeada; (6) prazos de retenção de logs de GitHub Pages e Cloudflare não são conhecidos/confirmados; (7) transferências internacionais para EUA (GitHub/Cloudflare) não são explicadas; (8) páginas legais em inglês sob direito alemão — confirmar se é aceitável ou se precisa de versão em alemão; (9) texto da política não menciona o script de ofuscação de e-mail da Cloudflare (se mantido); (10) não há aviso de resolução de litígios de consumo — confirmar se aplica.
- **Correção:** Levar a lista a um advogado/consultor de proteção de dados junto com os textos propostos da seção 5; não alterar fatos (endereço, entidades) sem confirmação do dono. **Vale para qualquer redesign.**

---

### 4.5 Performance

#### P-01 — Orçamento de performance atual é excelente; preservar no redesign
- **Severidade:** Baixa (oportunidade, não defeito)
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html`, `styles.css`, `favicon.svg`; produção
- **Evidência:**
  - Local: home = 3 requisições (HTML 4.316 B, CSS 11.242 B, favicon 1.511 B = 17.069 B sem compressão); zero fontes, imagens, JS ou requests externos.
  - Produção (Playwright, sem throttling, região FRA): TTFB 227 ms; FCP 324 ms; LCP 324 ms (elemento `P`, texto); CLS **0**; 4 requisições: HTML (transferSize 1.851 B; corpo codificado 1.551 B), `styles.css` (2.919 B; 2.619 B codificados, `cache-control: max-age=14400`), `favicon.svg` (706 B; 406 B), script da Cloudflare `email-decode.min.js` (961 B; 661 B). Total ≈ 5,2 KB de corpos codificados / ≈ 6,4 KB de `transferSize`.
  - O CSS de 11,2 KB contém duplicação do bloco de fallback `@supports not (color: light-dark)` (`styles.css:91-153`), regras não usadas (ex.: `.placeholder-block`, `styles.css:386-396`) e tokens de layout antigo; ainda é pequeno, mas é a única folha bloqueante.
- **Correção:** Manter o orçamento enxuto no redesign: HTML nativo, CSS único ou mínimo, JS só para tema (idealmente <1 KB), fontes auto-hospedadas com subset/woff2 e no máximo 1–2 arquivos com `font-display: swap` e preload consciente, imagens otimizadas/`loading="lazy"` fora da primeira tela, sem bibliotecas de UI. Medir LCP/CLS após cada protótipo. **Vale para qualquer redesign.**

---

### 4.6 SEO

#### S-01 — `<title>` da home é só o nome; meta description curta
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:6-9`, `14`, `19`, `23`
- **Evidência:** `<title>Gabriel Bahniuk</title>` (15 caracteres); `og:title`/`twitter:title` idem; `meta description` = "Gabriel Bahniuk — Senior Software Engineer" (42 caracteres). Não comunica cargo/foco em resultados de busca, abas ou cartões sociais. As páginas legais têm títulos descritivos adequados ("Imprint — Gabriel Bahniuk", "Privacy policy — Gabriel Bahniuk").
- **Correção:** `<title>Gabriel Bahniuk — Senior Software Engineer</title>` (ou variação com foco em front-end, ~50–60 chars); descrição de ~140–160 caracteres com cargo + especialidade + proposta de contato; alinhar `og:title`, `og:description`, `twitter:title`, `twitter:description`. **Corrigir já no atual.**

#### S-02 — Sem `og:image` nem `twitter:image` em nenhuma página
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:13-20`; `impressum.html:10-14`; `datenschutz.html:10-14`
- **Evidência:** Nenhuma das 3 páginas tem `og:image` ou `twitter:image` (consulta ao DOM retornou `null`); `twitter:card` é `summary`. Compartilhamentos no LinkedIn/X/Slack aparecem sem imagem.
- **Correção:** Criar imagem estática 1200×630 própria (sem dados de terceiros), auto-hospedada, com `og:image`, `og:image:alt`, `og:image:width`, `og:image:height`, `twitter:card=summary_large_image`, `twitter:image`; aplicar nas 3 páginas (ou no template da stack escolhida). **Vale para qualquer redesign; aplicar já no atual.**

#### S-03 — Sem `sitemap.xml` e sem dados estruturados (`Person`/`ProfilePage`)
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** raiz do repo (sem `sitemap.xml`, sem `robots.txt` próprio); `<head>` das 3 páginas
- **Evidência:** `GET https://gabrielbahniuk.dev/sitemap.xml` → **404**. `/robots.txt` → **200**, mas é "Cloudflare Managed Content" (Content-Signal, `Allow: /`, bloqueios para bots de IA), sem linha `Sitemap:`. Nenhuma página tem `<script type="application/ld+json">` (0 nas 3). `canonical`, `robots` (`index,follow`), `author`, `lang="en"` e `theme-color` estão presentes e corretos.
- **Correção:** Publicar `sitemap.xml` com as URLs canônicas (`https://gabrielbahniuk.dev/`, `/impressum.html`, `/datenschutz.html` e futuras páginas de projeto) e referenciá-lo em `robots.txt`; adicionar JSON-LD `Person`/`ProfilePage` na home com fatos confirmados (`name`, `url`, `jobTitle`, `worksFor`, `sameAs` LinkedIn/GitHub, `image` quando existir); validar localmente. Explicitar no `robots.txt` se os bloqueios da Cloudflare são desejados. **Vale para qualquer redesign; aplicar já no atual.**

#### S-04 — Metadados sociais inconsistentes entre home e páginas legais
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `impressum.html:10-16`, `datenschutz.html:10-16` vs `index.html:13-20`
- **Evidência:** As legais têm `og:type`, `og:title`, `og:description`, `og:url`, `twitter:card`, mas não têm `og:site_name`, `twitter:title`, `twitter:description` (nem imagem, S-02); a home tem `og:site_name` e `twitter:title/description`. Nenhuma tem `og:locale`.
- **Correção:** Componentizar o `<head>` (na stack escolhida) para gerar todos os campos em todas as páginas, com `og:locale` consistente. **Vale para qualquer redesign.**

#### S-05 — Sem página 404 própria
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** raiz do repo (sem `404.html`); produção `/nao-existe`
- **Evidência:** `GET https://gabrielbahniuk.dev/nao-existe` → 404 com `<title>Page not found · GitHub Pages</title>` genérica, sem links de volta ao site. O repo não tem `404.html`.
- **Correção:** Criar `404.html` com identidade do site, links para Home, projetos e contato; no GitHub Pages o arquivo na raiz é servido automaticamente com status 404. Adaptar na hospedagem escolhida. **Vale para qualquer redesign.**

#### S-06 — Só favicon SVG; sem `apple-touch-icon`/manifest
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:24`, `impressum.html:18`, `datenschutz.html:18`, `favicon.svg`
- **Evidência:** Apenas `<link rel="icon" href="favicon.svg" type="image/svg+xml" sizes="any">`. Não há `apple-touch-icon` em PNG nem manifest. Em iOS, adicionar à tela inicial pode usar fallback inadequado.
- **Correção:** Adicionar `apple-touch-icon` PNG 180×180 (derivado do avatar pixel) e manifest simples; manter o SVG. Opcional, mas barato. **Vale para qualquer redesign.**

---

### 4.7 Técnico, privacidade e segurança

#### T-01 — Ofuscação de e-mail da Cloudflare quebra o contato sem JS e injeta script
- **Severidade:** Alta
- **Escopo:** `vale para qualquer redesign`
- **Local:** Produção (Cloudflare) nas 3 páginas; origens locais `index.html:99`, `impressum.html:55`, `datenschutz.html:56`
- **Evidência:**
  - HTML de produção de `/`, `/impressum.html` e `/datenschutz.html` tem `href="/cdn-cgi/l/email-protection#..."` em todos os links de e-mail e o script `/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js` no fim do `<body>`.
  - Com JS desligado, o destino `/cdn-cgi/l/email-protection#...` devolve **404** (testado com o href real da home via `context.request.get`), e nas páginas legais o corpo exibe literalmente **"[email protected]"** como texto do link (ver `production-impressum-1440-light-nojs.png`). O rodapé diz só "Email" e também aponta para o 404.
  - Com JS ligado, o script decodifica e o href vira `mailto:hello@gabrielbahniuk.dev` (verificado via Playwright em produção), com custo extra de 1 requisição (661 B codificados / 961 B de `transferSize`).
  - O site local (sem Cloudflare) tem `mailto:` intacto e funciona sem JS.
- **Correção:** Desligar **Email Address Obfuscation** no painel da Cloudflare (Scrape Content / Email Obfuscation). Verificar: `curl -s https://gabrielbahniuk.dev/ | grep -c 'mailto:'` deve mostrar os e-mails originais e não deve aparecer `email-decode`; testar com JS desligado nas 3 páginas. Se o dono optar por manter a ofuscação, é preciso aceitar que o contato quebra sem JS, documentar o script na política de privacidade e revisar a CSP para permitir `/cdn-cgi/` (não recomendado para um portfólio). **Corrigir já no atual.**

#### T-02 — HTTP sem redirecionamento para HTTPS e headers de segurança ausentes
- **Severidade:** Alta
- **Escopo:** `vale para qualquer redesign`
- **Local:** configuração de Cloudflare/GitHub Pages (nenhum arquivo do repo controla isso)
- **Evidência (24/12/2026):**
  - `curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' http://gabrielbahniuk.dev/` → **200** (HTML completo servido em HTTP puro; conferido `grep` do conteúdo).
  - `http://www.gabrielbahniuk.dev/` → **301** para `http://gabrielbahniuk.dev/` (permanece HTTP); `https://www.gabrielbahniuk.dev/` → 301 para `https://gabrielbahniuk.dev/`.
  - Resposta HTTPS não envia `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy` nem `Permissions-Policy` (apenas headers padrão de Cloudflare/GitHub/Fastly, incluindo `access-control-allow-origin: *`).
  - `http://` e `https://` exibem o mesmo conteúdo; não há formulário/autenticação, mas o conteúdo pode ser interceptado ou alterado em rede hostil e o navegador sinaliza "Not secure".
- **Correção:** No painel da Cloudflare, ativar **Always Use HTTPS** (e conferir "Enforce HTTPS" no GitHub Pages, se aplicável); após validar todos os subdomínios, ativar HSTS (`Strict-Transport-Security: max-age=31536000; includeSubDomains` — avaliar `preload` com cuidado). Adicionar headers via Cloudflare Transform Rules: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restritiva e CSP (`default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'`), ajustando depois conforme fontes/imagens/JS mínimos do redesign e desligando T-01 para não precisar liberar `/cdn-cgi/`. Validar com `curl -I http://gabrielbahniuk.dev/` → 301 e `curl -I https://...` → headers presentes. **Vale para qualquer redesign; corrigir já no atual.**

#### T-03 — Deploy direto da raiz/main sem build ou verificação automatizada
- **Severidade:** Média
- **Escopo:** `vale para qualquer redesign`
- **Local:** raiz do repo (`index.html`, `impressum.html`, `datenschutz.html`, `styles.css`, `favicon.svg`, `CNAME`; sem `.github/workflows`)
- **Evidência:** Listagem local mostra apenas os 6 arquivos estáticos na raiz e nenhum workflow/CI; `git log` confirma commits diretos de conteúdo. O brief afirma que o deploy é GitHub Pages direto da raiz da `main`; a configuração do GitHub Pages (branch/pasta) não é verificável a partir deste checkout e não foi consultada. Qualquer arquivo comitado na raiz/main fica público (rascunhos, textos legais `[TODO]`, protótipos, anotações).
- **Correção:** Separar deploy de edição: deploy via GitHub Actions Pages ou branch/pasta de saída (`dist/`/`gh-pages`), proteger `main` com PR/branch protection, nunca colocar rascunhos/segredos na raiz pública. Adicionar CI leve: verificação de links (com allowlist para LinkedIn 999), axe/pa11y nas 3 páginas + 2 temas, validação HTML, e teste de presença de `title`/`description`/`og:image`/sitemap. Verificar no painel do GitHub qual é a fonte atual do Pages. **Vale para qualquer redesign.**

#### T-04 — `robots.txt` de produção é gerido pela Cloudflare (não pelo dono)
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** produção `/robots.txt` (não existe no repo)
- **Evidência:** Resposta 200, `content-type: text/plain`, 2.676 B, com comentários `# Cloudflare Managed Content` / `# END Cloudflare Managed Content`, `Content-Signal`, `User-agent: * / Allow: /` e lista de `Disallow: /` para bots de IA; sem `Sitemap:`. O repositório não tem `robots.txt`.
- **Correção:** Decidir se mantém a gestão da Cloudflare (e se os bloqueios de bots são intencionais); se publicar `robots.txt` próprio com `Sitemap:`, verificar no painel qual precede/combina com o Managed Content. Alinhar com S-03. **Vale para qualquer redesign.**

#### T-05 — `rel` inconsistente em links externos
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** `index.html:47,64,67,70,79,82,93,96`; `impressum.html:70,92,95,98`; `datenschutz.html:70,136,139,142`
- **Evidência:** Só o link "GitHub Privacy Statement" (`datenschutz.html:70`) tem `rel="noopener noreferrer"`; os demais links externos (Scalable Capital, LinkedIn, GitHub, repos, site do guia) não têm `rel` e abrem na mesma aba (o que é bom para voltar). O header `Referer` completo pode ser enviado a esses terceiros ao clicar.
- **Correção:** Aplicar `rel="noopener noreferrer"` de forma consistente aos links externos (ou usar `Referrer-Policy` no header, T-02); manter sem `target="_blank"`; se usar indicador de link externo, incluir texto acessível. **Vale para qualquer redesign.**

#### T-06 — Sem verificação de conteúdo privado na raiz (relacionado a T-03)
- **Severidade:** Baixa
- **Escopo:** `vale para qualquer redesign`
- **Local:** raiz do repo
- **Evidência:** O redeploy é a própria raiz do repo; na branch atual só há os 6 arquivos públicos, mas não há `.gitignore`/CI que impeça a entrada de arquivos de trabalho (nesta própria rodada, `docs/redesign/` e `prototypes/` estarão na raiz de uma branch — se essa branch for mesclada/deployada, ficam públicos junto com o site).
- **Correção:** Manter `docs/redesign/` e `prototypes/` fora de qualquer branch/pasta publicada (ou em branch separada, como o brief propõe), e adicionar uma verificação no deploy que liste exatamente os arquivos publicados. **Vale para qualquer redesign.**

---

## 5. Textos legais propostos (para revisão jurídica)

Os textos abaixo estão em inglês, alinhados ao restante do site. **Não são aconselhamento jurídico.** Tudo marcado com `[CONFERIR COM FONTE JURÍDICA]` ou `[TODO]` precisa ser validado por advogado/consultor de proteção de dados e/ou confirmado com o dono antes de publicar. Onde há entidade, endereço ou prazo que não foram verificados, deixei marcador em vez de inventar.

### 5.1 Impressum (`impressum.html`)

1. Trocar `id="tmg"` (`impressum.html:45`) por `id="service-provider"` (ou `ddg`).
2. Substituir o bloco "Responsible for content" (`impressum.html:57-61`) por:

```html
<h2 id="content-resp">Responsible for content</h2>
<p>
  Responsible for editorial content under § 18 Abs. 2 MStV:
  Gabriel Dias Bahniuk, c/o Block Services, Stuttgarter Str. 106, 70736 Fellbach, Germany.
</p>
```

> **Conferir com fonte jurídica:** o `§ 18 Abs. 2 MStV` é a disposição que sucedeu o `§ 55 Abs. 2 RStV`; confirmar se ela realmente se aplica a este portfólio pessoal (se não houver oferta jornalístico-editorial, avaliar remover a seção inteira). Confirmar também se o Impressum atende ao `§ 5 DDG` (antigo `§ 5 TMG`), incluindo nome, endereço, e-mail e eventual telefone, e se o endereço `c/o Block Services` está atual e pode ser publicado.

3. Opcional: seção "Service provider" pode citar explicitamente `§ 5 DDG` no texto (a decidir com o advogado) e o texto de copyright pode nomear "Gabriel Dias Bahniuk" em vez de "the owner".

### 5.2 Política de privacidade (`datenschutz.html`)

1. **Hosting and delivery / Hosting provider:** manter o parágrafo sobre GitHub Pages (`datenschutz.html:58-72`) e acrescentar um bloco sobre a Cloudflare. Proposta:

```html
<p>
  <strong>Content delivery network</strong><br />
  This website is delivered through Cloudflare, which operates a global content delivery
  network and acts as a reverse proxy in front of the hosting provider. Cloudflare may
  process connection data such as your IP address, request metadata, browser/device
  information, and security or error-reporting data (including network error reports)
  to deliver content, protect against abuse, and keep the service reliable.
</p>
<p>
  Provider: Cloudflare, Inc. [TODO: confirmar entidade contratante, representante na UE e
  endereço]. Privacy information:
  <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener noreferrer">Cloudflare Privacy Policy</a>.
</p>
```

> **Conferir com fonte jurídica:** confirmar a(s) entidade(s) da Cloudflare aplicável(is), o papel como operadora/subprocessadora, o DPA, prazos de retenção, transferências internacionais e a menção a Network Error Logging (NEL) e ao script de ofuscação de e-mail (se ele for mantido; recomendamos desligá-lo em T-01). Se a Cloudflare for removida da entrega, remover este bloco.

2. **Data processed when you visit (`datenschutz.html:74-79`):** trocar *"depends on your hosting provider"* por referência explícita aos provedores listados (GitHub Pages e Cloudflare), mantendo a descrição de logs e dados técnicos.

3. **Legal basis (`datenschutz.html:81-87`):** remover a frase de template *"Adjust this section if your host or setup requires a different characterisation."* Proposta de fecho para o parágrafo, se o dono receber e-mails:

```html
<p>
  Processing necessary to make this website available is generally based on
  <strong>Article 6(1)(f) GDPR</strong> (legitimate interest in secure, reliable operation
  and abuse prevention), and, where applicable, on <strong>Article 6(1)(b) GDPR</strong>
  if a contract-like relationship exists. If you contact me by email, the data you send
  is processed to handle your request [CONFERIR COM FONTE JURÍDICA: confirmar base legal
  e prazo de armazenamento de e-mails].
</p>
```

4. **Cookies and tracking (`datenschutz.html:89-94`):** substituir por:

```html
<h2 id="cookies-tracking">Cookies and tracking</h2>
<p>
  This site does not use analytics or marketing trackers, and it sets no cookies. The
  color theme control is implemented in CSS only and does not store a preference in
  cookies, localStorage, or sessionStorage; it resets when you navigate to another page
  or reload the page.
</p>
```

> **Conferir com fonte jurídica e com o redesign:** se o redesign passar a guardar o tema escolhido em `localStorage` (recomendado em A-02), substituir a última frase por uma descrição desse armazenamento funcional e da base legal aplicável. **Não** usar a fórmula antiga "unless your browser does so on its own".

5. **Retention (`datenschutz.html:102-106`):** remover a frase de template *"Describe concrete periods here after you confirm them with the provider."* Proposta:

```html
<h2 id="retention">Retention</h2>
<p>
  Log data is retained according to the settings and policies of the hosting provider
  (GitHub) and the content delivery network (Cloudflare).
  [TODO: confirmar com fonte jurídica e com os provedores os prazos concretos ou
  referenciar as políticas de retenção de cada um.]
</p>
```

6. **Changes (`datenschutz.html:120-126`):** adicionar data de vigência/versão, por exemplo:

```html
<p>Last updated: [TODO: data]. I may update this policy when the site or hosting setup changes. The version on this page applies at the time of your visit.</p>
```

7. **External services (`datenschutz.html:96-100`):** opcionalmente acrescentar "Scalable Capital" à lista de exemplos de links externos (`e.g. to LinkedIn, GitHub, Scalable Capital, ...`).

> **Outros pontos para o advogado:** endereço/controlador, autoridade supervisora competente na Alemanha, frases condicionais ("If GDPR applies"), transferências internacionais, versão em alemão vs. inglês, e se o site precisa de aviso de resolução de litígios de consumo. Não alterar `c/o Block Services` nem entidades sem confirmação do dono.

---

## 6. Pontos fortes confirmados (não perder no redesign)

- **Leveza e privacidade:** 0 JS próprio, 0 fontes externas, 0 imagens, 0 cookies, 0 `localStorage`/`sessionStorage`; todas as requisições de produção são same-origin (HTML, CSS, favicon e o script injetado pela Cloudflare). Excelente base para GDPR e performance.
- **Tema claro/escuro funciona sem JS** via `color-scheme`, `light-dark()` e `:has()`; testado com JS desligado no local: clicar no toggle muda o fundo de `rgb(250,250,250)` para `rgb(18,18,18)` e `checked` para `true`. O botão também responde a `Space` via teclado.
- **`prefers-reduced-motion`:** transições desligadas (`0s`).
- **Foco visível:** outline de 2 px com contraste 4,86:1 (claro) / 11,76:1 (escuro) em todos os focáveis testados; toggle com alvo 44×44.
- **Skip link presente e funcional** (primeiro Tab; Enter leva o próximo Tab direto ao conteúdo).
- **Sem overflow horizontal em 320 px** em todas as 18 combinações e sob espaçamento de texto WCAG 1.4.12; reflow OK.
- **HTML básico sólido:** `lang="en"`, `lang="de"` em termos alemães, landmarks `header`/`main`/`footer`/`nav`, `nav` rotulado, `aria-current="page"` nas legais, ícones decorativos com `aria-hidden`, um `h1` por página, headings em ordem na home, `meta theme-color` claro/escuro. `html-validate` recomendado não acusou erros estruturais (só a preferência estilística `void-style` para tags auto-fechadas, 66 avisos; com a regra desligada, 0 erros).
- **SEO básico:** `canonical` correto nas 3 páginas, `meta robots index,follow`, `meta author`, descrições presentes, `favicon.svg` com `role="img"` e `<title>`, `CNAME` correto; `https://www.gabrielbahniuk.dev/` redireciona 301 para o apex em HTTPS (já `http://www` cai em `http://` apex sem HTTPS — ver T-02).
- **Performance:** 3 arquivos, ~17 KB sem compressão, FCP/LCP 324 ms, CLS 0, sem bloqueio de JS; ótimo ponto de partida para os protótipos.

---

## 7. O que não foi verificado / pendências

- **LinkedIn:** `https://www.linkedin.com/in/gabriel-dias-bahniuk/` responde 999 para `curl` (bloqueio de bot); não foi possível confirmar se o perfil está público/correto. Verificar manualmente no navegador.
- **Transactions Export:** não foi encontrado nem confirmado nenhum substituto público para a URL quebrada; decisão depende do dono (remover ou indicar nova URL).
- **ISTA EcoTrend Reporter:** existe o repositório público (200) com descrição "ISTA EcoTrend consumption & costs"; não há `homepage`/Pages configurado na API do GitHub, então não foi verificada demo online.
- **Configuração do GitHub Pages / Cloudflare:** não acessei painéis; não confirmei a origem do deploy (branch/pasta), se "Enforce HTTPS" está ligado, nem as configurações de Email Obfuscation/Managed robots (apenas os efeitos observados em produção). As ações de painel (T-01/T-02/T-03) são recomendações para o dono.
- **Fonte jurídica:** nenhum texto legal foi validado por advogado; os pontos marcados precisam de revisão profissional, inclusive a aplicabilidade do `§ 18 Abs. 2 MStV`, entidades/DPA da Cloudflare, prazos de retenção e endereço `c/o Block Services`.
- **Endereço de e-mail:** não foi enviado e-mail de teste para `hello@gabrielbahniuk.dev`; não foi verificada a entrega real, apenas que o `mailto:` local funciona e o de produção depende do script da Cloudflare.
- **Indexação/search:** não foi verificado se o site está indexado no Google nem o Google Search Console; não foi executado Lighthouse (métricas de performance são medições próprias sem throttling, na região FRA).
- **Fontes/renderização:** screenshots refletem o fallback do Linux (Liberation Serif/DejaVu Sans); a aparência em macOS/iOS/Windows pode diferir enquanto não houver fontes próprias.
- **Dados de produção:** preços/prazos/headers da Cloudflare e GitHub Pages podem mudar; tudo foi medido em 24/12/2026.

---

## 8. Correções para aplicar já no site atual (sem esperar o redesign)

Em ordem de prioridade:

1. **Legal urgente (L-01, L-02, L-03, L-04, L-05):** remover as duas frases de template de `datenschutz.html` (linhas 85-86 e 104-105); atualizar `impressum.html` para `§ 18 Abs. 2 MStV` (se aplicável) e renomear `id="tmg"`; acrescentar a Cloudflare à política (texto da seção 5, com revisão jurídica); corrigir a frase sobre cookies/tema; incluir "Last updated". Levar os textos ao advogado.
2. **Links quebrados (C-01, C-05):** trocar "Kids Depots" por "Kids’ accounts" apontando para `https://de.scalable.capital/en/kidsaccounts` (confirmar antes); remover ou corrigir "Transactions Export" até existir URL válida. Adicionar verificação de links no CI.
3. **Contraste AA (A-01):** remover `opacity` dos links no tema claro (3,33:1 → 4,86:1 em repouso; visitado 4,00:1 → 6,34:1) e conferir todos os estados. Reexecutar axe nas 3 páginas e 2 temas até `color-contrast` = 0.
4. **Cloudflare (T-01, T-02, T-04):** desligar Email Obfuscation (recupera `mailto:` funcional sem JS e remove 1 requisição/script); ativar Always Use HTTPS e verificar `http://` → 301; adicionar HSTS + headers de segurança (CSP, nosniff, Referrer-Policy, Permissions-Policy) via Cloudflare; revisar o robots.txt gerenciado e o `Sitemap`.
5. **Acessibilidade estrutural (A-02, A-03, A-04, A-05, A-07):** usar `rem` na escala tipográfica e aumentar os overlines de 11 px; corrigir headings legais (h1 = título da página, nome como texto/link de marca); mover o toggle para dentro do `<header>`; adicionar `tabindex="-1"` no `<main>`; fazer o toggle persistir em `localStorage`, anunciar o estado atual e atualizar `meta theme-color` (refletir na política de privacidade).
6. **Conteúdo e SEO imediatos (C-04, S-01, S-02, S-03, S-04, S-05, S-06):** corrigir "Brazilians" e apontar o guia para o site publicado; melhorar `<title>` e `meta description` da home; criar `og:image` 1200×630 e marcar `summary_large_image`; publicar `sitemap.xml` com `Sitemap:` no robots; adicionar JSON-LD `Person`/`ProfilePage`; padronizar OG/Twitter nas 3 páginas; criar `404.html` e `apple-touch-icon`.
7. **Affordance e contraste dos componentes (U-03, A-06, A-08):** transformar os pills em links claramente reconhecíveis (sublinhado/ícone ou contorno ≥3:1) e alvos ≥44 px em toque; opcionalmente, enquanto o redesign não vem, compactar o rodapé mobile (U-07).
8. **Deploy e privacidade (T-03, T-05, T-06):** não deixar `docs/redesign/` nem `prototypes/` em branch publicada; separar deploy da raiz/main; aplicar `rel="noopener noreferrer"` de forma consistente aos links externos; adicionar CI mínima (links, axe, HTML, metadados).

---

## 9. Perguntas de conteúdo para o dono

Uma lista única; responda só o que quiser tornar público, e marcações `[TODO]` ficam visíveis nos protótipos até a resposta.

1. **Identidade e contato:** "Gabriel Bahniuk" é o nome a exibir? O e-mail público continua `hello@gabrielbahniuk.dev`? Qual canal prefere como CTA principal (e-mail, LinkedIn ou GitHub)? Pode anunciar disponibilidade para freelance ou prefere um convite neutro ("Get in touch")? (O brief pede para confirmar antes de anunciar.)
2. **Localização e idiomas:** pode informar onde vive/fuso horário (ex.: Fellbach/Stuttgart, Alemanha) e quais idiomas fala, com nível? O endereço do Impressum (`c/o Block Services...`) é atual e pode continuar público?
3. **Trajetória:** quais empresas anteriores, cargos, datas e cidades podem ser publicados? Desde quando está na Scalable Capital? Quer incluir formação acadêmica? Qual é o resumo de carreira em 1–2 frases, em primeira pessoa?
4. **Stack e especialidade:** quais tecnologias/domínios você quer destacar publicamente (ex.: front-end, arquitetura, regulado/compliance, acessibilidade, performance)? Há alguma stack que você **não** quer associado ao seu perfil atual?
5. **CV:** existe um PDF/currículo público para linkar? Em que idioma(s)? Pode ser linkado no hero/rodapé?
6. **Projetos da Scalable — Overnight Savings Account:** qual era o problema, qual foi exatamente o seu papel, stack/escopo, resultado/métricas públicas e data? O link atual (`https://de.scalable.capital/en/newsroom/scalable-overnight`) é o correto?
7. **Projetos da Scalable — Kids' accounts (ex-"Kids Depots"):** o link `https://de.scalable.capital/en/kidsaccounts` é a página correta? Qual nome oficial em inglês prefere ("Kids’ accounts" ou outro)? Mesmas perguntas de papel, problema, stack, resultado e data.
8. **Projetos da Scalable — Transactions Export:** existe uma URL pública válida/substituta? Se não, posso remover o item do site ou você prefere manter com outro formato (ex.: estudo de caso sem link externo)? Qual era o problema, seu papel, stack, resultado e data?
9. **Outros projetos da Scalable:** há algum outro produto/entrega que você queira incluir? Pode citar nomes de produtos/clientes ou há restrição de confidencialidade do empregador?
10. **ISTA EcoTrend Reporter:** qual descrição curta, problema, seu papel, stack, resultado, período e se há demo/prints? O link deve continuar sendo só o repositório do GitHub?
11. **Pocket Guide for Brazilians in Germany:** o título oficial em inglês é esse? O link principal deve ir para o site publicado (`https://gabrielbahniuk.github.io/guia-brasileiros-alemanha/`), para o repositório, ou para ambos? Quer que ele apareça como projeto publicado em vez de "Experiment"?
12. **Taxonomia da seção:** prefere "Work" / "Side projects" / "Experiments" / "Tools & guides"? Quer separar projetos profissionais de projetos pessoais?
13. **Sobre você fora do trabalho:** quais fatos podem aparecer sobre snowboard (picos/estações), bike, academia, livros (títulos/autores), tecnologia e viagens (destinos)? Quais são os títulos, lugares e marcas reais para substituir `[TODO]`?
14. **Foto e identidade visual:** quer usar o avatar pixel do `favicon.svg` como identidade? Tem foto sua que queira publicar ou prefere não usar foto? Quer manter o tema claro/escuro e quais preferências de tipografia/cor (alguma marca pessoal)?
15. **Idioma do site:** o site e os textos novos continuam em inglês? As páginas legais devem ficar só em inglês ou também em alemão?
16. **SEO/social:** o domínio continua `gabrielbahniuk.dev`? Os perfis `linkedin.com/in/gabriel-dias-bahniuk` e `github.com/gabrielbahniuk` são os oficiais? Quer uma imagem de compartilhamento social (usando avatar/marca ou tipografia) e uma descrição curta de ~150 caracteres?
17. **Jurídico:** você confirma os textos propostos na seção 5 com um advogado/consultor? Pode confirmar a entidade/DPA da Cloudflare, os prazos de retenção de logs (GitHub/Cloudflare) e se `§ 18 Abs. 2 MStV` se aplica ao seu caso? Quer manter a Cloudflare como CDN/proxy ou está aberto a outra hospedagem na etapa de tech stack?
18. **Navegador sem JS / privacidade:** você prefere desligar a ofuscação de e-mail da Cloudflare (recomendado; contato funciona sem JS) ou mantê-la e documentar o script na política? O site pode continuar sem analytics/cookies (recomendado para GDPR) ou você quer alguma medição de audiência?
19. **Deploy/manutenção:** quem publica o site hoje? Você confirma que é GitHub Pages direto da `main`/raiz? Quer migrar para deploy via GitHub Actions/branch separada e adicionar CI de links/acessibilidade? Podemos manter `docs/redesign/` e `prototypes/` fora da branch pública?
20. **Medição de sucesso (para os protótipos):** o que um visitante deve fazer em 10 segundos (baixar CV, enviar e-mail, abrir LinkedIn, ver um estudo de caso)? Quais são os 3 fatos/realizações que não podem faltar na primeira tela?
