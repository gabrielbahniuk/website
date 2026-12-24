# Etapa 3 — Tech stack

Data da pesquisa: **24/12/2026**. Base do repo: `8690446` (`docs: add redesign brief`). Versões, preços e suporte de navegador foram consultados nesta data; cada tabela indica a fonte. O que não pôde ser verificado está marcado na [seção 6](#6-riscos-e-não-verificado).

## 1. Ponto de partida e critérios

O site atual tem três páginas HTML (`index.html`, `datenschutz.html`, `impressum.html`), um `styles.css`, um `favicon.svg` e nenhum build. Somando os arquivos versionados, são **28.469 bytes** (HTML + CSS + SVG) e **zero imagens raster** ou referências `url(...)` no HTML/CSS. Não há `package.json`, testes nem workflows em `.github/`. O deploy é GitHub Pages direto da raiz da `main`, atrás do Cloudflare.

Isso importa para a decisão:

- **Repetição de header/footer:** já há divergência real entre as páginas. O footer da home não tem o link `Home`, não tem `aria-label` nos links sociais e não marca `aria-current`; os footers das páginas legais têm esses itens e alternam `aria-current="page"` entre si. É o custo de copiar e colar markup em HTML puro.
- **Crescimento para estudos de caso:** o redesign deve gerar pelo menos uma página de projeto detalhada por conceito, provavelmente mais de uma no site final. A partir de umas 5–6 páginas de conteúdo, a duplicação de layout e metadados começa a pesar.
- **Imagens:** hoje não existem; o redesign pode introduzir avatar/renderizações, capturas de projeto e `og:image`. Isso pode ser resolvido com assets pré-gerados e commitados ou com pipeline de build.
- **Deploy:** publicar direto da `main` torna público qualquer arquivo que chegue à branch, inclusive notas e testes. Um deploy por artifact no GitHub Actions resolve isso sem necessariamente adotar framework.
- **Manutenção em dois anos:** cada dependência adicional (Node, Vite, plugins, actions) é uma superfície de atualização e falha de build. Para um portfólio pequeno, isso deve ser proporcional ao ganho.
- **Regras do redesign:** HTML nativo primeiro, CSS antes de JS, fontes/assets no próprio domínio, WCAG 2.2 AA, temas claro/escuro, 320px, `prefers-reduced-motion` desenhado. Todas as opções abaixo conseguem emitir HTML/CSS estático; a diferença está em **como se escreve e mantém**, não no runtime.

Critérios usados na comparação: repetição de layout, crescimento para estudos de caso, otimização de imagens, deploy, manutenção em dois anos, custo/limites, aderência a HTML nativo e risco de complexidade.

## 2. Opções comparadas

Versões consultadas em 24/12/2026:

| Opção | Versão estável | Requisitos | Fonte |
|---|---|---|---|
| HTML/CSS puro | sem dependência de build | navegador; nenhum Node em produção | estado do repo + [site atual](https://gabrielbahniuk.dev/) |
| Astro | `7.5.3` (publicado em 21/12/2026) | Node `>=22.23.4` (versões ímpares não suportadas) | [npm](https://www.npmjs.com/package/astro/v/7.5.3) · [docs](https://docs.astro.build/en/install-and-setup/) |
| Eleventy | `3.2.0` (publicado em 23/12/2026); canary `4.0.0-alpha.13` | Node `>=18`; plugin de imagem `7.1.1` exige Node `>=22` | [npm](https://www.npmjs.com/package/@11ty/eleventy/v/3.2.0) · [docs](https://www.11ty.dev/docs/) · [imagem](https://www.11ty.dev/docs/plugins/image/) |
| Hugo | `0.173.0` (released em 22/12/2026) | binário pré-compilado (Go); sem Node/npm obrigatório | [release](https://github.com/gohugoio/hugo/releases/tag/v0.173.0) · [instalação](https://gohugo.io/installation/linux/) |

### Matriz de avaliação para **este** site

| Critério | HTML/CSS puro | Astro 7 | Eleventy 3 | Hugo 0.173 |
|---|---|---|---|---|
| Header/footer repetidos em 3 páginas | Copiar/colar; foi exatamente onde os footers atuais divergiram. Funciona até ~5 páginas com disciplina e testes. | Layouts/componentes `.astro`; HTML é superset e continua legível. Resolve de vez. | Layouts (`_includes`/Nunjucks/Liquid/HTML) e dados em front matter; resolve com pouca cerimônia. | Layouts/partials/shortcodes em Go templates; resolve, mas exige aprender a sintaxe de templates do Hugo. |
| Crescimento para estudos de caso | Cada caso vira um HTML completo; metadados, breadcrumbs e ordem precisam ser repetidos. Markdown precisaria ser convertido à mão. | Content collections com loader `glob` e schema Zod (validação e tipagem), rotas dinâmicas, Markdown/MDX. Mais estrutura pronta. | Collections, Markdown, paginação e data cascade. Suficiente para portfólio; ecossistema menor que Astro. | Content bundles em Markdown, shortcodes e listas; excelente para conteúdo, mas o modelo mental é Go. |
| Otimização de imagens | Inexistente no build. Exportar AVIF/WebP e `srcset` à mão (ex.: Squoosh/CLI) ou commitar variantes; hoje o site não tem nenhuma imagem raster. | `<Image />`, `<Picture />` e `getImage()` nativos; Sharp é o serviço padrão; exige `alt` e ajuda a evitar CLS. | Plugin oficial `@11ty/eleventy-img` com Sharp, gera múltiplos tamanhos/formatos e `srcset`; pode transformar todo `<img>/<picture>`. | Processamento embutido por recurso (`Resize`, `Fit`, `Crop`, `Filter`, `Process`), cache em disco; suporta WebP/AVIF como recursos processáveis (WebP na edição padrão). |
| Deploy no GitHub Pages | Direto da raiz (atual) ou artifact montado no Actions; zero build. | `astro build` → `dist/`; artifact no Actions; Node no CI. | `eleventy` → `_site/`; artifact no Actions; Node no CI. | `hugo` → `public/`; baixar binário no Actions; sem Node. |
| Manutenção em 2 anos | Menor superfície possível: só HTML/CSS e ações de CI. Risco é drift manual e falta de validação sem CI. | Maior superfície: Astro + Vite + integrações + lockfile; majors frequentes com guias de upgrade. Ecossistema ativo. | Superfície pequena/média: Node + Eleventy + eventualmente Sharp; v3 estável, v4 ainda alpha. | Sem dependências npm; binário único a atualizar (a release 0.173.0 traz correções de segurança). Sintaxe Go e releases frequentes são o custo. |
| JavaScript no cliente | Nenhum por padrão. | Zero JS por padrão; ilhas são opt-in. O router de view transitions do Astro adiciona JS e não é necessário (usar CSS nativo). | Nenhum por padrão; `<is-land>` e afins são opt-in. | Nenhum por padrão. |
| Complexidade / risco de overengineering | Mínimo. | Médio: para 3 páginas é bastante ferramenta; passa a compensar com conteúdo estruturado/imagens. | Baixo: é o SSG mais próximo de “HTML puro com includes”. | Médio para quem vive no ecossistema JS; baixo para runtime/build. |
| Aderência ao redesign (HTML nativo, JS mínimo, self-host) | Máxima. | Alta no output; o autor escreve `.astro`, não HTML puro. | Alta; os templates podem ser HTML com interpolação. | Alta no output; autoria em Go templates. |
| Veredito para este site | **Melhor custo-benefício agora.** | Melhor se estudos de caso e imagens virarem o centro do site. | Melhor opção de SSG se for migrar com o mínimo de abstração. | Boa se o requisito for zero Node; menos natural para o perfil front-end. |

Leitura rápida: Astro, Eleventy e Hugo resolvem a duplicação de header/footer e o crescimento em Markdown. O que eles acrescentam além disso é o pipeline de imagens (Astro e Eleventy com Sharp; Hugo embutido). Para o conteúdo atual — três páginas de texto, um CSS, nenhuma imagem — nada disso é necessário no runtime, e o redesign ainda exige que os três protótipos sejam HTML/CSS puros e independentes de stack.

## 3. Suporte de HTML/CSS moderno

**Método e data:** dados do pacote npm [`web-features@3.51.0`](https://www.npmjs.com/package/web-features/v/3.51.0) (publicado em 17/12/2026, `data.json`) e conferência de existência/HTTP 200 nas páginas de cada recurso em [webstatus.dev](https://webstatus.dev) em **24/12/2026**. Navegadores atuais na base: **Chrome 159** (08/12/2026), **Safari 27.3** (14/12/2026) e **Firefox 162** (08/12/2026); Chrome Android 159, Safari iOS 27.3 e Firefox Android 162 acompanham. As versões na tabela são a **primeira versão com suporte** (desktop); “atual” é a versão de referência acima.

Status Baseline usado pelo dataset: **Amplamente disponível** (`high`: passou dos 30 meses após entrar em Baseline), **Recém-disponível** (`low`: Baseline recente) e **Limitado** (`false`: falta suporte em pelo menos um motor). Baseline não significa disponível em todos os navegadores que as pessoas usam; recursos recém-Baseline ainda exigem fallback.

### Recursos citados no brief

| Recurso | Chrome | Safari | Firefox | Baseline em 24/12/2026 | Fallback / estratégia |
|---|---:|---:|---:|---|---|
| [`<dialog>`](https://webstatus.dev/features/dialog) | 37+ | 15.4+ | 98+ | Amplamente disponível (low 2022-03-14; high 2024-09-14) | Conteúdo não pode depender de modal. Link/âncora para a seção ou página equivalente; sem suporte a `showModal()`, o conteúdo continua acessível no fluxo. |
| [Popover API](https://webstatus.dev/features/popover) | 116+ | 17+ | 125+ | Recém-disponível (2025-01-27) | Usar `<details>` ou seção ancorada como base se o conteúdo for essencial; popover só como aprimoramento. |
| [`<details name>`](https://webstatus.dev/features/details-name) | 120+ | 17.2+ | 130+ | Recém-disponível (2024-09-03) | `<details>` comuns: múltiplos podem abrir juntos, mas a navegação e o conteúdo continuam completos. |
| [`::details-content`](https://webstatus.dev/features/details-content) | 131+ | 18.4+ | 143+ | Recém-disponível (2025-09-16) | Estilizar `<details>` sem animar o conteúdo; o conteúdo permanece no HTML e acessível. |
| [Scroll-driven animations](https://webstatus.dev/features/scroll-driven-animations) | 115+ | 26+ | 159+ | Recém-disponível (2026-10-27) | `@supports (animation-timeline: view())`; sem suporte, layout estático completo e legível. O scroll nunca depende da animação; `prefers-reduced-motion` recebe versão desenhada (não só “animações desligadas”). |
| [Cross-document view transitions](https://webstatus.dev/features/cross-document-view-transitions) | 126+ | 18.2+ | 162+ | Recém-disponível (2026-12-08) | `@view-transition { navigation: auto; }` é ignorado sem suporte; navegação normal funciona. Aplicar só em `prefers-reduced-motion: no-preference`; não esconder conteúdo até a transição. |
| [Anchor positioning](https://webstatus.dev/features/anchor-positioning) | 157+ | 27+ | 162+ | Recém-disponível (2026-12-08) | `@supports (anchor-name: --a)`; fallback em fluxo normal/position absolute ou popover sem âncora. Muito recente: não usar para posicionar conteúdo essencial. |
| [`@starting-style`](https://webstatus.dev/features/starting-style) | 117+ | 17.5+ | 129+ | Recém-disponível (2024-08-06) | Ignorado: o elemento aparece direto no estado final. Transições de entrada são puramente decorativas; estado final sempre visível e sem depender de JS. |
| [`@property` / custom properties registradas](https://webstatus.dev/features/registered-custom-properties) | 85+ | 16.4+ | 128+ | Recém-disponível (2024-07-09) | Custom properties continuam funcionando sem registro (como string); não depender de interpolação de custom property. Declarar valores finais em propriedades normais e usar `var(--x, fallback)`. |
| [Container queries (tamanho)](https://webstatus.dev/features/container-queries) | 105+ | 16+ | 110+ | Amplamente disponível (low 2023-02-14; high 2025-08-14) | `@supports (container-type: inline-size)`; base com layout fluido/mobile-first e media queries. |
| [Container style queries](https://webstatus.dev/features/container-style-queries) | 111+ | 18+ | 151+ | Recém-disponível (2026-05-19) | Usar classes/data attributes como fonte de verdade; style query só como aprimoramento (at-rule desconhecida é ignorada). |
| [`:has()`](https://webstatus.dev/features/has) | 105+ | 15.4+ | 121+ | Amplamente disponível (low 2023-12-19; high 2026-06-19) | Base com classe/`data-theme` no `<html>` (como o site atual já faz com `color-scheme`); `:has()` pode estilizar o tema. Para navegadores pré-2023, um toggle de classe com poucas linhas de JS, nunca requisito de conteúdo. |
| [`subgrid`](https://webstatus.dev/features/subgrid) | 117+ | 16+ | 71+ | Amplamente disponível (low 2023-09-15; high 2026-03-15) | Grid aninhado com spans explícitos ou flex; o layout não pode quebrar sem subgrid. |
| [`oklch()`](https://webstatus.dev/features/oklab) | 111+ | 15.4+ | 113+ | Amplamente disponível (low 2023-05-09; high 2025-11-09) | Declarar fallback `hex`/`rgb` antes ou em `@supports (color: oklch(0 0 0))`; verificar contraste nos dois formatos. |
| [`linear()`](https://webstatus.dev/features/linear-easing) | 113+ | 17.2+ | 112+ | Amplamente disponível (low 2023-12-11; high 2026-06-11) | Declarar `ease`/`cubic-bezier()` antes; easing é decorativo e a declaração inválida é descartada pelo navegador. |
| [`text-wrap: balance`](https://webstatus.dev/features/text-wrap-balance) | 114+ | 17.5+ | 121+ | Amplamente disponível (low 2024-05-13; high 2026-11-13) | Quebra normal de linha por padrão; nunca usar para controlar overflow ou altura. |
| [`sibling-index()` / `sibling-count()`](https://webstatus.dev/features/sibling-count) | 138+ | 26.2+ | 154+ | Recém-disponível (2026-08-18) | Fallback com `--i` manual, `nth-child` ou índice gerado no build; usar só para stagger visual, nunca para conteúdo. |

### Extras úteis (também checados)

| Recurso | Chrome | Safari | Firefox | Baseline em 24/12/2026 | Fallback / estratégia |
|---|---:|---:|---:|---|---|
| [`light-dark()`](https://webstatus.dev/features/light-dark) (já usado no site) | 123+ | 17.5+ | 120+ | Amplamente disponível (low 2024-05-13; high 2026-11-13) | Manter fallback com `@media (prefers-color-scheme)` e cores explícitas, como o `@supports not (color: light-dark(...))` atual; corrigir o contraste dos links nesse caminho. |
| [`@scope`](https://webstatus.dev/features/scope) | 143+ | 26.4+ | 146+ | Recém-disponível (2026-03-24) | Prefixos de classe/BEM ou escopo por componente; at-rule ignorada sem suporte. |
| [`text-box`](https://webstatus.dev/features/text-box) | 133+ | 18.2+ | 154+ | Recém-disponível (2026-08-18) | Ajuste fino de espaço vertical; `line-height`/padding continuam funcionando. |
| [`field-sizing`](https://webstatus.dev/features/field-sizing) | 123+ | 26.2+ | 152+ | Recém-disponível (2026-06-16) | `rows`/largura fixa em textareas e inputs. |
| [`interpolate-size`](https://webstatus.dev/features/interpolate-size) | 129+ | — | — | Limitado (sem suporte em Safari/Firefox) | Não usar como requisito; alternativa com `grid-template-rows` ou animações discretas/`@starting-style`. |

Regra prática para todos: o HTML sem CSS moderno e sem JS deve continuar completo; recursos “Recém-disponível” (especialmente os de 12/2026, como anchor positioning e cross-document view transitions) entram como `@supports`/aprimoramento progressivo, nunca como base de layout ou navegação.

## 4. Hospedagem, custos e limites dos planos gratuitos

Consulta em 24/12/2026. O site é pequeno (~28 KB hoje), então qualquer um dos planos gratuitos sobra em capacidade; a decisão é sobre fluxo de deploy, limites e quantos provedores aparecem na política de privacidade.

| Opção | Custo no plano gratuito | Limites relevantes | Notas para este site | Fonte |
|---|---|---|---|---|
| **GitHub Pages + Cloudflare** (atual) | US$ 0; Pages é incluído no GitHub Free para repositórios públicos; Cloudflare Free US$ 0 | GitHub Pages: site publicado até 1 GB, limite suave de 100 GB/mês de banda, timeout de deploy de 10 min, limite suave de 10 builds/hora (não se aplica a workflow customizado com GitHub Actions), recomendação de 1 GB no repo. Cloudflare Free: CDN, SSL gratuito, DNS e DDoS. | Mantém domínio, `CNAME` e setup atuais. GitHub Pages não permite headers HTTP customizados diretamente; se precisar de CSP/headers, usar Transform Rules do Cloudflare. Desligar Email Obfuscation do Cloudflare é ajuste de painel. | [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [GitHub plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) · [Cloudflare Free](https://www.cloudflare.com/plans/free/) |
| **Cloudflare Pages** (build do Git ou upload via Wrangler/Actions) | US$ 0 no Free; requisições a assets estáticos são gratuitas e ilimitadas no Free e no pago; Functions contam na cota de Workers (100.000 requisições/dia no Free) | 500 builds/mês, 1 build simultâneo, timeout de 20 min por build, até 20.000 arquivos, 25 MiB por asset, 100 domínios customizados por projeto; deployments retidos 30 dias (ou 100 mais recentes). | Traz previews por branch/PR, `_headers`/`_redirects` e fica num provedor só (Cloudflare) em vez de GitHub Pages + Cloudflare. Exige conectar o GitHub ao Cloudflare ou guardar um token de deploy no Actions; migração de DNS/domínio é um passo a mais. | [Limites](https://developers.cloudflare.com/pages/platform/limits/) · [Preços de Functions](https://developers.cloudflare.com/pages/functions/pricing/) · [Preços Workers/Pages](https://www.cloudflare.com/plans/developer-platform/) |
| **Netlify Free** | US$ 0; plano Free com 300 créditos (o consumo é compartilhado entre deploys, banda e requisições) | 15 créditos por deploy de produção; 20 créditos/GB de banda; 2 créditos por 10 mil requisições. Sem outros gastos, 300 créditos equivalem a 20 deploys/mês ou 15 GB/mês ou 1,5 milhão de requisições/mês — não tudo ao mesmo tempo. | Funciona, mas o modelo de créditos é menos previsível que GitHub Pages/Cloudflare Pages para um site estático simples. Não é necessário criar conta para esta pesquisa. | [Netlify Pricing](https://www.netlify.com/pricing/) |
| **CI/CD** — GitHub Actions | US$ 0 para runners padrão em repositórios públicos; no GitHub Free privado há US$ 12/mês de compute incluído | Armazenamento de artifacts no Free: 500 MB (compartilhado com GitHub Packages); cache: 10 GB por repo. Exemplo da doc: US$ 0,006/min em runner Linux 2-core; US$ 12 cobrem ~2.000 min/mês. | O repo público (condição do Pages no GitHub Free) tem builds de CI com runner Linux gratuitos; se o repo for privado, o Free inclui US$ 12/mês de compute. Para não gastar storage, guardar baselines visuais no próprio repo e subir relatórios só quando falhar, com retenção curta. | [Billing do Actions](https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions) · [GitHub plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) |

**Sobre continuar no GitHub Pages:** os limites (1 GB, 100 GB/mês, 10 min) são ordens de grandeza acima deste site, e usar um workflow customizado remove o limite de 10 builds/hora. O problema atual não é capacidade, é publicar a raiz inteira da `main` sem testes. Montar um diretório `_site` com allowlist (páginas, CSS, fontes, imagens, `favicon.svg`, `CNAME`, `robots.txt`, `sitemap.xml`, `og`) no workflow resolve isso sem build de framework. Cloudflare Pages passa a valer a pena se previews de PR, `_headers` ou reduzir a dois provedores (Cloudflare + GitHub só como repo) forem prioridade.

## 5. CI, testes de acessibilidade e de regressão visual

### Ferramentas e limites gratuitos

Consulta em 24/12/2026. Todas as versões npm abaixo foram lidas do registro npm na data; licenças vêm do metadado do pacote.

| Ferramenta | Versão / custo | Uso neste site | Limite/cuidado no plano gratuito | Fonte |
|---|---|---|---|---|
| **Playwright** + `@playwright/test` | `1.66.1` (17/12/2026), Apache-2.0, US$ 0; Node `>=20` | Testes de fumaça, teclado, JS desligado, temas/viewports e snapshots visuais com `toHaveScreenshot()`. | Sem cota de serviço; custo é tempo de CI e download de browsers. Golden screenshots devem ser gerados no mesmo SO/navegador do CI (a doc avisa que renderização varia por SO/versão). | [npm](https://www.npmjs.com/package/@playwright/test/v/1.66.1) · [visual comparisons](https://playwright.dev/docs/test-snapshots) · [CI](https://playwright.dev/docs/ci-intro) |
| **axe-core** + **@axe-core/playwright** | `4.14.1` (axe-core em 16/11/2026; wrapper em 24/11/2026), MPL-2.0, US$ 0; wrapper exige Node `>=22.12` | Auditoria automatizada WCAG nas três páginas (e futuros casos), temas claro/escuro e viewports 320/768/1440. | Sem cota; roda local/CI. Cobre apenas a parte automatizável — não substitui teste manual de teclado/leitor de tela. | [axe-core npm](https://www.npmjs.com/package/axe-core/v/4.14.1) · [@axe-core/playwright npm](https://www.npmjs.com/package/@axe-core/playwright/v/4.14.1) · [README](https://github.com/dequelabs/axe-core-npm/blob/develop/packages/playwright/README.md) |
| **Lighthouse** + **Lighthouse CI** | `13.9.1` (19/12/2026) e `@lhci/cli` `0.18.0` (17/12/2026), Apache-2.0, US$ 0; Node `>=22.19` | Asserções de acessibilidade, performance, SEO e boas práticas; suporta site estático sem build via `staticDistDir`. | Gratuito. Evitar `temporary-public-storage` (relatórios ficam públicos por URL); usar assertions com relatórios locais/artifacts. | [npm lighthouse](https://www.npmjs.com/package/lighthouse/v/13.9.1) · [npm @lhci/cli](https://www.npmjs.com/package/@lhci/cli/v/0.18.0) · [docs](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/getting-started.md) |
| **html-validate** | `11.30.0` (20/12/2026), MIT, US$ 0 | Validar HTML (aninhamento, atributos, labels, headings) antes dos testes de browser. | Sem cota; complementa, não substitui axe/Lighthouse. | [npm](https://www.npmjs.com/package/html-validate/v/11.30.0) |
| **Argos** (opcional, SaaS) | Hobby US$ 0 | Comparação visual com revisão em PR integrada ao GitHub, se snapshots locais não bastarem. | 5.000 screenshots/mês, retenção de 30 dias, 50 MB por arquivo; uso comercial e repos privados permitidos no Hobby; screenshots saem da máquina e vão para o serviço. | [Argos Pricing](https://argos-ci.com/pricing) |
| **Chromatic** (opcional, SaaS) | Free US$ 0 | Alternativa mais focada em Storybook/componentes; para site estático é mais peso do que benefício imediato. | 5.000 snapshots faturados/mês, projetos e colaboradores ilimitados no Free; também envia screenshots para fora. | [Chromatic Pricing](https://www.chromatic.com/pricing) |
| **BackstopJS** | `6.3.25` (última publicação em 07/09/2024), MIT, US$ 0 | Alternativa OSS de regressão visual. | Sem cota, mas está sem release recente; Playwright já cobre o caso e é mantido ativamente. | [npm](https://www.npmjs.com/package/backstopjs/v/6.3.25) |

### Desenho sugerido do workflow

1. Disparar em `pull_request` e `push` na `main`, com `concurrency` para cancelar execuções antigas da mesma ref.
2. `npm ci` com Node 24 (ou `>=22.23.4`, compatível com Astro 7, LHCI e wrapper do axe; o ambiente atual já tem Node `v24.24.0`). Dependências de teste ficam em `devDependencies`, nunca no site publicado.
3. Validar HTML com `html-validate`.
4. Playwright:
   - fumaça em `/`, `/impressum.html`, `/datenschutz.html` (e estudos de caso futuros), sem erros de console/404;
   - axe em cada página nos temas claro/escuro e larguras 320/768/1440;
   - `javaScriptEnabled: false` para garantir conteúdo e navegação completos sem JS;
   - `reducedMotion: 'reduce'` para o desenho alternativo;
   - navegação por teclado (skip link, ordem de foco, foco visível, `<details>`/popover/dialog quando existirem).
5. Regressão visual com Playwright `toHaveScreenshot()` nos mesmos eixos (páginas × 320/768/1440 × claro/escuro × movimento reduzido × JS ligado/desligado). Commitar os golden files no repo; opcionalmente, se o volume crescer, enviar os mesmos screenshots ao Argos Hobby (5.000/mês) para UI de revisão — decisão explícita por causa da saída de dados.
6. Lighthouse CI com `staticDistDir: '_site'` (ou `./` se ainda não houver staging), assertions para acessibilidade/SEO/performance, sem upload para storage público.
7. Job de deploy só em `push` na `main`, dependente de todos os testes: montar `_site/` com allowlist (não copiar `docs/`, testes, `package.json`, `.github/`), manter `CNAME`, rodar `actions/configure-pages@v5`, `actions/upload-pages-artifact@v4` e `actions/deploy-pages@v4`. A doc atual do GitHub Pages mostra esse conjunto de actions e permissões `pages: write` + `id-token: write`. (Referências: [custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), consulta em 24/12/2026.)
8. Testes manuais continuam no gate de review: teclado real, leitor de tela (VoiceOver/NVDA), zoom 200%, contraste visual e uma passada em 320px. Testes automatizados não provam conformidade WCAG 2.2 AA sozinhos.

### Privacidade e GDPR no pipeline

- O site publicado deve continuar sem requisições a terceiros: fontes em WOFF2 no repo, imagens/OG locais, sem Google Fonts, sem analytics. Astro, Eleventy e Hugo conseguem isso; o pipeline de imagem (Sharp/Hugo) roda em build, não no navegador.
- Testes de CI rodam contra o próprio site e não coletam dados de visitantes. Ainda assim, baselines e relatórios do Playwright podem conter screenshots do site; se forem para Argos/Chromatic, isso é uma transferência de dados para outro operador. Preferência padrão: manter snapshots no repo/artifacts do GitHub. Se adotar SaaS de visual testing, documentar na política de privacidade.
- A política atual só cita GitHub Pages e precisa citar o Cloudflare (hoje na frente do site); qualquer serviço de CI/SaaS que receba dados do site também entra, mesmo que sejam apenas imagens das páginas. O `mailto:` e o Email Obfuscation do Cloudflare são decisão de painel (fora desta etapa), mas o link precisa funcionar sem JS.

## 6. Riscos e não verificado

- **Não rodei builds de Astro, Eleventy ou Hugo** nesta etapa (restrição de não instalar nada na máquina; experimentos só seriam permitidos em diretório temporário). Portanto, tempos de build, tamanho de `node_modules`, bundle final e atrito real de migração **não foram medidos**.
- **Compatibilidade de versões:** Astro 7.5.3, Eleventy 3.2.0 e Hugo 0.173.0 são releases muito recentes (21–23/12/2026); riscos de regressão específicos dessas versões não foram testados aqui. Eleventy 4 está em alpha e não deve ser adotado.
- **Suporte de navegador:** os dados são um snapshot de `web-features@3.51.0`/webstatus.dev em 24/12/2026. Features “Recém-disponível” mudam de status; repetir a consulta antes de decidir depender de anchor positioning ou cross-document view transitions.
- **Preços e limites:** planos gratuitos mudam sem aviso; Netlify já usa créditos e o cálculo de equivalência é aritmética da tabela pública, não uma simulação de uso. Não verifiquei a página de preços do Percy (retornou vazia na consulta) e não a usei.
- **Cloudflare:** configurações reais da conta (Email Obfuscation, Transform Rules, cache, headers) não foram acessadas nem alteradas; o brief já registra o comportamento de produção.
- **Fontes/licenças:** não escolhi fontes nesta etapa; qualquer fonte aberta self-hosted precisa checar licença e subset antes de entrar no repo.

## 7. Fontes principais (todas consultadas em 24/12/2026)

- [Brief do redesign](00-brief.md) e arquivos do repo na base `8690446`: `index.html`, `datenschutz.html`, `impressum.html`, `styles.css`, `favicon.svg`.
- [web-features 3.51.0 no npm](https://www.npmjs.com/package/web-features/v/3.51.0); [webstatus.dev](https://webstatus.dev) (páginas por recurso linkadas na tabela).
- [Astro — instalação](https://docs.astro.build/en/install-and-setup/), [por que Astro](https://docs.astro.build/en/concepts/why-astro/), [imagens](https://docs.astro.build/en/guides/images/), [content collections](https://docs.astro.build/en/guides/content-collections/), [npm astro 7.5.3](https://www.npmjs.com/package/astro/v/7.5.3).
- [Eleventy — docs](https://www.11ty.dev/docs/), [layouts](https://www.11ty.dev/docs/layouts/), [image plugin](https://www.11ty.dev/docs/plugins/image/), [npm @11ty/eleventy 3.2.0](https://www.npmjs.com/package/@11ty/eleventy/v/3.2.0), [npm @11ty/eleventy-img 7.1.1](https://www.npmjs.com/package/@11ty/eleventy-img/v/7.1.1).
- [Hugo 0.173.0 release](https://github.com/gohugoio/hugo/releases/tag/v0.173.0), [instalação Linux](https://gohugo.io/installation/linux/), [image processing](https://gohugo.io/content-management/image-processing/).
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [GitHub plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans), [custom workflows com GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [GitHub Actions billing](https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions).
- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Cloudflare Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/), [Cloudflare Workers/Pages pricing](https://www.cloudflare.com/plans/developer-platform/), [Cloudflare Free plan](https://www.cloudflare.com/plans/free/).
- [Netlify Pricing](https://www.netlify.com/pricing/).
- [Playwright test snapshots](https://playwright.dev/docs/test-snapshots), [Playwright CI](https://playwright.dev/docs/ci-intro), [axe-core npm](https://www.npmjs.com/package/axe-core/v/4.14.1), [@axe-core/playwright npm](https://www.npmjs.com/package/@axe-core/playwright/v/4.14.1), [Lighthouse CI getting started](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/getting-started.md), [Argos Pricing](https://argos-ci.com/pricing), [Chromatic Pricing](https://www.chromatic.com/pricing), [BackstopJS npm](https://www.npmjs.com/package/backstopjs/v/6.3.25), [html-validate npm](https://www.npmjs.com/package/html-validate/v/11.30.0).

## 8. Recomendação, migração e sinais para mudar de ideia

### Recomendação

**Não adotar framework agora: manter HTML/CSS puro e melhorar o deploy com CI.** O site tem três páginas, ~28 KB, zero imagens raster e uma exigência central de HTML/CSS nativos; Astro, Eleventy e Hugo adicionariam Node, lockfile, build e atualizações recorrentes para resolver um problema (repetição de layout) que ainda cabe em três arquivos e que os testes podem vigiar. O ganho real imediato está em **parar de publicar a raiz da `main` sem verificação**: workflow de CI com validação de HTML, Playwright + axe (acessibilidade, teclado, JS desligado, temas, viewports, movimento reduzido), snapshots visuais e Lighthouse CI, seguido de deploy por artifact montado com allowlist. Isso mantém o domínio, o `CNAME`, o Cloudflare e o GitHub Pages, custa US$ 0 no repo público e preserva a simplicidade que o redesign quer demonstrar.

Se a decisão for migrar para SSG no futuro, a primeira escolha é **Eleventy**: resolve header/footer com layouts, mantém HTML/CSS como centro, tem plugin de imagem oficial e superfície pequena. Astro passa a compensar se estudos de caso em Markdown com validação de schema, componentes reutilizáveis e integrações forem parte do plano; Hugo só se “zero Node” for requisito explícito.

### Caminho de migração em passos

**Agora (sem trocar de stack, ~1 dia de trabalho):**

1. Fechar o redesign e substituir os arquivos finais na raiz (ou em uma pasta de staging), preservando as URLs atuais e o `CNAME`.
2. Adicionar `package.json` apenas com devDependencies de teste (Playwright, `@axe-core/playwright`, `@lhci/cli`, `html-validate`) e os testes; não adicionar JavaScript de runtime ao site.
3. Criar `.github/workflows/ci.yml`: validação de HTML, Playwright (axe, teclado, JS off, reduced motion, 320/768/1440, claro/escuro) e snapshots visuais; Lighthouse CI com assertions e sem upload público.
4. Criar o workflow de deploy: montar `_site/` com allowlist, rodar os testes, publicar com `actions/upload-pages-artifact@v4` e `actions/deploy-pages@v4`, e mudar a fonte de publicação do GitHub Pages para **GitHub Actions** (em vez de branch `main`).
5. Gerar os golden screenshots no Ubuntu do CI, revisar o primeiro diff e ativar branch protection exigindo o check de CI em PRs (quando o repo permitir).
6. Atualizar a política de privacidade para citar Cloudflare e qualquer serviço de CI/SaaS adotado; verificar que nenhum arquivo interno (`docs/`, testes) foi para `_site/`.

**Se/quando migrar para Eleventy (gatilho na próxima seção):**

1. Criar `package.json` com `@11ty/eleventy@3.2.0` (fixar a versão; ignorar o alpha 4) e Node 24 no CI.
2. Mover as páginas para `src/` usando Nunjucks/HTML, extrair `<head>`, header, footer e navegação para `_includes/layouts/base.njk`; manter o CSS como está em `styles.css` (passthrough/cópia para `_site/`).
3. Modelar estudos de caso como collection Markdown ou templates HTML; usar o plugin de imagem quando existirem imagens, com Sharp fixado e cache no CI.
4. Apontar o workflow de deploy para `_site/`; rodar exatamente os mesmos testes/Playwright/snapshots antes de trocar a fonte do Pages; comparar screenshots da home e das páginas legais antes/depois.
5. Atualizar a documentação do repo e a política de privacidade se algum serviço novo entrar; remover o deploy direto da `main`.

### O que faria eu mudar de ideia

- **Estudos de caso confirmados em quantidade (≳5–6 páginas de conteúdo) ou conteúdo em Markdown com metadados repetidos** → migrar para Eleventy; se precisar de validação de schema, componentes reutilizáveis e integrações, Astro.
- **Imagens passarem a ser centrais** (muitas capturas, múltiplas larguras/formatos, `og:image` gerada por página) → pipeline de build com Astro/Eleventy ou Hugo deixa de ser overkill; ainda dá para avaliar antes o custo de gerar variantes manualmente.
- **Necessidade de ilhas interativas/JS de UI ou i18n estruturado** → Astro (mantendo zero JS onde não for necessário).
- **Requisito de não ter Node/npm no CI e builds muito rápidos** → Hugo com binário fixado.
- **Precisar de previews automáticos por PR, `_headers`/CSP gerenciados em arquivo ou um único provedor de borda** → Cloudflare Pages em vez de GitHub Pages + Cloudflare.
- **Se o custo/manutenção de CI com Playwright se provar desproporcional** (poucas mudanças por ano) → manter apenas `html-validate` + Lighthouse CI e um teste manual documentado; não abandonar a validação de acessibilidade.
