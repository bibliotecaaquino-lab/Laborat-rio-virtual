/**
 * motor-minigame.js (v2.0 — Fluxo Overworld Mapa Quântico + 3 Mundos)
 * Motor padronizado para os Minigames Interativos do
 * Laboratório Virtual de Estrutura da Matéria (FCT Unesp · Presidente Prudente).
 *
 * Fluxo estilo Overworld (Opção B):
 *   1. Tela inicial = Mapa Quântico (mapa-quantico.js) com 3 grandes ilhas/portais
 *      + Prof. Fóton + Tour guiado.
 *   2. Clicar no Mundo desbloqueado abre a sequência de missões em tela limpa
 *      (sem o mapa disputando espaço com o quiz ou o simulador do tubo).
 *   3. Ao concluir o último desafio do Mundo 1, retorna ao Mapa Quântico,
 *      Prof. Fóton parabeniza e o Mundo 2 é desbloqueado com animação (idem para o Mundo 3).
 *   4. Ao concluir o Mundo 3 (Chefe Final), exibe a Insígnia + Resumo + Relatório
 *      sem nenhum campo de texto livre.
 *
 * Dependências: prof-foton.js, mapa-quantico.js (opcionalmente cai em fallback)
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'motor-minigame-styles-v2';
  var STORAGE_KEY = 'lab_minigames_v1';

  var CONQUISTAS_CATALOGO = {
    'combo-3':      { icone: '🔥', nome: 'Em Sintonia',       desc: '3 acertos seguidos (2,0x)' },
    'combo-5':      { icone: '⚡', nome: 'Feixe Colimado',    desc: '5 acertos seguidos (3,0x)' },
    'ouro-perfeito':{ icone: '🏆', nome: 'Calibração Ouro',   desc: 'Concluiu com todas as vidas' },
    'explorador':   { icone: '🧭', nome: 'Mestre dos Mundos', desc: 'Concluiu os 3 Mundos' }
  };

  var SVG_CORACAO =
    '<svg class="mg-coracao" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>' +
    '</svg>';

  /* =========================================================================
     1. ESTILOS ESCOPADOS (.mg-*)
     ========================================================================= */
  function injetarEstilos() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.mg-root { display: flex; flex-direction: column; gap: 12px; }',

      /* HUD superior compacto */
      '.mg-hud {',
      '  display: grid;',
      '  grid-template-columns: auto 1fr auto;',
      '  align-items: center;',
      '  gap: 12px;',
      '  padding: 10px 14px;',
      '  background: var(--bg-card, #141b26);',
      '  border: 1px solid var(--borda, rgba(226,232,240,0.11));',
      '  border-radius: 14px;',
      '  box-shadow: var(--sombra-card, 0 1px 2px rgba(0,0,0,0.25));',
      '  transition: border-color 0.25s ease, box-shadow 0.25s ease;',
      '}',
      '.mg-hud.sobrecarga {',
      '  border-color: var(--ouro-borda, rgba(229,169,60,0.5));',
      '  box-shadow: 0 0 0 1px var(--ouro-borda), 0 0 18px rgba(229,169,60,0.14);',
      '}',
      '.mg-hud__esq { display: flex; align-items: center; gap: 10px; }',
      '.mg-vidas { display: flex; align-items: center; gap: 5px; }',
      '.mg-hud__lbl {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.65rem;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.08em;',
      '  color: var(--muted, #7c889b);',
      '}',
      '.mg-coracoes { display: flex; gap: 3px; }',
      '.mg-coracao { width: 17px; height: 17px; fill: #ef4444; transition: transform 0.2s ease, opacity 0.2s ease; }',
      '.mg-coracao.perdido { fill: none; stroke: var(--muted, #7c889b); stroke-width: 1.8; opacity: 0.35; transform: scale(0.86); }',
      '@keyframes mgShake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-4px)} 75%{transform:translateX(4px)} }',
      '.mg-vidas.dano { animation: mgShake 0.32s ease; }',

      '.mg-hud__centro { display: flex; flex-direction: column; gap: 5px; min-width: 130px; }',
      '.mg-prog-row { display: flex; align-items: center; gap: 8px; }',
      '.mg-prog-trilha { flex: 1; height: 6px; border-radius: 999px; background: var(--bg-item, rgba(12,16,23,0.6)); border: 1px solid var(--borda); overflow: hidden; }',
      '.mg-prog-fill { height: 100%; width: 0%; border-radius: 999px; background: linear-gradient(90deg, var(--accent, #6cb4ee), var(--ouro, #e5a93c)); transition: width 0.35s ease; }',
      '.mg-prog-txt { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.68rem; color: var(--txt-2, #b6c0cf); white-space: nowrap; }',

      '.mg-carga-row { display: flex; align-items: center; gap: 5px; }',
      '.mg-carga-lbl { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.61rem; color: var(--muted, #7c889b); }',
      '.mg-carga-seg { flex: 1; height: 4px; border-radius: 999px; background: var(--borda, rgba(226,232,240,0.12)); transition: background 0.25s ease, box-shadow 0.25s ease; }',
      '.mg-carga-seg.cheio { background: var(--mag, #c084fc); box-shadow: 0 0 8px rgba(192,132,252,0.5); }',

      '.mg-stats { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }',
      '.mg-chip {',
      '  display: inline-flex; align-items: center; gap: 4px;',
      '  padding: 4px 8px; border-radius: 999px;',
      '  border: 1px solid var(--borda); background: var(--bg-item, rgba(12,16,23,0.55));',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.7rem; font-weight: 600; color: var(--txt, #f1efe9);',
      '}',
      '.mg-chip .k { color: var(--muted, #7c889b); font-weight: 500; }',
      '.mg-chip.ouro { border-color: var(--ouro-borda); background: var(--ouro-soft); color: var(--ouro); }',
      '.mg-chip.accent { border-color: var(--accent-borda); background: var(--accent-soft); color: var(--accent); }',
      '.mg-chip.mag { border-color: var(--mag-borda); background: var(--mag-soft); color: var(--mag); }',
      '@keyframes mgPop { 0%{transform:scale(1)} 45%{transform:scale(1.13)} 100%{transform:scale(1)} }',
      '.mg-pop { animation: mgPop 0.34s ease; }',

      /* Palco da Missão */
      '.mg-painel {',
      '  background: var(--bg-card, #141b26);',
      '  border: 1px solid var(--borda, rgba(226,232,240,0.11));',
      '  border-radius: 16px;',
      '  padding: 18px 20px;',
      '  box-shadow: var(--sombra-card);',
      '}',
      '.mg-missao-bar {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  flex-wrap: wrap;',
      '  margin-bottom: 10px;',
      '  padding-bottom: 10px;',
      '  border-bottom: 1px solid var(--borda);',
      '}',
      '.mg-btn-voltar {',
      '  display: inline-flex; align-items: center; gap: 6px;',
      '  padding: 6px 11px; border-radius: 8px;',
      '  border: 1px solid var(--borda-forte);',
      '  background: var(--bg-item, rgba(12,16,23,0.55));',
      '  color: var(--txt-2); font-family: inherit; font-size: 0.76rem; font-weight: 600;',
      '  cursor: pointer; transition: border-color 0.15s ease, color 0.15s ease;',
      '}',
      '.mg-btn-voltar:hover { border-color: var(--accent-borda); color: var(--txt); }',
      '.mg-mundo-dots { display: flex; align-items: center; gap: 6px; }',
      '.mg-mdot {',
      '  width: 9px; height: 9px; border-radius: 50%;',
      '  background: var(--borda-forte);',
      '  transition: transform 0.2s ease, background 0.2s ease;',
      '}',
      '.mg-mdot.ativo { background: var(--accent); transform: scale(1.25); box-shadow: 0 0 8px var(--accent); }',
      '.mg-mdot.feito { background: var(--ok-txt, #86efac); }',
      '.mg-mdot.err { background: var(--err-txt, #fca5a5); }',

      '.mg-eyebrow {',
      '  display: inline-block;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.68rem; font-weight: 600; letter-spacing: 0.09em; text-transform: uppercase;',
      '  color: var(--accent); margin-bottom: 5px;',
      '}',
      '.mg-eyebrow.ouro { color: var(--ouro); }',
      '.mg-eyebrow.mag { color: var(--mag); }',
      '.mg-painel h1, .mg-painel h2 {',
      '  margin: 0 0 10px; font-family: "Newsreader", Georgia, serif; font-weight: 500;',
      '  line-height: 1.24; color: var(--txt);',
      '}',
      '.mg-painel h1 { font-size: clamp(1.4rem, 2.8vw, 1.85rem); }',
      '.mg-painel h2 { font-size: clamp(1.12rem, 2vw, 1.38rem); }',
      '.mg-sub { margin: 0 0 14px; font-size: 0.9rem; color: var(--txt-2); }',

      /* Barra de Power-ups + Timer */
      '.mg-powerups {',
      '  display: flex; align-items: center; justify-content: space-between;',
      '  gap: 8px; flex-wrap: wrap;',
      '  padding: 7px 11px; margin-bottom: 12px; border-radius: 10px;',
      '  background: var(--bg-elevado, #121822); border: 1px solid var(--borda);',
      '}',
      '.mg-powerups__lista { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }',
      '.mg-pup-btn {',
      '  display: inline-flex; align-items: center; gap: 5px;',
      '  padding: 5px 9px; border-radius: 8px;',
      '  border: 1px solid var(--mag-borda); background: var(--mag-soft);',
      '  color: var(--txt); font-family: inherit; font-size: 0.75rem; font-weight: 600;',
      '  cursor: pointer; transition: transform 0.12s ease, opacity 0.15s ease;',
      '}',
      '.mg-pup-btn:hover:not(:disabled) { transform: translateY(-1px); }',
      '.mg-pup-btn:disabled { opacity: 0.36; cursor: not-allowed; }',
      '.mg-pup-custo {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.65rem;',
      '  padding: 1px 5px; border-radius: 999px; background: rgba(0,0,0,0.22); color: var(--mag);',
      '}',
      '.mg-timer-wrap { display: flex; align-items: center; gap: 7px; font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.72rem; color: var(--ouro); }',
      '.mg-timer-bar { width: 76px; height: 5px; border-radius: 999px; background: var(--borda); overflow: hidden; }',
      '.mg-timer-fill { height: 100%; width: 100%; background: var(--ouro); transition: width 0.25s linear; }',
      '.mg-timer-fill.congelado { background: var(--accent); }',
      '.mg-timer-fill.esgotado { background: var(--muted); }',

      /* Opções do Quiz */
      '.mg-opcoes { display: grid; gap: 8px; margin-top: 8px; }',
      '.mg-opcao {',
      '  display: flex; align-items: flex-start; gap: 10px; width: 100%;',
      '  padding: 10px 13px; border-radius: 10px;',
      '  border: 1px solid var(--borda-forte); background: var(--bg-elevado, #121822);',
      '  color: var(--txt); text-align: left; font-family: inherit; font-size: 0.88rem; line-height: 1.44;',
      '  cursor: pointer; transition: border-color 0.15s ease, background 0.15s ease, opacity 0.2s ease;',
      '}',
      '.mg-opcao:hover:not(:disabled) { border-color: var(--accent-borda); background: var(--bg-card-hover, #192230); }',
      '.mg-opcao:disabled { cursor: default; }',
      '.mg-opcao-letra {',
      '  flex-shrink: 0; width: 24px; height: 24px; border-radius: 7px;',
      '  display: grid; place-items: center;',
      '  border: 1px solid var(--borda-forte); background: var(--bg-card);',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.74rem; font-weight: 700; color: var(--txt-2);',
      '}',
      '.mg-opcao.correta { border-color: var(--ok-borda); background: var(--ok-bg); }',
      '.mg-opcao.correta .mg-opcao-letra { background: var(--ok-txt); color: #0c1017; border-color: transparent; }',
      '.mg-opcao.errada { border-color: var(--err-borda); background: var(--err-bg); }',
      '.mg-opcao.errada .mg-opcao-letra { background: var(--err-txt); color: #0c1017; border-color: transparent; }',
      '.mg-opcao.apagada { opacity: 0.44; }',
      '.mg-opcao.eliminada { opacity: 0.22; text-decoration: line-through; pointer-events: none; }',

      /* Feedback imediato */
      '.mg-feedback {',
      '  margin-top: 12px; padding: 12px 14px; border-radius: 11px;',
      '  border: 1px solid var(--borda); font-size: 0.87rem; line-height: 1.5; display: none;',
      '}',
      '.mg-feedback.visivel { display: block; }',
      '.mg-feedback.ok { background: var(--ok-bg); border-color: var(--ok-borda); color: var(--txt); }',
      '.mg-feedback.err { background: var(--err-bg); border-color: var(--err-borda); color: var(--txt); }',
      '.mg-feedback.info { background: var(--accent-soft); border-color: var(--accent-borda); color: var(--txt); }',
      '.mg-feedback strong { display: block; margin-bottom: 3px; }',
      '.mg-feedback.ok strong { color: var(--ok-txt); }',
      '.mg-feedback.err strong { color: var(--err-txt); }',
      '.mg-feedback__diag { margin-top: 6px; padding-top: 6px; border-top: 1px dashed var(--borda-forte); font-size: 0.83rem; color: var(--txt-2); }',
      '.mg-feedback__bonus { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }',
      '.mg-tag-bonus {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.69rem; font-weight: 700;',
      '  padding: 2px 7px; border-radius: 999px; background: var(--ouro-soft); border: 1px solid var(--ouro-borda); color: var(--ouro);',
      '}',

      /* Botões de ação */
      '.mg-acoes {',
      '  display: flex; align-items: center; justify-content: space-between;',
      '  gap: 10px; flex-wrap: wrap; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--borda);',
      '}',
      '.mg-btn {',
      '  display: inline-flex; align-items: center; justify-content: center; gap: 7px;',
      '  padding: 9px 15px; border-radius: 10px; border: 1px solid transparent;',
      '  font-family: inherit; font-size: 0.85rem; font-weight: 600; cursor: pointer; text-decoration: none;',
      '  transition: transform 0.12s ease, opacity 0.15s ease, border-color 0.15s ease;',
      '}',
      '.mg-btn:active { transform: translateY(1px); }',
      '.mg-btn:disabled { opacity: 0.4; cursor: not-allowed; }',
      '.mg-btn-pri { background: var(--btn-pri-bg, #f1efe9); color: var(--btn-pri-txt, #0c1017); }',
      '.mg-btn-sec { background: transparent; border-color: var(--borda-forte); color: var(--txt-2); }',
      '.mg-btn-sec:hover:not(:disabled) { color: var(--txt); border-color: var(--accent-borda); }',

      /* Tela Final & Recompensas (sem input de texto) */
      '.mg-insignia-box {',
      '  display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 14px;',
      '  border: 1px solid var(--ouro-borda); background: var(--ouro-soft); margin: 12px 0;',
      '}',
      '.mg-insignia-ico {',
      '  width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center;',
      '  font-size: 1.65rem; background: var(--bg-card); border: 2px solid var(--ouro); flex-shrink: 0;',
      '}',
      '.mg-resumo-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin: 12px 0; }',
      '.mg-resumo-item { padding: 10px; border-radius: 10px; border: 1px solid var(--borda); background: var(--bg-elevado); text-align: center; }',
      '.mg-resumo-item b { display: block; font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 1.15rem; color: var(--txt); }',
      '.mg-resumo-item span { font-size: 0.68rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.05em; }',
      '.mg-conquistas-row { display: flex; flex-wrap: wrap; gap: 7px; margin: 10px 0 12px; }',
      '.mg-conq-pill {',
      '  display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px;',
      '  background: var(--accent-soft); border: 1px solid var(--accent-borda); font-size: 0.76rem; font-weight: 600; color: var(--txt);',
      '}',

      '@media (max-width: 820px) {',
      '  .mg-hud { grid-template-columns: 1fr; }',
      '  .mg-stats { justify-content: flex-start; }',
      '  .mg-resumo-grid { grid-template-columns: repeat(2, 1fr); }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =========================================================================
     2. PERSISTÊNCIA LOCAL (PASSAPORTE DO LABORATÓRIO)
     ========================================================================= */
  function lerProgressoGlobal() {
    var padrao = { xpTotal: 0, experimentos: {}, conquistas: {} };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return padrao;
      var parsed = JSON.parse(raw);
      return Object.assign(padrao, parsed || {});
    } catch (e) {
      return padrao;
    }
  }

  function salvarProgressoGlobal(dados) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(dados)); } catch (e) {}
  }

  function multiplicadorPorCombo(combo) {
    if (combo >= 5) return 3.0;
    if (combo >= 3) return 2.0;
    if (combo >= 2) return 1.5;
    return 1.0;
  }

  function formatarMult(m) {
    return m.toFixed(1).replace('.', ',') + 'x';
  }

  function typesetMath(el) {
    if (global.MathJax && typeof global.MathJax.typesetPromise === 'function') {
      global.MathJax.typesetPromise(el ? [el] : undefined).catch(function () {});
    }
  }

  /* =========================================================================
     3. INSTÂNCIA DO MOTOR DE MINIGAME (V2 — OVERWORLD MAPA QUÂNTICO)
     ========================================================================= */
  function iniciar(alvo, config) {
    injetarEstilos();
    var host = typeof alvo === 'string' ? document.querySelector(alvo) : alvo;
    if (!host) {
      console.error('[MotorMinigame] Elemento alvo não encontrado:', alvo);
      return null;
    }

    var cfg = Object.assign({
      id: 'experimento',
      titulo: 'Desafio do Laboratório',
      subtitulo: '',
      eyebrow: 'Minigame Oficial · FCT Unesp',
      temaMapa: 'thomson',
      urlSimulador: '',
      vidasIniciais: 3,
      fotonsIniciais: 1,
      tempoBonusSeg: 30,
      bloqueioSequencial: true,
      autoIniciarTour: true,
      insignia: { id: 'insignia', nome: 'Pesquisador', icone: '★', descricao: 'Expedição concluída.' },
      mundos: []
    }, config || {});

    var todasMissoes = [];
    cfg.mundos.forEach(function (mundo, mIdx) {
      (mundo.missoes || []).forEach(function (ms, sIdx) {
        ms._mundoIdx = mIdx;
        ms._subIdx = sIdx;
        ms._globalIdx = todasMissoes.length;
        todasMissoes.push(ms);
      });
    });

    var progGlobal = lerProgressoGlobal();
    var regExp = progGlobal.experimentos[cfg.id] || {
      recorde: 0,
      melhorCombo: 0,
      insigniaNivel: 'none',
      mundosConcluidos: []
    };

    var estado = {
      tela: 'mapa', // 'mapa' | 'jogando' | 'fim'
      mundoAtualIdx: 0,
      subIdx: 0,
      vidas: cfg.vidasIniciais,
      maxVidas: cfg.vidasIniciais,
      pontos: 0,
      recorde: regExp.recorde || 0,
      combo: 0,
      maxCombo: 0,
      cargaFoton: 0,
      fotons: cfg.fotonsIniciais,
      acertos: 0,
      erros: 0,
      puladas: 0,
      resultados: {},
      mundosConcluidos: {},
      respondido: false,
      timerSeg: cfg.tempoBonusSeg,
      timerCongelado: false,
      timerHandle: null,
      cleanupAtivo: null,
      usou5050: false,
      usouSonda: false,
      onSondaCallback: null,
      novasConquistas: [],
      tourIniciado: false
    };

    host.innerHTML = [
      '<div class="mg-root">',
      '  <section class="mg-hud" id="mg-hud" aria-label="Painel de status do jogo">',
      '    <div class="mg-hud__esq">',
      '      <div class="mg-vidas" id="mg-vidas">',
      '        <span class="mg-hud__lbl">Vidas</span>',
      '        <div class="mg-coracoes" id="mg-coracoes"></div>',
      '      </div>',
      '    </div>',
      '    <div class="mg-hud__centro">',
      '      <div class="mg-prog-row">',
      '        <div class="mg-prog-trilha"><div class="mg-prog-fill" id="mg-prog-fill"></div></div>',
      '        <span class="mg-prog-txt" id="mg-prog-txt">0 / ' + todasMissoes.length + '</span>',
      '      </div>',
      '      <div class="mg-carga-row" title="A cada 3 acertos seguidos você ganha +1 Fóton de Energia e recupera +1 vida (limite de 3)">',
      '        <span class="mg-carga-lbl">Energia p/ Fóton:</span>',
      '        <span class="mg-carga-seg" id="mg-cseg-0"></span>',
      '        <span class="mg-carga-seg" id="mg-cseg-1"></span>',
      '        <span class="mg-carga-seg" id="mg-cseg-2"></span>',
      '      </div>',
      '    </div>',
      '    <div class="mg-stats">',
      '      <div class="mg-chip ouro" id="mg-chip-xp"><span class="k">XP</span> <span id="mg-stat-xp">0</span></div>',
      '      <div class="mg-chip accent" id="mg-chip-mult"><span class="k">Mult</span> <span id="mg-stat-mult">1,0x</span></div>',
      '      <div class="mg-chip mag" id="mg-chip-fotons"><span class="k">⚡ Fótons</span> <span id="mg-stat-fotons">' + estado.fotons + '</span></div>',
      '      <div class="mg-chip"><span class="k">Recorde</span> <span id="mg-stat-rec">' + estado.recorde + '</span></div>',
      '    </div>',
      '  </section>',
      '  <div id="mg-foton-slot"></div>',
      '  <section id="mg-palco"></section>',
      '</div>'
    ].join('\n');

    var $hud = host.querySelector('#mg-hud');
    var $vidasWrap = host.querySelector('#mg-vidas');
    var $coracoes = host.querySelector('#mg-coracoes');
    var $progFill = host.querySelector('#mg-prog-fill');
    var $progTxt = host.querySelector('#mg-prog-txt');
    var $statXp = host.querySelector('#mg-stat-xp');
    var $statMult = host.querySelector('#mg-stat-mult');
    var $statFotons = host.querySelector('#mg-stat-fotons');
    var $statRec = host.querySelector('#mg-stat-rec');
    var $chipXp = host.querySelector('#mg-chip-xp');
    var $chipMult = host.querySelector('#mg-chip-mult');
    var $chipFotons = host.querySelector('#mg-chip-fotons');
    var $fotonSlot = host.querySelector('#mg-foton-slot');
    var $palco = host.querySelector('#mg-palco');

    function limparAnimacoesAtivas() {
      if (typeof estado.cleanupAtivo === 'function') {
        try { estado.cleanupAtivo(); } catch (_) {}
        estado.cleanupAtivo = null;
      }
    }

    function pulsarChip(el) {
      if (!el) return;
      el.classList.remove('mg-pop');
      void el.offsetWidth;
      el.classList.add('mg-pop');
    }

    function fotonFalar(opts) {
      if (global.ProfFoton && typeof global.ProfFoton.falar === 'function') {
        global.ProfFoton.falar(opts, $fotonSlot);
      }
    }

    function fotonMontar(opts) {
      if (global.ProfFoton && typeof global.ProfFoton.montarCard === 'function') {
        global.ProfFoton.montarCard($fotonSlot, opts);
      }
    }

    /* ---------------- TIMER DE BÔNUS ---------------- */
    function pararTimer() {
      if (estado.timerHandle) {
        clearInterval(estado.timerHandle);
        estado.timerHandle = null;
      }
    }

    function iniciarTimer() {
      pararTimer();
      estado.timerSeg = cfg.tempoBonusSeg;
      estado.timerCongelado = false;
      atualizarUITimer();
      estado.timerHandle = setInterval(function () {
        if (estado.respondido || estado.timerCongelado) return;
        estado.timerSeg = Math.max(0, estado.timerSeg - 1);
        atualizarUITimer();
        if (estado.timerSeg <= 0) pararTimer();
      }, 1000);
    }

    function atualizarUITimer() {
      var $txt = $palco.querySelector('#mg-timer-txt');
      var $fill = $palco.querySelector('#mg-timer-fill');
      if (!$txt || !$fill) return;
      if (estado.timerCongelado) {
        $txt.textContent = '⏸ ' + estado.timerSeg + 's (+50 XP)';
        $fill.className = 'mg-timer-fill congelado';
      } else if (estado.timerSeg > 0) {
        $txt.textContent = '⏱ ' + estado.timerSeg + 's (+50 XP)';
        $fill.className = 'mg-timer-fill';
      } else {
        $txt.textContent = 'Sem pressa!';
        $fill.className = 'mg-timer-fill esgotado';
      }
      var pct = Math.min(100, Math.round((estado.timerSeg / Math.max(1, cfg.tempoBonusSeg)) * 100));
      $fill.style.width = pct + '%';
    }

    /* ---------------- HUD & ESTADO DOS MUNDOS ---------------- */
    function atualizarHUD() {
      $coracoes.innerHTML = '';
      for (var i = 0; i < estado.maxVidas; i++) {
        var span = document.createElement('span');
        span.innerHTML = SVG_CORACAO;
        var svg = span.firstElementChild;
        if (i >= estado.vidas) svg.classList.add('perdido');
        $coracoes.appendChild(svg);
      }

      var concluidas = Object.keys(estado.resultados).length;
      var pct = todasMissoes.length ? Math.round((concluidas / todasMissoes.length) * 100) : 0;
      $progFill.style.width = pct + '%';
      $progTxt.textContent = concluidas + ' / ' + todasMissoes.length;

      for (var c = 0; c < 3; c++) {
        var seg = host.querySelector('#mg-cseg-' + c);
        if (seg) seg.classList.toggle('cheio', c < estado.cargaFoton);
      }

      var mult = multiplicadorPorCombo(estado.combo);
      $statXp.textContent = estado.pontos;
      $statMult.textContent = formatarMult(mult) + (estado.combo >= 2 ? ' (' + estado.combo + '🔥)' : '');
      $statFotons.textContent = estado.fotons;
      $statRec.textContent = estado.recorde;

      $hud.classList.toggle('sobrecarga', estado.combo >= 5);
    }

    function mundoConcluido(mIdx) {
      if (estado.mundosConcluidos[mIdx]) return true;
      var m = cfg.mundos[mIdx];
      if (!m || !m.missoes || !m.missoes.length) return false;
      return m.missoes.every(function (ms) { return !!estado.resultados[ms.id]; });
    }

    function mundoDesbloqueado(mIdx) {
      if (!cfg.bloqueioSequencial || mIdx === 0) return true;
      return mundoConcluido(mIdx - 1);
    }

    function calcularEstadoMundos() {
      var proximoIdx = 0;
      var lista = cfg.mundos.map(function (m, idx) {
        var feitas = (m.missoes || []).filter(function (ms) { return !!estado.resultados[ms.id]; }).length;
        var total = (m.missoes || []).length;
        var conc = mundoConcluido(idx);
        var desb = mundoDesbloqueado(idx);
        if (desb && !conc && proximoIdx === 0 && idx > 0 && mundoConcluido(0)) {
          proximoIdx = idx;
        }
        return { desbloqueado: desb, concluido: conc, feitas: feitas, total: total };
      });
      // Encontra o primeiro mundo desbloqueado ainda não concluído
      var ativo = lista.findIndex(function (s) { return s.desbloqueado && !s.concluido; });
      if (ativo === -1) ativo = Math.max(0, cfg.mundos.length - 1);
      return { lista: lista, ativoIdx: ativo };
    }

    /* ---------------- PONTUAÇÃO, COMBO & CONQUISTAS ---------------- */
    function desbloquearConquista(id) {
      var g = lerProgressoGlobal();
      if (!g.conquistas[id]) {
        g.conquistas[id] = { data: new Date().toISOString() };
        salvarProgressoGlobal(g);
        if (estado.novasConquistas.indexOf(id) === -1) estado.novasConquistas.push(id);
      }
    }

    function registrarAcerto(baseXP, missaoId, usouAgilidade) {
      estado.acertos += 1;
      estado.combo += 1;
      if (estado.combo > estado.maxCombo) estado.maxCombo = estado.combo;

      var mult = multiplicadorPorCombo(estado.combo);
      var xpBaseMult = Math.round(baseXP * mult);
      var bonusAgilidade = (usouAgilidade && estado.timerSeg > 0) ? 50 : 0;
      var total = xpBaseMult + bonusAgilidade;
      estado.pontos += total;

      var ganhouFoton = false;
      var recuperouVida = false;
      estado.cargaFoton += 1;
      if (estado.cargaFoton >= 3) {
        estado.cargaFoton = 0;
        estado.fotons += 1;
        ganhouFoton = true;
        pulsarChip($chipFotons);
        if (estado.vidas < estado.maxVidas) {
          estado.vidas = Math.min(estado.maxVidas, estado.vidas + 1);
          recuperouVida = true;
        }
      }

      if (estado.combo >= 3) desbloquearConquista('combo-3');
      if (estado.combo >= 5) desbloquearConquista('combo-5');

      if (estado.pontos > estado.recorde) estado.recorde = estado.pontos;
      if (missaoId) {
        estado.resultados[missaoId] = (estado.combo >= 2 || bonusAgilidade > 0) ? 'ouro' : 'ok';
      }

      pulsarChip($chipXp);
      if (estado.combo >= 2) pulsarChip($chipMult);
      atualizarHUD();

      return { total: total, mult: mult, bonusAgilidade: bonusAgilidade, ganhouFoton: ganhouFoton, recuperouVida: recuperouVida };
    }

    function registrarErro() {
      estado.vidas = Math.max(0, estado.vidas - 1);
      estado.combo = 0;
      estado.cargaFoton = 0;
      estado.erros += 1;
      $vidasWrap.classList.remove('dano');
      void $vidasWrap.offsetWidth;
      $vidasWrap.classList.add('dano');
      atualizarHUD();
    }

    /* ---------------- POWER-UPS ---------------- */
    function renderizarHTMLPowerups(m) {
      var ehEscolha = m.tipo === 'quiz' || m.tipo === 'previsao';
      var ehPratica = m.tipo === 'pratica' || m.tipo === 'bancada';
      return (
        '<div class="mg-powerups" id="mg-powerups">' +
        '  <div class="mg-powerups__lista">' +
        (ehEscolha ?
          '<button type="button" class="mg-pup-btn" id="mg-pup-5050" title="Elimina duas alternativas incorretas">' +
          '  <span>🎯 Filtro 50/50</span><span class="mg-pup-custo">⚡1</span>' +
          '</button>' : '') +
        (ehPratica ?
          '<button type="button" class="mg-pup-btn" id="mg-pup-sonda" title="Ativa guia visual de calibração no tubo">' +
          '  <span>🔬 Sonda de Calibração</span><span class="mg-pup-custo">⚡1</span>' +
          '</button>' : '') +
        '    <button type="button" class="mg-pup-btn" id="mg-pup-tempo" title="Congela o bônus de agilidade">' +
        '      <span>⏳ Dilatação Temporal</span><span class="mg-pup-custo">⚡1</span>' +
        '    </button>' +
        '    <button type="button" class="mg-pup-btn" id="mg-pup-pular" title="Pula esta missão sem perder vida e mantendo o combo">' +
        '      <span>⏭ Salto Quântico</span><span class="mg-pup-custo">⚡2</span>' +
        '    </button>' +
        '  </div>' +
        '  <div class="mg-timer-wrap" title="Acerte antes da barra acabar para ganhar 50 XP extras de agilidade">' +
        '    <span id="mg-timer-txt">⏱ ' + cfg.tempoBonusSeg + 's</span>' +
        '    <div class="mg-timer-bar"><div class="mg-timer-fill" id="mg-timer-fill"></div></div>' +
        '  </div>' +
        '</div>'
      );
    }

    function atualizarEstadoPowerups() {
      var $p50 = $palco.querySelector('#mg-pup-5050');
      var $pSonda = $palco.querySelector('#mg-pup-sonda');
      var $pTempo = $palco.querySelector('#mg-pup-tempo');
      var $pPular = $palco.querySelector('#mg-pup-pular');

      if ($p50) $p50.disabled = estado.respondido || estado.usou5050 || estado.fotons < 1;
      if ($pSonda) $pSonda.disabled = estado.respondido || estado.usouSonda || estado.fotons < 1;
      if ($pTempo) $pTempo.disabled = estado.respondido || estado.timerCongelado || estado.fotons < 1;
      if ($pPular) $pPular.disabled = estado.respondido || estado.fotons < 2;
    }

    function conectarEventosPowerups(m) {
      var $p50 = $palco.querySelector('#mg-pup-5050');
      var $pSonda = $palco.querySelector('#mg-pup-sonda');
      var $pTempo = $palco.querySelector('#mg-pup-tempo');
      var $pPular = $palco.querySelector('#mg-pup-pular');

      if ($p50) {
        $p50.addEventListener('click', function () {
          if (estado.respondido || estado.usou5050 || estado.fotons < 1) return;
          estado.fotons -= 1;
          estado.usou5050 = true;
          var erradas = [];
          (m.opcoes || []).forEach(function (_, i) { if (i !== m.correta) erradas.push(i); });
          erradas.sort(function () { return Math.random() - 0.5; });
          erradas.slice(0, 2).forEach(function (idxElim) {
            var btn = $palco.querySelector('.mg-opcao[data-idx="' + idxElim + '"]');
            if (btn) { btn.classList.add('eliminada'); btn.disabled = true; }
          });
          atualizarHUD();
          atualizarEstadoPowerups();
          fotonFalar({
            expressao: 'eureka', humor: 'Filtro 50/50!', titulo: '',
            fala: 'Eliminei duas alternativas incorretas! Agora ficou muito mais claro identificar a física certa.'
          });
        });
      }

      if ($pSonda) {
        $pSonda.addEventListener('click', function () {
          if (estado.respondido || estado.usouSonda || estado.fotons < 1) return;
          estado.fotons -= 1;
          estado.usouSonda = true;
          atualizarHUD();
          atualizarEstadoPowerups();
          if (typeof estado.onSondaCallback === 'function') estado.onSondaCallback();
          fotonFalar({
            expressao: 'eureka', humor: 'Sonda ativada!', titulo: '',
            fala: m.dicaSonda || 'Ativei a sonda de calibração no tubo! Observe a faixa-guia destacada para mirar com precisão.'
          });
        });
      }

      if ($pTempo) {
        $pTempo.addEventListener('click', function () {
          if (estado.respondido || estado.timerCongelado || estado.fotons < 1) return;
          estado.fotons -= 1;
          estado.timerCongelado = true;
          estado.timerSeg = Math.max(estado.timerSeg, cfg.tempoBonusSeg);
          atualizarHUD();
          atualizarUITimer();
          atualizarEstadoPowerups();
          fotonFalar({
            expressao: 'empolgado', humor: 'Dilatação Temporal!', titulo: '',
            fala: 'Relógio relativístico congelado! Analise com calma, pois o bônus de agilidade está garantido se você acertar.'
          });
        });
      }

      if ($pPular) {
        $pPular.addEventListener('click', function () {
          if (estado.respondido || estado.fotons < 2) return;
          estado.fotons -= 2;
          estado.puladas += 1;
          estado.respondido = true;
          estado.resultados[m.id] = 'pulada';
          pararTimer();
          atualizarHUD();
          atualizarEstadoPowerups();

          var $fb = $palco.querySelector('#mg-feedback');
          var $prox = $palco.querySelector('#mg-btn-prox');
          if ($fb) {
            $fb.className = 'mg-feedback visivel info';
            $fb.innerHTML = '<strong>⏭ Salto Quântico ativado!</strong> Você pulou esta missão sem perder vida e manteve seu combo intacto.' +
              (m.explicacao ? '<div class="mg-feedback__diag">' + m.explicacao + '</div>' : '');
          }
          if ($prox) $prox.disabled = false;
          fotonFalar({
            expressao: 'pensativo', humor: 'Salto Quântico!', titulo: '',
            fala: 'Missão pulada com segurança! Leia a explicação rápida acima para não perder o conceito e siga em frente.'
          });
          typesetMath($fb);
        });
      }
    }

    /* ---------------- TELA 1: MAPA QUÂNTICO (OVERWORLD) ---------------- */
    function mostrarMapa(opts) {
      opts = opts || {};
      pararTimer();
      limparAnimacoesAtivas();
      estado.tela = 'mapa';
      atualizarHUD();

      var infoMundos = calcularEstadoMundos();
      var recemDesb = typeof opts.recemDesbloqueadoIdx === 'number' ? opts.recemDesbloqueadoIdx : -1;

      if (opts.mundoConcluidoIdx !== undefined && opts.mundoConcluidoIdx >= 0) {
        var mConc = cfg.mundos[opts.mundoConcluidoIdx];
        var mProx = cfg.mundos[opts.mundoConcluidoIdx + 1];
        var falaBase = mConc.falaConclusao || (mProx
          ? 'Excelente trabalho! O portal do <strong>Mundo ' + (opts.mundoConcluidoIdx + 2) + ' · ' + mProx.titulo + '</strong> acabou de ser desbloqueado no Mapa Quântico. Clique nele para continuar sua expedição!'
          : 'Você completou todos os Mundos do ' + cfg.titulo + '!');
        var avisoVida = opts.ganhouVidaMundo ? ' Como recompensa por concluir este mundo, você também recuperou <strong>+1 vida</strong>!' : '';
        fotonMontar({
          expressao: 'comemorando',
          humor: opts.ganhouVidaMundo ? 'Mundo concluído · +1 Vida!' : 'Mundo ' + (opts.mundoConcluidoIdx + 1) + ' concluído!',
          titulo: 'Parabéns! Você dominou ' + mConc.titulo + '!',
          fala: falaBase + avisoVida
        });
      } else {
        var todosFeitos = infoMundos.lista.every(function (s) { return s.concluido; });
        fotonMontar({
          expressao: todosFeitos ? 'comemorando' : 'empolgado',
          humor: todosFeitos ? 'Expedição completa!' : 'Mapa Quântico!',
          titulo: todosFeitos
            ? 'Todos os Mundos do ' + cfg.titulo + ' concluídos!'
            : 'Bem-vindo ao Mapa Quântico do ' + cfg.titulo + '!',
          fala: todosFeitos
            ? 'Você desbloqueou e venceu os 3 Mundos! Pode rejogar qualquer portal abaixo ou abrir seu resumo final.'
            : 'Escolha o portal liberado no Mapa Quântico abaixo para iniciar sua jornada. Conclua o <strong>Mundo 1</strong> para desbloquear o <strong>Mundo 2</strong> e avance até o <strong>Mundo 3</strong>!'
        });
      }

      if (global.MapaQuantico && typeof global.MapaQuantico.renderizar === 'function') {
        global.MapaQuantico.renderizar($palco, {
          tema: cfg.temaMapa || cfg.id,
          titulo: cfg.titulo,
          subtitulo: cfg.subtitulo,
          mundos: cfg.mundos,
          estadoMundos: infoMundos.lista,
          mundoAtivoIdx: recemDesb >= 0 ? recemDesb : infoMundos.ativoIdx,
          recemDesbloqueadoIdx: recemDesb,
          urlSimulador: cfg.urlSimulador,
          aoEntrarMundo: entrarNoMundo,
          aoReiniciar: reiniciarTudo
        });
      }

      conectarTourSeDisponivel();

      requestAnimationFrame(function () {
        $fotonSlot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }

    function reiniciarTudo() {
      estado.vidas = cfg.vidasIniciais;
      estado.pontos = 0;
      estado.combo = 0;
      estado.maxCombo = 0;
      estado.cargaFoton = 0;
      estado.fotons = cfg.fotonsIniciais;
      estado.acertos = 0;
      estado.erros = 0;
      estado.puladas = 0;
      estado.resultados = {};
      estado.mundosConcluidos = {};
      estado.novasConquistas = [];
      mostrarMapa();
    }

    function entrarNoMundo(mIdx) {
      if (!mundoDesbloqueado(mIdx)) return;
      if (estado.vidas === 0) {
        estado.vidas = cfg.vidasIniciais;
      }
      var mundo = cfg.mundos[mIdx];
      if (!mundo || !mundo.missoes || !mundo.missoes.length) return;

      // Se o mundo já foi concluído e o aluno clicou para rejogar, limpa os resultados só deste mundo
      if (mundoConcluido(mIdx)) {
        mundo.missoes.forEach(function (ms) { delete estado.resultados[ms.id]; });
      }

      var primeiraPendente = mundo.missoes.findIndex(function (ms) { return !estado.resultados[ms.id]; });
      estado.mundoAtualIdx = mIdx;
      estado.subIdx = primeiraPendente >= 0 ? primeiraPendente : 0;
      estado.tela = 'jogando';
      carregarMissaoAtual();
    }

    /* ---------------- TELA 2: MISSÃO DENTRO DO MUNDO ---------------- */
    function renderizarCabecalhoMundo(mundo, subIdx) {
      var dots = mundo.missoes.map(function (ms, i) {
        var r = estado.resultados[ms.id];
        var cls = i === subIdx ? 'ativo' : (r === 'err' ? 'err' : (r ? 'feito' : ''));
        return '<span class="mg-mdot ' + cls + '" title="Missão ' + (i + 1) + '"></span>';
      }).join('');
      return (
        '<div class="mg-missao-bar">' +
        '  <button type="button" class="mg-btn-voltar" id="mg-btn-mapa">← Mapa Quântico</button>' +
        '  <div class="mg-mundo-dots" aria-label="Progresso do mundo">' +
        '    <span class="mg-hud__lbl" style="margin-right:4px">Mundo ' + (estado.mundoAtualIdx + 1) + ' · ' + (subIdx + 1) + '/' + mundo.missoes.length + '</span>' +
             dots +
        '  </div>' +
        '</div>'
      );
    }

    function textoBotaoProximo() {
      var mundo = cfg.mundos[estado.mundoAtualIdx];
      var ehUltimaDoMundo = estado.subIdx >= mundo.missoes.length - 1;
      if (!ehUltimaDoMundo) return 'Próxima missão →';
      var ehUltimoMundo = estado.mundoAtualIdx >= cfg.mundos.length - 1;
      if (ehUltimoMundo) return 'Ver Insígnia Final →';
      return 'Concluir Mundo ' + (estado.mundoAtualIdx + 1) + ' → Mapa Quântico';
    }

    function carregarMissaoAtual() {
      var mundo = cfg.mundos[estado.mundoAtualIdx];
      var m = mundo && mundo.missoes[estado.subIdx];
      if (!m) {
        finalizarMundoAtual();
        return;
      }

      pararTimer();
      limparAnimacoesAtivas();
      estado.respondido = false;
      estado.usou5050 = false;
      estado.usouSonda = false;
      estado.onSondaCallback = null;
      atualizarHUD();

      if (m.tipo === 'pratica' || m.tipo === 'bancada') renderizarPratica(m, mundo);
      else renderizarQuizOuPrevisao(m, mundo);

      iniciarTimer();
      atualizarEstadoPowerups();

      requestAnimationFrame(function () {
        $fotonSlot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }

    function renderizarQuizOuPrevisao(m, mundo) {
      var letras = ['A', 'B', 'C', 'D', 'E'];
      var classeEyebrow = mundo.cor === 'mag' ? 'mag' : (mundo.cor === 'ouro' ? 'ouro' : '');

      fotonFalar({
        expressao: 'pensativo',
        humor: mundo.titulo,
        titulo: '',
        fala: m.falaIntro || 'Analise com calma e escolha a alternativa correta. Acertar rápido garante um bônus extra de agilidade!'
      });

      $palco.innerHTML = [
        '<div class="mg-painel">',
           renderizarCabecalhoMundo(mundo, estado.subIdx),
        '  <span class="mg-eyebrow ' + classeEyebrow + '">' + (m.tag || mundo.titulo) + '</span>',
        '  <h2>' + m.titulo + '</h2>',
           renderizarHTMLPowerups(m),
        (m.tipo === 'previsao' ? '<div class="mg-preview-slot" id="mg-preview-slot"></div>' : ''),
        '  <div class="mg-opcoes" id="mg-opcoes">',
        m.opcoes.map(function (op, i) {
          return (
            '<button type="button" class="mg-opcao" data-idx="' + i + '">' +
            '  <span class="mg-opcao-letra">' + letras[i] + '</span>' +
            '  <span>' + op + '</span>' +
            '</button>'
          );
        }).join(''),
        '  </div>',
        '  <div class="mg-feedback" id="mg-feedback"></div>',
        '  <div class="mg-acoes">',
        '    <button type="button" class="mg-btn mg-btn-sec" id="mg-btn-voltar-rodape">← Mapa Quântico</button>',
        '    <button type="button" class="mg-btn mg-btn-pri" id="mg-btn-prox" disabled>' + textoBotaoProximo() + '</button>',
        '  </div>',
        '</div>'
      ].join('\n');

      var $previewSlot = $palco.querySelector('#mg-preview-slot');
      var previewCtrl = null;
      if (m.tipo === 'previsao' && $previewSlot && typeof m.montarPreview === 'function') {
        previewCtrl = m.montarPreview($previewSlot);
        if (previewCtrl && typeof previewCtrl.destruir === 'function') {
          estado.cleanupAtivo = previewCtrl.destruir;
        }
      }

      conectarEventosPowerups(m);
      $palco.querySelector('#mg-btn-mapa').addEventListener('click', function () { mostrarMapa(); });
      $palco.querySelector('#mg-btn-voltar-rodape').addEventListener('click', function () { mostrarMapa(); });
      $palco.querySelector('#mg-btn-prox').addEventListener('click', avancarNaTrilha);

      $palco.querySelectorAll('.mg-opcao').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (estado.respondido) return;
          estado.respondido = true;
          pararTimer();

          var escolhida = parseInt(btn.dataset.idx, 10);
          var acertou = escolhida === m.correta;
          var $fb = $palco.querySelector('#mg-feedback');
          var $prox = $palco.querySelector('#mg-btn-prox');

          $palco.querySelectorAll('.mg-opcao').forEach(function (b, i) {
            b.disabled = true;
            if (i === m.correta) b.classList.add('correta');
            else if (i === escolhida && !acertou) b.classList.add('errada');
            else b.classList.add('apagada');
          });

          if (m.tipo === 'previsao' && $previewSlot && typeof m.animarResultado === 'function') {
            m.animarResultado($previewSlot, acertou, previewCtrl);
          }

          if (acertou) {
            var res = registrarAcerto(m.xpBase || 100, m.id, true);
            var badges = '<div class="mg-feedback__bonus">' +
              '<span class="mg-tag-bonus">+' + res.total + ' XP</span>' +
              '<span class="mg-tag-bonus">Multiplicador ' + formatarMult(res.mult) + '</span>' +
              (res.bonusAgilidade ? '<span class="mg-tag-bonus">⏱ Agilidade +' + res.bonusAgilidade + ' XP</span>' : '') +
              (res.ganhouFoton ? '<span class="mg-tag-bonus">⚡ +1 Fóton de Energia!</span>' : '') +
              (res.recuperouVida ? '<span class="mg-tag-bonus">❤️ +1 Vida recuperada!</span>' : '') +
              '</div>';
            $fb.className = 'mg-feedback visivel ok';
            $fb.innerHTML = '<strong>✓ Correto!</strong><div>' + (m.explicacao || '') + '</div>' + badges;
            fotonFalar({
              expressao: estado.combo >= 3 ? 'eureka' : 'empolgado',
              humor: (res.ganhouFoton && res.recuperouVida) ? '+1 Fóton e +1 Vida!' : (res.ganhouFoton ? '+1 Fóton ⚡!' : (estado.combo >= 2 ? 'Combo ' + estado.combo + 'x!' : 'Excelente!')),
              titulo: '',
              fala: m.falaAcerto || 'Excelente raciocínio físico!'
            });
          } else {
            registrarErro();
            estado.resultados[m.id] = 'err';
            var diagEspecifico = (m.motivosErro && m.motivosErro[escolhida]) ? m.motivosErro[escolhida] : '';
            $fb.className = 'mg-feedback visivel err';
            $fb.innerHTML =
              '<strong>✕ Ops! (−1 vida · combo zerado)</strong>' +
              (diagEspecifico ? '<div>' + diagEspecifico + '</div>' : '') +
              (m.explicacao ? '<div class="mg-feedback__diag">' + m.explicacao + '</div>' : '');
            fotonFalar({
              expressao: 'preocupado',
              humor: estado.vidas > 0 ? 'Erro vira aprendizado!' : 'Sem vidas',
              titulo: '',
              fala: m.falaErro || 'Veja a explicação logo abaixo, pois esse detalhe faz toda diferença no experimento!'
            });
            if (estado.vidas === 0) $prox.textContent = 'Ver resumo →';
          }

          atualizarEstadoPowerups();
          $prox.disabled = false;
          typesetMath($fb);
        });
      });

      typesetMath($palco);
    }

    function renderizarPratica(m, mundo) {
      var classeEyebrow = mundo.cor === 'mag' ? 'mag' : (mundo.cor === 'ouro' ? 'ouro' : '');

      fotonFalar({
        expressao: 'pensativo',
        humor: 'Desafio no Tubo!',
        titulo: '',
        fala: m.falaIntro || 'Ajuste os controles no tubo e confirme sua calibração!'
      });

      $palco.innerHTML = [
        '<div class="mg-painel">',
           renderizarCabecalhoMundo(mundo, estado.subIdx),
        '  <span class="mg-eyebrow ' + classeEyebrow + '">' + (m.tag || mundo.titulo) + '</span>',
        '  <h2>' + m.titulo + '</h2>',
           renderizarHTMLPowerups(m),
        '  <div class="mg-pratica-slot" id="mg-pratica-slot"></div>',
        '  <div class="mg-feedback" id="mg-feedback"></div>',
        '  <div class="mg-acoes">',
        '    <button type="button" class="mg-btn mg-btn-sec" id="mg-btn-voltar-rodape">← Mapa Quântico</button>',
        '    <button type="button" class="mg-btn mg-btn-pri" id="mg-btn-prox" disabled>' + textoBotaoProximo() + '</button>',
        '  </div>',
        '</div>'
      ].join('\n');

      conectarEventosPowerups(m);
      $palco.querySelector('#mg-btn-mapa').addEventListener('click', function () { mostrarMapa(); });
      $palco.querySelector('#mg-btn-voltar-rodape').addEventListener('click', function () { mostrarMapa(); });
      $palco.querySelector('#mg-btn-prox').addEventListener('click', avancarNaTrilha);

      var $slot = $palco.querySelector('#mg-pratica-slot');
      var $fb = $palco.querySelector('#mg-feedback');
      var $prox = $palco.querySelector('#mg-btn-prox');

      var apiPratica = {
        registrarSonda: function (fn) { estado.onSondaCallback = fn; },
        registrarCleanup: function (fn) { estado.cleanupAtivo = fn; },
        jaRespondido: function () { return estado.respondido; },
        registrarResultado: function (acertou, info) {
          if (estado.respondido) return;
          info = info || {};

          if (acertou) {
            estado.respondido = true;
            pararTimer();
            var res = registrarAcerto(m.xpBase || 150, m.id, true);
            var badges = '<div class="mg-feedback__bonus">' +
              '<span class="mg-tag-bonus">+' + res.total + ' XP</span>' +
              '<span class="mg-tag-bonus">Multiplicador ' + formatarMult(res.mult) + '</span>' +
              (res.bonusAgilidade ? '<span class="mg-tag-bonus">⏱ Agilidade +' + res.bonusAgilidade + ' XP</span>' : '') +
              (res.ganhouFoton ? '<span class="mg-tag-bonus">⚡ +1 Fóton de Energia!</span>' : '') +
              (res.recuperouVida ? '<span class="mg-tag-bonus">❤️ +1 Vida recuperada!</span>' : '') +
              '</div>';
            $fb.className = 'mg-feedback visivel ok';
            $fb.innerHTML = '<strong>✓ ' + (info.titulo || 'Alvo atingido!') + '</strong><div>' + (info.detalhes || '') + '</div>' + badges;
            fotonFalar({
              expressao: 'eureka',
              humor: (res.ganhouFoton && res.recuperouVida) ? '+1 Fóton e +1 Vida!' : (res.ganhouFoton ? '+1 Fóton ⚡!' : 'Certeiro!'),
              titulo: '',
              fala: info.falaProf || m.falaAcerto || 'Calibração impecável!'
            });
            $prox.disabled = false;
            atualizarEstadoPowerups();
          } else {
            registrarErro();
            $fb.className = 'mg-feedback visivel err';
            $fb.innerHTML = '<strong>✕ ' + (info.titulo || 'Ajuste fora da tolerância (−1 vida)') + '</strong><div>' + (info.detalhes || '') + '</div>';
            fotonFalar({
              expressao: 'preocupado',
              humor: estado.vidas > 0 ? 'Ajuste fino!' : 'Sem vidas',
              titulo: '',
              fala: info.falaProf || 'Veja a direção do desvio na tela luminosa e calibre novamente.'
            });
            if (estado.vidas === 0) {
              estado.respondido = true;
              pararTimer();
              estado.resultados[m.id] = 'err';
              $prox.textContent = 'Ver resumo →';
              $prox.disabled = false;
              atualizarEstadoPowerups();
            }
          }
          typesetMath($fb);
        }
      };

      var montarFn = m.montarPratica || m.montarBancada;
      if (typeof montarFn === 'function') montarFn($slot, apiPratica);
      typesetMath($palco);
    }

    function avancarNaTrilha() {
      if (estado.vidas === 0) {
        mostrarFim();
        return;
      }
      var mundo = cfg.mundos[estado.mundoAtualIdx];
      if (estado.subIdx < mundo.missoes.length - 1) {
        estado.subIdx += 1;
        carregarMissaoAtual();
      } else {
        finalizarMundoAtual();
      }
    }

    function finalizarMundoAtual() {
      var idxConcluido = estado.mundoAtualIdx;
      estado.mundosConcluidos[idxConcluido] = true;

      var ganhouVidaMundo = false;
      if (estado.vidas > 0 && estado.vidas < estado.maxVidas) {
        estado.vidas = Math.min(estado.maxVidas, estado.vidas + 1);
        ganhouVidaMundo = true;
      }

      var proximoIdx = idxConcluido + 1;
      if (proximoIdx < cfg.mundos.length) {
        // Volta ao Mapa Quântico com parabéns do Prof. Fóton e desbloqueio animado!
        mostrarMapa({
          mundoConcluidoIdx: idxConcluido,
          recemDesbloqueadoIdx: proximoIdx,
          ganhouVidaMundo: ganhouVidaMundo
        });
      } else {
        atualizarHUD();
        desbloquearConquista('explorador');
        mostrarFim();
      }
    }

    /* ---------------- TELA 3: RESULTADO FINAL & INSÍGNIA ---------------- */
    function mostrarFim() {
      pararTimer();
      limparAnimacoesAtivas();
      estado.tela = 'fim';

      var venceu = estado.vidas > 0 && mundoConcluido(cfg.mundos.length - 1);
      var nivel = 'none';
      var tituloNivel = 'Tentativa registrada';
      if (venceu && estado.vidas === estado.maxVidas) {
        nivel = 'ouro';
        tituloNivel = 'Insígnia de Ouro · ' + cfg.insignia.nome;
        desbloquearConquista('ouro-perfeito');
      } else if (venceu && estado.vidas >= 2) {
        nivel = 'prata';
        tituloNivel = 'Insígnia de Prata · ' + cfg.insignia.nome;
      } else if (venceu) {
        nivel = 'bronze';
        tituloNivel = 'Insígnia de Bronze · ' + cfg.insignia.nome;
      }

      var g = lerProgressoGlobal();
      var prev = g.experimentos[cfg.id] || { recorde: 0, melhorCombo: 0, insigniaNivel: 'none' };
      var ordem = { none: 0, bronze: 1, prata: 2, ouro: 3 };
      var melhorNivel = (ordem[nivel] >= ordem[prev.insigniaNivel || 'none']) ? nivel : prev.insigniaNivel;
      var deltaXP = Math.max(0, estado.pontos - (prev.recorde || 0));

      g.xpTotal = (g.xpTotal || 0) + deltaXP;
      g.experimentos[cfg.id] = {
        recorde: Math.max(estado.pontos, prev.recorde || 0),
        melhorCombo: Math.max(estado.maxCombo, prev.melhorCombo || 0),
        insigniaNivel: melhorNivel,
        ultimaTentativa: new Date().toISOString()
      };
      salvarProgressoGlobal(g);
      estado.recorde = g.experimentos[cfg.id].recorde;
      atualizarHUD();

      fotonMontar({
        expressao: venceu ? 'comemorando' : 'pensativo',
        humor: venceu ? 'Expedição concluída!' : 'Bora tentar de novo?',
        titulo: venceu ? 'Parabéns! ' + tituloNivel + '!' : 'As vidas acabaram desta vez',
        fala: venceu
          ? 'Você atravessou os 3 Mundos do Mapa Quântico com ' + estado.pontos + ' XP e combo máximo de ' + estado.maxCombo + ' acertos seguidos! Sua insígnia já está salva no Passaporte do Laboratório.'
          : 'Cada erro revelou um detalhe importante da física do experimento. Volte ao Mapa Quântico e tente novamente!'
      });

      var conquistasHTML = estado.novasConquistas.map(function (cid) {
        var c = CONQUISTAS_CATALOGO[cid];
        return c ? '<span class="mg-conq-pill">' + c.icone + ' ' + c.nome + '</span>' : '';
      }).join('');

      $palco.innerHTML = [
        '<div class="mg-painel">',
        '  <span class="mg-eyebrow ouro">Resumo da Expedição</span>',
        '  <h1>' + (venceu ? 'Expedição Concluída!' : 'Fim da Tentativa') + '</h1>',
        '  <div class="mg-insignia-box">',
        '    <div class="mg-insignia-ico" aria-hidden="true">' + (venceu ? cfg.insignia.icone : '🔬') + '</div>',
        '    <div>',
        '      <strong style="display:block;font-size:1rem;color:var(--txt)">' + tituloNivel + '</strong>',
        '      <span style="font-size:0.84rem;color:var(--txt-2)">' + cfg.insignia.descricao + '</span>',
        '    </div>',
        '  </div>',
        '  <div class="mg-resumo-grid">',
        '    <div class="mg-resumo-item"><b>' + estado.pontos + '</b><span>XP Total</span></div>',
        '    <div class="mg-resumo-item"><b>' + estado.acertos + ' / ' + todasMissoes.length + '</b><span>Acertos</span></div>',
        '    <div class="mg-resumo-item"><b>' + estado.maxCombo + 'x</b><span>Combo Máx.</span></div>',
        '    <div class="mg-resumo-item"><b>' + estado.vidas + ' / ' + estado.maxVidas + '</b><span>Vidas</span></div>',
        '  </div>',
        (conquistasHTML ? '<div class="mg-conquistas-row">' + conquistasHTML + '</div>' : ''),
        '  <div class="mg-acoes">',
        '    <div style="display:flex;gap:8px;flex-wrap:wrap">',
        '      <button type="button" class="mg-btn mg-btn-sec" id="mg-btn-mapa-fim">🧭 Voltar ao Mapa Quântico</button>',
        '      <button type="button" class="mg-btn mg-btn-sec" id="mg-btn-relatorio">📄 Baixar Relatório</button>',
        '    </div>',
        '    <button type="button" class="mg-btn mg-btn-pri" id="mg-btn-rejogar">↻ Jogar tudo novamente</button>',
        '  </div>',
        '</div>'
      ].join('\n');

      $palco.querySelector('#mg-btn-mapa-fim').addEventListener('click', function () { mostrarMapa(); });
      $palco.querySelector('#mg-btn-rejogar').addEventListener('click', reiniciarTudo);
      $palco.querySelector('#mg-btn-relatorio').addEventListener('click', function () {
        baixarRelatorio(tituloNivel);
      });
    }

    function baixarRelatorio(tituloNivel) {
      var dataStr = new Date().toLocaleDateString('pt-BR');
      var linhas = [
        'RELATÓRIO DE EXPEDIÇÃO — LABORATÓRIO VIRTUAL DE ESTRUTURA DA MATÉRIA (FCT UNESP)',
        '================================================================================',
        'Experimento: ' + cfg.titulo,
        'Data: ' + dataStr,
        'Recompensa: ' + tituloNivel,
        'Pontuação: ' + estado.pontos + ' XP (Recorde: ' + estado.recorde + ' XP)',
        'Acertos: ' + estado.acertos + ' de ' + todasMissoes.length + ' | Erros: ' + estado.erros + ' | Puladas: ' + estado.puladas,
        'Combo Máximo: ' + estado.maxCombo + ' acertos seguidos',
        'Vidas Restantes: ' + estado.vidas + ' / ' + estado.maxVidas,
        ''
      ];
      var blob = new Blob(['\ufeff' + linhas.join('\r\n')], { type: 'text/plain;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'relatorio_expedicao_' + cfg.id + '.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    }

    /* ---------------- TOUR DO PROF. FÓTON ---------------- */
    var tourPassosPadrao = [
      {
        secao: 'Tour · 1/3', humor: 'Bem-vindo!', expressao: 'empolgado',
        titulo: 'Bem-vindo ao Mapa Quântico!',
        texto: 'Olá! Eu sou o Prof. Fóton. Aqui você explora 3 Mundos em sequência: ao concluir o Mundo 1, você volta a este mapa para desbloquear o Mundo 2 e depois o Mundo 3!',
        pos: 'pos-centro'
      },
      {
        secao: 'Tour · 2/3', humor: 'Combos!', expressao: 'eureka',
        titulo: 'Vidas, Multiplicador e Fótons',
        texto: 'Acertos seguidos aumentam seu multiplicador de XP até 3,0x. A cada 3 acertos seguidos você ganha 1 Fóton de Energia e recupera 1 vida, e concluir um Mundo também devolve 1 vida, sempre até o limite de 3 vidas.',
        dom: 'mg-hud', pos: 'pos-abaixo'
      },
      {
        secao: 'Tour · 3/3', humor: 'Vamos lá!', expressao: 'comemorando',
        titulo: 'Clique no Mundo 1 para começar!',
        texto: 'O portal do Mundo 1 já está liberado no Mapa Quântico. Clique na ilha ou no cartão abaixo dela para iniciar sua primeira missão!',
        dom: 'mg-mapa-quantico', pos: 'pos-abaixo'
      }
    ];

    function conectarTourSeDisponivel() {
      var passos = (cfg.tourPassos && cfg.tourPassos.length) ? cfg.tourPassos : tourPassosPadrao;
      if (global.ProfFoton && typeof global.ProfFoton.iniciarTour === 'function') {
        if (!estado.tourIniciado) {
          estado.tourIniciado = true;
          global.ProfFoton.iniciarTour(passos, {
            botaoAbrir: 'mg-btn-tour',
            autoIniciar: cfg.autoIniciarTour !== false,
            textoConcluir: 'Explorar o Mapa →',
            aoEncerrar: function () {
              $fotonSlot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          });
        } else {
          // Re-vincula o botão recriado quando volta ao Mapa Quântico
          var btnTour = host.querySelector('#mg-btn-tour');
          if (btnTour && typeof global.ProfFoton.abrirTour === 'function') {
            btnTour.addEventListener('click', function () {
              global.ProfFoton.abrirTour(0);
            });
          }
        }
      }
    }

    // Inicia diretamente no Mapa Quântico (Overworld)!
    mostrarMapa();

    return {
      mostrarMapa: mostrarMapa,
      entrarNoMundo: entrarNoMundo,
      reiniciar: reiniciarTudo,
      obterEstado: function () { return estado; }
    };
  }

  global.MotorMinigame = {
    iniciar: iniciar,
    lerProgressoGlobal: lerProgressoGlobal,
    CONQUISTAS_CATALOGO: CONQUISTAS_CATALOGO
  };
})(window);
