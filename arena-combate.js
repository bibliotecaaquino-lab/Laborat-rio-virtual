/* ============================================================================
   ARENA-COMBATE.JS — Motor Visual 16-Bit dos 9 Mundos (6 Temas, 18 Capangas,
   9 Bosses Nativos 1:1, 6 Naves com Cockpit e Telas Triunfais/Colapso)
   Laboratório Virtual de Estrutura da Matéria · FCT Unesp
   ============================================================================ */
(function (global) {
  'use strict';

  var CSS_INJETADO = false;

  function injetarEstilosArena() {
    if (CSS_INJETADO || document.getElementById('arena-combate-styles')) {
      CSS_INJETADO = true;
      return;
    }
    CSS_INJETADO = true;
    var css = [
      '/* Layout Ergonômico Padronizado (1420px) + 2 Colunas da Arena de Combate */',
      '.wrap { max-width: 1420px !important; }',
      '.mg-arena-split {',
      '  display: grid;',
      '  grid-template-columns: minmax(420px, 0.96fr) minmax(460px, 1.04fr);',
      '  gap: 22px;',
      '  align-items: start;',
      '}',
      '.mg-arena-split.mg-arena-split--pratica {',
      '  grid-template-columns: minmax(380px, 0.78fr) minmax(560px, 1.22fr);',
      '  gap: 22px;',
      '}',
      '.mg-arena-col-esq {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '  min-width: 0;',
      '}',
      '.mg-arena-col-dir {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '  min-width: 0;',
      '}',
      '.ac-stage {',
      '  position: relative;',
      '  width: 100%;',
      '  aspect-ratio: 16 / 9;',
      '  background: #050205;',
      '  border: 2.5px solid var(--ac-accent, #38bdf8);',
      '  border-radius: 12px;',
      '  box-shadow: inset 0 0 28px rgba(0,0,0,0.9), 0 8px 24px rgba(0,0,0,0.45);',
      '  overflow: hidden;',
      '  transition: border-color 0.16s, box-shadow 0.16s;',
      '}',
      '.ac-stage.under-attack {',
      '  border-color: #ff2e3b;',
      '  box-shadow: inset 0 0 38px rgba(255,46,59,0.65), 0 0 22px rgba(255,46,59,0.55);',
      '  animation: acStageShake 0.44s ease-out;',
      '}',
      '.ac-stage.enraged {',
      '  border-color: #ff2e3b;',
      '  box-shadow: inset 0 0 26px rgba(255,46,59,0.28), 0 0 20px rgba(220,38,38,0.4);',
      '}',
      '@keyframes acStageShake {',
      '  0%,100%{transform:translate(0,0)} 15%{transform:translate(-5px,3px)} 35%{transform:translate(5px,-3px)} 55%{transform:translate(-4px,-2px)} 75%{transform:translate(3px,2px)}',
      '}',
      '.ac-stage canvas {',
      '  width: 100%; height: 100%; display: block;',
      '  image-rendering: pixelated; image-rendering: crisp-edges;',
      '}',
      '.ac-overlay-tag {',
      '  position: absolute; top: 8px; left: 8px;',
      '  font-family: "JetBrains Mono", Consolas, monospace;',
      '  font-size: 0.64rem; font-weight: 700; padding: 3px 8px;',
      '  background: rgba(6,8,16,0.86); border: 1px solid rgba(255,255,255,0.2);',
      '  color: #cbd5e1; border-radius: 6px; pointer-events: none;',
      '}',
      '.ac-phase-pill {',
      '  position: absolute; top: 8px; right: 8px;',
      '  font-family: "JetBrains Mono", Consolas, monospace;',
      '  font-size: 0.64rem; font-weight: 800; padding: 3px 8px;',
      '  background: rgba(8,10,18,0.88); border: 1.5px solid var(--ac-accent, #38bdf8);',
      '  color: #f8fafc; border-radius: 6px; pointer-events: none;',
      '}',
      '.ac-phase-pill.enraged {',
      '  background: #dc2626; border-color: #fecaca; color: #fff;',
      '  box-shadow: 0 0 12px rgba(255,46,59,0.75);',
      '  animation: acPulse 0.8s ease-in-out infinite;',
      '}',
      '.ac-combo-pill {',
      '  position: absolute; bottom: 8px; left: 8px;',
      '  font-family: "JetBrains Mono", Consolas, monospace;',
      '  font-size: 0.62rem; font-weight: 800; padding: 3px 8px;',
      '  background: rgba(8,10,18,0.88); border: 1px solid rgba(56,189,248,0.55);',
      '  color: #bae6fd; border-radius: 6px; pointer-events: none;',
      '  opacity: 0; transition: opacity 0.18s ease;',
      '}',
      '.ac-combo-pill.visivel { opacity: 1; }',
      '.ac-combo-pill.pronto {',
      '  background: rgba(217,119,6,0.94); border-color: #fef08a; color: #fffbeb;',
      '  box-shadow: 0 0 12px rgba(251,191,36,0.65); animation: acPulse 0.85s ease-in-out infinite;',
      '}',
      '@keyframes acPulse { 0%,100%{opacity:1} 50%{opacity:0.65} }',
      '.ac-attack-banner {',
      '  position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%);',
      '  font-family: "JetBrains Mono", Consolas, monospace;',
      '  font-size: 0.68rem; font-weight: 800; padding: 4px 12px;',
      '  background: rgba(14,116,144,0.95); border: 1.5px solid #bae6fd; color: #fff;',
      '  border-radius: 6px; white-space: nowrap; pointer-events: none;',
      '  opacity: 0; transition: opacity 0.14s ease;',
      '}',
      '.ac-attack-banner.inimigo { background: rgba(153,27,27,0.96); border-color: #fecaca; color: #fff; }',
      '.ac-attack-banner.combo { background: rgba(217,119,6,0.97); border-color: #fef08a; color: #fffbeb; box-shadow: 0 0 18px rgba(251,191,36,0.6); }',
      '.ac-attack-banner.ativo { opacity: 1; }',
      '/* Barra de Vida Estilo Calamity */',
      '.ac-hp-bar {',
      '  display: flex; align-items: center; gap: 10px; padding: 8px 10px;',
      '  background: rgba(7,9,16,0.92); border: 2px solid var(--ac-accent, #38bdf8);',
      '  border-radius: 10px; box-shadow: inset 0 0 14px rgba(0,0,0,0.65);',
      '}',
      '.ac-hp-bar.enraged { border-color: #ef4444; }',
      '.ac-hp-emblem {',
      '  width: 50px; height: 50px; flex-shrink: 0; background: #05070e;',
      '  border: 2px solid var(--ac-accent, #38bdf8); border-radius: 8px;',
      '  display: grid; place-items: center; overflow: hidden;',
      '}',
      '.ac-hp-bar.enraged .ac-hp-emblem { border-color: #ef4444; }',
      '.ac-hp-emblem canvas { width: 46px; height: 46px; image-rendering: pixelated; image-rendering: crisp-edges; }',
      '.ac-hp-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }',
      '.ac-hp-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; flex-wrap: wrap; }',
      '.ac-hp-name { font-weight: 800; font-size: 0.9rem; color: #f8fafc; letter-spacing: 0.02em; }',
      '.ac-hp-sub { font-family: "JetBrains Mono", Consolas, monospace; font-size: 0.65rem; color: #94a3b8; margin-left: 4px; }',
      '.ac-hp-pct { font-family: "JetBrains Mono", Consolas, monospace; font-size: 0.72rem; font-weight: 700; color: #fde68a; }',
      '.ac-hp-trough {',
      '  position: relative; width: 100%; height: 15px; background: #04050a;',
      '  border: 1.5px solid rgba(255,255,255,0.18); border-radius: 5px; overflow: hidden;',
      '}',
      '.ac-hp-lag {',
      '  position: absolute; top: 0; left: 0; bottom: 0;',
      '  background: linear-gradient(90deg, #fb923c, #fef3c7);',
      '  transition: width 0.52s cubic-bezier(0.22,1,0.36,1);',
      '}',
      '.ac-hp-fill {',
      '  position: absolute; top: 0; left: 0; bottom: 0;',
      '  background: linear-gradient(90deg, #991b1b 0%, #dc2626 55%, #ff2e3b 100%);',
      '  transition: width 0.18s ease-out;',
      '}',
      '.ac-hp-segments { position: absolute; inset: 0; display: flex; pointer-events: none; z-index: 3; }',
      '.ac-hp-seg { flex: 1; border-right: 2px solid rgba(4,6,12,0.85); }',
      '.ac-hp-seg:last-child { border-right: 0; }',
      '.ac-hp-notch { position: absolute; top: 0; bottom: 0; left: 50%; width: 2px; background: rgba(251,191,36,0.85); z-index: 4; }',
      '/* Rádio Compacto do Prof. Fóton abaixo da barra de vida */',
      '.mg-foton-radio-wrap .pf-card {',
      '  margin: 0 !important; padding: 10px 12px !important;',
      '  border-left: 4px solid var(--ac-accent, #38bdf8) !important;',
      '  border-radius: 10px !important;',
      '}',
      '.mg-foton-radio-wrap .pf-card__avatar { width: 52px !important; height: 52px !important; }',
      '.mg-foton-radio-wrap .pf-card__fala { font-size: 0.84rem !important; line-height: 1.44 !important; }',
      '.mg-foton-radio-wrap .pf-card__titulo { font-size: 0.86rem !important; }',
      '.mg-pratica-sem-tempo {',
      '  font-family: "JetBrains Mono", Consolas, monospace;',
      '  font-size: 0.72rem; font-weight: 700; color: #86efac;',
      '  padding: 4px 10px; border-radius: 8px;',
      '  background: rgba(34,197,94,0.12); border: 1px solid rgba(74,222,128,0.35);',
      '}',
      '/* Modais Cinematográficos de Derrota e Vitória (Zero Scroll) */',
      '.ac-defeat-backdrop {',
      '  position: fixed; inset: 0; z-index: 9500;',
      '  background: radial-gradient(circle at 50% 42%, rgba(88,9,18,0.88) 0%, rgba(7,2,5,0.97) 68%, #020002 100%);',
      '  backdrop-filter: blur(8px) saturate(1.25);',
      '  display: grid; place-items: center; padding: 18px; overflow: hidden;',
      '  animation: acFadeIn 0.28s ease;',
      '}',
      '.ac-victory-backdrop {',
      '  position: fixed; inset: 0; z-index: 9500;',
      '  background: radial-gradient(circle at 50% 42%, rgba(30,24,10,0.88) 0%, rgba(7,10,18,0.97) 68%, #02040a 100%);',
      '  backdrop-filter: blur(8px) saturate(1.25);',
      '  display: grid; place-items: center; padding: 18px; overflow: hidden;',
      '  animation: acFadeIn 0.28s ease;',
      '}',
      '@keyframes acFadeIn { from { opacity: 0; } to { opacity: 1; } }',
      '.ac-fx-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; image-rendering: pixelated; z-index: 0; }',
      '.ac-defeat-scanlines {',
      '  position: absolute; inset: 0; pointer-events: none; z-index: 1;',
      '  background: repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 2px, transparent 2px, transparent 4px), radial-gradient(circle at center, transparent 40%, rgba(127,29,29,0.45) 100%);',
      '}',
      '.ac-defeat-chamber {',
      '  position: relative; z-index: 2; width: 100%; max-width: 620px;',
      '  background: linear-gradient(180deg, #160409 0%, #090205 55%, #120307 100%);',
      '  border: 2px solid #ff2e3b; color: #f5ecec; text-align: center; overflow: hidden;',
      '  box-shadow: 0 0 0 4px #060204, 0 0 0 6px #7f1d1d, 0 0 70px rgba(255,46,59,0.52);',
      '  animation: acDefeatSlam 0.48s cubic-bezier(0.18,0.96,0.32,1) forwards;',
      '}',
      '.ac-victory-chamber {',
      '  position: relative; z-index: 2; width: 100%; max-width: 650px;',
      '  background: linear-gradient(180deg, #111829 0%, #080c16 55%, #12100a 100%);',
      '  border: 2px solid #fbbf24; color: #f8fafc; text-align: center; overflow: hidden;',
      '  box-shadow: 0 0 0 4px #060811, 0 0 0 6px rgba(251,191,36,0.5), 0 0 75px rgba(251,191,36,0.38);',
      '  animation: acDefeatSlam 0.46s cubic-bezier(0.18,0.96,0.32,1) forwards;',
      '}',
      '.ac-victory-chamber.modo-fase {',
      '  border-color: var(--ac-accent, #38bdf8);',
      '  box-shadow: 0 0 0 4px #060811, 0 0 0 6px rgba(56,189,248,0.45), 0 0 70px rgba(56,189,248,0.35);',
      '}',
      '@keyframes acDefeatSlam { 0%{opacity:0;transform:scale(1.08) translateY(-14px)} 60%{opacity:1;transform:scale(0.99) translateY(3px)} 100%{opacity:1;transform:scale(1) translateY(0)} }',
      '.ac-hazard-strip {',
      '  height: 12px; width: 100%;',
      '  background: repeating-linear-gradient(-45deg, #7f1d1d 0px, #7f1d1d 10px, #0b0306 10px, #0b0306 20px);',
      '  border-bottom: 1.5px solid #dc2626; animation: acHazard 1.6s linear infinite;',
      '}',
      '.ac-hazard-strip--bot { border-bottom: 0; border-top: 1.5px solid #dc2626; animation-direction: reverse; }',
      '.ac-gold-strip {',
      '  height: 10px; width: 100%;',
      '  background: repeating-linear-gradient(-45deg, #b45309 0px, #b45309 10px, #fbbf24 10px, #fbbf24 20px);',
      '  border-bottom: 1.5px solid #fef08a; animation: acHazard 2.2s linear infinite;',
      '}',
      '.ac-victory-chamber.modo-fase .ac-gold-strip {',
      '  background: repeating-linear-gradient(-45deg, #0c4a6e 0px, #0c4a6e 10px, var(--ac-accent, #38bdf8) 10px, var(--ac-accent, #38bdf8) 20px);',
      '  border-bottom-color: #bae6fd;',
      '}',
      '.ac-gold-strip--bot { border-bottom: 0; border-top: 1.5px solid #fef08a; animation-direction: reverse; }',
      '@keyframes acHazard { from{background-position:0 0} to{background-position:28px 0} }',
      '.ac-defeat-inner, .ac-victory-inner { padding: 18px 24px 20px; display: flex; flex-direction: column; align-items: center; gap: 11px; }',
      '.ac-nuc-svg { width: 62px; height: 54px; filter: drop-shadow(0 0 12px rgba(255,46,59,0.85)); }',
      '.ac-nuc-l { animation: acSplitL 2.2s ease-in-out infinite; transform-origin: center; }',
      '.ac-nuc-r { animation: acSplitR 2.2s ease-in-out infinite; transform-origin: center; }',
      '@keyframes acSplitL { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-2.5px,1px) rotate(-6deg)} }',
      '@keyframes acSplitR { 0%,100%{transform:translate(0,0)} 50%{transform:translate(2.5px,1px) rotate(6deg)} }',
      '.ac-defeat-kicker { font-family: "JetBrains Mono", monospace; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.1em; color: #fca5a5; padding: 3px 10px; border: 1px solid rgba(255,46,59,0.55); background: rgba(127,29,29,0.32); }',
      '.ac-victory-kicker { font-family: "JetBrains Mono", monospace; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.1em; color: #fef08a; padding: 3px 10px; border: 1px solid rgba(251,191,36,0.55); background: rgba(180,83,9,0.28); }',
      '.ac-victory-chamber.modo-fase .ac-victory-kicker { color: #bae6fd; border-color: rgba(56,189,248,0.55); background: rgba(14,116,144,0.28); }',
      '.ac-glitch-title { position: relative; margin: 0; font-size: clamp(1.3rem,2.8vw,1.65rem); font-weight: 800; letter-spacing: 0.05em; color: #fff1f2; text-shadow: 0 0 20px rgba(255,46,59,0.85), 0 3px 0 #450a0a; }',
      '.ac-glitch-title::before, .ac-glitch-title::after { content: attr(data-text); position: absolute; left: 0; top: 0; width: 100%; overflow: hidden; pointer-events: none; }',
      '.ac-glitch-title::before { color: #38bdf8; text-shadow: none; transform: translate(-2px, 0); clip-path: inset(0 0 58% 0); animation: acGlitchA 2.4s steps(2, end) infinite; opacity: 0.85; }',
      '.ac-glitch-title::after { color: #ff2e3b; text-shadow: none; transform: translate(2px, 0); clip-path: inset(56% 0 0 0); animation: acGlitchB 2.1s steps(2, end) infinite; opacity: 0.85; }',
      '@keyframes acGlitchA { 0%,86%,100%{transform:translate(0,0);opacity:0} 88%{transform:translate(-3px,-1px);opacity:0.9} 92%{transform:translate(2px,1px);opacity:0.75} 96%{transform:translate(-2px,0);opacity:0.85} }',
      '@keyframes acGlitchB { 0%,82%,100%{transform:translate(0,0);opacity:0} 85%{transform:translate(3px,1px);opacity:0.9} 90%{transform:translate(-2px,-1px);opacity:0.75} 95%{transform:translate(2px,0);opacity:0.85} }',
      '.ac-victory-title { margin: 0; font-size: clamp(1.3rem,2.8vw,1.65rem); font-weight: 800; letter-spacing: 0.04em; color: #fffbeb; text-shadow: 0 0 22px rgba(251,191,36,0.65), 0 3px 0 #451a03; }',
      '.ac-victory-hero { display: flex; align-items: center; justify-content: center; gap: 14px; }',
      '.ac-victory-foton { width: 56px; height: 56px; border-radius: 50%; background: rgba(15,23,42,0.9); border: 2px solid #fbbf24; display: flex; align-items: center; justify-content: center; overflow: hidden; }',
      '.ac-killer-card { width: 100%; display: flex; align-items: center; gap: 12px; padding: 10px 12px; background: rgba(8,3,6,0.9); border: 1.5px solid #b91c1c; border-left: 4px solid var(--ac-accent, #38bdf8); text-align: left; }',
      '.ac-killer-canvas { width: 48px; height: 48px; flex-shrink: 0; background: #050204; border: 1.5px solid #ef4444; image-rendering: pixelated; }',
      '.ac-stats-4 { width: 100%; display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 8px; }',
      '.ac-stat-box { padding: 8px 6px; background: rgba(12,4,8,0.9); border: 1px solid #5a1d28; display: flex; flex-direction: column; gap: 3px; }',
      '.ac-victory-chamber .ac-stat-box { background: rgba(12,18,32,0.9); border-color: rgba(251,191,36,0.35); }',
      '.ac-stat-lbl { font-family: "JetBrains Mono", monospace; font-size: 0.58rem; color: #a89399; text-transform: uppercase; }',
      '.ac-victory-chamber .ac-stat-lbl { color: #94a3b8; }',
      '.ac-stat-val { font-family: "JetBrains Mono", monospace; font-size: 0.84rem; font-weight: 800; color: #fbbf24; }',
      '.ac-foton-tip { width: 100%; display: flex; align-items: center; gap: 10px; padding: 8px 11px; background: rgba(10,6,12,0.92); border: 1px solid rgba(251,191,36,0.35); border-left: 3px solid #fbbf24; text-align: left; font-size: 0.8rem; color: #e5d5d8; line-height: 1.4; }',
      '/* Fundo Triunfal da Vitória no Palco Final */',
      '.ac-victory-shell { position: relative; border-radius: 14px; overflow: hidden; border: 2px solid #fbbf24; background: linear-gradient(160deg, #101524 0%, #070912 60%, #120e08 100%); box-shadow: 0 0 42px rgba(251,191,36,0.28), 0 18px 46px rgba(0,0,0,0.65); padding: 20px 22px; }',
      '.ac-victory-shell > *:not(.ac-fx-canvas) { position: relative; z-index: 2; }',
      '.ac-victory-head { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 10px; }',
      '.ac-victory-emblem { width: 58px; height: 58px; background: #060811; border: 2px solid #fbbf24; border-radius: 8px; display: grid; place-items: center; box-shadow: 0 0 16px rgba(251,191,36,0.32); }',
      '.ac-victory-emblem canvas { width: 50px; height: 50px; image-rendering: pixelated; }',
      '/* Controles de Tela Cheia no HUD (alinhados aos tokens de cada experimento) */',
      '.mg-cockpit-btns { display: none; align-items: center; gap: 6px; margin-left: 4px; padding-left: 10px; border-left: 1px solid var(--borda-forte, rgba(148,163,184,0.22)); flex-shrink: 0; }',
      'body.mg-cockpit-ativo .mg-cockpit-btns { display: inline-flex; }',
      '.mg-cockpit-btn { display: inline-flex; align-items: center; gap: 5px; height: 32px; padding: 0 10px; border-radius: 6px; border: 1.5px solid var(--borda-forte, rgba(148,163,184,0.28)); background: var(--bg-card, rgba(15,23,42,0.82)); color: var(--txt, #e2e8f0); font-family: "JetBrains Mono", monospace; font-size: 0.72rem; font-weight: 700; cursor: pointer; transition: border-color .15s, background .15s, color .15s, transform .1s; white-space: nowrap; }',
      '.mg-cockpit-btn:hover { border-color: var(--accent, #38bdf8); color: var(--txt, #f8fafc); background: var(--bg-card-hover, rgba(30,41,59,0.95)); }',
      '.mg-cockpit-btn:active { transform: translateY(1px); }',
      '.mg-cockpit-btn.ativo { border-color: var(--ouro, #fbbf24); color: var(--ouro, #fef08a); background: var(--ouro-soft, rgba(180,83,9,0.28)); }',
      '.mg-cockpit-scroll { display: flex; flex-direction: column; gap: 10px; flex: 1 1 auto; }',
      '/* Modo Tela Cheia: cabeçalho superior e rodapé NÃO seguem na tela (ficam estáticos no topo e na base para rolar se quiser) */',
      'body.mg-fullscreen-ativo .topbar, body.mg-fullscreen-ativo header.topbar { position: static !important; }',
      'body.mg-fullscreen-ativo footer, body.mg-fullscreen-ativo .site-footer, body.mg-fullscreen-ativo .rodape { position: static !important; }',
      '/* Modal de Aviso do Prof. Fóton antes da Tela Cheia (herda tokens do experimento e tema claro/escuro) */',
      '.mg-fs-backdrop { position: fixed; inset: 0; z-index: 9998; background: rgba(5, 9, 18, 0.78); backdrop-filter: blur(7px); display: flex; align-items: center; justify-content: center; padding: 18px; animation: acFadeIn .22s ease; }',
      '.mg-fs-card { width: min(540px, 95vw); background: var(--bg-card, #0f172a); border: 2px solid var(--accent, #38bdf8); border-radius: 16px; box-shadow: var(--sombra-modal, 0 24px 60px rgba(0,0,0,0.65)); overflow: hidden; color: var(--txt, #f1f5f9); }',
      '.mg-fs-bar { height: 6px; background: linear-gradient(90deg, var(--accent, #38bdf8), var(--ouro, #fbbf24), var(--mag, #c084fc)); }',
      '.mg-fs-body { padding: 22px 24px 24px; display: flex; flex-direction: column; gap: 14px; }',
      '.mg-fs-head { display: flex; align-items: center; gap: 14px; }',
      '.mg-fs-avatar { width: 64px; height: 64px; border-radius: 50%; flex-shrink: 0; background: var(--bg-elevado, rgba(15,23,42,0.95)); border: 2px solid var(--accent, #38bdf8); display: flex; align-items: center; justify-content: center; overflow: hidden; box-shadow: 0 0 18px var(--accent-soft, rgba(56,189,248,0.28)); }',
      '.mg-fs-kicker { font-family: "JetBrains Mono", monospace; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent, #38bdf8); }',
      '.mg-fs-title { margin: 2px 0 0; font-size: 1.16rem; font-weight: 800; color: var(--txt, #f8fafc); line-height: 1.25; }',
      '.mg-fs-msg { margin: 0; font-size: 0.92rem; color: var(--txt-2, #cbd5e1); line-height: 1.52; }',
      '.mg-fs-keys { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }',
      '.mg-fs-keybox { background: var(--bg-item, rgba(15,23,42,0.65)); border: 1px solid var(--borda-forte, rgba(148,163,184,0.24)); border-radius: 10px; padding: 10px 12px; font-size: 0.82rem; color: var(--txt-2, #e2e8f0); line-height: 1.45; }',
      '.mg-fs-keybox strong { display: block; font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--ouro, #fbbf24); margin-bottom: 4px; font-family: "JetBrains Mono", monospace; }',
      '.mg-fs-kbd { display: inline-block; padding: 1px 6px; border-radius: 5px; background: var(--bg-elevado, #1e293b); border: 1px solid var(--borda-forte, #64748b); color: var(--txt, #f8fafc); font-family: "JetBrains Mono", monospace; font-size: 0.76rem; font-weight: 700; }',
      '.mg-fs-actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; margin-top: 4px; }',
      '@media (max-width: 980px) {',
      '  .mg-arena-split, .mg-arena-split.mg-arena-split--pratica { grid-template-columns: 1fr; }',
      '}',
      '@media (max-width: 600px) {',
      '  .ac-stats-4 { grid-template-columns: repeat(2, minmax(0,1fr)); }',
      '  .mg-fs-keys { grid-template-columns: 1fr; }',
      '}',
      '/* ==================== LAYOUT COMPACTO V2 (TODOS OS 9 MUNDOS · 1 TELA FLUIDA) ==================== */',
      'body.mg-hud-v2 { display: flex !important; flex-direction: column !important; min-height: 100vh !important; min-height: 100dvh !important; }',
      'body.mg-hud-v2 main.wrap { flex: 1 0 auto !important; width: 100% !important; max-width: min(1560px, 95vw) !important; margin: 0 auto !important; padding: 10px clamp(14px, 2vw, 28px) 20px !important; display: flex !important; flex-direction: column !important; }',
      'body.mg-hud-v2 .rg-footer { margin-top: auto !important; }',
      'body.mg-layout-v2 main.wrap { min-height: calc(100vh - 60px) !important; min-height: calc(100dvh - 60px) !important; justify-content: center !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo main.wrap { min-height: 100vh !important; min-height: 100dvh !important; padding-top: 12px !important; padding-bottom: 12px !important; }',
      'body.mg-hud-v2 .mg-root { gap: 8px !important; width: 100% !important; }',
      'body.mg-hud-v2 .mg-hud { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important; padding: 6px 12px !important; border-radius: 12px !important; flex-wrap: wrap !important; }',
      'body.mg-hud-v2 .mg-cockpit-btns { display: none !important; }',
      'body.mg-hud-v2 .mg-vidas { flex-direction: row !important; align-items: center !important; gap: 7px !important; padding: 4px 9px !important; min-width: 0 !important; border-radius: 9px !important; }',
      'body.mg-hud-v2 .mg-vidas__topo { gap: 5px !important; }',
      'body.mg-hud-v2 .mg-coracoes { gap: 4px !important; }',
      'body.mg-hud-v2 .mg-nucleo { width: 20px !important; height: 20px !important; }',
      'body.mg-hud-v2 .mg-hud__centro { flex: 1 1 260px !important; flex-direction: row !important; align-items: center !important; gap: 12px !important; padding: 4px 10px !important; min-width: 0 !important; border-radius: 9px !important; }',
      'body.mg-hud-v2 .mg-prog-bloco, body.mg-hud-v2 .mg-carga-bloco { flex: 1 1 0 !important; min-width: 96px !important; gap: 3px !important; }',
      'body.mg-hud-v2 .mg-prog-trilha { height: 7px !important; }',
      'body.mg-hud-v2 .mg-carga-seg { height: 6px !important; }',
      'body.mg-hud-v2 .mg-stats { display: flex !important; align-items: center !important; gap: 6px !important; flex-shrink: 0 !important; }',
      'body.mg-hud-v2 .mg-stat-item { width: auto !important; flex-direction: row !important; gap: 4px !important; }',
      'body.mg-hud-v2 .mg-stat-lbl { font-size: 0.6rem !important; }',
      'body.mg-hud-v2 .mg-chip { width: auto !important; min-height: 26px !important; padding: 2px 8px !important; border-radius: 7px !important; }',
      'body.mg-hud-v2 .mg-chip .v { font-size: 0.86rem !important; }',
      'body.mg-layout-v2 .mg-painel { padding: clamp(10px, 1.4vh, 16px) clamp(14px, 1.6vw, 22px) !important; border-radius: 14px !important; }',
      'body.mg-layout-v2 .mg-missao-bar { margin-bottom: 6px !important; padding-bottom: 6px !important; gap: 8px !important; }',
      'body.mg-layout-v2 .mg-missao-esq { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }',
      'body.mg-layout-v2 .mg-missao-dir { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }',
      'body.mg-layout-v2 .mg-btn-fs-mini { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 7px; border: 1px solid var(--borda-forte); background: var(--bg-item, rgba(12,16,23,0.55)); color: var(--txt-2); font-size: 0.84rem; cursor: pointer; transition: border-color .15s, color .15s; }',
      'body.mg-layout-v2 .mg-btn-fs-mini:hover { border-color: var(--accent); color: var(--txt); }',
      'body.mg-layout-v2 .mg-btn-fs-mini.ativo { border-color: var(--ouro); color: var(--ouro); }',
      'body.mg-layout-v2 .mg-painel h2 { margin: 2px 0 8px !important; font-size: clamp(1rem, 1.45vw, 1.26rem) !important; line-height: 1.26 !important; }',
      'body.mg-layout-v2 .mg-arena-split { grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.04fr) !important; gap: clamp(12px, 1.4vw, 20px) !important; align-items: start !important; margin-top: 4px !important; }',
      'body.mg-layout-v2 .mg-arena-split.mg-arena-split--pratica { grid-template-columns: minmax(0, 0.64fr) minmax(0, 1.36fr) !important; }',
      'body.mg-layout-v2 .mg-arena-col-esq { gap: 8px !important; }',
      'body.mg-layout-v2 .mg-arena-col-esq .ac-stage { max-height: clamp(210px, 38vh, 410px); }',
      'body.mg-layout-v2 .mg-arena-split--pratica .mg-arena-col-esq .ac-stage { max-height: clamp(190px, 31vh, 330px); }',
      'body.mg-layout-v2 .mg-arena-col-esq .ac-hp-bar { padding: 6px 9px !important; gap: 8px !important; }',
      'body.mg-layout-v2 .mg-arena-col-esq .ac-hp-emblem { width: 34px !important; height: 34px !important; }',
      'body.mg-layout-v2 .mg-arena-col-esq .ac-hp-emblem canvas { width: 30px !important; height: 30px !important; }',
      'body.mg-layout-v2 .mg-foton-radio-wrap .pf-card { padding: 8px 11px !important; gap: 10px !important; }',
      'body.mg-layout-v2 .mg-opcoes { gap: clamp(7px, 1vh, 11px) !important; margin-top: 0 !important; }',
      'body.mg-layout-v2 .mg-opcao { padding: clamp(8px, 1.15vh, 13px) 13px !important; font-size: clamp(0.88rem, 1.02vw, 0.98rem) !important; line-height: 1.36 !important; }',
      'body.mg-layout-v2 .mg-arena-split--pratica .mg-opcoes { display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 6px !important; }',
      'body.mg-layout-v2 .mg-arena-split--pratica .mg-opcao { padding: clamp(7px, 0.95vh, 10px) 11px !important; font-size: clamp(0.83rem, 0.95vw, 0.91rem) !important; line-height: 1.28 !important; height: 100%; align-items: center; }',
      'body.mg-layout-v2 .mg-powerups { padding: 8px 11px !important; margin: 6px 0 0 !important; }',
      'body.mg-layout-v2 .mg-arena-col-esq .mg-powerups { margin: 0 !important; }',
      'body.mg-layout-v2 .mg-pup-btn { padding: 5px 10px !important; font-size: 0.76rem !important; }',
      'body.mg-layout-v2 #mg-feedback, body.mg-layout-v2 .mg-arena-col-dir > .mg-acoes { display: none !important; }',
      '/* Visibilidade prioritária dos experimentos/simuladores embutidos (todos os 5 simuladores · 1 tela) */',
      'body.mg-layout-v2 .mg-arena-split.mg-arena-split--pratica { grid-template-columns: minmax(0, 0.56fr) minmax(0, 1.44fr) !important; }',
      'body.mg-layout-v2 .th-sim-wrap, body.mg-layout-v2 .sb-sim-wrap { gap: 7px !important; margin-bottom: 6px !important; }',
      'body.mg-layout-v2 .tube-card, body.mg-layout-v2 .sb-card { padding: 7px 9px !important; border-radius: 11px !important; }',
      'body.mg-layout-v2 .visor-barra, body.mg-layout-v2 .sb-barra { padding: 0 4px 5px !important; font-size: 0.66rem !important; gap: 6px !important; }',
      '/* Thomson & Filtro de Wien: canvas estático 960x520 (escala fluida sem estourar 1 tela) */',
      'body.mg-layout-v2[data-jogo="thomson"] .mg-preview-slot canvas.th-tube-canvas, body.mg-layout-v2[data-jogo="filtro-wien"] .mg-preview-slot canvas.th-tube-canvas { width: auto !important; max-width: 100% !important; height: auto !important; max-height: clamp(210px, calc(100dvh - 495px), 440px) !important; object-fit: contain !important; margin: 0 auto !important; }',
      'body.mg-layout-v2[data-jogo="thomson"] .mg-pratica-slot canvas.th-tube-canvas, body.mg-layout-v2[data-jogo="filtro-wien"] .mg-pratica-slot canvas.th-tube-canvas { width: auto !important; max-width: 100% !important; height: auto !important; max-height: clamp(230px, calc(100dvh - 510px), 480px) !important; object-fit: contain !important; margin: 0 auto !important; }',
      '/* Constante de Planck: canvas HiDPI dinâmico 900x300 (width:100% fixo, sem colapso) */',
      'body.mg-layout-v2[data-jogo="planck"] .mg-preview-slot canvas.th-tube-canvas { width: 100% !important; height: clamp(195px, calc(100dvh - 510px), 310px) !important; }',
      'body.mg-layout-v2[data-jogo="planck"] .mg-pratica-slot canvas.th-tube-canvas { width: 100% !important; height: clamp(215px, calc(100dvh - 525px), 350px) !important; }',
      '/* Carga Específica (e/m): canvas HiDPI dinâmico circular 450x450 (width:100% fixo, órbita legível) */',
      'body.mg-layout-v2[data-jogo="carga-especifica"] .mg-preview-slot canvas.th-tube-canvas { width: 100% !important; height: clamp(215px, calc(100dvh - 495px), 340px) !important; }',
      'body.mg-layout-v2[data-jogo="carga-especifica"] .mg-pratica-slot canvas.th-tube-canvas { width: 100% !important; height: clamp(240px, calc(100dvh - 510px), 410px) !important; }',
      '/* Stefan-Boltzmann: canvas HiDPI dinâmico 800x400 (width:100% fixo, sem colapso) */',
      'body.mg-layout-v2[data-jogo="stefan-boltzmann"] .mg-preview-slot .sb-canvas { width: 100% !important; max-width: 100% !important; aspect-ratio: auto !important; height: clamp(200px, calc(100dvh - 495px), 320px) !important; }',
      'body.mg-layout-v2[data-jogo="stefan-boltzmann"] .mg-pratica-slot .sb-canvas { width: 100% !important; max-width: 100% !important; aspect-ratio: auto !important; height: clamp(225px, calc(100dvh - 510px), 390px) !important; }',
      'body.mg-layout-v2 .readouts-grid, body.mg-layout-v2 .sb-leituras { gap: 6px !important; }',
      'body.mg-layout-v2 .ro-card, body.mg-layout-v2 .sb-leitura { padding: 5px 8px !important; border-radius: 8px !important; gap: 1px !important; }',
      'body.mg-layout-v2 .ro-lbl, body.mg-layout-v2 .sb-leitura__lbl { font-size: 0.58rem !important; margin-bottom: 0 !important; }',
      'body.mg-layout-v2 .ro-val, body.mg-layout-v2 .sb-leitura__val { font-size: 0.84rem !important; line-height: 1.2 !important; }',
      'body.mg-layout-v2 .th-ctrl-panel, body.mg-layout-v2 .sb-ctrl-panel { padding: 9px 12px !important; gap: 7px !important; border-radius: 10px !important; }',
      'body.mg-layout-v2 .th-ctrl-row, body.mg-layout-v2 .sb-ctrl-row { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 8px 12px !important; }',
      'body.mg-layout-v2 .th-ctrl-grupo, body.mg-layout-v2 .sb-ctrl-grupo { gap: 3px !important; }',
      'body.mg-layout-v2 .th-ctrl-footer, body.mg-layout-v2 .sb-ctrl-footer { padding-top: 6px !important; gap: 8px !important; }',
      'body.mg-layout-v2 .pl-filtros-wrap { display: grid !important; grid-template-columns: repeat(4, minmax(0, 1fr)) !important; gap: 5px !important; }',
      'body.mg-layout-v2 .pl-filtro-btn { padding: 5px 7px !important; font-size: 0.72rem !important; gap: 5px !important; justify-content: flex-start !important; }',
      'body.mg-layout-v2 .sb-seg-btn { padding: 5px 8px !important; font-size: 0.74rem !important; }',
      'body.mg-layout-v2 .mg-btn-fs-only { display: none; }',
      '/* ==================== TELA CHEIA 100% GLOBAL — TODOS OS 9 MUNDOS ==================== */',
      'body.mg-layout-v2.mg-fullscreen-ativo .topbar,',
      'body.mg-layout-v2.mg-fullscreen-ativo header.topbar,',
      'body.mg-layout-v2.mg-fullscreen-ativo .rg-footer,',
      'body.mg-layout-v2.mg-fullscreen-ativo footer,',
      'body.mg-layout-v2.mg-fullscreen-ativo .site-footer,',
      'body.mg-layout-v2.mg-fullscreen-ativo .rodape { display: none !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-btn-fs-only { display: inline-flex !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo main.wrap { max-width: 100% !important; width: 100% !important; min-height: 100vh !important; min-height: 100dvh !important; padding: 10px 16px !important; justify-content: flex-start !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-root { flex: 1 1 auto !important; min-height: calc(100dvh - 20px) !important; display: flex !important; flex-direction: column !important; gap: 10px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-hud { flex: 0 0 auto !important; padding: 8px 14px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo #mg-palco { flex: 1 1 auto !important; display: flex !important; flex-direction: column !important; min-height: 0 !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-painel { flex: 1 1 auto !important; display: flex !important; flex-direction: column !important; min-height: 0 !important; padding: 12px 18px 14px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-painel h2 { font-size: clamp(1.08rem, 1.5vw, 1.38rem) !important; margin: 4px 0 10px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-split { flex: 1 1 auto !important; min-height: 0 !important; align-items: stretch !important; grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr) !important; gap: 18px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-split.mg-arena-split--pratica { grid-template-columns: minmax(0, 0.52fr) minmax(0, 1.48fr) !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-col-esq, body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-col-dir { display: flex !important; flex-direction: column !important; min-height: 0 !important; gap: 8px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo #mg-arena-host { flex: 1 1 auto !important; display: flex !important; flex-direction: column !important; gap: 8px !important; min-height: 180px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-col-esq .ac-stage { flex: 1 1 auto !important; aspect-ratio: auto !important; max-height: none !important; min-height: 160px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-col-esq .ac-stage canvas { object-fit: contain !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-col-esq .ac-hp-bar, body.mg-layout-v2.mg-fullscreen-ativo .mg-foton-radio-wrap, body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-col-esq .mg-powerups { flex: 0 0 auto !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-split:not(.mg-arena-split--pratica) .mg-opcoes { flex: 1 1 auto !important; display: flex !important; flex-direction: column !important; gap: 10px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-split:not(.mg-arena-split--pratica) .mg-opcao { flex: 1 1 0 !important; padding: 12px 16px !important; font-size: clamp(0.95rem, 1.15vw, 1.12rem) !important; align-items: center !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-split:not(.mg-arena-split--pratica) .mg-powerups { flex: 0 0 auto !important; margin-top: 0 !important; padding: 10px 14px !important; }',
      '/* Encaixe 100% nas fases com simulação (Previsão e Prática / Fase 2) */',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-preview-slot, body.mg-layout-v2.mg-fullscreen-ativo .mg-pratica-slot { flex: 1 1 auto !important; display: flex !important; flex-direction: column !important; min-height: 0 !important; gap: 8px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .th-sim-wrap, body.mg-layout-v2.mg-fullscreen-ativo .sb-sim-wrap { flex: 1 1 auto !important; display: flex !important; flex-direction: column !important; min-height: 0 !important; margin-bottom: 0 !important; gap: 6px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .tube-card, body.mg-layout-v2.mg-fullscreen-ativo .sb-card { flex: 1 1 auto !important; display: flex !important; flex-direction: column !important; min-height: 0 !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-pixel-wrap { flex: 1 1 auto !important; min-height: 0 !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="thomson"] .mg-preview-slot canvas.th-tube-canvas, body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="filtro-wien"] .mg-preview-slot canvas.th-tube-canvas { width: auto !important; max-width: 100% !important; height: 100% !important; max-height: clamp(200px, calc(100dvh - 435px), 520px) !important; object-fit: contain !important; margin: 0 auto !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="thomson"] .mg-pratica-slot canvas.th-tube-canvas, body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="filtro-wien"] .mg-pratica-slot canvas.th-tube-canvas { width: auto !important; max-width: 100% !important; height: 100% !important; max-height: clamp(230px, calc(100dvh - 435px), 560px) !important; object-fit: contain !important; margin: 0 auto !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="planck"] .mg-preview-slot canvas.th-tube-canvas { width: 100% !important; height: clamp(200px, calc(100dvh - 465px), 360px) !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="planck"] .mg-pratica-slot canvas.th-tube-canvas { width: 100% !important; height: clamp(225px, calc(100dvh - 475px), 400px) !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="carga-especifica"] .mg-preview-slot canvas.th-tube-canvas { width: 100% !important; height: clamp(220px, calc(100dvh - 445px), 420px) !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="carga-especifica"] .mg-pratica-slot canvas.th-tube-canvas { width: 100% !important; height: clamp(245px, calc(100dvh - 455px), 460px) !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="stefan-boltzmann"] .mg-preview-slot .sb-canvas { width: 100% !important; max-width: 100% !important; aspect-ratio: auto !important; height: clamp(205px, calc(100dvh - 445px), 380px) !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo[data-jogo="stefan-boltzmann"] .mg-pratica-slot .sb-canvas { width: 100% !important; max-width: 100% !important; aspect-ratio: auto !important; height: clamp(230px, calc(100dvh - 455px), 430px) !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .readouts-grid, body.mg-layout-v2.mg-fullscreen-ativo .sb-leituras, body.mg-layout-v2.mg-fullscreen-ativo .th-ctrl-panel, body.mg-layout-v2.mg-fullscreen-ativo .sb-ctrl-panel { flex: 0 0 auto !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-split--pratica .mg-opcoes { flex: 0 0 auto !important; gap: 8px !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-split--pratica .mg-opcao { padding: 10px 13px !important; font-size: clamp(0.88rem, 1vw, 0.98rem) !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-fb-card { width: min(680px, 92vw) !important; }',
      'body.mg-layout-v2.mg-fullscreen-ativo .mg-fb-fala, body.mg-layout-v2.mg-fullscreen-ativo .mg-fb-exp { font-size: 0.96rem !important; }',
      '@media (max-width: 980px) {',
      '  body.mg-layout-v2 main.wrap, body.mg-layout-v2.mg-fullscreen-ativo .mg-root { min-height: 0 !important; justify-content: flex-start !important; }',
      '  body.mg-layout-v2 .mg-arena-split, body.mg-layout-v2 .mg-arena-split.mg-arena-split--pratica, body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-split, body.mg-layout-v2.mg-fullscreen-ativo .mg-arena-split.mg-arena-split--pratica { grid-template-columns: 1fr !important; }',
      '}',
      '@media (max-width: 720px) {',
      '  body.mg-layout-v2 .mg-arena-split--pratica .mg-opcoes, body.mg-layout-v2 .th-ctrl-row, body.mg-layout-v2 .sb-ctrl-row { grid-template-columns: 1fr !important; }',
      '  body.mg-layout-v2 .pl-filtros-wrap { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }',
      '}',
      '/* Modal Central de Justificativa do Prof. Fóton */',
      '.mg-fb-backdrop { position: fixed; inset: 0; z-index: 9996; background: rgba(5, 9, 18, 0.72); backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; padding: 18px; animation: acFadeIn .22s ease; }',
      '.mg-fb-card { width: min(590px, 95vw); max-height: 88vh; overflow-y: auto; background: var(--bg-card, #141b26); border: 2px solid var(--accent, #6cb4ee); border-radius: 16px; box-shadow: var(--sombra-modal, 0 24px 60px rgba(0,0,0,0.68)); color: var(--txt, #f1efe9); }',
      '.mg-fb-card.ok { border-color: #22c55e; }',
      '.mg-fb-card.err { border-color: #ef4444; }',
      '.mg-fb-card.info { border-color: var(--ouro, #e5a93c); }',
      '.mg-fb-bar { height: 6px; background: var(--accent, #6cb4ee); }',
      '.mg-fb-card.ok .mg-fb-bar { background: linear-gradient(90deg, #16a34a, #4ade80, #fbbf24); }',
      '.mg-fb-card.err .mg-fb-bar { background: linear-gradient(90deg, #dc2626, #f97316, #fca5a5); }',
      '.mg-fb-card.info .mg-fb-bar { background: linear-gradient(90deg, #38bdf8, #fbbf24); }',
      '.mg-fb-inner { padding: 20px 22px 22px; display: flex; flex-direction: column; gap: 13px; }',
      '.mg-fb-head { display: flex; align-items: center; gap: 14px; }',
      '.mg-fb-avatar { width: 60px; height: 60px; border-radius: 50%; flex-shrink: 0; background: var(--bg-elevado, #0f172a); border: 2px solid var(--accent, #6cb4ee); display: flex; align-items: center; justify-content: center; overflow: hidden; }',
      '.mg-fb-card.ok .mg-fb-avatar { border-color: #4ade80; }',
      '.mg-fb-card.err .mg-fb-avatar { border-color: #f87171; }',
      '.mg-fb-kicker { font-family: "JetBrains Mono", monospace; font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent, #6cb4ee); }',
      '.mg-fb-card.ok .mg-fb-kicker { color: #86efac; }',
      '.mg-fb-card.err .mg-fb-kicker { color: #fca5a5; }',
      '.mg-fb-card.info .mg-fb-kicker { color: var(--ouro, #fbbf24); }',
      '.mg-fb-title { margin: 2px 0 0; font-size: 1.15rem; font-weight: 800; color: var(--txt); line-height: 1.25; }',
      '.mg-fb-fala { margin: 0; padding: 10px 13px; border-radius: 10px; background: var(--bg-item, rgba(12,16,23,0.55)); border-left: 3px solid var(--accent, #6cb4ee); font-size: 0.9rem; color: var(--txt); line-height: 1.48; }',
      '.mg-fb-card.ok .mg-fb-fala { border-left-color: #4ade80; }',
      '.mg-fb-card.err .mg-fb-fala { border-left-color: #f87171; }',
      '.mg-fb-exp { font-size: 0.9rem; color: var(--txt-2, #cbd5e1); line-height: 1.54; }',
      '.mg-fb-exp .mg-feedback__diag { margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--borda-forte); }',
      '.mg-fb-actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; align-items: center; margin-top: 4px; }',
      '.mg-fb-reabrir { position: fixed; right: 20px; bottom: 20px; z-index: 9990; display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 999px; border: 2px solid var(--accent, #6cb4ee); background: var(--bg-card, #141b26); color: var(--txt); font-weight: 700; font-size: 0.86rem; cursor: pointer; box-shadow: 0 10px 28px rgba(0,0,0,0.5); }'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'arena-combate-styles';
    st.textContent = css;
    document.head.appendChild(st);
  }

  var LORE_MUNDOS = {
    exp02_deflexao:    { titulo: 'Feixe Catódico Dominado!', sub: 'Relação e/m estabilizada no tubo de deflexão eletrostática de Thomson.', dica: 'No campo elétrico uniforme, a deflexão cresce com Up e diminui quando aumentamos a tensão de aceleração Ua.' },
    exp04_helmholtz:   { titulo: 'Campo Uniforme Calibrado!', sub: 'Órbita eletrônica sincronizada perfeitamente entre as Bobinas de Helmholtz.', dica: 'A força magnética atua como centrípeta: q·v·B = m·v²/r, logo e/m = 2U / (B²·r²).' },
    exp05_wien:        { titulo: 'Velocidade Crítica Selecionada!', sub: 'Equilíbrio eletromagnético v = E/B travado na bobina circular de Wien.', dica: 'Apenas elétrons com velocidade exata v = E/B atravessam o filtro sem sofrer desvio!' },
    exp01_fotoeletrico:{ titulo: 'Quantum de Luz Decifrado!', sub: 'Potencial de corte U₀ e constante de Planck h validados com precisão.', dica: 'A energia cinética máxima dos fotoelétrons depende da frequência da luz (K = hν − Φ), não da intensidade.' },
    exp03_michelson:   { titulo: 'Franjas de Interferência Alinhadas!', sub: 'Comprimento de onda do laser He-Ne medido pelo deslocamento micrométrico.', dica: 'Cada deslocamento Δd = λ/2 do espelho móvel desloca exatamente 1 franja completa no anteparo.' },
    exp06_stefan:      { titulo: 'Radiação T⁴ Controlada!', sub: 'Cavidade térmica e Termopilha de Moll estabilizadas na Lei de Stefan-Boltzmann.', dica: 'A potência radiante líquida cresce com (T⁴ − T₀⁴), sempre com temperatura absoluta em Kelvin.' },
    exp07_leslie:      { titulo: 'Emissividade Espectral Mapeada!', sub: 'As quatro faces do Cubo de Leslie foram caracterizadas pela Termopilha.', dica: 'À mesma temperatura, a face preta fosca tem emissividade máxima e a face metálica polida tem emissividade mínima.' },
    exp08_millikan:    { titulo: 'Carga Elementar Quantizada!', sub: 'Gota de óleo suspensa em equilíbrio perfeito qE = mg na câmara de Millikan.', dica: 'Toda carga medida na gota é um múltiplo inteiro da carga elementar e = 1,602 × 10⁻¹⁹ C.' },
    exp09_geiger:      { titulo: 'Blindagem Nuclear Estabilizada!', sub: 'Contagem do Tubo Geiger-Müller, diafragmas de chumbo e distribuição angular validados.', dica: 'Sempre subtraia a radiação de fundo (background) das contagens totais para obter a taxa líquida da fonte.' }
  };

  var ALIAS_JOGO = {
    'thomson': 'exp02_deflexao',
    'deflexao-eletrons-campos': 'exp02_deflexao',
    'exp02_deflexao': 'exp02_deflexao',
    'carga-especifica': 'exp04_helmholtz',
    'carga-especifica-eletron': 'exp04_helmholtz',
    'exp04_helmholtz': 'exp04_helmholtz',
    'filtro-wien': 'exp05_wien',
    'wien': 'exp05_wien',
    'exp05_wien': 'exp05_wien',
    'planck': 'exp01_fotoeletrico',
    'efeito-fotoeletrico': 'exp01_fotoeletrico',
    'constante-planck': 'exp01_fotoeletrico',
    'exp01_fotoeletrico': 'exp01_fotoeletrico',
    'michelson': 'exp03_michelson',
    'interferometro-michelson': 'exp03_michelson',
    'exp03_michelson': 'exp03_michelson',
    'stefan-boltzmann': 'exp06_stefan',
    'exp06_stefan': 'exp06_stefan',
    'cubo-de-leslie': 'exp07_leslie',
    'leslie': 'exp07_leslie',
    'exp07_leslie': 'exp07_leslie',
    'millikan': 'exp08_millikan',
    'gota-de-oleo-millikan': 'exp08_millikan',
    'exp08_millikan': 'exp08_millikan',
    'geiger': 'exp09_geiger',
    'geiger-muller': 'exp09_geiger',
    'geiger-muller-radiacao': 'exp09_geiger',
    'exp09_geiger': 'exp09_geiger'
  };

  var COMBOS_FOTON = [
    { id: 'combo_planck', nome: 'SUPERNOVA DE PLANCK (E = hν)', desc: 'Mega-canhão espectral arco-íris que rasga toda a arena.' },
    { id: 'combo_maxwell', nome: 'TEMPESTADE DE MAXWELL (E × B)', desc: 'Anéis eletromagnéticos gêmeos + relâmpago triplo ciano-ouro.' },
    { id: 'combo_onda', nome: 'COLAPSO DA FUNÇÃO DE ONDA (Ψ)', desc: 'Três ondas senoidais gigantes convergem em implosão estelar.' }
  ];

  var TEMAS = [
    {
      id: 'eletron',
      nome: 'Elétron',
      icone: '⚡',
      cor: '#38bdf8',
      naveNome: 'Cápsula Catódica Mk-I',
      naveTipo: 'catodica',
      fotonNormalNome: 'Feixe de Lorentz Ciano',
      fotonNormalFx: 'foton_eletron',
      capangas: [
        { id: 'cap_el_1', nome: 'Faísca Catódica', sprite: 'cap_faisca', atkNome: 'Arco Catódico Zig-Zag', atkFx: 'el_arco' },
        { id: 'cap_el_2', nome: 'Bobina Errante', sprite: 'cap_bobina', atkNome: 'Anéis de Helmholtz', atkFx: 'el_aneis' },
        { id: 'cap_el_3', nome: 'Sentinela de Placas', sprite: 'cap_placas', atkNome: 'Chuva de Placas E × B', atkFx: 'el_placas' }
      ],
      bosses: [
        { id: 'exp02_deflexao', mundo: 'M1 · Thomson', nome: 'O DEFLETOR DE THOMSON' },
        { id: 'exp04_helmholtz', mundo: 'M2 · Carga Específica', nome: 'O TITÃ DE HELMHOLTZ' },
        { id: 'exp05_wien', mundo: 'M4 · Filtro de Wien', nome: 'O SENTINELA DE WIEN' }
      ],
      perguntas: [
        {
          enunciado: 'No Tubo de Thomson, elétrons entram perpendicularmente em um campo elétrico uniforme. Qual trajetória descrevem?',
          contexto: 'A força elétrica Fₑ = q·E atua constantemente na direção vertical.',
          opcoes: ['Trajetória parabólica em direção à placa positiva', 'Círculo perfeito de raio fixo', 'Linha reta sem desvio', 'Espiral fechada no cátodo'],
          correta: 0,
          explicacao: 'A aceleração elétrica constante e perpendicular à velocidade gera uma parábola.'
        },
        {
          enunciado: 'No Filtro de Wien (campos cruzados E ⊥ B), qual velocidade atravessa o tubo sem sofrer deflexão?',
          contexto: 'Equilíbrio de forças: e·E = e·v·B.',
          opcoes: ['v = B / E', 'v = E / B', 'v = E · B', 'v = E² · B'],
          correta: 1,
          explicacao: 'Cancelando a carga e, o equilíbrio Fₑ = F_B seleciona exatamente v = E / B.'
        },
        {
          enunciado: 'Nas bobinas de Helmholtz, aumentar a corrente I (mantendo U constante) faz o raio da órbita circular:',
          contexto: 'O campo magnético B cresce com I e R = m·v / (e·B).',
          opcoes: ['Aumentar linearmente', 'Permanecer igual', 'Diminuir, fechando o anel', 'Desaparecer'],
          correta: 2,
          explicacao: 'Campo magnético B maior aumenta a força centrípeta e reduz o raio da órbita.'
        }
      ]
    },
    {
      id: 'fotoeletrico',
      nome: 'Efeito Fotoelétrico',
      icone: '⚛',
      cor: '#a78bfa',
      naveNome: 'Plataforma Fotovoltaica Hg',
      naveTipo: 'fotovoltaica',
      fotonNormalNome: 'Pacote de Quanta hν',
      fotonNormalFx: 'foton_planck',
      capangas: [
        { id: 'cap_fo_1', nome: 'Lâmpada Hg Sombria', sprite: 'cap_lampada', atkNome: 'Rajada Espectral Hg', atkFx: 'fo_espectro' },
        { id: 'cap_fo_2', nome: 'Prisma Dispersor', sprite: 'cap_prisma', atkNome: 'Estilhaços de Prisma', atkFx: 'fo_prisma' },
        { id: 'cap_fo_3', nome: 'Capacitor Reverso', sprite: 'cap_capacitor', atkNome: 'Pulso de Corte U₀', atkFx: 'fo_corte' }
      ],
      bosses: [
        { id: 'exp01_fotoeletrico', mundo: 'M3 · Planck', nome: 'O INQUISIDOR FOTOELÉTRICO' }
      ],
      perguntas: [
        {
          enunciado: 'Ao abrir o diafragma de íris de 15% para 100% com o mesmo filtro violeta, a tensão de corte U₀:',
          contexto: 'Equação de Einstein: e·U₀ = h·ν − W.',
          opcoes: ['Dobra de valor', 'Permanece constante; só carrega mais rápido', 'Cai pela metade', 'Zera por saturação'],
          correta: 1,
          explicacao: 'A intensidade muda o fluxo de fótons (corrente), não a energia máxima hν − W de cada elétron.'
        },
        {
          enunciado: 'No gráfico linear U₀ × ν, o coeficiente angular (inclinação) fornece diretamente:',
          contexto: 'U₀(ν) = (h/e)·ν − W/e.',
          opcoes: ['A função trabalho W', 'A razão h / e', 'A frequência de corte ν₀', 'A carga e isolada'],
          correta: 1,
          explicacao: 'ΔU₀ / Δν = h / e; multiplicando pela carga elementar e, encontramos a constante de Planck.'
        },
        {
          enunciado: 'Quando a frequência incidente é menor que a frequência de corte ν₀ (hν < W):',
          contexto: 'Cada elétron absorve um único fóton.',
          opcoes: ['Elétrons saem mais devagar', 'Nenhum fotoelétron é ejetado', 'Basta aumentar o brilho', 'O metal emite prótons'],
          correta: 1,
          explicacao: 'Abaixo de ν₀, nenhum fóton tem energia suficiente para vencer a função trabalho W.'
        }
      ]
    },
    {
      id: 'optica',
      nome: 'Óptica',
      icone: '🔴',
      cor: '#f43f5e',
      naveNome: 'Planador Prisma He-Ne',
      naveTipo: 'laser',
      fotonNormalNome: 'Laser Coerente He-Ne',
      fotonNormalFx: 'foton_optica',
      capangas: [
        { id: 'cap_op_1', nome: 'Espelho Oscilante', sprite: 'cap_espelho', atkNome: 'Laser Ricocheteado 45°', atkFx: 'op_ricochete' },
        { id: 'cap_op_2', nome: 'Anel de Franja', sprite: 'cap_franja', atkNome: 'Vórtice Interferométrico', atkFx: 'op_vortice' },
        { id: 'cap_op_3', nome: 'Engrenagem Micrométrica', sprite: 'cap_engrenagem', atkNome: 'Serra Micrométrica Δd', atkFx: 'op_serra' }
      ],
      bosses: [
        { id: 'exp03_michelson', mundo: 'M5 · Michelson', nome: 'O MONÓLITO DE MICHELSON' }
      ],
      perguntas: [
        {
          enunciado: 'No interferômetro de Michelson, deslocar o espelho móvel em Δd altera o caminho óptico (ida e volta) em:',
          contexto: 'O feixe percorre o braço móvel duas vezes.',
          opcoes: ['Δd / 2', 'Δd', '2 · Δd', '4 · Δd'],
          correta: 2,
          explicacao: 'Na ida e volta pelo braço móvel, o caminho óptico varia 2·Δd.'
        },
        {
          enunciado: 'Contando N franjas para um deslocamento Δd do espelho, o comprimento de onda λ é:',
          contexto: 'Cada passagem de franja equivale a Δd = λ / 2.',
          opcoes: ['λ = 2·Δd / N', 'λ = Δd / (2·N)', 'λ = N · Δd', 'λ = 2·N / Δd'],
          correta: 0,
          explicacao: 'De 2·Δd = N·λ obtemos diretamente λ = 2·Δd / N.'
        },
        {
          enunciado: 'A interferência destrutiva (franja escura) ocorre quando a diferença de caminho óptico vale:',
          contexto: 'Ondas em oposição de fase se cancelam.',
          opcoes: ['Múltiplo inteiro m·λ', '(m + 1/2)·λ', 'Zero exato', 'Sempre 632,8 mm'],
          correta: 1,
          explicacao: 'Uma defasagem de meia onda cancela cristas com vales, formando franjas escuras.'
        }
      ]
    },
    {
      id: 'termica',
      nome: 'Radiação Térmica',
      icone: '🔥',
      cor: '#fb923c',
      naveNome: 'Escudo Térmico Solar',
      naveTipo: 'termica',
      fotonNormalNome: 'Jato de Equilíbrio T₀',
      fotonNormalFx: 'foton_termica',
      capangas: [
        { id: 'cap_te_1', nome: 'Brasa de Corpo Negro', sprite: 'cap_brasa', atkNome: 'Chuva de Brasas T⁴', atkFx: 'te_brasas' },
        { id: 'cap_te_2', nome: 'Escudo de Vidro IR', sprite: 'cap_vidro', atkNome: 'Estilhaços de Vidro IR', atkFx: 'te_vidro' },
        { id: 'cap_te_3', nome: 'Termopilha Sentinela', sprite: 'cap_termopilha', atkNome: 'Cone Radiativo de Moll', atkFx: 'te_cone' }
      ],
      bosses: [
        { id: 'exp06_stefan', mundo: 'M6 · Stefan-Boltzmann', nome: 'A FORNALHA DE STEFAN-BOLTZMANN' },
        { id: 'exp07_leslie', mundo: 'M8 · Cubo de Leslie', nome: 'O COLOSSO CÚBICO DE LESLIE' }
      ],
      perguntas: [
        {
          enunciado: 'Pela Lei de Stefan-Boltzmann (I = σ·T⁴), dobrar a temperatura absoluta T de um corpo negro multiplica a potência irradiada por:',
          contexto: 'Eleve o fator 2 à quarta potência.',
          opcoes: ['2 vezes', '4 vezes', '8 vezes', '16 vezes'],
          correta: 3,
          explicacao: '2⁴ = 16: a emissão cresce dramaticamente com a quarta potência de T.'
        },
        {
          enunciado: 'No Cubo de Leslie à mesma temperatura, qual face emite mais radiação térmica na termopilha?',
          contexto: 'Lei de Kirchhoff: bons absorvedores são bons emissores.',
          opcoes: ['Metálica polida', 'Preta fosca', 'Metálica fosca', 'Todas emitem igual'],
          correta: 1,
          explicacao: 'A face preta fosca possui a maior emissividade térmica.'
        },
        {
          enunciado: 'Colocar uma janela de vidro comum diante do forno de corpo negro derruba a leitura da termopilha porque:',
          contexto: 'O forno emite majoritariamente no infravermelho.',
          opcoes: ['O vidro absorve o infravermelho térmico', 'O vidro esfria a sala', 'A termopilha só lê UV', 'O vidro dobra σ'],
          correta: 0,
          explicacao: 'O vidro comum é opaco à maior parte do infravermelho térmico emitido pelo forno.'
        }
      ]
    },
    {
      id: 'atomica',
      nome: 'Física Atômica',
      icone: '🟡',
      cor: '#facc15',
      naveNome: 'Hover-Capacitor de Millikan',
      naveTipo: 'capacitor',
      fotonNormalNome: 'Campo de Levitação q·E',
      fotonNormalFx: 'foton_atomica',
      capangas: [
        { id: 'cap_at_1', nome: 'Atomizador de Óleo', sprite: 'cap_atomizador', atkNome: 'Névoa Viscosa de Stokes', atkFx: 'at_nevoa' },
        { id: 'cap_at_2', nome: 'Gota Quantizada', sprite: 'cap_gota', atkNome: 'Bombardeio de Gotículas', atkFx: 'at_gotas' },
        { id: 'cap_at_3', nome: 'Tubo de Raios-X', sprite: 'cap_raiox', atkNome: 'Varredura de Raios-X', atkFx: 'at_raiox' }
      ],
      bosses: [
        { id: 'exp08_millikan', mundo: 'M7 · Millikan', nome: 'O SOBERANO DE MILLIKAN' }
      ],
      perguntas: [
        {
          enunciado: 'No experimento de Millikan, uma gota de óleo fica suspensa (v = 0) entre as placas quando:',
          contexto: 'Sem movimento, o arrasto de Stokes é nulo.',
          opcoes: ['O campo elétrico é zero', 'A força elétrica q·E equilibra o peso da gota', 'A carga é fracionária', 'O óleo evapora'],
          correta: 1,
          explicacao: 'Em equilíbrio estático, q·E = m·g mantém a gotícula flutuando parada.'
        },
        {
          enunciado: 'O que o método da Gota de Óleo demonstrou sobre a carga elétrica?',
          contexto: 'q = n · e.',
          opcoes: ['É contínua e divisível ao infinito', 'É quantizada em múltiplos inteiros de e', 'Depende da cor da luz', 'Só existe em sólidos'],
          correta: 1,
          explicacao: 'Toda carga livre medida é múltipla inteira da carga elementar e ≈ 1,602 × 10⁻¹⁹ C.'
        },
        {
          enunciado: 'Com o campo elétrico desligado (E = 0), a velocidade terminal de queda v₁ resulta do equilíbrio entre:',
          contexto: 'A gota cai através do ar viscoso.',
          opcoes: ['Peso e força magnética', 'Peso efetivo e arrasto viscoso de Stokes', 'Força nuclear e peso', 'Energia cinética e T⁴'],
          correta: 1,
          explicacao: 'A força de arrasto viscoso de Stokes (6πηrv) equilibra o peso aparente na queda.'
        }
      ]
    },
    {
      id: 'nuclear',
      nome: 'Física Nuclear',
      icone: '☢',
      cor: '#22c55e',
      naveNome: 'Cápsula Blindada de Chumbo',
      naveTipo: 'blindada',
      fotonNormalNome: 'Colimador Quântico N₀',
      fotonNormalFx: 'foton_nuclear',
      capangas: [
        { id: 'cap_nu_1', nome: 'Manto de Tório', sprite: 'cap_manto', atkNome: 'Pulso Gama Radial', atkFx: 'nu_gama' },
        { id: 'cap_nu_2', nome: 'Bloco de Chumbo', sprite: 'cap_chumbo', atkNome: 'Projétil Colimado', atkFx: 'nu_colimado' },
        { id: 'cap_nu_3', nome: 'Contador de Pulsos', sprite: 'cap_geiger', atkNome: 'Cascata Alfa/Beta', atkFx: 'nu_cascata' }
      ],
      bosses: [
        { id: 'exp09_geiger', mundo: 'M9 · Geiger-Müller', nome: 'O ESPECTRO DE GEIGER-MÜLLER' }
      ],
      perguntas: [
        {
          enunciado: 'Por que medimos a radiação de fundo N₀ antes de colocar a fonte diante do tubo Geiger-Müller?',
          contexto: 'A radiação ambiente gera pulsos constantes.',
          opcoes: ['Para somar N₀ ao total', 'Para subtrair N₀ e obter a taxa líquida da fonte', 'Para aquecer o gás', 'Porque N₀ é sempre zero'],
          correta: 1,
          explicacao: 'Descontando N₀ da taxa total, isolamos somente a emissão da fonte radioativa.'
        },
        {
          enunciado: 'Inserir placas de chumbo mais espessas diante do tubo Geiger-Müller faz a taxa de pulsos:',
          contexto: 'O chumbo tem alta densidade e alto número atômico.',
          opcoes: ['Aumentar por reflexão', 'Diminuir por atenuação/absorção', 'Ficar constante sempre', 'Inverter o sinal'],
          correta: 1,
          explicacao: 'As placas de chumbo absorvem parte da radiação, atenuando a taxa detectada.'
        },
        {
          enunciado: 'Dobrar a área circular aberta do diafragma de chumbo diante da fonte faz a taxa líquida de pulsos:',
          contexto: 'A contagem é proporcional à área exposta A = πr².',
          opcoes: ['Cair pela metade', 'Aproximadamente dobrar', 'Ficar igual', 'Zerar'],
          correta: 1,
          explicacao: 'Área aberta duas vezes maior permite a passagem de cerca do dobro de partículas.'
        }
      ]
    }
  ];


  /* ============================================================================
     4. UTILITÁRIOS PIXEL ART (320x180)
     ============================================================================ */
  function px(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function pxLine(c, x0, y0, x1, y1, th, color) {
    var steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2));
    c.fillStyle = color;
    for (var i = 0; i <= steps; i++) {
      var u = i / steps;
      c.fillRect(Math.round(x0 + (x1 - x0) * u - th / 2), Math.round(y0 + (y1 - y0) * u - th / 2), th, th);
    }
  }

  function gerarParticulas(x, y, cor, qtd) {
    for (var i = 0; i < qtd; i++) {
      var a = Math.random() * Math.PI * 2;
      var spd = 0.8 + Math.random() * 3.4;
      state.particulas.push({
        x: x, y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.5,
        s: Math.random() < 0.55 ? 3 : 4,
        c: i % 3 === 0 ? '#ffffff' : cor,
        life: 1
      });
    }
  }

  function textoFlutuante(x, y, txt, cor) {
    state.textos.push({ x: x, y: y, txt: txt, cor: cor, life: 1.15 });
  }

  /* ============================================================================
     5. 6 MAPAS 16-BIT (MANTIDOS E ADAPTADOS PARA 320x180 NÍTIDO)
     ============================================================================ */
  function desenharMapa(t, tick, ehBoss) {
    var W = 320, H = 180;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    if (t.id === 'eletron') { g.addColorStop(0, '#041224'); g.addColorStop(1, ehBoss ? '#0e2948' : '#081e36'); }
    else if (t.id === 'fotoeletrico') { g.addColorStop(0, '#120826'); g.addColorStop(1, ehBoss ? '#2e1065' : '#1e1142'); }
    else if (t.id === 'optica') { g.addColorStop(0, '#1a060d'); g.addColorStop(1, ehBoss ? '#4c0519' : '#2a0b16'); }
    else if (t.id === 'termica') { g.addColorStop(0, '#0c080c'); g.addColorStop(1, ehBoss ? '#220e12' : '#180c10'); }
    else if (t.id === 'atomica') { g.addColorStop(0, '#1a1405'); g.addColorStop(1, ehBoss ? '#422d06' : '#2b2009'); }
    else { g.addColorStop(0, '#04170c'); g.addColorStop(1, ehBoss ? '#0b3a1e' : '#072413'); }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = t.cor + (ehBoss ? '28' : '16');
    ctx.lineWidth = 1;
    for (var gx = 0; gx < W; gx += 16) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 146); ctx.stroke(); }
    for (var gy = 0; gy < 146; gy += 16) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    if (t.id === 'eletron') {
      ctx.strokeStyle = '#38bdf840'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(160, 82, 54, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(160, 82, 38, 0, Math.PI * 2); ctx.stroke();
      px(ctx, 26, 32, 268, 5, '#1e3a5f');
      px(ctx, 26, 128, 268, 5, '#1e3a5f');
      for (var i = 0; i < 6; i++) {
        px(ctx, (tick * 1.4 + i * 56) % W, 74 + Math.sin(tick * 0.06 + i) * 14, 5, 2, '#7dd3fc');
      }
    } else if (t.id === 'fotoeletrico') {
      px(ctx, 144, 10, 32, 22, '#312e81');
      px(ctx, 150, 14, 20, 14, '#c084fc');
      var cols = ['#facc15', '#22c55e', '#38bdf8', '#a855f7'];
      for (var f = 0; f < 4; f++) {
        px(ctx, 96 + f * 34, 40, 22, 5, cols[f]);
        ctx.fillStyle = cols[f] + '18';
        ctx.fillRect(96 + f * 34, 45, 22, 101);
      }
    } else if (t.id === 'optica') {
      for (var r = 14; r <= 68; r += 14) {
        ctx.strokeStyle = 'rgba(244,63,94,' + (0.3 - r * 0.003) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(160, 78, r + Math.sin(tick * 0.05) * 2, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = '#fb718555'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 78); ctx.lineTo(W, 78); ctx.stroke();
    } else if (t.id === 'termica') {
      // Câmara Escura Termográfica: curvas sutis de Planck B(λ,T) + escala FLIR lateral + micro-brasas discretas
      // Sem blocos sólidos atrás do Boss para máximo destaque dos instrumentos!
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (var px1 = 16; px1 < W - 12; px1 += 4) {
        var u1 = (px1 - 16) / 280;
        var y1 = 136 - Math.pow(u1 * 2.4, 2.2) * Math.exp(-u1 * 3.8) * 145;
        if (px1 === 16) ctx.moveTo(px1, y1); else ctx.lineTo(px1, y1);
      }
      ctx.stroke();

      ctx.strokeStyle = ehBoss ? 'rgba(251, 146, 60, 0.24)' : 'rgba(251, 146, 60, 0.17)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (var px2 = 16; px2 < W - 12; px2 += 4) {
        var u2 = (px2 - 16) / 280;
        var y2 = 136 - Math.pow(u2 * 2.8, 2.5) * Math.exp(-u2 * 4.4) * 215;
        if (px2 === 16) ctx.moveTo(px2, y2); else ctx.lineTo(px2, y2);
      }
      ctx.stroke();

      // Mini escala termográfica vertical (FLIR) discreta na borda esquerda
      var flirCols = ['#fef08a', '#fb923c', '#dc2626', '#7e22ce', '#1d4ed8'];
      for (var fc = 0; fc < flirCols.length; fc++) {
        px(ctx, 6, 36 + fc * 16, 4, 14, flirCols[fc]);
      }
      px(ctx, 5, 34, 6, 1, '#475569');
      px(ctx, 5, 117, 6, 1, '#475569');

      // Micro-partículas térmicas finas subindo lentamente
      for (var k = 0; k < 10; k++) {
        var ey = 144 - ((tick * 0.55 + k * 21) % 126);
        var ex = 26 + ((k * 33) % 274) + Math.sin(tick * 0.04 + k) * 4;
        px(ctx, ex, ey, 2, 2, k % 2 ? 'rgba(253,224,71,0.55)' : 'rgba(251,146,60,0.45)');
      }
    } else if (t.id === 'atomica') {
      px(ctx, 32, 22, 256, 7, '#713f12');
      px(ctx, 32, 24, 256, 3, '#facc15');
      for (var g2 = 0; g2 < 9; g2++) {
        px(ctx, 48 + g2 * 28, 66 + Math.sin(tick * 0.05 + g2) * 16, 4, 4, '#fde047');
      }
    } else {
      for (var b = 0; b < 4; b++) {
        px(ctx, 118 + b * 22, 34, 17, 46, '#1e293b');
        px(ctx, 120 + b * 22, 36, 13, 42, '#334155');
      }
      for (var rad = 0; rad < 10; rad++) {
        px(ctx, (tick * 1.6 + rad * 35) % W, 42 + ((rad * 23) % 90), 3, 3, '#4ade80');
      }
    }

    // Chão pixelado 16-bit
    px(ctx, 0, 146, W, 34, '#0b101a');
    px(ctx, 0, 146, W, 3, t.cor);
    for (var tx = 0; tx < W; tx += 16) {
      px(ctx, tx, 150, 13, 6, '#141d2e');
      px(ctx, tx + 4, 159, 11, 5, '#0f1624');
    }
  }

  /* ============================================================================
     6. 6 NAVES / VEÍCULOS DO PROF. FÓTON (1 EXCLUSIVA PARA CADA TEMA!)
     ============================================================================ */
  function desenharNaveFoton(t, tick) {
    var bob = Math.round(Math.sin(tick * 0.09) * 3);
    var lunge = state.shipLunge > 0 ? Math.min(12, Math.round((state.shipLunge / 18) * 12)) : 0;
    var recoil = state.shipHit > 0 ? -Math.round((state.shipHit / 16) * 8) : 0;
    var nx = 68 + lunge + recoil;
    var ny = 96 + bob;
    var hitFlash = state.shipHit > 0 && (Math.floor(tick / 2) % 2 === 0);
    var comboAura = state.comboFlash > 0;

    // Aura dourada durante Super Combo 3x
    if (comboAura) {
      ctx.strokeStyle = 'rgba(251,191,36,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(nx + 2, ny + 4, 38, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Jato propulsor animado atrás (mais forte no ataque)
    var chama = (lunge > 0 ? 14 : 8) + Math.round(Math.sin(tick * 0.45) * 3);
    px(ctx, nx - 32 - chama, ny + 3, chama, 8, comboAura ? '#fbbf24' : t.cor);
    px(ctx, nx - 28 - Math.floor(chama * 0.6), ny + 5, Math.max(4, Math.floor(chama * 0.6)), 4, '#ffffff');

    // Cúpula de vidro 16-bit com mini silhueta/capacete dourado do Prof. Fóton pilotando lá dentro
    function desenharCockpitFoton(cx, cy) {
      px(ctx, cx - 10, cy - 11, 20, 11, hitFlash ? '#ff2e3b' : '#334155');
      px(ctx, cx - 8, cy - 9, 16, 9, '#0f172a');
      px(ctx, cx - 7, cy - 8, 14, 7, '#0c4a6e');
      px(ctx, cx - 4, cy - 3, 8, 3, '#f8fafc');
      px(ctx, cx - 3, cy - 7, 6, 4, '#fde047');
      px(ctx, cx - 2, cy - 6, 4, 2, '#ffffff');
      px(ctx, cx + 1, cy - 6, 2, 2, '#38bdf8');
      px(ctx, cx - 6, cy - 8, 5, 2, '#bae6fd');
      px(ctx, cx - 7, cy - 6, 2, 3, '#7dd3fc');
    }

    if (t.naveTipo === 'catodica') {
      desenharCockpitFoton(nx - 2, ny);
      px(ctx, nx - 30, ny - 2, 10, 4, '#0284c7');
      px(ctx, nx - 28, ny, 52, 16, hitFlash ? '#ff2e3b' : '#1e293b');
      px(ctx, nx - 24, ny + 2, 44, 12, hitFlash ? '#fca5a5' : '#0284c7');
      px(ctx, nx - 18, ny + 6, 32, 3, '#38bdf8');
      px(ctx, nx - 14, ny + 14, 28, 4, '#0ea5e9');
      px(ctx, nx + 20, ny + 2, 10, 11, '#7dd3fc');
      px(ctx, nx + 28, ny + 4, 6, 7, '#ffffff');
      state.naveBicoX = nx + 34; state.naveBicoY = ny + 7;
    } else if (t.naveTipo === 'fotovoltaica') {
      desenharCockpitFoton(nx - 2, ny + 2);
      px(ctx, nx - 32, ny + 2, 62, 12, hitFlash ? '#ff2e3b' : '#312e81');
      px(ctx, nx - 28, ny + 4, 54, 8, hitFlash ? '#fca5a5' : '#7c3aed');
      px(ctx, nx - 22, ny + 5, 14, 6, '#1e1b4b');
      px(ctx, nx - 18, ny + 5, 2, 6, '#38bdf8');
      px(ctx, nx - 12, ny + 5, 2, 6, '#38bdf8');
      px(ctx, nx - 20, ny + 12, 40, 4, '#c084fc');
      px(ctx, nx + 24, ny + 4, 9, 8, '#fde047');
      px(ctx, nx + 31, ny + 6, 4, 4, '#ffffff');
      state.naveBicoX = nx + 35; state.naveBicoY = ny + 8;
    } else if (t.naveTipo === 'laser') {
      desenharCockpitFoton(nx - 4, ny + 2);
      px(ctx, nx - 30, ny + 4, 52, 11, hitFlash ? '#ff2e3b' : '#4c0519');
      px(ctx, nx - 24, ny + 1, 38, 12, hitFlash ? '#fca5a5' : '#be123c');
      px(ctx, nx - 26, ny - 3, 12, 5, '#e11d48');
      px(ctx, nx + 12, ny + 3, 18, 8, '#fb7185');
      px(ctx, nx + 28, ny + 5, 8, 4, '#fff1f2');
      state.naveBicoX = nx + 36; state.naveBicoY = ny + 7;
    } else if (t.naveTipo === 'termica') {
      desenharCockpitFoton(nx - 4, ny + 1);
      px(ctx, nx - 28, ny + 1, 48, 15, hitFlash ? '#ff2e3b' : '#431407');
      px(ctx, nx - 24, ny + 3, 40, 11, hitFlash ? '#fca5a5' : '#c2410c');
      px(ctx, nx - 18, ny + 6, 26, 4, '#fb923c');
      px(ctx, nx + 18, ny - 5, 6, 24, '#fb923c');
      px(ctx, nx + 23, ny - 3, 4, 20, '#fef08a');
      state.naveBicoX = nx + 27; state.naveBicoY = ny + 7;
    } else if (t.naveTipo === 'capacitor') {
      desenharCockpitFoton(nx - 2, ny);
      px(ctx, nx - 28, ny, 56, 5, hitFlash ? '#ff2e3b' : '#b45309');
      px(ctx, nx - 26, ny + 1, 52, 3, '#facc15');
      px(ctx, nx - 24, ny + 12, 48, 5, hitFlash ? '#ff2e3b' : '#713f12');
      px(ctx, nx - 22, ny + 13, 44, 3, '#fde047');
      px(ctx, nx - 16, ny + 5, 4, 7, '#475569');
      px(ctx, nx + 12, ny + 5, 4, 7, '#475569');
      px(ctx, nx - 10 + ((tick * 2) % 20), ny + 6, 6, 4, '#38bdf8');
      px(ctx, nx + 26, ny + 4, 6, 6, '#fef08a');
      state.naveBicoX = nx + 32; state.naveBicoY = ny + 7;
    } else {
      desenharCockpitFoton(nx - 2, ny);
      px(ctx, nx - 30, ny, 54, 17, hitFlash ? '#ff2e3b' : '#1e293b');
      px(ctx, nx - 26, ny + 2, 46, 13, hitFlash ? '#fca5a5' : '#334155');
      px(ctx, nx - 22, ny + 4, 14, 8, '#14532d');
      px(ctx, nx - 20, ny + 6, 10, 4, '#22c55e');
      px(ctx, nx - 18, ny + 7, 6, 2, '#dcfce7');
      px(ctx, nx + 22, ny + 3, 10, 10, '#4ade80');
      px(ctx, nx + 29, ny + 5, 4, 6, '#ffffff');
      state.naveBicoX = nx + 33; state.naveBicoY = ny + 8;
    }
  }

  /* ============================================================================
     7. 18 CAPANGAS LABORATORIAIS AUTÊNTICOS (ESTRUTURAS REAIS DOS EXPERIMENTOS!)
     ============================================================================ */
  function desenharSpriteCapanga(c, spriteId, cx, cy, t, flash) {
    var bob = Math.round(Math.sin(t * 0.11) * 2);
    var y = cy + bob;
    var f = flash;

    if (spriteId === 'cap_faisca') {
      // Canhão Eletrônico Catódico: tubo de vidro + filamento incandescente + Wehnelt + feixe
      px(c, cx - 22, y - 7, 42, 14, f ? '#fff' : '#38bdf8');
      px(c, cx - 20, y - 5, 38, 10, '#0b1526');
      px(c, cx - 18, y - 4, 16, 2, '#bae6fd');
      px(c, cx + 18, y - 9, 8, 18, f ? '#fff' : '#475569');
      px(c, cx + 26, y - 5, 4, 3, '#ef4444');
      px(c, cx + 26, y + 2, 4, 3, '#38bdf8');
      px(c, cx + 10, y - 3, 6, 6, '#f97316');
      px(c, cx + 11, y - 2, 4, 4, '#fef08a');
      px(c, cx + 2, y - 5, 5, 10, f ? '#fff' : '#94a3b8');
      px(c, cx - 8, y - 5, 4, 10, f ? '#fff' : '#cbd5e1');
      px(c, cx - 30, y - 1, 38, 2, '#38bdf8');
      var ePos = (Math.floor(t * 1.4) % 24);
      px(c, cx + 4 - ePos, y - 2, 4, 4, '#ffffff');
    } else if (spriteId === 'cap_bobina') {
      // Bobina de Helmholtz real em suporte metálico de laboratório
      px(c, cx - 2, y + 14, 4, 12, f ? '#fff' : '#94a3b8');
      px(c, cx - 10, y + 24, 20, 3, f ? '#fff' : '#475569');
      for (var bi = 0; bi < 32; bi++) {
        var ba = (bi / 32) * Math.PI * 2;
        px(c, cx + Math.cos(ba) * 16 - 2, y - 1 + Math.sin(ba) * 16 - 2, 4, 4, f ? '#fff' : '#78350f');
        px(c, cx + Math.cos(ba) * 14 - 1, y - 1 + Math.sin(ba) * 14 - 1, 3, 3, f ? '#fff' : '#d97706');
        px(c, cx + Math.cos(ba) * 12 - 1, y - 1 + Math.sin(ba) * 12 - 1, 2, 2, f ? '#fff' : '#fbbf24');
      }
      px(c, cx - 8, y - 9, 16, 16, '#070b14');
      var bShift = Math.round(Math.sin(t * 0.2) * 2);
      px(c, cx - 6, y - 5 + bShift, 12, 2, '#38bdf8');
      px(c, cx - 7, y - 1, 14, 2, '#7dd3fc');
      px(c, cx - 6, y + 3 - bShift, 12, 2, '#38bdf8');
      px(c, cx + 16, y + 4, 5, 3, '#ef4444');
      px(c, cx + 16, y + 9, 5, 3, '#0f172a');
    } else if (spriteId === 'cap_placas') {
      // Placas Defletoras Paralelas de Thomson com campo E e trajetória parabólica
      px(c, cx - 16, y - 18, 4, 36, f ? '#fff' : '#475569');
      px(c, cx + 12, y - 18, 4, 36, f ? '#fff' : '#475569');
      px(c, cx - 22, y - 15, 44, 5, f ? '#fff' : '#f59e0b');
      px(c, cx - 20, y - 14, 40, 2, '#fef08a');
      px(c, cx - 22, y + 10, 44, 5, f ? '#fff' : '#0284c7');
      px(c, cx - 20, y + 11, 40, 2, '#7dd3fc');
      for (var ex = -12; ex <= 12; ex += 8) {
        px(c, cx + ex, y - 8, 2, 4, 'rgba(250,204,21,0.45)');
        px(c, cx + ex, y, 2, 4, 'rgba(250,204,21,0.45)');
        px(c, cx + ex, y + 6, 2, 3, 'rgba(250,204,21,0.45)');
      }
      for (var ep = 0; ep < 14; ep++) {
        px(c, cx + 18 - ep * 3, y + 1 - Math.round(ep * ep * 0.055), 2, 2, '#38bdf8');
      }
      var eStep = Math.floor(t * 0.5) % 14;
      px(c, cx + 18 - eStep * 3 - 1, y - Math.round(eStep * eStep * 0.055), 4, 4, '#ffffff');
    } else if (spriteId === 'cap_lampada') {
      // Lâmpada de Vapor de Mercúrio (Hg) em chaminé metálica de bancada
      px(c, cx - 2, y + 14, 4, 12, f ? '#fff' : '#94a3b8');
      px(c, cx - 10, y + 24, 20, 3, f ? '#fff' : '#475569');
      px(c, cx - 9, y - 22, 18, 6, f ? '#fff' : '#334155');
      px(c, cx - 7, y - 20, 14, 2, '#0f172a');
      px(c, cx - 12, y - 16, 24, 30, f ? '#fff' : '#1e1b4b');
      px(c, cx - 10, y - 14, 20, 26, f ? '#fff' : '#312e81');
      px(c, cx - 15, y - 7, 5, 14, f ? '#fff' : '#475569');
      px(c, cx - 13, y - 5, 7, 10, '#c084fc');
      px(c, cx - 12, y - 3, 4, 6, '#ffffff');
      var uvP = Math.floor(t * 0.45) % 10;
      px(c, cx - 18 - uvP, y - 4, 3, 2, '#a78bfa');
      px(c, cx - 22 - ((uvP + 4) % 10), y, 4, 2, '#e879f9');
      px(c, cx - 19 - ((uvP + 7) % 10), y + 4, 3, 2, '#38bdf8');
    } else if (spriteId === 'cap_prisma') {
      // Prisma Óptico de Vidro sobre Mesa Goniométrica com dispersão espectral
      px(c, cx - 16, y + 11, 32, 4, f ? '#fff' : '#64748b');
      px(c, cx - 3, y + 15, 6, 10, f ? '#fff' : '#94a3b8');
      for (var pr = 0; pr < 24; pr += 2) {
        var pw = 2 + Math.round(pr * 1.15);
        px(c, cx - pw / 2, y - 13 + pr, pw, 2, f ? '#fff' : '#7dd3fc');
        if (pw > 6) {
          px(c, cx - pw / 2 + 2, y - 13 + pr, pw - 4, 2, '#1e293b');
        }
      }
      pxLine(c, cx - 2, y - 9, cx - 9, y + 7, 2, '#e0f2fe');
      pxLine(c, cx + 26, y + 2, cx + 6, y - 1, 2, '#ffffff');
      pxLine(c, cx - 7, y - 1, cx - 28, y - 9, 2, '#ef4444');
      pxLine(c, cx - 7, y, cx - 28, y - 3, 2, '#facc15');
      pxLine(c, cx - 7, y + 1, cx - 28, y + 3, 2, '#22c55e');
      pxLine(c, cx - 7, y + 2, cx - 28, y + 9, 2, '#a855f7');
    } else if (spriteId === 'cap_capacitor') {
      // Eletrômetro / Microamperímetro Analógico de Bancada
      px(c, cx - 18, y - 14, 36, 30, f ? '#fff' : '#1e293b');
      px(c, cx - 16, y - 12, 32, 26, f ? '#fff' : '#334155');
      px(c, cx - 13, y - 10, 26, 15, '#f8fafc');
      px(c, cx - 11, y - 8, 22, 2, '#94a3b8');
      px(c, cx - 9, y - 8, 2, 3, '#0f172a');
      px(c, cx - 1, y - 9, 2, 4, '#0f172a');
      px(c, cx + 7, y - 8, 2, 3, '#0f172a');
      pxLine(c, cx, y + 4, cx + Math.sin(t * 0.22) * 10, y - 7, 2, '#ef4444');
      px(c, cx - 2, y + 2, 4, 4, '#0f172a');
      px(c, cx - 11, y + 8, 5, 5, '#ef4444');
      px(c, cx - 10, y + 9, 3, 3, '#fca5a5');
      px(c, cx + 6, y + 8, 5, 5, '#0f172a');
      px(c, cx + 7, y + 9, 3, 3, '#64748b');
    } else if (spriteId === 'cap_espelho') {
      // Espelho Óptico Aluminizado em Suporte Cinemático de Precisão
      px(c, cx + 2, y + 14, 4, 12, f ? '#fff' : '#94a3b8');
      px(c, cx - 6, y + 24, 20, 3, f ? '#fff' : '#475569');
      px(c, cx + 2, y - 16, 10, 32, f ? '#fff' : '#1e293b');
      px(c, cx + 12, y - 12, 6, 4, '#fbbf24');
      px(c, cx + 12, y + 8, 6, 4, '#fbbf24');
      px(c, cx - 6, y - 18, 10, 36, f ? '#fff' : '#94a3b8');
      px(c, cx - 5, y - 16, 6, 32, '#e0f2fe');
      px(c, cx - 4, y - 12, 2, 10, '#ffffff');
      pxLine(c, cx - 28, y - 10, cx - 5, y, 2, '#f43f5e');
      pxLine(c, cx - 5, y, cx - 28, y + 10, 2, '#fb7185');
      px(c, cx - 7, y - 2, 4, 4, '#ffffff');
    } else if (spriteId === 'cap_franja') {
      // Anteparo Óptico projetando Anéis Concêntricos de Interferência de Michelson
      px(c, cx - 2, y + 16, 4, 10, f ? '#fff' : '#94a3b8');
      px(c, cx - 19, y - 19, 38, 36, f ? '#fff' : '#475569');
      px(c, cx - 16, y - 16, 32, 30, '#09040a');
      var fPhase = (Math.floor(t * 0.18) % 2 === 0);
      for (var ri = 0; ri < 24; ri++) {
        var ra = (ri / 24) * Math.PI * 2;
        px(c, cx + Math.cos(ra) * 12 - 1, y - 1 + Math.sin(ra) * 11 - 1, 2, 2, fPhase ? '#f43f5e' : '#4c0519');
        px(c, cx + Math.cos(ra) * 7 - 1, y - 1 + Math.sin(ra) * 6.5 - 1, 2, 2, fPhase ? '#4c0519' : '#fb7185');
      }
      px(c, cx - 3, y - 4, 6, 6, fPhase ? '#fecdd3' : '#f43f5e');
      px(c, cx - 1, y - 2, 2, 2, '#ffffff');
    } else if (spriteId === 'cap_engrenagem') {
      // Parafuso Micrométrico de Precisão (bancada do Interferômetro)
      var mSlide = Math.round(Math.sin(t * 0.16) * 3);
      px(c, cx - 28 + mSlide, y - 3, 14, 6, f ? '#fff' : '#cbd5e1');
      px(c, cx - 28 + mSlide, y - 2, 12, 2, '#ffffff');
      px(c, cx - 14, y - 7, 16, 14, f ? '#fff' : '#64748b');
      px(c, cx - 12, y - 5, 12, 10, '#94a3b8');
      px(c, cx - 10, y - 1, 10, 2, '#0f172a');
      px(c, cx - 8, y - 4, 2, 3, '#0f172a');
      px(c, cx - 4, y - 4, 2, 3, '#0f172a');
      px(c, cx + 2, y - 10, 18, 20, f ? '#fff' : '#334155');
      px(c, cx + 4, y - 8, 14, 16, f ? '#fff' : '#e11d48');
      var knurl = Math.floor(t * 0.3) % 4;
      for (var ky = -6 + knurl; ky <= 6; ky += 4) {
        px(c, cx + 6, y + ky, 10, 2, '#fecdd3');
      }
      px(c, cx + 20, y - 5, 7, 10, f ? '#fff' : '#fbbf24');
    } else if (spriteId === 'cap_brasa') {
      // Forno / Cavidade de Corpo Negro de Laboratório
      px(c, cx - 12, y + 14, 5, 8, f ? '#fff' : '#475569');
      px(c, cx + 7, y + 14, 5, 8, f ? '#fff' : '#475569');
      px(c, cx - 14, y - 15, 32, 30, f ? '#fff' : '#334155');
      px(c, cx - 12, y - 13, 28, 26, f ? '#fff' : '#475569');
      px(c, cx - 8, y - 15, 2, 30, '#1e293b');
      px(c, cx + 8, y - 15, 2, 30, '#1e293b');
      px(c, cx - 20, y - 11, 10, 22, f ? '#fff' : '#7c2d12');
      px(c, cx - 19, y - 9, 8, 18, '#dc2626');
      px(c, cx - 18, y - 7, 6, 14, '#f97316');
      var coreG = Math.floor(t * 0.25) % 2 === 0;
      px(c, cx - 17, y - 4, 4, 8, coreG ? '#fef08a' : '#facc15');
      px(c, cx - 16, y - 2, 2, 4, '#ffffff');
      px(c, cx + 18, y - 2, 8, 4, '#fbbf24');
    } else if (spriteId === 'cap_vidro') {
      // Lâmina de Vidro Filtro Infravermelho em Porta-Filtro sobre Haste
      px(c, cx - 2, y + 16, 4, 10, f ? '#fff' : '#94a3b8');
      px(c, cx - 9, y + 24, 18, 3, f ? '#fff' : '#475569');
      px(c, cx - 8, y - 18, 16, 34, f ? '#fff' : '#1e293b');
      px(c, cx - 5, y - 15, 10, 28, f ? '#fff' : '#0284c7');
      px(c, cx - 3, y - 13, 6, 24, '#7dd3fc');
      pxLine(c, cx - 3, y - 10, cx + 2, y - 2, 2, '#ffffff');
      pxLine(c, cx - 3, y + 2, cx + 2, y + 10, 2, '#e0f2fe');
      var irB = Math.round(Math.sin(t * 0.25) * 2);
      px(c, cx - 18 + irB, y - 6, 6, 2, '#fb923c');
      px(c, cx - 16 + irB, y, 6, 2, '#f97316');
      px(c, cx - 18 + irB, y + 6, 6, 2, '#fb923c');
      px(c, cx - 10, y - 9, 2, 18, '#fef08a');
    } else if (spriteId === 'cap_termopilha') {
      // Termopilha de Moll autêntica: cone refletor metálico + corpo cilíndrico + bornes (+ / -) + haste
      // Haste metálica do suporte de laboratório
      px(c, cx + 4, y + 10, 4, 16, f ? '#fff' : '#94a3b8');
      px(c, cx + 2, y + 8, 8, 4, f ? '#fff' : '#475569');
      // Cone refletor metálico polido voltado para a esquerda (estreitando da esquerda para a direita)
      px(c, cx - 24, y - 15, 4, 30, f ? '#fff' : '#e2e8f0');
      px(c, cx - 20, y - 13, 4, 26, f ? '#fff' : '#cbd5e1');
      px(c, cx - 16, y - 11, 4, 22, f ? '#fff' : '#94a3b8');
      px(c, cx - 12, y - 9, 5, 18, f ? '#fff' : '#64748b');
      // Interior escuro do cone + junção termelétrica enegrecida no fundo
      px(c, cx - 22, y - 11, 4, 22, '#0f172a');
      px(c, cx - 18, y - 8, 4, 16, '#1e293b');
      px(c, cx - 14, y - 5, 4, 10, '#090d16');
      // Brilho metálico superior no cone e sensor IR no fundo
      px(c, cx - 23, y - 13, 10, 2, '#ffffff');
      px(c, cx - 12, y - 2, 3, 4, (Math.floor(t * 0.2) % 2 === 0) ? '#fb923c' : '#fde047');
      // Corpo cilíndrico escuro da termopilha com aletas
      px(c, cx - 7, y - 9, 20, 18, f ? '#fff' : '#1e293b');
      px(c, cx - 5, y - 7, 16, 14, f ? '#fff' : '#334155');
      px(c, cx - 3, y - 9, 2, 18, '#0f172a');
      px(c, cx + 3, y - 9, 2, 18, '#0f172a');
      px(c, cx + 9, y - 9, 2, 18, '#0f172a');
      // Bornes de ligação banana (+ vermelho e - preto/azul) na traseira
      px(c, cx + 13, y - 6, 5, 4, '#ef4444');
      px(c, cx + 18, y - 5, 3, 2, '#fca5a5');
      px(c, cx + 13, y + 2, 5, 4, '#0f172a');
      px(c, cx + 18, y + 3, 3, 2, '#94a3b8');
      // Ondas de radiação infravermelha entrando na boca do cone
      var irShift = Math.round(Math.sin(t * 0.25) * 2);
      px(c, cx - 30 + irShift, y - 6, 3, 2, '#fb923c');
      px(c, cx - 28 + irShift, y, 4, 2, '#f97316');
      px(c, cx - 30 + irShift, y + 5, 3, 2, '#fb923c');
    } else if (spriteId === 'cap_atomizador') {
      // Atomizador de Óleo de Millikan autêntico: frasco de vidro com óleo + bico borrifador + pera de borracha
      var squeeze = Math.round(Math.sin(t * 0.24) * 2);
      // Frasco de vidro transparente (contorno ciano claro + interior escuro)
      px(c, cx - 12, y - 2, 20, 22, f ? '#fff' : '#7dd3fc');
      px(c, cx - 10, y, 16, 18, '#0f172a');
      // Nível de óleo dourado no interior do frasco
      px(c, cx - 10, y + 6, 16, 12, f ? '#fff' : '#ca8a04');
      px(c, cx - 10, y + 6, 16, 3, f ? '#fff' : '#facc15');
      // Tubo pescador interno mergulhado no óleo
      px(c, cx - 3, y - 6, 2, 22, '#e2e8f0');
      // Reflexo especular do vidro à esquerda
      px(c, cx - 9, y + 1, 2, 14, '#e0f2fe');
      // Gargalo e cabeçote metálico de latão
      px(c, cx - 7, y - 8, 10, 6, f ? '#fff' : '#b45309');
      px(c, cx - 5, y - 14, 6, 6, f ? '#fff' : '#fbbf24');
      // Bico fino horizontal apontando para a esquerda
      px(c, cx - 19, y - 13, 14, 3, f ? '#fff' : '#fde047');
      px(c, cx - 22, y - 12, 4, 2, '#ffffff');
      // Névoa animada de microgotas saindo do bico
      var mist = Math.floor(t * 0.4) % 8;
      px(c, cx - 25 - mist, y - 15, 2, 2, '#fef08a');
      px(c, cx - 27 - ((mist + 3) % 8), y - 11, 2, 2, '#facc15');
      px(c, cx - 24 - ((mist + 5) % 8), y - 8, 2, 2, '#fde047');
      // Tubo lateral + Pera de borracha que comprime ritmicamente à direita
      px(c, cx + 1, y - 12, 8, 3, '#64748b');
      px(c, cx + 9, y - 15 + Math.max(0, squeeze), 12 - squeeze, 11 - Math.abs(squeeze), f ? '#fff' : '#991b1b');
      px(c, cx + 11, y - 13 + Math.max(0, squeeze), 8 - squeeze, 6 - Math.abs(squeeze), f ? '#fff' : '#dc2626');
      px(c, cx + 12, y - 13 + Math.max(0, squeeze), 3, 2, '#fca5a5');
    } else if (spriteId === 'cap_gota') {
      // Gota de óleo dourada translúcida (silhueta de gota limpa, brilho especular e cargas e- orbitando)
      // Anel equipotencial discreto
      for (var gr = 0; gr < 16; gr++) {
        var ga = (gr / 16) * Math.PI * 2 + t * 0.04;
        px(c, cx + Math.cos(ga) * 20 - 1, y + 2 + Math.sin(ga) * 16 - 1, 2, 2, 'rgba(56,189,248,0.35)');
      }
      // Silhueta pixel-art suave de gota (ponta fina no topo, bojo redondo embaixo)
      var dropRows = [
        [-1, -18, 2], [-2, -16, 4], [-3, -14, 6], [-5, -12, 10],
        [-7, -10, 14], [-9, -8, 18], [-11, -6, 22], [-12, -4, 24],
        [-13, -2, 26], [-13, 0, 26], [-13, 2, 26], [-13, 4, 26],
        [-12, 6, 24], [-11, 8, 22], [-9, 10, 18], [-7, 12, 14], [-4, 14, 8]
      ];
      for (var dr = 0; dr < dropRows.length; dr++) {
        var dRow = dropRows[dr];
        // Contorno âmbar escuro
        px(c, cx + dRow[0], y + dRow[1], dRow[2], 2, f ? '#fff' : '#92400e');
        // Corpo dourado translúcido interno
        if (dRow[2] > 4) {
          px(c, cx + dRow[0] + 2, y + dRow[1], dRow[2] - 4, 2, f ? '#fff' : (dr < 7 ? '#fde047' : '#f59e0b'));
        }
        // Núcleo luminoso quente
        if (dRow[2] > 12 && dr >= 6 && dr <= 13) {
          px(c, cx + dRow[0] + 5, y + dRow[1], dRow[2] - 10, 2, f ? '#fff' : '#facc15');
        }
      }
      // Brilho especular branco curvo (dá aparência líquida translúcida)
      px(c, cx - 7, y - 4, 3, 6, '#ffffff');
      px(c, cx - 5, y - 8, 2, 4, '#fef9c3');
      px(c, cx - 6, y + 4, 2, 2, '#fef9c3');
      // 3 cargas elementares (e-) discretas orbitando a gota
      for (var qe = 0; qe < 3; qe++) {
        var qAng = t * 0.14 + qe * ((Math.PI * 2) / 3);
        var qx = cx + Math.cos(qAng) * 20;
        var qy = y + 2 + Math.sin(qAng) * 16;
        px(c, qx - 2, qy - 2, 5, 5, '#38bdf8');
        px(c, qx - 1, qy - 1, 3, 3, '#ffffff');
      }
    } else if (spriteId === 'cap_raiox') {
      // Tubo de Raios-X de Coolidge/Röntgen autêntico: bulbo esférico de vidro + pescoços + cátodo + ânodo a 45°
      // Pescoços cilíndricos de vidro (esquerda e direita)
      px(c, cx - 26, y - 5, 16, 10, f ? '#fff' : '#38bdf8');
      px(c, cx - 24, y - 3, 14, 6, '#0c1929');
      px(c, cx + 10, y - 5, 16, 10, f ? '#fff' : '#38bdf8');
      px(c, cx + 10, y - 3, 14, 6, '#0c1929');
      // Terminais metálicos de alta tensão nas pontas
      px(c, cx - 29, y - 6, 4, 12, f ? '#fff' : '#94a3b8');
      px(c, cx + 25, y - 6, 4, 12, f ? '#fff' : '#94a3b8');
      // Bulbo esférico central de vidro (contorno luminoso + vácuo interno)
      var bulbRows = [
        [-6, -14, 12], [-9, -12, 18], [-11, -10, 22], [-13, -8, 26],
        [-14, -6, 28], [-14, -4, 28], [-14, -2, 28], [-14, 0, 28],
        [-14, 2, 28], [-14, 4, 28], [-13, 6, 26], [-11, 8, 22],
        [-9, 10, 18], [-6, 12, 12]
      ];
      for (var br = 0; br < bulbRows.length; br++) {
        var bRow = bulbRows[br];
        px(c, cx + bRow[0], y + bRow[1], bRow[2], 2, f ? '#fff' : '#7dd3fc');
        if (bRow[2] > 4) {
          px(c, cx + bRow[0] + 2, y + bRow[1], bRow[2] - 4, 2, '#0b1526');
        }
      }
      // Reflexo especular do vidro no bulbo
      px(c, cx - 8, y - 10, 6, 2, '#e0f2fe');
      px(c, cx - 10, y - 8, 3, 3, '#e0f2fe');
      // Cátodo à esquerda (filamento incandescente) + feixe de elétrons horizontal
      px(c, cx - 22, y - 1, 10, 2, '#94a3b8');
      px(c, cx - 12, y - 3, 4, 6, '#f97316');
      px(c, cx - 11, y - 2, 2, 4, '#fef08a');
      px(c, cx - 8, y - 1, 9, 2, '#38bdf8');
      // Ânodo de cobre com alvo inclinado a 45° no centro do bulbo
      px(c, cx + 6, y - 2, 18, 4, f ? '#fff' : '#b45309');
      px(c, cx + 6, y - 1, 16, 2, '#f59e0b');
      // Chanfro a 45° do alvo de tungstênio/cobre
      px(c, cx + 1, y - 4, 5, 2, '#fbbf24');
      px(c, cx + 2, y - 2, 5, 2, '#f59e0b');
      px(c, cx + 3, y, 5, 2, '#d97706');
      px(c, cx + 4, y + 2, 4, 2, '#b45309');
      // Ponto focal incandescente + feixe de Raios-X emitido para baixo-esquerda
      px(c, cx + 1, y - 2, 3, 3, '#ffffff');
      var xrPulse = Math.floor(t * 0.35) % 3;
      px(c, cx - 2 - xrPulse * 2, y + 4 + xrPulse * 2, 3, 2, '#fef08a');
      px(c, cx - 5 - xrPulse * 2, y + 9 + xrPulse * 2, 5, 2, '#38bdf8');
      px(c, cx - 9 - xrPulse * 2, y + 14 + xrPulse * 2, 7, 2, '#7dd3fc');
    } else if (spriteId === 'cap_manto') {
      // Fonte Radioativa (Camisa de Tório em porta-fonte metálico com selo de radiação)
      px(c, cx - 2, y + 14, 4, 11, f ? '#fff' : '#94a3b8');
      px(c, cx - 15, y - 15, 30, 30, f ? '#fff' : '#334155');
      px(c, cx - 12, y - 12, 24, 24, f ? '#fff' : '#facc15');
      px(c, cx - 8, y - 8, 16, 16, '#052e16');
      px(c, cx - 6, y - 6, 12, 12, f ? '#fff' : '#22c55e');
      px(c, cx - 4, y - 4, 8, 8, '#bbf7d0');
      px(c, cx - 6, y - 1, 12, 2, '#14532d');
      px(c, cx - 1, y - 6, 2, 12, '#14532d');
      var rOrb = (Math.floor(t * 0.4) % 10);
      px(c, cx - 18 - rOrb, y - 6, 3, 2, '#4ade80');
      px(c, cx - 20 - ((rOrb + 4) % 10), y + 4, 3, 2, '#facc15');
    } else if (spriteId === 'cap_chumbo') {
      // Bloco / Castelo Blindado de Chumbo com Fenda Colimadora Horizontal
      px(c, cx - 18, y - 18, 36, 36, f ? '#fff' : '#1e293b');
      px(c, cx - 16, y - 16, 32, 32, f ? '#fff' : '#475569');
      px(c, cx - 16, y - 16, 32, 3, '#94a3b8');
      px(c, cx - 16, y + 13, 32, 3, '#0f172a');
      px(c, cx - 18, y - 3, 36, 6, '#052e16');
      px(c, cx - 28, y - 1, 46, 2, '#4ade80');
      var colP = (Math.floor(t * 1.2) % 24);
      px(c, cx + 10 - colP, y - 2, 5, 4, '#bbf7d0');
    } else {
      // Tubo Detector Geiger-Müller autêntico (cilindro metálico + janela de mica + cabo coaxial)
      px(c, cx - 25, y - 9, 5, 18, f ? '#fff' : '#94a3b8');
      px(c, cx - 26, y - 7, 3, 14, '#fef08a');
      px(c, cx - 20, y - 11, 38, 22, f ? '#fff' : '#1e293b');
      px(c, cx - 18, y - 9, 34, 18, f ? '#fff' : '#334155');
      px(c, cx - 18, y - 9, 34, 3, '#64748b');
      px(c, cx - 14, y - 4, 24, 8, '#052e16');
      px(c, cx - 14, y - 1, 24, 2, '#fbbf24');
      var gmSpark = (Math.floor(t * 0.35) % 4 === 0);
      if (gmSpark) {
        px(c, cx - 6, y - 3, 8, 6, '#4ade80');
        px(c, cx - 3, y - 1, 4, 2, '#ffffff');
      }
      px(c, cx + 18, y - 5, 6, 10, f ? '#fff' : '#94a3b8');
      px(c, cx + 24, y - 2, 7, 4, '#22c55e');
    }
  }

  /* ============================================================================
     8. 9 BOSSES EXCLUSIVOS EM ALTA RESOLUÇÃO PIXEL-ART 1:1 (DESIGN APROVADO + NITIDEZ!)
     ============================================================================ */
  function desenharSpriteBoss(c, bossId, cx, cy, tick, enraged, flash) {
    var t = tick * 0.032;
    var bob = Math.round(Math.sin(t * (enraged ? 5.0 : 2.4)) * (enraged ? 4 : 3));
    var y = cy + bob;
    var cMain = flash ? '#ffffff' : (enraged ? '#ff2e3b' : '#dc2626');
    var cDark = flash ? '#fde68a' : '#1b0d14';
    var cIron = flash ? '#ffffff' : '#475569';
    var cSteel = flash ? '#ffffff' : '#94a3b8';
    var cRim = flash ? '#ffffff' : '#64748b';
    var cGlow = flash ? '#ffffff' : '#f97316';
    var cGold = flash ? '#ffffff' : '#fbbf24';

    if (bossId === 'exp01_fotoeletrico') {
      // Câmara Fotoelétrica de Planck em alta nitidez 1:1 + 4 filtros orbitais coloridos
      px(c, cx - 34, y - 16, 68, 44, cRim);
      px(c, cx - 32, y - 14, 64, 40, cDark);
      px(c, cx - 26, y - 8, 52, 28, '#08040e');
      // Reflexo de vidro da câmara de vácuo
      px(c, cx - 24, y - 6, 18, 2, '#334155');
      // Placa catódica metálica (esquerda) e coletor anódico (direita)
      px(c, cx - 22, y - 4, 8, 20, '#b45309');
      px(c, cx - 20, y - 2, 5, 16, cGold);
      px(c, cx + 14, y - 2, 8, 16, '#5b21b6');
      px(c, cx + 15, y, 5, 12, '#a78bfa');
      // Terminais laterais de potencial de corte V0
      px(c, cx - 38, y + 2, 4, 6, '#ef4444');
      px(c, cx + 34, y + 2, 4, 6, '#38bdf8');
      // Fotoelétrons arrancados cruzando a câmara
      for (var pe = 0; pe < 3; pe++) {
        var exF = cx - 12 + ((t * (enraged ? 38 : 20) + pe * 9) % 24);
        px(c, exF, y + 1 + (pe - 1) * 5, 5, 3, '#fef08a');
        px(c, exF + 1, y + 2 + (pe - 1) * 5, 2, 1, '#ffffff');
      }
      // 4 filtros monocromáticos orbitando acima da câmara
      var fc = enraged ? ['#ff2e3b', '#c084fc', '#fbbf24', '#ff2e3b'] : ['#8b5cf6', '#38bdf8', '#22c55e', '#fbbf24'];
      for (var i = 0; i < 4; i++) {
        var ang = t * (enraged ? 3.5 : 1.7) + i * (Math.PI / 2);
        var fxB = Math.round(cx + Math.cos(ang) * 32);
        var fyB = Math.round(y - 30 + Math.sin(ang) * 7);
        px(c, fxB - 6, fyB - 6, 12, 12, cIron);
        px(c, fxB - 5, fyB - 5, 10, 10, '#1e293b');
        px(c, fxB - 3, fyB - 3, 6, 6, flash ? '#fff' : fc[i]);
        px(c, fxB - 2, fyB - 2, 2, 2, '#ffffff');
      }
    } else if (bossId === 'exp02_deflexao') {
      // Tubo de Deflexão Eletrostática de Thomson em alta nitidez 1:1
      // Terminais/canhão esquerdo e anteparo direito
      px(c, cx - 44, y - 14, 14, 28, cIron);
      px(c, cx - 42, y - 12, 10, 24, '#1e293b');
      px(c, cx - 40, y - 4, 6, 8, '#f97316');
      px(c, cx + 30, y - 14, 14, 28, cIron);
      px(c, cx + 32, y - 12, 10, 24, '#0f291e');
      px(c, cx + 34, y - 10, 4, 20, '#22c55e');
      // Ampola de vidro central com moldura dupla
      px(c, cx - 30, y - 20, 60, 40, '#38bdf8');
      px(c, cx - 28, y - 18, 56, 36, cDark);
      px(c, cx - 25, y - 15, 50, 30, '#070b14');
      px(c, cx - 22, y - 13, 18, 2, '#1e3a5f');
      // Placas paralelas + / - externas e internas
      px(c, cx - 22, y - 25, 44, 5, '#b45309');
      px(c, cx - 20, y - 24, 40, 3, cGold);
      px(c, cx - 22, y + 20, 44, 5, '#0369a1');
      px(c, cx - 20, y + 21, 40, 3, '#38bdf8');
      // Feixe catódico defletindo em parábola nítida
      for (var k = 0; k < 24; k++) {
        var dy = Math.round(Math.sin(t * 2.8) * 0.025 * k * k);
        px(c, cx - 24 + k * 2, y + dy - 1, 2, 3, enraged ? '#ff2e3b' : '#38bdf8');
        if (k % 4 === 0) px(c, cx - 24 + k * 2, y + dy, 2, 1, '#ffffff');
      }
    } else if (bossId === 'exp03_michelson') {
      // Interferômetro de Michelson completo em alta nitidez 1:1
      // Canhão Laser He-Ne à esquerda
      px(c, cx - 50, y - 7, 18, 14, cIron);
      px(c, cx - 48, y - 5, 14, 10, '#1e293b');
      px(c, cx - 46, y - 2, 10, 4, '#be123c');
      // Feixes ópticos perpendiculares em cruz (horizontal e vertical)
      px(c, cx - 32, y - 2, 68, 4, cMain);
      px(c, cx - 32, y - 1, 68, 2, '#fda4af');
      px(c, cx - 2, y - 34, 4, 66, cMain);
      px(c, cx - 1, y - 34, 2, 66, '#fda4af');
      // Divisor de feixes (beam splitter) a 45° no centro com brilho de vidro
      for (var m = -12; m <= 12; m += 2) {
        px(c, cx + m - 2, y + m - 2, 4, 4, flash ? '#fff' : '#38bdf8');
        px(c, cx + m - 1, y + m - 1, 2, 2, '#e0f2fe');
      }
      // Espelho fixo superior (M1) em suporte metálico
      px(c, cx - 18, y - 40, 36, 5, cIron);
      px(c, cx - 16, y - 36, 32, 4, cGold);
      px(c, cx - 14, y - 33, 28, 2, '#e0f2fe');
      // Anteparo de franjas inferior
      px(c, cx - 14, y + 31, 28, 6, cIron);
      px(c, cx - 10, y + 32, 20, 4, '#4c0519');
      px(c, cx - 4, y + 33, 8, 2, '#fb7185');
      // Espelho móvel direito (M2) acoplado ao micrômetro
      var go = Math.round(Math.sin(t * 2.8) * 3);
      px(c, cx + 34 + go, y - 18, 5, 36, cGold);
      px(c, cx + 33 + go, y - 16, 2, 32, '#e0f2fe');
      px(c, cx + 39 + go, y - 10, 12, 20, cIron);
      px(c, cx + 41 + go, y - 6, 8, 12, '#334155');
      px(c, cx + 49 + go, y - 3, 4, 6, cGold);
    } else if (bossId === 'exp04_helmholtz') {
      // Par de Bobinas de Helmholtz e Bulbo e/m em alta nitidez 1:1
      // Bobinas esquerda e direita com enrolamento detalhado de cobre
      px(c, cx - 42, y - 30, 12, 60, '#78350f');
      px(c, cx - 40, y - 28, 8, 56, '#b45309');
      px(c, cx - 38, y - 26, 4, 52, cGold);
      px(c, cx + 30, y - 30, 12, 60, '#78350f');
      px(c, cx + 32, y - 28, 8, 56, '#b45309');
      px(c, cx + 34, y - 26, 4, 52, cGold);
      // Haste/suporte base unindo as bobinas
      px(c, cx - 36, y + 30, 72, 5, cIron);
      // Bulbo esférico central de gás nobre
      px(c, cx - 26, y - 26, 52, 52, '#38bdf8');
      px(c, cx - 24, y - 24, 48, 48, '#070914');
      px(c, cx - 18, y - 20, 10, 2, '#7dd3fc');
      // Órbita circular luminosa dos elétrons (raio r = mv/eB)
      var rOrb = enraged ? 15 + Math.sin(t * 7) * 2 : 17;
      for (var h = 0; h < 28; h++) {
        var ah = (h / 28) * Math.PI * 2;
        px(c, Math.round(cx + Math.cos(ah) * rOrb) - 1, Math.round(y + Math.sin(ah) * rOrb) - 1, 2, 2, enraged ? '#ff2e3b' : '#38bdf8');
      }
      var ea = t * (enraged ? 7 : 3.2);
      px(c, Math.round(cx + Math.cos(ea) * rOrb) - 3, Math.round(y + Math.sin(ea) * rOrb) - 3, 6, 6, '#7dd3fc');
      px(c, Math.round(cx + Math.cos(ea) * rOrb) - 2, Math.round(y + Math.sin(ea) * rOrb) - 2, 4, 4, '#ffffff');
    } else if (bossId === 'exp05_wien') {
      // Sentinela de Wien em alta nitidez 1:1: câmara seletora + placas + / - + BOBINA CIRCULAR DE WIEN ao lado
      // Câmara principal do filtro de velocidades
      px(c, cx - 44, y - 22, 50, 44, cRim);
      px(c, cx - 42, y - 20, 46, 40, cDark);
      px(c, cx - 37, y - 15, 36, 30, '#070b16');
      // Placas elétricas paralelas (+ dourada em cima, - ciano embaixo)
      px(c, cx - 34, y - 14, 30, 4, '#b45309');
      px(c, cx - 34, y - 13, 30, 2, cGold);
      px(c, cx - 34, y + 10, 30, 4, '#0369a1');
      px(c, cx - 34, y + 11, 30, 2, '#38bdf8');
      // Suporte estrutural ligando a câmara à bobina circular lateral
      px(c, cx + 6, y - 6, 10, 12, cIron);
      px(c, cx + 8, y - 4, 6, 8, cSteel);
      // Bobina circular de Wien ao lado (anel pixel-art nítido de cobre e ouro, raio 21px)
      var bxW = cx + 25;
      var byW = y;
      for (var wi = 0; wi < 44; wi++) {
        var wa = (wi / 44) * Math.PI * 2;
        px(c, Math.round(bxW + Math.cos(wa) * 21) - 2, Math.round(byW + Math.sin(wa) * 21) - 2, 4, 4, flash ? '#fff' : '#78350f');
        px(c, Math.round(bxW + Math.cos(wa) * 18) - 2, Math.round(byW + Math.sin(wa) * 18) - 2, 4, 4, flash ? '#fff' : '#d97706');
        px(c, Math.round(bxW + Math.cos(wa) * 16) - 1, Math.round(byW + Math.sin(wa) * 16) - 1, 2, 2, flash ? '#fff' : '#fef08a');
      }
      // Interior escuro da bobina com indicação de campo magnético B (×)
      px(c, bxW - 10, byW - 10, 20, 20, '#09040e');
      var bPulse = enraged ? '#ff2e3b' : '#38bdf8';
      pxLine(c, bxW - 6, byW - 6, bxW + 6, byW + 6, 2, bPulse);
      pxLine(c, bxW + 6, byW - 6, bxW - 6, byW + 6, 2, bPulse);
      // Feixe selecionado (v = E/B) reto atravessando a câmara e a fenda
      px(c, cx - 48, y - 1, 58, 3, enraged ? '#ff2e3b' : '#38bdf8');
      px(c, cx - 40 + ((t * 48) % 44), y - 2, 8, 5, '#fef08a');
      px(c, cx - 38 + ((t * 48) % 44), y - 1, 4, 3, '#ffffff');
      // Partícula desviada curvando para a placa inferior
      var devX = (t * 32) % 30;
      px(c, cx - 36 + devX, y + 1 + Math.round(devX * devX * 0.011), 3, 3, '#fb923c');
    } else if (bossId === 'exp06_stefan') {
      // Fornalha de Stefan-Boltzmann + Lâmina de Vidro + Termopilha em alta nitidez 1:1
      // Carcaça do forno refratário (esquerda)
      px(c, cx - 40, y - 28, 56, 56, cRim);
      px(c, cx - 38, y - 26, 52, 52, cIron);
      px(c, cx - 32, y - 20, 40, 40, cDark);
      // Núcleo incandescente T^4 com gradiente concêntrico
      var gw = enraged ? 30 : 24;
      px(c, cx - 12 - gw / 2, y - gw / 2, gw, gw, cMain);
      px(c, cx - 12 - (gw - 8) / 2, y - (gw - 8) / 2, gw - 8, gw - 8, cGlow);
      px(c, cx - 18, y - 6, 12, 12, '#fef08a');
      px(c, cx - 15, y - 3, 6, 6, '#ffffff');
      // Lâmina de vidro filtro IR móvel no meio
      var vidY = y - 20 + Math.round(Math.sin(t * 2.4) * 5);
      px(c, cx + 21, vidY, 5, 40, '#38bdf8');
      px(c, cx + 22, vidY + 2, 2, 36, '#e0f2fe');
      // Cone da Termopilha receptora à direita
      px(c, cx + 30, y - 12, 6, 24, '#cbd5e1');
      px(c, cx + 36, y - 9, 10, 18, '#334155');
      px(c, cx + 46, y - 5, 4, 3, '#ef4444');
      px(c, cx + 46, y + 2, 4, 3, '#0f172a');
    } else if (bossId === 'exp07_leslie') {
      // Cubo de Leslie giratório de 4 faces distintas em alta nitidez 1:1
      var ph = Math.floor(t * (enraged ? 3.2 : 1.1)) % 4;
      var faces = ['#18181b', '#f8fafc', '#64748b', '#cbd5e1'];
      var faceBorders = ['#3f3f46', '#cbd5e1', '#94a3b8', '#ffffff'];
      // Tampo e base metálicos do cubo com parafuso de vapor no topo
      px(c, cx - 6, y - 36, 12, 6, cGold);
      px(c, cx - 34, y - 30, 68, 5, cIron);
      px(c, cx - 32, y - 29, 64, 2, cSteel);
      px(c, cx - 34, y + 25, 68, 5, cIron);
      // Duas faces visíveis em perspectiva (esquerda e direita)
      px(c, cx - 30, y - 25, 30, 50, flash ? '#fff' : faces[ph]);
      px(c, cx - 28, y - 23, 26, 2, faceBorders[ph]);
      px(c, cx, y - 25, 30, 50, flash ? '#fff' : faces[(ph + 1) % 4]);
      px(c, cx + 2, y - 23, 26, 2, faceBorders[(ph + 1) % 4]);
      // Divisória central metálica + núcleo térmico interno pulsante
      px(c, cx - 2, y - 25, 4, 50, cIron);
      px(c, cx - 10, y - 7, 20, 14, cDark);
      px(c, cx - 8, y - 5, 16, 10, cMain);
      px(c, cx - 4, y - 2, 8, 4, '#fef08a');
    } else if (bossId === 'exp08_millikan') {
      // Câmara de Millikan completa em alta nitidez 1:1: placas do capacitor + gotículas levitando + luneta
      // Placa superior e inferior espessas de latão/aço com bornes
      px(c, cx - 38, y - 32, 76, 8, cIron);
      px(c, cx - 36, y - 30, 72, 3, cSteel);
      px(c, cx - 34, y - 24, 68, 4, cGold);
      px(c, cx - 38, y + 24, 76, 8, cIron);
      px(c, cx - 34, y + 20, 68, 4, cMain);
      // Pilares espaçadores de vidro/ebonite + janela central da câmara
      px(c, cx - 34, y - 20, 5, 40, '#334155');
      px(c, cx + 29, y - 20, 5, 40, '#334155');
      px(c, cx - 29, y - 20, 58, 40, '#070a12');
      // Escala micrométrica vertical sutil dentro da ocular
      px(c, cx, y - 18, 1, 36, 'rgba(148,163,184,0.28)');
      for (var my = -12; my <= 12; my += 6) px(c, cx - 3, y + my, 7, 1, 'rgba(148,163,184,0.28)');
      // 4 gotas de óleo douradas levitando em equilíbrio qE = mg
      for (var d = 0; d < 4; d++) {
        var gx = cx - 18 + d * 12;
        var gy = y + Math.round(Math.sin(t * 2.8 + d * 1.4) * 12);
        px(c, gx - 3, gy - 3, 6, 7, '#b45309');
        px(c, gx - 2, gy - 2, 4, 5, cGold);
        px(c, gx - 1, gy - 1, 2, 2, '#ffffff');
      }
      // Terminais de alta tensão à direita
      px(c, cx + 38, y - 28, 5, 4, '#ef4444');
      px(c, cx + 38, y + 26, 5, 4, '#38bdf8');
    } else {
      // Aparato Geiger-Müller completo em alta nitidez 1:1: tubo detector + blindagem de chumbo + fonte
      // Tubo GM horizontal à esquerda com corpo metálico e núcleo verde
      px(c, cx - 44, y - 16, 50, 32, cRim);
      px(c, cx - 42, y - 14, 46, 28, cIron);
      px(c, cx - 36, y - 10, 34, 20, cDark);
      px(c, cx - 32, y - 3, 26, 6, '#14532d');
      px(c, cx - 30, y - 2, 22, 4, '#4ade80');
      px(c, cx - 28, y - 1, 14, 2, '#dcfce7');
      // Janela de mica na ponta direita do tubo
      px(c, cx + 6, y - 11, 3, 22, '#fef08a');
      // Castelo colimador de chumbo no meio com fenda variável
      var gap = enraged ? 14 : 6;
      px(c, cx + 14, y - 28, 10, 26 - gap / 2, '#475569');
      px(c, cx + 15, y - 26, 3, 22 - gap / 2, '#94a3b8');
      px(c, cx + 14, y + 2 + gap / 2, 10, 26 - gap / 2, '#475569');
      px(c, cx + 15, y + 4 + gap / 2, 3, 22 - gap / 2, '#94a3b8');
      // Fonte radioativa à direita disparando pulso através da fenda
      px(c, cx + 30, y - 10, 14, 20, '#334155');
      px(c, cx + 32, y - 8, 10, 16, enraged ? '#ff2e3b' : '#84cc16');
      px(c, cx + 34, y - 4, 6, 8, '#fef08a');
      var radX = cx + 28 - ((t * 44) % 24);
      px(c, radX, y - 1, 5, 3, enraged ? '#ff2e3b' : '#4ade80');
    }
  }


  /* ============================================================================
     9. ILUSTRAÇÕES DE ATAQUE: 18 INIMIGOS + 6 NORMAIS FÓTON + 3 SUPER COMBOS
     ============================================================================ */
  function desenharAnimacaoAtaque(a) {
    var p = a.progress; // 0..1
    var fx = a.fx;
    var fxX = state.naveBicoX || 102;
    var fxY = state.naveBicoY || 103; // Bico exato da nave atual (sincronizado com bob e avanço)
    var enX = state.modo === 'boss' ? 234 : 242;
    var enY = state.modo === 'boss' ? 88 : 96;

    // Flash de disparo (muzzle flash) exatamente no bico da nave
    if ((a.tipo === 'foton' || a.tipo === 'combo') && p < 0.28) {
      var mR = a.tipo === 'combo' ? 9 : 6;
      px(ctx, fxX - 2, fxY - mR, 4, mR * 2, a.tipo === 'combo' ? '#fbbf24' : '#7dd3fc');
      px(ctx, fxX - 1, fxY - Math.floor(mR * 0.6), 6, Math.floor(mR * 1.2), '#ffffff');
    }

    // --- A) 3 SUPER COMBOS DO PROF. FÓTON (3 ACERTOS SEGUIDOS!) ---
    if (a.tipo === 'combo') {
      if (fx === 'combo_planck') {
        // Supernova de Planck: Mega-canhão arco-íris rasgando a arena
        var cols = ['#a855f7', '#38bdf8', '#22c55e', '#facc15', '#ef4444'];
        var reach = Math.min(1, p * 1.45) * (enX - fxX + 34);
        cols.forEach(function (col, i) {
          px(ctx, fxX, fxY - 14 + i * 6, reach, 5, col);
        });
        px(ctx, fxX, fxY - 3, reach, 6, '#ffffff');
      } else if (fx === 'combo_maxwell') {
        // Tempestade de Maxwell: anéis E×B + relâmpago triplo
        for (var r = 0; r < 3; r++) {
          var rx = fxX + (enX - fxX) * Math.min(1, p * 1.3 - r * 0.12);
          ctx.strokeStyle = r % 2 ? '#fbbf24' : '#38bdf8';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(rx, fxY, 8, 22, 0, 0, Math.PI * 2); ctx.stroke();
        }
        pxLine(ctx, fxX, fxY - 12, enX, enY - 8 + Math.sin(p * 40) * 8, 3, '#38bdf8');
        pxLine(ctx, fxX, fxY, enX, enY + Math.cos(p * 40) * 6, 4, '#fef08a');
        pxLine(ctx, fxX, fxY + 12, enX, enY + 8 - Math.sin(p * 40) * 8, 3, '#fbbf24');
      } else {
        // Colapso da Função de Onda Ψ: 3 senoides gigantes convergindo
        for (var w = -1; w <= 1; w++) {
          var xEnd = fxX + (enX - fxX) * Math.min(1, p * 1.35);
          for (var x = fxX; x < xEnd; x += 4) {
            var yw = fxY + w * 14 * (1 - (x - fxX) / (enX - fxX + 1)) + Math.sin(x * 0.14 - p * 18) * 10;
            px(ctx, x, yw, 4, 4, w === 0 ? '#fef08a' : '#c084fc');
          }
        }
      }
      return;
    }

    // --- B) 6 ATAQUES NORMAIS DO PROF. FÓTON (1 POR TEMA!) ---
    if (a.tipo === 'foton') {
      var cx = fxX + (enX - fxX) * p;
      var cy = fxY;
      if (fx === 'foton_eletron') {
        pxLine(ctx, fxX, fxY, cx, cy - Math.sin(p * Math.PI) * 16, 4, '#38bdf8');
        px(ctx, cx - 4, cy - Math.sin(p * Math.PI) * 16 - 4, 8, 8, '#ffffff');
      } else if (fx === 'foton_planck') {
        for (var q = 0; q < 3; q++) {
          var qp = Math.max(0, p - q * 0.12);
          var qx = fxX + (enX - fxX) * qp;
          px(ctx, qx - 5, cy - 5, 10, 10, '#a78bfa');
          px(ctx, qx - 2, cy - 2, 4, 4, '#ffffff');
        }
      } else if (fx === 'foton_optica') {
        pxLine(ctx, fxX, fxY, cx, cy, 3, '#f43f5e');
        pxLine(ctx, fxX, fxY, cx, cy, 1, '#ffffff');
      } else if (fx === 'foton_termica') {
        px(ctx, cx - 12, cy - 8, 20, 6, '#fb923c');
        px(ctx, cx - 12, cy + 2, 20, 6, '#38bdf8');
      } else if (fx === 'foton_atomica') {
        px(ctx, cx - 10, cy - 10, 20, 3, '#facc15');
        px(ctx, cx - 10, cy + 8, 20, 3, '#facc15');
        px(ctx, cx - 4, cy - 4, 8, 8, '#fef08a');
      } else {
        px(ctx, cx - 14, cy - 5, 28, 10, '#22c55e');
        px(ctx, cx - 6, cy - 2, 14, 4, '#dcfce7');
      }
      return;
    }

    // --- C) 18 ATAQUES EXCLUSIVOS DE INIMIGOS (3 POR TEMA, 1 POR CAPANGA) ---
    var ex = enX + (fxX - enX) * p;
    var ey = enY;
    if (fx === 'el_arco') {
      var prevX = enX, prevY = enY;
      for (var s = 1; s <= 7; s++) {
        var u = (s / 7) * p;
        var nx = enX + (fxX - enX) * u;
        var ny = enY + (Math.sin(s * 3 + p * 35) * 16);
        pxLine(ctx, prevX, prevY, nx, ny, 3, '#38bdf8');
        prevX = nx; prevY = ny;
      }
    } else if (fx === 'el_aneis') {
      for (var rr = 0; rr < 2; rr++) {
        ctx.strokeStyle = rr ? '#7dd3fc' : '#0284c7'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(ex + rr * 14, ey, 7, 18, 0, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (fx === 'el_placas') {
      px(ctx, ex - 10, ey - 20, 22, 5, '#38bdf8');
      px(ctx, ex - 10, ey + 15, 22, 5, '#ef4444');
      pxLine(ctx, ex, ey - 15, ex, ey + 15, 2, '#fef08a');
    } else if (fx === 'fo_espectro') {
      ['#facc15', '#22c55e', '#38bdf8', '#a855f7'].forEach(function (col, idx) {
        pxLine(ctx, enX, enY, ex, ey - 18 + idx * 12, 3, col);
      });
    } else if (fx === 'fo_prisma') {
      for (var pr = 0; pr < 3; pr++) {
        var py = ey + Math.sin(p * 12 + pr * 2) * 18;
        px(ctx, ex + pr * 12 - 5, py - 5, 10, 10, '#c084fc');
        px(ctx, ex + pr * 12 - 2, py - 2, 4, 4, '#ffffff');
      }
    } else if (fx === 'fo_corte') {
      ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 3;
      ctx.strokeRect(ex - 12, ey - 16, 24, 32);
      px(ctx, ex - 4, ey - 10, 8, 20, '#fef08a');
    } else if (fx === 'op_ricochete') {
      var midX = 170, midY = 36;
      if (p < 0.5) pxLine(ctx, enX, enY, enX + (midX - enX) * (p * 2), enY + (midY - enY) * (p * 2), 3, '#f43f5e');
      else {
        pxLine(ctx, enX, enY, midX, midY, 2, '#f43f5e');
        pxLine(ctx, midX, midY, midX + (fxX - midX) * ((p - 0.5) * 2), midY + (fxY - midY) * ((p - 0.5) * 2), 3, '#ff2e3b');
      }
    } else if (fx === 'op_vortice') {
      for (var v = 6; v <= 22; v += 6) {
        ctx.strokeStyle = v % 12 === 0 ? '#f43f5e' : '#fecdd3'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ex, ey, v, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (fx === 'op_serra') {
      px(ctx, ex - 10, ey - 10, 20, 20, '#e11d48');
      px(ctx, ex - 14, ey - 3, 28, 6, '#fda4af');
      px(ctx, ex - 3, ey - 14, 6, 28, '#fda4af');
    } else if (fx === 'te_brasas') {
      for (var br = 0; br < 4; br++) {
        var bu = Math.max(0, p - br * 0.1);
        var bx = enX + (fxX - enX) * bu;
        var by = enY - Math.sin(bu * Math.PI) * (36 + br * 8);
        px(ctx, bx - 4, by - 4, 8, 8, '#fb923c');
        px(ctx, bx - 2, by - 2, 4, 4, '#fef08a');
      }
    } else if (fx === 'te_vidro') {
      for (var vd = -1; vd <= 1; vd++) {
        px(ctx, ex - 8, ey + vd * 14 - 4, 16, 6, '#7dd3fc');
        px(ctx, ex - 4, ey + vd * 14 - 2, 8, 2, '#ffffff');
      }
    } else if (fx === 'te_cone') {
      var spread = 6 + p * 26;
      pxLine(ctx, enX, enY, ex, ey - spread, 3, '#fb923c');
      pxLine(ctx, enX, enY, ex, ey, 4, '#fef08a');
      pxLine(ctx, enX, enY, ex, ey + spread, 3, '#ef4444');
    } else if (fx === 'at_nevoa') {
      for (var nv = 0; nv < 7; nv++) {
        px(ctx, ex + Math.cos(nv + p * 12) * 14, ey + Math.sin(nv * 2 + p * 10) * 14, 7, 7, '#facc15');
      }
    } else if (fx === 'at_gotas') {
      for (var gt = 0; gt < 4; gt++) {
        var gy = ey - Math.abs(Math.sin(p * 10 + gt)) * 22;
        px(ctx, ex + gt * 10 - 15, gy, 6, 8, '#eab308');
        px(ctx, ex + gt * 10 - 13, gy + 2, 2, 2, '#ffffff');
      }
    } else if (fx === 'at_raiox') {
      pxLine(ctx, enX, enY - 16, ex, ey + 16, 3, '#fde047');
      pxLine(ctx, enX, enY + 16, ex, ey - 16, 3, '#f59e0b');
    } else if (fx === 'nu_gama') {
      for (var gm = -2; gm <= 2; gm++) {
        pxLine(ctx, enX, enY, ex, ey + gm * 14, 2, gm % 2 === 0 ? '#4ade80' : '#facc15');
      }
    } else if (fx === 'nu_colimado') {
      px(ctx, ex - 16, ey - 6, 26, 12, '#475569');
      px(ctx, ex - 18, ey - 3, 10, 6, '#22c55e');
    } else {
      // nu_cascata
      for (var cs = 0; cs < 5; cs++) {
        px(ctx, ex + cs * 7 - 14, ey + Math.sin(p * 18 + cs) * 16, 5, 5, cs % 2 ? '#4ade80' : '#fef08a');
      }
    }
  }

  /* ============================================================================
     INSTÂNCIA ATIVA DA ARENA & API PÚBLICA (window.ArenaCombate)
     ============================================================================ */
  var canvas = null;
  var ctx = null;
  var rafId = null;
  var lastTs = null;
  var bannerTimer = null;

  var state = {
    temaIdx: 0,
    bossIdx: 0,
    capangaIdx: 0,
    modo: 'capangas',
    hpAtual: 1,
    hpMax: 1,
    hpLagPct: 100,
    tick: 0,
    hitFlash: 0,
    shake: 0,
    shipRecoil: 0,
    shipHit: 0,
    shipLunge: 0,
    comboFlash: 0,
    naveBicoX: 74,
    naveBicoY: 112,
    morteTimer: 0,
    animAtk: null,
    particulas: [],
    textos: [],
    comboIdx: 0,
    bossAtkRot: 0,
    combo: 0,
    cargaFoton: 0
  };

  function resolverPorJogo(idOuTema) {
    var chave = String(idOuTema || '').toLowerCase().trim();
    var bossId = ALIAS_JOGO[chave] || 'exp02_deflexao';
    for (var ti = 0; ti < TEMAS.length; ti++) {
      var t = TEMAS[ti];
      for (var bi = 0; bi < t.bosses.length; bi++) {
        if (t.bosses[bi].id === bossId) {
          return {
            temaIdx: ti,
            bossIdx: bi,
            tema: t,
            boss: t.bosses[bi],
            lore: LORE_MUNDOS[bossId] || { titulo: 'Experimento Dominado!', sub: 'Setor estabilizado.', dica: 'Revise os conceitos físicos e tente novamente.' }
          };
        }
      }
    }
    return { temaIdx: 0, bossIdx: 0, tema: TEMAS[0], boss: TEMAS[0].bosses[0], lore: LORE_MUNDOS.exp02_deflexao };
  }

  function temaAtual() { return TEMAS[state.temaIdx] || TEMAS[0]; }
  function inimigoAtual() {
    var t = temaAtual();
    if (state.modo === 'boss') return t.bosses[state.bossIdx % t.bosses.length];
    return t.capangas[state.capangaIdx % t.capangas.length];
  }
  function isFase2() {
    return state.modo === 'boss' && state.hpAtual > 0 && (state.hpAtual / state.hpMax) <= 0.5;
  }

  function desenharEmblema(targetCanvas, opts) {
    if (!targetCanvas) return;
    opts = opts || {};
    var c = targetCanvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    c.fillStyle = '#060811';
    c.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
    c.save();
    var isBoss = opts.isBoss !== undefined ? opts.isBoss : (state.modo === 'boss');
    if (isBoss) {
      var bId = opts.bossId || inimigoAtual().id;
      c.translate(targetCanvas.width / 2, targetCanvas.height / 2 + 2);
      c.scale(0.46, 0.46);
      desenharSpriteBoss(c, bId, 0, 0, 12, Boolean(opts.enraged), false);
    } else {
      var sId = opts.capSprite || inimigoAtual().sprite;
      c.translate(targetCanvas.width / 2, targetCanvas.height / 2 + 2);
      c.scale(0.84, 0.84);
      desenharSpriteCapanga(c, sId, 0, 0, 12, false);
    }
    c.restore();
  }

  function atualizarBarraHUD(container) {
    if (!container) return;
    var t = temaAtual();
    var inim = inimigoAtual();
    var enraged = isFase2();
    var pct = Math.max(0, Math.round((state.hpAtual / Math.max(1, state.hpMax)) * 100));

    var stageEl = container.querySelector('.ac-stage');
    var hpBarEl = container.querySelector('.ac-hp-bar');
    if (stageEl) stageEl.classList.toggle('enraged', enraged);
    if (hpBarEl) hpBarEl.classList.toggle('enraged', enraged);

    var tagEl = container.querySelector('.ac-overlay-tag');
    if (tagEl) tagEl.textContent = 'MAPA · ' + t.nome.toUpperCase();

    var pillEl = container.querySelector('.ac-phase-pill');
    if (pillEl) {
      pillEl.textContent = state.modo === 'boss'
        ? (enraged ? 'FASE II · ENFURECIDO' : 'FASE I · BOSS')
        : ('CAPANGA ' + ((state.capangaIdx % 3) + 1) + '/3');
      pillEl.classList.toggle('enraged', enraged);
    }

    var nameEl = container.querySelector('.ac-hp-name');
    var subEl = container.querySelector('.ac-hp-sub');
    var pctEl = container.querySelector('.ac-hp-pct');
    var fillEl = container.querySelector('.ac-hp-fill');
    var lagEl = container.querySelector('.ac-hp-lag');
    var segEl = container.querySelector('.ac-hp-segments');
    var notchEl = container.querySelector('.ac-hp-notch');

    if (nameEl) nameEl.textContent = inim.nome;
    if (subEl) subEl.textContent = state.modo === 'boss' ? (inim.mundo + ' · ' + t.nome) : ('Instrumento · ' + t.nome);
    if (pctEl) pctEl.textContent = state.hpAtual + '/' + state.hpMax + ' HP (' + pct + '%)';
    if (fillEl) fillEl.style.width = pct + '%';
    if (lagEl) lagEl.style.width = Math.max(0, state.hpLagPct) + '%';
    if (segEl) {
      var segs = '';
      for (var i = 0; i < state.hpMax; i++) segs += '<span class="ac-hp-seg"></span>';
      segEl.innerHTML = segs;
    }
    if (notchEl) notchEl.style.display = state.modo === 'boss' ? 'block' : 'none';

    desenharEmblema(container.querySelector('.ac-hp-emblem canvas'), {
      isBoss: state.modo === 'boss',
      bossId: inim.id,
      capSprite: inim.sprite,
      enraged: enraged
    });
  }

  var containerAtivo = null;

  function mostrarBanner(txt, tipo) {
    if (!containerAtivo) return;
    var b = containerAtivo.querySelector('.ac-attack-banner');
    if (!b) return;
    b.textContent = txt;
    b.className = 'ac-attack-banner ativo' + (tipo ? ' ' + tipo : '');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { b.classList.remove('ativo'); }, 950);
  }

  function loop(ts) {
    if (!ctx) return;
    var dt = lastTs === null ? 0.016 : Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    state.tick++;

    var t = temaAtual();
    var ehBoss = state.modo === 'boss';
    var enraged = isFase2();

    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate(Math.round((Math.random() - 0.5) * state.shake), Math.round((Math.random() - 0.5) * state.shake));
      state.shake *= 0.82;
    }

    desenharMapa(t, state.tick, ehBoss);
    desenharNaveFoton(t, state.tick);

    if (state.shipRecoil > 0) state.shipRecoil = Math.max(0, state.shipRecoil - 0.8);
    if (state.shipHit > 0) state.shipHit = Math.max(0, state.shipHit - 1);
    if (state.shipLunge > 0) state.shipLunge = Math.max(0, state.shipLunge - 0.7);
    if (state.comboFlash > 0) state.comboFlash = Math.max(0, state.comboFlash - 1);
    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - 1);
    if (state.morteTimer > 0) state.morteTimer = Math.max(0, state.morteTimer - 1);

    if (state.hpAtual > 0 || state.morteTimer > 0) {
      ctx.save();
      if (ehBoss) {
        var bx = 236, by = 92;
        var auraG = ctx.createRadialGradient(bx, by, 14, bx, by, 72);
        auraG.addColorStop(0, (enraged ? '#ff2e3b' : t.cor) + '38');
        auraG.addColorStop(1, 'transparent');
        ctx.fillStyle = auraG;
        ctx.fillRect(bx - 74, by - 74, 148, 148);
        for (var oi = 0; oi < 24; oi++) {
          var oa = state.tick * (enraged ? 0.08 : 0.03) + (oi / 24) * Math.PI * 2;
          px(ctx, bx + Math.cos(oa) * 52, by + Math.sin(oa) * 38, 2, 2, enraged ? '#ff2e3b' : t.cor);
        }
        ctx.globalAlpha = state.morteTimer > 0 ? (state.morteTimer / 34) : 1;
        desenharSpriteBoss(ctx, inimigoAtual().id, bx, by, state.tick, enraged, state.hitFlash > 0);
        if (enraged && state.tick % 9 < 4) {
          pxLine(ctx, bx - 44, by - 26, bx - 22, by - 10, 2, '#ff2e3b');
          pxLine(ctx, bx + 42, by + 22, bx + 20, by + 8, 2, '#fbbf24');
        }
      } else {
        ctx.globalAlpha = state.morteTimer > 0 ? (state.morteTimer / 34) : 1;
        desenharSpriteCapanga(ctx, inimigoAtual().sprite, 242, 96, state.tick, state.hitFlash > 0);
      }
      ctx.restore();
    }

    if (state.animAtk) {
      state.animAtk.progress += dt / state.animAtk.duration;
      desenharAnimacaoAtaque(state.animAtk);
      if (state.animAtk.progress >= 0.85 && !state.animAtk.impacted) {
        state.animAtk.impacted = true;
        if (state.animAtk.onImpact) state.animAtk.onImpact();
      }
      if (state.animAtk.progress >= 1) state.animAtk = null;
    }

    for (var i = state.particulas.length - 1; i >= 0; i--) {
      var pt = state.particulas[i];
      pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.08; pt.life -= 0.028;
      if (pt.life <= 0) { state.particulas.splice(i, 1); continue; }
      ctx.globalAlpha = pt.life;
      px(ctx, pt.x, pt.y, pt.s, pt.s, pt.c);
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 9px Consolas, monospace';
    ctx.textAlign = 'center';
    for (var j = state.textos.length - 1; j >= 0; j--) {
      var tf = state.textos[j];
      tf.y -= 0.55; tf.life -= 0.022;
      if (tf.life <= 0) { state.textos.splice(j, 1); continue; }
      ctx.globalAlpha = Math.min(1, tf.life);
      ctx.fillStyle = '#000'; ctx.fillText(tf.txt, tf.x + 1, tf.y + 1);
      ctx.fillStyle = tf.cor; ctx.fillText(tf.txt, tf.x, tf.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    rafId = requestAnimationFrame(loop);
  }

  function montar(container, opts) {
    injetarEstilosArena();
    destruir();
    opts = opts || {};
    var info = resolverPorJogo(opts.jogoId || opts.temaMapa);
    state.temaIdx = info.temaIdx;
    state.bossIdx = info.bossIdx;
    state.modo = opts.modo === 'boss' ? 'boss' : 'capangas';
    state.capangaIdx = (typeof opts.capangaIdx === 'number' && !isNaN(opts.capangaIdx)) ? (opts.capangaIdx % 3) : 0;
    state.hpMax = (typeof opts.hpMax === 'number' && opts.hpMax > 0) ? opts.hpMax : (state.modo === 'boss' ? 3 : 1);
    state.hpAtual = (typeof opts.hpAtual === 'number' && !isNaN(opts.hpAtual)) ? Math.max(0, opts.hpAtual) : state.hpMax;
    state.hpLagPct = Math.round((state.hpAtual / Math.max(1, state.hpMax)) * 100);
    state.combo = typeof opts.combo === 'number' ? opts.combo : 0;
    state.cargaFoton = typeof opts.cargaFoton === 'number' ? opts.cargaFoton : 0;
    state.particulas = [];
    state.textos = [];
    state.animAtk = null;
    state.morteTimer = 0;
    containerAtivo = container;

    container.style.setProperty('--ac-accent', info.tema.cor);
    container.innerHTML = [
      '<div class="ac-stage">',
      '  <canvas width="320" height="180"></canvas>',
      '  <span class="ac-overlay-tag"></span>',
      '  <span class="ac-phase-pill"></span>',
      '  <span class="ac-combo-pill"></span>',
      '  <span class="ac-attack-banner"></span>',
      '</div>',
      '<div class="ac-hp-bar">',
      '  <div class="ac-hp-emblem"><canvas width="48" height="48"></canvas></div>',
      '  <div class="ac-hp-main">',
      '    <div class="ac-hp-head">',
      '      <div><span class="ac-hp-name"></span><span class="ac-hp-sub"></span></div>',
      '      <span class="ac-hp-pct"></span>',
      '    </div>',
      '    <div class="ac-hp-trough">',
      '      <div class="ac-hp-lag"></div>',
      '      <div class="ac-hp-fill"></div>',
      '      <div class="ac-hp-segments"></div>',
      '      <div class="ac-hp-notch"></div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');

    canvas = container.querySelector('.ac-stage canvas');
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    atualizarBarraHUD(container);
    atualizarPillCombo(container);
    lastTs = null;
    rafId = requestAnimationFrame(loop);
    return info;
  }

  function atualizarPillCombo(container) {
    if (!container) return;
    var el = container.querySelector('.ac-combo-pill');
    if (!el) return;
    if (state.cargaFoton === 2) {
      var proxCombo = COMBOS_FOTON[state.comboIdx % COMBOS_FOTON.length];
      el.textContent = '🔥 COMBO ' + state.combo + '× · PRÓXIMO: ' + proxCombo.nome.toUpperCase() + '!';
      el.className = 'ac-combo-pill pronto visivel';
    } else if (state.combo >= 1) {
      el.textContent = '⚡ COMBO ' + state.combo + '× · CARGA ' + state.cargaFoton + '/3';
      el.className = 'ac-combo-pill visivel';
    } else {
      el.textContent = '';
      el.className = 'ac-combo-pill';
    }
  }

  function definirCombate(opts) {
    opts = opts || {};
    if (opts.modo) state.modo = opts.modo;
    if (typeof opts.capangaIdx === 'number' && !isNaN(opts.capangaIdx)) state.capangaIdx = opts.capangaIdx % 3;
    if (typeof opts.hpMax === 'number' && opts.hpMax > 0) state.hpMax = Math.max(1, opts.hpMax);
    if (typeof opts.hpAtual === 'number' && !isNaN(opts.hpAtual)) state.hpAtual = Math.max(0, opts.hpAtual);
    if (typeof opts.combo === 'number') state.combo = opts.combo;
    if (typeof opts.cargaFoton === 'number') state.cargaFoton = opts.cargaFoton;
    state.hpLagPct = Math.round((state.hpAtual / Math.max(1, state.hpMax)) * 100);
    state.morteTimer = 0;
    atualizarBarraHUD(containerAtivo);
    atualizarPillCombo(containerAtivo);
  }

  function ataqueJogador(opts) {
    opts = opts || {};
    var t = temaAtual();
    if (typeof opts.combo === 'number') state.combo = opts.combo;
    if (typeof opts.cargaFoton === 'number') state.cargaFoton = opts.cargaFoton;
    var isCombo = Boolean(opts.isSuperCombo || (state.combo > 0 && state.combo % 3 === 0));
    var fxId = t.fotonNormalFx;
    var nomeAtk = t.fotonNormalNome;

    if (isCombo) {
      var cb = COMBOS_FOTON[state.comboIdx % COMBOS_FOTON.length];
      state.comboIdx++;
      fxId = cb.id;
      nomeAtk = cb.nome;
      state.comboFlash = 34;
      mostrarBanner('🔥 SUPER COMBO 3× · ' + nomeAtk.toUpperCase() + '!', 'combo');
    } else {
      mostrarBanner('⚡ ' + nomeAtk.toUpperCase() + '!', '');
    }

    state.shipLunge = isCombo ? 22 : 16;
    state.shipRecoil = 6;
    atualizarPillCombo(containerAtivo);

    state.animAtk = {
      tipo: isCombo ? 'combo' : 'foton',
      fx: fxId,
      cor: isCombo ? '#fbbf24' : t.cor,
      progress: 0,
      duration: isCombo ? 0.72 : 0.48,
      impacted: false,
      onImpact: function () {
        var eraFase2 = isFase2();
        state.hitFlash = isCombo ? 16 : 10;
        state.shake = isCombo ? 12 : 6;
        gerarParticulas(238, 94, isCombo ? '#fbbf24' : t.cor, isCombo ? 42 : 24);
        state.hpAtual = typeof opts.novoHp === 'number' ? Math.max(0, opts.novoHp) : Math.max(0, state.hpAtual - 1);
        var virouFase2 = !eraFase2 && isFase2();
        textoFlutuante(
          236,
          56,
          virouFase2 ? 'FASE II!' : (isCombo ? 'SUPER COMBO!' : (state.hpAtual === 0 ? (state.modo === 'boss' ? 'BOSS DOMINADO!' : 'CALIBRADO!') : '-1 HP')),
          virouFase2 ? '#ff2e3b' : (isCombo ? '#fef08a' : '#86efac')
        );
        if (virouFase2) {
          state.shake = 15;
          gerarParticulas(238, 94, '#ff2e3b', 44);
          setTimeout(function () {
            mostrarBanner('🔥 FASE II · ' + inimigoAtual().nome.toUpperCase() + ' ENFURECIDO!', 'inimigo');
          }, 340);
        }
        if (state.hpAtual === 0) {
          state.morteTimer = 34;
          gerarParticulas(238, 94, '#fbbf24', 36);
        }
        atualizarBarraHUD(containerAtivo);
        setTimeout(function () {
          state.hpLagPct = Math.round((state.hpAtual / Math.max(1, state.hpMax)) * 100);
          atualizarBarraHUD(containerAtivo);
        }, 280);
      }
    };
  }

  function ataqueInimigo() {
    var t = temaAtual();
    var cap = state.modo === 'boss'
      ? t.capangas[(state.bossAtkRot++) % t.capangas.length]
      : inimigoAtual();
    state.combo = 0;
    state.cargaFoton = 0;
    atualizarPillCombo(containerAtivo);
    mostrarBanner('☠ ' + cap.atkNome.toUpperCase() + '!', 'inimigo');
    if (containerAtivo) {
      var st = containerAtivo.querySelector('.ac-stage');
      if (st) {
        st.classList.remove('under-attack');
        void st.offsetWidth;
        st.classList.add('under-attack');
        setTimeout(function () { st.classList.remove('under-attack'); }, 460);
      }
    }
    state.animAtk = {
      tipo: 'inimigo',
      fx: cap.atkFx,
      cor: '#ff2e3b',
      progress: 0,
      duration: 0.60,
      impacted: false,
      onImpact: function () {
        state.shipHit = 16;
        state.shake = 10;
        gerarParticulas(state.naveBicoX - 18, state.naveBicoY, '#ff2e3b', 24);
        textoFlutuante(state.naveBicoX - 12, state.naveBicoY - 22, '-1 NÚCLEO!', '#ff2e3b');
      }
    };
  }

  function destruir() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    ctx = null;
    canvas = null;
    containerAtivo = null;
  }

  var defeatFxRaf = null;
  function iniciarFxDerrota(targetCanvas, corTema) {
    pararFxDerrota();
    if (!targetCanvas) return;
    var c = targetCanvas.getContext('2d');
    targetCanvas.width = window.innerWidth;
    targetCanvas.height = window.innerHeight;
    var parts = [];
    for (var i = 0; i < 80; i++) {
      parts.push({
        x: Math.random() * targetCanvas.width,
        y: Math.random() * targetCanvas.height,
        vx: (Math.random() - 0.5) * 0.9,
        vy: 0.7 + Math.random() * 2.3,
        s: Math.random() < 0.65 ? 3 : 5,
        c: Math.random() < 0.45 ? '#ff2e3b' : (Math.random() < 0.75 ? (corTema || '#38bdf8') : '#fca5a5'),
        a: 0.25 + Math.random() * 0.65
      });
    }
    var tick = 0;
    function frame() {
      tick += 0.04;
      c.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
      var cx = targetCanvas.width / 2, cy = targetCanvas.height / 2;
      c.strokeStyle = 'rgba(220,38,38,0.22)';
      c.lineWidth = 2;
      for (var i = 0; i < 8; i++) {
        var ang = (i / 8) * Math.PI * 2 + 0.22;
        c.beginPath();
        c.moveTo(cx + Math.cos(ang) * 90, cy + Math.sin(ang) * 70);
        c.lineTo(cx + Math.cos(ang + 0.06) * 240, cy + Math.sin(ang + 0.06) * 240);
        c.lineTo(cx + Math.cos(ang - 0.04) * 620, cy + Math.sin(ang - 0.04) * 620);
        c.stroke();
      }
      if (Math.sin(tick * 5) > 0.75) {
        c.fillStyle = Math.random() < 0.6 ? 'rgba(255,46,59,0.16)' : ((corTema || '#38bdf8') + '26');
        c.fillRect(0, Math.floor(Math.random() * targetCanvas.height), targetCanvas.width, 4);
      }
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        p.x += p.vx; p.y += p.vy;
        if (p.y > targetCanvas.height + 10) { p.y = -8; p.x = Math.random() * targetCanvas.width; }
        c.globalAlpha = p.a;
        c.fillStyle = p.c;
        c.fillRect(Math.floor(p.x), Math.floor(p.y), p.s, p.s);
      }
      c.globalAlpha = 1;
      defeatFxRaf = requestAnimationFrame(frame);
    }
    defeatFxRaf = requestAnimationFrame(frame);
  }
  function pararFxDerrota() {
    if (defeatFxRaf) { cancelAnimationFrame(defeatFxRaf); defeatFxRaf = null; }
  }

  var victoryFxRaf = null;
  function iniciarFxVitoria(targetCanvas, corTema, isFullscreen) {
    pararFxVitoria();
    if (!targetCanvas) return;
    var c = targetCanvas.getContext('2d');
    if (isFullscreen) {
      targetCanvas.width = window.innerWidth;
      targetCanvas.height = window.innerHeight;
    } else {
      var rect = targetCanvas.parentElement ? targetCanvas.parentElement.getBoundingClientRect() : { width: 700, height: 420 };
      targetCanvas.width = Math.max(320, Math.round(rect.width));
      targetCanvas.height = Math.max(260, Math.round(rect.height));
    }
    var corPri = '#fbbf24';
    var corSec = corTema || '#38bdf8';
    var sparks = [];
    for (var i = 0; i < 65; i++) {
      sparks.push({
        x: Math.random() * targetCanvas.width,
        y: Math.random() * targetCanvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(0.55 + Math.random() * 1.5),
        s: Math.random() < 0.65 ? 3 : 4,
        c: Math.random() < 0.5 ? corPri : (Math.random() < 0.8 ? corSec : '#fffbeb'),
        a: 0.25 + Math.random() * 0.6,
        tw: Math.random() * 6.28
      });
    }
    var tick = 0;
    function frame() {
      tick += 0.024;
      c.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
      var cx = targetCanvas.width / 2, cy = targetCanvas.height / 2;
      var maxR = Math.max(targetCanvas.width, targetCanvas.height) * 0.8;
      c.save();
      c.translate(cx, cy);
      c.rotate(tick * 0.16);
      for (var r = 0; r < 12; r++) {
        var a0 = (r / 12) * Math.PI * 2;
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, maxR, a0, a0 + 0.14);
        c.closePath();
        c.fillStyle = r % 2 === 0 ? 'rgba(251,191,36,0.08)' : (corSec + '12');
        c.fill();
      }
      c.restore();
      for (var w = 0; w < 3; w++) {
        var prog = (tick * 0.34 + w / 3) % 1;
        c.strokeStyle = w % 2 === 0 ? corPri : corSec;
        c.globalAlpha = (1 - prog) * 0.26;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(cx, cy, 45 + prog * Math.min(targetCanvas.width, targetCanvas.height) * 0.52, 0, Math.PI * 2);
        c.stroke();
      }
      for (var j = 0; j < sparks.length; j++) {
        var p = sparks[j];
        p.x += p.vx; p.y += p.vy; p.tw += 0.1;
        if (p.y < -8) { p.y = targetCanvas.height + 6; p.x = Math.random() * targetCanvas.width; }
        c.globalAlpha = p.a * (0.65 + 0.35 * Math.sin(p.tw));
        c.fillStyle = p.c;
        c.fillRect(Math.floor(p.x), Math.floor(p.y), p.s, p.s);
      }
      c.globalAlpha = 1;
      victoryFxRaf = requestAnimationFrame(frame);
    }
    victoryFxRaf = requestAnimationFrame(frame);
  }
  function pararFxVitoria() {
    if (victoryFxRaf) { cancelAnimationFrame(victoryFxRaf); victoryFxRaf = null; }
  }

  function saltoQuantico() {
    var t = temaAtual();
    mostrarBanner('⏭ SALTO QUÂNTICO!', 'combo');
    state.shipLunge = 18;
    state.comboFlash = 24;
    state.hitFlash = 14;
    state.shake = 7;
    gerarParticulas(state.naveBicoX + 16, state.naveBicoY, '#38bdf8', 22);
    gerarParticulas(238, 94, '#fbbf24', 32);
    gerarParticulas(238, 94, t.cor || '#38bdf8', 22);
    state.hpAtual = 0;
    state.morteTimer = 28;
    textoFlutuante(236, 56, 'SALTO QUÂNTICO!', '#38bdf8');
    atualizarBarraHUD(containerAtivo);
    setTimeout(function () {
      state.hpLagPct = 0;
      atualizarBarraHUD(containerAtivo);
    }, 240);
  }

  global.ArenaCombate = {
    injetarEstilos: injetarEstilosArena,
    resolverPorJogo: resolverPorJogo,
    montar: montar,
    definirCombate: definirCombate,
    ataqueJogador: ataqueJogador,
    ataqueInimigo: ataqueInimigo,
    saltoQuantico: saltoQuantico,
    desenharEmblema: desenharEmblema,
    iniciarFxDerrota: iniciarFxDerrota,
    pararFxDerrota: pararFxDerrota,
    iniciarFxVitoria: iniciarFxVitoria,
    pararFxVitoria: pararFxVitoria,
    destruir: destruir
  };
})(window);
