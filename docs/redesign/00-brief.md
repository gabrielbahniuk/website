# Redesign do portfólio gabrielbahniuk.dev

Repo: `/home/ubuntu/apps/website` (base: `main` @ `3764beb`). Produção: https://gabrielbahniuk.dev/

## Objetivo

Este é o meu portfólio de Senior Software Engineer com foco em front-end. Hoje ele é correto, mas genérico: uma coluna de texto com pills. Quero que outro engenheiro abra, pense "uau, como ele fez isso?" e abra o DevTools para descobrir. Um recrutador precisa entender em 10 segundos quem eu sou, o que eu fiz e como falar comigo.

O resultado desta rodada:

1. Uma análise completa do site atual (UI, UX, estética, acessibilidade, conteúdo, performance, SEO).
2. Uma review separada de tech stack.
3. **Três protótipos navegáveis, com conceitos completamente diferentes**, para eu escolher um.

Pare depois dos protótipos. A versão final só começa quando eu escolher.

## Modelos

Estas escolhas são minhas e valem acima da tabela de `~/.agents/routing.md`.

| Trabalho | Modelo | Esforço |
|---|---|---|
| Análise, pesquisa, conceitos, tech stack e todas as reviews | `opencode-go/deepseek-v4.1-flash` (instância `opencode`) | `variant: max` |
| Orquestração e toda a implementação | `claude-opus-5-6` (instância `claudeAgent`) | `effort: low` |

- Não use Opus em medium ou acima em nenhuma etapa. O default do Opus no `delegate_task` é medium, então passe `effort: low` explicitamente em cada chamada.
- Use o id com prefixo `opencode-go/`, que é o da minha assinatura. O catálogo também lista o mesmo modelo com prefixo `opencode/`; não use esse.
- Se um modelo não estiver disponível, me avise em vez de trocar por outro.
- O DeepSeek aceita imagens. Nas reviews visuais, passe os caminhos dos screenshots para ele abrir, além do código.

## O que já foi verificado (24/12/2026)

Use como ponto de partida: confirme o que for barato confirmar e procure o que falta.

**Conteúdo**
- Dois dos três links de "Work" dão 404: Kids Depots (`/newsroom/kinderdepots-fruehstart-rente`) e Transactions Export (`/produkt-news/transaktionen-exportieren`). Para o primeiro, `https://de.scalable.capital/en/kidsaccounts` responde 200 e é um candidato. Para o segundo ainda não há substituto.
- Os projetos são só nomes em pills. Não dizem qual era o problema, qual foi o meu papel nem o resultado.
- O "About" é uma frase abstrata, e não há trajetória, stack, localização, idiomas ou CV.
- "Pocket Guide for brazilians" deveria ter "Brazilians" com maiúscula. O guia também tem um site publicado (https://gabrielbahniuk.github.io/guia-brasileiros-alemanha/), mas o link vai só para o repo.
- "Kids Depots" mistura inglês e alemão; a própria Scalable usa "Kids' accounts" em inglês.

**Páginas legais**
- A política de privacidade tem instruções de template publicadas: "Adjust this section if your host or setup requires…" e "Describe concrete periods here after you confirm them with the provider."
- O site passa pelo Cloudflare, que não é citado na política; ela só menciona o GitHub Pages.
- O Impressum cita `§ 55 Abs. 2 RStV`, substituído pelo `§ 18 Abs. 2 MStV`. O id `#tmg` também remete ao TMG, substituído pelo DDG.
- Proponha os textos corrigidos e marque o que eu devo conferir com uma fonte jurídica.

**Acessibilidade e UX**
- No tema claro, `opacity: .8` derruba o contraste dos links para cerca de 3,3:1 (visitados: 4,0:1). O mínimo AA é 4,5:1.
- As fontes estão em `px` e ignoram o tamanho de fonte configurado no navegador. Os títulos de seção têm 11px.
- A escolha de tema se perde ao navegar entre páginas, e o rótulo "Invert color theme" não informa o estado atual.
- Nas páginas legais, o `h1` é o meu nome e o título real da página é um `h2`.

**Técnico e SEO**
- Em produção, o Cloudflare reescreve o `mailto:` da home e injeta um script para decodificá-lo. Sem JS, o link de e-mail não funciona. Avalie desligar o Email Obfuscation (sou eu que faço isso, no painel).
- Faltam `og:image`, sitemap e dados estruturados (`Person`). O `<title>` da home é só o meu nome.
- O deploy é GitHub Pages direto da raiz da `main`, sem build. Qualquer arquivo que chegar à `main` fica público.

## Direção criativa

Os três conceitos precisam ser diferentes em **estrutura, navegação, tipografia, cor e tipo de movimento**. Se dois deles puderem ser descritos como "o mesmo site com outra pele", refaça um.

Pontos de partida, tirados de coisas reais minhas. O DeepSeek pode substituir qualquer um por uma ideia melhor, desde que explique por que é melhor:

- **A. Raio-X.** O site parece uma peça editorial impecável até o visitante ligar o modo raio-X e a página revelar como foi feita: grid, tokens, landmarks, ordem de foco, contrastes, e a linha de CSS por trás de cada efeito. O conteúdo é o mesmo nas duas camadas. Mostra a minha especialidade em vez de descrevê-la.
- **B. A travessia (currículo jogável).** Minha trajetória como um jogo de fases, no espírito do currículo interativo do Robby Leonardi (http://www.rleonardi.com/interactive-resume/), que é antigo e continua ótimo. O avatar pixel do `favicon.svg` (loiro, de óculos) anda do Brasil à Alemanha enquanto a página rola, e o meio de transporte muda com o terreno: a pé, de bike, de avião, de snowboard montanha abaixo. Carreira e projetos são lugares do caminho; academia, livros e viagens são paradas e itens para descobrir. A rolagem conduz tudo com CSS scroll-driven, e os itens abrem com elementos nativos (`popover`, `<details>`). Um modo com pulo e teclas pode existir como extra em JS, nunca como requisito. Precisa ter identidade própria: aprenda com a referência, não copie fases, arte nem layout. A referência é uma inspiração confirmada por mim, não um requisito: na etapa 2, percorra o site inteiro (http://www.rleonardi.com/ e o currículo interativo), anote o que ainda funciona, o que envelheceu (mobile, acessibilidade, performance, tempo até a informação) e o que o CSS atual permite fazer melhor. Se a análise apontar para um formato melhor que o jogo de fases, proponha-o. Um link sempre visível leva ao resumo sem jogar.
- **C. O extrato.** Eu trabalho com produtos financeiros regulados, então o portfólio é um documento financeiro levado a sério: projetos como lançamentos que se expandem em detalhes, tipografia tabular, carimbos, linhas finas, picote, versão impressa perfeita via `@media print`. O humor está na precisão.

**Referências.** Pesquise pelo menos 10 sites e abra cada um de verdade. Inclua alguns de fora do mundo dev (editorial, museus, jogos, material impresso). Sugestões: lynnandtonic.com, rauno.me, nerdy.dev, robbowen.digital, ciechanow.ski, maggieappleton.com, poolsuite.net, bruno-simon.com, csszengarden.com. Para cada um, anote uma técnica ou decisão que vale aprender. Não copie layouts.

**Evite o que todo portfólio dev já tem:** terminal falso com texto digitado, bento grid, gradiente roxo, glassmorphism, cursor customizado, barras de porcentagem de skills, parede de logos de tecnologia, hero "Hi, I'm…" com fade-in em tudo.

## Público e quem eu sou

- **Público:** recrutadores, outros devs e clientes freelance. A mesma página atende os três em camadas: a primeira tela diz quem eu sou, o que faço e como falar comigo (recrutador e cliente); os projetos provam (cliente e dev); a execução e os detalhes escondidos impressionam (dev). Não crie três versões do site nem peça para o visitante se identificar.
- **Eu fora do trabalho:** snowboard, bike, academia, livros, tecnologia e viagens. Isso aparece nos **três** conceitos, cada um do seu jeito, integrado à ideia central e não como uma lista de hobbies com ícones. Títulos de livros, destinos, picos e marcas pessoais são fatos: use `[TODO]`.
- **Trajetória:** entra nos três conceitos. O conteúdo confirmado é só: Senior Software Engineer, atualmente na Scalable Capital, GitHub desde 2014. Empresas anteriores, datas e cidades são `[TODO]`.
- Confirme comigo, na lista de perguntas, se posso anunciar disponibilidade para freelance, já que tenho emprego atual. Até lá, use um convite neutro para contato.

## Regras técnicas

- HTML nativo primeiro: `<dialog>`, Popover API, `<details name>`, landmarks reais. ARIA só onde o HTML não resolve.
- CSS antes de JS. Considere scroll-driven animations, view transitions entre páginas, anchor positioning, `@starting-style`, `@property`, container queries e style queries, `:has()`, subgrid, `oklch()`, `linear()`, `text-wrap: balance` e `sibling-index()`.
- Confira o suporte atual de cada recurso em webstatus.dev ou MDN, não de memória. O que ainda não for Baseline entra como melhoria progressiva com `@supports`: sem ele, a página continua completa e bonita.
- JS só quando CSS e HTML não dão conta, em poucas linhas e com o motivo anotado. Exemplo legítimo: lembrar o tema escolhido. Todo o conteúdo e a navegação funcionam sem JS.
- Fontes e assets hospedados no próprio site. Nenhuma requisição a terceiros, por causa do GDPR.
- WCAG 2.2 AA, temas claro e escuro, teclado completo e bom uso a partir de 320px.
- `prefers-reduced-motion` recebe uma versão desenhada para isso, não apenas animações desligadas. Animações de rolagem não sequestram o scroll.

## Conteúdo

- O site continua em inglês. Escreva textos específicos, em primeira pessoa e sem clichê.
- **Não invente nada**: cargos, datas, métricas, clientes, depoimentos ou o meu papel em um projeto. Onde faltar um fato, use um marcador visível como `[TODO: resultado do projeto]` e junte tudo em uma lista única de perguntas para mim.
- Fontes públicas permitidas: o site atual, os meus repos no GitHub e as páginas públicas da Scalable Capital. Os repos de estudo de 2018 a 2023 não representam o meu nível atual; não os destaque.
- Não sugira divulgar informação interna do meu empregador.

## Etapas

Crie a branch `redesign/exploration` a partir da `main`. Os documentos ficam em `docs/redesign/` e os protótipos em `prototypes/`, somente nessa branch.

1. **Análise** (DeepSeek max) → `docs/redesign/01-audit.md`
   Capture screenshots do site atual em 320, 768 e 1440px, nos temas claro e escuro, com o Chrome já instalado (`/usr/bin/google-chrome`). O modo headless não abre janelas mais estreitas que cerca de 500px, então use emulação de viewport via CDP para 320. Cada achado traz severidade, evidência, onde fica e a correção proposta. Separe o que vale para qualquer redesign do que só existe no layout atual.

2. **Conceitos** (DeepSeek max) → `docs/redesign/02-concepts.md`
   Referências pesquisadas e os três conceitos. Cada um com: a ideia em uma frase, wireframe em ASCII para desktop e mobile, paleta em `oklch`, tipografia com fontes de licença aberta, o momento "uau" e como construí-lo em CSS, comportamento com movimento reduzido, riscos e textos propostos.

3. **Tech stack** (DeepSeek max, em contexto separado) → `docs/redesign/03-tech-stack.md`
   Compare continuar com HTML/CSS puro, Astro e pelo menos mais uma opção que você considere forte. Avalie o que cada uma resolve **neste** site: repetição de header e footer em três páginas, crescimento para estudos de caso, otimização de imagens, deploy, manutenção daqui a dois anos. Inclua hospedagem (GitHub Pages atrás do Cloudflare ou outra), CI, testes de acessibilidade e de regressão visual. Termine com uma recomendação e com o que faria você mudar de ideia. "Não mudar nada" é uma resposta válida.

4. **Protótipos** (Opus low, um implementador novo por conceito) → `prototypes/a/`, `prototypes/b/`, `prototypes/c/`
   HTML e CSS puros, independentes da decisão de stack. Cada um tem a home completa e um projeto detalhado, com qualidade para mostrar a alguém. Cada implementador recebe só o próprio conceito, a parte da análise que vale para qualquer redesign e as regras deste prompt. Rode um por vez, ou dois em paralelo com worktrees separadas.

5. **Review** (DeepSeek max, contexto novo por protótipo)
   Revise o SHA exato, com screenshots nas mesmas larguras e temas da etapa 1, mais movimento reduzido e JS desligado. Verifique acessibilidade com axe e navegação por teclado. Além de bugs, responda: o conceito sobreviveu à implementação? O momento "uau" funciona? Parece um template? Os achados bloqueantes voltam para o implementador, com no máximo duas rodadas por protótipo.

As etapas 1 e 3 podem rodar em paralelo. Instale ferramentas de teste só via `npx` ou em diretório temporário, sem mexer na configuração da máquina.

## Entrega

Não abra PR, não faça merge e não altere produção nesta rodada. Faça commits na branch local e termine com:

- Como abrir cada protótipo localmente e um screenshot desktop e um mobile de cada.
- Comparação curta dos três: para quem cada um funciona melhor, ponto fraco e esforço para finalizar. Diga qual você escolheria.
- A recomendação de tech stack em um parágrafo.
- As correções que valem para o site atual já, sem esperar o redesign.
- A lista única de perguntas de conteúdo para mim.
- O que não foi verificado ou ficou pendente da review.
