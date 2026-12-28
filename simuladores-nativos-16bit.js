/* ============================================================================
   SIMULADORES-NATIVOS-16BIT.JS — Versão 3 (16-Bit Nativa · Estilo Arena)
   Laboratório Virtual de Estrutura da Matéria · FCT Unesp
   Renderizadores nativos em grid 320×180 (px / pxLine / pxRing) + HUD 960×540
   (escala inteira exata 3×) consumindo diretamente a física real de cada jogo.
   Grupo A (Etapa 2): M1 Thomson · M2 Carga Específica · M3 Planck ·
                      M4 Filtro de Wien · M6 Stefan-Boltzmann
   ============================================================================ */
(function (global) {
  'use strict';
  if (!global.SimuladorPixel || !global.SimuladorPixel.primitivas) return;

  var SP = global.SimuladorPixel;
  var P = SP.primitivas;
  var px = P.px;
  var pxLine = P.pxLine;
  var pxRing = P.pxRing;
  var hudText = P.hudText;
  var desenharCenarioArena = P.desenharCenarioArena;

  function prepararCanvas320(item) {
    var dst = item.dst, hud = item.hud, c = item.dctx, hctx = item.hctx;
    if (!c || !hctx) return null;
    var W = 320, H = 180, HW = 960, HH = 540, SC = 3;
    if (dst.width !== W || dst.height !== H) { dst.width = W; dst.height = H; }
    if (hud.width !== HW || hud.height !== HH) { hud.width = HW; hud.height = HH; }
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, W, H);
    hctx.save();
    hctx.setTransform(1, 0, 0, 1, 0, 0);
    hctx.clearRect(0, 0, HW, HH);
    hctx.restore();
    return { c: c, hctx: hctx, W: W, H: H, HW: HW, HH: HH, SC: SC };
  }

  /* ==========================================================================
     HELPER 3D · BOBINA DE HELMHOLTZ EM PIXEL ART (TRASEIRA + FRONTAL 3D)
     Compartilhada por M1 (Thomson), M4 (Filtro de Wien) e M2 (Carga Específica)
     ========================================================================== */
  function desenharBobinaHelmholtz3D(c, cx, cy, R, camada, ativa, floorY, tick) {
    var ehFrente = (camada === 'frente');
    var bx = cx + (ehFrente ? 7 : -7);
    var by = cy + (ehFrente ? 4 : -4);
    var br = R + (ehFrente ? 4 : -3);

    // Paleta 3 tons (enrolamento de cobre/latão quando apagada; energizada violeta-cobre quando ativa)
    var corBorda = ativa
      ? (ehFrente ? '#3b0764' : '#2e1065')
      : (ehFrente ? '#1e293b' : '#0f172a');
    var corCorpo = ativa
      ? (ehFrente ? '#9333ea' : '#6b21a8')
      : (ehFrente ? '#78350f' : '#451a03');
    var corCobre = ativa
      ? (ehFrente ? '#c084fc' : '#7e22ce')
      : (ehFrente ? '#b45309' : '#78350f');
    var corBrilho = ativa
      ? (ehFrente ? '#f3e8ff' : '#a855f7')
      : (ehFrente ? '#f59e0b' : '#92400e');

    // Haste e sapata de fixação na bancada (dá profundidade 3D real entre frente e fundo)
    var baseH = Math.max(4, floorY - (by + br));
    if (baseH > 0) {
      px(c, bx - 3, by + br - 2, 6, baseH + 2, ehFrente ? '#475569' : '#1e293b');
      px(c, bx - 2, by + br - 2, 2, baseH + 2, ehFrente ? '#94a3b8' : '#334155');
      px(c, bx - 9, floorY - 3, 18, 3, ehFrente ? '#334155' : '#1e293b');
      if (ehFrente) {
        // Bornes banana (+ vermelho / - azul) na base frontal da bobina
        px(c, bx + 6, floorY - 7, 4, 3, '#ef4444');
        px(c, bx - 10, floorY - 7, 4, 3, '#38bdf8');
      }
    }

    // Conectores de profundidade (hastes horizontais ligando bobina traseira à frontal no topo/base)
    if (!ehFrente) {
      px(c, bx, by - br - 1, 14, 2, '#334155');
      px(c, bx, by + br - 1, 14, 2, '#334155');
    }

    // Anel 3D em camadas concêntricas com textura de espiras de fio
    var segs = Math.max(56, Math.round(br * 1.4));
    if (ehFrente) {
      // Sombra projetada sutil + halo se ativa
      if (ativa) {
        pxRing(c, bx, by, br + 3, 2, 'rgba(192,132,252,0.28)', segs);
      }
      // Aro metálico externo + corpo de espiras (mais fino no centro para não obstruir o feixe)
      pxRing(c, bx, by, br + 2, 2, corBorda, segs);
      pxRing(c, bx, by, br, 3, corCorpo, segs);
      pxRing(c, bx, by, br - 1, 2, corCobre, segs);
      // Espiras pixeladas e reflexo especular no quadrante superior esquerdo
      for (var i = 0; i < segs; i++) {
        var a = (i / segs) * Math.PI * 2;
        var sx = Math.round(bx + Math.cos(a) * br);
        var sy = Math.round(by + Math.sin(a) * br);
        if (i % 4 === 0) px(c, sx, sy, 1, 1, corBorda);
        if (a > Math.PI * 1.05 && a < Math.PI * 1.55) {
          px(c, Math.round(bx + Math.cos(a) * (br - 1)), Math.round(by + Math.sin(a) * (br - 1)), 1, 1, corBrilho);
        }
      }
      // Pulso de corrente correndo na bobina frontal quando energizada
      if (ativa) {
        var angP = ((tick * 0.08) % (Math.PI * 2));
        for (var p = 0; p < 3; p++) {
          var ap = angP + (p * Math.PI * 2) / 3;
          px(c, bx + Math.cos(ap) * br - 1, by + Math.sin(ap) * br - 1, 2, 2, '#ffffff');
        }
      }
    } else {
      // Bobina traseira mais escura/recessiva para contraste 3D imediato
      pxRing(c, bx, by, br + 2, 2, corBorda, segs);
      pxRing(c, bx, by, br, 3, corCorpo, segs);
      pxRing(c, bx, by, br - 1, 1, corCobre, segs);
      if (ativa) {
        pxRing(c, bx, by, br - 2, 1, 'rgba(216,180,254,0.45)', Math.round(segs * 0.75));
      }
    }
  }

  /* ==========================================================================
     DESIGN UNIFICADO · M1 (THOMSON) E M4 (FILTRO DE WIEN)
     Mesmo aparato 16-bit de alta precisão com adaptações específicas por mundo
     ========================================================================== */
  function desenharTuboThomsonUnificado(item, opts, tick) {
    var g = prepararCanvas320(item);
    if (!g) return false;
    var c = g.c, hctx = g.hctx, W = g.W, H = g.H, HW = g.HW, SC = g.SC;

    var st = opts.st;
    var th = opts.th;
    var fase = opts.fase;
    var fmtBR = opts.fmtBR;
    var isWien = !!opts.isWien;
    var bobAtiva = !!opts.bobAtiva;
    var mostrarVetoresB = !!opts.mostrarVetoresB;
    var mostrarEixoZero = !!opts.mostrarEixoZero;
    var compensado = !!opts.compensado;
    var accent = compensado ? '#22c55e' : (bobAtiva ? '#a855f7' : '#38bdf8');

    var X0 = 46, SX = 24, Y0 = 82, SY = 11;
    function gx(xCm) { return X0 + xCm * SX; }
    function gy(yCm) { return Y0 - yCm * SY; }

    var bobCenterX = Math.round(gx(4.6));
    var bobCenterY = Y0;
    var bobRaio = 46;

    // 1. Cenário de arena
    desenharCenarioArena(c, W, H, 148, bobAtiva ? 'magnetico' : 'eletron', tick);

    // 2. BOBINA TRASEIRA 3D (atrás da ampola)
    desenharBobinaHelmholtz3D(c, bobCenterX, bobCenterY, bobRaio, 'tras', bobAtiva, 148, tick);

    // 3. Suportes metálicos da ampola na bancada
    px(c, 28, 134, 6, 14, '#475569'); px(c, 29, 134, 2, 14, '#94a3b8'); px(c, 23, 144, 16, 4, '#334155');
    px(c, 250, 134, 6, 14, '#475569'); px(c, 251, 134, 2, 14, '#94a3b8'); px(c, 245, 144, 16, 4, '#334155');

    // 4. Ampola de vidro a vácuo
    var tubX = 8, tubY = 25, tubW = 282, tubH = 112;
    px(c, tubX + 4, tubY, tubW - 8, tubH, '#1e3a5f');
    px(c, tubX, tubY + 4, tubW, tubH - 8, '#1e3a5f');
    px(c, tubX + 2, tubY + 2, tubW - 4, tubH - 4, compensado ? '#22c55e' : '#38bdf8');
    px(c, tubX + 5, tubY + 2, tubW - 10, tubH - 4, '#050c18');
    px(c, tubX + 2, tubY + 5, tubW - 4, tubH - 10, '#050c18');
    px(c, tubX + 12, tubY + 4, 72, 2, 'rgba(186,230,253,0.40)');
    px(c, tubX + 92, tubY + 4, 24, 2, 'rgba(186,230,253,0.22)');

    // Linha de referência y = 0 no Filtro de Wien
    if (mostrarEixoZero) {
      for (var dx0 = Math.round(gx(0.5)); dx0 < Math.round(gx(8.8)); dx0 += 5) {
        px(c, dx0, Y0, 2, 1, compensado ? 'rgba(74,222,128,0.55)' : 'rgba(148,163,184,0.24)');
      }
    }

    // 5. Vetores de campo magnético ⊙ / ⊗ CENTRALIZADOS no centro da bobina (apenas M1)
    if (mostrarVetoresB && bobAtiva && st.I > 0) {
      var halfVal = th ? th.half : (st.d / 2);
      var ySpan = Math.min(20, Math.max(10, Math.round(halfVal * SY * 0.52)));
      var xOffsets = [-22, 0, 22];
      var yOffsets = [-ySpan, ySpan];
      var saindo = st.sentido === 1;
      for (var mi = 0; mi < xOffsets.length; mi++) {
        for (var mj = 0; mj < yOffsets.length; mj++) {
          var mxB = bobCenterX + xOffsets[mi];
          var myB = bobCenterY + yOffsets[mj];
          px(c, mxB - 5, myB - 5, 11, 11, 'rgba(9, 12, 24, 0.72)');
          pxRing(c, mxB, myB, 5, 1, '#d8b4fe', 16);
          if (saindo) {
            px(c, mxB - 1, myB - 1, 2, 2, '#ffffff');
          } else {
            pxLine(c, mxB - 2, myB - 2, mxB + 2, myB + 2, 1, '#f3e8ff');
            pxLine(c, mxB + 2, myB - 2, mxB - 2, myB + 2, 1, '#f3e8ff');
          }
        }
      }
    }

    // 6. Canhão eletrônico / cátodo aquecido
    var catX = 16, catY = Y0;
    px(c, catX - 5, catY - 7, 5, 3, '#ef4444');
    px(c, catX - 5, catY + 4, 5, 3, '#38bdf8');
    px(c, catX, catY - 11, 16, 22, '#334155');
    px(c, catX + 2, catY - 9, 12, 18, '#475569');
    px(c, catX + 2, catY - 9, 12, 2, '#94a3b8');
    var filPulse = Math.floor(tick * 0.22) % 2 === 0;
    px(c, catX + 12, catY - 6, 7, 12, 'rgba(249,115,22,0.35)');
    px(c, catX + 13, catY - 4, 5, 8, '#ea580c');
    px(c, catX + 14, catY - 3, 4, 6, filPulse ? '#facc15' : '#fb923c');
    px(c, catX + 15, catY - 1, 2, 2, '#ffffff');

    // 7. Ânodo + fenda
    var anoX = 43;
    px(c, anoX, Y0 - 22, 4, 18, '#64748b'); px(c, anoX + 1, Y0 - 21, 2, 16, '#cbd5e1');
    px(c, anoX, Y0 + 4, 4, 18, '#64748b');  px(c, anoX + 1, Y0 + 5, 2, 16, '#cbd5e1');

    // 8. Placas defletoras paralelas douradas
    var half = th ? th.half : (st.d / 2);
    var yTopo = Math.round(gy(half)), yBase = Math.round(gy(-half));
    var xPl1 = Math.round(gx(0.45)), xPl2 = Math.round(gx(8.75)), plW = xPl2 - xPl1;
    var campoEAtivo = (isWien || st.modo === 'eletrico') && st.UP > 0.001;
    if (campoEAtivo) {
      var eAnim = Math.floor(tick * 0.25) % 6;
      for (var ex = xPl1 + 14; ex < xPl2 - 8; ex += 20) {
        for (var ey = yTopo + 6 + eAnim; ey < yBase - 4; ey += 9) px(c, ex, ey, 1, 3, 'rgba(250,204,21,0.32)');
      }
    }
    px(c, xPl1, yTopo - 3, plW, 5, '#92400e'); px(c, xPl1 + 1, yTopo - 2, plW - 2, 3, '#f59e0b'); px(c, xPl1 + 1, yTopo - 2, plW - 2, 1, '#fef08a');
    px(c, xPl1, yBase - 2, plW, 5, '#92400e'); px(c, xPl1 + 1, yBase - 1, plW - 2, 3, '#f59e0b'); px(c, xPl1 + 1, yBase - 1, plW - 2, 1, '#fef08a');
    for (var rx = xPl1 + 8; rx < xPl2 - 4; rx += 14) { px(c, rx, yTopo - 1, 1, 2, '#78350f'); px(c, rx, yBase, 1, 2, '#78350f'); }

    // 9. Tela luminosa verde
    var xTela = Math.round(gx(9.0)), yTelaTop = Math.round(gy(4.3)), yTelaBot = Math.round(gy(-4.3));
    px(c, xTela - 2, yTelaTop, 5, yTelaBot - yTelaTop, 'rgba(34,197,94,0.28)');
    px(c, xTela - 1, yTelaTop, 3, yTelaBot - yTelaTop, '#16a34a');
    px(c, xTela, yTelaTop, 1, yTelaBot - yTelaTop, '#86efac');
    for (var yy = -4; yy <= 4.001; yy += 0.5) {
      var isMajY = Math.abs(yy % 1) < 1e-6;
      px(c, xTela + 2, Math.round(gy(yy)), isMajY ? 4 : 2, 1, isMajY ? '#86efac' : '#4ade8088');
    }

    // 10. Sonda e Alvo
    if (st.alvoY !== null && st.sondaAtiva) {
      var yTopTol = Math.round(gy(st.alvoY + st.toleranciaY)), yBotTol = Math.round(gy(st.alvoY - st.toleranciaY));
      var yMid = Math.round(gy(st.alvoY)), tolH = Math.max(4, yBotTol - yTopTol);
      px(c, xTela - 8, yTopTol, 16, tolH, 'rgba(56,189,248,0.34)');
      px(c, xTela - 8, yTopTol, 16, 1, '#7dd3fc'); px(c, xTela - 8, yTopTol + tolH - 1, 16, 1, '#7dd3fc');
      px(c, xTela - 8, yTopTol, 1, tolH, '#38bdf8'); px(c, xTela + 7, yTopTol, 1, tolH, '#38bdf8');
      for (var dxS = xPl1; dxS < xTela - 10; dxS += 6) px(c, dxS, yMid, 3, 1, '#38bdf8');
    }
    if (st.alvoY !== null) {
      var aY = Math.round(gy(st.alvoY));
      var aCor = compensado ? '#4ade80' : ((Math.floor(tick * 0.18) % 2 === 0) ? '#fde047' : '#f59e0b');
      pxRing(c, xTela, aY, 5, 1, aCor, 16);
      px(c, xTela - 8, aY, 4, 1, aCor); px(c, xTela + 5, aY, 4, 1, aCor);
      px(c, xTela, aY - 8, 1, 4, aCor); px(c, xTela, aY + 5, 1, 4, aCor);
    }

    // 11. Feixe de elétrons 16-bit
    if (st.ocultarFeixe) {
      px(c, catX + 18, Y0 - 1, gx(0.6) - (catX + 18), 2, '#38bdf8');
      px(c, catX + 18, Y0, gx(0.6) - (catX + 18), 1, '#e0f2fe');
      for (var dxP = Math.round(gx(0.8)); dxP < Math.round(gx(8.6)); dxP += 6) px(c, dxP, Y0, 3, 1, 'rgba(148,163,184,0.65)');
      var bxP = 94, byP = Y0 - 11, bwP = 124, bhP = 22;
      px(c, bxP - 1, byP - 1, bwP + 2, bhP + 2, accent);
      px(c, bxP, byP, bwP, bhP, '#070d1c');
      px(c, bxP + 2, byP + 2, 2, 2, '#fde047'); px(c, bxP + bwP - 4, byP + 2, 2, 2, '#fde047');
    } else if (th && th.pts && th.pts.length > 1) {
      var pts = th.pts;
      var beamOuter = compensado ? 'rgba(34,197,94,0.52)' : 'rgba(14,165,233,0.45)';
      var beamInner = compensado ? '#86efac' : '#7dd3fc';
      px(c, catX + 18, Y0 - 1, gx(pts[0].x) - (catX + 18), 2, beamOuter);
      px(c, catX + 18, Y0, gx(pts[0].x) - (catX + 18), 1, beamInner);
      for (var i = 1; i < pts.length; i++) {
        pxLine(c, gx(pts[i - 1].x), gy(pts[i - 1].y), gx(pts[i].x), gy(pts[i].y), 3, beamOuter);
        pxLine(c, gx(pts[i - 1].x), gy(pts[i - 1].y), gx(pts[i].x), gy(pts[i].y), 1, beamInner);
      }
      for (var k = 0; k < 16; k++) {
        var pt = pts[Math.min(pts.length - 1, Math.floor(((fase + k / 16) % 1) * (pts.length - 1)))];
        px(c, gx(pt.x) - 1, gy(pt.y) - 1, 2, 2, '#ffffff');
      }
      var ult = pts[pts.length - 1];
      if (ult.x >= 8.99 && !th.colisao) {
        var iy = Math.round(gy(ult.y)), spR = (Math.floor(tick * 0.25) % 2 === 0) ? 4 : 3;
        px(c, xTela - spR, iy - spR, spR * 2, spR * 2, compensado ? 'rgba(74,222,128,0.50)' : 'rgba(34,211,238,0.45)');
        px(c, xTela - 2, iy - 2, 4, 4, compensado ? '#4ade80' : '#67e8f9');
        px(c, xTela - 1, iy - 1, 2, 2, '#ffffff');
      }
      if (th.colisao) {
        var cxCol = Math.round(gx(ult.x)), cyCol = Math.round(gy(ult.y));
        px(c, cxCol - 4, cyCol - 4, 8, 8, 'rgba(239,68,68,0.45)');
        px(c, cxCol - 2, cyCol - 2, 4, 4, '#ef4444'); px(c, cxCol - 1, cyCol - 1, 2, 2, '#fef08a');
      }
    }

    // 12. BOBINA FRONTAL 3D (na frente da ampola, fechando o par Helmholtz)
    desenharBobinaHelmholtz3D(c, bobCenterX, bobCenterY, bobRaio, 'frente', bobAtiva, 148, tick);

    // 13. Cursor de leitura
    var yL = opts.yLeitura;
    if (yL !== null && yL !== undefined) {
      var cmx = Math.round(gx(st.xLeitura)), cmy = Math.round(gy(yL)), cy0 = Math.round(gy(0));
      for (var dyC = Math.min(cmy, cy0); dyC <= Math.max(cmy, cy0); dyC += 4) px(c, cmx, dyC, 1, 2, '#7dd3fc');
      for (var dxC = X0 - 4; dxC <= cmx; dxC += 4) px(c, dxC, cy0, 2, 1, '#38bdf888');
      px(c, cmx - 3, cmy - 3, 7, 1, '#7dd3fc'); px(c, cmx - 3, cmy + 3, 7, 1, '#7dd3fc');
      px(c, cmx - 3, cmy - 3, 1, 7, '#7dd3fc'); px(c, cmx + 3, cmy - 3, 1, 7, '#7dd3fc');
    }

    // 14. Régua X na bancada
    var rxY = 153;
    px(c, gx(0), rxY, gx(9) - gx(0), 1, '#64748b');
    for (var xR = 0; xR <= 9.001; xR += 0.5) {
      var majX = Math.abs(xR - Math.round(xR)) < 1e-6;
      px(c, Math.round(gx(xR)), rxY, 1, majX ? 4 : 2, majX ? '#cbd5e1' : '#64748b');
    }

    // 15. HUD NÍTIDO (960×540)
    hudText(hctx, opts.titulo, HW / 2, 34, { align: 'center', size: 13.5, color: opts.corTitulo });
    hudText(hctx, 'cátodo', (catX + 8) * SC, (Y0 + 21) * SC, { align: 'center', size: 11.5, color: '#cbd5e1' });
    hudText(hctx, 'ânodo', (anoX + 2) * SC, (Y0 - 26) * SC, { align: 'center', size: 11.5, color: '#cbd5e1' });
    hudText(hctx, 'fenda', (anoX + 2) * SC, (Y0 + 30) * SC, { align: 'center', size: 11.5, color: '#94a3b8' });

    var inv = (!isWien && st.sentido === -1);
    hudText(hctx, inv ? 'placa −' : 'placa +', (xPl1 + 2) * SC, (yTopo - 6) * SC, { align: 'left', size: 12, color: '#fde047' });
    hudText(hctx, inv ? 'placa +' : 'placa −', (xPl1 + 2) * SC, (yBase + 10) * SC, { align: 'left', size: 12, color: '#fde047' });
    hudText(hctx, 'd = ' + fmtBR(st.d, 1) + ' cm', (xPl2 - 2) * SC, (yTopo - 6) * SC, { align: 'right', size: 12, color: '#fde047' });

    hudText(hctx, 'TELA', xTela * SC, 60, { align: 'center', size: 11.5, color: '#86efac' });
    for (var yN = -4; yN <= 4.001; yN += 1) {
      if (yN === 0) continue;
      hudText(hctx, yN.toFixed(0), (xTela + 9) * SC, gy(yN) * SC + 4, { align: 'left', size: 11.5, color: '#bbf7d0' });
    }
    hctx.save();
    hctx.translate((xTela + 23) * SC, Y0 * SC);
    hctx.rotate(-Math.PI / 2);
    hudText(hctx, 'y (cm)', 0, 0, { align: 'center', size: 12, color: '#86efac' });
    hctx.restore();

    if (st.alvoY !== null && st.sondaAtiva) {
      hudText(hctx, 'SONDA · ZONA ALVO', (xTela - 14) * SC, (gy(st.alvoY) - 10) * SC, { align: 'right', size: 11.5, color: '#7dd3fc' });
    }
    if (st.alvoY !== null) {
      hudText(hctx, 'ALVO y=' + (st.alvoY > 0 ? '+' : '') + fmtBR(st.alvoY, 2), (xTela - 10) * SC, (gy(st.alvoY) - 4) * SC, {
        align: 'right', size: 12.5, color: compensado ? '#86efac' : '#fde047'
      });
    }
    if (st.ocultarFeixe) {
      hudText(hctx, opts.msgPrevisao, 156 * SC, Y0 * SC, { align: 'center', baseline: 'middle', size: 13.5, color: '#f8fafc' });
    }
    if (yL !== null && yL !== undefined) {
      var tLeft = st.xLeitura > 6.8;
      var txH = (gx(st.xLeitura) + (tLeft ? -7 : 7)) * SC, tyH = gy(yL) * SC;
      hudText(hctx, 'x = ' + fmtBR(st.xLeitura, 1) + ' cm', txH, tyH - 12, { align: tLeft ? 'right' : 'left', size: 12.5, color: '#bae6fd' });
      hudText(hctx, 'y = ' + fmtBR(yL, 2) + ' cm', txH, tyH + 4, { align: tLeft ? 'right' : 'left', size: 12.5, color: '#bae6fd' });
    }
    for (var xNum = 0; xNum <= 9; xNum++) hudText(hctx, String(xNum), gx(xNum) * SC, 166 * SC, { align: 'center', size: 11.5, color: '#cbd5e1' });
    hudText(hctx, 'x (cm)', (gx(9) + 8) * SC, 164 * SC, { align: 'left', size: 12, color: '#e2e8f0' });
    return true;
  }

  function renderThomson(item, api, tick) {
    var st = api.st;
    var th = api.calcularTrajetoria(st);
    var isMag = st.modo === 'magnetico';
    var yL = st.ocultarFeixe ? null : api.calcularYEm(st, st.xLeitura);
    var titulo = st.ocultarFeixe
      ? (isMag ? 'CAMPO MAGNÉTICO ATIVO · FAÇA SUA PREVISÃO' : 'CAMPO ELÉTRICO ATIVO · FAÇA SUA PREVISÃO')
      : (!isMag
        ? (Math.abs(st.UP) < 0.001 ? 'CAMPO ELÉTRICO DESLIGADO · SEM DEFLEXÃO' : 'DEFLEXÃO ELÉTRICA · TRAJETÓRIA PARABÓLICA')
        : (st.I <= 0 ? 'CAMPO MAGNÉTICO DESLIGADO · SEM DEFLEXÃO' : 'DEFLEXÃO MAGNÉTICA · TRAJETÓRIA CIRCULAR'));
    return desenharTuboThomsonUnificado(item, {
      st: st, th: th, fase: api.getFase(), fmtBR: api.fmtBR,
      isWien: false,
      bobAtiva: isMag && st.I > 0,
      mostrarVetoresB: isMag,
      mostrarEixoZero: false,
      compensado: false,
      yLeitura: yL,
      titulo: titulo,
      corTitulo: isMag ? '#e9d5ff' : '#fde047',
      msgPrevisao: 'Qual será a trajetória do feixe?'
    }, tick);
  }

  function renderFiltroWien(item, api, tick) {
    var st = api.st;
    var th = api.getUltimoTh();
    var bobAtiva = st.I > 0;
    var yFim = (th && th.pts && th.pts.length) ? th.pts[th.pts.length - 1].y : 0;
    var compensado = !st.ocultarFeixe && bobAtiva && st.UP > 0.001 && !th.colisao && Math.abs(yFim) <= 0.14;
    var yL = (!st.ocultarFeixe && th && th.pts) ? api.interpolarY(th.pts, st.xLeitura) : null;
    var titulo = st.ocultarFeixe
      ? 'FILTRO DE WIEN · FAÇA SUA PREVISÃO'
      : (compensado ? 'EQUILÍBRIO ATINGIDO · FE = FB (v = E/B)' : 'FILTRO DE VELOCIDADE · CAMPOS CRUZADOS E ⊥ B');
    return desenharTuboThomsonUnificado(item, {
      st: st, th: th, fase: api.getFase(), fmtBR: api.fmtBR,
      isWien: true,
      bobAtiva: bobAtiva,
      mostrarVetoresB: false, // Conforme roteiro v3/v4, sem símbolos de orientação de B no Filtro de Wien
      mostrarEixoZero: true,
      compensado: compensado,
      yLeitura: yL,
      titulo: titulo,
      corTitulo: compensado ? '#86efac' : '#fde047',
      msgPrevisao: 'PREVISÃO DO FEIXE'
    }, tick);
  }

  /* ==========================================================================
     M2 · CARGA ESPECÍFICA DO ELÉTRON (Bulbo de Feixe Fino + Bobinas Helmholtz 3D)
     ========================================================================== */
  function renderCargaEspecifica(item, api, tick) {
    var g = prepararCanvas320(item);
    if (!g) return false;
    var c = g.c, hctx = g.hctx, W = g.W, H = g.H, HW = g.HW, SC = g.SC;

    var s = api.s;
    var fmtBR = api.fmtBR;
    var fase = api.getFase();
    var B = api.campoB(s.I);
    var rM = api.raioFisico(s.U, s.I);
    var rCm = isFinite(rM) ? rM * 100 : null;
    var ativa = s.I > 0.01;
    var cx = 116, cy = 77, bulbR = 44;
    var pxPerM = bulbR / (api.TUBO_R || 0.08);

    desenharCenarioArena(c, W, H, 152, ativa ? 'magnetico' : 'eletron', tick);

    // 1. BOBINA DE HELMHOLTZ TRASEIRA 3D (elevada sobre suporte, atrás do bulbo)
    desenharBobinaHelmholtz3D(c, cx, cy, bulbR + 8, 'tras', ativa, 152, tick);

    // 2. Suporte central do bulbo esférico sobre a bancada (estilo M1)
    var pedTop = cy + bulbR - 1;
    px(c, cx - 12, pedTop - 2, 24, 4, '#475569');
    px(c, cx - 10, pedTop - 2, 20, 1, '#94a3b8');
    px(c, cx - 6, pedTop + 2, 12, 148 - (pedTop + 2), '#334155');
    px(c, cx - 4, pedTop + 2, 3, 148 - (pedTop + 2), '#64748b');
    px(c, cx - 18, 148, 36, 4, '#475569');
    px(c, cx - 16, 148, 32, 1, '#94a3b8');

    // 3. Bulbo esférico a vácuo centralizado entre as duas bobinas
    c.fillStyle = '#040a16';
    c.beginPath(); c.arc(cx, cy, bulbR, 0, Math.PI * 2); c.fill();
    pxRing(c, cx, cy, bulbR, 2, '#38bdf8', 72);
    pxRing(c, cx, cy, bulbR - 2, 1, 'rgba(125,211,252,0.22)', 64);

    // 4. Canhão eletrônico na base do bulbo
    var gunX = cx - 18, gunY = cy + 28;
    px(c, gunX - 5, gunY - 3, 10, 12, '#475569');
    px(c, gunX - 3, gunY - 1, 6, 8, '#94a3b8');
    px(c, gunX - 2, gunY - 4, 4, 3, '#f59e0b');
    px(c, gunX - 1, gunY - 4, 2, 2, '#fef08a');

    // 5. Alvo e Sonda de raio
    if (s.alvoR !== null) {
      var alvoPx = (s.alvoR / 100) * pxPerM;
      var oCxA = gunX + alvoPx, oCyA = gunY;
      var corAlvo = (Math.floor(tick * 0.16) % 2 === 0) ? '#fde047' : '#f59e0b';
      if (s.sondaAtiva) {
        pxRing(c, oCxA, oCyA, Math.max(4, alvoPx - (s.toleranciaR / 100) * pxPerM), 1, 'rgba(56,189,248,0.6)', 40);
        pxRing(c, oCxA, oCyA, alvoPx + (s.toleranciaR / 100) * pxPerM, 1, 'rgba(56,189,248,0.6)', 40);
      }
      pxRing(c, oCxA, oCyA, alvoPx, 1, corAlvo, 44);
    }

    // 6. Cursor de medição de diâmetro
    var curPx = s.rCursor * pxPerM;
    var xCur = Math.round(gunX + 2 * curPx);
    if (xCur > cx - bulbR + 4 && xCur < cx + bulbR - 4) {
      for (var yC = gunY - 22; yC <= gunY + 12; yC += 4) px(c, xCur, yC, 1, 2, '#38bdf8');
      px(c, xCur - 3, gunY - 1, 7, 3, '#38bdf8');
      px(c, xCur - 1, gunY, 3, 1, '#ffffff');
    }

    // 7. Feixe de elétrons (órbita circular real ou reto quando I = 0)
    if (s.ocultarFeixe) {
      px(c, gunX - 1, gunY - 18, 2, 14, '#38bdf8');
      px(c, cx - 34, cy - 10, 68, 20, '#38bdf8');
      px(c, cx - 33, cy - 9, 66, 18, '#070d1c');
    } else if (!ativa || !isFinite(rM)) {
      px(c, gunX - 1, cy - bulbR + 3, 3, (gunY - 4) - (cy - bulbR + 3), 'rgba(14,165,233,0.45)');
      px(c, gunX, cy - bulbR + 3, 1, (gunY - 4) - (cy - bulbR + 3), '#7dd3fc');
      for (var k0 = 0; k0 < 8; k0++) {
        var ey0 = gunY - 5 - ((tick * 1.4 + k0 * 14) % Math.max(12, gunY - (cy - bulbR + 6)));
        px(c, gunX - 1, ey0, 2, 2, '#ffffff');
      }
    } else {
      var rPx = rM * pxPerM;
      var oCx = gunX + rPx, oCy = gunY;
      var dentroBulbo = (oCx + rPx <= cx + bulbR - 2) && (oCy - rPx >= cy - bulbR + 2) && (oCy + rPx <= cy + bulbR - 2);
      var stepsO = 68;
      for (var oi = 0; oi < stepsO; oi++) {
        var a0 = Math.PI + (oi / stepsO) * Math.PI * 2;
        var ox0 = oCx + Math.cos(a0) * rPx, oy0 = oCy + Math.sin(a0) * rPx;
        if (Math.hypot(ox0 - cx, oy0 - cy) < bulbR - 2) {
          px(c, ox0 - 1, oy0 - 1, 3, 3, 'rgba(14,165,233,0.42)');
          px(c, ox0, oy0, 1, 1, '#7dd3fc');
        }
      }
      for (var ke = 0; ke < 14; ke++) {
        var ae = Math.PI + fase + (ke / 14) * Math.PI * 2;
        var exO = oCx + Math.cos(ae) * rPx, eyO = oCy + Math.sin(ae) * rPx;
        if (Math.hypot(exO - cx, eyO - cy) < bulbR - 2) px(c, exO - 1, eyO - 1, 2, 2, '#ffffff');
      }
      if (dentroBulbo) {
        for (var dxD = gunX; dxD <= gunX + 2 * rPx; dxD += 4) px(c, dxD, gunY, 2, 1, 'rgba(250,204,21,0.55)');
      }
    }

    // 8. BOBINA DE HELMHOLTZ FRONTAL 3D (elevada sobre suporte, na frente do bulbo)
    desenharBobinaHelmholtz3D(c, cx, cy, bulbR + 8, 'frente', ativa, 152, tick);

    // 9. Painel lateral direito 16-bit
    var bx = 208, by = 32, bw = 104, bh = 104;
    px(c, bx - 1, by - 1, bw + 2, bh + 2, ativa ? '#a855f7' : '#38bdf8');
    px(c, bx, by, bw, bh, '#060c18');
    px(c, bx, by, bw, 12, ativa ? '#2e1065' : '#0c2744');
    var fracI = Math.min(1, s.I / 3.0);
    px(c, bx + 6, by + 84, bw - 12, 8, '#0f172a');
    px(c, bx + 7, by + 85, Math.round((bw - 14) * fracI), 6, '#a855f7');
    px(c, bx + 7, by + 85, Math.round((bw - 14) * fracI), 2, '#e9d5ff');

    // HUD NÍTIDO
    hudText(hctx, 'TUBO DE FEIXE FINO · BOBINAS DE HELMHOLTZ', HW / 2, 32, { align: 'center', size: 13.5, color: ativa ? '#e9d5ff' : '#7dd3fc' });
    if (s.ocultarFeixe) {
      hudText(hctx, '?', cx * SC, cy * SC, { align: 'center', baseline: 'middle', size: 22, color: '#fde047' });
    }
    hudText(hctx, 'TELEMETRIA', (bx + bw / 2) * SC, (by + 9) * SC, { align: 'center', size: 11.5, color: '#e2e8f0' });
    hudText(hctx, 'U = ' + fmtBR(s.U, 0) + ' V', (bx + 8) * SC, (by + 28) * SC, { size: 12.5, color: '#fde047' });
    hudText(hctx, 'I = ' + fmtBR(s.I, 2) + ' A', (bx + 8) * SC, (by + 44) * SC, { size: 12.5, color: '#d8b4fe' });
    hudText(hctx, 'B = ' + fmtBR(B * 1000, 2) + ' mT', (bx + 8) * SC, (by + 60) * SC, { size: 12.5, color: '#c084fc' });
    hudText(hctx, 'r = ' + (rCm !== null ? fmtBR(rCm, 2) + ' cm' : '∞ (reto)'), (bx + 8) * SC, (by + 76) * SC, { size: 12.5, color: '#7dd3fc' });
    if (s.alvoR !== null) {
      hudText(hctx, 'ALVO r = ' + fmtBR(s.alvoR, 1) + ' cm (2r = ' + fmtBR(2 * s.alvoR, 1) + ' cm)', 16 * SC, 166 * SC, { size: 12, color: '#fde047' });
    } else {
      hudText(hctx, 'Cursor: 2r = ' + fmtBR(s.rCursor * 200, 1) + ' cm', 16 * SC, 166 * SC, { size: 12, color: '#bae6fd' });
    }
    return true;
  }

  /* ==========================================================================
     M3 · CONSTANTE DE PLANCK (Bancada Óptica + Fotocélula + Voltímetro U₀)
     ========================================================================== */
  function renderPlanck(item, api, tick) {
    var g = prepararCanvas320(item);
    if (!g) return false;
    var c = g.c, hctx = g.hctx, W = g.W, H = g.H, HW = g.HW, SC = g.SC;

    var s = api.s;
    var f = api.FILTERS[s.filtro] || api.FILTERS[0];
    var fmtBR = api.fmtBR;
    // Propriedade real em planck/jogo.html é f.cor (#ffd60a, #34d399, #3b82f6, #a78bfa)
    var corLuz = f.cor || f.hex || '#ffd60a';

    desenharCenarioArena(c, W, H, 146, 'fotoeletrico', tick);

    // Trilho óptico sobre a bancada
    px(c, 10, 138, 204, 8, '#334155');
    px(c, 10, 138, 204, 2, '#94a3b8');

    // 1. Lâmpada de Vapor de Mercúrio (Hg) em chaminé
    var lx = 14, ly = 64;
    px(c, lx + 12, 118, 4, 20, '#94a3b8');
    px(c, lx + 4, 135, 20, 4, '#475569');
    px(c, lx + 4, ly - 8, 20, 8, '#334155');
    px(c, lx + 6, ly - 6, 16, 3, '#0f172a');
    px(c, lx, ly, 28, 54, '#1e1b4b');
    px(c, lx + 2, ly + 2, 24, 50, '#312e81');
    px(c, lx + 26, ly + 16, 5, 20, '#475569');
    px(c, lx + 24, ly + 18, 5, 16, '#e0e7ff');
    px(c, lx + 26, ly + 21, 3, 10, '#ffffff');

    // Feixe branco policromático da lâmpada Hg até o filtro
    px(c, lx + 31, ly + 21, 39, 10, 'rgba(224,231,255,0.22)');
    px(c, lx + 31, ly + 24, 39, 4, 'rgba(255,255,255,0.72)');

    // 2. Tambor de Filtros Interferenciais (muda cor ativa conforme s.filtro!)
    var fx = 84, fy = 66;
    px(c, fx + 5, 114, 4, 24, '#94a3b8');
    px(c, fx - 3, 135, 20, 4, '#475569');
    // Moldura do tambor + anel na cor do filtro selecionado
    px(c, fx - 1, fy - 1, 16, 50, '#0f172a');
    px(c, fx, fy, 14, 48, '#334155');
    px(c, fx + 2, fy + 6, 10, 36, corLuz);
    px(c, fx + 3, fy + 8, 3, 32, 'rgba(255,255,255,0.55)');
    // Indicador luminoso no topo do tambor na cor do filtro
    px(c, fx + 3, fy - 4, 8, 3, corLuz);

    // Feixe monocromático pós-filtro (muda 100% para corLuz!)
    var beamH = Math.max(4, Math.round(4 + s.intensidade * 10));
    var beamY = Math.round(ly + 26 - beamH / 2);
    var xFot = 148;
    c.save();
    c.globalAlpha = 0.28 + 0.22 * s.intensidade;
    px(c, fx + 14, beamY, xFot - (fx + 14), beamH, corLuz);
    c.globalAlpha = 0.92;
    px(c, fx + 14, ly + 25, xFot - (fx + 14), 2, corLuz);
    c.restore();

    // Pacotes de fótons (hν) viajando da esquerda → direita na cor exata do filtro
    var nFotons = Math.max(2, Math.round(2 + s.intensidade * 6));
    var spanF = xFot - (fx + 16);
    for (var pf = 0; pf < nFotons; pf++) {
      var pxF = fx + 16 + Math.round(((tick * 1.45 + pf * (spanF / nFotons)) % spanF));
      var pyF = ly + 25 + Math.round(Math.sin(tick * 0.25 + pf * 2) * (beamH * 0.32));
      px(c, pxF, pyF, 4, 2, corLuz);
      px(c, pxF + 2, pyF, 2, 2, '#ffffff');
    }

    // 3. Fotocélula / Fototubo (Câmara ampla 1:1 com o simulador clássico: Cátodo ESQ → Ânodo DIR)
    var fotY = 62, fotW = 58, fotH = 56;
    px(c, xFot + 27, 118, 4, 20, '#94a3b8');
    px(c, xFot + 19, 135, 20, 4, '#475569');
    // Carcaça escura com janela óptica à esquerda
    px(c, xFot, fotY, fotW, fotH, '#3b5273');
    px(c, xFot + 2, fotY + 2, fotW - 4, fotH - 4, '#070e1c');
    // Janela frontal iluminada na cor do filtro
    px(c, xFot, fotY + 12, 4, 32, corLuz);
    px(c, xFot + 2, fotY + 18, 2, 20, '#ffffff88');
    // Placa Cátodo (−) à esquerda (recebe fótons e ejeta fotoelétrons para a direita)
    var xCat = xFot + 12;
    px(c, xCat, fotY + 10, 3, 36, '#94a3b8');
    px(c, xCat + 2, fotY + 12, 1, 32, '#e2e8f0');
    // Brilho de impacto fotoelétrico no cátodo na cor do filtro
    px(c, xCat + 3, ly + 20, 2, 12, corLuz);
    // Coletor Ânodo (+) à direita
    var xAn = xFot + fotW - 11;
    px(c, xAn, fotY + 12, 3, 32, '#f59e0b');
    px(c, xAn + 1, fotY + 14, 1, 28, '#fef08a');

    // Fotoelétrons animados: viajam nitidamente da ESQUERDA (Cátodo) → DIREITA (Ânodo)
    // com velocidade proporcional a √U₀ e quantidade proporcional à intensidade
    if (f.U0 > 0) {
      var nEl = Math.max(2, Math.round(2 + 7 * s.intensidade));
      var velRel = Math.sqrt(f.U0);
      var distEl = (xAn - 3) - (xCat + 5);
      for (var pe = 0; pe < nEl; pe++) {
        var prog = ((tick * 0.022 * velRel + pe / nEl) % 1);
        var exP = Math.round(xCat + 5 + prog * distEl);
        var eyP = fotY + 15 + ((pe % 5) * 6);
        // Rastro ciano atrás do elétron deixa o sentido (→) inconfundível!
        if (exP - 3 > xCat + 3) px(c, exP - 3, eyP, 3, 2, 'rgba(56,189,248,0.45)');
        px(c, exP, eyP, 2, 2, '#38bdf8');
        px(c, exP + 1, eyP, 1, 2, '#ffffff');
      }
    }

    // Fios até o voltímetro
    pxLine(c, xFot + fotW, fotY + 42, 222, fotY + 42, 2, '#ef4444');
    pxLine(c, xFot + fotW, fotY + 48, 222, fotY + 48, 2, '#64748b');

    // 4. Voltímetro Analógico + Digital U₀
    var vx = 220, vy = 34, vw = 90, vh = 104;
    px(c, vx - 1, vy - 1, vw + 2, vh + 2, '#a78bfa');
    px(c, vx, vy, vw, vh, '#1e293b');
    px(c, vx + 3, vy + 3, vw - 6, vh - 6, '#0f172a');
    px(c, vx + 8, vy + 10, vw - 16, 48, '#e2e8f0');
    px(c, vx + 10, vy + 12, vw - 20, 44, '#f8fafc');
    var mCx = vx + vw / 2, mCy = vy + 52;
    for (var ai = 0; ai <= 16; ai++) {
      var ang = Math.PI + (ai / 16) * Math.PI;
      px(c, mCx + Math.cos(ang) * 26, mCy + Math.sin(ang) * 26, 2, 2, ai % 4 === 0 ? '#0f172a' : '#94a3b8');
    }
    var uRatio = s.ocultarLeitura ? 0.5 : Math.max(0, Math.min(1, s.UAtual / 2.5));
    var pAng = Math.PI + uRatio * Math.PI;
    pxLine(c, mCx, mCy, mCx + Math.cos(pAng) * 24, mCy + Math.sin(pAng) * 24, 2, '#dc2626');
    px(c, mCx - 2, mCy - 2, 5, 5, '#0f172a');
    px(c, vx + 8, vy + 66, vw - 16, 24, '#052e16');
    px(c, vx + 9, vy + 67, vw - 18, 22, '#021a0d');

    // HUD NÍTIDO
    hudText(hctx, 'BANCADA ÓPTICA · EFEITO FOTOELÉTRICO (PLANCK)', HW / 2, 32, { align: 'center', size: 13.5, color: '#e9d5ff' });
    hudText(hctx, 'Lâmpada Hg', (lx + 14) * SC, 160 * SC, { align: 'center', size: 11.5, color: '#cbd5e1' });
    hudText(hctx, f.nome + ' ' + f.lambda + 'nm', (fx + 7) * SC, 160 * SC, { align: 'center', size: 11.5, color: corLuz });
    hudText(hctx, 'Fotocélula (e⁻ →)', (xFot + fotW / 2) * SC, 160 * SC, { align: 'center', size: 11.5, color: '#7dd3fc' });
    hudText(hctx, 'C', (xCat + 1) * SC, (fotY + 7) * SC, { align: 'center', size: 10, color: '#cbd5e1' });
    hudText(hctx, 'A', (xAn + 1) * SC, (fotY + 7) * SC, { align: 'center', size: 10, color: '#fde047' });
    hudText(hctx, 'U₀ (V)', mCx * SC, (vy + 46) * SC, { align: 'center', size: 11, color: '#334155', stroke: 'rgba(255,255,255,0.9)' });
    hudText(hctx, s.ocultarLeitura ? '??? V' : (fmtBR(s.UAtual, 3) + ' V'), mCx * SC, (vy + 82) * SC, {
      align: 'center', size: 16, color: '#4ade80'
    });
    hudText(hctx, 'Int.: ' + Math.round(s.intensidade * 100) + '% · ν = ' + fmtBR(f.nuTHz, 1) + ' THz', (vx + vw / 2) * SC, 160 * SC, {
      align: 'center', size: 11, color: '#fde047'
    });
    return true;
  }

  /* ==========================================================================
     M6 · LEI DE STEFAN-BOLTZMANN (Forno Corpo Negro + Vidro IR + Termopilha)
     ========================================================================== */
  function renderStefanBoltzmann(item, api, tick) {
    var g = prepararCanvas320(item);
    if (!g) return false;
    var c = g.c, hctx = g.hctx, W = g.W, H = g.H, HW = g.HW, SC = g.SC;

    var st = api.st;
    var fmtBR = api.fmtBR;
    var U = api.U_model(st.T, st.T0, st.glass);
    var dT4 = Math.pow(st.T, 4) - Math.pow(st.T0, 4);
    var inten = Math.max(0, Math.min(1, dT4 / (Math.pow(750, 4) - Math.pow(st.T0, 4))));
    var corCav = st.T > 380 ? api.bbColor(st.T, 1) : '#475569';

    desenharCenarioArena(c, W, H, 146, 'termica', tick);

    // Trilho óptico Leybold
    px(c, 10, 138, 224, 8, '#334155');
    px(c, 10, 138, 224, 2, '#94a3b8');

    // 1. Forno Elétrico de Corpo Negro
    var fx = 18, fy = 66;
    px(c, fx + 12, 114, 5, 24, '#64748b');
    px(c, fx + 34, 114, 5, 24, '#64748b');
    px(c, fx + 9, 135, 34, 4, '#475569');
    px(c, fx, fy, 52, 48, '#334155');
    px(c, fx + 3, fy + 3, 46, 42, '#475569');
    px(c, fx + 12, fy, 2, 48, '#1e293b');
    px(c, fx + 38, fy, 2, 48, '#1e293b');
    px(c, fx + 48, fy + 8, 10, 32, '#7c2d12');
    px(c, fx + 49, fy + 11, 8, 26, corCav);
    if (inten > 0.25) {
      var coreP = Math.floor(tick * 0.22) % 2 === 0;
      px(c, fx + 51, fy + 16, 4, 16, coreP ? '#fef08a' : '#facc15');
    }

    // 2. Janela de Vidro Filtro IR
    var gx = 114, gy = 62;
    if (st.glass) {
      px(c, gx + 4, 116, 4, 22, '#94a3b8');
      px(c, gx - 2, 135, 16, 4, '#475569');
      px(c, gx, gy, 12, 54, '#1e293b');
      px(c, gx + 2, gy + 3, 8, 48, '#0284c7');
      px(c, gx + 4, gy + 5, 4, 44, '#7dd3fc');
      pxLine(c, gx + 3, gy + 12, gx + 8, gy + 24, 1, '#ffffff');
    } else {
      px(c, gx - 2, 135, 16, 4, '#334155');
    }

    // Ondas IR (Forno → Termopilha)
    var xEndWave = st.glass ? (gx - 3) : 164;
    if (dT4 > 1e8) {
      var nW = Math.max(2, Math.round(2 + inten * 5));
      for (var wi = 0; wi < nW; wi++) {
        var span = Math.max(16, xEndWave - (fx + 62));
        var wx = fx + 62 + Math.round(((tick * (0.9 + inten * 1.4) + wi * (span / nW)) % span));
        var wy = fy + 15 + ((wi * 9) % 20);
        px(c, wx, wy, 5, 2, '#fb923c');
        px(c, wx + 4, wy, 2, 2, '#fef08a');
      }
      if (st.glass) px(c, gx - 2, fy + 14, 2, 20, '#fef08a');
    } else if (dT4 < -1e8) {
      for (var wj = 0; wj < 3; wj++) {
        var wx2 = 160 - Math.round(((tick * 0.9 + wj * 28) % 86));
        px(c, wx2, fy + 18 + wj * 7, 5, 2, '#38bdf8');
      }
    }

    // 3. Termopilha de Moll (haste e abraçadeira 100% conectadas ao corpo cilíndrico!)
    var tx = 170, ty = 74;
    // Abraçadeira sob o corpo cilíndrico (y = 99..104) + haste contínua até o trilho (y = 100..138)
    px(c, tx + 21, ty + 25, 8, 5, '#475569');
    px(c, tx + 23, ty + 26, 4, 38, '#94a3b8');
    px(c, tx + 24, ty + 26, 1, 38, '#e2e8f0');
    px(c, tx + 15, 134, 20, 5, '#475569');
    px(c, tx + 17, 134, 16, 2, '#94a3b8');
    // Cone refletor metálico
    px(c, tx, ty, 4, 32, '#e2e8f0');
    px(c, tx + 4, ty + 2, 4, 28, '#cbd5e1');
    px(c, tx + 8, ty + 5, 4, 22, '#94a3b8');
    px(c, tx + 12, ty + 7, 4, 18, '#64748b');
    px(c, tx + 2, ty + 4, 4, 24, '#0f172a');
    px(c, tx + 6, ty + 7, 4, 18, '#1e293b');
    // Corpo cilíndrico + bornes
    px(c, tx + 16, ty + 6, 20, 20, '#1e293b');
    px(c, tx + 18, ty + 8, 16, 16, '#334155');
    px(c, tx + 36, ty + 9, 5, 4, '#ef4444');
    px(c, tx + 36, ty + 19, 5, 4, '#0f172a');

    // 4. Painel Digital Direito
    var dx = 224, dy = 30, dw = 88, dh = 108;
    px(c, dx - 1, dy - 1, dw + 2, dh + 2, '#fb923c');
    px(c, dx, dy, dw, dh, '#0b101a');
    px(c, dx + 5, dy + 14, dw - 10, 28, '#1f0d08');
    px(c, dx + 6, dy + 15, dw - 12, 26, '#120705');
    px(c, dx + 5, dy + 56, dw - 10, 32, '#052e16');
    px(c, dx + 6, dy + 57, dw - 12, 30, '#021a0d');
    px(c, dx + 6, dy + 94, dw - 12, 7, '#1e293b');
    px(c, dx + 7, dy + 95, Math.round((dw - 14) * inten), 5, '#fb923c');
    px(c, dx + 7, dy + 95, Math.round((dw - 14) * inten), 2, '#fef08a');

    // HUD NÍTIDO
    hudText(hctx, 'BANCADA LEYBOLD · LEI DE STEFAN-BOLTZMANN (T⁴)', HW / 2, 30, { align: 'center', size: 13.5, color: '#fed7aa' });
    hudText(hctx, 'Forno', (fx + 26) * SC, 160 * SC, { align: 'center', size: 11.5, color: '#fdba74' });
    hudText(hctx, st.glass ? 'Vidro IR (ON)' : 'Livre (Sem vidro)', (gx + 6) * SC, 160 * SC, { align: 'center', size: 11, color: st.glass ? '#7dd3fc' : '#94a3b8' });
    hudText(hctx, 'Termopilha', (tx + 18) * SC, 160 * SC, { align: 'center', size: 11.5, color: '#e2e8f0' });

    hudText(hctx, 'CAVIDADE (T)', (dx + dw / 2) * SC, (dy + 10) * SC, { align: 'center', size: 10.5, color: '#fdba74' });
    hudText(hctx, fmtBR(st.T, 0) + ' K', (dx + dw / 2) * SC, (dy + 27) * SC, { align: 'center', size: 14, color: '#fde047' });
    hudText(hctx, fmtBR(st.T - 273.15, 0) + ' °C', (dx + dw / 2) * SC, (dy + 38) * SC, { align: 'center', size: 10.5, color: '#fb923c' });

    hudText(hctx, 'SINAL (U)', (dx + dw / 2) * SC, (dy + 52) * SC, { align: 'center', size: 10.5, color: '#86efac' });
    var noAlvo = st.alvoU !== null && Math.abs(U - st.alvoU) <= st.toleranciaU && !(st.exigeSemVidro && st.glass);
    hudText(hctx, st.ocultarSinal ? '?.??? mV' : (fmtBR(U, 3) + ' mV'), (dx + dw / 2) * SC, (dy + 76) * SC, {
      align: 'center', size: 14.5, color: noAlvo ? '#4ade80' : '#bbf7d0'
    });
    if (st.alvoU !== null) {
      hudText(hctx, 'ALVO: ' + fmtBR(st.alvoU, 2) + ' mV', (dx + dw / 2) * SC, 160 * SC, { align: 'center', size: 11.5, color: noAlvo ? '#4ade80' : '#fde047' });
    } else {
      hudText(hctx, 'T₀ = ' + fmtBR(st.T0, 0) + ' K', (dx + dw / 2) * SC, 160 * SC, { align: 'center', size: 11.5, color: '#94a3b8' });
    }
    return true;
  }

  /* =========================================================================
     6. M5 — INTERFERÔMETRO DE MICHELSON (He-Ne 632,8 nm)
     ========================================================================= */
  function renderMichelson(item, api, tick) {
    var g = prepararCanvas320(item);
    if (!g) return false;
    var c = g.c, hctx = g.hctx, W = g.W, H = g.H, HW = g.HW, SC = g.SC;

    var s = api.s;
    var fmtBR = api.fmtBR;
    var N = api.calcularN(s.dd);
    var noAlvo = s.alvoN !== null && Math.abs(N - s.alvoN) <= s.tolN;

    desenharCenarioArena(c, W, H, 150, 'optica', tick);

    // Bancada óptica 16-bit (esquerda)
    var splitX = 104, splitY = 90;
    var m1Y = 36;
    var m2X = 160 + Math.round((s.dd / 12) * 16);
    var laserX = 14, detY = 142;

    // Feixes He-Ne 16-bit (camada aura + núcleo + pulsos)
    function feixePx(x1, y1, x2, y2) {
      pxLine(c, x1, y1, x2, y2, 3, 'rgba(244,63,94,0.38)');
      pxLine(c, x1, y1, x2, y2, 1, '#fb7185');
    }
    feixePx(laserX + 34, splitY, splitX, splitY);
    feixePx(splitX, splitY, splitX, m1Y + 6);
    feixePx(splitX, splitY, m2X - 3, splitY);
    feixePx(splitX, splitY, splitX, detY - 4);
    var pulse = (tick * 2) % 44;
    px(c, laserX + 36 + (pulse % Math.max(10, splitX - (laserX + 36))), splitY - 1, 3, 2, '#ffe4e6');

    // Canhão Laser He-Ne
    px(c, laserX + 10, splitY + 10, 6, 48, '#475569');
    px(c, laserX + 4, 146, 18, 4, '#64748b');
    px(c, laserX, splitY - 10, 34, 20, '#1e293b');
    px(c, laserX + 2, splitY - 8, 30, 16, '#334155');
    px(c, laserX + 32, splitY - 4, 4, 8, '#f43f5e');
    px(c, laserX + 34, splitY - 2, 2, 4, '#fecdd3');

    // Divisor de feixe a 45°
    pxLine(c, splitX - 13, splitY + 13, splitX + 13, splitY - 13, 3, '#38bdf8');
    pxLine(c, splitX - 12, splitY + 12, splitX + 12, splitY - 12, 1, '#e0f2fe');

    // Espelho Fixo M1 (topo)
    px(c, splitX - 16, m1Y - 4, 32, 5, '#475569');
    px(c, splitX - 15, m1Y + 1, 30, 4, '#cbd5e1');
    px(c, splitX - 14, m1Y + 4, 28, 1, '#ffffff');

    // Espelho Móvel M2 + parafuso micrométrico (direita)
    px(c, m2X - 3, splitY - 15, 4, 30, '#cbd5e1');
    px(c, m2X + 1, splitY - 16, 4, 32, '#475569');
    px(c, m2X + 5, splitY - 3, 12, 6, '#94a3b8');
    px(c, m2X + 17, splitY - 7, 9, 14, '#e5a93c');
    px(c, m2X + 18, splitY - 6, 3, 12, '#fef08a');
    px(c, m2X + 2, splitY + 16, 4, 148 - (splitY + 16), '#64748b');
    px(c, m2X - 4, 146, 16, 4, '#475569');

    // Anteparo inferior
    px(c, splitX - 18, detY - 2, 36, 6, '#334155');
    px(c, splitX - 10, detY - 3, 20, 2, '#f43f5e');

    // Visor ampliado de franjas concêntricas 16-bit (direita)
    var scX = 252, scY = 86, scR = 44;
    px(c, scX - scR - 5, scY - scR - 5, scR * 2 + 10, scR * 2 + 10, '#1e293b');
    px(c, scX - scR - 3, scY - scR - 3, scR * 2 + 6, scR * 2 + 6, '#090206');
    for (var rr = scR; rr >= 2; rr -= 3) {
      var norm = rr / scR;
      var inten = Math.pow(Math.cos(Math.PI * (norm * norm * 5.2 - N)), 2);
      if (inten > 0.25) {
        var colR = inten > 0.72 ? '#fb7185' : '#be123c';
        pxRing(c, scX, scY, rr, 2, colR, 56);
      }
    }
    var centerInten = Math.pow(Math.cos(Math.PI * N), 2);
    if (centerInten > 0.35) px(c, scX - 2, scY - 2, 4, 4, '#fda4af');
    // Mira
    for (var mx = scX - scR; mx <= scX + scR; mx += 4) px(c, mx, scY, 2, 1, 'rgba(255,255,255,0.45)');
    for (var my = scY - scR; my <= scY + scR; my += 4) px(c, scX, my, 1, 2, 'rgba(255,255,255,0.45)');
    pxRing(c, scX, scY, scR, 2, s.sondaAtiva ? '#facc15' : (noAlvo && !s.ocultarN ? '#4ade80' : '#f43f5e'), 64);

    // HUD NÍTIDO
    hudText(hctx, 'INTERFERÔMETRO DE MICHELSON · LASER He-Ne (632,8 nm)', HW / 2, 28, { align: 'center', size: 13, color: '#fda4af' });
    hudText(hctx, 'He-Ne', (laserX + 17) * SC, 162 * SC, { align: 'center', size: 11, color: '#fda4af' });
    hudText(hctx, 'M₁', splitX * SC, (m1Y - 9) * SC, { align: 'center', size: 11, color: '#e2e8f0' });
    hudText(hctx, 'M₂ (Δd=' + fmtBR(s.dd, 2) + 'μm)', (m2X + 6) * SC, (splitY - 22) * SC, { align: 'center', size: 10.5, color: '#fde68a' });
    hudText(hctx, 'PADRÃO DE FRANJAS', scX * SC, (scY - scR - 11) * SC, { align: 'center', size: 11, color: '#fda4af' });
    hudText(hctx, s.ocultarN ? 'N = ??,? (CALCULE)' : ('N = ' + fmtBR(N, 1) + ' franjas'), scX * SC, (scY + scR + 14) * SC, {
      align: 'center', size: 12.5, color: (noAlvo && !s.ocultarN) ? '#4ade80' : '#f8fafc'
    });
    if (s.sondaAtiva && s.alvoN !== null) {
      var ddAlvo = (s.alvoN * s.lambdaUm) / 2;
      hudText(hctx, 'Sonda: Δd ≈ ' + fmtBR(ddAlvo, 2) + ' μm', scX * SC, 168 * SC, { align: 'center', size: 11, color: '#facc15' });
    }
    return true;
  }

  /* =========================================================================
     7. M7 — GOTA DE ÓLEO DE MILLIKAN (Stokes + Capacitor)
     ========================================================================= */
  function renderMillikan(item, api, tick) {
    var g = prepararCanvas320(item);
    if (!g) return false;
    var c = g.c, hctx = g.hctx, W = g.W, H = g.H, HW = g.HW, SC = g.SC;

    var s = api.s;
    var fmtBR = api.fmtBR;
    var f = api.fisica(s.U, s.pol);
    var noAlvo = Math.abs(f.vMm - s.alvoVmm) <= s.tolVmm;

    desenharCenarioArena(c, W, H, 150, 'atomica', tick);

    // Câmara do capacitor (esquerda) apoiada sobre suportes
    var camX = 22, camW = 152, pTop = 44, pBot = 128;
    px(c, camX + 18, pBot + 6, 8, 150 - (pBot + 6), '#475569');
    px(c, camX + camW - 26, pBot + 6, 8, 150 - (pBot + 6), '#475569');
    px(c, camX + 8, 146, camW - 16, 4, '#64748b');

    px(c, camX, pTop, camW, pBot - pTop, '#08101e');
    px(c, camX, pTop, 2, pBot - pTop, '#334155');
    px(c, camX + camW - 2, pTop, 2, pBot - pTop, '#334155');

    // Placas paralelas com polaridade
    var corSup = s.U > 1 ? (s.pol > 0 ? '#ef4444' : '#38bdf8') : '#64748b';
    var corInf = s.U > 1 ? (s.pol > 0 ? '#38bdf8' : '#ef4444') : '#64748b';
    px(c, camX - 4, pTop - 6, camW + 8, 6, corSup);
    px(c, camX - 4, pBot, camW + 8, 6, corInf);

    // Linhas de campo elétrico animadas
    if (s.U > 5) {
      for (var ix = 1; ix <= 4; ix++) {
        var ex = camX + Math.round((camW * ix) / 5);
        for (var ey = pTop + 6; ey < pBot - 6; ey += 6) px(c, ex, ey, 1, 3, 'rgba(56,189,248,0.38)');
        var ay = s.pol > 0 ? (pBot - 10) : (pTop + 8);
        px(c, ex - 2, ay, 5, 2, '#38bdf8');
      }
    }

    // Gota de óleo + vetores de força
    var gx = camX + Math.round(camW / 2);
    var gy = Math.round(pTop + 12 + s.dropY * (pBot - pTop - 24));
    px(c, gx - 4, gy - 4, 8, 8, noAlvo ? 'rgba(74,222,128,0.35)' : 'rgba(250,204,21,0.35)');
    px(c, gx - 3, gy - 3, 6, 6, noAlvo ? '#4ade80' : '#facc15');
    px(c, gx - 1, gy - 2, 2, 2, '#ffffff');
    // Vetor Peso (baixo)
    px(c, gx, gy + 5, 1, 16, '#fb923c');
    px(c, gx - 2, gy + 19, 5, 2, '#fb923c');
    // Vetor Força Elétrica
    if (s.U > 5) {
      var lenE = Math.min(28, Math.round(Math.abs(f.Fe / f.Pef) * 16));
      if (s.pol > 0) {
        px(c, gx, gy - 5 - lenE, 1, lenE, '#38bdf8');
        px(c, gx - 2, gy - 6 - lenE, 5, 2, '#38bdf8');
      } else {
        px(c, gx + 4, gy + 5, 1, lenE, '#38bdf8');
        px(c, gx + 2, gy + 4 + lenE, 5, 2, '#38bdf8');
      }
    }

    // Ocular do Microscópio (direita)
    var ox = 250, oy = 86, oR = 42;
    px(c, ox - oR - 4, oy - oR - 4, oR * 2 + 8, oR * 2 + 8, '#1e293b');
    px(c, ox - oR - 2, oy - oR - 2, oR * 2 + 4, oR * 2 + 4, '#050a12');
    for (var ri = -3; ri <= 3; ri++) {
      var ry = oy + ri * 10;
      var half = ri === 0 ? oR : 14;
      px(c, ox - half, ry, half * 2, 1, 'rgba(250,204,21,0.35)');
    }
    px(c, ox, oy - oR, 1, oR * 2, 'rgba(250,204,21,0.35)');
    var ogy = Math.round(oy + (s.dropY - 0.5) * (oR * 1.4));
    px(c, ox - 3, ogy - 3, 6, 6, noAlvo ? '#4ade80' : '#fde047');
    px(c, ox - 1, ogy - 1, 2, 2, '#ffffff');
    pxRing(c, ox, oy, oR, 2, s.sondaAtiva ? '#facc15' : (noAlvo ? '#4ade80' : '#eab308'), 60);

    // HUD NÍTIDO
    hudText(hctx, 'CÂMARA DE MILLIKAN · EQUILÍBRIO ELETROSTÁTICO (q = −' + s.nEl + 'e)', HW / 2, 28, { align: 'center', size: 13, color: '#fde68a' });
    hudText(hctx, s.pol > 0 ? 'PLACA SUP (+)' : 'PLACA SUP (−)', (camX + camW / 2) * SC, (pTop - 10) * SC, { align: 'center', size: 10.5, color: corSup });
    hudText(hctx, 'U = ' + fmtBR(s.U, 0) + ' V · E = ' + fmtBR(f.E, 1) + ' kV/m', (camX + camW / 2) * SC, 162 * SC, { align: 'center', size: 11.5, color: '#e2e8f0' });
    hudText(hctx, 'OCULAR · RETÍCULO', ox * SC, (oy - oR - 9) * SC, { align: 'center', size: 10.5, color: '#fde68a' });
    hudText(hctx, 'v = ' + (f.vMm > 0.0005 ? '+' : '') + fmtBR(f.vMm, 3) + ' mm/s', ox * SC, (oy + oR + 14) * SC, {
      align: 'center', size: 12, color: noAlvo ? '#4ade80' : '#f8fafc'
    });
    if (s.sondaAtiva) {
      var uAlvo = f.Ueq * (1 + s.alvoVmm / f.v1Mm);
      hudText(hctx, 'Sonda: Sup (+) · U ≈ ' + fmtBR(uAlvo, 0) + ' V', ox * SC, 168 * SC, { align: 'center', size: 10.5, color: '#facc15' });
    }
    return true;
  }

  /* =========================================================================
     8. M8 — CUBO DE LESLIE & TERMOPILHA DE MOLL
     ========================================================================= */
  function renderCuboLeslie(item, api, tick) {
    var g = prepararCanvas320(item);
    if (!g) return false;
    var c = g.c, hctx = g.hctx, W = g.W, H = g.H, HW = g.HW, SC = g.SC;

    var s = api.s;
    var fmtBR = api.fmtBR;
    var fc = api.FACES[s.face] || api.FACES[0];
    var U = api.sinalU(s.face, s.tempC);
    var inten = Math.min(1, U / 1.9);

    desenharCenarioArena(c, W, H, 146, 'termica', tick);

    // Trilho óptico
    px(c, 12, 138, 206, 8, '#334155');
    px(c, 12, 138, 206, 2, '#94a3b8');

    // 1. Cubo de Leslie sobre base giratória
    var cx = 24, cy = 66, cw = 52, ch = 52;
    px(c, cx - 4, 128, cw + 8, 10, '#475569');
    px(c, cx + 14, 118, 24, 10, '#64748b');
    // Termômetro saindo da tampa
    px(c, cx + 24, 38, 4, 28, '#e2e8f0');
    var mercH = Math.round(4 + ((s.tempC - 25) / 70) * 20);
    px(c, cx + 25, 64 - mercH, 2, mercH, '#ef4444');
    // Corpo do cubo + face ativa voltada para a direita
    px(c, cx, cy - 4, cw, 4, '#94a3b8');
    px(c, cx, cy, cw - 12, ch, '#334155');
    px(c, cx + 2, cy + 2, cw - 16, ch - 4, '#475569');
    px(c, cx + cw - 12, cy, 12, ch, fc.cor);
    px(c, cx + cw - 12, cy, 1, ch, fc.borda);
    if (s.face === 3) {
      pxLine(c, cx + cw - 10, cy + 8, cx + cw - 2, cy + 20, 1, '#ffffff');
      pxLine(c, cx + cw - 10, cy + 26, cx + cw - 2, cy + 38, 1, '#ffffff');
    }

    // 2. Ondas infravermelhas
    if (inten > 0.03) {
      var nW = Math.max(1, Math.round(1 + inten * 5));
      for (var wi = 0; wi < nW; wi++) {
        var wx = 82 + Math.round(((tick * (0.9 + inten * 1.4) + wi * (72 / nW)) % 72));
        var wy = cy + 10 + ((wi * 9) % 34);
        px(c, wx, wy, 5, 2, '#fb923c');
        px(c, wx + 4, wy, 2, 2, '#fef08a');
      }
    }

    // 3. Termopilha de Moll conectada ao trilho
    var tx = 162, ty = 74;
    px(c, tx + 21, ty + 25, 8, 5, '#475569');
    px(c, tx + 23, ty + 26, 4, 38, '#94a3b8');
    px(c, tx + 15, 134, 20, 5, '#475569');
    px(c, tx, ty, 4, 32, '#e2e8f0');
    px(c, tx + 4, ty + 2, 4, 28, '#cbd5e1');
    px(c, tx + 8, ty + 5, 4, 22, '#94a3b8');
    px(c, tx + 12, ty + 7, 4, 18, '#64748b');
    px(c, tx + 2, ty + 4, 4, 24, '#0f172a');
    px(c, tx + 16, ty + 6, 20, 20, '#1e293b');
    px(c, tx + 18, ty + 8, 16, 16, '#334155');

    // 4. Painel Digital Direito
    var dx = 224, dy = 30, dw = 88, dh = 108;
    px(c, dx - 1, dy - 1, dw + 2, dh + 2, '#fb923c');
    px(c, dx, dy, dw, dh, '#0b101a');
    px(c, dx + 5, dy + 16, dw - 10, 26, '#1f0d08');
    px(c, dx + 5, dy + 56, dw - 10, 30, '#052e16');
    px(c, dx + 6, dy + 94, dw - 12, 7, '#1e293b');
    px(c, dx + 7, dy + 95, Math.round((dw - 14) * inten), 5, '#fb923c');

    // HUD NÍTIDO
    hudText(hctx, 'CUBO DE LESLIE · EMISSIVIDADE E RADIAÇÃO TÉRMICA', HW / 2, 28, { align: 'center', size: 13, color: '#fed7aa' });
    hudText(hctx, fc.nome + ' (ε=' + fmtBR(fc.eps, 2) + ')', (cx + cw / 2) * SC, 160 * SC, { align: 'center', size: 11, color: '#fde68a' });
    hudText(hctx, 'Termopilha', (tx + 18) * SC, 160 * SC, { align: 'center', size: 11, color: '#e2e8f0' });
    hudText(hctx, 'ÁGUA (T)', (dx + dw / 2) * SC, (dy + 11) * SC, { align: 'center', size: 10.5, color: '#fdba74' });
    hudText(hctx, fmtBR(s.tempC, 0) + ' °C', (dx + dw / 2) * SC, (dy + 31) * SC, { align: 'center', size: 14, color: '#fde047' });
    hudText(hctx, 'SINAL (U)', (dx + dw / 2) * SC, (dy + 51) * SC, { align: 'center', size: 10.5, color: '#86efac' });
    hudText(hctx, fmtBR(U, 2) + ' mV', (dx + dw / 2) * SC, (dy + 74) * SC, { align: 'center', size: 14.5, color: '#4ade80' });
    if (s.sondaAtiva) {
      hudText(hctx, s.alvoU ? 'Sonda: Branca ~88 °C' : ('Sonda: ' + api.FACES[s.alvoFace || 0].nome), (dx + dw / 2) * SC, 160 * SC, { align: 'center', size: 10.5, color: '#facc15' });
    }
    return true;
  }

  /* =========================================================================
     9. M9 — TUBO GEIGER-MÜLLER (Blindagem α/β/γ & Diafragma D²)
     ========================================================================= */
  function renderGeigerMuller(item, api, tick) {
    var g = prepararCanvas320(item);
    if (!g) return false;
    var c = g.c, hctx = g.hctx, W = g.W, H = g.H, HW = g.HW, SC = g.SC;

    var s = api.s;
    var fmtBR = api.fmtBR;
    var tx = api.taxas(s.placa, s.diam);
    var noAlvo = (s.alvoPlaca !== null && s.placa === s.alvoPlaca) || (s.alvoRLiq !== null && Math.abs(tx.rLiq - s.alvoRLiq) <= s.tolRLiq);

    desenharCenarioArena(c, W, H, 148, 'nuclear', tick);

    // Trilho
    px(c, 10, 138, 212, 8, '#334155');
    px(c, 10, 138, 212, 2, '#64748b');

    var midY = 88, srcX = 24, shieldX = 94, diaX = 132, tubeX = 156;

    // 1. Fonte radioativa sobre suporte
    px(c, srcX + 4, 108, 6, 30, '#475569');
    px(c, srcX - 4, 68, 22, 40, '#334155');
    px(c, srcX - 1, 74, 16, 20, '#facc15');
    px(c, srcX + 5, 81, 4, 6, '#0f172a');

    // 2. Partículas α (vermelha), β (ciano), γ (verde)
    var tipos = [
      { cor: '#ef4444', yOff: -12, passa: tx.pl.tA > 0, vel: 0.9, sz: 3, n: 4 },
      { cor: '#38bdf8', yOff: 0, passa: tx.pl.tB > 0, vel: 1.4, sz: 2, n: 4 },
      { cor: '#4ade80', yOff: 12, passa: true, vel: 1.9, sz: 2, n: Math.max(1, Math.round(4 * tx.pl.tG)) }
    ];
    tipos.forEach(function (tp, ti) {
      var maxX = tp.passa ? (tubeX - 2) : (shieldX - 3);
      var span = Math.max(16, maxX - (srcX + 20));
      for (var pi = 0; pi < tp.n; pi++) {
        var pxPos = srcX + 20 + Math.round((tick * tp.vel + pi * (span / tp.n) + ti * 13) % span);
        px(c, pxPos, midY + tp.yOff, tp.sz, tp.sz, tp.cor);
      }
    });

    // 3. Placa de blindagem
    if (tx.pl.esp > 0) {
      var wPl = Math.max(3, Math.round(tx.pl.esp * 0.65));
      px(c, shieldX - Math.floor(wPl / 2), 54, wPl, 68, tx.pl.cor);
      px(c, shieldX - 6, 122, 12, 16, '#475569');
    } else {
      for (var sy = 56; sy < 120; sy += 6) px(c, shieldX, sy, 1, 3, 'rgba(148,163,184,0.45)');
    }

    // 4. Diafragma colimador de chumbo (abertura proporcional a D)
    var gapH = Math.round((s.diam / 20) * 34);
    px(c, diaX - 4, 52, 8, Math.max(6, (midY - gapH / 2) - 52), '#475569');
    px(c, diaX - 4, Math.round(midY + gapH / 2), 8, Math.max(6, 138 - Math.round(midY + gapH / 2)), '#475569');

    // 5. Tubo Geiger-Müller + avalanche verde
    var flash = (Math.sin(tick * (0.14 + tx.rLiq / 1000)) > 0.65) && tx.rTot > 20;
    px(c, tubeX + 20, 108, 6, 30, '#64748b');
    px(c, tubeX, 68, 52, 40, flash ? '#4ade80' : '#475569');
    px(c, tubeX + 2, 70, 48, 36, '#1e293b');
    px(c, tubeX, 72, 4, 32, '#f59e0b');
    if (flash) px(c, tubeX + 5, 73, 42, 30, 'rgba(74,222,128,0.35)');
    px(c, tubeX + 6, 87, 40, 2, '#94a3b8');

    // 6. Contador Digital (direita)
    var dx = 228, dy = 30, dw = 84, dh = 108;
    px(c, dx - 1, dy - 1, dw + 2, dh + 2, noAlvo ? '#4ade80' : '#22c55e');
    px(c, dx, dy, dw, dh, '#06110b');
    px(c, dx + 5, dy + 18, dw - 10, 36, '#052e16');
    var barFrac = Math.min(1, tx.rLiq / 800);
    px(c, dx + 6, dy + 92, dw - 12, 8, '#1e293b');
    px(c, dx + 7, dy + 93, Math.round((dw - 14) * barFrac), 6, '#22c55e');

    // HUD NÍTIDO
    hudText(hctx, 'BANCADA GEIGER-MÜLLER · RADIAÇÃO α/β/γ & COLIMAÇÃO', HW / 2, 28, { align: 'center', size: 13, color: '#86efac' });
    hudText(hctx, 'Fonte', (srcX + 7) * SC, 160 * SC, { align: 'center', size: 10.5, color: '#fde68a' });
    hudText(hctx, tx.pl.nome.split(' ')[0], shieldX * SC, 160 * SC, { align: 'center', size: 10.5, color: '#cbd5e1' });
    hudText(hctx, 'D=' + s.diam + 'mm', diaX * SC, 160 * SC, { align: 'center', size: 10.5, color: '#7dd3fc' });
    hudText(hctx, 'Tubo G-M', (tubeX + 26) * SC, 160 * SC, { align: 'center', size: 10.5, color: '#86efac' });
    hudText(hctx, 'TAXA LÍQ.', (dx + dw / 2) * SC, (dy + 12) * SC, { align: 'center', size: 10.5, color: '#86efac' });
    hudText(hctx, fmtBR(tx.rLiq, 0) + ' cpm', (dx + dw / 2) * SC, (dy + 38) * SC, { align: 'center', size: 14, color: noAlvo ? '#4ade80' : '#bbf7d0' });
    hudText(hctx, 'Tot: ' + fmtBR(tx.rTot, 0) + ' cpm', (dx + dw / 2) * SC, (dy + 68) * SC, { align: 'center', size: 10.5, color: '#94a3b8' });
    hudText(hctx, 'Fundo R₀ = 24', (dx + dw / 2) * SC, (dy + 80) * SC, { align: 'center', size: 10, color: '#64748b' });
    if (s.sondaAtiva) {
      hudText(hctx, s.alvoRLiq ? 'Sonda: D = 10 mm' : ('Sonda: ' + api.PLACAS[s.alvoPlaca || 0].nome.split(' ')[0]), (dx + dw / 2) * SC, 160 * SC, { align: 'center', size: 10.5, color: '#facc15' });
    }
    return true;
  }

  // Registro dos 5 mundos do Grupo A + 4 mundos do Grupo B (Todos os 9 Mundos!)
  SP.registrarNativo('thomson', renderThomson);
  SP.registrarNativo('filtro-wien', renderFiltroWien);
  SP.registrarNativo('carga-especifica', renderCargaEspecifica);
  SP.registrarNativo('planck', renderPlanck);
  SP.registrarNativo('stefan-boltzmann', renderStefanBoltzmann);
  SP.registrarNativo('michelson', renderMichelson);
  SP.registrarNativo('millikan', renderMillikan);
  SP.registrarNativo('cubo-de-leslie', renderCuboLeslie);
  SP.registrarNativo('geiger-muller', renderGeigerMuller);
})(window);
