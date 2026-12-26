# Guia de Organização e Manutenção — Lab. Virtual de Estrutura da Matéria (FCT Unesp)

Este guia resume a estrutura de produção do site para facilitar futuros ajustes sugeridos pelos colegas sem risco de quebrar caminhos relativos.

## 1. Por que os scripts de produção permanecem na raiz
Todos os 9 jogos em `simulações e jogos/<experimento>/jogo.html` e as páginas principais carregam os motores via caminhos relativos (`../../arena-combate.js`, `../../motor-minigame.js`, `../../logo_atomo.png`, etc.). Manter os arquivos de produção na raiz garante **zero links quebrados** ao abrir o site localmente (`file://`) ou ao subir em hospedagem estática.

## 2. Pasta de arquivos auxiliares (fora da produção)
- `_prototipos_e_backups/prototipos/`: guarda as 9 versões históricas do `prototipo-arenas*.html` (nenhum arquivo de produção referencia essa pasta; pode ser removida antes do upload final, se desejar).
- `_backup_pre_etapa3/`: backup prévio dos motores antes da Etapa 3 (também não referenciado pela produção).

## 3. Onde mexer rapidamente se surgirem ajustes dos colegas

### Layout compacto V2 (1 tela) e visibilidade dos simuladores
- **`arena-combate.js`** (seção `LAYOUT COMPACTO V2 (TODOS OS 9 MUNDOS · 1 TELA)`):
  - **HUD compacto global** (`body.mg-hud-v2`): controla a barra superior nas telas de Mapa Quântico, Fases e Resumo Final.
  - **Proporção das colunas**: `.mg-arena-split` (`0.96fr / 1.04fr` em quiz) e `.mg-arena-split--pratica` (`0.64fr / 1.36fr` em fases com experimento).
  - **Alternativas em grade `2×2`** nas missões de previsão com simulador: `body.mg-layout-v2 .mg-arena-split--pratica .mg-opcoes`.
  - **Alturas por experimento** (`body.mg-layout-v2[data-jogo="..."]`): regras individuais para `thomson`, `filtro-wien`, `planck`, `carga-especifica` e `stefan-boltzmann` (separando canvas estático `960×520` dos canvas HiDPI dinâmicos com `width: 100%`).
  - **Tela cheia com cabeçalho/rodapé estáticos**: `body.mg-fullscreen-ativo .topbar`, `footer`, `.site-footer`, `.rodape`.

### Motor dos minigames, tela cheia, ajudas e modais
- **`motor-minigame.js`**:
  - `usarLayoutCompacto = true` e `document.body.dataset.jogo = cfg.id || ''`: ativa o layout V2 e identifica o jogo atual no `<body>`.
  - `renderizarQuizOuPrevisao()` e `renderizarPratica()`: posicionam `💡 Ajudas & Dicas` abaixo do Prof. Fóton na coluna esquerda nas missões com simulação/previsão/prática.
  - `mostrarAvisoTelaCheia()` e `centralizarTelaCheia()`: aviso do Prof. Fóton antes de entrar em Tela Cheia (`ESC` / `F`) e centralização suave sem travar rolagem.
  - `agendarModalFeedbackFoton()` / `mostrarModalFeedbackFoton()`: modal central de justificativa com delay para ver disparos/combos/dano + botão `👁 Olhar tela`.

### Pisos de altura HiDPI nos simuladores dos jogos
- `simulações e jogos/planck/jogo.html`: `H = Math.max(180, Math.round(rect.height || 260))`
- `simulações e jogos/carga especifica do eletron/jogo.html`: `H = Math.max(210, Math.round(rect.height || 300))`

## 4. Arquivos que não devem ser modificados sem necessidade
- Os 4 simuladores (`index.html`) desenvolvidos pelos colegas (`cubo-de-leslie`, `geiger-muller-radiacao`, `gota-de-oleo-millikan`, `michelson`).
- `boss-catastrofe.html` e `boss-catastrofe-dados.js`.
- Enunciados e alternativas originais das questões em cada `jogo.html`.
