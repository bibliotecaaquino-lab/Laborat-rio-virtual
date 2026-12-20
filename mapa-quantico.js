/**
 * mapa-quantico.js (v1.1 — Mapa Quântico Interativo estilo Overworld)
 * Componente reutilizável de Mapa de Mundos para os Minigames do
 * Laboratório Virtual de Estrutura da Matéria (FCT Unesp · Presidente Prudente).
 *
 * Semelhante ao mapa-expedicao.js, mas dedicado aos Minigames com progressão
 * por Mundos desbloqueáveis (estilo Overworld) e cenários SVG temáticos por experimento.
 *
 * API:
 *   MapaQuantico.renderizar(alvo, opcoes)
 *     alvo: seletor CSS ou elemento DOM
 *     opcoes: {
 *       tema: 'thomson' | 'millikan' | 'rutherford' | 'fotoeletrico' | 'bohr',
 *       titulo: string,
 *       subtitulo?: string,
 *       mundos: [{ id, kicker, titulo, subtitulo, icone, cor, missoes: [...] }],
 *       estadoMundos: [{ desbloqueado, concluido, feitas, total }],
 *       mundoAtivoIdx: number,
 *       recemDesbloqueadoIdx?: number,
 *       urlSimulador?: string,
 *       aoEntrarMundo: (mundoIdx) => void,
 *       aoAbrirTour?: () => void,
 *       aoReiniciar?: () => void
 *     }
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'mapa-quantico-styles-v1-1';
  var uidCounter = 0;

  var CORES = {
    accent: { css: 'var(--accent, #6cb4ee)', hex: '#6cb4ee', soft: 'var(--accent-soft, rgba(108,180,238,0.14))', borda: 'var(--accent-borda, rgba(108,180,238,0.38))' },
    ouro:   { css: 'var(--ouro, #e5a93c)',   hex: '#e5a93c', soft: 'var(--ouro-soft, rgba(229,169,60,0.14))',   borda: 'var(--ouro-borda, rgba(229,169,60,0.38))' },
    mag:    { css: 'var(--mag, #c084fc)',    hex: '#c084fc', soft: 'var(--mag-soft, rgba(192,132,252,0.14))',   borda: 'var(--mag-borda, rgba(192,132,252,0.38))' }
  };

  /* =========================================================================
     1. ESTILOS ESCOPADOS (.mq-*) — SINCRONIZADOS COM TEMA ESCURO E CLARO
     ========================================================================= */
  function injetarEstilos() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.mq-card {',
      '  --mq-canvas-bg: #0a101a;',
      '  --mq-grid: rgba(148, 163, 184, 0.06);',
      '  --mq-locked-fill: #151e2c;',
      '  --mq-locked-stroke: rgba(148, 163, 184, 0.28);',
      '  --mq-locked-txt: #64748b;',
      '  --mq-island-base: rgba(15, 23, 36, 0.85);',
      '  background: var(--bg-card, #141b26);',
      '  border: 1px solid var(--borda-forte, rgba(226,232,240,0.16));',
      '  border-radius: 16px;',
      '  padding: 16px 18px 18px;',
      '  box-shadow: var(--sombra-card, 0 8px 24px rgba(0,0,0,0.28));',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 14px;',
      '}',
      '[data-tema="claro"] .mq-card {',
      '  --mq-canvas-bg: #f3efe6;',
      '  --mq-grid: rgba(24, 38, 58, 0.065);',
      '  --mq-locked-fill: #e7e2d7;',
      '  --mq-locked-stroke: rgba(24, 38, 58, 0.24);',
      '  --mq-locked-txt: #7a8596;',
      '  --mq-island-base: rgba(255, 253, 249, 0.92);',
      '}',

      '.mq-topo {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  flex-wrap: wrap;',
      '}',
      '.mq-topo__titulos { display: flex; flex-direction: column; gap: 2px; }',
      '.mq-kicker {',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.68rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.1em;',
      '  text-transform: uppercase;',
      '  color: var(--accent, #6cb4ee);',
      '}',
      '.mq-titulo {',
      '  margin: 0;',
      '  font-family: "Newsreader", Georgia, serif;',
      '  font-size: clamp(1.22rem, 2.3vw, 1.52rem);',
      '  font-weight: 500;',
      '  line-height: 1.2;',
      '  color: var(--txt, #f1efe9);',
      '}',
      '.mq-topo__acoes {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.mq-btn-mini {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 6px 11px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--borda-forte, rgba(226,232,240,0.18));',
      '  background: var(--bg-item, rgba(12,16,23,0.55));',
      '  color: var(--txt-2, #b6c0cf);',
      '  text-decoration: none;',
      '  font-family: inherit;',
      '  font-size: 0.76rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;',
      '}',
      '.mq-btn-mini:hover { border-color: var(--accent-borda); color: var(--txt); }',

      /* Palco SVG do Overworld */
      '.mq-stage {',
      '  position: relative;',
      '  width: 100%;',
      '  border-radius: 14px;',
      '  background: var(--mq-canvas-bg);',
      '  border: 1px solid var(--borda, rgba(226,232,240,0.12));',
      '  overflow: hidden;',
      '}',
      '.mq-svg {',
      '  display: block;',
      '  width: 100%;',
      '  height: auto;',
      '  user-select: none;',
      '}',

      /* Interatividade dos Portais/Ilhas (NUNCA misturar CSS transform no mesmo <g> que tem atributo SVG transform) */
      '.mq-island { outline: none; }',
      '.mq-island.desbloqueado { cursor: pointer; }',
      '.mq-island.bloqueado { cursor: not-allowed; }',
      '.mq-portal-inner {',
      '  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);',
      '  transform-origin: 0px 0px;',
      '}',
      '.mq-island.desbloqueado:hover .mq-portal-inner,',
      '.mq-island.desbloqueado:focus-visible .mq-portal-inner {',
      '  transform: scale(1.07);',
      '}',

      /* Animações estilo Overworld (todas em grupos internos sem atributo SVG transform) */
      '@keyframes mqFlow { to { stroke-dashoffset: -28; } }',
      '.mq-bridge-active { animation: mqFlow 2.2s linear infinite; }',

      '@keyframes mqBridgeUnlock {',
      '  0% { stroke-dashoffset: 380; opacity: 0.35; }',
      '  100% { stroke-dashoffset: 0; opacity: 1; }',
      '}',
      '.mq-bridge-unlock { stroke-dasharray: 380; animation: mqBridgeUnlock 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards; }',

      '@keyframes mqFloat {',
      '  0%, 100% { transform: translateY(0px); }',
      '  50% { transform: translateY(-6px); }',
      '}',
      '.mq-marker-inner { animation: mqFloat 2.1s ease-in-out infinite; pointer-events: none; }',

      '@keyframes mqPulseRing {',
      '  0% { transform: scale(1); opacity: 0.85; stroke-width: 3; }',
      '  100% { transform: scale(1.52); opacity: 0; stroke-width: 0.6; }',
      '}',
      '.mq-pulse-ring { transform-origin: 0px 0px; animation: mqPulseRing 2s ease-out infinite; pointer-events: none; }',

      '@keyframes mqUnlockShock {',
      '  0% { transform: scale(0.85); opacity: 1; stroke-width: 5; }',
      '  100% { transform: scale(2.05); opacity: 0; stroke-width: 0.5; }',
      '}',
      '.mq-unlock-shock { transform-origin: 0px 0px; animation: mqUnlockShock 1.15s cubic-bezier(0.16, 1, 0.3, 1) forwards; pointer-events: none; }',

      '@keyframes mqShake {',
      '  0%, 100% { transform: translateX(0); }',
      '  25% { transform: translateX(-5px); }',
      '  75% { transform: translateX(5px); }',
      '}',
      '.mq-shake { animation: mqShake 0.28s ease; }',

      /* Cartões de resumo dos 3 Mundos abaixo do SVG */
      '.mq-cards-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 10px;',
      '}',
      '.mq-mcard {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '  padding: 12px 13px;',
      '  border-radius: 12px;',
      '  border: 1px solid var(--borda, rgba(226,232,240,0.11));',
      '  background: var(--bg-elevado, #121822);',
      '  text-align: left;',
      '  font-family: inherit;',
      '  color: var(--txt, #f1efe9);',
      '  cursor: pointer;',
      '  transition: border-color 0.16s ease, transform 0.14s ease, background 0.16s ease;',
      '}',
      '.mq-mcard:hover:not(:disabled) {',
      '  border-color: var(--mc-borda);',
      '  transform: translateY(-2px);',
      '}',
      '.mq-mcard.atual {',
      '  border-color: var(--mc-cor);',
      '  background: var(--mc-soft);',
      '}',
      '.mq-mcard.concluido {',
      '  border-color: var(--ok-borda, rgba(74,222,128,0.34));',
      '}',
      '.mq-mcard:disabled {',
      '  opacity: 0.52;',
      '  cursor: not-allowed;',
      '  transform: none;',
      '}',
      '.mq-mcard__top {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.65rem;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.06em;',
      '  color: var(--muted, #7c889b);',
      '}',
      '.mq-mcard__status {',
      '  padding: 2px 7px;',
      '  border-radius: 999px;',
      '  font-weight: 700;',
      '  font-size: 0.62rem;',
      '}',
      '.mq-mcard__status.ok { background: var(--ok-bg); color: var(--ok-txt); border: 1px solid var(--ok-borda); }',
      '.mq-mcard__status.open { background: var(--mc-soft); color: var(--mc-cor); border: 1px solid var(--mc-borda); }',
      '.mq-mcard__status.lock { background: var(--bg-item); color: var(--muted); border: 1px solid var(--borda); }',
      '.mq-mcard__nome { font-size: 0.92rem; font-weight: 700; line-height: 1.25; }',
      '.mq-mcard__sub { font-size: 0.76rem; color: var(--txt-2, #b6c0cf); line-height: 1.38; }',
      '.mq-mcard__cta {',
      '  margin-top: auto;',
      '  padding-top: 6px;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.72rem;',
      '  font-weight: 700;',
      '  color: var(--mc-cor);',
      '}',
      '.mq-mcard:disabled .mq-mcard__cta { color: var(--muted); }',

      '@media (max-width: 780px) {',
      '  .mq-cards-grid { grid-template-columns: 1fr; }',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  .mq-bridge-active, .mq-bridge-unlock, .mq-marker-inner, .mq-pulse-ring, .mq-unlock-shock { animation: none !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =========================================================================
     2. CENÁRIOS TEMÁTICOS DE FUNDO (1 BIOMA CIENTÍFICO POR EXPERIMENTO)
     ========================================================================= */
  function desenharCenarioTematico(tema) {
    var t = (tema || 'thomson').toLowerCase();

    if (t === 'thomson') {
      return [
        '<g opacity="0.55" pointer-events="none">',
        '  <rect x="44" y="64" width="872" height="248" rx="48" fill="none" stroke="rgba(108,180,238,0.14)" stroke-width="2" stroke-dasharray="6 8"/>',
        '  <line x1="92" y1="118" x2="258" y2="118" stroke="rgba(229,169,60,0.28)" stroke-width="4" stroke-linecap="round"/>',
        '  <line x1="92" y1="298" x2="258" y2="298" stroke="rgba(229,169,60,0.28)" stroke-width="4" stroke-linecap="round"/>',
        '  <line x1="125" y1="128" x2="125" y2="288" stroke="rgba(229,169,60,0.10)" stroke-dasharray="4 6"/>',
        '  <line x1="225" y1="128" x2="225" y2="288" stroke="rgba(229,169,60,0.10)" stroke-dasharray="4 6"/>',
        '  <circle cx="462" cy="156" r="102" fill="none" stroke="rgba(192,132,252,0.18)" stroke-width="6"/>',
        '  <circle cx="498" cy="172" r="114" fill="none" stroke="rgba(192,132,252,0.14)" stroke-width="4"/>',
        '  <line x1="874" y1="92" x2="874" y2="288" stroke="rgba(34,197,94,0.32)" stroke-width="4" stroke-linecap="round"/>',
        '  <circle cx="785" cy="212" r="88" fill="none" stroke="rgba(192,132,252,0.13)" stroke-dasharray="4 6"/>',
        '  <circle cx="785" cy="212" r="116" fill="none" stroke="rgba(108,180,238,0.09)" stroke-dasharray="2 8"/>',
        '</g>'
      ].join('');
    }

    if (t === 'millikan') {
      return [
        '<g opacity="0.55" pointer-events="none">',
        '  <line x1="70" y1="78" x2="890" y2="78" stroke="rgba(229,169,60,0.22)" stroke-width="5" stroke-linecap="round"/>',
        '  <line x1="70" y1="308" x2="890" y2="308" stroke="rgba(229,169,60,0.22)" stroke-width="5" stroke-linecap="round"/>',
        '  <circle cx="290" cy="128" r="8" fill="rgba(229,169,60,0.22)"/>',
        '  <circle cx="640" cy="256" r="11" fill="rgba(229,169,60,0.18)"/>',
        '  <circle cx="345" cy="268" r="6" fill="rgba(108,180,238,0.24)"/>',
        '</g>'
      ].join('');
    }

    if (t === 'rutherford') {
      return [
        '<g opacity="0.55" pointer-events="none">',
        '  <line x1="480" y1="44" x2="480" y2="342" stroke="rgba(229,169,60,0.34)" stroke-width="5"/>',
        '  <path d="M 80 120 Q 440 126 880 72" fill="none" stroke="rgba(108,180,238,0.16)" stroke-width="2" stroke-dasharray="5 6"/>',
        '  <path d="M 80 264 Q 440 258 880 314" fill="none" stroke="rgba(108,180,238,0.16)" stroke-width="2" stroke-dasharray="5 6"/>',
        '  <circle cx="480" cy="160" r="18" fill="rgba(229,169,60,0.18)" stroke="rgba(229,169,60,0.38)"/>',
        '</g>'
      ].join('');
    }

    if (t === 'fotoeletrico') {
      return [
        '<g opacity="0.55" pointer-events="none">',
        '  <rect x="76" y="72" width="14" height="244" rx="5" fill="rgba(108,180,238,0.22)"/>',
        '  <rect x="870" y="72" width="14" height="244" rx="5" fill="rgba(192,132,252,0.22)"/>',
        '  <path d="M 110 104 Q 130 88 150 104 T 190 104 T 230 104" fill="none" stroke="rgba(229,169,60,0.35)" stroke-width="2.5"/>',
        '  <path d="M 110 278 Q 130 262 150 278 T 190 278 T 230 278" fill="none" stroke="rgba(192,132,252,0.30)" stroke-width="2.5"/>',
        '</g>'
      ].join('');
    }

    return [
      '<g opacity="0.52" pointer-events="none">',
      '  <circle cx="480" cy="195" r="76" fill="none" stroke="rgba(108,180,238,0.16)" stroke-dasharray="4 6"/>',
      '  <circle cx="480" cy="195" r="142" fill="none" stroke="rgba(229,169,60,0.14)" stroke-dasharray="5 7"/>',
      '  <circle cx="480" cy="195" r="218" fill="none" stroke="rgba(192,132,252,0.12)" stroke-dasharray="6 8"/>',
      '</g>'
    ].join('');
  }

  /* =========================================================================
     3. COORDENADAS DAS ILHAS (SUPORTA 2 A 5 MUNDOS, PADRÃO 3 MUNDOS)
     ========================================================================= */
  function calcularPosicoesIlhas(n, W, H) {
    if (n === 3) {
      return [
        { x: 175, y: 214 },
        { x: 480, y: 158 },
        { x: 785, y: 214 }
      ];
    }
    var pts = [];
    var padX = 145;
    var span = W - padX * 2;
    for (var i = 0; i < n; i++) {
      var t = n === 1 ? 0.5 : i / (n - 1);
      pts.push({
        x: Math.round(padX + t * span),
        y: Math.round(i % 2 === 0 ? H * 0.56 : H * 0.40)
      });
    }
    return pts;
  }

  function pathPonte(a, b) {
    var mx = (a.x + b.x) / 2;
    return 'M ' + a.x + ' ' + a.y + ' C ' + mx + ' ' + a.y + ', ' + mx + ' ' + b.y + ', ' + b.x + ' ' + b.y;
  }

  var SVG_CADEADO =
    '<g transform="translate(-11,-13)">' +
    '  <path d="M4 11V8a7 7 0 0 1 14 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' +
    '  <rect x="2" y="11" width="18" height="14" rx="3.5" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="2.2"/>' +
    '  <circle cx="11" cy="18" r="2" fill="currentColor"/>' +
    '</g>';

  /* =========================================================================
     4. RENDERIZAÇÃO PRINCIPAL
     ========================================================================= */
  function renderizar(alvo, opcoes) {
    injetarEstilos();
    var host = typeof alvo === 'string' ? document.querySelector(alvo) : alvo;
    if (!host) return;

    var opt = Object.assign({
      tema: 'thomson',
      titulo: 'Mapa Quântico',
      subtitulo: '',
      mundos: [],
      estadoMundos: [],
      mundoAtivoIdx: 0,
      recemDesbloqueadoIdx: -1,
      urlSimulador: '',
      aoEntrarMundo: null,
      aoAbrirTour: null,
      aoReiniciar: null
    }, opcoes || {});

    uidCounter += 1;
    var patId = 'mqGridPat_' + uidCounter;
    var W = 960, H = 370;
    var pts = calcularPosicoesIlhas(opt.mundos.length, W, H);

    // 1. Pontes entre os Mundos
    var pontesSVG = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var d = pathPonte(pts[i], pts[i + 1]);
      var stProx = opt.estadoMundos[i + 1] || {};
      var corProx = (CORES[(opt.mundos[i + 1] || {}).cor] || CORES.accent).css;
      var recem = opt.recemDesbloqueadoIdx === (i + 1);

      pontesSVG.push(
        '<path d="' + d + '" fill="none" stroke="var(--mq-locked-stroke)" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 10" pointer-events="none"/>'
      );

      if (stProx.desbloqueado) {
        pontesSVG.push(
          '<path d="' + d + '" fill="none" stroke="' + corProx + '" stroke-width="6" stroke-linecap="round" opacity="0.28" pointer-events="none"/>' +
          '<path class="' + (recem ? 'mq-bridge-unlock' : 'mq-bridge-active') + '" d="' + d + '" fill="none" stroke="' + corProx + '" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="' + (recem ? '380' : '14 14') + '" pointer-events="none"/>'
        );
      }
    }

    // 2. Ilhas / Portais dos Mundos
    var ilhasSVG = opt.mundos.map(function (m, idx) {
      var pt = pts[idx];
      var st = opt.estadoMundos[idx] || { desbloqueado: idx === 0, concluido: false, feitas: 0, total: (m.missoes || []).length };
      var corObj = CORES[m.cor] || CORES.accent;
      var ehAtual = idx === opt.mundoAtivoIdx && st.desbloqueado;
      var recem = idx === opt.recemDesbloqueadoIdx;

      var fillPortal = st.concluido
        ? 'var(--ok-txt, #86efac)'
        : (st.desbloqueado ? 'var(--mq-island-base)' : 'var(--mq-locked-fill)');
      var strokePortal = st.concluido
        ? 'var(--ok-txt, #86efac)'
        : (st.desbloqueado ? corObj.css : 'var(--mq-locked-stroke)');
      var corIcone = st.concluido
        ? '#0c1017'
        : (st.desbloqueado ? corObj.css : 'var(--mq-locked-txt)');

      // Bolinhas de progresso das missões internas do mundo
      var totalMs = st.total || (m.missoes || []).length || 1;
      var dotsSVG = [];
      var dotSpacing = 14;
      var startX = pt.x - ((totalMs - 1) * dotSpacing) / 2;
      for (var dIdx = 0; dIdx < totalMs; dIdx++) {
        var feita = dIdx < (st.feitas || 0);
        dotsSVG.push(
          '<circle cx="' + (startX + dIdx * dotSpacing) + '" cy="' + (pt.y + 68) + '" r="4.2" ' +
          'fill="' + (feita ? (st.concluido ? 'var(--ok-txt, #86efac)' : corObj.css) : 'var(--mq-locked-fill)') + '" ' +
          'stroke="' + (st.desbloqueado ? strokePortal : 'var(--mq-locked-stroke)') + '" stroke-width="1.5"/>'
        );
      }

      // Marcador flutuante separado em <g transform> externo + <g class="mq-marker-inner"> interno
      var marcadorSVG = '';
      if (ehAtual) {
        var labelPill = st.concluido ? 'CONCLUÍDO' : (recem ? 'DESBLOQUEADO!' : 'PRÓXIMO MUNDO');
        marcadorSVG =
          '<g transform="translate(' + pt.x + ',' + (pt.y - 74) + ')" pointer-events="none">' +
          '  <g class="mq-marker-inner">' +
          '    <rect x="-60" y="-22" width="120" height="24" rx="12" fill="' + corObj.css + '"/>' +
          '    <polygon points="-6,2 6,2 0,10" fill="' + corObj.css + '"/>' +
          '    <text x="0" y="-6" text-anchor="middle" font-size="9.5" font-weight="800" font-family="JetBrains Mono, monospace" fill="#0c1017">' + labelPill + '</text>' +
          '  </g>' +
          '</g>';
      }

      var conteudoInterno = !st.desbloqueado
        ? '<g style="color:var(--mq-locked-txt)">' + SVG_CADEADO + '</g>'
        : '<text x="0" y="10" text-anchor="middle" font-size="30" font-weight="800" fill="' + corIcone + '">' + (st.concluido ? '✓' : (m.icone || (idx + 1))) + '</text>';

      return [
        '<g class="mq-island ' + (st.desbloqueado ? 'desbloqueado' : 'bloqueado') + '" data-midx="' + idx + '" tabindex="' + (st.desbloqueado ? '0' : '-1') + '" role="button" aria-label="Mundo ' + (idx + 1) + ': ' + m.titulo + (st.desbloqueado ? '' : ' (bloqueado)') + '">',
        // Base da ilha (plataforma elíptica estilo Overworld)
        '  <ellipse cx="' + pt.x + '" cy="' + (pt.y + 38) + '" rx="64" ry="18" fill="' + (st.desbloqueado ? corObj.soft : 'rgba(148,163,184,0.08)') + '" stroke="' + strokePortal + '" stroke-width="1.4" opacity="0.8"/>',
        // Portal posicionado no <g> externo; animações e hover acontecem em elementos filhos sem conflito de transform
        '  <g transform="translate(' + pt.x + ',' + pt.y + ')">',
        (recem ? '    <circle class="mq-unlock-shock" cx="0" cy="0" r="46" fill="none" stroke="' + corObj.css + '"/>' : ''),
        (ehAtual && !recem ? '    <circle class="mq-pulse-ring" cx="0" cy="0" r="46" fill="none" stroke="' + corObj.css + '"/>' : ''),
        '    <g class="mq-portal-inner">',
        '      <circle cx="0" cy="0" r="46" fill="' + fillPortal + '" stroke="' + strokePortal + '" stroke-width="' + (ehAtual ? 4 : 2.8) + '"/>',
        '      <circle cx="0" cy="0" r="38" fill="none" stroke="' + strokePortal + '" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"/>',
               conteudoInterno,
        '    </g>',
        '  </g>',
           dotsSVG.join(''),
        '  <text x="' + pt.x + '" y="' + (pt.y + 88) + '" text-anchor="middle" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="' + (st.desbloqueado ? corObj.css : 'var(--mq-locked-txt)') + '">MUNDO ' + (idx + 1) + ' · ' + (st.feitas || 0) + '/' + totalMs + '</text>',
        '  <text x="' + pt.x + '" y="' + (pt.y + 106) + '" text-anchor="middle" font-size="13.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif" fill="' + (st.desbloqueado ? 'var(--txt, #f1efe9)' : 'var(--mq-locked-txt)') + '">' + m.titulo + '</text>',
           marcadorSVG,
        '</g>'
      ].join('');
    }).join('');

    // 3. Cartões acessíveis abaixo do mapa
    var cardsHTML = opt.mundos.map(function (m, idx) {
      var st = opt.estadoMundos[idx] || { desbloqueado: idx === 0, concluido: false, feitas: 0, total: (m.missoes || []).length };
      var corObj = CORES[m.cor] || CORES.accent;
      var ehAtual = idx === opt.mundoAtivoIdx && st.desbloqueado && !st.concluido;
      var statusCls = st.concluido ? 'ok' : (st.desbloqueado ? 'open' : 'lock');
      var statusTxt = st.concluido ? '✓ Concluído' : (st.desbloqueado ? 'Liberado' : '🔒 Bloqueado');
      var ctaTxt = st.concluido
        ? '↻ Rejogar Mundo ' + (idx + 1)
        : (st.desbloqueado ? '▶ Entrar no Mundo ' + (idx + 1) + ' →' : 'Conclua o Mundo ' + idx + ' para abrir');

      return [
        '<button type="button" class="mq-mcard ' + (ehAtual ? 'atual ' : '') + (st.concluido ? 'concluido' : '') + '" data-midx="' + idx + '" ' + (!st.desbloqueado ? 'disabled' : '') + ' style="--mc-cor:' + corObj.css + ';--mc-soft:' + corObj.soft + ';--mc-borda:' + corObj.borda + '">',
        '  <div class="mq-mcard__top">',
        '    <span>' + (m.kicker || ('Mundo ' + (idx + 1))) + '</span>',
        '    <span class="mq-mcard__status ' + statusCls + '">' + statusTxt + '</span>',
        '  </div>',
        '  <div class="mq-mcard__nome">' + m.titulo + '</div>',
        '  <div class="mq-mcard__sub">' + (m.subtitulo || '') + '</div>',
        '  <div class="mq-mcard__cta">' + ctaTxt + '</div>',
        '</button>'
      ].join('');
    }).join('');

    var temTourNoTopo = !!document.getElementById('mg-btn-tour');
    var temResetNoTopo = !!document.getElementById('mg-btn-reiniciar');
    var acoesMapa = [];
    if (!temTourNoTopo) acoesMapa.push('<button type="button" class="mq-btn-mini" id="mg-btn-tour">🎓 Explicando o jogo</button>');
    if (opt.urlSimulador) acoesMapa.push('<a class="mq-btn-mini" href="' + opt.urlSimulador + '">🔬 Simulador</a>');
    if (!temResetNoTopo) acoesMapa.push('<button type="button" class="mq-btn-mini" id="mq-btn-reset" title="Reiniciar progresso dos mundos">↻ Reiniciar</button>');

    host.innerHTML = [
      '<section class="mq-card" id="mg-mapa-quantico" aria-label="Mapa Quântico de Mundos">',
      '  <div class="mq-topo">',
      '    <div class="mq-topo__titulos">',
      '      <span class="mq-kicker">🧭 Mapa Quântico · Progressão por Mundos</span>',
      '      <h2 class="mq-titulo">' + opt.titulo + '</h2>',
      '    </div>',
      (acoesMapa.length ? '    <div class="mq-topo__acoes">' + acoesMapa.join('') + '</div>' : ''),
      '  </div>',

      '  <div class="mq-stage">',
      '    <svg class="mq-svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">',
      '      <defs>',
      '        <pattern id="' + patId + '" width="32" height="32" patternUnits="userSpaceOnUse">',
      '          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="var(--mq-grid)" stroke-width="1"/>',
      '        </pattern>',
      '      </defs>',
      '      <rect width="' + W + '" height="' + H + '" fill="url(#' + patId + ')"/>',
             desenharCenarioTematico(opt.tema),
             pontesSVG.join(''),
             ilhasSVG,
      '    </svg>',
      '  </div>',

      '  <div class="mq-cards-grid">' + cardsHTML + '</div>',
      '</section>'
    ].join('\n');

    host.querySelectorAll('.mq-island').forEach(function (g) {
      var idx = parseInt(g.dataset.midx, 10);
      var st = opt.estadoMundos[idx] || {};
      function ativar() {
        if (!st.desbloqueado) {
          g.classList.remove('mq-shake');
          void g.offsetWidth;
          g.classList.add('mq-shake');
          return;
        }
        if (typeof opt.aoEntrarMundo === 'function') opt.aoEntrarMundo(idx);
      }
      g.addEventListener('click', ativar);
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ativar(); }
      });
    });

    host.querySelectorAll('.mq-mcard').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.dataset.midx, 10);
        if (typeof opt.aoEntrarMundo === 'function') opt.aoEntrarMundo(idx);
      });
    });

    var $btnReset = host.querySelector('#mq-btn-reset');
    if ($btnReset && typeof opt.aoReiniciar === 'function') {
      $btnReset.addEventListener('click', opt.aoReiniciar);
    }

    var $btnTour = host.querySelector('#mg-btn-tour');
    if ($btnTour && typeof opt.aoAbrirTour === 'function') {
      $btnTour.addEventListener('click', opt.aoAbrirTour);
    }
  }

  global.MapaQuantico = {
    renderizar: renderizar
  };
})(window);
