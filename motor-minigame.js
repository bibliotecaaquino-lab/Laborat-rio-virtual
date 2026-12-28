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
    'ouro-perfeito':{ icone: '🏆', nome: 'Calibração Ouro',   desc: 'Concluiu com todos os núcleos estáveis' },
    'explorador':   { icone: '🧭', nome: 'Mestre dos Mundos', desc: 'Concluiu os 3 Mundos' }
  };

  var SVG_NUCLEO =
    '<svg class="mg-nucleo" viewBox="0 0 28 28" aria-hidden="true">' +
    '<circle class="mg-nuc-halo" cx="14" cy="14" r="11.8" fill="none" stroke="rgba(248,113,113,0.42)" stroke-width="1.2" stroke-dasharray="3 2.5"/>' +
    '<circle cx="10.2" cy="10.8" r="3.7" fill="#ef4444"/>' +
    '<circle cx="17.6" cy="11.2" r="3.5" fill="#60a5fa"/>' +
    '<circle cx="10.5" cy="17.5" r="3.5" fill="#60a5fa"/>' +
    '<circle cx="17.4" cy="17.2" r="3.7" fill="#f97316"/>' +
    '<circle cx="14.0" cy="8.2" r="3.2" fill="#93c5fd"/>' +
    '<circle cx="14.0" cy="19.6" r="3.2" fill="#ef4444"/>' +
    '<circle cx="14.0" cy="14.0" r="3.9" fill="#dc2626"/>' +
    '<circle cx="12.9" cy="12.7" r="1.1" fill="rgba(255,255,255,0.75)"/>' +
    '<circle cx="16.6" cy="10.0" r="0.9" fill="rgba(255,255,255,0.7)"/>' +
    '<circle cx="9.4" cy="9.6" r="0.9" fill="rgba(255,255,255,0.65)"/>' +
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

      /* HUD superior padronizado de alta legibilidade */
      '.mg-hud {',
      '  display: grid;',
      '  grid-template-columns: auto minmax(190px, 1fr) auto;',
      '  align-items: stretch;',
      '  gap: 14px;',
      '  padding: 12px 15px;',
      '  background: linear-gradient(180deg, var(--bg-card, #141b26), var(--bg-elevado, #101620));',
      '  border: 1.5px solid var(--borda-forte, rgba(226,232,240,0.16));',
      '  border-radius: 16px;',
      '  box-shadow: 0 6px 22px rgba(0,0,0,0.2);',
      '  transition: border-color 0.25s ease, box-shadow 0.25s ease;',
      '}',
      '.mg-hud.sobrecarga {',
      '  border-color: var(--ouro-borda, rgba(229,169,60,0.55));',
      '  box-shadow: 0 0 0 1px var(--ouro-borda), 0 0 22px rgba(229,169,60,0.18);',
      '}',
      '.mg-hud__esq { display: flex; align-items: stretch; }',
      '.mg-vidas {',
      '  display: flex; flex-direction: column; justify-content: center; gap: 6px;',
      '  padding: 8px 13px; border-radius: 12px;',
      '  background: rgba(239,68,68,0.08);',
      '  border: 1px solid rgba(239,68,68,0.28);',
      '  min-width: 112px;',
      '}',
      '.mg-vidas__topo { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
      '.mg-hud__lbl {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.66rem; font-weight: 700;',
      '  text-transform: uppercase; letter-spacing: 0.08em;',
      '  color: var(--txt-2, #b6c0cf);',
      '}',
      '.mg-vidas__num {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.72rem; font-weight: 700; color: #f87171;',
      '}',
      '.mg-coracoes { display: flex; align-items: center; gap: 6px; }',
      '.mg-nucleo {',
      '  width: 26px; height: 26px;',
      '  filter: drop-shadow(0 0 6px rgba(239,68,68,0.48));',
      '  transition: transform 0.25s ease, opacity 0.25s ease, filter 0.25s ease;',
      '}',
      '.mg-nucleo.perdido { opacity: 0.24; transform: scale(0.8); filter: grayscale(1); }',
      '.mg-nucleo.perdido .mg-nuc-halo { stroke: var(--muted, #7c889b); }',
      '@keyframes mgShake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-5px)} 75%{transform:translateX(5px)} }',
      '.mg-vidas.dano { animation: mgShake 0.35s ease; }',

      '.mg-hud__centro {',
      '  display: flex; flex-direction: column; justify-content: center; gap: 10px;',
      '  padding: 8px 13px; border-radius: 12px;',
      '  background: var(--bg-item, rgba(12,16,23,0.42));',
      '  border: 1px solid var(--borda, rgba(226,232,240,0.1));',
      '  min-width: 180px;',
      '}',
      '.mg-prog-bloco, .mg-carga-bloco { display: flex; flex-direction: column; gap: 4px; }',
      '.mg-prog-head, .mg-carga-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
      '.mg-prog-trilha {',
      '  width: 100%; height: 9px; border-radius: 999px;',
      '  background: rgba(12,16,23,0.55); border: 1px solid var(--borda-forte, rgba(226,232,240,0.15));',
      '  overflow: hidden;',
      '}',
      '.mg-prog-fill {',
      '  height: 100%; width: 0%; border-radius: 999px;',
      '  background: linear-gradient(90deg, var(--accent, #6cb4ee), var(--ouro, #e5a93c));',
      '  box-shadow: 0 0 10px rgba(108,180,238,0.45);',
      '  transition: width 0.35s ease;',
      '}',
      '.mg-prog-txt { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.74rem; font-weight: 700; color: var(--txt, #f1efe9); white-space: nowrap; }',

      '.mg-carga-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }',
      '.mg-carga-lbl { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.64rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--mag, #c084fc); }',
      '.mg-carga-num { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.72rem; font-weight: 700; color: var(--txt-2, #b6c0cf); }',
      '.mg-carga-seg {',
      '  height: 8px; border-radius: 999px;',
      '  background: rgba(192,132,252,0.12); border: 1px solid var(--mag-borda, rgba(192,132,252,0.3));',
      '  transition: background 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;',
      '}',
      '.mg-carga-seg.cheio { background: var(--mag, #c084fc); border-color: var(--mag, #c084fc); box-shadow: 0 0 10px rgba(192,132,252,0.65); }',

      '.mg-stats { display: grid; grid-template-columns: repeat(4, minmax(74px, 1fr)); gap: 9px; align-items: center; align-content: center; justify-items: center; align-self: center; }',
      '.mg-stat-item { width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; }',
      '.mg-stat-lbl {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.66rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;',
      '  color: var(--txt-2, #b6c0cf); line-height: 1; white-space: nowrap; text-align: center;',
      '}',
      '.mg-stat-lbl.ouro { color: var(--ouro); }',
      '.mg-stat-lbl.accent { color: var(--accent); }',
      '.mg-stat-lbl.mag { color: var(--mag); }',
      '.mg-chip {',
      '  width: 100%; min-height: 38px;',
      '  display: flex; align-items: center; justify-content: center;',
      '  padding: 5px 10px; border-radius: 10px;',
      '  border: 1.5px solid var(--borda-forte, rgba(226,232,240,0.18));',
      '  background: var(--bg-item, rgba(12,16,23,0.48));',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; color: var(--txt, #f1efe9);',
      '  text-align: center;',
      '}',
      '.mg-chip .v { font-size: 1.18rem; font-weight: 800; line-height: 1.1; white-space: nowrap; }',
      '.mg-chip.ouro { border-color: var(--ouro-borda); background: var(--ouro-soft); color: var(--ouro); }',
      '.mg-chip.accent { border-color: var(--accent-borda); background: var(--accent-soft); color: var(--accent); }',
      '.mg-chip.mag { border-color: var(--mag-borda); background: var(--mag-soft); color: var(--mag); }',
      '@keyframes mgPop { 0%{transform:scale(1)} 45%{transform:scale(1.1)} 100%{transform:scale(1)} }',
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

      /* Barra de Power-ups, Dicas + Timer */
      '.mg-powerups {',
      '  display: flex; align-items: center; justify-content: space-between;',
      '  gap: 10px; flex-wrap: wrap;',
      '  padding: 10px 14px; margin-bottom: 12px; border-radius: 12px;',
      '  background: linear-gradient(135deg, var(--mag-soft), var(--bg-elevado, #121822));',
      '  border: 1.5px solid var(--mag-borda);',
      '  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);',
      '}',
      '.mg-powerups__lista { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }',
      '.mg-powerups__titulo {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.72rem; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;',
      '  color: var(--ouro); margin-right: 2px;',
      '}',
      '.mg-pup-btn {',
      '  display: inline-flex; align-items: center; gap: 6px;',
      '  padding: 7px 12px; border-radius: 9px;',
      '  border: 1.5px solid var(--mag-borda); background: var(--bg-card, #161d29);',
      '  color: var(--txt); font-family: inherit; font-size: 0.82rem; font-weight: 700;',
      '  cursor: pointer; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);',
      '  transition: transform 0.12s ease, opacity 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;',
      '}',
      '.mg-pup-btn:hover:not(:disabled) { transform: translateY(-1px); border-color: var(--ouro); box-shadow: 0 4px 14px rgba(0, 0, 0, 0.24); }',
      '.mg-pup-btn:disabled { opacity: 0.42; cursor: not-allowed; box-shadow: none; }',
      '.mg-pup-custo {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.72rem; font-weight: 700;',
      '  padding: 2px 6px; border-radius: 999px; background: var(--mag-soft); border: 1px solid var(--mag-borda); color: var(--mag);',
      '}',
      '.mg-dica-banner {',
      '  display: none; margin: 0 0 12px; padding: 12px 15px; border-radius: 11px;',
      '  background: var(--ouro-soft); border: 1.5px solid var(--ouro-borda); border-left: 4px solid var(--ouro);',
      '  color: var(--txt); font-size: 0.93rem; line-height: 1.5;',
      '  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);',
      '}',
      '.mg-dica-banner.visivel { display: block; }',
      '.mg-dica-banner strong { display: block; margin-bottom: 3px; color: var(--ouro); font-size: 0.9rem; letter-spacing: 0.02em; }',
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
      '  margin-top: 12px; padding: 14px 16px; border-radius: 11px;',
      '  border: 1.5px solid var(--borda); font-size: 0.92rem; line-height: 1.52; display: none;',
      '}',
      '.mg-feedback.visivel { display: block; }',
      '.mg-feedback.ok { background: var(--ok-bg); border-color: var(--ok-borda); border-left: 4px solid var(--ok-txt); color: var(--txt); }',
      '.mg-feedback.err { background: var(--err-bg); border-color: var(--err-borda); border-left: 4px solid var(--err-txt); color: var(--txt); }',
      '.mg-feedback.info { background: var(--accent-soft); border-color: var(--accent-borda); border-left: 4px solid var(--accent); color: var(--txt); }',
      '.mg-feedback strong { display: block; margin-bottom: 4px; font-size: 0.95rem; }',
      '.mg-feedback.ok strong { color: var(--ok-txt); }',
      '.mg-feedback.err strong { color: var(--err-txt); }',
      '.mg-feedback__diag { margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--borda-forte); font-size: 0.89rem; color: var(--txt); }',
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

      /* Saldo Acumulado de Estrelas na Guia Superior (Moeda de Desempenho) */
      '.mg-top-estrelas {',
      '  display: inline-flex; align-items: center; justify-content: center; gap: 7px;',
      '  padding: 6px 12px; border-radius: 8px;',
      '  border: 1.5px solid var(--ouro-borda, rgba(229,169,60,0.42));',
      '  background: var(--ouro-soft, rgba(229,169,60,0.12));',
      '  color: var(--ouro, #e5a93c);',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.86rem; font-weight: 800;',
      '  line-height: 1; white-space: nowrap; user-select: none;',
      '  transition: transform 0.2s ease, box-shadow 0.2s ease;',
      '}',
      '.mg-top-estrelas svg { display: block; flex-shrink: 0; }',
      '.mg-top-estrelas.mg-pop { box-shadow: 0 0 16px rgba(251,191,36,0.45); }',

      /* Quadro de Conversão de Estrelas no Resumo Final */
      '.mg-estrelas-card {',
      '  margin: 14px 0 12px; padding: 14px 16px; border-radius: 14px;',
      '  border: 1.5px solid var(--ouro-borda, rgba(229,169,60,0.42));',
      '  background: linear-gradient(135deg, var(--ouro-soft, rgba(229,169,60,0.12)), var(--bg-elevado, #121822));',
      '}',
      '.mg-estrelas-card__head {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;',
      '  margin-bottom: 10px;',
      '}',
      '.mg-estrelas-card__titulo {',
      '  display: inline-flex; align-items: center; gap: 8px;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.78rem; font-weight: 800;',
      '  text-transform: uppercase; letter-spacing: 0.06em; color: var(--ouro, #e5a93c);',
      '}',
      '.mg-estrelas-card__saldo {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.8rem; font-weight: 700;',
      '  padding: 4px 10px; border-radius: 999px; background: var(--bg-card);',
      '  border: 1px solid var(--ouro-borda); color: var(--txt);',
      '}',
      '.mg-estrelas-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }',
      '.mg-est-item { padding: 9px 10px; border-radius: 10px; border: 1px solid var(--borda); background: var(--bg-card); text-align: center; }',
      '.mg-est-item.total { border-color: var(--ouro-borda); background: var(--ouro-soft); }',
      '.mg-est-item b { display: block; font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 1.08rem; color: var(--ouro, #e5a93c); }',
      '.mg-est-item span { display: block; font-size: 0.7rem; color: var(--txt-2); margin-top: 2px; }',
      '@media (max-width: 780px) { .mg-estrelas-grid { grid-template-columns: repeat(2, 1fr); } }',

      '@media (max-width: 900px) {',
      '  .mg-hud { grid-template-columns: 1fr; }',
      '  .mg-vidas { flex-direction: row; align-items: center; justify-content: space-between; }',
      '  .mg-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }',
      '  .mg-resumo-grid { grid-template-columns: repeat(2, 1fr); }',
      '}',
      '@media (max-width: 520px) {',
      '  .mg-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '}',

      /* Efeitos Visuais: Fissão Nuclear & Fusão Estabilizadora */
      '.mg-fx-layer {',
      '  position: fixed; inset: 0; z-index: 9990; pointer-events: none;',
      '  display: grid; place-items: center; overflow: hidden;',
      '}',
      '.mg-fissao-flash {',
      '  position: absolute; inset: 0;',
      '  background: radial-gradient(circle at center, rgba(249,115,22,0.38) 0%, rgba(239,68,68,0.22) 45%, rgba(239,68,68,0) 78%);',
      '  animation: mgFxFlash 0.72s ease-out forwards;',
      '}',
      '.mg-fusao-flash {',
      '  position: absolute; inset: 0;',
      '  background: radial-gradient(circle at center, rgba(56,189,248,0.34) 0%, rgba(229,169,60,0.2) 48%, rgba(56,189,248,0) 78%);',
      '  animation: mgFxFlash 0.85s ease-out forwards;',
      '}',
      '@keyframes mgFxFlash { 0%{opacity:0} 18%{opacity:1} 100%{opacity:0} }',
      '.mg-fx-centro { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; }',
      '.mg-fx-svg { width: 220px; height: 220px; overflow: visible; }',
      '.mg-fissao-onda { transform-origin: 110px 110px; animation: mgOndaExp 0.72s ease-out forwards; }',
      '@keyframes mgOndaExp { 0%{transform:scale(0.2);opacity:0.95} 100%{transform:scale(2.15);opacity:0} }',
      '.mg-fissao-frag-esq { animation: mgFragEsq 0.74s cubic-bezier(0.16,1,0.3,1) forwards; }',
      '.mg-fissao-frag-dir { animation: mgFragDir 0.74s cubic-bezier(0.16,1,0.3,1) forwards; }',
      '@keyframes mgFragEsq { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(-66px,-18px) rotate(-38deg) scale(0.72);opacity:0} }',
      '@keyframes mgFragDir { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(66px,20px) rotate(38deg) scale(0.72);opacity:0} }',
      '.mg-fissao-n1 { animation: mgNeutron1 0.68s ease-out forwards; }',
      '.mg-fissao-n2 { animation: mgNeutron2 0.68s ease-out forwards; }',
      '.mg-fissao-n3 { animation: mgNeutron3 0.68s ease-out forwards; }',
      '@keyframes mgNeutron1 { 0%{transform:translate(0,0);opacity:1} 100%{transform:translate(88px,-58px);opacity:0} }',
      '@keyframes mgNeutron2 { 0%{transform:translate(0,0);opacity:1} 100%{transform:translate(-84px,56px);opacity:0} }',
      '@keyframes mgNeutron3 { 0%{transform:translate(0,0);opacity:1} 100%{transform:translate(8px,-94px);opacity:0} }',
      '.mg-fusao-esq { animation: mgFusaoEsq 0.82s cubic-bezier(0.22,1,0.36,1) forwards; }',
      '.mg-fusao-dir { animation: mgFusaoDir 0.82s cubic-bezier(0.22,1,0.36,1) forwards; }',
      '.mg-fusao-centro { transform-origin: 110px 110px; animation: mgFusaoCentro 0.85s ease-out forwards; }',
      '@keyframes mgFusaoEsq { 0%{transform:translate(-68px,0);opacity:0.95} 55%{transform:translate(0,0);opacity:1} 100%{transform:translate(0,0) scale(0.4);opacity:0} }',
      '@keyframes mgFusaoDir { 0%{transform:translate(68px,0);opacity:0.95} 55%{transform:translate(0,0);opacity:1} 100%{transform:translate(0,0) scale(0.4);opacity:0} }',
      '@keyframes mgFusaoCentro { 0%,35%{transform:scale(0.2);opacity:0} 62%{transform:scale(1.18);opacity:1} 100%{transform:scale(1.4);opacity:0} }',
      '.mg-fx-pill {',
      '  padding: 6px 14px; border-radius: 999px;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.82rem; font-weight: 700; letter-spacing: 0.04em;',
      '  color: #fff; box-shadow: 0 6px 20px rgba(0,0,0,0.38);',
      '  animation: mgPillUp 0.78s ease-out forwards;',
      '}',
      '.mg-fx-pill.fissao { background: linear-gradient(135deg, #dc2626, #ea580c); border: 1.5px solid #fca5a5; }',
      '.mg-fx-pill.fusao { background: linear-gradient(135deg, #0284c7, #d97706); border: 1.5px solid #fde68a; }',
      '@keyframes mgPillUp { 0%{transform:translateY(10px) scale(0.9);opacity:0} 22%{transform:translateY(0) scale(1);opacity:1} 80%{opacity:1} 100%{transform:translateY(-14px);opacity:0} }',

      /* Overlay de Contenção Rompida (0 núcleos): Vidro Rachado + Sirenes + Prof. Fóton em Pânico */
      '.mg-contencao-overlay {',
      '  position: fixed; inset: 0; z-index: 9995;',
      '  display: grid; place-items: center; padding: 18px;',
      '  background: rgba(8, 10, 16, 0.82); backdrop-filter: blur(4px);',
      '  animation: mgFadeIn 0.28s ease-out forwards;',
      '}',
      '@keyframes mgFadeIn { from{opacity:0} to{opacity:1} }',
      '.mg-contencao-alarme {',
      '  position: absolute; inset: 0; pointer-events: none;',
      '  box-shadow: inset 0 0 110px rgba(239,68,68,0.58), inset 0 0 28px rgba(239,68,68,0.45);',
      '  animation: mgSirenePulso 1.8s ease-in-out infinite;',
      '}',
      '@keyframes mgSirenePulso { 0%,100%{opacity:0.42} 50%{opacity:1} }',
      '.mg-contencao-vidro {',
      '  position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0.88;',
      '}',
      '.mg-sirene {',
      '  position: absolute; top: 18px; width: 58px; height: 58px; pointer-events: none;',
      '  display: grid; place-items: center;',
      '}',
      '.mg-sirene.esq { left: 20px; }',
      '.mg-sirene.dir { right: 20px; }',
      '.mg-sirene__halo {',
      '  position: absolute; inset: -16px; border-radius: 50%;',
      '  background: radial-gradient(circle, rgba(239,68,68,0.68) 0%, rgba(239,68,68,0) 70%);',
      '  animation: mgSirenePulso 1.4s ease-in-out infinite;',
      '}',
      '.mg-sirene.dir .mg-sirene__halo { animation-delay: 0.7s; }',
      '.mg-contencao-card {',
      '  position: relative; z-index: 2; width: min(540px, 100%);',
      '  padding: 24px 24px 22px; border-radius: 20px; text-align: center;',
      '  background: linear-gradient(180deg, #1a1218 0%, #111622 100%);',
      '  border: 2px solid rgba(248,113,113,0.68);',
      '  box-shadow: 0 22px 60px rgba(0,0,0,0.65), 0 0 36px rgba(239,68,68,0.28);',
      '  color: #f8fafc;',
      '}',
      '.mg-contencao-badge {',
      '  display: inline-flex; align-items: center; gap: 7px;',
      '  padding: 5px 12px; border-radius: 999px; margin-bottom: 14px;',
      '  background: rgba(239,68,68,0.2); border: 1px solid rgba(248,113,113,0.6);',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em; color: #fca5a5;',
      '}',
      '.mg-contencao-avatar-wrap {',
      '  position: relative; width: 104px; height: 104px; margin: 0 auto 14px;',
      '  border-radius: 18px; padding: 3px;',
      '  background: linear-gradient(180deg, rgba(239,68,68,0.28), rgba(15,23,42,0.92));',
      '  border: 2.5px solid #f87171; box-shadow: 0 0 24px rgba(239,68,68,0.45);',
      '  display: grid; place-items: center;',
      '  animation: mgPanicoTremer 1.6s ease-in-out infinite;',
      '}',
      '.mg-contencao-avatar-wrap svg { width: 100%; height: 100%; border-radius: 14px; display: block; }',
      '.mg-panico-marca {',
      '  position: absolute; top: -10px; right: -10px; width: 28px; height: 28px; border-radius: 50%;',
      '  background: #ef4444; color: #fff; border: 2px solid #1a1218;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-weight: 800; font-size: 0.95rem;',
      '  display: grid; place-items: center; box-shadow: 0 2px 10px rgba(239,68,68,0.6);',
      '}',
      '@keyframes mgPanicoTremer { 0%,100%{transform:rotate(0deg)} 20%{transform:rotate(-3deg)} 40%{transform:rotate(3deg)} 60%{transform:rotate(-2deg)} 80%{transform:rotate(2deg)} }',
      '.mg-contencao-card h2 {',
      '  margin: 0 0 8px; font-family: "Newsreader", Georgia, serif; font-size: clamp(1.3rem, 3vw, 1.65rem);',
      '  font-weight: 600; color: #fef2f2;',
      '}',
      '.mg-contencao-card p { margin: 0 0 18px; font-size: 0.94rem; line-height: 1.55; color: #dbe2ee; }',
      '.mg-contencao-acoes { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }',
      '.mg-contencao-card .mg-btn-sec { color: #e2e8f0; border-color: rgba(226,232,240,0.3); }',
      '@media (prefers-reduced-motion: reduce) {',
      '  .mg-fissao-onda, .mg-fissao-frag-esq, .mg-fissao-frag-dir, .mg-fissao-n1, .mg-fissao-n2, .mg-fissao-n3,',
      '  .mg-fusao-esq, .mg-fusao-dir, .mg-fusao-centro, .mg-contencao-alarme, .mg-sirene__halo, .mg-contencao-avatar-wrap { animation: none !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =========================================================================
     2. PERSISTÊNCIA LOCAL (PASSAPORTE DO LABORATÓRIO)
     ========================================================================= */
  function lerProgressoGlobal() {
    var padrao = { xpTotal: 0, estrelasSaldo: 0, estrelasGanhasTotal: 0, experimentos: {}, conquistas: {} };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return padrao;
      var parsed = JSON.parse(raw);
      var merged = Object.assign(padrao, parsed || {});
      merged.estrelasSaldo = Math.max(0, Number(merged.estrelasSaldo) || 0);
      merged.estrelasGanhasTotal = Math.max(0, Number(merged.estrelasGanhasTotal) || 0);
      return merged;
    } catch (e) {
      return padrao;
    }
  }

  function salvarProgressoGlobal(dados) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(dados)); } catch (e) {}
  }

  function iconeEstrelaTopo(tamanho) {
    var s = tamanho || 19;
    if (global.LabEstrelas && typeof global.LabEstrelas.iconeEstrela === 'function') {
      return global.LabEstrelas.iconeEstrela(s);
    }
    if (global.MapaQuantico && typeof global.MapaQuantico.pixelStarSVG === 'function') {
      return global.MapaQuantico.pixelStarSVG(true, s);
    }
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
  }

  function atualizarBadgeEstrelasTopo(pulsar) {
    var saldo = lerProgressoGlobal().estrelasSaldo || 0;
    var badge = document.getElementById('mg-banco-estrelas');
    if (!badge) {
      var nav = document.querySelector('.topbar__acoes');
      if (!nav) return;
      badge = document.createElement('div');
      badge.id = 'mg-banco-estrelas';
      badge.className = 'mg-top-estrelas';
      badge.setAttribute('title', 'Estrelas acumuladas nos jogos e simulações guiadas');
      badge.setAttribute('aria-label', 'Estrelas acumuladas: ' + saldo);
      badge.innerHTML = '<span class="mg-top-estrelas__ico">' + iconeEstrelaTopo(19) + '</span><span id="mg-banco-estrelas-val">' + saldo + '</span>';
      nav.insertBefore(badge, nav.firstChild);
    } else {
      var valEl = badge.querySelector('#mg-banco-estrelas-val');
      if (valEl) valEl.textContent = saldo;
      badge.setAttribute('aria-label', 'Estrelas acumuladas: ' + saldo);
    }
    if (pulsar) {
      badge.classList.remove('mg-pop');
      void badge.offsetWidth;
      badge.classList.add('mg-pop');
    }
  }

  function obterEstrelas() {
    if (global.LabEstrelas && typeof global.LabEstrelas.obterSaldo === 'function') {
      return global.LabEstrelas.obterSaldo();
    }
    return lerProgressoGlobal().estrelasSaldo || 0;
  }

  function adicionarEstrelas(qtd) {
    if (global.LabEstrelas && typeof global.LabEstrelas.adicionar === 'function') {
      return global.LabEstrelas.adicionar(qtd, 'minigame');
    }
    var n = Math.max(0, Math.floor(Number(qtd) || 0));
    if (n <= 0) return obterEstrelas();
    var g = lerProgressoGlobal();
    g.estrelasSaldo = (g.estrelasSaldo || 0) + n;
    g.estrelasGanhasTotal = (g.estrelasGanhasTotal || 0) + n;
    salvarProgressoGlobal(g);
    atualizarBadgeEstrelasTopo(true);
    return g.estrelasSaldo;
  }

  function gastarEstrelas(qtd) {
    if (global.LabEstrelas && typeof global.LabEstrelas.gastar === 'function') {
      return global.LabEstrelas.gastar(qtd, 'minigame');
    }
    var n = Math.max(0, Math.floor(Number(qtd) || 0));
    var g = lerProgressoGlobal();
    if ((g.estrelasSaldo || 0) < n) return false;
    g.estrelasSaldo -= n;
    g.estrelasGastasTotal = (g.estrelasGastasTotal || 0) + n;
    salvarProgressoGlobal(g);
    atualizarBadgeEstrelasTopo(false);
    return true;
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
    if (global.ArenaCombate && typeof global.ArenaCombate.injetarEstilos === 'function') {
      global.ArenaCombate.injetarEstilos();
    }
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
      mundosConcluidos: [],
      estrelasPorMundo: {}
    };

    atualizarBadgeEstrelasTopo(false);

    var jaConcluiuAntes = Boolean(regExp.concluido || (regExp.insigniaNivel && regExp.insigniaNivel !== 'none'));

    var estado = {
      tela: 'mapa', // 'mapa' | 'jogando' | 'fim'
      jogoJaConcluido: jaConcluiuAntes,
      rejogarFase: false,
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
      errosPorMundo: {},
      estrelasSessaoPorMundo: {},
      estrelasSalvasPorMundo: Object.assign({}, regExp.estrelasPorMundo || {}),
      estrelasDepositadas: false,
      ultimoResumoEstrelas: null,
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
      '      <div class="mg-vidas" id="mg-vidas" title="Núcleos estáveis: você recupera +1 núcleo por fusão ao concluir cada Mundo (limite de 3)">',
      '        <div class="mg-vidas__topo">',
      '          <span class="mg-hud__lbl">Núcleos</span>',
      '          <span class="mg-vidas__num" id="mg-vidas-num">' + estado.vidas + '/' + estado.maxVidas + '</span>',
      '        </div>',
      '        <div class="mg-coracoes" id="mg-coracoes"></div>',
      '      </div>',
      '    </div>',
      '    <div class="mg-hud__centro">',
      '      <div class="mg-prog-bloco">',
      '        <div class="mg-prog-head">',
      '          <span class="mg-hud__lbl">Missões</span>',
      '          <span class="mg-prog-txt" id="mg-prog-txt">0 / ' + todasMissoes.length + '</span>',
      '        </div>',
      '        <div class="mg-prog-trilha"><div class="mg-prog-fill" id="mg-prog-fill"></div></div>',
      '      </div>',
      '      <div class="mg-carga-bloco" title="A cada 3 acertos seguidos você ganha +1 Fóton de Energia">',
      '        <div class="mg-carga-head">',
      '          <span class="mg-carga-lbl">⚡ Energia p/ Fóton</span>',
      '          <span class="mg-carga-num" id="mg-carga-num">0/3</span>',
      '        </div>',
      '        <div class="mg-carga-row">',
      '          <span class="mg-carga-seg" id="mg-cseg-0"></span>',
      '          <span class="mg-carga-seg" id="mg-cseg-1"></span>',
      '          <span class="mg-carga-seg" id="mg-cseg-2"></span>',
      '        </div>',
      '      </div>',
      '    </div>',
      '    <div class="mg-stats">',
      '      <div class="mg-stat-item"><span class="mg-stat-lbl ouro">XP</span><div class="mg-chip ouro" id="mg-chip-xp"><span class="v" id="mg-stat-xp">0</span></div></div>',
      '      <div class="mg-stat-item"><span class="mg-stat-lbl accent">Mult</span><div class="mg-chip accent" id="mg-chip-mult"><span class="v" id="mg-stat-mult">1,0x</span></div></div>',
      '      <div class="mg-stat-item"><span class="mg-stat-lbl mag">⚡ Fótons</span><div class="mg-chip mag" id="mg-chip-fotons"><span class="v" id="mg-stat-fotons">' + estado.fotons + '</span></div></div>',
      '      <div class="mg-stat-item"><span class="mg-stat-lbl">🏆 Recorde</span><div class="mg-chip" id="mg-chip-rec"><span class="v" id="mg-stat-rec">' + estado.recorde + '</span></div></div>',
      '    </div>',
      '    <div class="mg-cockpit-btns" aria-label="Controles de Tela Cheia">',
      '      <button type="button" class="mg-cockpit-btn" id="mg-cockpit-fs" title="Entrar ou sair da Tela Cheia (atalho: F)">⛶ Tela Cheia</button>',
      '    </div>',
      '  </section>',
      '  <div id="mg-foton-slot"></div>',
      '  <section id="mg-palco"></section>',
      '</div>'
    ].join('\n');

    var $hud = host.querySelector('#mg-hud');
    var $vidasWrap = host.querySelector('#mg-vidas');
    var $vidasNum = host.querySelector('#mg-vidas-num');
    var $coracoes = host.querySelector('#mg-coracoes');
    var $progFill = host.querySelector('#mg-prog-fill');
    var $progTxt = host.querySelector('#mg-prog-txt');
    var $cargaNum = host.querySelector('#mg-carga-num');
    var $statXp = host.querySelector('#mg-stat-xp');
    var $statMult = host.querySelector('#mg-stat-mult');
    var $statFotons = host.querySelector('#mg-stat-fotons');
    var $statRec = host.querySelector('#mg-stat-rec');
    var $chipXp = host.querySelector('#mg-chip-xp');
    var $chipMult = host.querySelector('#mg-chip-mult');
    var $chipFotons = host.querySelector('#mg-chip-fotons');
    var $cockpitFs = host.querySelector('#mg-cockpit-fs');
    var $fotonSlot = host.querySelector('#mg-foton-slot');
    var $palco = host.querySelector('#mg-palco');

    function centralizarTelaCheia() {
      if (!document.fullscreenElement) return;
      requestAnimationFrame(function () {
        setTimeout(function () {
          try {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } catch (_) {
            window.scrollTo(0, 0);
          }
        }, 80);
      });
    }

    var usarLayoutCompacto = true;
    document.body.dataset.jogo = cfg.id || '';
    document.body.classList.toggle('mg-hud-v2', usarLayoutCompacto);
    var feedbackModalTimer = null;

    var simuladorPixelCarregando = false;
    var simuladorPixelFila = [];

    function garantirSimuladorPixel(cb) {
      if (global.SimuladorPixel) {
        if (typeof cb === 'function') cb();
        return;
      }
      if (typeof cb === 'function') simuladorPixelFila.push(cb);
      if (simuladorPixelCarregando) return;
      simuladorPixelCarregando = true;
      var base = '';
      var scripts = document.getElementsByTagName('script');
      for (var i = 0; i < scripts.length; i++) {
        var src = scripts[i].getAttribute('src') || '';
        if (src.indexOf('motor-minigame.js') !== -1) {
          base = src.replace(/motor-minigame\.js.*$/, '');
          break;
        }
      }
      var s = document.createElement('script');
      s.src = base + 'simulador-pixel.js';
      s.onload = function () {
        simuladorPixelCarregando = false;
        while (simuladorPixelFila.length) {
          var fn = simuladorPixelFila.shift();
          try { fn(); } catch (_) {}
        }
      };
      s.onerror = function () { simuladorPixelCarregando = false; simuladorPixelFila = []; };
      document.head.appendChild(s);
    }

    function atualizarControlesMini() {
      var $btnEstilo = $palco ? $palco.querySelector('#mg-btn-estilo-sim') : null;
      if ($btnEstilo) {
        if (global.SimuladorPixel && typeof global.SimuladorPixel.rotuloBotao === 'function') {
          var infoBtn = global.SimuladorPixel.rotuloBotao(cfg.id);
          $btnEstilo.textContent = infoBtn.texto;
          $btnEstilo.title = infoBtn.titulo;
        } else {
          var isPixel = document.body.classList.contains('mg-sim-pixel') ||
            (global.SimuladorPixel && global.SimuladorPixel.obterModo() === 'pixel');
          $btnEstilo.textContent = isPixel ? '🎮 Visual: 16-Bit' : '🔬 Visual: Clássico';
          $btnEstilo.title = isPixel ? 'Alternar simulador para o visual Clássico original' : 'Alternar simulador para o visual 16-Bit Pixel-Art';
        }
      }
      var $miniTema = $palco ? $palco.querySelector('#mg-btn-tema-mini') : null;
      if ($miniTema) {
        var claro = document.documentElement.dataset.tema === 'claro';
        $miniTema.textContent = claro ? '☾' : '☀';
        $miniTema.title = claro ? 'Mudar para tema escuro' : 'Mudar para tema claro';
      }
      var $miniAudio = $palco ? $palco.querySelector('#mg-btn-audio-mini') : null;
      if ($miniAudio) {
        var mudo = false;
        try {
          var raw = localStorage.getItem('lab_audio_cfg_v1');
          if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed && parsed.ativo === false) mudo = true;
          }
        } catch (_) {}
        $miniAudio.textContent = mudo ? '🔇' : '🔊';
        $miniAudio.title = mudo ? 'Ativar áudio' : 'Silenciar áudio';
        $miniAudio.classList.toggle('ativo', !mudo);
      }
    }

    function conectarControlesMini() {
      var $btnEstilo = $palco ? $palco.querySelector('#mg-btn-estilo-sim') : null;
      if ($btnEstilo) {
        $btnEstilo.addEventListener('click', function () {
          garantirSimuladorPixel(function () {
            if (global.SimuladorPixel) {
              global.SimuladorPixel.alternarModo(cfg.id);
              var $slotPrev = $palco.querySelector('#mg-preview-slot');
              var $slotPrat = $palco.querySelector('#mg-pratica-slot');
              var $alvoSim = ($slotPrat && $slotPrat.querySelector('canvas')) ? $slotPrat : ($slotPrev || $slotPrat);
              if ($alvoSim) global.SimuladorPixel.ativarEm($alvoSim, cfg.id);
            }
            atualizarControlesMini();
          });
        });
      }
      var $miniFs = $palco ? $palco.querySelector('#mg-btn-fs-mini') : null;
      if ($miniFs) $miniFs.addEventListener('click', alternarTelaCheia);
      var $miniTema = $palco ? $palco.querySelector('#mg-btn-tema-mini') : null;
      if ($miniTema) {
        $miniTema.addEventListener('click', function () {
          var btnTop = document.getElementById('btnTema');
          if (btnTop) {
            btnTop.click();
          } else {
            var prox = document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro';
            document.documentElement.dataset.tema = prox;
            try { localStorage.setItem('lab-tema', prox); } catch (_) {}
          }
          atualizarControlesMini();
        });
      }
      var $miniAudio = $palco ? $palco.querySelector('#mg-btn-audio-mini') : null;
      if ($miniAudio) {
        $miniAudio.addEventListener('click', function () {
          if (global.LabAudio && typeof global.LabAudio.alternarMudo === 'function') {
            global.LabAudio.alternarMudo();
          } else {
            var btnMudoTop = document.getElementById('laHdrMudo');
            if (btnMudoTop) btnMudoTop.click();
          }
          atualizarControlesMini();
        });
      }
      atualizarBotaoTelaCheia();
      atualizarControlesMini();
    }

    function atualizarBotaoTelaCheia() {
      var ativo = Boolean(document.fullscreenElement);
      document.body.classList.toggle('mg-fullscreen-ativo', ativo);
      if ($cockpitFs) {
        $cockpitFs.textContent = ativo ? '✕ Sair Tela Cheia' : '⛶ Tela Cheia';
        $cockpitFs.classList.toggle('ativo', ativo);
      }
      var $miniFs = $palco ? $palco.querySelector('#mg-btn-fs-mini') : null;
      if ($miniFs) {
        $miniFs.textContent = ativo ? '✕' : '⛶';
        $miniFs.title = ativo ? 'Sair da Tela Cheia (ESC ou F)' : 'Ativar Tela Cheia (atalho: F)';
        $miniFs.classList.toggle('ativo', ativo);
      }
      atualizarControlesMini();
      if (ativo) centralizarTelaCheia();
    }

    function ativarTelaCheia() {
      try {
        if (!document.fullscreenElement) {
          var alvo = document.documentElement;
          if (alvo && typeof alvo.requestFullscreen === 'function') {
            var p = alvo.requestFullscreen();
            if (p && typeof p.then === 'function') {
              p.then(function () { centralizarTelaCheia(); }).catch(function () {});
            }
          }
        } else {
          centralizarTelaCheia();
        }
      } catch (_) {}
    }

    function sairTelaCheia() {
      try {
        if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
          var pExit = document.exitFullscreen();
          if (pExit && typeof pExit.catch === 'function') pExit.catch(function () {});
        }
      } catch (_) {}
    }

    function alternarTelaCheia() {
      try {
        if (!document.fullscreenElement) {
          ativarTelaCheia();
        } else {
          sairTelaCheia();
        }
      } catch (_) {}
    }

    function ativarModoCockpit(ativo) {
      var on = Boolean(ativo);
      document.body.classList.toggle('mg-cockpit-ativo', on);
      document.body.classList.toggle('mg-layout-v2', on && usarLayoutCompacto);
      atualizarBotaoTelaCheia();
    }

    function fecharModalFeedbackFoton(manterBotaoReabrir) {
      if (feedbackModalTimer) {
        clearTimeout(feedbackModalTimer);
        feedbackModalTimer = null;
      }
      var el = document.getElementById('mg-feedback-modal');
      if (el && el.parentNode) el.parentNode.removeChild(el);
      if (!manterBotaoReabrir) {
        var btnRe = document.getElementById('mg-fb-reabrir-btn');
        if (btnRe && btnRe.parentNode) btnRe.parentNode.removeChild(btnRe);
      }
    }

    function mostrarModalFeedbackFoton(opts) {
      fecharModalFeedbackFoton(false);
      opts = opts || {};
      var tipo = opts.tipo || 'info';
      var fotonHTML = (global.FotonVisual && typeof global.FotonVisual.renderDoUsuario === 'function')
        ? global.FotonVisual.renderDoUsuario(opts.expressao || (tipo === 'ok' ? 'empolgado' : 'preocupado'), 54)
        : '<span style="font-size:1.8rem">⚛️</span>';
      var txtPri = opts.textoBotaoPrincipal || (opts.podeAvancar ? textoBotaoProximo() : 'Continuar');

      var overlay = document.createElement('div');
      overlay.id = 'mg-feedback-modal';
      overlay.className = 'mg-fb-backdrop';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.innerHTML =
        '<div class="mg-fb-card ' + tipo + '">' +
        '  <div class="mg-fb-bar" aria-hidden="true"></div>' +
        '  <div class="mg-fb-inner">' +
        '    <div class="mg-fb-head">' +
        '      <div class="mg-fb-avatar">' + fotonHTML + '</div>' +
        '      <div>' +
        '        <div class="mg-fb-kicker">📻 Prof. Fóton · ' + (opts.kicker || 'Revisão da Missão') + '</div>' +
        '        <h3 class="mg-fb-title">' + (opts.titulo || '') + '</h3>' +
        '      </div>' +
        '    </div>' +
        (opts.fala ? '    <p class="mg-fb-fala">' + opts.fala + '</p>' : '') +
        (opts.corpoHTML ? '    <div class="mg-fb-exp">' + opts.corpoHTML + '</div>' : '') +
        '    <div class="mg-fb-actions">' +
        '      <button type="button" class="mg-btn mg-btn-sec" id="mg-fb-olhar">👁 Olhar tela</button>' +
        '      <button type="button" class="mg-btn mg-btn-pri" id="mg-fb-avancar">' + txtPri + '</button>' +
        '    </div>' +
        '  </div>' +
        '</div>';

      document.body.appendChild(overlay);
      typesetMath(overlay);

      var btnAvancar = overlay.querySelector('#mg-fb-avancar');
      var btnOlhar = overlay.querySelector('#mg-fb-olhar');
      if (btnAvancar) {
        btnAvancar.addEventListener('click', function () {
          fecharModalFeedbackFoton(false);
          if (opts.podeAvancar) avancarNaTrilha();
        });
        setTimeout(function () { try { btnAvancar.focus(); } catch (_) {} }, 35);
      }
      if (btnOlhar) {
        btnOlhar.addEventListener('click', function () {
          fecharModalFeedbackFoton(false);
          var btnRe = document.createElement('button');
          btnRe.id = 'mg-fb-reabrir-btn';
          btnRe.type = 'button';
          btnRe.className = 'mg-fb-reabrir';
          btnRe.textContent = opts.podeAvancar ? ('📋 Justificativa · ' + textoBotaoProximo()) : '📋 Ver justificativa do Prof. Fóton';
          btnRe.addEventListener('click', function () {
            mostrarModalFeedbackFoton(opts);
          });
          document.body.appendChild(btnRe);
        });
      }
    }

    function agendarModalFeedbackFoton(opts) {
      fecharModalFeedbackFoton(false);
      var delay = typeof opts.delayMs === 'number' ? opts.delayMs : 1200;
      feedbackModalTimer = setTimeout(function () {
        feedbackModalTimer = null;
        if (estado.tela !== 'jogando') return;
        if (document.getElementById('mg-contencao-overlay') || document.getElementById('mg-vitoria-overlay')) return;
        mostrarModalFeedbackFoton(opts);
      }, delay);
    }

    function fecharAvisoTelaCheia() {
      var el = document.getElementById('mg-fs-overlay');
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function mostrarAvisoTelaCheia(mundo, mIdx, aoConfirmar) {
      fecharAvisoTelaCheia();
      if (global.ArenaCombate && typeof global.ArenaCombate.injetarEstilos === 'function') {
        global.ArenaCombate.injetarEstilos();
      }
      var fotonHTML = (global.FotonVisual && typeof global.FotonVisual.renderDoUsuario === 'function')
        ? global.FotonVisual.renderDoUsuario('empolgado', 56)
        : '<span style="font-size:2rem">⚛️</span>';
      var nomeFase = (mundo && mundo.titulo) ? ('Mundo ' + (mIdx + 1) + ' · ' + mundo.titulo) : ('Mundo ' + (mIdx + 1));

      var overlay = document.createElement('div');
      overlay.id = 'mg-fs-overlay';
      overlay.className = 'mg-fs-backdrop';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Aviso do Prof. Fóton sobre Tela Cheia');
      overlay.innerHTML =
        '<div class="mg-fs-card">' +
        '  <div class="mg-fs-bar" aria-hidden="true"></div>' +
        '  <div class="mg-fs-body">' +
        '    <div class="mg-fs-head">' +
        '      <div class="mg-fs-avatar">' + fotonHTML + '</div>' +
        '      <div>' +
        '        <div class="mg-fs-kicker">📻 Aviso do Prof. Fóton · ' + nomeFase + '</div>' +
        '        <h2 class="mg-fs-title">Modo Tela Cheia ativado para esta missão</h2>' +
        '      </div>' +
        '    </div>' +
        '    <p class="mg-fs-msg">Para você enxergar a <strong>arena de combate</strong>, o <strong>aparato experimental</strong> e as <strong>alternativas</strong> com mais espaço e conforto, vamos abrir esta fase em <strong>Tela Cheia</strong>. Você pode rolar a página normalmente se precisar.</p>' +
        '    <div class="mg-fs-keys">' +
        '      <div class="mg-fs-keybox">' +
        '        <strong>Como sair da Tela Cheia</strong>' +
        '        Pressione <span class="mg-fs-kbd">ESC</span> no teclado ou clique no ícone <b>✕</b> no topo da fase.' +
        '      </div>' +
        '      <div class="mg-fs-keybox">' +
        '        <strong>Como voltar à Tela Cheia</strong>' +
        '        Pressione <span class="mg-fs-kbd">F</span> no teclado ou clique no ícone <b>⛶</b> no topo da fase.' +
        '      </div>' +
        '    </div>' +
        '    <div class="mg-fs-actions">' +
        '      <button type="button" class="mg-btn mg-btn-sec" id="mg-fs-cancelar">Voltar ao Mapa</button>' +
        '      <button type="button" class="mg-btn mg-btn-pri" id="mg-fs-iniciar">⛶ Ativar Tela Cheia e Iniciar</button>' +
        '    </div>' +
        '  </div>' +
        '</div>';

      document.body.appendChild(overlay);

      var btnIniciar = overlay.querySelector('#mg-fs-iniciar');
      var btnCancelar = overlay.querySelector('#mg-fs-cancelar');
      if (btnIniciar) {
        btnIniciar.addEventListener('click', function () {
          fecharAvisoTelaCheia();
          ativarTelaCheia();
          if (typeof aoConfirmar === 'function') aoConfirmar();
        });
        setTimeout(function () { try { btnIniciar.focus(); } catch (_) {} }, 30);
      }
      if (btnCancelar) {
        btnCancelar.addEventListener('click', function () {
          fecharAvisoTelaCheia();
        });
      }
    }

    if ($cockpitFs) $cockpitFs.addEventListener('click', alternarTelaCheia);
    document.addEventListener('fullscreenchange', atualizarBotaoTelaCheia);

    if (!global.__mgCockpitKeyHandler) {
      global.__mgCockpitKeyHandler = function (ev) {
        var tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;
        if ((ev.key === 'f' || ev.key === 'F') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
          if (document.body.classList.contains('mg-cockpit-ativo')) {
            ev.preventDefault();
            alternarTelaCheia();
          }
        } else if (ev.key === 'Escape') {
          var $fbMod = document.getElementById('mg-feedback-modal');
          var $fsAviso = document.getElementById('mg-fs-overlay');
          var $vic = document.getElementById('mg-vitoria-overlay');
          var $der = document.getElementById('mg-contencao-overlay');
          if ($fbMod) {
            fecharModalFeedbackFoton(false);
          } else if ($fsAviso) {
            fecharAvisoTelaCheia();
          } else if ($vic) {
            fecharModalVitoria();
          } else if ($der) {
            fecharAlertaContencao();
          }
        }
      };
      document.addEventListener('keydown', global.__mgCockpitKeyHandler);
    }

    function ehMissaoSemTempo(m) {
      return Boolean(
        m && (
          m.tipo === 'pratica' ||
          m.tipo === 'bancada' ||
          typeof m.montarPratica === 'function' ||
          typeof m.montarBancada === 'function'
        )
      );
    }

    function restaurarFotonTopo() {
      if ($fotonSlot && $palco && $palco.parentNode && $fotonSlot.parentNode !== $palco.parentNode) {
        $fotonSlot.classList.remove('mg-foton-radio-ativo');
        $palco.parentNode.insertBefore($fotonSlot, $palco);
      } else if ($fotonSlot) {
        $fotonSlot.classList.remove('mg-foton-radio-ativo');
      }
    }

    function montarArenaParaMissao(m, mundo) {
      var $radioHost = $palco.querySelector('#mg-foton-radio-host');
      if ($radioHost && $fotonSlot) {
        $fotonSlot.classList.add('mg-foton-radio-ativo');
        $radioHost.appendChild($fotonSlot);
      }
      var $arenaHost = $palco.querySelector('#mg-arena-host');
      if (!$arenaHost || !global.ArenaCombate || typeof global.ArenaCombate.montar !== 'function') return;
      var totalNaFase = (mundo && Array.isArray(mundo.missoes) && mundo.missoes.length) ? mundo.missoes.length : 1;
      var subAtual = typeof estado.subIdx === 'number' ? estado.subIdx : 0;
      var ehBoss = estado.mundoAtualIdx >= (cfg.mundos.length - 1);
      var hpMax = ehBoss ? totalNaFase : 1;
      var hpAtual = ehBoss ? Math.max(1, totalNaFase - subAtual) : 1;
      var capIdx = (m && typeof m._globalIdx === 'number' ? m._globalIdx : subAtual) % 3;
      global.ArenaCombate.montar($arenaHost, {
        jogoId: cfg.temaMapa || cfg.id,
        modo: ehBoss ? 'boss' : 'capangas',
        capangaIdx: capIdx,
        hpMax: hpMax,
        hpAtual: hpAtual,
        combo: estado.combo,
        cargaFoton: estado.cargaFoton
      });
    }

    function limparAnimacoesAtivas() {
      if (typeof estado.cleanupAtivo === 'function') {
        try { estado.cleanupAtivo(); } catch (_) {}
        estado.cleanupAtivo = null;
      }
      fecharModalFeedbackFoton(false);
      fecharAvisoTelaCheia();
      fecharModalVitoria();
      fecharAlertaContencao();
      if (global.SimuladorPixel && typeof global.SimuladorPixel.desativar === 'function') {
        global.SimuladorPixel.desativar();
      }
      if (global.ArenaCombate) {
        if (typeof global.ArenaCombate.destruir === 'function') global.ArenaCombate.destruir();
        if (typeof global.ArenaCombate.pararFxVitoria === 'function') global.ArenaCombate.pararFxVitoria();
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
        span.innerHTML = SVG_NUCLEO;
        var svg = span.firstElementChild;
        if (i >= estado.vidas) svg.classList.add('perdido');
        $coracoes.appendChild(svg);
      }
      if ($vidasNum) $vidasNum.textContent = ehModoDev() ? '∞ DEV' : (estado.vidas + '/' + estado.maxVidas);

      var concluidas = Object.keys(estado.resultados).length;
      var pct = todasMissoes.length ? Math.round((concluidas / todasMissoes.length) * 100) : 0;
      $progFill.style.width = pct + '%';
      $progTxt.textContent = concluidas + ' / ' + todasMissoes.length;

      for (var c = 0; c < 3; c++) {
        var seg = host.querySelector('#mg-cseg-' + c);
        if (seg) seg.classList.toggle('cheio', c < estado.cargaFoton);
      }
      if ($cargaNum) $cargaNum.textContent = estado.cargaFoton + '/3';

      var mult = multiplicadorPorCombo(estado.combo);
      $statXp.textContent = estado.pontos;
      $statMult.textContent = formatarMult(mult) + (estado.combo >= 2 ? ' (' + estado.combo + '🔥)' : '');
      $statFotons.textContent = estado.fotons;
      $statRec.textContent = estado.recorde;

      $hud.classList.toggle('sobrecarga', estado.combo >= 5);
    }

    function mundoConcluido(mIdx) {
      if (estado.jogoJaConcluido) return true;
      if (estado.mundosConcluidos[mIdx]) return true;
      var m = cfg.mundos[mIdx];
      if (!m || !m.missoes || !m.missoes.length) return false;
      return m.missoes.every(function (ms) { return !!estado.resultados[ms.id]; });
    }

    function mundoDesbloqueado(mIdx) {
      if (ehModoDev() || estado.jogoJaConcluido || !cfg.bloqueioSequencial || mIdx === 0) return true;
      return mundoConcluido(mIdx - 1);
    }

    function calcularEstadoMundos() {
      var proximoIdx = 0;
      var lista = cfg.mundos.map(function (m, idx) {
        var total = (m.missoes || []).length;
        var feitas = (m.missoes || []).filter(function (ms) { return !!estado.resultados[ms.id]; }).length;
        var conc = mundoConcluido(idx);
        var desb = mundoDesbloqueado(idx);
        if (conc && feitas === 0) feitas = total;
        if (desb && !conc && proximoIdx === 0 && idx > 0 && mundoConcluido(0)) {
          proximoIdx = idx;
        }
        var estSessao = Number(estado.estrelasSessaoPorMundo[idx]) || 0;
        var estSalva = Number(estado.estrelasSalvasPorMundo[idx]) || 0;
        var est = Math.max(estSessao, estSalva);
        return { desbloqueado: desb, concluido: conc, feitas: feitas, total: total, estrelas: est };
      });
      // Encontra o primeiro mundo desbloqueado ainda não concluído
      var ativo = lista.findIndex(function (s) { return s.desbloqueado && !s.concluido; });
      if (ativo === -1) ativo = estado.jogoJaConcluido ? 0 : Math.max(0, cfg.mundos.length - 1);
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
      estado.cargaFoton += 1;
      if (estado.cargaFoton >= 3) {
        estado.cargaFoton = 0;
        estado.fotons += 1;
        ganhouFoton = true;
        pulsarChip($chipFotons);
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
      if (global.LabAudio) global.LabAudio.tocarSFX('acerto');
      if (global.ArenaCombate && estado.tela === 'jogando') {
        if (global.LabAudio) {
          setTimeout(function () { if (global.LabAudio) global.LabAudio.tocarSFX('emissao'); }, 110);
        }
        global.ArenaCombate.ataqueJogador({
          isSuperCombo: Boolean(ganhouFoton || (estado.combo > 0 && estado.combo % 3 === 0)),
          combo: estado.combo,
          cargaFoton: estado.cargaFoton
        });
      }

      return { total: total, mult: mult, bonusAgilidade: bonusAgilidade, ganhouFoton: ganhouFoton };
    }

    function dispararEfeitoFissao() {
      var antigo = document.getElementById('mg-fx-fissao');
      if (antigo) antigo.remove();
      var el = document.createElement('div');
      el.id = 'mg-fx-fissao';
      el.className = 'mg-fx-layer';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML =
        '<div class="mg-fissao-flash"></div>' +
        '<div class="mg-fx-centro">' +
        '  <svg class="mg-fx-svg" viewBox="0 0 220 220">' +
        '    <circle class="mg-fissao-onda" cx="110" cy="110" r="36" fill="none" stroke="#fb923c" stroke-width="4"/>' +
        '    <g class="mg-fissao-frag-esq">' +
        '      <circle cx="100" cy="106" r="9" fill="#ef4444"/>' +
        '      <circle cx="92" cy="114" r="8" fill="#60a5fa"/>' +
        '      <circle cx="103" cy="118" r="8" fill="#f97316"/>' +
        '    </g>' +
        '    <g class="mg-fissao-frag-dir">' +
        '      <circle cx="120" cy="106" r="9" fill="#f97316"/>' +
        '      <circle cx="128" cy="115" r="8" fill="#60a5fa"/>' +
        '      <circle cx="117" cy="118" r="8" fill="#ef4444"/>' +
        '    </g>' +
        '    <circle class="mg-fissao-n1" cx="110" cy="110" r="4.5" fill="#e0f2fe"/>' +
        '    <circle class="mg-fissao-n2" cx="110" cy="110" r="4.5" fill="#7dd3fc"/>' +
        '    <circle class="mg-fissao-n3" cx="110" cy="110" r="4.5" fill="#fde68a"/>' +
        '  </svg>' +
        '  <div class="mg-fx-pill fissao">💥 FISSÃO! −1 NÚCLEO</div>' +
        '</div>';
      document.body.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 820);
    }

    function dispararEfeitoFusao() {
      var antigo = document.getElementById('mg-fx-fusao');
      if (antigo) antigo.remove();
      var el = document.createElement('div');
      el.id = 'mg-fx-fusao';
      el.className = 'mg-fx-layer';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML =
        '<div class="mg-fusao-flash"></div>' +
        '<div class="mg-fx-centro">' +
        '  <svg class="mg-fx-svg" viewBox="0 0 220 220">' +
        '    <g class="mg-fusao-esq">' +
        '      <circle cx="102" cy="110" r="8" fill="#ef4444"/>' +
        '      <circle cx="96" cy="118" r="7" fill="#60a5fa"/>' +
        '    </g>' +
        '    <g class="mg-fusao-dir">' +
        '      <circle cx="118" cy="110" r="8" fill="#f97316"/>' +
        '      <circle cx="124" cy="118" r="7" fill="#93c5fd"/>' +
        '    </g>' +
        '    <g class="mg-fusao-centro">' +
        '      <circle cx="110" cy="110" r="28" fill="rgba(56,189,248,0.22)" stroke="#fde68a" stroke-width="3"/>' +
        '      <circle cx="104" cy="106" r="7" fill="#ef4444"/>' +
        '      <circle cx="116" cy="106" r="7" fill="#60a5fa"/>' +
        '      <circle cx="110" cy="116" r="7" fill="#f97316"/>' +
        '    </g>' +
        '  </svg>' +
        '  <div class="mg-fx-pill fusao">⚛️ FUSÃO! +1 NÚCLEO ESTÁVEL</div>' +
        '</div>';
      document.body.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 920);
    }

    function fecharModalVitoria() {
      var el = document.getElementById('mg-vitoria-overlay');
      if (el && el.parentNode) el.parentNode.removeChild(el);
      if (global.ArenaCombate && typeof global.ArenaCombate.pararFxVitoria === 'function') {
        global.ArenaCombate.pararFxVitoria();
      }
      document.body.style.overflow = '';
    }

    function mostrarModalVitoria(opts) {
      fecharModalVitoria();
      opts = opts || {};
      var info = opts.infoArena;
      if (!info || !global.ArenaCombate) return;
      global.ArenaCombate.injetarEstilos();

      var isFase = opts.modo === 'fase';
      var t = info.tema;
      var bossObj = info.boss;
      var lore = info.lore || { titulo: 'Experimento Dominado!', sub: 'Setor estabilizado com sucesso.' };
      var mundoConc = isFase ? (cfg.mundos[opts.faseConcluidaIdx] || {}) : (cfg.mundos[cfg.mundos.length - 1] || {});
      var proxMundo = isFase ? (cfg.mundos[opts.proximoIdx] || {}) : null;
      var estrelasStr = isFase
        ? ('★'.repeat(Math.max(1, Math.min(3, opts.estrelasFase || 3))) + '☆'.repeat(Math.max(0, 3 - (opts.estrelasFase || 3))))
        : ('+' + (opts.estrelasTotal || 0) + ' ★');
      var fotonHTML = (global.FotonVisual && typeof global.FotonVisual.renderDoUsuario === 'function')
        ? global.FotonVisual.renderDoUsuario(isFase ? 'empolgado' : 'eureka', 48)
        : '<span style="font-size:1.8rem">⚛️</span>';

      var isModoLivre = Boolean(opts.modoLivre);
      var kickerTxt = isFase
        ? ('⚡ ' + (isModoLivre ? 'MODO LIVRE · ' : 'SETOR ESTABILIZADO · ') + (mundoConc.titulo || ('FASE ' + ((opts.faseConcluidaIdx || 0) + 1))).toUpperCase() + ' · ' + t.nome.toUpperCase())
        : ('✦ ' + bossObj.mundo.toUpperCase() + ' · CHEFE DOMINADO · ' + t.nome.toUpperCase());
      var tituloTxt = isFase ? (isModoLivre ? 'FASE CONCLUÍDA NO MODO LIVRE!' : 'INSTRUMENTOS CALIBRADOS!') : lore.titulo.toUpperCase();
      var resumoHTML = isFase
        ? (isModoLivre
            ? ('Você concluiu <strong>' + (mundoConc.titulo || t.nome) + '</strong> no Modo Livre e garantiu <strong>+' + (opts.estrelasTotal || 0) + ' ★</strong> no banco de estrelas!')
            : ('Os instrumentos de <strong>' + (mundoConc.titulo || t.nome) + '</strong> foram calibrados! ' +
               (opts.proximoIdx >= cfg.mundos.length - 1
                 ? ('<strong>' + bossObj.nome + '</strong> aguarda na Fase Final!')
                 : ('O portal de <strong>' + (proxMundo ? proxMundo.titulo : 'Próxima Fase') + '</strong> acabou de abrir!'))))
        : ('<strong>' + bossObj.nome + '</strong> foi estabilizado! ' + lore.sub);

      var overlay = document.createElement('div');
      overlay.id = 'mg-vitoria-overlay';
      overlay.className = 'ac-victory-backdrop';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', isFase ? 'Vitória de Fase' : 'Vitória de Mundo');
      overlay.innerHTML =
        '<canvas id="ac-modal-victory-fx" class="ac-fx-canvas"></canvas>' +
        '<div class="ac-victory-chamber' + (isFase ? ' modo-fase' : '') + '" style="--ac-accent:' + t.cor + '">' +
        '  <div class="ac-gold-strip" aria-hidden="true"></div>' +
        '  <div class="ac-victory-inner">' +
        '    <div class="ac-victory-kicker">' + kickerTxt + '</div>' +
        '    <div class="ac-victory-hero">' +
        '      <div class="ac-victory-foton">' + fotonHTML + '</div>' +
        '      <div class="ac-victory-emblem"><canvas id="ac-modal-victory-emblem" width="48" height="48"></canvas></div>' +
        '    </div>' +
        '    <h2 class="ac-victory-title">' + tituloTxt + '</h2>' +
        '    <p style="margin:0;font-size:0.88rem;color:#cbd5e1;max-width:520px;line-height:1.48">' + resumoHTML + '</p>' +
        '    <div class="ac-stats-4">' +
        '      <div class="ac-stat-box"><span class="ac-stat-lbl">XP Atual</span><span class="ac-stat-val">' + estado.pontos + ' XP</span></div>' +
        '      <div class="ac-stat-box"><span class="ac-stat-lbl">Núcleos</span><span class="ac-stat-val">' + estado.vidas + ' / ' + estado.maxVidas + (opts.ganhouVidaMundo ? ' (+1)' : '') + '</span></div>' +
        '      <div class="ac-stat-box"><span class="ac-stat-lbl">Combo Máx.</span><span class="ac-stat-val">' + estado.maxCombo + '×</span></div>' +
        '      <div class="ac-stat-box"><span class="ac-stat-lbl">Estrelas</span><span class="ac-stat-val">' + estrelasStr + '</span></div>' +
        '    </div>' +
        '    <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:100%;margin-top:6px">' +
        (isFase
          ? (proxMundo && opts.onProximaFase
              ? '      <button type="button" class="mg-btn mg-btn-pri" id="ac-vic-prox">▶ Próxima Fase: ' + (proxMundo.titulo || ('Fase ' + ((opts.proximoIdx || 0) + 1))) + '</button>' +
                '      <button type="button" class="mg-btn mg-btn-sec" id="ac-vic-mapa">🧭 Ver Mapa Quântico</button>'
              : '      <button type="button" class="mg-btn mg-btn-pri" id="ac-vic-mapa">🧭 Voltar ao Mapa Quântico</button>')
          : '      <button type="button" class="mg-btn mg-btn-pri" id="ac-vic-cert" style="background:linear-gradient(135deg,#e5a93c,#d49222);color:#141008;border-color:rgba(246,224,168,.55)">🏅 Baixar Certificado (PNG)</button>' +
            '      <button type="button" class="mg-btn mg-btn-sec" id="ac-vic-resumo">📊 Ver Resultado & Insígnia</button>' +
            '      <button type="button" class="mg-btn mg-btn-sec" id="ac-vic-mapa">🧭 Mapa Quântico</button>') +
        '    </div>' +
        '  </div>' +
        '  <div class="ac-gold-strip ac-gold-strip--bot" aria-hidden="true"></div>' +
        '</div>';

      document.body.style.overflow = 'hidden';
      document.body.appendChild(overlay);

      var $emb = overlay.querySelector('#ac-modal-victory-emblem');
      if ($emb) {
        global.ArenaCombate.desenharEmblema($emb, {
          isBoss: !isFase,
          bossId: bossObj.id,
          capSprite: t.capangas[0] ? t.capangas[0].sprite : undefined,
          enraged: false
        });
      }
      var $fx = overlay.querySelector('#ac-modal-victory-fx');
      if ($fx) {
        global.ArenaCombate.iniciarFxVitoria($fx, t.cor, true);
      }

      var btnProx = overlay.querySelector('#ac-vic-prox');
      if (btnProx) btnProx.addEventListener('click', function () { fecharModalVitoria(); if (opts.onProximaFase) opts.onProximaFase(); });
      var btnCert = overlay.querySelector('#ac-vic-cert');
      if (btnCert) btnCert.addEventListener('click', function () { fecharModalVitoria(); if (opts.onCertificado) opts.onCertificado(); });
      var btnResumo = overlay.querySelector('#ac-vic-resumo');
      if (btnResumo) btnResumo.addEventListener('click', function () { fecharModalVitoria(); if (opts.onVerResumo) opts.onVerResumo(); });
      var btnMapa = overlay.querySelector('#ac-vic-mapa');
      if (btnMapa) btnMapa.addEventListener('click', function () { fecharModalVitoria(); if (opts.onMapa) opts.onMapa(); });
    }

    function fecharAlertaContencao() {
      var el = document.getElementById('mg-contencao-overlay');
      if (el && el.parentNode) el.parentNode.removeChild(el);
      if (global.ArenaCombate && typeof global.ArenaCombate.pararFxDerrota === 'function') {
        global.ArenaCombate.pararFxDerrota();
      }
      document.body.style.overflow = '';
    }

    function mostrarAlertaContencao() {
      fecharAlertaContencao();
      if (global.ArenaCombate && typeof global.ArenaCombate.injetarEstilos === 'function') {
        global.ArenaCombate.injetarEstilos();
      }
      var infoArena = (global.ArenaCombate && typeof global.ArenaCombate.resolverPorJogo === 'function')
        ? global.ArenaCombate.resolverPorJogo(cfg.temaMapa || cfg.id)
        : null;
      var corTema = (infoArena && infoArena.tema && infoArena.tema.cor) ? infoArena.tema.cor : (cfg.cor || '#f43f5e');
      var mundoAtual = cfg.mundos[estado.mundoAtualIdx] || cfg.mundos[0] || {};
      var ehBossAtual = estado.mundoAtualIdx >= (cfg.mundos.length - 1);
      var bossInfo = (infoArena && infoArena.tema && infoArena.tema.bosses)
        ? infoArena.tema.bosses[infoArena.bossIdx || 0]
        : null;
      var missaoAtualObj = (mundoAtual.missoes && mundoAtual.missoes[estado.subIdx]) ? mundoAtual.missoes[estado.subIdx] : null;
      var capIdxAtual = (missaoAtualObj && typeof missaoAtualObj._globalIdx === 'number') ? (missaoAtualObj._globalIdx % 3) : (estado.subIdx % 3);
      var capInfo = (infoArena && infoArena.tema && infoArena.tema.capangas)
        ? infoArena.tema.capangas[capIdxAtual]
        : null;
      var nomeInimigo = ehBossAtual
        ? (bossInfo ? bossInfo.nome : 'Chefe do Experimento')
        : (capInfo ? capInfo.nome : 'Anomalia Experimental');
      var nomeAtaque = capInfo ? capInfo.atkNome : 'Sobrecarga Quântica';
      var concluidas = Object.keys(estado.resultados).length;
      var dicaMundo = mundoAtual.dicaDerrota ||
        (infoArena && infoArena.lore && infoArena.lore.dica) ||
        ('Revise os parâmetros de ' + (mundoAtual.titulo || cfg.titulo) + ' e use os Fótons (⚡) para filtrar alternativas ou ativar a sonda na bancada.');
      var fotonTipAvatar = (global.FotonVisual && typeof global.FotonVisual.renderDoUsuario === 'function')
        ? global.FotonVisual.renderDoUsuario('pensativo', 38)
        : '<span style="font-size:1.4rem">⚛️</span>';

      var nucleoQuebradoSVG =
        '<svg class="ac-nuc-svg" viewBox="0 0 80 70" aria-hidden="true">' +
        '  <g class="ac-nuc-l">' +
        '    <circle cx="29" cy="34" r="9" fill="#ef4444"/>' +
        '    <circle cx="21" cy="44" r="7.5" fill="#60a5fa"/>' +
        '    <circle cx="31" cy="47" r="7" fill="#f97316"/>' +
        '  </g>' +
        '  <g class="ac-nuc-r">' +
        '    <circle cx="51" cy="34" r="9" fill="#f97316"/>' +
        '    <circle cx="59" cy="44" r="7.5" fill="#93c5fd"/>' +
        '    <circle cx="49" cy="47" r="7" fill="#ef4444"/>' +
        '  </g>' +
        '  <polyline points="43,10 36,33 44,39 34,62" fill="none" stroke="#fde047" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';

      var overlay = document.createElement('div');
      overlay.id = 'mg-contencao-overlay';
      overlay.className = 'ac-defeat-backdrop';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Contenção rompida');
      overlay.innerHTML =
        '<canvas id="ac-defeat-fx-canvas" class="ac-fx-canvas"></canvas>' +
        '<div class="ac-defeat-scanlines" aria-hidden="true"></div>' +
        '<div class="ac-defeat-chamber" style="--ac-accent:' + corTema + '">' +
        '  <div class="ac-hazard-strip" aria-hidden="true"></div>' +
        '  <div class="ac-defeat-inner">' +
        '    <div class="ac-defeat-kicker">⚠ COLAPSO DE CONTENÇÃO · 0 / ' + estado.maxVidas + ' NÚCLEOS · ' + (infoArena ? infoArena.tema.nome.toUpperCase() : cfg.titulo.toUpperCase()) + ' ⚠</div>' +
        '    ' + nucleoQuebradoSVG +
        '    <h2 class="ac-glitch-title" data-text="CONTENÇÃO ROMPIDA">CONTENÇÃO ROMPIDA</h2>' +
        '    <div class="ac-killer-card">' +
        '      <canvas id="ac-defeat-emblem" class="ac-killer-canvas" width="48" height="48"></canvas>' +
        '      <div>' +
        '        <div style="font-family:\'JetBrains Mono\',monospace;font-size:0.62rem;color:#fca5a5;text-transform:uppercase;letter-spacing:0.08em">' + (ehBossAtual ? 'CHEFE DO EXPERIMENTO' : 'CAPANGA DE FASE') + '</div>' +
        '        <div style="font-weight:800;font-size:0.96rem;color:#fff1f2;margin-top:2px">' + nomeInimigo + '</div>' +
        '        <div style="font-size:0.76rem;color:#d6c2c7;margin-top:2px">Abatido por "' + nomeAtaque + '" · ' + (mundoAtual.titulo || cfg.titulo) + '</div>' +
        '      </div>' +
        '    </div>' +
        '    <div class="ac-stats-4">' +
        '      <div class="ac-stat-box"><span class="ac-stat-lbl">Núcleos</span><span class="ac-stat-val">0 / ' + estado.maxVidas + '</span></div>' +
        '      <div class="ac-stat-box"><span class="ac-stat-lbl">Missões</span><span class="ac-stat-val">' + concluidas + ' / ' + todasMissoes.length + '</span></div>' +
        '      <div class="ac-stat-box"><span class="ac-stat-lbl">XP Atual</span><span class="ac-stat-val">' + estado.pontos + ' XP</span></div>' +
        '      <div class="ac-stat-box"><span class="ac-stat-lbl">⚡ Fótons</span><span class="ac-stat-val">⚡ ' + estado.fotons + '</span></div>' +
        '    </div>' +
        '    <div class="ac-foton-tip"><div style="flex-shrink:0">' + fotonTipAvatar + '</div><div><strong>📻 Dica do Prof. Fóton:</strong> ' + dicaMundo + '</div></div>' +
        '    <div class="mg-contencao-acoes" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:100%;margin-top:4px">' +
        '      <button type="button" class="mg-btn mg-btn-pri" id="mg-contencao-reiniciar">' + (estado.rejogarFase ? '↺ Tentar esta Fase de Novo' : '↺ Recalibrar e Tentar de Novo') + '</button>' +
        '      <button type="button" class="mg-btn mg-btn-sec" id="mg-contencao-resumo">' + (estado.rejogarFase ? '🧭 Voltar ao Mapa Quântico' : '📊 Ver Resumo da Tentativa') + '</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="ac-hazard-strip ac-hazard-strip--bot" aria-hidden="true"></div>' +
        '</div>';

      document.body.style.overflow = 'hidden';
      document.body.appendChild(overlay);

      if (global.ArenaCombate) {
        var $emb = overlay.querySelector('#ac-defeat-emblem');
        if ($emb && typeof global.ArenaCombate.desenharEmblema === 'function') {
          global.ArenaCombate.desenharEmblema($emb, {
            isBoss: ehBossAtual,
            bossId: bossInfo ? bossInfo.id : undefined,
            capSprite: capInfo ? capInfo.sprite : undefined,
            enraged: ehBossAtual
          });
        }
        var $fx = overlay.querySelector('#ac-defeat-fx-canvas');
        if ($fx && typeof global.ArenaCombate.iniciarFxDerrota === 'function') {
          global.ArenaCombate.iniciarFxDerrota($fx, corTema);
        }
      }

      overlay.querySelector('#mg-contencao-reiniciar').addEventListener('click', function () {
        fecharAlertaContencao();
        if (estado.rejogarFase) iniciarMundoAgora(estado.mundoAtualIdx);
        else reiniciarTudo();
      });
      overlay.querySelector('#mg-contencao-resumo').addEventListener('click', function () {
        fecharAlertaContencao();
        if (estado.rejogarFase) {
          estado.rejogarFase = false;
          sairTelaCheia();
          mostrarMapa();
        } else {
          mostrarFim();
        }
      });
    }

    function ehModoDev() {
      if (global.LabPerfil && typeof global.LabPerfil.ehModoDev === 'function') {
        return global.LabPerfil.ehModoDev();
      }
      try {
        var raw = localStorage.getItem('lab_perfis_v1');
        if (!raw) return false;
        var reg = JSON.parse(raw);
        var ativo = reg && reg.ativoId && reg.perfis && reg.perfis[reg.ativoId];
        return Boolean(ativo && (ativo.devMode || ativo.nome === '@#LoginSecreto#@'));
      } catch (_) { return false; }
    }

    function registrarErro() {
      if (!ehModoDev()) {
        estado.vidas = Math.max(0, estado.vidas - 1);
      }
      estado.combo = 0;
      estado.cargaFoton = 0;
      estado.erros += 1;
      estado.errosPorMundo[estado.mundoAtualIdx] = (estado.errosPorMundo[estado.mundoAtualIdx] || 0) + 1;
      $vidasWrap.classList.remove('dano');
      void $vidasWrap.offsetWidth;
      $vidasWrap.classList.add('dano');
      atualizarHUD();
      if (global.ArenaCombate && estado.tela === 'jogando') {
        global.ArenaCombate.ataqueInimigo();
      }
      dispararEfeitoFissao();
      if (!ehModoDev() && estado.vidas === 0) {
        if (global.LabAudio) global.LabAudio.tocarSFX('gameover');
        setTimeout(mostrarAlertaContencao, 560);
      } else {
        if (global.LabAudio) global.LabAudio.tocarSFX('erro');
      }
    }

    /* ---------------- POWER-UPS ---------------- */
    function renderizarHTMLPowerups(m) {
      var ehEscolha = m.tipo === 'quiz' || m.tipo === 'previsao';
      var ehPratica = m.tipo === 'pratica' || m.tipo === 'bancada';
      var semTempo = ehMissaoSemTempo(m);
      return (
        '<div class="mg-powerups" id="mg-powerups">' +
        '  <div class="mg-powerups__lista">' +
        '    <span class="mg-powerups__titulo">💡 Ajudas & Dicas</span>' +
        (ehEscolha ?
          '<button type="button" class="mg-pup-btn" id="mg-pup-5050" title="Elimina duas alternativas incorretas">' +
          '  <span>🎯 Filtro 50/50</span><span class="mg-pup-custo">⚡1</span>' +
          '</button>' : '') +
        (ehPratica ?
          '<button type="button" class="mg-pup-btn" id="mg-pup-sonda" title="Ativa guia visual de calibração no aparato e exibe dica">' +
          '  <span>🔬 Dica + Sonda</span><span class="mg-pup-custo">⚡1</span>' +
          '</button>' : '') +
        (!semTempo ?
          '    <button type="button" class="mg-pup-btn" id="mg-pup-tempo" title="Congela o bônus de agilidade">' +
          '      <span>⏳ Congelar Tempo</span><span class="mg-pup-custo">⚡1</span>' +
          '    </button>' : '') +
        '    <button type="button" class="mg-pup-btn" id="mg-pup-pular" title="Pula esta missão sem perder vida e mantendo o combo">' +
        '      <span>⏭ Pular Missão</span><span class="mg-pup-custo">⚡2</span>' +
        '    </button>' +
        (ehModoDev()
          ? '    <button type="button" class="mg-pup-btn" id="mg-pup-gabarito" style="border-color:rgba(251,191,36,.65);color:#fbbf24;background:rgba(251,191,36,.12)" title="Modo Desenvolvedor: mostra a resposta certa e todas as justificativas"><span>👁 Gabarito</span><span class="mg-pup-custo" style="color:#fbbf24">DEV</span></button>'
          : '') +
        '  </div>' +
        (semTempo
          ? '  <div class="mg-pratica-sem-tempo" title="Questões de aparato experimental não possuem cronômetro">🧪 Aparato Experimental · Sem tempo</div>'
          : '  <div class="mg-timer-wrap" title="Acerte antes da barra acabar para ganhar 50 XP extras de agilidade">' +
            '    <span id="mg-timer-txt">⏱ ' + cfg.tempoBonusSeg + 's</span>' +
            '    <div class="mg-timer-bar"><div class="mg-timer-fill" id="mg-timer-fill"></div></div>' +
            '  </div>') +
        '</div>' +
        '<div class="mg-dica-banner" id="mg-dica-banner" role="status" aria-live="polite"></div>'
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
      var $pGab = $palco.querySelector('#mg-pup-gabarito');
      var $dicaBanner = $palco.querySelector('#mg-dica-banner');

      function mostrarBannerDica(titulo, texto) {
        if (!$dicaBanner) return;
        $dicaBanner.innerHTML = '<strong>💡 ' + titulo + '</strong><div>' + texto + '</div>';
        $dicaBanner.classList.add('visivel');
        typesetMath($dicaBanner);
      }

      if ($pGab && ehModoDev()) {
        var gabaritoAberto = false;
        $pGab.addEventListener('click', function () {
          gabaritoAberto = !gabaritoAberto;
          if (!gabaritoAberto) {
            if ($dicaBanner) $dicaBanner.classList.remove('visivel');
            $palco.querySelectorAll('.mg-opcao').forEach(function (b) {
              b.style.outline = '';
              b.style.outlineOffset = '';
            });
            return;
          }
          var letras = ['A', 'B', 'C', 'D', 'E'];
          var blocos = [];
          if (Array.isArray(m.opcoes) && typeof m.correta === 'number') {
            var textoCorreta = m.opcoes[m.correta] || '';
            blocos.push('<div style="margin-top:6px;padding:8px 10px;border-radius:8px;background:rgba(52,211,153,.14);border:1px solid rgba(52,211,153,.45);color:#6ee7b7"><strong>✓ Alternativa correta (' + (letras[m.correta] || (m.correta + 1)) + '):</strong> ' + textoCorreta + '</div>');
            var btnCerta = $palco.querySelector('.mg-opcao[data-idx="' + m.correta + '"]');
            if (btnCerta) {
              btnCerta.style.outline = '2px dashed #fbbf24';
              btnCerta.style.outlineOffset = '2px';
            }
          }
          if (m.explicacao) {
            blocos.push('<div style="margin-top:8px"><strong>📖 Explicação oficial:</strong> ' + m.explicacao + '</div>');
          }
          if (m.dicaSonda) {
            blocos.push('<div style="margin-top:6px"><strong>🔬 Dica / Alvo da bancada:</strong> ' + m.dicaSonda + '</div>');
          }
          if (m.falaAcerto) {
            blocos.push('<div style="margin-top:6px"><strong>💬 Fala de acerto (Prof. Fóton):</strong> ' + m.falaAcerto + '</div>');
          }
          if (m.falaErro) {
            blocos.push('<div style="margin-top:6px"><strong>💬 Fala de erro (Prof. Fóton):</strong> ' + m.falaErro + '</div>');
          }
          if (m.motivosErro && Array.isArray(m.opcoes)) {
            var itensErro = [];
            m.opcoes.forEach(function (opTxt, idxOp) {
              if (idxOp !== m.correta && m.motivosErro[idxOp]) {
                itensErro.push('<li style="margin:4px 0"><strong>' + (letras[idxOp] || (idxOp + 1)) + ':</strong> ' + m.motivosErro[idxOp] + '</li>');
              }
            });
            if (itensErro.length) {
              blocos.push('<div style="margin-top:8px"><strong>✕ Justificativas das alternativas incorretas:</strong><ul style="margin:4px 0 0 18px;padding:0">' + itensErro.join('') + '</ul></div>');
            }
          }
          mostrarBannerDica('Gabarito & Justificativas (Modo Desenvolvedor)', blocos.join('') || 'Sem gabarito estruturado nesta missão.');
        });
      }

      if ($p50) {
        $p50.addEventListener('click', function () {
          if (estado.respondido || estado.usou5050 || estado.fotons < 1) return;
          estado.fotons -= 1;
          estado.usou5050 = true;
          if (global.LabAudio) global.LabAudio.tocarSFX('dica');
          var erradas = [];
          (m.opcoes || []).forEach(function (_, i) { if (i !== m.correta) erradas.push(i); });
          erradas.sort(function () { return Math.random() - 0.5; });
          erradas.slice(0, 2).forEach(function (idxElim) {
            var btn = $palco.querySelector('.mg-opcao[data-idx="' + idxElim + '"]');
            if (btn) { btn.classList.add('eliminada'); btn.disabled = true; }
          });
          atualizarHUD();
          atualizarEstadoPowerups();
          var msg5050 = 'Duas alternativas incorretas foram eliminadas! Compare as duas restantes com calma.';
          mostrarBannerDica('Filtro 50/50 ativado', msg5050);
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
          if (global.LabAudio) global.LabAudio.tocarSFX('dica');
          atualizarHUD();
          atualizarEstadoPowerups();
          if (typeof estado.onSondaCallback === 'function') estado.onSondaCallback();
          var textoSonda = m.dicaSonda || 'Ativei a sonda de calibração no tubo! Observe a faixa-guia destacada para mirar com precisão.';
          mostrarBannerDica('Dica da Sonda de Calibração', textoSonda);
          fotonFalar({
            expressao: 'eureka', humor: 'Sonda ativada!', titulo: '',
            fala: textoSonda
          });
        });
      }

      if ($pTempo) {
        $pTempo.addEventListener('click', function () {
          if (estado.respondido || estado.timerCongelado || estado.fotons < 1) return;
          estado.fotons -= 1;
          estado.timerCongelado = true;
          if (global.LabAudio) global.LabAudio.tocarSFX('dica');
          estado.timerSeg = Math.max(estado.timerSeg, cfg.tempoBonusSeg);
          atualizarHUD();
          atualizarUITimer();
          atualizarEstadoPowerups();
          var msgTempo = 'Relógio congelado! Você pode pensar com calma que o bônus de agilidade está garantido ao acertar.';
          mostrarBannerDica('Tempo congelado', msgTempo);
          fotonFalar({
            expressao: 'empolgado', humor: 'Tempo congelado!', titulo: '',
            fala: msgTempo
          });
        });
      }

      if ($pPular) {
        $pPular.addEventListener('click', function () {
          if (estado.respondido || estado.fotons < 2) return;
          estado.fotons -= 2;
          estado.puladas += 1;
          if (global.LabAudio) global.LabAudio.tocarSFX('dica');
          estado.respondido = true;
          estado.resultados[m.id] = 'pulada';
          pararTimer();
          atualizarHUD();
          atualizarEstadoPowerups();
          if (global.ArenaCombate && typeof global.ArenaCombate.saltoQuantico === 'function') {
            global.ArenaCombate.saltoQuantico();
          }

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
          if (usarLayoutCompacto) {
            agendarModalFeedbackFoton({
              tipo: 'info',
              expressao: 'pensativo',
              kicker: '⏭ SALTO QUÂNTICO ATIVADO',
              titulo: 'Missão pulada com segurança!',
              fala: 'Você pulou esta missão sem perder núcleo e manteve seu combo intacto.',
              corpoHTML: m.explicacao ? '<div class="mg-feedback__diag">' + m.explicacao + '</div>' : '',
              podeAvancar: true,
              delayMs: 1100
            });
          }
        });
      }
    }

    /* ---------------- TELA 1: MAPA QUÂNTICO (OVERWORLD) ---------------- */
    function mostrarMapa(opts) {
      opts = opts || {};
      pararTimer();
      limparAnimacoesAtivas();
      ativarModoCockpit(false);
      restaurarFotonTopo();
      estado.tela = 'mapa';
      if (global.LabAudio) {
        global.LabAudio.tocarCena('jogo_menu');
        if (opts.mundoConcluidoIdx !== undefined && opts.mundoConcluidoIdx >= 0) {
          global.LabAudio.tocarSFX('vitoria');
        }
      }
      atualizarHUD();

      var infoMundos = calcularEstadoMundos();
      var recemDesb = typeof opts.recemDesbloqueadoIdx === 'number' ? opts.recemDesbloqueadoIdx : -1;

      if (opts.modoLivreConcluido && opts.mundoConcluidoIdx !== undefined && opts.mundoConcluidoIdx >= 0) {
        var mLivre = cfg.mundos[opts.mundoConcluidoIdx];
        var estG = opts.estrelasGanhasFase || 5;
        var estDesemp = opts.estrelasDesempenhoFase;
        var saldoA = typeof opts.saldoAtual === 'number' ? opts.saldoAtual : obterEstrelas();
        var detalheDesemp = estDesemp ? ' (' + estDesemp + '★ de desempenho → <strong>+' + estG + ' estrelas</strong> no banco)' : ' <strong>+' + estG + ' ' + (estG === 1 ? 'estrela' : 'estrelas') + '</strong>';
        fotonMontar({
          expressao: 'comemorando',
          humor: '+' + estG + ' ★ na fase!',
          titulo: 'Fase concluída no Modo Livre!',
          fala: 'Mandou bem em <strong>' + mLivre.titulo + '</strong>! Você garantiu' + detalheDesemp + ' (saldo atual: <strong>' + saldoA + ' ★</strong>). Como você já conquistou o certificado deste jogo, pode escolher qualquer fase abaixo para continuar praticando e somando estrelas!'
        });
      } else if (opts.mundoConcluidoIdx !== undefined && opts.mundoConcluidoIdx >= 0) {
        var mConc = cfg.mundos[opts.mundoConcluidoIdx];
        var mProx = cfg.mundos[opts.mundoConcluidoIdx + 1];
        var falaBase = mConc.falaConclusao || (mProx
          ? 'Excelente trabalho! O portal do <strong>Mundo ' + (opts.mundoConcluidoIdx + 2) + ' · ' + mProx.titulo + '</strong> acabou de ser desbloqueado no Mapa Quântico. Clique nele para continuar sua expedição!'
          : 'Você completou todos os Mundos do ' + cfg.titulo + '!');
        var avisoVida = opts.ganhouVidaMundo ? ' Por concluir este mundo, ocorreu uma fusão e você recuperou <strong>+1 núcleo estável</strong>!' : '';
        fotonMontar({
          expressao: 'comemorando',
          humor: opts.ganhouVidaMundo ? 'Fusão! +1 Núcleo!' : 'Mundo ' + (opts.mundoConcluidoIdx + 1) + ' concluído!',
          titulo: 'Parabéns! Você dominou ' + mConc.titulo + '!',
          fala: falaBase + avisoVida
        });
      } else {
        var todosFeitos = estado.jogoJaConcluido || infoMundos.lista.every(function (s) { return s.concluido; });
        fotonMontar({
          expressao: todosFeitos ? 'comemorando' : 'empolgado',
          humor: todosFeitos ? 'Modo Livre liberado!' : 'Mapa Quântico!',
          titulo: todosFeitos
            ? 'Todas as fases de ' + cfg.titulo + ' estão liberadas!'
            : 'Bem-vindo ao Mapa Quântico do ' + cfg.titulo + '!',
          fala: todosFeitos
            ? 'Você já concluiu este jogo! Todas as fases estão abertas no <strong>Modo Livre</strong>: escolha qualquer portal abaixo para praticar e ganhar mais estrelas (sem gerar um novo certificado).'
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
          mundoAtivoIdx: opts.modoLivreConcluido && opts.mundoConcluidoIdx >= 0 ? opts.mundoConcluidoIdx : (recemDesb >= 0 ? recemDesb : infoMundos.ativoIdx),
          recemDesbloqueadoIdx: recemDesb,
          modoLivre: estado.jogoJaConcluido,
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
      estado.rejogarFase = false;
      estado.vidas = cfg.vidasIniciais;
      estado.pontos = 0;
      estado.combo = 0;
      estado.maxCombo = 0;
      estado.cargaFoton = 0;
      estado.fotons = cfg.fotonsIniciais;
      estado.acertos = 0;
      estado.erros = 0;
      estado.puladas = 0;
      estado.errosPorMundo = {};
      estado.estrelasSessaoPorMundo = {};
      estado.estrelasDepositadas = false;
      estado.ultimoResumoEstrelas = null;
      estado.resultados = {};
      estado.mundosConcluidos = {};
      estado.novasConquistas = [];
      sairTelaCheia();
      mostrarMapa();
    }

    function iniciarMundoAgora(mIdx) {
      var mundo = cfg.mundos[mIdx];
      if (!mundo || !mundo.missoes || !mundo.missoes.length) return;

      if (estado.jogoJaConcluido) {
        // Modo Livre pós-conclusão: joga a fase avulsa com núcleos cheios e sem gerar novo certificado
        estado.rejogarFase = true;
        estado.vidas = cfg.vidasIniciais;
        estado.combo = 0;
        estado.cargaFoton = 0;
        estado.fotons = Math.max(estado.fotons, cfg.fotonsIniciais);
        mundo.missoes.forEach(function (ms) { delete estado.resultados[ms.id]; });
        estado.errosPorMundo[mIdx] = 0;
      } else {
        estado.rejogarFase = false;
        if (estado.vidas === 0) {
          estado.vidas = cfg.vidasIniciais;
        }
        // Se o mundo já foi concluído na mesma sessão e o aluno clicou para rejogar, limpa os resultados só deste mundo
        if (mundoConcluido(mIdx)) {
          mundo.missoes.forEach(function (ms) { delete estado.resultados[ms.id]; });
          estado.errosPorMundo[mIdx] = 0;
        }
      }

      var primeiraPendente = mundo.missoes.findIndex(function (ms) { return !estado.resultados[ms.id]; });
      estado.mundoAtualIdx = mIdx;
      estado.subIdx = primeiraPendente >= 0 ? primeiraPendente : 0;
      estado.tela = 'jogando';
      if (global.LabAudio) {
        var ehBossFase = mIdx >= (cfg.mundos.length - 1);
        if (ehBossFase && typeof global.LabAudio.tocarBoss === 'function') {
          global.LabAudio.tocarBoss(cfg.temaMapa || cfg.id);
        } else {
          global.LabAudio.tocarCena('jogo_fase');
        }
      }
      carregarMissaoAtual();
    }

    function entrarNoMundo(mIdx) {
      if (!mundoDesbloqueado(mIdx)) return;
      var mundo = cfg.mundos[mIdx];
      if (!mundo || !mundo.missoes || !mundo.missoes.length) return;

      var suportaFs = Boolean(document.documentElement && typeof document.documentElement.requestFullscreen === 'function');
      if (suportaFs && !document.fullscreenElement) {
        mostrarAvisoTelaCheia(mundo, mIdx, function () {
          iniciarMundoAgora(mIdx);
        });
        return;
      }
      iniciarMundoAgora(mIdx);
    }

    /* ---------------- TELA 2: MISSÃO DENTRO DO MUNDO ---------------- */
    function renderizarCabecalhoMundo(mundo, subIdx, tagTexto, classeEyebrow, temSimulador) {
      var dots = mundo.missoes.map(function (ms, i) {
        var r = estado.resultados[ms.id];
        var cls = i === subIdx ? 'ativo' : (r === 'err' ? 'err' : (r ? 'feito' : ''));
        return '<span class="mg-mdot ' + cls + '" title="Missão ' + (i + 1) + '"></span>';
      }).join('');
      if (usarLayoutCompacto) {
        return (
          '<div class="mg-missao-bar">' +
          '  <div class="mg-missao-esq">' +
          '    <button type="button" class="mg-btn-voltar" id="mg-btn-mapa">← Mapa Quântico</button>' +
          (tagTexto ? '    <span class="mg-eyebrow ' + (classeEyebrow || '') + '" style="margin:0">' + tagTexto + '</span>' : '') +
          '  </div>' +
          '  <div class="mg-missao-dir">' +
          (temSimulador
            ? '    <button type="button" class="mg-btn-estilo-sim" id="mg-btn-estilo-sim" title="Alternar entre simulador Clássico e 16-Bit Pixel-Art">🔬 Visual: Clássico</button>'
            : '') +
          '    <div class="mg-mundo-dots" aria-label="Progresso do mundo">' +
          '      <span class="mg-hud__lbl" style="margin-right:4px">Mundo ' + (estado.mundoAtualIdx + 1) + ' · ' + (subIdx + 1) + '/' + mundo.missoes.length + '</span>' +
                 dots +
          '    </div>' +
          '    <button type="button" class="mg-btn-fs-mini mg-btn-fs-only" id="mg-btn-tema-mini" title="Alternar Tema Claro/Escuro" aria-label="Alternar Tema">☀</button>' +
          '    <button type="button" class="mg-btn-fs-mini mg-btn-fs-only" id="mg-btn-audio-mini" title="Silenciar / Ativar Áudio" aria-label="Alternar Áudio">🔊</button>' +
          '    <button type="button" class="mg-btn-fs-mini" id="mg-btn-fs-mini" title="Alternar Tela Cheia (atalho: F)" aria-label="Alternar Tela Cheia">⛶</button>' +
          '  </div>' +
          '</div>'
        );
      }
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
      if (estado.rejogarFase) return 'Concluir Fase → Mapa Quântico';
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
      ativarModoCockpit(true);
      estado.respondido = false;
      estado.usou5050 = false;
      estado.usouSonda = false;
      estado.onSondaCallback = null;
      atualizarHUD();

      if (m.tipo === 'pratica' || m.tipo === 'bancada') renderizarPratica(m, mundo);
      else renderizarQuizOuPrevisao(m, mundo);

      if (!ehMissaoSemTempo(m)) {
        iniciarTimer();
      } else {
        estado.timerSeg = 0;
        estado.timerCongelado = false;
      }
      atualizarEstadoPowerups();
    }

    function renderizarQuizOuPrevisao(m, mundo) {
      var letras = ['A', 'B', 'C', 'D', 'E'];
      var classeEyebrow = mundo.cor === 'mag' ? 'mag' : (mundo.cor === 'ouro' ? 'ouro' : '');
      var ehBoss = estado.mundoAtualIdx >= (cfg.mundos.length - 1);
      var splitClass = m.tipo === 'previsao' ? 'mg-arena-split mg-arena-split--pratica' : 'mg-arena-split';
      var ajudasNaEsquerda = usarLayoutCompacto && (m.tipo === 'previsao' || typeof m.montarPreview === 'function');

      fotonFalar({
        expressao: 'pensativo',
        humor: ehBoss ? 'Combate ao Chefe!' : mundo.titulo,
        titulo: '',
        fala: m.falaIntro || (ehBoss
          ? 'O Chefe da Fase 3 está na mira! Acerte a física para disparar contra a barra de vida — 3 acertos seguidos ativam o Super Combo 3×!'
          : 'Intercepte o instrumento inimigo respondendo corretamente! 3 acertos seguidos carregam seu Super Combo e geram +1 Fóton.')
      });

      var temSimPreview = m.tipo === 'previsao' || typeof m.montarPreview === 'function';
      $palco.innerHTML = [
        '<div class="mg-painel">',
           renderizarCabecalhoMundo(mundo, estado.subIdx, m.tag || mundo.titulo, classeEyebrow, temSimPreview),
        (usarLayoutCompacto ? '' : '  <span class="mg-eyebrow ' + classeEyebrow + '">' + (m.tag || mundo.titulo) + '</span>'),
        '  <h2>' + m.titulo + '</h2>',
        '  <div class="' + splitClass + '">',
        '    <div class="mg-arena-col-esq">',
        '      <div id="mg-arena-host"></div>',
        '      <div class="mg-foton-radio-wrap" id="mg-foton-radio-host"></div>',
        (ajudasNaEsquerda ? renderizarHTMLPowerups(m) : ''),
        '    </div>',
        '    <div class="mg-arena-col-dir">',
        (m.tipo === 'previsao' ? '      <div class="mg-preview-slot" id="mg-preview-slot"></div>' : ''),
        '      <div class="mg-opcoes" id="mg-opcoes">',
        m.opcoes.map(function (op, i) {
          return (
            '<button type="button" class="mg-opcao" data-idx="' + i + '">' +
            '  <span class="mg-opcao-letra">' + letras[i] + '</span>' +
            '  <span>' + op + '</span>' +
            '</button>'
          );
        }).join(''),
        '      </div>',
        (ajudasNaEsquerda ? '' : renderizarHTMLPowerups(m)),
        '      <div class="mg-feedback" id="mg-feedback"></div>',
        '      <div class="mg-acoes">',
        '        <button type="button" class="mg-btn mg-btn-sec" id="mg-btn-voltar-rodape">← Mapa Quântico</button>',
        '        <button type="button" class="mg-btn mg-btn-pri" id="mg-btn-prox" disabled>' + textoBotaoProximo() + '</button>',
        '      </div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');

      montarArenaParaMissao(m, mundo);

      var $previewSlot = $palco.querySelector('#mg-preview-slot');
      var previewCtrl = null;
      if (m.tipo === 'previsao' && $previewSlot && typeof m.montarPreview === 'function') {
        previewCtrl = m.montarPreview($previewSlot);
        if (previewCtrl && typeof previewCtrl.destruir === 'function') {
          estado.cleanupAtivo = previewCtrl.destruir;
        }
        garantirSimuladorPixel(function () {
          if (global.SimuladorPixel) global.SimuladorPixel.ativarEm($previewSlot, cfg.id);
          atualizarControlesMini();
        });
      }

      conectarEventosPowerups(m);
      $palco.querySelector('#mg-btn-mapa').addEventListener('click', function () { sairTelaCheia(); mostrarMapa(); });
      $palco.querySelector('#mg-btn-voltar-rodape').addEventListener('click', function () { sairTelaCheia(); mostrarMapa(); });
      $palco.querySelector('#mg-btn-prox').addEventListener('click', avancarNaTrilha);
      conectarControlesMini();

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
              '</div>';
            $fb.className = 'mg-feedback visivel ok';
            $fb.innerHTML = '<strong>✓ Correto!</strong><div>' + (m.explicacao || '') + '</div>' + badges;
            fotonFalar({
              expressao: estado.combo >= 3 ? 'eureka' : 'empolgado',
              humor: res.ganhouFoton ? '+1 Fóton ⚡!' : (estado.combo >= 2 ? 'Combo ' + estado.combo + 'x!' : 'Excelente!'),
              titulo: '',
              fala: m.falaAcerto || 'Excelente raciocínio físico!'
            });
            if (usarLayoutCompacto) {
              var ehSuperQuiz = estado.combo > 0 && estado.combo % 3 === 0;
              agendarModalFeedbackFoton({
                tipo: 'ok',
                expressao: estado.combo >= 3 ? 'eureka' : 'empolgado',
                kicker: res.ganhouFoton ? 'ACERTO · +1 FÓTON ⚡' : (ehSuperQuiz ? '🔥 SUPER COMBO 3×!' : (estado.combo >= 2 ? 'COMBO ' + estado.combo + '×!' : 'DISPARO CERTEIRO')),
                titulo: '✓ Correto!',
                fala: m.falaAcerto || 'Excelente raciocínio físico!',
                corpoHTML: (m.explicacao ? '<div>' + m.explicacao + '</div>' : '') + badges,
                podeAvancar: true,
                delayMs: ehSuperQuiz ? 1450 : 1150
              });
            }
          } else {
            registrarErro();
            estado.resultados[m.id] = 'err';
            var diagEspecifico = (m.motivosErro && m.motivosErro[escolhida]) ? m.motivosErro[escolhida] : '';
            $fb.className = 'mg-feedback visivel err';
            $fb.innerHTML =
              '<strong>✕ Fissão! (−1 núcleo · combo zerado)</strong>' +
              (diagEspecifico ? '<div>' + diagEspecifico + '</div>' : '') +
              (m.explicacao ? '<div class="mg-feedback__diag">' + m.explicacao + '</div>' : '');
            fotonFalar({
              expressao: 'preocupado',
              humor: estado.vidas > 0 ? 'Fissão! Erro vira aprendizado!' : 'Contenção rompida!',
              titulo: '',
              fala: m.falaErro || 'Veja a explicação logo abaixo, pois esse detalhe faz toda diferença no experimento!'
            });
            if (estado.vidas === 0) {
              $prox.textContent = estado.rejogarFase ? 'Voltar ao Mapa Quântico →' : 'Ver resumo →';
            } else if (usarLayoutCompacto) {
              agendarModalFeedbackFoton({
                tipo: 'err',
                expressao: 'preocupado',
                kicker: ehModoDev() ? 'MODO DEV · REVISÃO RÁPIDA' : 'FISSÃO · −1 NÚCLEO · COMBO ZERADO',
                titulo: '✕ Não foi dessa vez!',
                fala: m.falaErro || 'Veja a explicação abaixo, pois esse detalhe faz toda diferença no experimento!',
                corpoHTML: (diagEspecifico ? '<div>' + diagEspecifico + '</div>' : '') +
                  (m.explicacao ? '<div class="mg-feedback__diag">' + m.explicacao + '</div>' : ''),
                podeAvancar: true,
                delayMs: 1450
              });
            }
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
        humor: 'Calibração na Bancada!',
        titulo: '',
        fala: m.falaIntro || 'Calibre o aparato experimental com calma (sem limite de tempo) e confirme sua medida para disparar contra o inimigo!'
      });

      $palco.innerHTML = [
        '<div class="mg-painel">',
           renderizarCabecalhoMundo(mundo, estado.subIdx, m.tag || mundo.titulo, classeEyebrow, true),
        (usarLayoutCompacto ? '' : '  <span class="mg-eyebrow ' + classeEyebrow + '">' + (m.tag || mundo.titulo) + '</span>'),
        '  <h2>' + m.titulo + '</h2>',
        '  <div class="mg-arena-split mg-arena-split--pratica">',
        '    <div class="mg-arena-col-esq">',
        '      <div id="mg-arena-host"></div>',
        '      <div class="mg-foton-radio-wrap" id="mg-foton-radio-host"></div>',
        (usarLayoutCompacto ? renderizarHTMLPowerups(m) : ''),
        '    </div>',
        '    <div class="mg-arena-col-dir">',
        '      <div class="mg-pratica-slot" id="mg-pratica-slot"></div>',
        (usarLayoutCompacto ? '' : renderizarHTMLPowerups(m)),
        '      <div class="mg-feedback" id="mg-feedback"></div>',
        '      <div class="mg-acoes">',
        '        <button type="button" class="mg-btn mg-btn-sec" id="mg-btn-voltar-rodape">← Mapa Quântico</button>',
        '        <button type="button" class="mg-btn mg-btn-pri" id="mg-btn-prox" disabled>' + textoBotaoProximo() + '</button>',
        '      </div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');

      montarArenaParaMissao(m, mundo);

      conectarEventosPowerups(m);
      $palco.querySelector('#mg-btn-mapa').addEventListener('click', function () { sairTelaCheia(); mostrarMapa(); });
      $palco.querySelector('#mg-btn-voltar-rodape').addEventListener('click', function () { sairTelaCheia(); mostrarMapa(); });
      $palco.querySelector('#mg-btn-prox').addEventListener('click', avancarNaTrilha);
      conectarControlesMini();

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
            var res = registrarAcerto(m.xpBase || 150, m.id, false);
            var badges = '<div class="mg-feedback__bonus">' +
              '<span class="mg-tag-bonus">+' + res.total + ' XP</span>' +
              '<span class="mg-tag-bonus">Multiplicador ' + formatarMult(res.mult) + '</span>' +
              (res.bonusAgilidade ? '<span class="mg-tag-bonus">⏱ Agilidade +' + res.bonusAgilidade + ' XP</span>' : '') +
              (res.ganhouFoton ? '<span class="mg-tag-bonus">⚡ +1 Fóton de Energia!</span>' : '') +
              '</div>';
            $fb.className = 'mg-feedback visivel ok';
            $fb.innerHTML = '<strong>✓ ' + (info.titulo || 'Alvo atingido!') + '</strong><div>' + (info.detalhes || '') + '</div>' + badges;
            fotonFalar({
              expressao: 'eureka',
              humor: res.ganhouFoton ? '+1 Fóton ⚡!' : 'Certeiro!',
              titulo: '',
              fala: info.falaProf || m.falaAcerto || 'Calibração impecável!'
            });
            $prox.disabled = false;
            atualizarEstadoPowerups();
            if (usarLayoutCompacto) {
              var ehSuperPrat = estado.combo > 0 && estado.combo % 3 === 0;
              agendarModalFeedbackFoton({
                tipo: 'ok',
                expressao: 'eureka',
                kicker: res.ganhouFoton ? 'CALIBRAÇÃO PERFEITA · +1 FÓTON ⚡' : (ehSuperPrat ? '🔥 SUPER COMBO 3×!' : 'CALIBRAÇÃO CONCLUÍDA'),
                titulo: '✓ ' + (info.titulo || 'Alvo atingido!'),
                fala: info.falaProf || m.falaAcerto || 'Calibração impecável!',
                corpoHTML: (info.detalhes ? '<div>' + info.detalhes + '</div>' : '') + badges,
                podeAvancar: true,
                delayMs: ehSuperPrat ? 1450 : 1200
              });
            }
          } else {
            registrarErro();
            $fb.className = 'mg-feedback visivel err';
            $fb.innerHTML = '<strong>✕ ' + (info.titulo || (ehModoDev() ? 'Ajuste fora da tolerância (Modo DEV — sem perda de núcleo)' : 'Fissão! Ajuste fora da tolerância (−1 núcleo)')) + '</strong><div>' + (info.detalhes || '') + '</div>';
            fotonFalar({
              expressao: 'preocupado',
              humor: estado.vidas > 0 ? 'Ajuste fino!' : 'Contenção rompida!',
              titulo: '',
              fala: info.falaProf || 'Veja a direção do desvio na tela luminosa e calibre novamente.'
            });
            if (estado.vidas === 0) {
              estado.respondido = true;
              pararTimer();
              estado.resultados[m.id] = 'err';
              $prox.textContent = estado.rejogarFase ? 'Voltar ao Mapa Quântico →' : 'Ver resumo →';
              $prox.disabled = false;
              atualizarEstadoPowerups();
            } else if (usarLayoutCompacto) {
              agendarModalFeedbackFoton({
                tipo: 'err',
                expressao: 'preocupado',
                kicker: ehModoDev() ? 'MODO DEV · AJUSTE FINO' : 'FISSÃO · −1 NÚCLEO',
                titulo: '✕ ' + (info.titulo || 'Ajuste fora da tolerância'),
                fala: info.falaProf || 'Veja a direção do desvio na tela luminosa e calibre novamente.',
                corpoHTML: info.detalhes ? '<div>' + info.detalhes + '</div>' : '',
                podeAvancar: false,
                textoBotaoPrincipal: '🔧 Ajustar novamente',
                delayMs: 1450
              });
            }
          }
          typesetMath($fb);
        }
      };

      var montarFn = m.montarPratica || m.montarBancada;
      if (typeof montarFn === 'function') {
        montarFn($slot, apiPratica);
        garantirSimuladorPixel(function () {
          if (global.SimuladorPixel) global.SimuladorPixel.ativarEm($slot, cfg.id);
          atualizarControlesMini();
        });
      }
      typesetMath($palco);
    }

    function avancarNaTrilha() {
      if (estado.vidas === 0) {
        if (estado.rejogarFase) {
          estado.rejogarFase = false;
          mostrarMapa();
        } else {
          mostrarFim();
        }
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

    function salvarEstrelaMundo(mIdx, estrelas) {
      var est = Math.max(1, Math.min(3, Math.round(Number(estrelas) || 1)));
      estado.estrelasSessaoPorMundo[mIdx] = Math.max(estado.estrelasSessaoPorMundo[mIdx] || 0, est);
      estado.estrelasSalvasPorMundo[mIdx] = Math.max(estado.estrelasSalvasPorMundo[mIdx] || 0, est);

      var g = lerProgressoGlobal();
      var prev = g.experimentos[cfg.id] || { recorde: 0, melhorCombo: 0, insigniaNivel: 'none', estrelasPorMundo: {} };
      prev.estrelasPorMundo = Object.assign({}, prev.estrelasPorMundo || {}, estado.estrelasSalvasPorMundo);
      g.experimentos[cfg.id] = prev;
      salvarProgressoGlobal(g);

      // Sincroniza também com a chave oficial do Overworld 6 Mundos (mapa-quantico.js)
      if (global.MapaQuantico && typeof global.MapaQuantico.resolverMundoPorTema === 'function' && typeof global.MapaQuantico.salvarEstrelaFase === 'function') {
        var mRef = global.MapaQuantico.resolverMundoPorTema(cfg.temaMapa || cfg.id);
        var fRef = mRef && mRef.fases && mRef.fases[mIdx];
        if (fRef && fRef.id) { global.MapaQuantico.salvarEstrelaFase(fRef.id, est); }
      }
    }

    function finalizarMundoAtual() {
      var idxConcluido = estado.mundoAtualIdx;
      estado.mundosConcluidos[idxConcluido] = true;

      // Estrelas de desempenho nesta fase: 0 erros = 3★, 1 erro = 2★, 2+ erros = 1★
      var errosNesteMundo = estado.errosPorMundo[idxConcluido] || 0;
      var estrelasFase = errosNesteMundo === 0 ? 3 : (errosNesteMundo === 1 ? 2 : 1);
      salvarEstrelaMundo(idxConcluido, estrelasFase);

      // Modo Livre (jogo já concluído): credita estrelas (Escala Rica: 5★ no banco por estrela da fase) e volta ao Mapa Quântico, sem gerar novo certificado
      if (estado.rejogarFase) {
        var multFase = (global.LabEstrelas && global.LabEstrelas.ESCALA_RICA && global.LabEstrelas.ESCALA_RICA.MULTIPLICADOR_MINIGAME) || 5;
        var estrelasBancoFase = estrelasFase * multFase;
        var novoSaldo = adicionarEstrelas(estrelasBancoFase);
        var gRej = lerProgressoGlobal();
        var prevRej = gRej.experimentos[cfg.id];
        if (prevRej) {
          prevRej.estrelasPorMundo = Object.assign({}, prevRej.estrelasPorMundo || {}, estado.estrelasSalvasPorMundo);
          if (estado.pontos > (prevRej.recorde || 0)) {
            prevRej.recorde = estado.pontos;
            estado.recorde = estado.pontos;
          }
          salvarProgressoGlobal(gRej);
          if (global.LabPerfil && typeof global.LabPerfil.salvarSnapshotAtual === 'function') {
            global.LabPerfil.salvarSnapshotAtual();
          }
        }
        var infoLivre = (global.ArenaCombate && typeof global.ArenaCombate.resolverPorJogo === 'function')
          ? global.ArenaCombate.resolverPorJogo(cfg.temaMapa || cfg.id)
          : null;
        estado.rejogarFase = false;
        atualizarHUD();
        mostrarMapa({
          mundoConcluidoIdx: idxConcluido,
          modoLivreConcluido: true,
          estrelasGanhasFase: estrelasBancoFase,
          estrelasDesempenhoFase: estrelasFase,
          saldoAtual: novoSaldo
        });
        var proxLivreIdx = idxConcluido + 1;
        var temProxLivre = proxLivreIdx < cfg.mundos.length;
        if (!temProxLivre) sairTelaCheia();
        if (infoLivre && global.ArenaCombate) {
          mostrarModalVitoria({
            modo: 'fase',
            modoLivre: true,
            infoArena: infoLivre,
            faseConcluidaIdx: idxConcluido,
            proximoIdx: temProxLivre ? proxLivreIdx : undefined,
            estrelasFase: estrelasFase,
            estrelasTotal: estrelasBancoFase,
            onProximaFase: temProxLivre ? function () { iniciarMundoAgora(proxLivreIdx); } : null,
            onMapa: function () { sairTelaCheia(); }
          });
        }
        return;
      }

      var ganhouVidaMundo = false;
      if (estado.vidas > 0 && estado.vidas < estado.maxVidas) {
        estado.vidas = Math.min(estado.maxVidas, estado.vidas + 1);
        ganhouVidaMundo = true;
        dispararEfeitoFusao();
      }

      var proximoIdx = idxConcluido + 1;
      if (proximoIdx < cfg.mundos.length) {
        var infoFase = (global.ArenaCombate && typeof global.ArenaCombate.resolverPorJogo === 'function')
          ? global.ArenaCombate.resolverPorJogo(cfg.temaMapa || cfg.id)
          : null;
        mostrarMapa({
          mundoConcluidoIdx: idxConcluido,
          recemDesbloqueadoIdx: proximoIdx,
          ganhouVidaMundo: ganhouVidaMundo
        });
        if (infoFase && global.ArenaCombate) {
          mostrarModalVitoria({
            modo: 'fase',
            infoArena: infoFase,
            faseConcluidaIdx: idxConcluido,
            proximoIdx: proximoIdx,
            estrelasFase: estrelasFase,
            ganhouVidaMundo: ganhouVidaMundo,
            onProximaFase: function () { iniciarMundoAgora(proximoIdx); },
            onMapa: function () { sairTelaCheia(); }
          });
        }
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
      sairTelaCheia();
      ativarModoCockpit(false);
      restaurarFotonTopo();
      estado.tela = 'fim';

      var venceu = estado.vidas > 0 && mundoConcluido(cfg.mundos.length - 1);
      if (venceu) estado.jogoJaConcluido = true;
      if (global.LabAudio) {
        global.LabAudio.tocarCena('jogo_menu');
        if (venceu) global.LabAudio.tocarSFX('vitoria');
      }
      var semErros = Boolean(venceu && estado.vidas === estado.maxVidas);
      if (semErros) {
        desbloquearConquista('ouro-perfeito');
      }

      // Conversão de Estrelas ao final do jogo (Escala Rica: cada estrela de fase vale 5★ no banco; depositadas 1 vez por partida)
      if (!estado.estrelasDepositadas) {
        var multMinigame = (global.LabEstrelas && global.LabEstrelas.ESCALA_RICA && global.LabEstrelas.ESCALA_RICA.MULTIPLICADOR_MINIGAME) || 5;
        var estFasesVisuais = 0;
        Object.keys(estado.estrelasSessaoPorMundo).forEach(function (k) {
          estFasesVisuais += Number(estado.estrelasSessaoPorMundo[k]) || 0;
        });
        var estFasesBanco = estFasesVisuais * multMinigame;
        var estVidas = Math.max(0, estado.vidas);               // 1 núcleo restante = 1 estrela
        var estFotons = Math.floor(Math.max(0, estado.fotons) / 3); // 3 fótons = 1 estrela
        var estTotalPartida = estFasesBanco + estVidas + estFotons;
        var novoSaldo = estTotalPartida > 0 ? adicionarEstrelas(estTotalPartida) : obterEstrelas();
        estado.estrelasDepositadas = true;
        estado.ultimoResumoEstrelas = {
          fases: estFasesBanco,
          fasesVisuais: estFasesVisuais,
          multiplicador: multMinigame,
          vidas: estVidas,
          fotons: estFotons,
          total: estTotalPartida,
          saldo: novoSaldo
        };
      }
      var resEst = estado.ultimoResumoEstrelas || { fases: 0, fasesVisuais: 0, multiplicador: 5, vidas: 0, fotons: 0, total: 0, saldo: obterEstrelas() };
      var estFasesPerf = resEst.fasesVisuais != null ? resEst.fasesVisuais : resEst.fases;
      var maxEstrelasFases = Math.max(1, cfg.mundos.length * 3);
      var estrelasDesempenho = 0;
      if (estFasesPerf >= maxEstrelasFases) estrelasDesempenho = 3;
      else if (estFasesPerf >= Math.ceil(maxEstrelasFases * 0.6)) estrelasDesempenho = 2;
      else if (resEst.total > 0) estrelasDesempenho = 1;

      var g = lerProgressoGlobal();
      var prev = g.experimentos[cfg.id] || { recorde: 0, melhorCombo: 0, insigniaNivel: 'none', estrelasPorMundo: {} };
      var deltaXP = Math.max(0, estado.pontos - (prev.recorde || 0));

      g.xpTotal = (g.xpTotal || 0) + deltaXP;
      var conquistasNomes = estado.novasConquistas.map(function (cid) {
        var c = CONQUISTAS_CATALOGO[cid];
        return c ? c.nome : '';
      }).filter(Boolean);
      g.experimentos[cfg.id] = {
        titulo: cfg.titulo,
        tituloNivel: venceu ? cfg.insignia.nome : 'Tentativa registrada',
        recorde: Math.max(estado.pontos, prev.recorde || 0),
        ultimoPontos: estado.pontos,
        acertos: estado.acertos,
        totalMissoes: todasMissoes.length,
        vidas: estado.vidas,
        maxVidas: estado.maxVidas,
        estrelasGanhas: resEst.total,
        estrelasFases: estFasesPerf,
        estrelasFasesMax: maxEstrelasFases,
        estrelasNivel: estrelasDesempenho,
        concluido: Boolean(venceu || prev.concluido),
        venceu: Boolean(venceu),
        semErros: Boolean(semErros || prev.semErros),
        conquistas: conquistasNomes,
        melhorCombo: Math.max(estado.maxCombo, prev.melhorCombo || 0),
        insigniaNivel: (venceu || prev.concluido || (prev.insigniaNivel && prev.insigniaNivel !== 'none')) ? 'concluido' : 'none',
        estrelasPorMundo: Object.assign({}, prev.estrelasPorMundo || {}, estado.estrelasSalvasPorMundo),
        ultimaTentativa: new Date().toISOString()
      };
      salvarProgressoGlobal(g);
      if (global.LabPerfil && typeof global.LabPerfil.salvarSnapshotAtual === 'function') {
        global.LabPerfil.salvarSnapshotAtual();
      }
      estado.recorde = g.experimentos[cfg.id].recorde;
      atualizarHUD();
      atualizarBadgeEstrelasTopo(false);

      if (global.LabInsignias && typeof global.LabInsignias.registrarJogo === 'function') {
        global.LabInsignias.registrarJogo(cfg.id, {
          venceu: venceu,
          semErros: semErros,
          melhorCombo: estado.maxCombo,
          estrelasGanhas: resEst.total,
          estrelasPorMundo: g.experimentos[cfg.id].estrelasPorMundo
        });
      }

      // Busca a insígnia oficial do Mural vinculada a este jogo (ex.: thomson_jogo -> "Mestre da Deflexão")
      // Ganha ao concluir o minigame, independentemente do número de acertos
      var insigniaJogoMural = null;
      if (global.LabInsignias && typeof global.LabInsignias.listarCatalogoCompleto === 'function') {
        var temas = Array.isArray(global.LabInsignias.TEMAS) ? global.LabInsignias.TEMAS : [];
        var temaMatch = temas.find(function (t) {
          return t.id === cfg.id || (Array.isArray(t.jogoIds) && t.jogoIds.indexOf(cfg.id) !== -1);
        });
        if (temaMatch) {
          var cat = global.LabInsignias.listarCatalogoCompleto();
          insigniaJogoMural = cat.find(function (i) { return i.id === temaMatch.id + '_jogo'; }) || null;
        }
      }

      var nomeInsigniaExibicao = venceu
        ? (insigniaJogoMural ? insigniaJogoMural.nome : cfg.insignia.nome)
        : 'Tentativa registrada';
      var descInsigniaExibicao = venceu
        ? (insigniaJogoMural && insigniaJogoMural.requisito ? insigniaJogoMural.requisito : cfg.insignia.descricao)
        : ('Conclua todas as fases para conquistar a insígnia ' + (insigniaJogoMural ? '"' + insigniaJogoMural.nome + '"' : 'deste jogo') + ' no Mural.');
      var iconeInsigniaHTML = (venceu && insigniaJogoMural && global.LabInsignias && typeof global.LabInsignias.gerarBrasaoSVG === 'function')
        ? global.LabInsignias.gerarBrasaoSVG(insigniaJogoMural.raridade, insigniaJogoMural.icone, insigniaJogoMural.subtipo, 64)
        : (venceu ? cfg.insignia.icone : '🔬');

      // Atualiza o nome oficial da insígnia no registro salvo para reemissão no Mural
      g.experimentos[cfg.id].tituloNivel = nomeInsigniaExibicao;
      salvarProgressoGlobal(g);
      if (global.LabPerfil && typeof global.LabPerfil.salvarSnapshotAtual === 'function') {
        global.LabPerfil.salvarSnapshotAtual();
      }

      fotonMontar({
        expressao: venceu ? 'comemorando' : 'pensativo',
        humor: venceu ? 'Expedição concluída!' : 'Bora tentar de novo?',
        titulo: venceu ? 'Parabéns! Insígnia ' + nomeInsigniaExibicao + '!' : 'Os núcleos sofreram fissão desta vez',
        fala: venceu
          ? 'Você concluiu o minigame com ' + estado.pontos + ' XP, conquistou a insígnia ' + nomeInsigniaExibicao + ' para o seu Mural e garantiu +' + resEst.total + ' estrelas (saldo total: ' + resEst.saldo + ' ★)! Agora você já pode baixar seu Certificado em PNG.'
          : 'Cada erro revelou um detalhe importante da física do experimento. ' + (resEst.total > 0 ? 'Mesmo assim você garantiu +' + resEst.total + ' estrelas nesta tentativa. ' : '') + 'Volte ao Mapa Quântico e tente novamente!'
      });

      var conquistasHTML = estado.novasConquistas.map(function (cid) {
        var c = CONQUISTAS_CATALOGO[cid];
        return c ? '<span class="mg-conq-pill">' + c.icone + ' ' + c.nome + '</span>' : '';
      }).join('');

      var infoFim = (global.ArenaCombate && typeof global.ArenaCombate.resolverPorJogo === 'function')
        ? global.ArenaCombate.resolverPorJogo(cfg.temaMapa || cfg.id)
        : null;
      if (venceu && global.ArenaCombate) global.ArenaCombate.injetarEstilos();
      var topoTriunfal = (venceu && infoFim)
        ? '<div class="ac-victory-head">' +
          '  <div class="ac-victory-emblem"><canvas id="ac-victory-boss-emblem" width="48" height="48"></canvas></div>' +
          '  <div style="text-align:left">' +
          '    <div style="font-family:\'JetBrains Mono\',monospace;font-size:0.68rem;font-weight:700;letter-spacing:0.1em;color:#fbbf24;text-transform:uppercase">✦ SETOR ESTABILIZADO · ' + infoFim.boss.nome.toUpperCase() + ' DOMINADO ✦</div>' +
          '    <h1 style="margin:2px 0 2px;color:#fffbeb">' + infoFim.lore.titulo + '</h1>' +
          '    <div style="font-size:0.84rem;color:#cbd5e1">' + infoFim.lore.sub + '</div>' +
          '  </div>' +
          '</div>'
        : '<span class="mg-eyebrow ouro">Resumo da Expedição</span><h1>' + (venceu ? 'Expedição Concluída!' : 'Fim da Tentativa') + '</h1>';

      $palco.innerHTML = [
        '<div class="' + (venceu && infoFim ? 'ac-victory-shell' : 'mg-painel') + '">',
        (venceu && infoFim ? '  <canvas class="ac-fx-canvas" id="ac-victory-fx-canvas"></canvas>' : ''),
           topoTriunfal,
        '  <div class="mg-insignia-box">',
        '    <div class="mg-insignia-ico" aria-hidden="true" style="width:68px;height:68px;display:grid;place-items:center;flex-shrink:0">' + iconeInsigniaHTML + '</div>',
        '    <div style="flex:1;min-width:0">',
        '      <strong style="display:block;font-size:1.08rem;color:var(--txt)">' + nomeInsigniaExibicao + '</strong>',
        '      <span style="font-size:0.84rem;color:var(--txt-2)">' + descInsigniaExibicao + '</span>',
        '    </div>',
        '    <div style="text-align:right;flex-shrink:0;padding:6px 12px;border-radius:10px;border:1px solid var(--ouro-borda,rgba(229,169,60,.45));background:var(--ouro-soft,rgba(229,169,60,.12))">',
        '      <b style="display:block;font-family:\'JetBrains Mono\',monospace;font-size:1.08rem;color:var(--ouro,#e5a93c)">+' + resEst.total + ' ★</b>',
        '      <span style="font-size:0.7rem;color:var(--txt-2);text-transform:uppercase;letter-spacing:0.05em">Estrelas</span>',
        '    </div>',
        '  </div>',
        '  <div class="mg-resumo-grid">',
        '    <div class="mg-resumo-item"><b>' + estado.pontos + '</b><span>XP Total</span></div>',
        '    <div class="mg-resumo-item"><b>' + estado.acertos + ' / ' + todasMissoes.length + '</b><span>Acertos</span></div>',
        '    <div class="mg-resumo-item"><b>' + estado.maxCombo + 'x</b><span>Combo Máx.</span></div>',
        '    <div class="mg-resumo-item"><b>' + estado.vidas + ' / ' + estado.maxVidas + '</b><span>Núcleos</span></div>',
        '  </div>',
        '  <div class="mg-estrelas-card">',
        '    <div class="mg-estrelas-card__head">',
        '      <span class="mg-estrelas-card__titulo">' + iconeEstrelaTopo(18) + ' Recompensa em Estrelas</span>',
        '      <span class="mg-estrelas-card__saldo">Saldo acumulado: ' + resEst.saldo + ' ★</span>',
        '    </div>',
        '    <div class="mg-estrelas-grid">',
        '      <div class="mg-est-item"><b>+' + resEst.fases + ' ★</b><span>Fases (' + estFasesPerf + '★ × ' + (resEst.multiplicador || 5) + ')</span></div>',
        '      <div class="mg-est-item"><b>+' + resEst.vidas + ' ★</b><span>Núcleos (' + estado.vidas + ' × 1★)</span></div>',
        '      <div class="mg-est-item"><b>+' + resEst.fotons + ' ★</b><span>Fótons (' + estado.fotons + ' ÷ 3)</span></div>',
        '      <div class="mg-est-item total"><b>+' + resEst.total + ' ★</b><span>Total ganho agora</span></div>',
        '    </div>',
        '  </div>',
        (conquistasHTML ? '<div class="mg-conquistas-row">' + conquistasHTML + '</div>' : ''),
        '  <div class="mg-acoes">',
        '    <div style="display:flex;gap:8px;flex-wrap:wrap">',
        '      <button type="button" class="mg-btn mg-btn-sec" id="mg-btn-mapa-fim">🧭 Voltar ao Mapa Quântico</button>',
        '      <button type="button" class="mg-btn mg-btn-pri" id="mg-btn-relatorio" style="background:linear-gradient(135deg,#e5a93c,#d49222);color:#141008;border-color:rgba(246,224,168,.5)">🏅 Baixar Certificado (PNG)</button>',
        '    </div>',
        '    <button type="button" class="mg-btn mg-btn-sec" id="mg-btn-rejogar">↻ Jogar tudo novamente</button>',
        '  </div>',
        '</div>'
      ].join('\n');

      if (venceu && infoFim && global.ArenaCombate) {
        var $vicFx = $palco.querySelector('#ac-victory-fx-canvas');
        var $vicEmb = $palco.querySelector('#ac-victory-boss-emblem');
        if ($vicFx) global.ArenaCombate.iniciarFxVitoria($vicFx, infoFim.tema.cor, false);
        if ($vicEmb) global.ArenaCombate.desenharEmblema($vicEmb, { isBoss: true, bossId: infoFim.boss.id, enraged: false });
      }

      var abrirCert = function () {
        abrirCertificadoJogo(nomeInsigniaExibicao, estrelasDesempenho, venceu, venceu && insigniaJogoMural ? insigniaJogoMural.id : null);
      };

      $palco.querySelector('#mg-btn-mapa-fim').addEventListener('click', function () { mostrarMapa(); });
      $palco.querySelector('#mg-btn-rejogar').addEventListener('click', reiniciarTudo);
      $palco.querySelector('#mg-btn-relatorio').addEventListener('click', abrirCert);

      if (venceu && infoFim && global.ArenaCombate) {
        mostrarModalVitoria({
          modo: 'mundo',
          infoArena: infoFim,
          estrelasTotal: resEst.total,
          nomeInsignia: nomeInsigniaExibicao,
          onCertificado: abrirCert,
          onVerResumo: function () {
            var $fxInline = $palco.querySelector('#ac-victory-fx-canvas');
            if ($fxInline && global.ArenaCombate && typeof global.ArenaCombate.iniciarFxVitoria === 'function') {
              global.ArenaCombate.iniciarFxVitoria($fxInline, infoFim.tema.cor, false);
            }
          },
          onMapa: function () { mostrarMapa(); }
        });
      }
    }

    function garantirScriptsCertificado(callback) {
      if (global.LabCertificado && global.LAB_CERT_ASSETS) {
        callback();
        return;
      }
      // Descobre automaticamente o prefixo do caminho de motor-minigame.js para futuros minigames
      var base = '';
      var scripts = document.getElementsByTagName('script');
      for (var i = 0; i < scripts.length; i++) {
        var src = scripts[i].getAttribute('src') || '';
        if (src.indexOf('motor-minigame.js') !== -1) {
          base = src.replace(/motor-minigame\.js.*$/, '');
          break;
        }
      }
      var fila = [];
      if (!global.LAB_CERT_ASSETS) fila.push(base + 'certificado-assets.js');
      if (!global.LabCertificado) fila.push(base + 'certificado-png.js');

      function carregarProximo() {
        if (!fila.length) { callback(); return; }
        var s = document.createElement('script');
        s.src = fila.shift();
        s.onload = carregarProximo;
        s.onerror = carregarProximo;
        document.head.appendChild(s);
      }
      carregarProximo();
    }

    function abrirCertificadoJogo(tituloInsignia, estrelasDesempenho, venceu, insigniaIdMural) {
      garantirScriptsCertificado(function () {
        var resEst = estado.ultimoResumoEstrelas || { fases: 0, vidas: 0, fotons: 0, total: 0, saldo: obterEstrelas() };
        var maxEstrelasFases = Math.max(1, cfg.mundos.length * 3);
        if (global.LabCertificado && typeof global.LabCertificado.abrirModal === 'function') {
          var itensResumo = [
            { titulo: 'Acertos nas missões da expedição', tag: estado.acertos + ' / ' + todasMissoes.length },
            { titulo: 'Estrelas nas fases do Mapa Quântico', tag: resEst.fases + ' / ' + maxEstrelasFases + ' ★' },
            { titulo: 'Maior sequência de acertos (combo)', tag: estado.maxCombo + 'x' },
            { titulo: 'Saldo acumulado no laboratório', tag: resEst.saldo + ' ★' }
          ];
          estado.novasConquistas.slice(0, 2).forEach(function (cid) {
            var c = CONQUISTAS_CATALOGO[cid];
            if (c) itensResumo.push({ titulo: 'Conquista: ' + c.nome, tag: 'Desbloqueada' });
          });

          global.LabCertificado.abrirModal({
            tipo: 'jogo',
            id: cfg.id,
            insigniaId: venceu ? (insigniaIdMural || null) : null,
            selo: venceu ? 'CERTIFICADO DE DESEMPENHO' : 'RELATÓRIO DE EXPEDIÇÃO',
            frase: venceu ? 'concluiu o jogo' : 'participou do jogo',
            tituloAtividade: cfg.titulo,
            metricas: [
              { label: 'PONTUAÇÃO NA EXPEDIÇÃO', valor: estado.pontos + ' XP', destaque: 'azul' },
              { label: 'ESTRELAS GANHAS', estrelasGanhas: Number(estrelasDesempenho) || 0, estrelasTotal: 3, valor: '+' + resEst.total + ' ★', destaque: 'ouro' },
              { label: 'INSÍGNIA DO MURAL', valor: tituloInsignia, insigniaId: venceu ? (insigniaIdMural || null) : null, destaque: 'ouro', serif: true }
            ],
            tituloResumo: 'RESUMO DA EXPEDIÇÃO E CONQUISTAS',
            contagemTexto: estado.acertos + ' de ' + todasMissoes.length + ' acertos',
            itens: itensResumo,
            expressaoFoton: venceu ? 'comemorando' : 'pensativo'
          });
          return;
        }
        // Fallback defensivo caso certificado-png.js não esteja acessível
        baixarRelatorioTxtFallback(tituloInsignia);
      });
    }

    function baixarRelatorioTxtFallback(tituloNivel) {
      var dataStr = new Date().toLocaleDateString('pt-BR');
      var resEst = estado.ultimoResumoEstrelas || { fases: 0, vidas: 0, fotons: 0, total: 0, saldo: obterEstrelas() };
      var linhas = [
        'RELATÓRIO DE EXPEDIÇÃO — LABORATÓRIO VIRTUAL DE ESTRUTURA DA MATÉRIA (FCT UNESP)',
        '================================================================================',
        'Experimento: ' + cfg.titulo,
        'Data: ' + dataStr,
        'Recompensa: ' + tituloNivel,
        'Pontuação: ' + estado.pontos + ' XP (Recorde: ' + estado.recorde + ' XP)',
        'Acertos: ' + estado.acertos + ' de ' + todasMissoes.length + ' | Erros: ' + estado.erros + ' | Puladas: ' + estado.puladas,
        'Combo Máximo: ' + estado.maxCombo + ' acertos seguidos',
        'Núcleos Restantes: ' + estado.vidas + ' / ' + estado.maxVidas,
        'Estrelas Ganhas na Partida: +' + resEst.total + ' (Fases: +' + resEst.fases + ' | Núcleos: +' + resEst.vidas + ' | Fótons: +' + resEst.fotons + ')',
        'Saldo Acumulado de Estrelas: ' + resEst.saldo,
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
        secao: 'Tour · 1/3', humor: 'Arena 16-Bit!', expressao: 'empolgado',
        titulo: 'Combate Científico em 3 Fases!',
        texto: 'Olá! Eu sou o Prof. Fóton. Pilote sua nave 16-bit pelo Mapa Quântico: nas Fases 1 e 2 você enfrenta 3 instrumentos-capangas do laboratório, e na Fase 3 encara o Chefe exclusivo do experimento!',
        pos: 'pos-centro'
      },
      {
        secao: 'Tour · 2/3', humor: 'Super Combo 3×!', expressao: 'eureka',
        titulo: 'Núcleos, Super Combo e Bancada Sem Tempo',
        texto: 'Você começa com 3 Núcleos estáveis (vidas): cada erro aciona o ataque inimigo e causa fissão. Acertos disparam ataques da nave, e 3 acertos seguidos liberam o Super Combo 3× + 1 Fóton para Ajudas & Dicas. Nas missões com aparato experimental, não há tempo limite para você calibrar com calma!',
        dom: 'mg-hud', pos: 'pos-abaixo'
      },
      {
        secao: 'Tour · 3/3', humor: 'Rádio Ativo!', expressao: 'comemorando',
        titulo: 'Decole na Fase 1!',
        texto: 'Durante cada combate, meu Rádio fica logo abaixo da barra de vida do inimigo para enviar dicas e alertas em tempo real. Clique no portal da Fase 1 abaixo para iniciar a missão!',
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

    // Vincula botão Reiniciar da barra superior (padronizado para todos os minigames)
    var $btnReiniciarTopo = document.getElementById('mg-btn-reiniciar');
    if ($btnReiniciarTopo && !$btnReiniciarTopo.dataset.mgBound) {
      $btnReiniciarTopo.dataset.mgBound = '1';
      $btnReiniciarTopo.addEventListener('click', function () {
        fecharAlertaContencao();
        reiniciarTudo();
      });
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
    obterEstrelas: obterEstrelas,
    adicionarEstrelas: adicionarEstrelas,
    gastarEstrelas: gastarEstrelas,
    atualizarBadgeEstrelasTopo: atualizarBadgeEstrelasTopo,
    CONQUISTAS_CATALOGO: CONQUISTAS_CATALOGO
  };
})(window);
