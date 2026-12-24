/**
 * mapa-expedicao.js (v3 — Mapa Visual Físico Interativo)
 * Componente reutilizável do Mapa da Expedição · Diário de Bordo
 * Laboratório Virtual de Estrutura da Matéria (FCT Unesp · Presidente Prudente)
 *
 * Compatível com qualquer quantidade n de missões e etapas (substituto direto / drop-in).
 *
 * API:
 *   MapaExpedicao.renderizar(alvo, opcoes)
 *     alvo: seletor CSS ou elemento DOM onde o mapa será montado (ex.: '#missoesGrid')
 *     opcoes: {
 *       estiloTrilha: 'feixe' | 'onda' | 'curva' | 'atomica' | 'nuclear',
 *       missoes: [{ id, kicker, titulo, sub, cor, mag }],
 *       etapas: [{ id, missao, tag, titulo, investigar, ... }],
 *       progresso: { feitas: {}, notas: {} },
 *       etapaAtivaId: string,
 *       aoClicarEtapa: (id) => void,
 *       aoEditarNota: (id) => void,
 *       aoAlternarConcluida?: (id) => void
 *     }
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'mapa-expedicao-styles-v3';
  var uidCounter = 0;
  var instancias = new WeakMap();

  // Paleta semântica cíclica para qualquer número n de missões
  var PALETA_MISSOES = [
    { nome: 'ouro',   css: 'var(--ouro, #e5a93c)',   soft: 'var(--ouro-soft, rgba(229,169,60,0.14))' },
    { nome: 'accent', css: 'var(--accent, #6cb4ee)', soft: 'var(--accent-soft, rgba(108,180,238,0.14))' },
    { nome: 'mag',    css: 'var(--mag, #c084fc)',    soft: 'var(--mag-soft, rgba(192,132,252,0.14))' }
  ];

  /* =========================================================================
     1. INJEÇÃO DE ESTILOS ESCOPADOS (.me-*)
     Sincronizado automaticamente com data-tema="escuro" e data-tema="claro"
     ========================================================================= */
  function injetarEstilos() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      /* Sobrescreve .missoes-grid quando o mapa é montado */
      '.me-map-host {',
      '  display: block !important;',
      '  width: 100%;',
      '}',

      /* Tokens internos padrão (tema escuro) */
      '.me-root {',
      '  --me-svg-bg: var(--svg-bg, #10151d);',
      '  --me-svg-axis: var(--svg-axis, rgba(237, 233, 224, 0.24));',
      '  --me-svg-guide: var(--svg-guide, rgba(237, 233, 224, 0.12));',
      '  --me-svg-track: var(--svg-track-muted, rgba(148, 163, 184, 0.24));',
      '  grid-column: 1 / -1;',
      '  background: var(--bg-card, #141b26);',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.11));',
      '  border-radius: 16px;',
      '  box-shadow: var(--shadow-card, 0 12px 32px rgba(0, 0, 0, 0.22));',
      '  padding: 18px 20px 20px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 16px;',
      '  width: 100%;',
      '  box-sizing: border-box;',
      '}',

      /* Tokens internos para o tema claro ("Caderno de Laboratório") */
      '[data-tema="claro"] .me-root {',
      '  --me-svg-bg: var(--svg-bg, #fbfaf7);',
      '  --me-svg-axis: var(--svg-axis, rgba(26, 30, 38, 0.24));',
      '  --me-svg-guide: var(--svg-guide, rgba(26, 30, 38, 0.12));',
      '  --me-svg-track: var(--svg-track-muted, rgba(26, 30, 38, 0.18));',
      '}',

      /* Ajuste tipográfico para subscritos e sobrescritos sem deformar entrelinha */
      '.me-root sub, .me-root sup {',
      '  font-size: 0.72em;',
      '  line-height: 0;',
      '  position: relative;',
      '  vertical-align: baseline;',
      '}',
      '.me-root sub { bottom: -0.24em; }',
      '.me-root sup { top: -0.44em; }',

      /* Barra superior: pílulas de missões + alternador Mapa/Diário */
      '.me-toolbar {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  flex-wrap: wrap;',
      '}',
      '.me-pills {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.me-mpill {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 7px;',
      '  padding: 5px 10px;',
      '  border-radius: 12px;',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.12));',
      '  background: var(--bg-item, rgba(12, 16, 23, 0.55));',
      '  color: var(--txt-2, #b6c0cf);',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.66rem;',
      '  font-weight: 600;',
      '  line-height: 1.25;',
      '  text-align: left;',
      '  cursor: pointer;',
      '  transition: border-color 0.16s, color 0.16s, background-color 0.16s;',
      '}',
      '.me-mpill:hover {',
      '  border-color: var(--borda-forte, rgba(226, 232, 240, 0.24));',
      '  color: var(--txt, #f1efe9);',
      '}',
      '.me-mpill.completa {',
      '  border-color: var(--ok-borda, rgba(74, 222, 128, 0.34));',
      '  background: var(--ok-bg, rgba(34, 197, 94, 0.1));',
      '  color: var(--ok-txt, #86efac);',
      '}',
      '.me-mpill__dot {',
      '  width: 7px;',
      '  height: 7px;',
      '  border-radius: 50%;',
      '  flex-shrink: 0;',
      '}',
      '.me-mpill__count {',
      '  opacity: 0.78;',
      '  font-weight: 500;',
      '}',

      /* Alternador de visão */
      '.me-view-switch {',
      '  display: inline-grid;',
      '  grid-template-columns: 1fr 1fr;',
      '  gap: 3px;',
      '  padding: 3px;',
      '  border-radius: 10px;',
      '  background: var(--bg-item, rgba(12, 16, 23, 0.55));',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.12));',
      '}',
      '.me-vbtn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 6px;',
      '  padding: 6px 12px;',
      '  border: none;',
      '  border-radius: 7px;',
      '  background: transparent;',
      '  color: var(--muted, #7c889b);',
      '  font-family: inherit;',
      '  font-size: 0.77rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '  transition: background-color 0.16s, color 0.16s;',
      '}',
      '.me-vbtn:hover { color: var(--txt, #f1efe9); }',
      '.me-vbtn.ativo {',
      '  background: var(--btn-pri-bg, #f1efe9);',
      '  color: var(--btn-pri-txt, #0c1017);',
      '}',

      /* Palco SVG (Instrumento Científico) */
      '.me-stage {',
      '  position: relative;',
      '  width: 100%;',
      '  border-radius: 14px;',
      '  background: var(--me-svg-bg);',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.12));',
      '  overflow: hidden;',
      '}',
      '.me-svg {',
      '  display: block;',
      '  width: 100%;',
      '  height: auto;',
      '  user-select: none;',
      '}',
      '.me-node {',
      '  cursor: pointer;',
      '  outline: none;',
      '}',
      '.me-node .me-ring {',
      '  transition: stroke-width 0.16s ease, transform 0.16s ease;',
      '  transform-box: fill-box;',
      '  transform-origin: center;',
      '}',
      '.me-node:hover .me-ring,',
      '.me-node:focus-visible .me-ring {',
      '  transform: scale(1.09);',
      '}',
      '.me-node .me-sel-ring {',
      '  opacity: 0;',
      '  transition: opacity 0.18s ease;',
      '}',
      '.me-node.selecionado .me-sel-ring {',
      '  opacity: 1;',
      '}',

      /* Animações físicas da trajetória (linha pontilhada fluindo em todos os mapas) */
      '@keyframes meFlowDash {',
      '  from { stroke-dashoffset: 0; }',
      '  to { stroke-dashoffset: -22; }',
      '}',
      '.me-track-future {',
      '  animation: meFlowDash 2s linear infinite;',
      '}',
      '@keyframes meShockwave {',
      '  0% { r: 14; opacity: 0.95; stroke-width: 2.6; }',
      '  100% { r: 42; opacity: 0; stroke-width: 0.5; }',
      '}',
      '@keyframes meShockwaveInner {',
      '  0% { r: 10; opacity: 0.85; stroke-width: 2; }',
      '  100% { r: 29; opacity: 0; stroke-width: 0.6; }',
      '}',
      '.me-shock-outer {',
      '  animation: meShockwave 0.78s cubic-bezier(0.16, 1, 0.3, 1) forwards;',
      '}',
      '.me-shock-inner {',
      '  animation: meShockwaveInner 0.58s cubic-bezier(0.16, 1, 0.3, 1) 0.08s forwards;',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  .me-shock-outer, .me-shock-inner { animation: none !important; }',
      '}',

      /* Cartão de Inspeção da Etapa */
      '.me-inspect {',
      '  background: var(--bg-elevado, #121822);',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.12));',
      '  border-left: 3px solid var(--ouro, #e5a93c);',
      '  border-radius: 13px;',
      '  padding: 16px 18px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '}',
      '.me-inspect__top {',
      '  display: flex;',
      '  align-items: flex-start;',
      '  justify-content: space-between;',
      '  gap: 14px;',
      '  flex-wrap: wrap;',
      '}',
      '.me-inspect__badges {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '  margin-bottom: 5px;',
      '}',
      '.me-tag {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.68rem;',
      '  font-weight: 600;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.06em;',
      '}',
      '.me-status {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.65rem;',
      '  font-weight: 600;',
      '  padding: 2px 9px;',
      '  border-radius: 999px;',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.12));',
      '  background: var(--bg-card, #141b26);',
      '  color: var(--muted, #7c889b);',
      '}',
      '.me-status.ok {',
      '  background: var(--ok-bg, rgba(34, 197, 94, 0.1));',
      '  border-color: var(--ok-borda, rgba(74, 222, 128, 0.34));',
      '  color: var(--ok-txt, #86efac);',
      '}',
      '.me-status.ativa {',
      '  background: var(--ouro-soft, rgba(229, 169, 60, 0.14));',
      '  border-color: var(--ouro, #e5a93c);',
      '  color: var(--ouro, #e5a93c);',
      '}',
      '.me-inspect__title {',
      '  margin: 0;',
      '  font-family: "Newsreader", Georgia, serif;',
      '  font-size: 1.24rem;',
      '  font-weight: 400;',
      '  line-height: 1.25;',
      '  color: var(--txt, #f1efe9);',
      '}',
      '.me-inspect__prompt {',
      '  margin: 0;',
      '  font-size: 0.88rem;',
      '  line-height: 1.54;',
      '  color: var(--txt-2, #b6c0cf);',
      '}',
      '.me-inspect__prompt strong {',
      '  color: var(--txt, #f1efe9);',
      '  font-weight: 600;',
      '}',
      '.me-note-preview {',
      '  background: var(--bg-item, rgba(12, 16, 23, 0.5));',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.1));',
      '  border-radius: 10px;',
      '  padding: 10px 13px;',
      '  font-size: 0.85rem;',
      '  line-height: 1.5;',
      '  color: var(--txt, #f1efe9);',
      '  white-space: pre-wrap;',
      '}',
      '.me-note-lbl {',
      '  display: block;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.64rem;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.06em;',
      '  color: var(--muted, #7c889b);',
      '  margin-bottom: 4px;',
      '}',
      '.me-note-empty {',
      '  color: var(--muted, #7c889b);',
      '  font-style: italic;',
      '}',

      /* Botões e Rodapé da Inspeção */
      '.me-inspect__foot {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  flex-wrap: wrap;',
      '  padding-top: 2px;',
      '}',
      '.me-btn-group {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.me-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 7px 12px;',
      '  border-radius: 9px;',
      '  border: 1px solid var(--borda-forte, rgba(226, 232, 240, 0.18));',
      '  background: var(--bg-card, #141b26);',
      '  color: var(--txt, #f1efe9);',
      '  font-family: inherit;',
      '  font-size: 0.78rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '  transition: border-color 0.15s, background-color 0.15s, opacity 0.15s;',
      '}',
      '.me-btn:hover:not(:disabled) {',
      '  border-color: var(--ouro, #e5a93c);',
      '}',
      '.me-btn:disabled {',
      '  opacity: 0.4;',
      '  cursor: not-allowed;',
      '}',
      '.me-btn--pri {',
      '  background: var(--btn-pri-bg, #f1efe9);',
      '  border-color: var(--btn-pri-bg, #f1efe9);',
      '  color: var(--btn-pri-txt, #0c1017);',
      '}',
      '.me-btn--pri:hover:not(:disabled) {',
      '  opacity: 0.9;',
      '}',
      '.me-btn--ok {',
      '  background: var(--ok-bg, rgba(34, 197, 94, 0.1));',
      '  border-color: var(--ok-borda, rgba(74, 222, 128, 0.34));',
      '  color: var(--ok-txt, #86efac);',
      '}',

      /* Visão Diário de Bordo */
      '.me-diario-list {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 14px;',
      '}',
      '.me-diario-group {',
      '  background: var(--bg-elevado, #121822);',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.1));',
      '  border-radius: 13px;',
      '  padding: 15px 17px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '}',
      '.me-diario-group__head {',
      '  display: flex;',
      '  align-items: baseline;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  flex-wrap: wrap;',
      '  border-bottom: 1px solid var(--borda, rgba(226, 232, 240, 0.1));',
      '  padding-bottom: 8px;',
      '}',
      '.me-diario-group__title {',
      '  margin: 0;',
      '  font-family: "Newsreader", Georgia, serif;',
      '  font-size: 1.12rem;',
      '  font-weight: 400;',
      '  color: var(--txt, #f1efe9);',
      '}',
      '.me-diario-group__sub {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.69rem;',
      '  color: var(--muted, #7c889b);',
      '}',
      '.me-diario-item {',
      '  background: var(--bg-card, #141b26);',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.1));',
      '  border-radius: 10px;',
      '  padding: 11px 13px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '}',
      '.me-diario-item.ok {',
      '  border-color: var(--ok-borda, rgba(74, 222, 128, 0.3));',
      '}',
      '.me-diario-item__top {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  flex-wrap: wrap;',
      '}',
      '.me-diario-item__name {',
      '  font-weight: 600;',
      '  font-size: 0.88rem;',
      '  color: var(--txt, #f1efe9);',
      '}',
      '.me-diario-item__q {',
      '  margin: 0;',
      '  font-size: 0.81rem;',
      '  color: var(--muted, #7c889b);',
      '}',
      '.me-diario-item__note {',
      '  margin: 2px 0 0;',
      '  font-size: 0.85rem;',
      '  line-height: 1.5;',
      '  color: var(--txt, #f1efe9);',
      '  white-space: pre-wrap;',
      '}',

      /* Timeline vertical para mobile (<720px) */
      '.me-mobile-timeline {',
      '  display: none;',
      '  flex-direction: column;',
      '  background: var(--me-svg-bg);',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.1));',
      '  border-radius: 13px;',
      '  padding: 10px 8px;',
      '}',
      '.me-mstep {',
      '  display: grid;',
      '  grid-template-columns: 32px 1fr auto;',
      '  align-items: start;',
      '  gap: 10px;',
      '  padding: 8px 10px;',
      '  border-radius: 10px;',
      '  border: 1px solid transparent;',
      '  background: transparent;',
      '  color: var(--txt, #f1efe9);',
      '  text-align: left;',
      '  font-family: inherit;',
      '  cursor: pointer;',
      '}',
      '.me-mstep.selecionado {',
      '  background: var(--bg-elevado, #121822);',
      '  border-color: var(--borda-forte, rgba(226, 232, 240, 0.18));',
      '}',
      '.me-mstep__rail {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '}',
      '.me-mstep__dot {',
      '  width: 26px;',
      '  height: 26px;',
      '  border-radius: 50%;',
      '  border: 1.8px solid var(--borda-forte, rgba(226, 232, 240, 0.2));',
      '  background: var(--bg-card, #141b26);',
      '  display: grid;',
      '  place-items: center;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.64rem;',
      '  font-weight: 600;',
      '  color: var(--muted, #7c889b);',
      '}',
      '.me-mstep__line {',
      '  width: 1.5px;',
      '  height: 18px;',
      '  background: var(--borda, rgba(226, 232, 240, 0.12));',
      '  margin-top: 4px;',
      '}',
      '.me-mstep:last-child .me-mstep__line { display: none; }',
      '.me-mstep__kicker {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.65rem;',
      '  color: var(--muted, #7c889b);',
      '}',
      '.me-mstep__title {',
      '  font-size: 0.86rem;',
      '  font-weight: 600;',
      '  margin-top: 1px;',
      '}',

      '@media (max-width: 720px) {',
      '  .me-root { padding: 14px 12px 16px; }',
      '  .me-stage { display: none; }',
      '  .me-mobile-timeline { display: flex; }',
      '}'
    ].join('\n');

    (document.head || document.documentElement).appendChild(style);
  }

  /* =========================================================================
     2. UTILITÁRIOS E FORMATAÇÃO CIENTÍFICA (SUBSCRITO / SOBRESCRITO)
     ========================================================================= */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Converte notações científicas curtas (ex.: U_P, U_A, F_E, λ_max, T^4) para HTML seguro
  function formatarHtml(str) {
    var s = esc(str);
    s = s.replace(/([A-Za-zÀ-ÿλΔΩμνΦ])_\{?([A-Za-z0-9+\-−]+)\}?/g, '$1<sub>$2</sub>');
    s = s.replace(/([A-Za-z0-9\)])\^\{?([0-9A-Za-z+\-−]+)\}?/g, '$1<sup>$2</sup>');
    return s;
  }

  // Converte notações científicas curtas para <tspan> dentro de textos SVG
  function formatarSvg(str) {
    var s = esc(str);
    s = s.replace(/([A-Za-zÀ-ÿλΔΩμνΦ])_\{?([A-Za-z0-9+\-−]+)\}?/g, '$1<tspan baseline-shift="sub" font-size="78%">$2</tspan>');
    s = s.replace(/([A-Za-z0-9\)])\^\{?([0-9A-Za-z+\-−]+)\}?/g, '$1<tspan baseline-shift="super" font-size="78%">$2</tspan>');
    return s;
  }

  function truncar(txt, max) {
    if (!txt) return '';
    return txt.length > max ? txt.slice(0, max - 1).trimEnd() + '…' : txt;
  }

  function quebrarLinhas(txt, maxPorLinha, maxLinhas) {
    if (!txt) return [''];
    var palavras = String(txt).trim().split(/\s+/);
    var linhas = [];
    var atual = '';
    for (var i = 0; i < palavras.length; i++) {
      var p = palavras[i];
      var tentativa = atual ? (atual + ' ' + p) : p;
      if (tentativa.length <= maxPorLinha || !atual) {
        atual = tentativa;
      } else {
        linhas.push(atual);
        atual = p;
      }
    }
    if (atual) linhas.push(atual);
    if (maxLinhas && linhas.length > maxLinhas) {
      var cabem = linhas.slice(0, maxLinhas - 1);
      cabem.push(truncar(linhas.slice(maxLinhas - 1).join(' '), maxPorLinha));
      return cabem;
    }
    return linhas;
  }

  function corParaMissao(missaoObj, indiceMissao) {
    if (missaoObj) {
      if (missaoObj.cor) {
        for (var i = 0; i < PALETA_MISSOES.length; i++) {
          if (PALETA_MISSOES[i].nome === missaoObj.cor) return PALETA_MISSOES[i];
        }
      }
      // Compatibilidade com o formato anterior ({ mag: true })
      if (missaoObj.mag) return PALETA_MISSOES[2];
    }
    return PALETA_MISSOES[indiceMissao % PALETA_MISSOES.length];
  }

  // Cor espectral dinâmica para o fóton camaleão no estilo 'curva' (Planck/Wien)
  function corEspectralPlanck(t) {
    var c = Math.max(0, Math.min(1, t));
    var paradas = [
      { t: 0.00, r: 139, g: 92,  b: 246 }, // Violeta (λ curto)
      { t: 0.16, r: 78,  g: 205, b: 196 }, // Ciano-azul
      { t: 0.28, r: 255, g: 247, b: 214 }, // Branco-amarelado brilhante (pico λ_max)
      { t: 0.52, r: 226, g: 180, b: 90  }, // Âmbar/Ouro
      { t: 0.76, r: 239, g: 120, b: 75  }, // Laranja térmico
      { t: 1.00, r: 212, g: 100, b: 130 }  // Vermelho/Infravermelho suave
    ];
    for (var i = 1; i < paradas.length; i++) {
      if (c <= paradas[i].t) {
        var a = paradas[i - 1];
        var b = paradas[i];
        var f = (c - a.t) / Math.max(0.0001, b.t - a.t);
        var r = Math.round(a.r + (b.r - a.r) * f);
        var g = Math.round(a.g + (b.g - a.g) * f);
        var bl = Math.round(a.b + (b.b - a.b) * f);
        return 'rgb(' + r + ',' + g + ',' + bl + ')';
      }
    }
    return 'rgb(212,100,130)';
  }

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function pararAnimacao(st) {
    if (st && st.rafId) {
      cancelAnimationFrame(st.rafId);
      st.rafId = null;
    }
  }

  /* =========================================================================
     3. GEOMETRIA PARAMÉTRICA DAS 5 TRILHAS FÍSICAS (ESPAÇAMENTO POR ARCO)
     ========================================================================= */
  var NUCLEAR_DECAY_K = Math.LN2 * 3.2; // 3,2 meias-vidas ao longo da trilha

  function avaliarCurva(estilo, t, W, H) {
    var padL = (estilo === 'atomica' || estilo === 'nuclear') ? 82 : 76;
    var padR = (estilo === 'atomica' || estilo === 'nuclear') ? 82 : 76;
    var x = padL + t * (W - padL - padR);
    var yMid = H * 0.54;
    var y = yMid;

    if (estilo === 'feixe') {
      // Reta inicial -> deflexão parabólica -> arco magnético
      if (t <= 0.20) {
        y = yMid + 34;
      } else if (t <= 0.58) {
        var u = (t - 0.20) / 0.38;
        y = (yMid + 34) - 88 * (u * u * (2.2 - 1.2 * u));
      } else {
        var v = (t - 0.58) / 0.42;
        y = (yMid - 54) + 104 * (1 - Math.cos(v * Math.PI * 0.52));
      }
    } else if (estilo === 'onda') {
      // Pacote de onda senoidal com envoltória suave
      var env = 0.72 + 0.28 * Math.sin(t * Math.PI);
      y = yMid - Math.sin(t * Math.PI * 2.5) * 60 * env;
    } else if (estilo === 'atomica') {
      // Arco Orbital (Física Atômica · Camadas de Bohr): base y=214, topo y=110
      y = 214 - Math.sin(t * Math.PI) * 96 + Math.sin(t * Math.PI * 3) * 8;
    } else if (estilo === 'nuclear') {
      // Curva Exponencial (Física Nuclear · Meia-Vida Calibrada): N(t) = N0 * e^(-λt)
      var decay = Math.exp(-NUCLEAR_DECAY_K * t);
      y = 248 - 144 * decay;
    } else {
      // Curva espectral de radiação térmica (Planck/Wien)
      var uPlanck = t * 5.2 + 0.15;
      var val = Math.pow(uPlanck, 2.35) * Math.exp(-1.55 * uPlanck);
      var norm = Math.min(1, val / 0.84);
      y = (yMid + 68) - norm * 134;
    }

    return { x: x, y: y };
  }

  function amostrarTrilha(estilo, W, H, amostras) {
    var pts = [];
    var totalLen = 0;
    for (var i = 0; i <= amostras; i++) {
      var t = i / amostras;
      var p = avaliarCurva(estilo, t, W, H);
      if (i > 0) {
        var dx = p.x - pts[i - 1].x;
        var dy = p.y - pts[i - 1].y;
        totalLen += Math.sqrt(dx * dx + dy * dy);
      }
      pts.push({ x: p.x, y: p.y, t: t, s: totalLen });
    }
    return { pts: pts, totalLen: totalLen };
  }

  function pontoPorComprimento(amostra, alvoS) {
    var pts = amostra.pts;
    if (alvoS <= 0) return pts[0];
    if (alvoS >= amostra.totalLen) return pts[pts.length - 1];
    for (var i = 1; i < pts.length; i++) {
      if (pts[i].s >= alvoS) {
        var a = pts[i - 1];
        var b = pts[i];
        var frac = (alvoS - a.s) / Math.max(0.0001, b.s - a.s);
        return {
          x: a.x + (b.x - a.x) * frac,
          y: a.y + (b.y - a.y) * frac,
          t: a.t + (b.t - a.t) * frac,
          s: alvoS
        };
      }
    }
    return pts[pts.length - 1];
  }

  function construirPathD(pts) {
    if (!pts.length) return '';
    var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      d += ' L ' + pts[i].x.toFixed(1) + ' ' + pts[i].y.toFixed(1);
    }
    return d;
  }

  /* =========================================================================
     4. ARTE TÉCNICA DE FUNDO NO SVG PARA CADA ESTILO FÍSICO
     ========================================================================= */
  function renderFundoTecnico(estilo, W, H, uid, amostra) {
    var out = '';

    // Grade milimetrada sutil
    for (var gx = 60; gx < W; gx += 60) {
      out += '<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="' + H + '" stroke="var(--me-svg-guide)" stroke-width="0.6" opacity="0.45"/>';
    }
    for (var gy = 48; gy < H; gy += 48) {
      out += '<line x1="0" y1="' + gy + '" x2="' + W + '" y2="' + gy + '" stroke="var(--me-svg-guide)" stroke-width="0.6" opacity="0.45"/>';
    }

    if (estilo === 'feixe') {
      var y0 = H * 0.54 + 34;
      // Canhão eletrônico esquemático
      out += '<g stroke="var(--me-svg-axis)" fill="none" stroke-width="1.2" opacity="0.85">' +
        '<rect x="26" y="' + (y0 - 14) + '" width="22" height="28" rx="3"/>' +
        '<line x1="48" y1="' + (y0 - 6) + '" x2="58" y2="' + (y0 - 6) + '"/>' +
        '<line x1="48" y1="' + (y0 + 6) + '" x2="58" y2="' + (y0 + 6) + '"/>' +
        '<text x="37" y="' + (y0 + 28) + '" text-anchor="middle" fill="var(--muted, #7c889b)" stroke="none" font-family="\'JetBrains Mono\', monospace" font-size="9">e<tspan baseline-shift="super" font-size="7">−</tspan></text>' +
      '</g>';

      // Placas do capacitor (campo elétrico E)
      out += '<g opacity="0.72">' +
        '<line x1="265" y1="68" x2="585" y2="68" stroke="var(--ouro, #e5a93c)" stroke-width="1.4" stroke-dasharray="5 4"/>' +
        '<line x1="265" y1="268" x2="585" y2="268" stroke="var(--ouro, #e5a93c)" stroke-width="1.4" stroke-dasharray="5 4"/>' +
        '<text x="272" y="61" fill="var(--ouro, #e5a93c)" font-family="\'JetBrains Mono\', monospace" font-size="9.5">+ + +  E</text>' +
        '<text x="272" y="282" fill="var(--ouro, #e5a93c)" font-family="\'JetBrains Mono\', monospace" font-size="9.5">− − −</text>' +
      '</g>';

      // Região de campo magnético B (cruzes entrando na tela)
      out += '<g stroke="var(--mag, #c084fc)" stroke-width="1" opacity="0.42">';
      var bxList = [665, 745, 825, 905];
      var byList = [95, 165, 225];
      for (var i = 0; i < bxList.length; i++) {
        for (var j = 0; j < byList.length; j++) {
          var cx = bxList[i], cy = byList[j];
          out += '<line x1="' + (cx - 4) + '" y1="' + (cy - 4) + '" x2="' + (cx + 4) + '" y2="' + (cy + 4) + '"/>' +
                 '<line x1="' + (cx + 4) + '" y1="' + (cy - 4) + '" x2="' + (cx - 4) + '" y2="' + (cy + 4) + '"/>';
        }
      }
      out += '<text x="915" y="74" text-anchor="end" fill="var(--mag, #c084fc)" stroke="none" font-family="\'JetBrains Mono\', monospace" font-size="9.5" opacity="1">B ⊗</text>';
      out += '</g>';

    } else if (estilo === 'onda') {
      var yAxis = H * 0.54;
      // Eixo óptico central
      out += '<line x1="34" y1="' + yAxis + '" x2="' + (W - 34) + '" y2="' + yAxis + '" stroke="var(--me-svg-axis)" stroke-width="1" stroke-dasharray="4 4"/>';

      // Envoltória do pacote de onda
      var envTop = [], envBot = [];
      for (var k = 0; k <= 60; k++) {
        var tt = k / 60;
        var xx = 76 + tt * (W - 152);
        var amp = 60 * (0.72 + 0.28 * Math.sin(tt * Math.PI));
        envTop.push({ x: xx, y: yAxis - amp });
        envBot.push({ x: xx, y: yAxis + amp });
      }
      out += '<path d="' + construirPathD(envTop) + '" fill="none" stroke="var(--accent, #6cb4ee)" stroke-width="0.9" stroke-dasharray="3 5" opacity="0.32"/>';
      out += '<path d="' + construirPathD(envBot) + '" fill="none" stroke="var(--accent, #6cb4ee)" stroke-width="0.9" stroke-dasharray="3 5" opacity="0.32"/>';

      // Marcadores de fase (λ/2, λ, 3λ/2, 2λ)
      var fases = [
        { f: 0.2, lbl: 'λ/2' },
        { f: 0.4, lbl: 'λ' },
        { f: 0.6, lbl: '3λ/2' },
        { f: 0.8, lbl: '2λ' }
      ];
      for (var m = 0; m < fases.length; m++) {
        var fx = 76 + fases[m].f * (W - 152);
        out += '<line x1="' + fx.toFixed(1) + '" y1="' + (yAxis - 7) + '" x2="' + fx.toFixed(1) + '" y2="' + (yAxis + 7) + '" stroke="var(--me-svg-axis)" stroke-width="1"/>';
        out += '<text x="' + fx.toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="9.5" opacity="0.75">' + fases[m].lbl + '</text>';
      }
      // Franjas sutis no topo
      for (var fr = 80; fr <= W - 80; fr += 18) {
        var op = (0.12 + 0.22 * Math.abs(Math.sin(fr * 0.04))).toFixed(2);
        out += '<line x1="' + fr + '" y1="0" x2="' + fr + '" y2="7" stroke="var(--accent, #6cb4ee)" stroke-width="2" opacity="' + op + '"/>';
      }

    } else if (estilo === 'atomica') {
      // Física Atômica — Camadas de Bohr (n=1..4) à esquerda + Espectro de emissão à direita
      out += '<defs>' +
        '<clipPath id="' + uid + '-bohr-clip"><rect x="0" y="48" width="' + W + '" height="' + (H - 48) + '"/></clipPath>' +
        '<linearGradient id="' + uid + '-specbar" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.55"/>' +
          '<stop offset="32%" stop-color="#38bdf8" stop-opacity="0.55"/>' +
          '<stop offset="65%" stop-color="#4ade80" stop-opacity="0.45"/>' +
          '<stop offset="100%" stop-color="#f97316" stop-opacity="0.55"/>' +
        '</linearGradient>' +
      '</defs>';

      out += '<g clip-path="url(#' + uid + '-bohr-clip)" opacity="0.42">';
      var shells = [
        { r: 78,  lbl: 'n=1' },
        { r: 138, lbl: 'n=2' },
        { r: 198, lbl: 'n=3' },
        { r: 258, lbl: 'n=4' }
      ];
      for (var sIdx = 0; sIdx < shells.length; sIdx++) {
        var sh = shells[sIdx];
        out += '<circle cx="48" cy="272" r="' + sh.r + '" fill="none" stroke="' + (sIdx % 2 === 0 ? 'var(--accent, #6cb4ee)' : 'var(--me-svg-axis)') + '" stroke-width="1.1" stroke-dasharray="' + (sIdx === 0 ? '0' : '5 5') + '"/>';
        var lx = 48 + sh.r * 0.72;
        var ly = 272 - sh.r * 0.69;
        out += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="8.8">' + sh.lbl + '</text>';
      }
      out += '<circle cx="48" cy="272" r="10" fill="var(--ouro, #e5a93c)" opacity="0.55"/>';
      out += '</g>';

      out += '<rect x="' + (W - 36) + '" y="76" width="10" height="172" rx="5" fill="url(#' + uid + '-specbar)"/>';
      out += '<text x="' + (W - 44) + '" y="86" text-anchor="end" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="8.5" opacity="0.75">410 nm</text>';
      out += '<text x="' + (W - 44) + '" y="246" text-anchor="end" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="8.5" opacity="0.75">656 nm</text>';
      out += '<path d="M ' + (W - 92) + ' 238 Q ' + (W - 84) + ' 231 ' + (W - 76) + ' 238 T ' + (W - 60) + ' 238 T ' + (W - 46) + ' 238" fill="none" stroke="var(--ouro, #e5a93c)" stroke-width="1.4" opacity="0.6"/>';
      out += '<text x="' + (W - 70) + '" y="226" text-anchor="middle" fill="var(--ouro, #e5a93c)" font-family="\'JetBrains Mono\', monospace" font-size="8.5" opacity="0.8">ΔE = hν</text>';

    } else if (estilo === 'nuclear') {
      // Física Nuclear — Meia-Vida Calibrada (N0 -> N0/2 -> N0/4 -> N0/8) + Núcleo α/β/γ
      var baseNucY = 248;
      var fullNucD = construirPathD(amostra.pts);
      var lastNucP = amostra.pts[amostra.pts.length - 1];
      var firstNucP = amostra.pts[0];
      var areaNucD = fullNucD + ' L ' + lastNucP.x.toFixed(1) + ' ' + baseNucY + ' L ' + firstNucP.x.toFixed(1) + ' ' + baseNucY + ' Z';

      out += '<defs>' +
        '<linearGradient id="' + uid + '-nuc" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="#c084fc" stop-opacity="0.18"/>' +
          '<stop offset="50%" stop-color="#6cb4ee" stop-opacity="0.11"/>' +
          '<stop offset="100%" stop-color="#e5a93c" stop-opacity="0.04"/>' +
        '</linearGradient>' +
      '</defs>';
      out += '<path d="' + areaNucD + '" fill="url(#' + uid + '-nuc)"/>';

      out += '<g stroke="var(--me-svg-axis)" stroke-width="1.2">' +
        '<line x1="56" y1="68" x2="56" y2="' + (baseNucY + 6) + '"/>' +
        '<line x1="48" y1="' + baseNucY + '" x2="' + (W - 44) + '" y2="' + baseNucY + '"/>' +
      '</g>';
      out += '<text x="56" y="60" text-anchor="middle" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="9">N(t)</text>';
      out += '<text x="' + (W - 44) + '" y="' + (baseNucY + 16) + '" text-anchor="end" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="9">t (tempo)</text>';
      out += '<text x="48" y="107" text-anchor="end" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="8.8">N₀</text>';

      var meias = [
        { k: 1, lblX: 't₁/₂',  lblY: 'N₀/2' },
        { k: 2, lblX: '2t₁/₂', lblY: 'N₀/4' },
        { k: 3, lblX: '3t₁/₂', lblY: 'N₀/8' }
      ];
      for (var mvIdx = 0; mvIdx < meias.length; mvIdx++) {
        var mv = meias[mvIdx];
        var ptMv = avaliarCurva('nuclear', mv.k / 3.2, W, H);
        out += '<line x1="56" y1="' + ptMv.y.toFixed(1) + '" x2="' + ptMv.x.toFixed(1) + '" y2="' + ptMv.y.toFixed(1) + '" stroke="var(--me-svg-guide)" stroke-width="1" stroke-dasharray="3 4"/>';
        out += '<line x1="' + ptMv.x.toFixed(1) + '" y1="' + ptMv.y.toFixed(1) + '" x2="' + ptMv.x.toFixed(1) + '" y2="' + baseNucY + '" stroke="var(--me-svg-guide)" stroke-width="1" stroke-dasharray="3 4"/>';
        out += '<circle cx="' + ptMv.x.toFixed(1) + '" cy="' + ptMv.y.toFixed(1) + '" r="3" fill="var(--mag, #c084fc)" opacity="0.65"/>';
        out += '<text x="48" y="' + (ptMv.y + 3).toFixed(1) + '" text-anchor="end" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="8.5" opacity="0.85">' + mv.lblY + '</text>';
        out += '<text x="' + ptMv.x.toFixed(1) + '" y="' + (baseNucY + 16) + '" text-anchor="middle" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="9" opacity="0.85">' + mv.lblX + '</text>';
      }

      out += '<g opacity="0.52" transform="translate(812, 118)">' +
        '<circle cx="0" cy="0" r="34" fill="none" stroke="var(--mag, #c084fc)" stroke-width="1.1" stroke-dasharray="4 4" opacity="0.6"/>' +
        '<circle cx="0" cy="0" r="22" fill="var(--mag-soft, rgba(192,132,252,0.14))" stroke="var(--mag, #c084fc)" stroke-width="1"/>' +
        '<circle cx="-7" cy="-5" r="5.5" fill="var(--mag, #c084fc)"/>' +
        '<circle cx="6" cy="-6" r="5.5" fill="var(--ouro, #e5a93c)"/>' +
        '<circle cx="-1" cy="5" r="5.5" fill="var(--accent, #6cb4ee)"/>' +
        '<circle cx="9" cy="4" r="5" fill="var(--mag, #c084fc)" opacity="0.8"/>' +
        '<circle cx="-9" cy="6" r="4.8" fill="var(--ouro, #e5a93c)" opacity="0.8"/>' +
        '<path d="M 28 -16 L 86 -30" fill="none" stroke="var(--ouro, #e5a93c)" stroke-width="1.8" stroke-linecap="round"/>' +
        '<polygon points="88,-30 80,-33 82,-25" fill="var(--ouro, #e5a93c)"/>' +
        '<text x="96" y="-26" fill="var(--ouro, #e5a93c)" font-family="\'JetBrains Mono\', monospace" font-size="10.5" font-weight="600">α (⁴He)</text>' +
        '<path d="M 32 0 Q 62 -10 88 2" fill="none" stroke="var(--mag, #c084fc)" stroke-width="1.5" stroke-dasharray="4 3"/>' +
        '<text x="96" y="6" fill="var(--mag, #c084fc)" font-family="\'JetBrains Mono\', monospace" font-size="10.5" font-weight="600">β⁻ (e⁻)</text>' +
        '<path d="M 28 16 Q 36 10 44 16 T 60 16 T 76 16 T 90 16" fill="none" stroke="var(--accent, #6cb4ee)" stroke-width="1.5"/>' +
        '<text x="96" y="20" fill="var(--accent, #6cb4ee)" font-family="\'JetBrains Mono\', monospace" font-size="10.5" font-weight="600">γ (fóton)</text>' +
      '</g>';

    } else {
      var baseY = H * 0.54 + 68;
      var fullD = construirPathD(amostra.pts);
      var lastP = amostra.pts[amostra.pts.length - 1];
      var firstP = amostra.pts[0];
      var areaD = fullD + ' L ' + lastP.x.toFixed(1) + ' ' + baseY.toFixed(1) + ' L ' + firstP.x.toFixed(1) + ' ' + baseY.toFixed(1) + ' Z';

      out += '<defs>' +
        '<linearGradient id="' + uid + '-spec" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.16"/>' +
          '<stop offset="28%" stop-color="#4ecdc4" stop-opacity="0.16"/>' +
          '<stop offset="56%" stop-color="#e2b45a" stop-opacity="0.15"/>' +
          '<stop offset="100%" stop-color="#d47ba6" stop-opacity="0.06"/>' +
        '</linearGradient>' +
      '</defs>';

      out += '<path d="' + areaD + '" fill="url(#' + uid + '-spec)"/>';

      // Eixos I(λ, T) × λ
      out += '<g stroke="var(--me-svg-axis)" stroke-width="1.2">' +
        '<line x1="56" y1="52" x2="56" y2="' + (baseY + 8) + '"/>' +
        '<line x1="48" y1="' + baseY + '" x2="' + (W - 44) + '" y2="' + baseY + '"/>' +
      '</g>';
      out += '<text x="48" y="44" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="9.5">I(λ, T)</text>';
      out += '<text x="' + (W - 42) + '" y="' + (baseY + 16) + '" text-anchor="end" fill="var(--muted, #7c889b)" font-family="\'JetBrains Mono\', monospace" font-size="9.5">λ (nm)</text>';

      // Linha de pico λ_max
      var pico = amostra.pts[0];
      for (var pIdx = 1; pIdx < amostra.pts.length; pIdx++) {
        if (amostra.pts[pIdx].y < pico.y) pico = amostra.pts[pIdx];
      }
      out += '<line x1="' + pico.x.toFixed(1) + '" y1="' + (pico.y - 10).toFixed(1) + '" x2="' + pico.x.toFixed(1) + '" y2="' + baseY.toFixed(1) + '" stroke="var(--ouro, #e5a93c)" stroke-width="1" stroke-dasharray="3 4" opacity="0.65"/>';
      out += '<text x="' + pico.x.toFixed(1) + '" y="' + (baseY + 15).toFixed(1) + '" text-anchor="middle" fill="var(--ouro, #e5a93c)" font-family="\'JetBrains Mono\', monospace" font-size="9.5">λ<tspan baseline-shift="sub" font-size="7.2">max</tspan></text>';
    }

    return out;
  }

  /* =========================================================================
     5. RENDERIZAÇÃO PRINCIPAL (API compatível com todas as simulações)
     ========================================================================= */
  function renderizar(seletorOuEl, opcoes) {
    injetarEstilos();
    var container = typeof seletorOuEl === 'string'
      ? document.querySelector(seletorOuEl)
      : seletorOuEl;
    if (!container) return;

    var cfg = Object.assign({
      estiloTrilha: 'feixe', // 'feixe' | 'onda' | 'curva' | 'atomica' | 'nuclear'
      missoes: [],
      etapas: [],
      progresso: { feitas: {}, notas: {} },
      etapaAtivaId: null,
      aoClicarEtapa: null,
      aoEditarNota: null,
      aoAlternarConcluida: null
    }, opcoes || {});

    var estilo = (cfg.estiloTrilha === 'onda' || cfg.estiloTrilha === 'curva' || cfg.estiloTrilha === 'atomica' || cfg.estiloTrilha === 'nuclear')
      ? cfg.estiloTrilha
      : 'feixe';

    var etapas = Array.isArray(cfg.etapas) ? cfg.etapas : [];
    var missoes = Array.isArray(cfg.missoes) ? cfg.missoes : [];
    var feitas = (cfg.progresso && cfg.progresso.feitas) || {};
    var notas = (cfg.progresso && cfg.progresso.notas) || {};

    container.classList.add('me-map-host');

    if (!etapas.length) {
      container.innerHTML = '';
      return;
    }

    var st = instancias.get(container);
    if (!st) {
      st = {
        visao: 'mapa',
        selecionadaId: cfg.etapaAtivaId || etapas[0].id,
        ultimoEstilo: estilo,
        ultimoTotalEtapas: etapas.length,
        ultimaAtivaIdx: -1,
        ultimaAtivaId: cfg.etapaAtivaId || null,
        rafId: null
      };
      instancias.set(container, st);
    }
    pararAnimacao(st);

    if (st.ultimoEstilo !== estilo || st.ultimoTotalEtapas !== etapas.length) {
      st.ultimoEstilo = estilo;
      st.ultimoTotalEtapas = etapas.length;
      st.ultimaAtivaIdx = -1;
    }

    if (cfg.etapaAtivaId && st.ultimaAtivaId !== cfg.etapaAtivaId) {
      st.selecionadaId = cfg.etapaAtivaId;
      st.ultimaAtivaId = cfg.etapaAtivaId;
    }
    if (!etapas.some(function (e) { return e.id === st.selecionadaId; })) {
      st.selecionadaId = cfg.etapaAtivaId || etapas[0].id;
    }

    var missoesMap = new Map();
    var missaoIdxMap = new Map();
    missoes.forEach(function (m, idx) {
      missoesMap.set(m.id, m);
      missaoIdxMap.set(m.id, idx);
    });

    // Numeração local por missão (1.1, 1.2, 2.1...)
    var contM = {};
    var codigos = [];
    etapas.forEach(function (et) {
      var mId = et.missao != null ? et.missao : 1;
      contM[mId] = (contM[mId] || 0) + 1;
      codigos.push(mId + '.' + contM[mId]);
    });

    // Agrupamento dinâmico para n missões
    var grupos = [];
    missoes.forEach(function (m, idx) {
      var idxs = [];
      etapas.forEach(function (et, i) {
        if (et.missao === m.id) idxs.push(i);
      });
      if (idxs.length) {
        var feitasM = idxs.filter(function (i) { return !!feitas[etapas[i].id]; }).length;
        grupos.push({
          missao: m,
          idxs: idxs,
          feitas: feitasM,
          total: idxs.length,
          cor: corParaMissao(m, idx)
        });
      }
    });

    /* --- Toolbar: pílulas dinâmicas das missões + alternador Mapa/Diário --- */
    var pillsHtml = grupos.map(function (g) {
      var completa = g.feitas === g.total;
      var firstId = etapas[g.idxs[0]].id;
      return '<button type="button" class="me-mpill ' + (completa ? 'completa' : '') + '" data-me-select="' + esc(firstId) + '" title="Etapa ' + esc(g.missao.id) + ': ' + esc(g.missao.titulo) + '">' +
        '<span class="me-mpill__dot" style="background:' + (completa ? 'var(--ok-txt, #86efac)' : g.cor.css) + '"></span>' +
        '<span>E' + esc(g.missao.id) + ' · ' + formatarHtml(g.missao.titulo) + '</span>' +
        '<span class="me-mpill__count">' + g.feitas + '/' + g.total + '</span>' +
      '</button>';
    }).join('');

    var toolbarHtml =
      '<div class="me-toolbar">' +
        '<div class="me-pills">' + pillsHtml + '</div>' +
        '<div class="me-view-switch" role="tablist" aria-label="Alternar visualização">' +
          '<button type="button" class="me-vbtn ' + (st.visao === 'mapa' ? 'ativo' : '') + '" data-me-view="mapa" role="tab" aria-selected="' + (st.visao === 'mapa') + '">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 16.5C11.5 14 12.5 10 16.5 7.5"/></svg>' +
            'Mapa' +
          '</button>' +
          '<button type="button" class="me-vbtn ' + (st.visao === 'diario' ? 'ativo' : '') + '" data-me-view="diario" role="tab" aria-selected="' + (st.visao === 'diario') + '">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>' +
            'Diário' +
          '</button>' +
        '</div>' +
      '</div>';

    /* --- Corpo: Visão Mapa ou Visão Diário --- */
    var corpoHtml = '';
    var animConfig = null;

    if (st.visao === 'mapa') {
      var uid = 'me' + (++uidCounter);
      var W = 1060;
      var H = 300;
      var amostra = amostrarTrilha(estilo, W, H, 180);

      var nodePts = [];
      for (var i = 0; i < etapas.length; i++) {
        var frac = etapas.length === 1 ? 0.5 : i / (etapas.length - 1);
        nodePts.push(pontoPorComprimento(amostra, frac * amostra.totalLen));
      }

      var fundoSvg = renderFundoTecnico(estilo, W, H, uid, amostra);

      // Colchetes superiores limpos e universais para qualquer n missões
      var bracketsSvg = grupos.map(function (g) {
        var x1 = nodePts[g.idxs[0]].x - 20;
        var x2 = nodePts[g.idxs[g.idxs.length - 1]].x + 20;
        var xm = (x1 + x2) / 2;
        var cor = g.feitas === g.total ? 'var(--ok-txt, #86efac)' : g.cor.css;
        var label = (grupos.length >= 5 ? 'E' : 'ETAPA ') + g.missao.id + ' · ' + g.feitas + '/' + g.total;
        return '<g opacity="0.9">' +
          '<path d="M ' + x1.toFixed(1) + ' 34 L ' + x1.toFixed(1) + ' 26 L ' + x2.toFixed(1) + ' 26 L ' + x2.toFixed(1) + ' 34" fill="none" stroke="' + cor + '" stroke-width="1.2" opacity="0.55"/>' +
          '<text x="' + xm.toFixed(1) + '" y="19" text-anchor="middle" fill="' + cor + '" font-family="\'JetBrains Mono\', monospace" font-size="9.5" font-weight="600" letter-spacing="0.04em">' + esc(label) + '</text>' +
        '</g>';
      }).join('');

      var fullPathD = construirPathD(amostra.pts);
      var baseTrackSvg = '<path id="' + uid + '-full" class="me-track-future" d="' + fullPathD + '" fill="none" stroke="var(--me-svg-track)" stroke-width="2.4" stroke-dasharray="5 6" stroke-linecap="round"/>';

      var defsSvg =
        '<defs>' +
          '<filter id="' + uid + '-glow" x="-40%" y="-40%" width="180%" height="180%">' +
            '<feGaussianBlur stdDeviation="3.2" result="blur"/>' +
            '<feMerge>' +
              '<feMergeNode in="blur"/>' +
              '<feMergeNode in="SourceGraphic"/>' +
            '</feMerge>' +
          '</filter>' +
        '</defs>';

      var activeIdx = etapas.findIndex(function (e) { return e.id === cfg.etapaAtivaId; });
      if (activeIdx < 0) activeIdx = 0;
      var maxReachedIdx = activeIdx;
      for (var rIdx = 0; rIdx < etapas.length; rIdx++) {
        if (feitas[etapas[rIdx].id] && rIdx > maxReachedIdx) maxReachedIdx = rIdx;
      }

      var corAtiva = corParaMissao(
        missoesMap.get(etapas[activeIdx].missao),
        missaoIdxMap.get(etapas[activeIdx].missao) || 0
      );
      var corTrilha = estilo === 'curva'
        ? corEspectralPlanck(nodePts[activeIdx].t)
        : corAtiva.css;

      var progressTrackSvg =
        '<path id="' + uid + '-prog-glow" d="' + fullPathD + '" fill="none" stroke="' + corTrilha + '" stroke-width="6.5" stroke-linecap="round" opacity="0.16"/>' +
        '<path id="' + uid + '-prog-main" d="' + fullPathD + '" fill="none" stroke="' + corTrilha + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path id="' + uid + '-prog-pulse" d="' + fullPathD + '" fill="none" stroke="' + corTrilha + '" stroke-width="3.2" stroke-linecap="round" filter="url(#' + uid + '-glow)" opacity="0.88"/>';

      var fxLayerSvg = '<g id="' + uid + '-fx" pointer-events="none"></g>';

      var compacto = etapas.length >= 11;
      var nodeR = compacto ? 14 : 16;
      var maxPorLinha = compacto ? 16 : 20;
      var fontLabel = compacto ? 8.3 : 9.1;
      var lineH = compacto ? 10.2 : 11.2;

      var nodesSvg = etapas.map(function (et, idx) {
        var p = nodePts[idx];
        var mObj = missoesMap.get(et.missao);
        var mIdx = missaoIdxMap.get(et.missao) || 0;
        var cor = corParaMissao(mObj, mIdx);
        var feita = !!feitas[et.id];
        var ativa = et.id === cfg.etapaAtivaId;
        var selecionada = et.id === st.selecionadaId;
        var temNota = !!(notas[et.id] && String(notas[et.id]).trim());

        var embaixo;
        if (p.y < 114) {
          embaixo = true;
        } else if (p.y > H - 85) {
          embaixo = false;
        } else {
          embaixo = (idx % 2 === 0);
        }
        var linhasTitulo = quebrarLinhas(et.titulo, maxPorLinha, 3);
        var ly = embaixo
          ? (p.y + nodeR + 16)
          : ((p.y - nodeR - 11) - (linhasTitulo.length - 1) * lineH);
        var tspansTitulo = linhasTitulo.map(function (linha, li) {
          return '<tspan x="' + p.x.toFixed(1) + '" dy="' + (li === 0 ? '0' : lineH.toFixed(1)) + '">' + formatarSvg(linha) + '</tspan>';
        }).join('');

        var fillCircle = feita ? cor.css : 'var(--bg-card, #141b26)';
        var strokeCircle = feita ? cor.css : (ativa ? cor.css : 'var(--borda-forte, rgba(226, 232, 240, 0.24))');

        var innerSvg = feita
          ? '<path d="M ' + (p.x - 4.8).toFixed(1) + ' ' + (p.y + 0.4).toFixed(1) + ' L ' + (p.x - 1.3).toFixed(1) + ' ' + (p.y + 4).toFixed(1) + ' L ' + (p.x + 5.2).toFixed(1) + ' ' + (p.y - 3.6).toFixed(1) + '" fill="none" stroke="var(--bg, #0c1017)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
          : '<text x="' + p.x.toFixed(1) + '" y="' + (p.y + 3.5).toFixed(1) + '" text-anchor="middle" fill="' + (ativa ? cor.css : 'var(--muted, #7c889b)') + '" font-family="\'JetBrains Mono\', monospace" font-size="' + (compacto ? '9.5' : '10.5') + '" font-weight="600">' + esc(codigos[idx]) + '</text>';

        var reticleSvg = '';
        if (ativa) {
          var rr = nodeR + 7;
          var tagY = embaixo ? (p.y - nodeR - 14) : (p.y + nodeR + 22);
          reticleSvg =
            '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + rr + '" fill="none" stroke="' + cor.css + '" stroke-width="1.2" opacity="0.65"/>' +
            '<line x1="' + (p.x - rr - 4).toFixed(1) + '" y1="' + p.y.toFixed(1) + '" x2="' + (p.x - rr + 2).toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="' + cor.css + '" stroke-width="1.2"/>' +
            '<line x1="' + (p.x + rr - 2).toFixed(1) + '" y1="' + p.y.toFixed(1) + '" x2="' + (p.x + rr + 4).toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="' + cor.css + '" stroke-width="1.2"/>' +
            '<text x="' + p.x.toFixed(1) + '" y="' + tagY.toFixed(1) + '" text-anchor="middle" fill="' + cor.css + '" font-family="\'JetBrains Mono\', monospace" font-size="8.5" font-weight="600" letter-spacing="0.06em">ATUAL</text>';
        }

        var notaBadgeSvg = temNota
          ? '<circle cx="' + (p.x + nodeR * 0.78).toFixed(1) + '" cy="' + (p.y - nodeR * 0.78).toFixed(1) + '" r="3.8" fill="var(--accent, #6cb4ee)" stroke="var(--me-svg-bg)" stroke-width="1.4"><title>Anotação registrada</title></circle>'
          : '';

        return '<g class="me-node ' + (selecionada ? 'selecionado' : '') + '" data-me-select="' + esc(et.id) + '" tabindex="0" role="button" aria-label="Etapa ' + esc(codigos[idx]) + ': ' + esc(et.titulo) + '">' +
          reticleSvg +
          '<circle class="me-sel-ring" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + (nodeR + 5) + '" fill="none" stroke="' + cor.css + '" stroke-width="1.3" stroke-dasharray="3 3"/>' +
          '<circle class="me-ring" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + nodeR + '" fill="' + fillCircle + '" stroke="' + strokeCircle + '" stroke-width="' + (ativa || selecionada ? '2.3' : '1.6') + '"/>' +
          innerSvg +
          notaBadgeSvg +
          '<text x="' + p.x.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" fill="' + (selecionada ? 'var(--txt, #f1efe9)' : 'var(--txt-2, #b6c0cf)') + '" font-family="\'Plus Jakarta Sans\', sans-serif" font-size="' + fontLabel + '" font-weight="' + (selecionada || ativa ? '600' : '500') + '">' + tspansTitulo + '</text>' +
        '</g>';
      }).join('');

      var mobileHtml = etapas.map(function (et, idx) {
        var mObj = missoesMap.get(et.missao);
        var cor = corParaMissao(mObj, missaoIdxMap.get(et.missao) || 0);
        var feita = !!feitas[et.id];
        var ativa = et.id === cfg.etapaAtivaId;
        var sel = et.id === st.selecionadaId;
        var dotStyle = feita
          ? 'background:' + cor.css + ';border-color:' + cor.css + ';color:var(--bg, #0c1017);'
          : (ativa ? 'border-color:' + cor.css + ';color:' + cor.css + ';' : '');
        return '<button type="button" class="me-mstep ' + (sel ? 'selecionado' : '') + '" data-me-select="' + esc(et.id) + '">' +
          '<div class="me-mstep__rail">' +
            '<span class="me-mstep__dot" style="' + dotStyle + '">' + (feita ? '✓' : esc(codigos[idx])) + '</span>' +
            '<span class="me-mstep__line"></span>' +
          '</div>' +
          '<div>' +
            '<div class="me-mstep__kicker">' + formatarHtml(et.tag || ('Etapa ' + et.missao + ' · Atividade ' + codigos[idx])) + '</div>' +
            '<div class="me-mstep__title">' + formatarHtml(et.titulo) + '</div>' +
          '</div>' +
          '<span class="me-status ' + (feita ? 'ok' : (ativa ? 'ativa' : '')) + '">' + (feita ? 'Concluída' : (ativa ? 'Atual' : 'Pendente')) + '</span>' +
        '</button>';
      }).join('');

      /* --- Cartão de Inspeção da Etapa Selecionada --- */
      var selIdx = etapas.findIndex(function (e) { return e.id === st.selecionadaId; });
      if (selIdx < 0) selIdx = 0;
      var etSel = etapas[selIdx];
      var mSel = missoesMap.get(etSel.missao);
      var corSel = corParaMissao(mSel, missaoIdxMap.get(etSel.missao) || 0);
      var selFeita = !!feitas[etSel.id];
      var selAtiva = etSel.id === cfg.etapaAtivaId;
      var selNota = String(notas[etSel.id] || '').trim();
      var tagTexto = etSel.tag || ('Etapa ' + etSel.missao + (mSel ? ' — ' + mSel.titulo : '') + ' · Atividade ' + codigos[selIdx]);

      var acoesTopoHtml = '<div class="me-btn-group">';
      if (typeof cfg.aoEditarNota === 'function') {
        acoesTopoHtml +=
          '<button type="button" class="me-btn" data-me-nota="' + esc(etSel.id) + '">' +
            (selNota ? 'Editar nota' : 'Anotar') +
          '</button>';
      }
      if (typeof cfg.aoAlternarConcluida === 'function') {
        acoesTopoHtml +=
          '<button type="button" class="me-btn ' + (selFeita ? 'me-btn--ok' : '') + '" data-me-toggle-done="' + esc(etSel.id) + '">' +
            (selFeita ? '✓ Concluída' : 'Marcar concluída') +
          '</button>';
      }
      if (typeof cfg.aoClicarEtapa === 'function') {
        acoesTopoHtml +=
          '<button type="button" class="me-btn me-btn--pri" data-me-abrir="' + esc(etSel.id) + '">' +
            (selAtiva ? 'Abrir atividade atual' : (selFeita ? 'Rever atividade' : 'Ir para esta atividade')) +
          '</button>';
      }
      acoesTopoHtml += '</div>';

      var inspectHtml =
        '<section class="me-inspect" style="border-left-color:' + (selFeita ? 'var(--ok-txt, #86efac)' : corSel.css) + '" aria-label="Detalhes da atividade selecionada">' +
          '<div class="me-inspect__top">' +
            '<div>' +
              '<div class="me-inspect__badges">' +
                '<span class="me-tag" style="color:' + corSel.css + '">' + formatarHtml(tagTexto) + '</span>' +
                '<span class="me-status ' + (selFeita ? 'ok' : (selAtiva ? 'ativa' : '')) + '">' + (selFeita ? 'Concluída' : (selAtiva ? 'Atividade atual' : 'Pendente')) + '</span>' +
              '</div>' +
              '<h2 class="me-inspect__title">' + formatarHtml(etSel.titulo) + '</h2>' +
            '</div>' +
            acoesTopoHtml +
          '</div>' +
          (etSel.investigar ? '<p class="me-inspect__prompt"><strong>O que investigar:</strong> ' + formatarHtml(etSel.investigar) + '</p>' : '') +
          '<div class="me-note-preview">' +
            '<span class="me-note-lbl">Anotação no Diário de Bordo</span>' +
            (selNota ? esc(selNota) : '<span class="me-note-empty">Nenhuma observação registrada nesta atividade ainda.</span>') +
          '</div>' +
          '<div class="me-inspect__foot">' +
            '<div class="me-btn-group">' +
              '<button type="button" class="me-btn" data-me-nav="' + (selIdx > 0 ? esc(etapas[selIdx - 1].id) : '') + '" ' + (selIdx === 0 ? 'disabled' : '') + '>' +
                '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>' +
                'Anterior' +
              '</button>' +
              '<button type="button" class="me-btn" data-me-nav="' + (selIdx < etapas.length - 1 ? esc(etapas[selIdx + 1].id) : '') + '" ' + (selIdx === etapas.length - 1 ? 'disabled' : '') + '>' +
                'Próxima' +
                '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>' +
              '</button>' +
            '</div>' +
            '<span class="me-diario-group__sub">Atividade ' + (selIdx + 1) + ' de ' + etapas.length + '</span>' +
          '</div>' +
        '</section>';

      corpoHtml =
        '<div class="me-stage">' +
          '<svg class="me-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Mapa visual da trajetória com ' + etapas.length + ' etapas">' +
            defsSvg +
            fundoSvg +
            bracketsSvg +
            baseTrackSvg +
            progressTrackSvg +
            nodesSvg +
            fxLayerSvg +
          '</svg>' +
        '</div>' +
        '<div class="me-mobile-timeline">' + mobileHtml + '</div>' +
        inspectHtml;

      animConfig = {
        uid: uid,
        estilo: estilo,
        corBase: corAtiva.css,
        nodePts: nodePts,
        activeIdx: activeIdx,
        maxReachedIdx: maxReachedIdx,
        prevActiveIdx: st.ultimaAtivaIdx
      };
      st.ultimaAtivaIdx = activeIdx;

    } else {
      /* --- Visão Diário de Bordo --- */
      var gruposHtml = grupos.map(function (g) {
        var itensHtml = g.idxs.map(function (idx) {
          var et = etapas[idx];
          var feita = !!feitas[et.id];
          var nota = String(notas[et.id] || '').trim();
          return '<div class="me-diario-item ' + (feita ? 'ok' : '') + '">' +
            '<div class="me-diario-item__top">' +
              '<span class="me-diario-item__name">' + esc(codigos[idx]) + ' · ' + formatarHtml(et.titulo) + '</span>' +
              '<div class="me-btn-group">' +
                '<span class="me-status ' + (feita ? 'ok' : '') + '">' + (feita ? 'Concluída' : 'Pendente') + '</span>' +
                (typeof cfg.aoEditarNota === 'function' ? '<button type="button" class="me-btn" data-me-nota="' + esc(et.id) + '">' + (nota ? 'Editar nota' : 'Anotar') + '</button>' : '') +
                (typeof cfg.aoClicarEtapa === 'function' ? '<button type="button" class="me-btn" data-me-abrir="' + esc(et.id) + '">Ir à atividade</button>' : '') +
              '</div>' +
            '</div>' +
            (et.investigar ? '<p class="me-diario-item__q">' + formatarHtml(et.investigar) + '</p>' : '') +
            '<p class="me-diario-item__note">' + (nota ? esc(nota) : '<span class="me-note-empty">Nenhuma anotação registrada nesta atividade.</span>') + '</p>' +
          '</div>';
        }).join('');

        return '<div class="me-diario-group">' +
          '<div class="me-diario-group__head">' +
            '<h3 class="me-diario-group__title">Etapa ' + esc(g.missao.id) + ' — ' + formatarHtml(g.missao.titulo) + '</h3>' +
            '<span class="me-diario-group__sub">' + g.feitas + ' de ' + g.total + ' concluídas</span>' +
          '</div>' +
          itensHtml +
        '</div>';
      }).join('');

      corpoHtml = '<div class="me-diario-list">' + gruposHtml + '</div>';
    }

    container.innerHTML = '<div class="me-root">' + toolbarHtml + corpoHtml + '</div>';

    // Suporte automático ao MathJax caso alguma simulação envie LaTeX ($...$)
    if (global.MathJax && typeof global.MathJax.typesetPromise === 'function') {
      global.MathJax.typesetPromise([container]).catch(function () {});
    }

    // Inicia efeitos físicos da trajetória na visão Mapa
    if (st.visao === 'mapa' && animConfig) {
      iniciarAnimacaoTrilha(container, st, animConfig);
    }

    /* --- Eventos Delegados --- */
    container.onclick = function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      var btnView = target.closest('[data-me-view]');
      if (btnView) {
        st.visao = btnView.getAttribute('data-me-view');
        renderizar(container, cfg);
        return;
      }

      var btnSelect = target.closest('[data-me-select]');
      if (btnSelect) {
        var idSel = btnSelect.getAttribute('data-me-select');
        if (idSel) {
          st.selecionadaId = idSel;
          renderizar(container, cfg);
        }
        return;
      }

      var btnNav = target.closest('[data-me-nav]');
      if (btnNav && !btnNav.disabled) {
        var idNav = btnNav.getAttribute('data-me-nav');
        if (idNav) {
          st.selecionadaId = idNav;
          renderizar(container, cfg);
        }
        return;
      }

      var btnAbrir = target.closest('[data-me-abrir]');
      if (btnAbrir) {
        var idAbrir = btnAbrir.getAttribute('data-me-abrir');
        if (idAbrir && typeof cfg.aoClicarEtapa === 'function') {
          cfg.aoClicarEtapa(idAbrir);
        }
        return;
      }

      var btnNota = target.closest('[data-me-nota]');
      if (btnNota) {
        var idNota = btnNota.getAttribute('data-me-nota');
        if (idNota && typeof cfg.aoEditarNota === 'function') {
          cfg.aoEditarNota(idNota);
        }
        return;
      }

      var btnDone = target.closest('[data-me-toggle-done]');
      if (btnDone) {
        var idDone = btnDone.getAttribute('data-me-toggle-done');
        if (idDone && typeof cfg.aoAlternarConcluida === 'function') {
          cfg.aoAlternarConcluida(idDone);
        }
      }
    };

    container.onkeydown = function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var node = ev.target && ev.target.closest ? ev.target.closest('.me-node[data-me-select]') : null;
      if (!node) return;
      ev.preventDefault();
      var idSel = node.getAttribute('data-me-select');
      if (idSel) {
        st.selecionadaId = idSel;
        renderizar(container, cfg);
      }
    };
  }

  /* =========================================================================
     6. MOTOR DE ANIMAÇÃO FÍSICA SVG (getPointAtLength + requestAnimationFrame)
     ========================================================================= */
  function iniciarAnimacaoTrilha(container, st, ac) {
    var svgNS = 'http://www.w3.org/2000/svg';
    var fullPath = container.querySelector('#' + ac.uid + '-full');
    var progGlow = container.querySelector('#' + ac.uid + '-prog-glow');
    var progMain = container.querySelector('#' + ac.uid + '-prog-main');
    var progPulse = container.querySelector('#' + ac.uid + '-prog-pulse');
    var fxLayer = container.querySelector('#' + ac.uid + '-fx');
    if (!fullPath || !fxLayer || typeof fullPath.getTotalLength !== 'function') return;

    var totalSvgLen = fullPath.getTotalLength();
    if (totalSvgLen <= 0) return;

    var totalAmostraLen = Math.max(1, ac.nodePts[ac.nodePts.length - 1].s);
    var distParaIdx = function (idx) {
      var clamped = Math.max(0, Math.min(ac.nodePts.length - 1, idx));
      return (ac.nodePts[clamped].s / totalAmostraLen) * totalSvgLen;
    };

    var targetDist = distParaIdx(ac.activeIdx);
    var maxReachedDist = distParaIdx(ac.maxReachedIdx);
    var deveViajar = (ac.prevActiveIdx >= 0 && ac.prevActiveIdx !== ac.activeIdx);
    var startDist = deveViajar ? distParaIdx(ac.prevActiveIdx) : targetDist;

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) deveViajar = false;

    var criarEl = function (tag, attrs) {
      var el = document.createElementNS(svgNS, tag);
      for (var k in attrs) el.setAttribute(k, attrs[k]);
      return el;
    };

    // Cauda luminosa (fósforo no 'feixe', rastro suave na 'onda' e espectral na 'curva')
    var trailNodes = [];
    var trailCount = ac.estilo === 'onda' ? 4 : 7;
    for (var i = 0; i < trailCount; i++) {
      var tc = criarEl('circle', {
        r: (4.6 - i * 0.5).toFixed(1),
        fill: ac.corBase,
        opacity: '0'
      });
      fxLayer.appendChild(tc);
      trailNodes.push(tc);
    }

    // Anéis concêntricos (ripples) exclusivos do estilo 'onda'
    var ripples = [];
    if (ac.estilo === 'onda') {
      for (var rp = 0; rp < 3; rp++) {
        var rEl = criarEl('circle', {
          r: '6',
          fill: 'none',
          stroke: ac.corBase,
          'stroke-width': '1.4',
          opacity: '0'
        });
        fxLayer.appendChild(rEl);
        ripples.push({ el: rEl, phase: rp / 3 });
      }
    }

    // Halo e núcleo da partícula
    var haloEl = criarEl('circle', {
      r: '9',
      fill: ac.corBase,
      opacity: '0.26',
      filter: 'url(#' + ac.uid + '-glow)'
    });
    var coreEl = criarEl('circle', {
      r: '4.4',
      fill: '#ffffff',
      stroke: ac.corBase,
      'stroke-width': '2',
      filter: 'url(#' + ac.uid + '-glow)'
    });
    fxLayer.appendChild(haloEl);
    fxLayer.appendChild(coreEl);

    // Onda de choque dupla ao destravar a nova etapa
    var dispararOndaDeChoque = function (pt, cor) {
      var outer = criarEl('circle', {
        cx: pt.x.toFixed(1),
        cy: pt.y.toFixed(1),
        r: '14',
        fill: 'none',
        stroke: cor,
        class: 'me-shock-outer'
      });
      var inner = criarEl('circle', {
        cx: pt.x.toFixed(1),
        cy: pt.y.toFixed(1),
        r: '10',
        fill: 'none',
        stroke: '#ffffff',
        class: 'me-shock-inner'
      });
      fxLayer.appendChild(outer);
      fxLayer.appendChild(inner);
      setTimeout(function () {
        if (outer.parentNode) outer.parentNode.removeChild(outer);
        if (inner.parentNode) inner.parentNode.removeChild(inner);
      }, 850);
    };

    var aplicarComprimentoTrilha = function (lenVisivel) {
      var v = Math.max(0, Math.min(totalSvgLen, lenVisivel));
      var dash = v.toFixed(1) + ' ' + (totalSvgLen + 20).toFixed(1);
      progGlow.setAttribute('stroke-dasharray', dash);
      progMain.setAttribute('stroke-dasharray', dash);
      progPulse.setAttribute('opacity', v <= 1 ? '0' : '0.88');
    };

    var travelStart = performance.now();
    var travelDur = 920;
    var shockFired = false;
    var historicoPts = [];

    function tick(now) {
      if (!document.body.contains(fullPath)) {
        pararAnimacao(st);
        return;
      }

      var curDist = targetDist;
      var viajando = false;

      if (deveViajar) {
        var elapsed = now - travelStart;
        var u = Math.min(1, elapsed / travelDur);
        var eased = easeInOutCubic(u);
        curDist = startDist + (targetDist - startDist) * eased;
        viajando = u < 1;

        var trilhaAtual = Math.max(Math.min(startDist, maxReachedDist), curDist);
        aplicarComprimentoTrilha(trilhaAtual);

        if (u >= 1 && !shockFired) {
          shockFired = true;
          var ptDest = fullPath.getPointAtLength(targetDist);
          var corDest = ac.estilo === 'curva'
            ? corEspectralPlanck(targetDist / totalSvgLen)
            : ac.corBase;
          dispararOndaDeChoque(ptDest, corDest);
          aplicarComprimentoTrilha(maxReachedDist);
        }
      } else {
        aplicarComprimentoTrilha(maxReachedDist);
      }

      // Pulso contínuo de energia percorrendo o trecho concluído
      if (maxReachedDist > 12 && !reducedMotion) {
        var pulseLen = Math.min(44, maxReachedDist * 0.25);
        var ciclo = ((now * 0.00042) % 1);
        var posPulso = ciclo * (maxReachedDist + pulseLen) - pulseLen;
        progPulse.setAttribute('stroke-dasharray', pulseLen.toFixed(1) + ' ' + (totalSvgLen + 40).toFixed(1));
        progPulse.setAttribute('stroke-dashoffset', (-posPulso).toFixed(1));
      } else {
        progPulse.setAttribute('opacity', '0');
      }

      var tNorm = curDist / totalSvgLen;
      var pt = fullPath.getPointAtLength(curDist);
      var breath = Math.sin(now * 0.0045);

      var corAtual = ac.estilo === 'curva' ? corEspectralPlanck(tNorm) : ac.corBase;
      if (ac.estilo === 'curva') {
        progGlow.setAttribute('stroke', corAtual);
        progMain.setAttribute('stroke', corAtual);
        progPulse.setAttribute('stroke', corAtual);
      }

      var ventreBoost = ac.estilo === 'onda' ? Math.abs(Math.sin(tNorm * Math.PI * 2.5)) : 0;
      var px = pt.x;
      var py = pt.y + (viajando ? 0 : breath * 1.4);

      haloEl.setAttribute('cx', px.toFixed(1));
      haloEl.setAttribute('cy', py.toFixed(1));
      haloEl.setAttribute('fill', corAtual);
      haloEl.setAttribute('r', (8.5 + breath * 1.6 + ventreBoost * 3.2 + (viajando ? 2.5 : 0)).toFixed(1));
      haloEl.setAttribute('opacity', (0.24 + ventreBoost * 0.22 + (viajando ? 0.14 : 0)).toFixed(2));

      coreEl.setAttribute('cx', px.toFixed(1));
      coreEl.setAttribute('cy', py.toFixed(1));
      coreEl.setAttribute('stroke', corAtual);
      coreEl.setAttribute('r', (4.1 + ventreBoost * 0.9 + (viajando ? 0.6 : 0)).toFixed(1));

      if (viajando) {
        historicoPts.unshift({ x: px, y: py, cor: corAtual });
        if (historicoPts.length > trailCount * 2) historicoPts.pop();
      } else if (historicoPts.length) {
        historicoPts.pop();
      }

      for (var j = 0; j < trailNodes.length; j++) {
        var hPt = historicoPts[j * 2];
        if (hPt) {
          var fracFade = 1 - (j / trailNodes.length);
          trailNodes[j].setAttribute('cx', hPt.x.toFixed(1));
          trailNodes[j].setAttribute('cy', hPt.y.toFixed(1));
          trailNodes[j].setAttribute('fill', hPt.cor);
          trailNodes[j].setAttribute('opacity', (fracFade * (ac.estilo === 'feixe' ? 0.72 : 0.52)).toFixed(2));
        } else {
          trailNodes[j].setAttribute('opacity', '0');
        }
      }

      if (ac.estilo === 'onda' && !reducedMotion) {
        for (var r = 0; r < ripples.length; r++) {
          var rpObj = ripples[r];
          var pCiclo = ((now * (viajando ? 0.0014 : 0.00055)) + rpObj.phase) % 1;
          var raio = 6 + pCiclo * (viajando ? 22 : 17);
          var op = (1 - pCiclo) * (0.45 + ventreBoost * 0.35);
          rpObj.el.setAttribute('cx', px.toFixed(1));
          rpObj.el.setAttribute('cy', py.toFixed(1));
          rpObj.el.setAttribute('r', raio.toFixed(1));
          rpObj.el.setAttribute('opacity', op.toFixed(2));
        }
      }

      if (!reducedMotion) {
        st.rafId = requestAnimationFrame(tick);
      }
    }

    tick(performance.now());
  }

  // Inicializa estilos ao carregar o script
  injetarEstilos();

  // Expõe API global
  global.MapaExpedicao = {
    renderizar: renderizar
  };
})(window);