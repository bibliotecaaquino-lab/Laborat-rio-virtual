/* ============================================================================
   SIMULADOR-PIXEL.JS — Motor Visual Unificado & 16-Bit dos Simuladores
   Laboratório Virtual de Estrutura da Matéria · FCT Unesp
   - Padroniza o aproveitamento 100% do espaço útil nos 9 mundos (janela e tela cheia).
   - Suporta 3 versões visuais com troca instantânea:
       1) 'classico' : Simulador vetorial original em alta resolução.
       2) 'pixel'    : Camada Dupla (aparato 16-bit filtrado + HUD de textos nítidos).
       3) 'nativo'   : Pixel Art 16-Bit Nativa (320×180 estilo arena-combate.js + HUD 960×540).
   - Carrega automaticamente `simuladores-nativos-16bit.js` com os renderizadores por mundo.
   ============================================================================ */
(function (global) {
  'use strict';
  if (global.SimuladorPixel) return;

  var STORAGE_KEY = 'lab-sim-estilo';
  var STYLE_ID = 'simulador-pixel-styles';
  var rafId = null;
  var activeWraps = [];
  var currentJogoId = '';
  var nativeTick = 0;
  var nativosCarregando = false;
  var nativosRegistrados = {};

  var RESOLUCOES_PIXEL = {
    'thomson':          { w: 240, h: 130 },
    'filtro-wien':      { w: 240, h: 130 },
    'planck':           { w: 256, h: 96  },
    'carga-especifica': { w: 168, h: 168 },
    'stefan-boltzmann': { w: 224, h: 112 },
    'michelson':        { w: 240, h: 135 },
    'millikan':         { w: 240, h: 135 },
    'cubo-de-leslie':   { w: 240, h: 135 },
    'geiger-muller':    { w: 240, h: 135 }
  };

  // Encurtamento limpo de rótulos longos no modo 16-Bit Filtro
  var ROTULOS_CURTOS_PIXEL = {
    'APARATO EXPERIMENTAL · BANCADA ÓPTICA': 'BANCADA ÓPTICA',
    'Temperatura da cavidade de latão': 'CAVIDADE',
    'Tensão termoelétrica (U)': 'TENSÃO (U)',
    'Equilíbrio radiativo (T ≈ T₀)': 'EQUILÍBRIO (T ≈ T₀)',
    'Filtro de velocidade — faça sua previsão antes de revelar o feixe': 'PREVISÃO DO FEIXE',
    'Tambor de filtros': 'Filtros',
    'Termopilha de Moll': 'Termopilha',
    'Forno elétrico': 'Forno'
  };

  function normId(jogoId) {
    var s = String(jogoId || currentJogoId || '').toLowerCase().trim();
    if (s === 'deflexao-eletrons-campos' || s === 'exp02_deflexao') return 'thomson';
    if (s === 'carga-especifica-eletron' || s === 'exp04_helmholtz') return 'carga-especifica';
    if (s === 'efeito-fotoeletrico' || s === 'constante-planck' || s === 'exp01_fotoeletrico') return 'planck';
    if (s === 'wien' || s === 'filtro-wien-carga-especifica' || s === 'exp05_wien') return 'filtro-wien';
    if (s === 'lei-stefan-boltzmann' || s === 'exp06_stefan') return 'stefan-boltzmann';
    if (s === 'interferometro-michelson' || s === 'exp03_michelson') return 'michelson';
    if (s === 'gota-de-oleo-millikan' || s === 'exp08_millikan') return 'millikan';
    if (s === 'leslie' || s === 'exp07_leslie') return 'cubo-de-leslie';
    if (s === 'geiger' || s === 'geiger-muller-radiacao' || s === 'exp09_geiger') return 'geiger-muller';
    return s;
  }

  function suportaNativo(jogoId) {
    return typeof nativosRegistrados[normId(jogoId)] === 'function';
  }

  function registrarNativo(jogoId, renderFn) {
    if (typeof renderFn !== 'function') return;
    nativosRegistrados[normId(jogoId)] = renderFn;
    aplicarClasseBody(currentJogoId);
    atualizarBotaoNoDom();
  }

  function atualizarBotaoNoDom() {
    var btn = document.querySelector('#mg-btn-estilo-sim');
    if (!btn) return;
    var info = rotuloBotao(currentJogoId);
    btn.textContent = info.texto;
    btn.title = info.titulo;
  }

  function carregarNativosScript() {
    if (nativosCarregando || document.getElementById('simuladores-nativos-16bit-script')) return;
    nativosCarregando = true;
    var base = '';
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].getAttribute('src') || '';
      if (src.indexOf('simulador-pixel.js') !== -1) {
        base = src.replace(/simulador-pixel\.js.*$/, '');
        break;
      }
    }
    var s = document.createElement('script');
    s.id = 'simuladores-nativos-16bit-script';
    s.src = base + 'simuladores-nativos-16bit.js';
    s.onload = function () {
      nativosCarregando = false;
      aplicarClasseBody(currentJogoId);
      atualizarBotaoNoDom();
      if (modoPixelAtivo()) iniciarLoop();
    };
    s.onerror = function () { nativosCarregando = false; };
    (document.head || document.documentElement).appendChild(s);
  }

  function encurtarTextoPixel(txt) {
    var s = String(txt == null ? '' : txt);
    if (ROTULOS_CURTOS_PIXEL[s]) return ROTULOS_CURTOS_PIXEL[s];
    if (s.indexOf('escala vertical ampliada ') === 0) {
      return 'ESCALA Y ' + s.slice('escala vertical ampliada '.length);
    }
    return s;
  }

  function estiloEhEscuro(fillStyle) {
    if (typeof fillStyle !== 'string') return false;
    var s = fillStyle.trim().toLowerCase();
    var r = 240, g = 240, b = 240;
    var mHex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
    if (mHex) {
      var h = mHex[1];
      if (h.length === 3) {
        r = parseInt(h[0] + h[0], 16);
        g = parseInt(h[1] + h[1], 16);
        b = parseInt(h[2] + h[2], 16);
      } else {
        r = parseInt(h.slice(0, 2), 16);
        g = parseInt(h.slice(2, 4), 16);
        b = parseInt(h.slice(4, 6), 16);
      }
      return (0.299 * r + 0.587 * g + 0.114 * b) < 115;
    }
    var mRgb = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if (mRgb) {
      r = parseInt(mRgb[1], 10);
      g = parseInt(mRgb[2], 10);
      b = parseInt(mRgb[3], 10);
      return (0.299 * r + 0.587 * g + 0.114 * b) < 115;
    }
    return false;
  }

  function formatarFontePixel(fontStr) {
    var m = String(fontStr || '').match(/(\d+(?:\.\d+)?)px/);
    var pxSize = m ? parseFloat(m[1]) : 12;
    if (pxSize < 10.5) pxSize = 10.5;
    return '700 ' + Math.round(pxSize * 10) / 10 + 'px "JetBrains Mono", ui-monospace, monospace';
  }

  function injetarEstilos() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      '/* =========================================================================',
      '   PALCO UNIFICADO DE EXPERIMENTO (100% DO ESPAÇO ÚTIL NOS 9 MUNDOS)',
      '   Padroniza Clássico, 16-Bit Filtro e 16-Bit Nativo sem scroll indesejado',
      '   ========================================================================= */',
      '.mg-pratica-slot, .mg-preview-slot {',
      '  display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; gap: 8px;',
      '}',
      '.mg-pratica-slot > div, .mg-preview-slot > div {',
      '  min-height: 0;',
      '}',
      '.mg-pratica-slot .th-sim-wrap, .mg-preview-slot .th-sim-wrap,',
      '.mg-pratica-slot .sb-sim-wrap, .mg-preview-slot .sb-sim-wrap {',
      '  display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; gap: 7px;',
      '}',
      '.mg-pratica-slot [id$="-bench"], .mg-pratica-slot [id$="-sim"], .mg-pratica-slot [id$="-tubo"] {',
      '  display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0;',
      '}',
      '.mg-pratica-slot .tube-card, .mg-preview-slot .tube-card,',
      '.mg-pratica-slot .sb-card, .mg-preview-slot .sb-card {',
      '  display: flex !important; flex-direction: column !important; flex: 1 1 auto !important;',
      '  min-height: 220px !important; padding: 8px 10px !important; overflow: hidden !important;',
      '}',
      '.mg-pratica-slot .sb-canvas-wrap, .mg-preview-slot .sb-canvas-wrap {',
      '  display: flex !important; flex-direction: column !important; flex: 1 1 auto !important;',
      '  min-height: 0 !important; height: 100% !important; width: 100% !important;',
      '}',
      '.mg-pratica-slot canvas.th-tube-canvas, .mg-preview-slot canvas.th-tube-canvas,',
      '.mg-pratica-slot canvas.sb-canvas, .mg-preview-slot canvas.sb-canvas {',
      '  width: 100% !important; height: 100% !important; flex: 1 1 auto !important;',
      '  min-height: 0 !important; max-height: 100% !important; object-fit: contain !important;',
      '  display: block !important;',
      '}',
      '.mg-pratica-slot .readouts-grid, .mg-preview-slot .readouts-grid,',
      '.mg-pratica-slot .sb-leituras, .mg-preview-slot .sb-leituras {',
      '  flex-shrink: 0 !important; gap: 6px !important;',
      '}',
      '.mg-pratica-slot .th-ctrl-panel, .mg-pratica-slot .sb-ctrl-panel {',
      '  flex-shrink: 0 !important; padding: 8px 12px !important; gap: 8px !important;',
      '}',
      '/* Aproveitamento máximo em Tela Cheia (tecla F) */',
      'body.mg-fullscreen-ativo .mg-arena-col-dir {',
      '  height: 100% !important; min-height: 0 !important; overflow: hidden !important;',
      '}',
      'body.mg-fullscreen-ativo .mg-missao {',
      '  display: flex !important; flex-direction: column !important; flex: 1 1 auto !important;',
      '  min-height: 0 !important; height: 100% !important; overflow: hidden !important;',
      '}',
      'body.mg-fullscreen-ativo .mg-pratica-slot, body.mg-fullscreen-ativo .mg-preview-slot {',
      '  flex: 1 1 auto !important; min-height: 0 !important; overflow: hidden !important;',
      '}',
      'body.mg-fullscreen-ativo .tube-card, body.mg-fullscreen-ativo .sb-card {',
      '  flex: 1 1 auto !important; min-height: 0 !important; padding: 6px 8px !important;',
      '}',
      'body.mg-fullscreen-ativo .visor-barra, body.mg-fullscreen-ativo .sb-barra {',
      '  margin-bottom: 4px !important; font-size: 0.72rem !important;',
      '}',
      'body.mg-fullscreen-ativo .ro-card, body.mg-fullscreen-ativo .sb-leitura {',
      '  padding: 5px 8px !important;',
      '}',
      'body.mg-fullscreen-ativo .ro-val, body.mg-fullscreen-ativo .sb-leitura__val {',
      '  font-size: 0.84rem !important;',
      '}',
      '/* Botão de alternância de visual na barra da fase */',
      '.mg-btn-estilo-sim { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 9px; border-radius: 7px; border: 1px solid var(--borda-forte, rgba(148,163,184,0.28)); background: var(--bg-item, rgba(12,16,23,0.55)); color: var(--txt-2, #cbd5e1); font-family: "JetBrains Mono", monospace; font-size: 0.68rem; font-weight: 700; cursor: pointer; transition: border-color .15s, color .15s, background .15s; white-space: nowrap; }',
      '.mg-btn-estilo-sim:hover { border-color: var(--accent, #38bdf8); color: var(--txt, #f8fafc); }',
      'body.mg-sim-pixel .mg-btn-estilo-sim { border-color: var(--ouro, #fbbf24); color: var(--ouro, #fde047); background: var(--ouro-soft, rgba(229,169,60,0.14)); }',
      'body.mg-sim-nativo .mg-btn-estilo-sim { border-color: #38bdf8; color: #7dd3fc; background: rgba(56,189,248,0.16); box-shadow: 0 0 10px rgba(56,189,248,0.22); }',
      '/* Wrapper do canvas pixelado (100% da área disponível dentro do card) */',
      '.mg-pixel-wrap { position: relative; display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; flex: 1 1 auto; min-height: 0; overflow: hidden; border-radius: 4px; }',
      'body.mg-sim-pixel .mg-pixel-wrap > canvas:not(.mg-pixel-canvas):not(.mg-pixel-hud) { visibility: hidden !important; }',
      '.mg-pixel-canvas { display: none; position: absolute; inset: 0; width: 100% !important; height: 100% !important; image-rendering: pixelated; image-rendering: crisp-edges; object-fit: contain; pointer-events: none; z-index: 2; }',
      'body.mg-sim-pixel .mg-pixel-canvas { display: block; }',
      '.mg-pixel-scanlines { display: none; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px); }',
      'body.mg-sim-pixel .mg-pixel-scanlines { display: block; }',
      '.mg-pixel-hud { display: none; position: absolute; inset: 0; width: 100% !important; height: 100% !important; object-fit: contain; pointer-events: none; z-index: 4; }',
      'body.mg-sim-pixel .mg-pixel-hud { display: block; }',
      '.mg-pixel-tag { display: none; position: absolute; top: 6px; right: 6px; z-index: 5; pointer-events: none; padding: 2px 6px; border-radius: 3px; font-family: "JetBrains Mono", monospace; font-size: 0.58rem; font-weight: 800; letter-spacing: 0.08em; background: rgba(7,10,18,0.88); color: #fde047; border: 1.5px solid #fbbf24; text-transform: uppercase; }',
      'body.mg-sim-pixel .mg-pixel-tag { display: inline-block; }',
      'body.mg-sim-nativo .mg-pixel-tag { color: #7dd3fc; border-color: #38bdf8; background: rgba(4,18,36,0.92); }',
      '/* Estética 16-Bit Retro Lab para a bancada e controles quando modo Pixel/Nativo está ativo */',
      'body.mg-sim-pixel .tube-card, body.mg-sim-pixel .sb-card { border-radius: 4px !important; border: 2px solid var(--accent, #38bdf8) !important; background: #070b14 !important; box-shadow: inset 0 0 22px rgba(0,0,0,0.82), 0 4px 0 rgba(0,0,0,0.45) !important; }',
      'body.mg-sim-pixel .visor-barra, body.mg-sim-pixel .sb-barra { font-family: "JetBrains Mono", monospace !important; letter-spacing: 0.06em !important; color: #7dd3fc !important; border-bottom: 1px dashed rgba(56,189,248,0.28); margin-bottom: 4px; }',
      'body.mg-sim-pixel .ro-card, body.mg-sim-pixel .sb-leitura { border-radius: 4px !important; border: 1.5px solid rgba(56,189,248,0.34) !important; background: rgba(7,11,20,0.92) !important; box-shadow: inset 0 0 8px rgba(0,0,0,0.55); }',
      'body.mg-sim-pixel .ro-lbl, body.mg-sim-pixel .sb-leitura__lbl { font-family: "JetBrains Mono", monospace !important; color: #94a3b8 !important; }',
      'body.mg-sim-pixel .ro-val, body.mg-sim-pixel .sb-leitura__val { font-family: "JetBrains Mono", monospace !important; color: #f8fafc !important; }',
      'body.mg-sim-pixel .th-ctrl-panel, body.mg-sim-pixel .sb-ctrl-panel { border-radius: 4px !important; border: 1.5px solid var(--borda-forte, rgba(148,163,184,0.34)) !important; box-shadow: 0 3px 0 rgba(0,0,0,0.32); }',
      'body.mg-sim-pixel .pl-filtro-btn, body.mg-sim-pixel .sb-seg-btn { border-radius: 4px !important; font-family: "JetBrains Mono", monospace !important; }',
      '[data-tema="claro"] body.mg-sim-pixel .ro-card, [data-tema="claro"] body.mg-sim-pixel .sb-leitura { background: #101726 !important; }'
    ].join('\n');
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function lerParamUrl() {
    try {
      var params = new URLSearchParams(global.location.search || '');
      var e = params.get('estilo');
      if (e === 'pixel' || e === 'classico' || e === 'nativo') return e;
    } catch (_) {}
    return null;
  }

  function obterModo() {
    var viaUrl = lerParamUrl();
    if (viaUrl) return viaUrl;
    try {
      var salvo = global.localStorage.getItem(STORAGE_KEY);
      if (salvo === 'pixel' || salvo === 'classico' || salvo === 'nativo') return salvo;
    } catch (_) {}
    return 'classico';
  }

  function obterModoEfetivo(jogoId) {
    var m = obterModo();
    if (m === 'nativo' && !suportaNativo(jogoId)) return 'pixel';
    return m;
  }

  function modoPixelAtivo() {
    return document.body && document.body.classList.contains('mg-sim-pixel');
  }

  function modoNativoAtivo() {
    return document.body && document.body.classList.contains('mg-sim-nativo');
  }

  function atualizarTagsPixel() {
    var nativo = modoNativoAtivo();
    for (var i = 0; i < activeWraps.length; i++) {
      if (activeWraps[i].tag) {
        activeWraps[i].tag.textContent = nativo ? '16-BIT ARENA' : '16-BIT LAB';
      }
    }
  }

  function aplicarClasseBody(jogoId) {
    var modo = obterModoEfetivo(jogoId);
    if (document.body) {
      document.body.classList.toggle('mg-sim-pixel', modo === 'pixel' || modo === 'nativo');
      document.body.classList.toggle('mg-sim-nativo', modo === 'nativo');
    }
    atualizarTagsPixel();
    return modo;
  }

  function forcarRedesenhoSimuladores() {
    try {
      global.dispatchEvent(new Event('resize'));
    } catch (_) {}
  }

  function definirModo(modo, jogoId) {
    var val = (modo === 'pixel' || modo === 'nativo') ? modo : 'classico';
    try { global.localStorage.setItem(STORAGE_KEY, val); } catch (_) {}
    var efetivo = aplicarClasseBody(jogoId);
    for (var i = 0; i < activeWraps.length; i++) {
      var it = activeWraps[i];
      if (it && it.hctx && it.hud) {
        it.hctx.save();
        it.hctx.setTransform(1, 0, 0, 1, 0, 0);
        it.hctx.clearRect(0, 0, it.hud.width, it.hud.height);
        it.hctx.restore();
      }
    }
    if (efetivo === 'pixel' || efetivo === 'nativo') iniciarLoop();
    else pararLoop();
    forcarRedesenhoSimuladores();
    return efetivo;
  }

  function alternarModo(jogoId) {
    var atual = obterModoEfetivo(jogoId);
    var prox;
    if (suportaNativo(jogoId)) {
      if (atual === 'classico') prox = 'pixel';
      else if (atual === 'pixel') prox = 'nativo';
      else prox = 'classico';
    } else {
      prox = (atual === 'classico') ? 'pixel' : 'classico';
    }
    return definirModo(prox, jogoId);
  }

  function rotuloBotao(jogoId) {
    var modo = obterModoEfetivo(jogoId);
    if (modo === 'nativo') {
      return {
        texto: '👾 Visual: 16-Bit Nativo',
        titulo: 'Versão 3 (16-Bit Nativo estilo Arena). Clique para voltar ao Clássico.'
      };
    }
    if (modo === 'pixel') {
      return {
        texto: suportaNativo(jogoId) ? '🎮 Visual: 16-Bit Filtro' : '🎮 Visual: 16-Bit',
        titulo: suportaNativo(jogoId)
          ? 'Versão 2 (16-Bit Filtro + HUD nítido). Clique para ver a Versão 3 (16-Bit Nativo).'
          : 'Alternar simulador para o visual Clássico original'
      };
    }
    return {
      texto: '🔬 Visual: Clássico',
      titulo: suportaNativo(jogoId)
        ? 'Versão 1 (Clássico). Clique para alternar entre 16-Bit Filtro e 16-Bit Nativo.'
        : 'Alternar simulador para o visual 16-Bit Pixel-Art'
    };
  }

  function pararLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function quantizarCanal(v) {
    var q = Math.round(v / 42) * 42;
    return q > 255 ? 255 : q;
  }

  /* ============================================================================
     PRIMITIVAS COMPARTILHADAS 16-BIT NATIVAS (MESMO ESTILO DA ARENA-COMBATE.JS)
     ============================================================================ */
  function px(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function pxLine(c, x0, y0, x1, y1, th, color) {
    var steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    c.fillStyle = color;
    var half = th / 2;
    for (var i = 0; i <= steps; i++) {
      var u = i / steps;
      c.fillRect(Math.round(x0 + (x1 - x0) * u - half), Math.round(y0 + (y1 - y0) * u - half), th, th);
    }
  }

  function pxRing(c, cx, cy, r, th, color, segs) {
    var n = segs || 48;
    c.fillStyle = color;
    var half = th / 2;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      c.fillRect(Math.round(cx + Math.cos(a) * r - half), Math.round(cy + Math.sin(a) * r - half), th, th);
    }
  }

  function hudText(hctx, txt, x, y, opts) {
    var o = opts || {};
    hctx.save();
    hctx.font = (o.weight || '700') + ' ' + (o.size || 13) + 'px "JetBrains Mono", ui-monospace, monospace';
    hctx.textAlign = o.align || 'left';
    hctx.textBaseline = o.baseline || 'alphabetic';
    hctx.lineWidth = o.strokeW || 3.2;
    hctx.lineJoin = 'round';
    hctx.miterLimit = 2;
    hctx.strokeStyle = o.stroke || 'rgba(4, 10, 22, 0.96)';
    hctx.fillStyle = o.color || '#f8fafc';
    hctx.strokeText(txt, x, y);
    hctx.fillText(txt, x, y);
    hctx.restore();
  }

  function desenharCenarioArena(c, W, H, floorY, tema, tick) {
    var paletas = {
      eletron:      { top: '#041224', bot: '#081e36', grid: 'rgba(56,189,248,0.09)',  accent: '#38bdf8', part: 'rgba(125,211,252,0.26)' },
      magnetico:    { top: '#0f061e', bot: '#1d0d3a', grid: 'rgba(192,132,252,0.10)', accent: '#a855f7', part: 'rgba(216,180,254,0.28)' },
      fotoeletrico: { top: '#110724', bot: '#1f1042', grid: 'rgba(167,139,250,0.10)', accent: '#a78bfa', part: 'rgba(216,180,254,0.28)' },
      optica:       { top: '#18050c', bot: '#2b0b18', grid: 'rgba(244,63,94,0.10)',   accent: '#f43f5e', part: 'rgba(253,164,175,0.26)' },
      termica:      { top: '#0d070b', bot: '#1c0c10', grid: 'rgba(251,146,60,0.10)',  accent: '#fb923c', part: 'rgba(253,224,71,0.28)' },
      atomica:      { top: '#171104', bot: '#291e08', grid: 'rgba(250,204,21,0.09)',  accent: '#facc15', part: 'rgba(254,240,138,0.26)' },
      nuclear:      { top: '#04150b', bot: '#082614', grid: 'rgba(74,222,128,0.09)',  accent: '#22c55e', part: 'rgba(134,239,172,0.26)' }
    };
    var p = paletas[tema] || paletas.eletron;

    var bg = c.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, p.top);
    bg.addColorStop(1, p.bot);
    c.fillStyle = bg;
    c.fillRect(0, 0, W, floorY);

    // Grade tática 16×16
    c.fillStyle = p.grid;
    for (var gx = 0; gx < W; gx += 16) c.fillRect(gx, 0, 1, floorY);
    for (var gy = 0; gy < floorY; gy += 16) c.fillRect(0, gy, W, 1);

    // Micro-partículas ambientais
    for (var i = 0; i < 6; i++) {
      var bx = Math.round((tick * 0.42 + i * 55) % W);
      var by = Math.round(20 + ((i * 23) % Math.max(24, floorY - 32)) + Math.sin(tick * 0.04 + i) * 3);
      px(c, bx, by, 2, 2, p.part);
    }

    // Bancada / chão 16-bit
    px(c, 0, floorY, W, H - floorY, '#0b101a');
    px(c, 0, floorY, W, 2, p.accent);
    px(c, 0, floorY + 2, W, 1, 'rgba(255,255,255,0.22)');
    for (var tx = 0; tx < W; tx += 16) {
      px(c, tx + 1, floorY + 5, 12, 5, '#141d2e');
      if (floorY + 13 < H) px(c, tx + 5, floorY + 13, 10, 4, '#0f1624');
    }

    // Rebites nos 4 cantos da moldura
    px(c, 3, 3, 2, 2, p.accent);
    px(c, W - 5, 3, 2, 2, p.accent);
    px(c, 3, H - 5, 2, 2, p.accent);
    px(c, W - 5, H - 5, 2, 2, p.accent);

    return p;
  }

  function conectarCamadaTexto(src, hud) {
    var srcCtx = src.getContext('2d');
    var hudCtx = hud.getContext('2d');
    if (!srcCtx || !hudCtx || srcCtx.__mgPixelHooked) return;
    srcCtx.__mgPixelHooked = true;

    var origClearRect  = srcCtx.clearRect.bind(srcCtx);
    var origFillRect   = srcCtx.fillRect.bind(srcCtx);
    var origFillText   = srcCtx.fillText.bind(srcCtx);
    var origStrokeText = srcCtx.strokeText.bind(srcCtx);

    function emModoNativoDesteCanvas() {
      var api = src.__mgSimApi || src.__mgSimThomson;
      var jId = normId(api && api.id ? api.id : currentJogoId);
      return modoNativoAtivo() && !!api && typeof nativosRegistrados[jId] === 'function';
    }

    function limparHud() {
      if (emModoNativoDesteCanvas()) return;
      if (hud.width !== src.width || hud.height !== src.height) {
        hud.width = src.width;
        hud.height = src.height;
      }
      hudCtx.save();
      hudCtx.setTransform(1, 0, 0, 1, 0, 0);
      hudCtx.clearRect(0, 0, hud.width, hud.height);
      hudCtx.restore();
    }

    function desenharTextoHud(text, x, y, maxWidth) {
      if (emModoNativoDesteCanvas()) return;
      if (hud.width !== src.width || hud.height !== src.height) {
        hud.width = src.width;
        hud.height = src.height;
      }
      var txtFinal = encurtarTextoPixel(text);
      hudCtx.save();
      try {
        if (typeof srcCtx.getTransform === 'function') {
          hudCtx.setTransform(srcCtx.getTransform());
        }
      } catch (_) {}

      hudCtx.font = formatarFontePixel(srcCtx.font);
      hudCtx.textAlign = srcCtx.textAlign || 'start';
      hudCtx.textBaseline = srcCtx.textBaseline || 'alphabetic';
      hudCtx.globalAlpha = typeof srcCtx.globalAlpha === 'number' ? srcCtx.globalAlpha : 1;
      hudCtx.fillStyle = srcCtx.fillStyle;

      var textoEscuro = estiloEhEscuro(srcCtx.fillStyle);
      hudCtx.strokeStyle = textoEscuro ? 'rgba(255, 255, 255, 0.92)' : 'rgba(5, 9, 18, 0.94)';
      hudCtx.lineWidth = 3;
      hudCtx.lineJoin = 'round';
      hudCtx.miterLimit = 2;

      if (typeof maxWidth === 'number') {
        hudCtx.strokeText(txtFinal, x, y, maxWidth);
        hudCtx.fillText(txtFinal, x, y, maxWidth);
      } else {
        hudCtx.strokeText(txtFinal, x, y);
        hudCtx.fillText(txtFinal, x, y);
      }
      hudCtx.restore();
    }

    srcCtx.clearRect = function (x, y, w, h) {
      if (w >= (src.width * 0.25) && h >= (src.height * 0.25)) {
        limparHud();
      }
      return origClearRect(x, y, w, h);
    };

    srcCtx.fillRect = function (x, y, w, h) {
      if (x === 0 && y === 0 && w >= 280 && h >= 180) {
        limparHud();
      }
      return origFillRect(x, y, w, h);
    };

    srcCtx.fillText = function (text, x, y, maxWidth) {
      if (!modoPixelAtivo()) {
        return typeof maxWidth === 'number'
          ? origFillText(text, x, y, maxWidth)
          : origFillText(text, x, y);
      }
      desenharTextoHud(text, x, y, maxWidth);
    };

    srcCtx.strokeText = function (text, x, y, maxWidth) {
      if (!modoPixelAtivo()) {
        return typeof maxWidth === 'number'
          ? origStrokeText(text, x, y, maxWidth)
          : origStrokeText(text, x, y);
      }
    };
  }

  function renderizarFramePixel(item) {
    var src = item.src;
    var dst = item.dst;
    var dctx = item.dctx;
    if (!src || !dst || !dctx || !src.width || !src.height) return;
    if (!document.body.contains(src)) return;

    // Modo 3 (16-Bit Nativo): delega para o renderizador nativo registrado do mundo
    var api = src.__mgSimApi || src.__mgSimThomson;
    var jId = normId(api && api.id ? api.id : item.jogoId);
    if (modoNativoAtivo() && api && typeof nativosRegistrados[jId] === 'function') {
      if (nativosRegistrados[jId](item, api, nativeTick)) return;
    }

    // Modo 2 (16-Bit Filtro): downscale proporcional exato + paleta quantizada
    var baseW = item.baseW || 240;
    var targetH = Math.max(48, Math.round(baseW * (src.height / src.width)));
    if (dst.width !== baseW || dst.height !== targetH) {
      dst.width = baseW;
      dst.height = targetH;
    }
    var w = dst.width;
    var h = dst.height;
    dctx.imageSmoothingEnabled = false;
    dctx.clearRect(0, 0, w, h);
    dctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, w, h);

    try {
      var img = dctx.getImageData(0, 0, w, h);
      var data = img.data;
      for (var i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 20) continue;
        data[i]     = quantizarCanal(data[i]);
        data[i + 1] = quantizarCanal(data[i + 1]);
        data[i + 2] = quantizarCanal(data[i + 2]);
      }
      dctx.putImageData(img, 0, 0);
    } catch (_) {}

    dctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
    dctx.fillRect(2, 2, 2, 2);
    dctx.fillRect(w - 4, 2, 2, 2);
    dctx.fillRect(2, h - 4, 2, 2);
    dctx.fillRect(w - 4, h - 4, 2, 2);
  }

  function tick() {
    if (!modoPixelAtivo() || !activeWraps.length) {
      rafId = null;
      return;
    }
    nativeTick++;
    var vivos = [];
    for (var i = 0; i < activeWraps.length; i++) {
      var item = activeWraps[i];
      if (item.src && document.body.contains(item.src)) {
        renderizarFramePixel(item);
        vivos.push(item);
      }
    }
    activeWraps = vivos;
    if (activeWraps.length) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function iniciarLoop() {
    if (!rafId && activeWraps.length && modoPixelAtivo()) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function ativarEm(container, jogoId) {
    if (jogoId) currentJogoId = normId(jogoId);
    injetarEstilos();
    carregarNativosScript();
    aplicarClasseBody(currentJogoId);
    if (!container) return;

    var canvases = container.querySelectorAll('canvas.th-tube-canvas, canvas.sb-canvas');
    if (!canvases.length) return;

    var res = RESOLUCOES_PIXEL[currentJogoId] || { w: 240, h: 130 };
    var algumNovo = false;

    canvases.forEach(function (src) {
      if (src.dataset.mgPixelBound === '1') return;
      src.dataset.mgPixelBound = '1';
      algumNovo = true;

      var wrap = document.createElement('div');
      wrap.className = 'mg-pixel-wrap';
      src.parentNode.insertBefore(wrap, src);
      wrap.appendChild(src);

      var dst = document.createElement('canvas');
      dst.className = 'mg-pixel-canvas';
      dst.width = res.w;
      dst.height = res.h;
      dst.setAttribute('aria-hidden', 'true');
      wrap.appendChild(dst);

      var scan = document.createElement('div');
      scan.className = 'mg-pixel-scanlines';
      scan.setAttribute('aria-hidden', 'true');
      wrap.appendChild(scan);

      var hud = document.createElement('canvas');
      hud.className = 'mg-pixel-hud';
      hud.width = src.width || 800;
      hud.height = src.height || 400;
      hud.setAttribute('aria-hidden', 'true');
      wrap.appendChild(hud);

      var tag = document.createElement('span');
      tag.className = 'mg-pixel-tag';
      tag.textContent = modoNativoAtivo() ? '16-BIT ARENA' : '16-BIT LAB';
      tag.setAttribute('aria-hidden', 'true');
      wrap.appendChild(tag);

      conectarCamadaTexto(src, hud);

      var dctx = dst.getContext('2d', { willReadFrequently: true });
      var hctx = hud.getContext('2d');
      activeWraps.push({
        src: src, dst: dst, dctx: dctx, hud: hud, hctx: hctx,
        baseW: res.w, tag: tag, jogoId: currentJogoId
      });
    });

    atualizarTagsPixel();

    if (modoPixelAtivo()) {
      iniciarLoop();
      if (algumNovo) {
        setTimeout(forcarRedesenhoSimuladores, 30);
      }
    }
  }

  function desativar() {
    pararLoop();
    activeWraps = [];
  }

  injetarEstilos();
  carregarNativosScript();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { aplicarClasseBody(); });
  } else {
    aplicarClasseBody();
  }

  global.SimuladorPixel = {
    obterModo: obterModo,
    obterModoEfetivo: obterModoEfetivo,
    suportaNativo: suportaNativo,
    registrarNativo: registrarNativo,
    rotuloBotao: rotuloBotao,
    definirModo: definirModo,
    alternarModo: alternarModo,
    ativarEm: ativarEm,
    desativar: desativar,
    primitivas: {
      px: px,
      pxLine: pxLine,
      pxRing: pxRing,
      hudText: hudText,
      desenharCenarioArena: desenharCenarioArena
    }
  };
})(window);
