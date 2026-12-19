/**
 * mapa-expedicao.js (v2 — Mapa Visual Interativo)
 * Componente reutilizável do Mapa da Expedição · Diário de Bordo
 * Laboratório Virtual de Estrutura da Matéria (FCT Unesp)
 *
 * API:
 *   MapaExpedicao.renderizar(alvo, opcoes)
 *     alvo: seletor CSS ou elemento DOM onde o mapa será montado
 *     opcoes: {
 *       estiloTrilha: 'feixe' | 'simples',
 *       missoes: [{ id, kicker, titulo, sub, mag }],
 *       etapas: [{ id, missao, tag, titulo, ... }],
 *       progresso: { feitas: {}, notas: {} },
 *       etapaAtivaId: string,
 *       aoClicarEtapa: (id) => void,
 *       aoEditarNota: (id) => void
 *     }
 */
(function (global) {
  'use strict';

  let resizeObservers = new WeakMap();

  function escaparHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function injetarEstilos() {
    if (document.getElementById('mapa-expedicao-styles')) return;

    const css = `
      /* Sobrescreve .missoes-grid quando o mapa v2 é montado */
      .me-map-host {
        display: block !important;
        width: 100%;
      }

      /* Tela do mapa (fundo topográfico + grade de coordenadas) */
      .me-map-canvas {
        position: relative;
        width: 100%;
        border-radius: 16px;
        padding: 26px 26px 28px;
        overflow: hidden;
        border: 1px solid var(--borda-forte, rgba(226, 232, 240, 0.16));
        background:
          radial-gradient(640px 280px at 14% 12%, rgba(108, 180, 238, 0.10), transparent 72%),
          radial-gradient(580px 260px at 86% 24%, rgba(229, 169, 60, 0.08), transparent 72%),
          radial-gradient(620px 300px at 80% 82%, rgba(192, 132, 252, 0.10), transparent 72%),
          radial-gradient(560px 260px at 18% 88%, rgba(74, 222, 128, 0.07), transparent 72%),
          var(--bg-elevado, #101621);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
      }

      /* Grade cartográfica sutil */
      .me-map-canvas::before {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image:
          linear-gradient(to right, rgba(148, 163, 184, 0.065) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(148, 163, 184, 0.065) 1px, transparent 1px),
          radial-gradient(rgba(148, 163, 184, 0.13) 1px, transparent 1px);
        background-size: 56px 56px, 56px 56px, 28px 28px;
        background-position: 0 0, 0 0, 14px 14px;
        z-index: 0;
      }

      [data-tema="claro"] .me-map-canvas {
        background:
          radial-gradient(620px 280px at 14% 12%, rgba(20, 83, 154, 0.07), transparent 72%),
          radial-gradient(580px 260px at 86% 24%, rgba(180, 105, 24, 0.07), transparent 72%),
          radial-gradient(620px 300px at 80% 82%, rgba(126, 34, 206, 0.07), transparent 72%),
          radial-gradient(560px 260px at 18% 88%, rgba(21, 128, 61, 0.06), transparent 72%),
          #f4f1ea;
        border-color: rgba(24, 38, 58, 0.16);
      }
      [data-tema="claro"] .me-map-canvas::before {
        background-image:
          linear-gradient(to right, rgba(20, 50, 90, 0.06) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(20, 50, 90, 0.06) 1px, transparent 1px),
          radial-gradient(rgba(20, 50, 90, 0.11) 1px, transparent 1px);
      }

      /* Rosa dos ventos / carimbo discreto no canto superior direito */
      .me-compass {
        position: absolute;
        top: 14px;
        right: 16px;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-family: 'JetBrains Mono', ui-monospace, monospace;
        font-size: 0.64rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted, #7c889b);
        background: rgba(12, 16, 23, 0.42);
        border: 1px solid var(--borda, rgba(226, 232, 240, 0.12));
        padding: 4px 9px;
        border-radius: 999px;
        z-index: 2;
        pointer-events: none;
      }
      [data-tema="claro"] .me-compass {
        background: rgba(255, 253, 249, 0.78);
      }

      /* Camada de rota SVG dinâmica */
      .me-route-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
        overflow: visible;
      }
      .me-route-base {
        fill: none;
        stroke: rgba(148, 163, 184, 0.28);
        stroke-width: 3;
        stroke-dasharray: 7 7;
        stroke-linecap: round;
      }
      [data-tema="claro"] .me-route-base {
        stroke: rgba(24, 38, 58, 0.2);
      }
      .me-route-glow {
        fill: none;
        stroke-width: 7;
        stroke-linecap: round;
        opacity: 0.22;
        filter: blur(2.5px);
      }
      .me-route-progress {
        fill: none;
        stroke-width: 3;
        stroke-linecap: round;
      }
      .me-route-pulse {
        fill: none;
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-dasharray: 5 18;
        animation: meBeamFlow 1.8s linear infinite;
        opacity: 0.85;
      }
      @keyframes meBeamFlow {
        from { stroke-dashoffset: 46; }
        to   { stroke-dashoffset: 0; }
      }

      /* Faixa superior com legenda da expedição */
      .me-map-legend {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
        margin-bottom: 20px;
        padding-right: 170px;
        font-family: 'JetBrains Mono', ui-monospace, monospace;
        font-size: 0.67rem;
        color: var(--muted, #7c889b);
      }
      .me-leg-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .me-leg-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        display: inline-block;
      }
      .me-leg-dot.done { background: #22c55e; box-shadow: 0 0 8px rgba(34, 197, 94, 0.65); }
      .me-leg-dot.active { background: #e5a93c; box-shadow: 0 0 8px rgba(229, 169, 60, 0.75); }
      .me-leg-dot.todo { border: 1.5px solid #94a3b8; background: transparent; }

      /* Grade serpentina das regiões (ilhas de missão) */
      .me-zones {
        position: relative;
        z-index: 2;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 34px 44px;
      }

      /* Cada ilha / região do mapa */
      .me-zone {
        position: relative;
        border-radius: 16px;
        padding: 16px 16px 16px;
        background: rgba(20, 27, 38, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(226, 232, 240, 0.12);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.24);
        display: flex;
        flex-direction: column;
        gap: 12px;
        transition: border-color 0.22s ease, transform 0.22s ease;
      }
      [data-tema="claro"] .me-zone {
        background: rgba(255, 253, 249, 0.86);
        border-color: rgba(24, 38, 58, 0.13);
        box-shadow: 0 8px 24px rgba(24, 38, 58, 0.08);
      }
      .me-zone.me-mag {
        border-color: var(--mag-borda, rgba(192, 132, 252, 0.34));
      }
      .me-zone.me-completa {
        border-color: var(--ok-borda, rgba(74, 222, 128, 0.38));
      }
      .me-zone.me-tem-ativa {
        border-color: var(--ouro-borda, rgba(229, 169, 60, 0.45));
        box-shadow: 0 0 0 1px var(--ouro-soft, rgba(229, 169, 60, 0.15)), 0 14px 30px rgba(0, 0, 0, 0.28);
      }

      /* Etiqueta de coordenada da região */
      .me-zone-coord {
        position: absolute;
        top: -11px;
        left: 16px;
        font-family: 'JetBrains Mono', ui-monospace, monospace;
        font-size: 0.62rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 2px 9px;
        border-radius: 999px;
        background: var(--accent, #6cb4ee);
        color: #0c1017;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
      }
      .me-zone.me-mag .me-zone-coord {
        background: var(--mag, #c084fc);
        color: #160a24;
      }
      .me-zone.me-completa .me-zone-coord {
        background: #4ade80;
        color: #052e16;
      }

      .me-zone-cab {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        margin-top: 4px;
      }
      .me-zone-title {
        margin: 0 0 2px;
        font-family: 'Newsreader', Georgia, serif;
        font-size: 1.18rem;
        font-weight: 500;
        color: var(--txt, #f1efe9);
        line-height: 1.2;
      }
      .me-zone-sub {
        margin: 0;
        font-size: 0.77rem;
        color: var(--muted, #7c889b);
        line-height: 1.35;
      }
      .me-zone-pill {
        font-family: 'JetBrains Mono', ui-monospace, monospace;
        font-size: 0.69rem;
        font-weight: 700;
        padding: 3px 9px;
        border-radius: 999px;
        background: var(--bg-item, rgba(12, 16, 23, 0.55));
        border: 1px solid var(--borda-forte, rgba(226, 232, 240, 0.16));
        color: var(--txt-2, #b6c0cf);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .me-zone.me-completa .me-zone-pill {
        background: var(--ok-bg, rgba(34, 197, 94, 0.14));
        border-color: var(--ok-borda, rgba(74, 222, 128, 0.36));
        color: var(--ok-txt, #86efac);
      }

      /* Mini barra de progresso da região */
      .me-zone-bar {
        height: 4px;
        border-radius: 999px;
        background: var(--borda, rgba(226, 232, 240, 0.12));
        overflow: hidden;
      }
      .me-zone-bar-fill {
        height: 100%;
        border-radius: 999px;
        background: var(--accent, #6cb4ee);
        transition: width 0.35s ease;
      }
      .me-zone.me-mag .me-zone-bar-fill { background: var(--mag, #c084fc); }
      .me-zone.me-completa .me-zone-bar-fill { background: #22c55e; }

      /* Waypoints (pontos do mapa) dentro de cada região */
      .me-stops {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .me-stop {
        position: relative;
        display: grid;
        grid-template-columns: 36px 1fr;
        gap: 11px;
        align-items: start;
      }
      .me-pin {
        position: relative;
        z-index: 3;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 2px solid var(--borda-forte, rgba(226, 232, 240, 0.25));
        background: var(--bg-card, #141b26);
        color: var(--txt-2, #b6c0cf);
        font-family: 'JetBrains Mono', ui-monospace, monospace;
        font-size: 0.78rem;
        font-weight: 700;
        display: grid;
        place-items: center;
        cursor: pointer;
        transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .me-stop:hover .me-pin {
        transform: scale(1.08);
        border-color: var(--accent, #6cb4ee);
      }
      .me-stop.ativa .me-pin {
        border-color: var(--ouro, #e5a93c);
        color: #0c1017;
        background: var(--ouro, #e5a93c);
        box-shadow: 0 0 0 0 rgba(229, 169, 60, 0.65);
        animation: mePinPulse 2.1s infinite;
      }
      .me-stop.concluida .me-pin {
        border-color: #22c55e;
        background: #22c55e;
        color: #052e16;
        box-shadow: 0 0 14px rgba(34, 197, 94, 0.4);
      }
      @keyframes mePinPulse {
        0%   { box-shadow: 0 0 0 0 rgba(229, 169, 60, 0.58); }
        70%  { box-shadow: 0 0 0 10px rgba(229, 169, 60, 0); }
        100% { box-shadow: 0 0 0 0 rgba(229, 169, 60, 0); }
      }

      /* Cartão compacto do waypoint */
      .me-stop-card {
        background: var(--bg-card, #141b26);
        border: 1px solid var(--borda, rgba(226, 232, 240, 0.1));
        border-radius: 12px;
        padding: 9px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        transition: border-color 0.16s ease, background-color 0.16s ease, transform 0.16s ease;
      }
      .me-stop-card:hover {
        border-color: var(--accent, #6cb4ee);
        background: var(--bg-card-hover, #192230);
        transform: translateX(2px);
      }
      .me-stop.ativa .me-stop-card {
        border-color: var(--ouro, #e5a93c);
        background: var(--ouro-soft, rgba(229, 169, 60, 0.08));
      }
      .me-stop.concluida .me-stop-card {
        border-color: var(--ok-borda, rgba(74, 222, 128, 0.3));
        background: var(--ok-bg, rgba(34, 197, 94, 0.06));
      }

      .me-stop-open {
        width: 100%;
        border: none;
        background: transparent;
        padding: 0;
        text-align: left;
        cursor: pointer;
        font-family: inherit;
        color: inherit;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .me-stop-title {
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--txt, #f1efe9);
        line-height: 1.3;
      }
      .me-stop-badge {
        font-family: 'JetBrains Mono', ui-monospace, monospace;
        font-size: 0.62rem;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--bg-item, rgba(12, 16, 23, 0.55));
        border: 1px solid var(--borda, rgba(226, 232, 240, 0.12));
        color: var(--muted, #7c889b);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .me-stop.ativa .me-stop-badge {
        background: var(--ouro, #e5a93c);
        border-color: var(--ouro, #e5a93c);
        color: #0c1017;
      }
      .me-stop.concluida .me-stop-badge {
        background: var(--bg-card, #141b26);
        border-color: var(--ok-borda, rgba(74, 222, 128, 0.36));
        color: var(--ok-txt, #86efac);
      }

      .me-stop-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 5px;
        border-top: 1px dashed var(--borda, rgba(226, 232, 240, 0.1));
      }
      .me-stop-note {
        font-size: 0.75rem;
        color: var(--txt-2, #b6c0cf);
        font-style: italic;
        line-height: 1.35;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        flex: 1;
      }
      .me-stop-empty {
        font-size: 0.72rem;
        color: var(--muted, #7c889b);
        flex: 1;
      }
      .me-btn-note {
        border: 1px solid var(--borda-forte, rgba(226, 232, 240, 0.18));
        background: var(--bg-item, rgba(12, 16, 23, 0.55));
        color: var(--accent, #6cb4ee);
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 0.7rem;
        font-weight: 600;
        padding: 3px 8px;
        border-radius: 6px;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        transition: border-color 0.16s, background-color 0.16s;
      }
      .me-btn-note:hover {
        border-color: var(--accent, #6cb4ee);
        background: var(--accent-soft, rgba(108, 180, 238, 0.14));
      }

      /* Carimbo final de chegada abaixo das ilhas */
      .me-finish-bar {
        position: relative;
        z-index: 2;
        margin-top: 22px;
        padding: 11px 16px;
        border-radius: 12px;
        border: 1px dashed var(--borda-forte, rgba(226, 232, 240, 0.2));
        background: rgba(12, 16, 23, 0.34);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        font-size: 0.81rem;
        color: var(--txt-2, #b6c0cf);
      }
      [data-tema="claro"] .me-finish-bar {
        background: rgba(255, 253, 249, 0.72);
      }
      .me-finish-bar.completa {
        border-style: solid;
        border-color: var(--ok-borda, rgba(74, 222, 128, 0.4));
        background: var(--ok-bg, rgba(34, 197, 94, 0.1));
        color: var(--ok-txt, #86efac);
      }
      .me-finish-title {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        color: var(--txt, #f1efe9);
      }
      .me-finish-bar.completa .me-finish-title {
        color: var(--ok-txt, #86efac);
      }

      /* Ordem serpentina no desktop: Linha 1 (M1 -> M2), Linha 2 (M4 <- M3) */
      @media (min-width: 1021px) {
        .me-zone[data-order="0"] { grid-column: 1; grid-row: 1; }
        .me-zone[data-order="1"] { grid-column: 2; grid-row: 1; }
        .me-zone[data-order="2"] { grid-column: 2; grid-row: 2; }
        .me-zone[data-order="3"] { grid-column: 1; grid-row: 2; }
      }

      @media (max-width: 1020px) {
        .me-zones {
          grid-template-columns: 1fr;
          gap: 28px;
        }
        .me-map-canvas { padding: 18px 14px 20px; }
        .me-map-legend { padding-right: 0; margin-top: 24px; }
      }
    `;

    const style = document.createElement('style');
    style.id = 'mapa-expedicao-styles';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function resolverAlvo(alvo) {
    if (!alvo) return null;
    if (typeof alvo === 'string') return document.querySelector(alvo);
    return alvo;
  }

  function construirCaminhoSuave(pontos) {
    if (pontos.length < 2) return '';
    let d = `M ${pontos[0].x.toFixed(1)} ${pontos[0].y.toFixed(1)}`;
    for (let i = 0; i < pontos.length - 1; i++) {
      const p0 = pontos[i];
      const p1 = pontos[i + 1];
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      if (Math.abs(dx) > Math.abs(dy) * 0.65) {
        const cx = dx * 0.5;
        d += ` C ${(p0.x + cx).toFixed(1)} ${p0.y.toFixed(1)}, ${(p1.x - cx).toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      } else {
        const cy = dy * 0.5;
        d += ` C ${p0.x.toFixed(1)} ${(p0.y + cy).toFixed(1)}, ${p1.x.toFixed(1)} ${(p1.y - cy).toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
    }
    return d;
  }

  function desenharRotaSVG(canvasEl, svgEl, gradId) {
    const rectCanvas = canvasEl.getBoundingClientRect();
    if (!rectCanvas.width || !rectCanvas.height) return;

    svgEl.setAttribute('viewBox', `0 0 ${rectCanvas.width} ${rectCanvas.height}`);
    const pins = Array.from(canvasEl.querySelectorAll('.me-pin'));
    if (pins.length < 2) {
      svgEl.innerHTML = '';
      return;
    }

    const pontos = pins.map((pin) => {
      const r = pin.getBoundingClientRect();
      return {
        x: r.left - rectCanvas.left + r.width / 2,
        y: r.top - rectCanvas.top + r.height / 2,
        concluida: pin.dataset.done === '1',
        ativa: pin.dataset.active === '1'
      };
    });

    const dFull = construirCaminhoSuave(pontos);

    let lastReachedIdx = 0;
    pontos.forEach((pt, idx) => {
      if (pt.concluida || pt.ativa) lastReachedIdx = idx;
    });
    const reachedPts = pontos.slice(0, Math.max(1, lastReachedIdx + 1));
    const dProgress = reachedPts.length >= 2 ? construirCaminhoSuave(reachedPts) : '';

    svgEl.innerHTML = `
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="38%" stop-color="#e5a93c"/>
          <stop offset="72%" stop-color="#c084fc"/>
          <stop offset="100%" stop-color="#22c55e"/>
        </linearGradient>
      </defs>
      <path class="me-route-base" d="${dFull}"></path>
      ${dProgress ? `
        <path class="me-route-glow" stroke="url(#${gradId})" d="${dProgress}"></path>
        <path class="me-route-progress" stroke="url(#${gradId})" d="${dProgress}"></path>
        <path class="me-route-pulse" stroke="#f8fafc" d="${dProgress}"></path>
      ` : ''}
    `;
  }

  function renderizar(alvo, opcoes = {}) {
    injetarEstilos();
    const container = resolverAlvo(alvo);
    if (!container) return;

    const missoes = Array.isArray(opcoes.missoes) ? opcoes.missoes : [];
    const etapas = Array.isArray(opcoes.etapas) ? opcoes.etapas : [];
    const progresso = opcoes.progresso || { feitas: {}, notas: {} };
    const feitas = progresso.feitas || {};
    const notas = progresso.notas || {};
    const etapaAtivaId = opcoes.etapaAtivaId || '';
    const aoClicarEtapa = typeof opcoes.aoClicarEtapa === 'function' ? opcoes.aoClicarEtapa : null;
    const aoEditarNota = typeof opcoes.aoEditarNota === 'function' ? opcoes.aoEditarNota : null;

    const totalGeral = etapas.length;
    const feitasGeral = etapas.filter((e) => !!feitas[e.id]).length;
    const tudoCompleto = totalGeral > 0 && feitasGeral === totalGeral;

    const antigoObs = resizeObservers.get(container);
    if (antigoObs) antigoObs.disconnect();

    container.classList.add('me-map-host');
    container.innerHTML = '';

    const canvas = document.createElement('div');
    canvas.className = 'me-map-canvas';

    // Carimbo cartográfico
    const compass = document.createElement('div');
    compass.className = 'me-compass';
    compass.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/>
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
      </svg>
      <span>Rota · ${feitasGeral}/${totalGeral}</span>
    `;
    canvas.appendChild(compass);

    // SVG de conexão da trilha
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('me-route-svg');
    svg.setAttribute('aria-hidden', 'true');
    canvas.appendChild(svg);

    // Legenda compacta
    const legend = document.createElement('div');
    legend.className = 'me-map-legend';
    legend.innerHTML = `
      <span class="me-leg-item"><span class="me-leg-dot active"></span> Etapa atual</span>
      <span class="me-leg-item"><span class="me-leg-dot done"></span> Descoberta registrada</span>
      <span class="me-leg-item"><span class="me-leg-dot todo"></span> Próximas paradas</span>
    `;
    canvas.appendChild(legend);

    // Ilhas de missão em rota serpentina
    const zones = document.createElement('div');
    zones.className = 'me-zones';

    let numeroGlobal = 0;

    missoes.forEach((m, mIdx) => {
      const etapasMissao = etapas.filter((e) => e.missao === m.id);
      const total = etapasMissao.length;
      const concluidas = etapasMissao.filter((e) => !!feitas[e.id]).length;
      const completa = total > 0 && concluidas === total;
      const temAtiva = etapasMissao.some((e) => e.id === etapaAtivaId);
      const pct = total ? Math.round((concluidas / total) * 100) : 0;

      const zone = document.createElement('article');
      zone.className = 'me-zone'
        + (m.mag ? ' me-mag' : '')
        + (completa ? ' me-completa' : '')
        + (temAtiva && !completa ? ' me-tem-ativa' : '');
      zone.dataset.order = String(mIdx);

      zone.innerHTML = `
        <span class="me-zone-coord">${m.mag ? 'Setor Magnético' : 'Setor Elétrico'} · M${escaparHTML(m.id)}</span>
        <div class="me-zone-cab">
          <div>
            <h3 class="me-zone-title">Missão ${escaparHTML(m.id)} — ${escaparHTML(m.titulo)}</h3>
            ${m.sub ? `<p class="me-zone-sub">${escaparHTML(m.sub)}</p>` : ''}
          </div>
          <span class="me-zone-pill">${concluidas}/${total}</span>
        </div>
        <div class="me-zone-bar"><div class="me-zone-bar-fill" style="width:${pct}%"></div></div>
      `;

      const stops = document.createElement('div');
      stops.className = 'me-stops';

      etapasMissao.forEach((et) => {
        numeroGlobal += 1;
        const feita = !!feitas[et.id];
        const ativa = et.id === etapaAtivaId;
        const nota = String(notas[et.id] || '').trim();

        const stop = document.createElement('div');
        stop.className = 'me-stop' + (feita ? ' concluida' : '') + (ativa ? ' ativa' : '');

        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'me-pin';
        pin.dataset.done = feita ? '1' : '0';
        pin.dataset.active = ativa ? '1' : '0';
        pin.title = `Abrir ${et.titulo}`;
        pin.textContent = feita ? '✓' : String(numeroGlobal);
        pin.addEventListener('click', () => {
          if (aoClicarEtapa) aoClicarEtapa(et.id);
        });
        stop.appendChild(pin);

        const card = document.createElement('div');
        card.className = 'me-stop-card';

        const btnOpen = document.createElement('button');
        btnOpen.type = 'button';
        btnOpen.className = 'me-stop-open';
        btnOpen.innerHTML = `
          <span class="me-stop-title">${escaparHTML(et.titulo)}</span>
          <span class="me-stop-badge">${feita ? 'Concluída' : (ativa ? 'Ativa' : 'Abrir')}</span>
        `;
        btnOpen.addEventListener('click', () => {
          if (aoClicarEtapa) aoClicarEtapa(et.id);
        });
        card.appendChild(btnOpen);

        const footer = document.createElement('div');
        footer.className = 'me-stop-footer';
        if (nota) {
          const noteEl = document.createElement('span');
          noteEl.className = 'me-stop-note';
          noteEl.textContent = `“${nota}”`;
          footer.appendChild(noteEl);
        } else {
          const emptyEl = document.createElement('span');
          emptyEl.className = 'me-stop-empty';
          emptyEl.textContent = 'Anotação pendente';
          footer.appendChild(emptyEl);
        }

        if (aoEditarNota) {
          const btnNote = document.createElement('button');
          btnNote.type = 'button';
          btnNote.className = 'me-btn-note';
          btnNote.textContent = nota ? 'Editar nota' : 'Anotar';
          btnNote.addEventListener('click', (e) => {
            e.stopPropagation();
            aoEditarNota(et.id);
          });
          footer.appendChild(btnNote);
        }

        card.appendChild(footer);
        stop.appendChild(card);
        stops.appendChild(stop);
      });

      zone.appendChild(stops);
      zones.appendChild(zone);
    });

    canvas.appendChild(zones);

    // Rodapé de conquista do mapa
    const finish = document.createElement('div');
    finish.className = 'me-finish-bar' + (tudoCompleto ? ' completa' : '');
    finish.innerHTML = `
      <span class="me-finish-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
          <path d="M4 22h16"/>
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
        </svg>
        ${tudoCompleto ? 'Expedição concluída — todas as paradas exploradas!' : 'Destino final: dominar a trajetória dos elétrons nos campos elétrico e magnético'}
      </span>
      <span style="font-family:'JetBrains Mono',monospace;font-size:0.72rem;font-weight:700;">
        ${Math.round(totalGeral ? (feitasGeral / totalGeral) * 100 : 0)}% da rota
      </span>
    `;
    canvas.appendChild(finish);

    container.appendChild(canvas);

    const gradId = 'meRouteGrad_' + Math.random().toString(36).slice(2, 8);
    const redraw = () => desenharRotaSVG(canvas, svg, gradId);

    requestAnimationFrame(() => {
      redraw();
      requestAnimationFrame(redraw);
    });

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => redraw());
      ro.observe(canvas);
      resizeObservers.set(container, ro);
    }
  }

  injetarEstilos();
  global.MapaExpedicao = { renderizar };
})(window);
