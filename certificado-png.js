/* ============================================================================
   certificado-png.js — Gerador Universal de Certificado/Relatório em PNG (<canvas>)
   Laboratório Virtual de Estrutura da Matéria — FCT Unesp

   Funcionalidades:
   - Gera certificado horizontal 1600 × 1000 px via HTML5 <canvas>, 100% offline
     e compatível com file:// (usa ativos em Base64 de certificado-assets.js e
     SVGs inline via data URI para Prof. Fóton e brasões do sistema-insignias.js).
   - Suporta tema Escuro (identidade do site) e tema Claro (acadêmico/impressão),
     alternáveis na própria janela de pré-visualização antes do download.
   - Suporta 3 modos nativos:
     * tipo: 'jogo'      — substitui o antigo .txt no motor-minigame.js
     * tipo: 'simulacao' — final das simulações guiadas (Thomson, Wien e futuras)
     * tipo: 'geral'     — certificado consolidado do Mural de Insígnias
   - Integra com window.LabPerfil (preenche nome do perfil ativo automaticamente)
     e window.LabInsignias (desenha a faixa de brasões conquistados no canvas).
   ============================================================================ */
(function (global) {
  'use strict';

  var W = 1600;
  var H = 1000;
  var MODAL_STYLE_ID = 'lab-cert-modal-styles-v2';

  /* ==========================================================================
     1. PALETAS (ESCURO DO SITE vs. CLARO ACADÊMICO)
     ========================================================================== */
  function obterPaleta(tema) {
    if (tema === 'claro') {
      return {
        claro: true,
        bg0: '#fbfaf7',
        bg1: '#f5f2ea',
        bg2: '#eee9dd',
        glowBlue: 'rgba(20, 83, 154, 0.10)',
        glowGold: 'rgba(229, 169, 60, 0.14)',
        grid: 'rgba(20, 83, 154, 0.065)',
        orbBlue0: 'rgba(20, 83, 154, 0.34)',
        orbBlue1: 'rgba(20, 83, 154, 0.06)',
        orbGold0: 'rgba(184, 125, 20, 0.34)',
        orbGold1: 'rgba(184, 125, 20, 0.06)',
        eletronBlue: '#14539a',
        eletronGold: '#b87d14',
        frameOuter: 'rgba(184, 125, 20, 0.45)',
        frameInner: 'rgba(18, 24, 34, 0.18)',
        corner: '#b87d14',
        divider: 'rgba(18, 24, 34, 0.16)',
        txt: '#121822',
        txt2: '#3b475a',
        muted: '#64748b',
        accent: '#14539a',
        accentSoft: 'rgba(20, 83, 154, 0.10)',
        ouro: '#b87d14',
        ouroClaro: '#8c5d0a',
        ouroSoft: 'rgba(229, 169, 60, 0.18)',
        ouroBorda: 'rgba(184, 125, 20, 0.42)',
        verde: '#15803d',
        verdeSoft: 'rgba(21, 128, 61, 0.11)',
        verdeBorda: 'rgba(21, 128, 61, 0.30)',
        cardBg: 'rgba(255, 255, 255, 0.88)',
        boxBg: 'rgba(255, 255, 255, 0.68)',
        cardBorda: 'rgba(18, 24, 34, 0.14)',
        itemBorda: 'rgba(18, 24, 34, 0.10)',
        estrelaFill: '#d99216',
        estrelaStroke: '#8c5d0a',
        estrelaVazia: '#94a3b8',
        plaqueBg: 'rgba(255, 255, 255, 0.94)',
        plaqueBorda: 'rgba(20, 83, 154, 0.22)',
        plaqueShadow: 'rgba(15, 23, 42, 0.10)',
        fotonBg0: 'rgba(20, 83, 154, 0.16)',
        fotonBg1: 'rgba(241, 238, 230, 0.96)'
      };
    }
    return {
      claro: false,
      bg0: '#0b111b',
      bg1: '#070c14',
      bg2: '#0c1320',
      glowBlue: 'rgba(20, 83, 154, 0.30)',
      glowGold: 'rgba(229, 169, 60, 0.14)',
      grid: 'rgba(108, 180, 238, 0.055)',
      orbBlue0: 'rgba(108, 180, 238, 0.42)',
      orbBlue1: 'rgba(20, 83, 154, 0.08)',
      orbGold0: 'rgba(229, 169, 60, 0.36)',
      orbGold1: 'rgba(229, 169, 60, 0.06)',
      eletronBlue: 'rgba(108, 180, 238, 0.85)',
      eletronGold: 'rgba(229, 169, 60, 0.85)',
      frameOuter: 'rgba(229, 169, 60, 0.38)',
      frameInner: 'rgba(226, 232, 240, 0.18)',
      corner: '#e5a93c',
      divider: 'rgba(226, 232, 240, 0.18)',
      txt: '#f1efe9',
      txt2: '#b6c0cf',
      muted: '#7c889b',
      accent: '#6cb4ee',
      accentSoft: 'rgba(108, 180, 238, 0.14)',
      ouro: '#e5a93c',
      ouroClaro: '#f6e0a8',
      ouroSoft: 'rgba(229, 169, 60, 0.13)',
      ouroBorda: 'rgba(229, 169, 60, 0.38)',
      verde: '#86efac',
      verdeSoft: 'rgba(134, 239, 172, 0.12)',
      verdeBorda: 'rgba(134, 239, 172, 0.32)',
      cardBg: '#141b26',
      boxBg: 'rgba(12, 16, 23, 0.62)',
      cardBorda: 'rgba(226, 232, 240, 0.18)',
      itemBorda: 'rgba(226, 232, 240, 0.10)',
      estrelaFill: '#e5a93c',
      estrelaStroke: '#f6e0a8',
      estrelaVazia: '#7c889b',
      plaqueBg: 'rgba(248, 250, 252, 0.97)',
      plaqueBorda: 'rgba(229, 169, 60, 0.45)',
      plaqueShadow: 'rgba(0, 0, 0, 0.42)',
      fotonBg0: 'rgba(20, 83, 154, 0.36)',
      fotonBg1: 'rgba(12, 16, 23, 0.94)'
    };
  }

  /* ==========================================================================
     2. UTILITÁRIOS DE DESENHO E CARREGAMENTO OFFLINE DE IMAGENS
     ========================================================================== */
  function carregarImagem(src) {
    return new Promise(function (resolve) {
      if (!src) { resolve(null); return; }
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function carregarAvatarFoton(expressao) {
    var svgStr = '';
    if (global.ProfFoton && typeof global.ProfFoton.avatarSVG === 'function') {
      svgStr = global.ProfFoton.avatarSVG(expressao || 'comemorando', 160);
    } else {
      svgStr =
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 80 80">' +
        '<rect width="80" height="80" rx="12" fill="#0e1624"/>' +
        '<circle cx="40" cy="40" r="32" fill="rgba(108,180,238,0.18)"/>' +
        '<ellipse cx="40" cy="41" rx="15" ry="16" fill="#f3c9a6"/>' +
        '<path d="M23 32 C24 19 32 14 40 14 C48 14 56 19 57 32 Z" fill="#1e3a5f"/>' +
        '<circle cx="33" cy="40" r="2.2" fill="#1f1712"/><circle cx="47" cy="40" r="2.2" fill="#1f1712"/>' +
        '<path d="M34 49 Q40 55 46 49" fill="none" stroke="#9f4338" stroke-width="2.4" stroke-linecap="round"/>' +
        '</svg>';
    }
    if (svgStr.indexOf('xmlns=') === -1) {
      svgStr = svgStr.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    return carregarImagem('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr));
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function desenharImagemContida(ctx, img, x, y, maxW, maxH) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    var ratio = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
    var dw = Math.max(1, Math.round(img.naturalWidth * ratio));
    var dh = Math.max(1, Math.round(img.naturalHeight * ratio));
    var dx = Math.round(x + (maxW - dw) / 2);
    var dy = Math.round(y + (maxH - dh) / 2);

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';

    // Redução progressiva (50% por etapa) para manter logos de alta resolução nítidos no <canvas>
    if (img.naturalWidth > dw * 2 || img.naturalHeight > dh * 2) {
      var stepW = Math.max(dw, Math.round(img.naturalWidth * 0.5));
      var stepH = Math.max(dh, Math.round(img.naturalHeight * 0.5));
      var cur = document.createElement('canvas');
      cur.width = stepW;
      cur.height = stepH;
      var cctx = cur.getContext('2d');
      cctx.imageSmoothingEnabled = true;
      if ('imageSmoothingQuality' in cctx) cctx.imageSmoothingQuality = 'high';
      cctx.drawImage(img, 0, 0, stepW, stepH);

      while (stepW > dw * 2 || stepH > dh * 2) {
        var nextW = Math.max(dw, Math.round(stepW * 0.5));
        var nextH = Math.max(dh, Math.round(stepH * 0.5));
        var next = document.createElement('canvas');
        next.width = nextW;
        next.height = nextH;
        var nctx = next.getContext('2d');
        nctx.imageSmoothingEnabled = true;
        if ('imageSmoothingQuality' in nctx) nctx.imageSmoothingQuality = 'high';
        nctx.drawImage(cur, 0, 0, stepW, stepH, 0, 0, nextW, nextH);
        cur = next;
        stepW = nextW;
        stepH = nextH;
      }
      ctx.drawImage(cur, 0, 0, stepW, stepH, dx, dy, dw, dh);
    } else {
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    ctx.restore();
  }

  function truncarTexto(ctx, texto, maxLargura) {
    var str = String(texto || '');
    if (ctx.measureText(str).width <= maxLargura) return str;
    while (str.length > 1 && ctx.measureText(str + '…').width > maxLargura) {
      str = str.slice(0, -1);
    }
    return str.trim() + '…';
  }

  // Ajusta textos longos (como nome da insígnia) reduzindo fonte ou quebrando em 2 linhas sem cortar
  function desenharValorMetricaAjustado(ctx, texto, x, cardY, maxW, serif, cor) {
    var str = String(texto || '').trim();
    var familia = serif ? '"Newsreader", Georgia, serif' : '"JetBrains Mono", Consolas, monospace';
    var peso = serif ? '600' : '700';
    var tam = serif ? 25 : 29;
    var tamMinLinhaUnica = serif ? 19 : 21;

    ctx.fillStyle = cor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // 1. Tenta caber em 1 linha ajustando o tamanho da fonte
    ctx.font = peso + ' ' + tam + 'px ' + familia;
    while (tam > tamMinLinhaUnica && ctx.measureText(str).width > maxW) {
      tam -= 1;
      ctx.font = peso + ' ' + tam + 'px ' + familia;
    }
    if (ctx.measureText(str).width <= maxW) {
      ctx.fillText(str, x, cardY + 67);
      return;
    }

    // 2. Quebra equilibrada em até 2 linhas
    var tam2 = serif ? 18 : 17;
    ctx.font = peso + ' ' + tam2 + 'px ' + familia;
    var palavras = str.split(/\s+/);
    var linha1 = '';
    var linha2 = '';
    for (var i = 0; i < palavras.length; i++) {
      var cand = linha1 ? linha1 + ' ' + palavras[i] : palavras[i];
      if (!linha2 && ctx.measureText(cand).width <= maxW) {
        linha1 = cand;
      } else {
        linha2 = linha2 ? linha2 + ' ' + palavras[i] : palavras[i];
      }
    }
    if (!linha1) { linha1 = str; linha2 = ''; }
    while (tam2 > 14 && (ctx.measureText(linha1).width > maxW || ctx.measureText(linha2).width > maxW)) {
      tam2 -= 1;
      ctx.font = peso + ' ' + tam2 + 'px ' + familia;
    }
    ctx.fillText(truncarTexto(ctx, linha1, maxW), x, cardY + 54);
    if (linha2) {
      ctx.fillText(truncarTexto(ctx, linha2, maxW), x, cardY + 76);
    }
  }

  function desenharEstrela(ctx, cx, cy, rOut, rIn, preenchida, pal) {
    ctx.save();
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + (i * Math.PI) / 5;
      var rad = i % 2 === 0 ? rOut : rIn;
      var px = cx + Math.cos(ang) * rad;
      var py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (preenchida) {
      ctx.fillStyle = pal.estrelaFill;
      ctx.fill();
      ctx.strokeStyle = pal.estrelaStroke;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else {
      ctx.strokeStyle = pal.estrelaVazia;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  function formatarDataHora(dataRef) {
    var d = dataRef ? new Date(dataRef) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var dd = String(d.getDate()).padStart(2, '0');
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var yyyy = d.getFullYear();
    var hh = String(d.getHours()).padStart(2, '0');
    var min = String(d.getMinutes()).padStart(2, '0');
    return dd + '/' + mm + '/' + yyyy + ' às ' + hh + ':' + min;
  }

  function slugArquivo(str) {
    return String(str || 'certificado')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48) || 'certificado';
  }

  /* ==========================================================================
     3. NORMALIZAÇÃO DE DADOS PARA OS 3 MODOS (JOGO / SIMULAÇÃO / GERAL)
     ========================================================================== */
  function normalizarConfig(cfg) {
    var c = Object.assign({}, cfg || {});
    var tipo = c.tipo || 'jogo';
    var tema = c.tema === 'claro' ? 'claro' : 'escuro';
    var nomePerfil = (global.LabPerfil && typeof global.LabPerfil.obterNomeAtivo === 'function')
      ? global.LabPerfil.obterNomeAtivo()
      : '';

    var nome = String(c.nomeAluno || nomePerfil || 'Estudante do Laboratório').trim();

    var defaultsPorTipo = {
      jogo: {
        selo: 'CERTIFICADO DE DESEMPENHO',
        frase: 'concluiu o jogo',
        tituloResumo: 'RESUMO DAS MISSÕES E DESEMPENHO',
        unidadeContagem: ['missão', 'missões'],
        expressaoFoton: 'comemorando'
      },
      simulacao: {
        selo: 'RELATÓRIO DE SIMULAÇÃO GUIADA',
        frase: 'concluiu a simulação guiada',
        tituloResumo: 'ETAPAS DO ROTEIRO EXPERIMENTAL',
        unidadeContagem: ['etapa', 'etapas'],
        expressaoFoton: 'eureka'
      },
      geral: {
        selo: 'CERTIFICADO GERAL DO LABORATÓRIO',
        frase: 'registrou seu progresso acumulado no',
        tituloResumo: 'ATIVIDADES CONCLUÍDAS NO LABORATÓRIO',
        unidadeContagem: ['atividade', 'atividades'],
        expressaoFoton: 'eureka'
      }
    };

    var def = defaultsPorTipo[tipo] || defaultsPorTipo.jogo;

    // Resolve automaticamente o ID da insígnia oficial do tema (para jogos e simulações)
    var insigniaIdAuto = null;
    if ((tipo === 'jogo' || tipo === 'simulacao') && global.LabInsignias && Array.isArray(global.LabInsignias.TEMAS)) {
      var temaAuto = global.LabInsignias.TEMAS.find(function (t) {
        var listaIds = tipo === 'simulacao' ? t.simIds : t.jogoIds;
        return t.id === c.id || (Array.isArray(listaIds) && listaIds.indexOf(c.id) !== -1);
      });
      if (temaAuto) {
        insigniaIdAuto = temaAuto.id + (tipo === 'simulacao' ? '_sim' : '_jogo');
      }
    }
    var insigniaIdPadrao = c.insigniaId !== undefined ? c.insigniaId : insigniaIdAuto;

    var metricas = Array.isArray(c.metricas) && c.metricas.length === 3
      ? c.metricas.map(function (m, idx) {
          var copia = Object.assign({}, m);
          if (idx === 2 && copia.insigniaId === undefined && insigniaIdPadrao) {
            copia.insigniaId = insigniaIdPadrao;
          }
          return copia;
        })
      : [
          { label: 'PONTUAÇÃO ACUMULADA', valor: c.xp || '—', destaque: 'azul' },
          { label: 'DESEMPENHO', estrelasGanhas: Number(c.estrelasGanhas != null ? c.estrelasGanhas : 3) || 0, estrelasTotal: Number(c.estrelasTotal || 3) || 3, valor: c.estrelasTexto || '', destaque: 'ouro' },
          { label: 'INSÍGNIA DO MURAL', valor: c.insignia || 'Explorador(a) Quântico(a)', insigniaId: insigniaIdPadrao, destaque: 'ouro', serif: true }
        ];

    var itens = Array.isArray(c.itens) ? c.itens : [];

    // Detecta automaticamente vitória no Chefe Final (Catástrofe UV / Boss Rush 28) para Selo Dourado de Menção Honrosa
    var mencaoHonrosa = null;
    if (c.mencaoHonrosa !== false) {
      var bossSalvo = null;
      try {
        var rawLab = JSON.parse(localStorage.getItem('lab_minigames_v1') || '{}') || {};
        bossSalvo = rawLab.bossCatastrofe || null;
      } catch (_) {}
      if (c.mencaoHonrosa === 'rush28' || (bossSalvo && bossSalvo.venceuRush28)) {
        mencaoHonrosa = 'rush28';
      } else if (c.mencaoHonrosa === 'catastrofe' || (bossSalvo && bossSalvo.venceu)) {
        mencaoHonrosa = 'catastrofe';
      }
    }

    return {
      tipo: tipo,
      tema: tema,
      id: c.id || tipo,
      selo: c.selo || def.selo,
      mencaoHonrosa: mencaoHonrosa,
      nomeAluno: nome,
      frase: c.frase || def.frase,
      tituloAtividade: c.tituloAtividade || 'Laboratório Virtual de Estrutura da Matéria',
      metricas: metricas,
      tituloResumo: c.tituloResumo || def.tituloResumo,
      contagemTexto: c.contagemTexto || (
        itens.length === 1
          ? '1 ' + def.unidadeContagem[0] + ' concluída'
          : itens.length + ' ' + def.unidadeContagem[1] + ' concluídas'
      ),
      itens: itens,
      dataIso: c.dataIso || new Date().toISOString(),
      dataHora: c.dataHora || formatarDataHora(c.dataIso),
      codigoValidacao: c.codigoValidacao || gerarCodigoValidacaoInterno(tipo, c.dataIso, nome, c.entropiaCodigo),
      expressaoFoton: c.expressaoFoton || def.expressaoFoton,
      incluirFaixaInsignias: c.incluirFaixaInsignias !== false,
      nomeArquivo: c.nomeArquivo || ('certificado_' + slugArquivo(c.id || c.tituloAtividade) + '_' + slugArquivo(nome) + '.png')
    };
  }

  function gerarCodigoValidacaoInterno(tipo, dataIso, nomeAluno, entropiaFixa) {
    if (global.LabValidadorCertificado && typeof global.LabValidadorCertificado.gerarCodigo === 'function') {
      return global.LabValidadorCertificado.gerarCodigo({ tipo: tipo, dataIso: dataIso, nomeAluno: nomeAluno, entropia: entropiaFixa });
    }
    var ALF = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    var pad2 = function (n) { return n < 10 ? '0' + n : String(n); };
    var d = dataIso ? new Date(dataIso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var ts = pad2(d.getFullYear() % 100) + pad2(d.getMonth() + 1) + pad2(d.getDate()) + pad2(d.getHours()) + pad2(d.getMinutes());
    var t = String(tipo || '').toLowerCase();
    var tl = t === 'simulacao' ? 'S' : (t === 'jogo' ? 'J' : 'G');
    var limpo = String(nomeAluno || '').trim();
    if (typeof limpo.normalize === 'function') limpo = limpo.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    limpo = limpo.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'ESTUDANTE';
    var txt = 'FCT-UNESP-LEM-2026|' + limpo;
    var h1 = 2166136261, h2 = 5381;
    for (var i = 0; i < txt.length; i++) {
      var cc = txt.charCodeAt(i);
      h1 ^= cc; h1 = Math.imul(h1, 16777619) >>> 0;
      h2 = (((h2 << 5) + h2) ^ cc) >>> 0;
    }
    var ent = (entropiaFixa && /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{2}$/.test(entropiaFixa))
      ? entropiaFixa
      : (ALF[Math.floor(Math.random() * ALF.length)] + ALF[Math.floor(Math.random() * ALF.length)]);
    var bloco4 = ent + ALF[h1 % ALF.length] + ALF[h2 % ALF.length];
    var cadeia = 'LEM' + tl + ts + bloco4;
    var acc = 37;
    for (var j = 0; j < cadeia.length; j++) {
      acc = (acc * 31 + cadeia.charCodeAt(j) * (j + 7) + 19) % 97;
    }
    return 'LEM-' + tl + '-' + ts + '-' + bloco4 + '-' + pad2(acc);
  }

  /* ==========================================================================
     4. RENDERIZAÇÃO PRINCIPAL NO <canvas> (1600 × 1000 px)
     ========================================================================== */
  function desenharFundoEMoldura(ctx, pal) {
    var bgGrad = ctx.createLinearGradient(0, 0, W * 0.9, H);
    bgGrad.addColorStop(0, pal.bg0);
    bgGrad.addColorStop(0.55, pal.bg1);
    bgGrad.addColorStop(1, pal.bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    var glowBlue = ctx.createRadialGradient(W * 0.15, H * 0.1, 20, W * 0.15, H * 0.1, 780);
    glowBlue.addColorStop(0, pal.glowBlue);
    glowBlue.addColorStop(1, 'rgba(20, 83, 154, 0)');
    ctx.fillStyle = glowBlue;
    ctx.fillRect(0, 0, W, H);

    var glowGold = ctx.createRadialGradient(W * 0.88, H * 0.88, 20, W * 0.88, H * 0.88, 680);
    glowGold.addColorStop(0, pal.glowGold);
    glowGold.addColorStop(1, 'rgba(229, 169, 60, 0)');
    ctx.fillStyle = glowGold;
    ctx.fillRect(0, 0, W, H);

    // Grade sutil de laboratório
    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1.2;
    for (var gx = 48; gx < W; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, 32); ctx.lineTo(gx, H - 32); ctx.stroke();
    }
    for (var gy = 48; gy < H; gy += 48) {
      ctx.beginPath(); ctx.moveTo(32, gy); ctx.lineTo(W - 32, gy); ctx.stroke();
    }
    ctx.restore();

    // Órbitas atômicas nos cantos
    ctx.save();
    function desenharOrbita(cx, cy, rx, ry, rotDeg, corIni, corFim, largura) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rotDeg * Math.PI) / 180);
      var grad = ctx.createLinearGradient(-rx, -ry, rx, ry);
      grad.addColorStop(0, corIni);
      grad.addColorStop(1, corFim);
      ctx.strokeStyle = grad;
      ctx.lineWidth = largura;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    desenharOrbita(1440, 180, 340, 120, -24, pal.orbBlue0, pal.orbBlue1, 2.4);
    desenharOrbita(1440, 180, 340, 120, 32, pal.orbGold0, pal.orbGold1, 2.0);
    ctx.strokeStyle = pal.orbBlue0; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(1220, 272, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = pal.eletronBlue;
    ctx.beginPath(); ctx.arc(1220, 272, 5.5, 0, Math.PI * 2); ctx.fill();

    desenharOrbita(170, 840, 320, 110, 20, pal.orbGold0, pal.orbGold1, 2.3);
    desenharOrbita(170, 840, 320, 110, -30, pal.orbBlue0, pal.orbBlue1, 2.0);
    ctx.strokeStyle = pal.orbGold0; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(405, 755, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = pal.eletronGold;
    ctx.beginPath(); ctx.arc(405, 755, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Moldura dupla + cantoneiras douradas
    roundRectPath(ctx, 22, 22, W - 44, H - 44, 12);
    ctx.strokeStyle = pal.frameOuter;
    ctx.lineWidth = 2;
    ctx.stroke();

    roundRectPath(ctx, 32, 32, W - 64, H - 64, 8);
    ctx.strokeStyle = pal.frameInner;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = pal.corner;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    var m = 22, c = 40;
    ctx.beginPath(); ctx.moveTo(m, m + c); ctx.lineTo(m, m + 10); ctx.quadraticCurveTo(m, m, m + 10, m); ctx.lineTo(m + c, m); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - m - c, m); ctx.lineTo(W - m - 10, m); ctx.quadraticCurveTo(W - m, m, W - m, m + 10); ctx.lineTo(W - m, m + c); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(m, H - m - c); ctx.lineTo(m, H - m - 10); ctx.quadraticCurveTo(m, H - m, m + 10, H - m); ctx.lineTo(m + c, H - m); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - m - c, H - m); ctx.lineTo(W - m - 10, H - m); ctx.quadraticCurveTo(W - m, H - m, W - m, H - m - 10); ctx.lineTo(W - m, H - m - c); ctx.stroke();
    ctx.restore();
  }

  function desenharCabecalho(ctx, pal, imgAtomo, imgFct) {
    // Caixa escura do logo do átomo (esquerda — contraste alto em ambos os temas)
    ctx.save();
    roundRectPath(ctx, 72, 52, 78, 78, 16);
    ctx.fillStyle = '#0c1017';
    ctx.fill();
    ctx.strokeStyle = pal.claro ? 'rgba(20, 83, 154, 0.35)' : 'rgba(108, 180, 238, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    desenharImagemContida(ctx, imgAtomo, 80, 60, 62, 62);
    ctx.restore();

    // Títulos institucionais
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = pal.accent;
    ctx.fillText('FCT UNESP  •  PRESIDENTE PRUDENTE', 170, 74);

    ctx.font = '600 30px "Newsreader", Georgia, serif';
    ctx.fillStyle = pal.txt;
    ctx.fillText('Laboratório Virtual de Estrutura da Matéria', 170, 107);

    ctx.font = '400 15px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = pal.txt2;
    ctx.fillText('Certificado e Relatório de Desempenho', 170, 130);
    ctx.restore();

    // Logo secundária da FCT Unesp sem fundo (direita — sem decalque branco)
    ctx.save();
    var logoW = 190;
    var logoH = 98;
    var logoX = W - 72 - logoW;
    var logoY = 44;

    if (imgFct) {
      desenharImagemContida(ctx, imgFct, logoX, logoY, logoW, logoH);
    } else {
      ctx.fillStyle = pal.accent;
      ctx.font = '700 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText('FCT • UNESP', W - 72, logoY + logoH / 2);
    }
    ctx.restore();

    // Linha divisória do cabeçalho
    ctx.strokeStyle = pal.divider;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(72, 154);
    ctx.lineTo(W - 72, 154);
    ctx.stroke();
  }

  // Selo Dourado de Menção Honrosa (Catástrofe UV ou Boss Rush 28) — temas Escuro e Claro
  function desenharSeloMencaoHonrosa(ctx, pal, tipoMencao) {
    if (!tipoMencao) return;
    var ehRush = tipoMencao === 'rush28';
    var cx = 1442;
    var cy = 254;
    var rExt = 62;
    var rInt = 50;

    ctx.save();

    // Fitas inferiores de diplomação (2 pontas em V)
    var fitaFill = ehRush
      ? (pal.claro ? '#6d28d9' : '#4c1d95')
      : (pal.claro ? '#14539a' : '#1e3a8a');
    var fitaBorda = pal.claro ? '#b46918' : '#fde047';

    ctx.save();
    ctx.shadowColor = pal.claro ? 'rgba(120, 53, 15, 0.22)' : 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    // Fita esquerda
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy + 36);
    ctx.lineTo(cx - 42, cy + 90);
    ctx.lineTo(cx - 21, cy + 78);
    ctx.lineTo(cx - 8, cy + 92);
    ctx.lineTo(cx - 2, cy + 40);
    ctx.closePath();
    ctx.fillStyle = fitaFill;
    ctx.fill();
    ctx.strokeStyle = fitaBorda;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Fita direita
    ctx.beginPath();
    ctx.moveTo(cx + 28, cy + 36);
    ctx.lineTo(cx + 42, cy + 90);
    ctx.lineTo(cx + 21, cy + 78);
    ctx.lineTo(cx + 8, cy + 92);
    ctx.lineTo(cx + 2, cy + 40);
    ctx.closePath();
    ctx.fillStyle = fitaFill;
    ctx.fill();
    ctx.strokeStyle = fitaBorda;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Brilho externo sutil no tema escuro
    if (!pal.claro) {
      var halo = ctx.createRadialGradient(cx, cy, rInt * 0.6, cx, cy, rExt + 22);
      halo.addColorStop(0, ehRush ? 'rgba(192, 132, 252, 0.28)' : 'rgba(251, 191, 36, 0.28)');
      halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, rExt + 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Roseta serrilhada dourada (24 pontas)
    ctx.save();
    ctx.shadowColor = pal.claro ? 'rgba(120, 53, 15, 0.25)' : 'rgba(0, 0, 0, 0.60)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    var pontas = 24;
    ctx.beginPath();
    for (var i = 0; i < pontas * 2; i++) {
      var ang = (i * Math.PI) / pontas - Math.PI / 2;
      var rad = i % 2 === 0 ? rExt : (rExt - 6.5);
      var px = cx + Math.cos(ang) * rad;
      var py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    var goldGrad = ctx.createLinearGradient(cx - rExt, cy - rExt, cx + rExt, cy + rExt);
    if (pal.claro) {
      goldGrad.addColorStop(0, '#fcd34d');
      goldGrad.addColorStop(0.45, '#d97706');
      goldGrad.addColorStop(0.8, '#b45309');
      goldGrad.addColorStop(1, '#fbbf24');
    } else {
      goldGrad.addColorStop(0, '#fef08a');
      goldGrad.addColorStop(0.42, '#f59e0b');
      goldGrad.addColorStop(0.8, '#b45309');
      goldGrad.addColorStop(1, '#fde047');
    }
    ctx.fillStyle = goldGrad;
    ctx.fill();
    ctx.strokeStyle = pal.claro ? '#78350f' : '#fef9c3';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // Miolo interno do medalhão (alto contraste em ambos os temas)
    ctx.beginPath();
    ctx.arc(cx, cy, rInt, 0, Math.PI * 2);
    var coreGrad = ctx.createRadialGradient(cx - 12, cy - 16, 4, cx, cy, rInt);
    if (pal.claro) {
      coreGrad.addColorStop(0, ehRush ? '#faf5ff' : '#fffdf5');
      coreGrad.addColorStop(1, ehRush ? '#ede9fe' : '#fef3c7');
    } else {
      coreGrad.addColorStop(0, ehRush ? '#2e1065' : '#1e293b');
      coreGrad.addColorStop(1, ehRush ? '#13072e' : '#090e1a');
    }
    ctx.fillStyle = coreGrad;
    ctx.fill();
    ctx.strokeStyle = ehRush ? (pal.claro ? '#7c3aed' : '#c084fc') : (pal.claro ? '#b46918' : '#fbbf24');
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Anel pontilhado interno
    ctx.save();
    ctx.setLineDash([3, 3.5]);
    ctx.beginPath();
    ctx.arc(cx, cy, rInt - 5, 0, Math.PI * 2);
    ctx.strokeStyle = pal.claro ? 'rgba(180, 105, 24, 0.55)' : 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();

    // Estrela(s) no topo do medalhão (3 estrelas no Boss Rush 28, 1 estrela na Catástrofe UV)
    if (ehRush) {
      desenharEstrela(ctx, cx - 15, cy - 29, 5.5, 2.5, true, pal);
      desenharEstrela(ctx, cx, cy - 33, 7.5, 3.3, true, pal);
      desenharEstrela(ctx, cx + 15, cy - 29, 5.5, 2.5, true, pal);
    } else {
      desenharEstrela(ctx, cx, cy - 31, 8, 3.5, true, pal);
    }

    // Tipografia central do selo
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pal.claro ? '#78350f' : '#fef08a';
    ctx.font = '800 10.5px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('MENÇÃO', cx, cy - 11);
    ctx.font = '800 11.5px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('HONROSA', cx, cy + 2);

    // Pílula de distinção
    roundRectPath(ctx, cx - 41, cy + 12, 82, 16, 8);
    ctx.fillStyle = ehRush
      ? (pal.claro ? '#6d28d9' : '#7c3aed')
      : (pal.claro ? '#b46918' : '#d97706');
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 8.5px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(ehRush ? 'BOSS RUSH 28' : 'CATÁSTROFE UV', cx, cy + 20.5);

    // Rodapé do medalhão
    ctx.fillStyle = pal.claro ? '#92400e' : '#fcd34d';
    ctx.font = '700 8px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(ehRush ? '★ MESTRE 28 ★' : '★ FCT UNESP ★', cx, cy + 36);

    ctx.restore();
  }

  function desenharMiolo(ctx, pal, cfg, imagensMetricas) {
    // 1. Selo superior dourado (eyebrow)
    ctx.save();
    ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
    var seloTxt = String(cfg.selo || '').toUpperCase();
    var seloW = Math.max(240, ctx.measureText(seloTxt).width + 44);
    var seloX = (W - seloW) / 2;
    roundRectPath(ctx, seloX, 170, seloW, 30, 15);
    ctx.fillStyle = pal.ouroSoft;
    ctx.fill();
    ctx.strokeStyle = pal.ouroBorda;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = pal.ouroClaro;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(seloTxt, W / 2, 185);
    ctx.restore();

    // 2. "Certificamos que" + Nome do Aluno + Atividade
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    ctx.font = '400 18px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillStyle = pal.txt2;
    ctx.fillText('Certificamos que', W / 2, 228);

    var maxNomeW = cfg.mencaoHonrosa ? 1040 : 1220;
    var tamNome = 56;
    ctx.font = '700 ' + tamNome + 'px "Newsreader", Georgia, serif';
    while (tamNome > 32 && ctx.measureText(cfg.nomeAluno).width > maxNomeW) {
      tamNome -= 2;
      ctx.font = '700 ' + tamNome + 'px "Newsreader", Georgia, serif';
    }
    ctx.fillStyle = pal.txt;
    ctx.fillText(cfg.nomeAluno, W / 2, 286);

    var nomeW = Math.min(cfg.mencaoHonrosa ? 980 : 1100, Math.max(360, ctx.measureText(cfg.nomeAluno).width + 72));
    ctx.strokeStyle = pal.ouroBorda;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo((W - nomeW) / 2, 302);
    ctx.lineTo((W + nomeW) / 2, 302);
    ctx.stroke();

    var frasePrefixo = cfg.frase + ' ';
    var tituloAtiv = cfg.tituloAtividade;
    ctx.font = '400 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    var wPref = ctx.measureText(frasePrefixo).width;
    ctx.font = '700 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    var wAtiv = ctx.measureText(tituloAtiv).width;
    var maxLinha = cfg.mencaoHonrosa ? 1100 : (W - 180);
    if (wPref + wAtiv > maxLinha) {
      tituloAtiv = truncarTexto(ctx, tituloAtiv, Math.max(240, maxLinha - wPref));
      wAtiv = ctx.measureText(tituloAtiv).width;
    }
    var startX = (W - (wPref + wAtiv)) / 2;
    ctx.textAlign = 'left';
    ctx.font = '400 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillStyle = pal.txt2;
    ctx.fillText(frasePrefixo, startX, 338);
    ctx.font = '700 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillStyle = pal.accent;
    ctx.fillText(tituloAtiv, startX + wPref, 338);
    ctx.restore();

    // 2.5. Selo Dourado de Menção Honrosa (automático para quem venceu a Catástrofe / Boss Rush 28)
    if (cfg.mencaoHonrosa) {
      desenharSeloMencaoHonrosa(ctx, pal, cfg.mencaoHonrosa);
    }

    // 3. Faixa de 3 Cards de Métricas (y = 362..454)
    var cardY = 362;
    var cardH = 92;
    var gap = 20;
    var totalW = W - 144; // 1456px
    var w1 = 380;
    var w2 = 410;
    var w3 = totalW - w1 - w2 - gap * 2; // 626px — espaço generoso para o nome completo da insígnia
    var widths = [w1, w2, w3];
    var curX = 72;

    cfg.metricas.slice(0, 3).forEach(function (m, idx) {
      var cw = widths[idx];
      ctx.save();
      roundRectPath(ctx, curX, cardY, cw, cardH, 14);
      ctx.fillStyle = pal.cardBg;
      ctx.fill();
      ctx.strokeStyle = pal.cardBorda;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.save();
      roundRectPath(ctx, curX, cardY, cw, cardH, 14);
      ctx.clip();
      var barGrad = ctx.createLinearGradient(curX, cardY, curX + cw, cardY);
      if (m.destaque === 'ouro') {
        barGrad.addColorStop(0, pal.ouro);
        barGrad.addColorStop(1, 'rgba(229, 169, 60, 0)');
      } else {
        barGrad.addColorStop(0, pal.accent);
        barGrad.addColorStop(1, 'rgba(108, 180, 238, 0)');
      }
      ctx.fillStyle = barGrad;
      ctx.fillRect(curX, cardY, cw, 3.5);
      ctx.restore();

      var imgMetrica = imagensMetricas && imagensMetricas[idx] ? imagensMetricas[idx] : null;
      var textOffsetX = 22;
      if (imgMetrica) {
        var badgeSize = 66;
        var badgeX = curX + 16;
        var badgeY = cardY + Math.round((cardH - badgeSize) / 2) + 2;
        desenharImagemContida(ctx, imgMetrica, badgeX, badgeY, badgeSize, badgeSize);
        textOffsetX = 16 + badgeSize + 14;
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = '600 12px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = pal.muted;
      ctx.fillText(String(m.label || '').toUpperCase(), curX + textOffsetX, cardY + 28);

      var estGanhasNum = (m.estrelasGanhas !== undefined && m.estrelasGanhas !== null) ? Number(m.estrelasGanhas) : NaN;
      var estTotalNum = (m.estrelasTotal !== undefined && m.estrelasTotal !== null) ? Number(m.estrelasTotal) : NaN;

      if (!isNaN(estGanhasNum) && !isNaN(estTotalNum) && estTotalNum > 0) {
        var totalEst = Math.min(5, Math.max(1, Math.round(estTotalNum)));
        var preenchidas = Math.min(totalEst, Math.max(0, Math.round(estGanhasNum)));
        for (var s = 0; s < totalEst; s++) {
          desenharEstrela(ctx, curX + 36 + s * 36, cardY + 61, 14, 6.2, s < preenchidas, pal);
        }
        var txtEst = m.valor || (preenchidas + '/' + totalEst);
        ctx.font = '700 20px "JetBrains Mono", Consolas, monospace';
        ctx.fillStyle = pal.ouroClaro;
        ctx.fillText(txtEst, curX + 32 + totalEst * 36 + 10, cardY + 68);
      } else {
        var corVal = m.destaque === 'ouro' ? pal.ouroClaro : pal.accent;
        desenharValorMetricaAjustado(ctx, m.valor, curX + textOffsetX, cardY, cw - textOffsetX - 20, Boolean(m.serif), corVal);
      }
      ctx.restore();
      curX += cw + gap;
    });

    // 4. Quadro de Resumo de Missões / Etapas (y = 474..674)
    var boxX = 72;
    var boxY = 474;
    var boxW = totalW;
    var boxH = 200;

    ctx.save();
    roundRectPath(ctx, boxX, boxY, boxW, boxH, 14);
    ctx.fillStyle = pal.boxBg;
    ctx.fill();
    ctx.strokeStyle = pal.cardBorda;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = pal.txt2;
    ctx.fillText(String(cfg.tituloResumo || '').toUpperCase(), boxX + 24, boxY + 32);

    ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
    var cntTxt = cfg.contagemTexto || '';
    var cntW = ctx.measureText(cntTxt).width + 26;
    roundRectPath(ctx, boxX + boxW - 24 - cntW, boxY + 14, cntW, 26, 13);
    ctx.fillStyle = pal.verdeSoft;
    ctx.fill();
    ctx.strokeStyle = pal.verdeBorda;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = pal.verde;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cntTxt, boxX + boxW - 24 - cntW / 2, boxY + 27);

    var lista = cfg.itens.slice(0, 6);
    if (!lista.length) {
      ctx.textAlign = 'center';
      ctx.font = '400 16px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      ctx.fillStyle = pal.muted;
      ctx.fillText('Atividade concluída com êxito no Laboratório Virtual de Estrutura da Matéria.', boxX + boxW / 2, boxY + 118);
    } else {
      var cols = 2;
      var linhas = Math.ceil(lista.length / cols);
      var itemGapX = 18;
      var itemGapY = linhas > 2 ? 10 : 14;
      var itemW = (boxW - 48 - itemGapX) / cols;
      var itemH = linhas > 2 ? 40 : 54;
      var startItemY = boxY + 52;

      lista.forEach(function (it, idx) {
        var col = idx % cols;
        var row = Math.floor(idx / cols);
        var ix = boxX + 24 + col * (itemW + itemGapX);
        var iy = startItemY + row * (itemH + itemGapY);

        roundRectPath(ctx, ix, iy, itemW, itemH, 10);
        ctx.fillStyle = pal.cardBg;
        ctx.fill();
        ctx.strokeStyle = pal.itemBorda;
        ctx.lineWidth = 1;
        ctx.stroke();

        var cy = iy + itemH / 2;
        ctx.beginPath();
        ctx.arc(ix + 24, cy, 11, 0, Math.PI * 2);
        ctx.fillStyle = pal.verdeSoft;
        ctx.fill();
        ctx.strokeStyle = pal.verdeBorda;
        ctx.stroke();
        ctx.fillStyle = pal.verde;
        ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', ix + 24, cy + 0.5);

        var tagTxt = String(it.tag || 'OK');
        ctx.font = '600 12.5px "JetBrains Mono", Consolas, monospace';
        var tagW = Math.min(180, ctx.measureText(tagTxt).width + 20);
        var tagX = ix + itemW - 14 - tagW;
        roundRectPath(ctx, tagX, cy - 13, tagW, 26, 6);
        ctx.fillStyle = pal.accentSoft;
        ctx.fill();
        ctx.fillStyle = pal.accent;
        ctx.textAlign = 'center';
        ctx.fillText(truncarTexto(ctx, tagTxt, tagW - 12), tagX + tagW / 2, cy + 0.5);

        ctx.textAlign = 'left';
        ctx.font = '500 15.5px "Plus Jakarta Sans", "Segoe UI", sans-serif';
        ctx.fillStyle = pal.txt;
        var maxTitleW = tagX - (ix + 46) - 12;
        ctx.fillText(truncarTexto(ctx, it.titulo || '', maxTitleW), ix + 46, cy + 0.5);
      });
    }
    ctx.restore();
  }

  function desenharFaixaInsignias(ctx, pal, cfg) {
    var boxX = 72;
    var boxY = 692;
    var boxW = W - 144;
    var boxH = 104;

    ctx.save();
    roundRectPath(ctx, boxX, boxY, boxW, boxH, 14);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.strokeStyle = pal.ouroBorda;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    var temAPI = Boolean(global.LabInsignias && typeof global.LabInsignias.obterResumoParaCertificado === 'function');
    var resumo = temAPI ? global.LabInsignias.obterResumoParaCertificado() : { totalAtivas: 0, totalDesbloqueadas: 0, desbloqueadas: [] };

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '600 12px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = pal.ouro;
    ctx.fillText('MUSEU QUÂNTICO • INSÍGNIAS DO ALUNO', boxX + 24, boxY + 26);

    ctx.font = '600 13px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillStyle = pal.txt2;
    var subTexto = resumo.totalAtivas > 0
      ? resumo.totalDesbloqueadas + ' de ' + resumo.totalAtivas + ' insígnias conquistadas (' + resumo.percentual + '%)'
      : 'Acervo de insígnias do Laboratório Virtual';
    ctx.fillText(subTexto, boxX + 24, boxY + 50);

    if (!cfg.incluirFaixaInsignias || !temAPI || resumo.totalDesbloqueadas === 0) {
      ctx.font = '400 14px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      ctx.fillStyle = pal.muted;
      ctx.fillText('Conclua simulações guiadas e jogos para estampar seus brasões oficiais aqui.', boxX + 24, boxY + 78);
      ctx.restore();
      return Promise.resolve(0);
    }

    ctx.restore();
    var faixaX = boxX + 410;
    var tamBrasao = 68;
    var espacoBrasao = 14;
    var larguraDisponivel = (boxX + boxW - 24) - faixaX;
    var maxCabemNaFileira = Math.max(1, Math.floor((larguraDisponivel + espacoBrasao) / (tamBrasao + espacoBrasao)));
    return global.LabInsignias.desenharFaixaNoCanvas(ctx, {
      x: faixaX,
      y: boxY + 18,
      tamanho: tamBrasao,
      espacamento: espacoBrasao,
      maxPorLinha: maxCabemNaFileira,
      maxTotal: maxCabemNaFileira,
      ordenarPorPrioridade: true
    });
  }

  function desenharRodape(ctx, pal, cfg, imgFoton) {
    ctx.strokeStyle = pal.divider;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(72, 818);
    ctx.lineTo(W - 72, 818);
    ctx.stroke();

    // Moldura quadrada arredondada do Prof. Fóton (esquerda)
    ctx.save();
    var fx = 72, fy = 838, fs = 88;
    roundRectPath(ctx, fx, fy, fs, fs, 14);
    var fGrad = ctx.createLinearGradient(fx, fy, fx + fs, fy + fs);
    fGrad.addColorStop(0, pal.fotonBg0);
    fGrad.addColorStop(1, pal.fotonBg1);
    ctx.fillStyle = fGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ouroBorda;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (imgFoton) {
      ctx.save();
      roundRectPath(ctx, fx + 4, fy + 4, fs - 8, fs - 8, 10);
      ctx.clip();
      ctx.drawImage(imgFoton, fx + 4, fy + 4, fs - 8, fs - 8);
      ctx.restore();
    }
    ctx.restore();

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '600 21px "Newsreader", Georgia, serif';
    ctx.fillStyle = pal.txt;
    ctx.fillText('Prof. Fóton', 178, 868);

    ctx.font = '400 14.5px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillStyle = pal.txt2;
    ctx.fillText('Monitor Virtual • Laboratório de Estrutura da Matéria', 178, 892);

    if (cfg.codigoValidacao) {
      ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = pal.ouro;
      ctx.fillText('Código de validação: ' + cfg.codigoValidacao, 178, 918);
    }
    ctx.restore();

    ctx.save();
    var dataTxt = 'Emitido em ' + cfg.dataHora;
    ctx.font = '600 14px "JetBrains Mono", Consolas, monospace';
    var badgeW = ctx.measureText(dataTxt).width + 30;
    var badgeX = W - 72 - badgeW;
    roundRectPath(ctx, badgeX, 838, badgeW, 32, 8);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.strokeStyle = pal.cardBorda;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = pal.txt;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dataTxt, badgeX + badgeW / 2, 854);

    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '400 14.5px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillStyle = pal.txt2;
    ctx.fillText('Faculdade de Ciências e Tecnologia — Universidade Estadual Paulista (Unesp)', W - 72, 896);

    ctx.font = '400 12px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = pal.muted;
    ctx.fillText('Certificado gerado localmente no navegador • FCT Unesp Presidente Prudente', W - 72, 918);
    ctx.restore();
  }

  function renderizarCanvas(config) {
    var cfg = normalizarConfig(config);
    var pal = obterPaleta(cfg.tema);
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    var assets = global.LAB_CERT_ASSETS || {};
    var promessasMetricas = cfg.metricas.slice(0, 3).map(function (m) {
      if (m && m.insigniaId && global.LabInsignias && typeof global.LabInsignias.carregarImagemBrasao === 'function') {
        return global.LabInsignias.carregarImagemBrasao(m.insigniaId, 160).catch(function () { return null; });
      }
      return Promise.resolve(null);
    });

    return Promise.all([
      carregarImagem(assets.logoAtomo || ''),
      carregarImagem(assets.logoFct || ''),
      carregarAvatarFoton(cfg.expressaoFoton),
      Promise.all(promessasMetricas)
    ]).then(function (imgs) {
      var imgAtomo = imgs[0];
      var imgFct = imgs[1];
      var imgFoton = imgs[2];
      var imagensMetricas = imgs[3] || [];

      desenharFundoEMoldura(ctx, pal);
      desenharCabecalho(ctx, pal, imgAtomo, imgFct);
      desenharMiolo(ctx, pal, cfg, imagensMetricas);

      return desenharFaixaInsignias(ctx, pal, cfg).then(function () {
        desenharRodape(ctx, pal, cfg, imgFoton);
        return { canvas: canvas, config: cfg };
      });
    });
  }

  function baixarCanvasPNG(canvas, nomeArquivo) {
    var dataUrl = canvas.toDataURL('image/png');
    var a = document.createElement('a');
    a.href = dataUrl;
    a.download = nomeArquivo || 'certificado_laboratorio.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return dataUrl;
  }

  function baixar(config) {
    return renderizarCanvas(config).then(function (res) {
      baixarCanvasPNG(res.canvas, res.config.nomeArquivo);
      return res;
    });
  }

  /* ==========================================================================
     5. MODAL INTERATIVO DE PRÉ-VISUALIZAÇÃO + TEMA CLARO/ESCURO + DOWNLOAD PNG
     ========================================================================== */
  function injetarEstilosModal() {
    if (document.getElementById(MODAL_STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = MODAL_STYLE_ID;
    style.textContent = [
      '.lc-backdrop{position:fixed;inset:0;background:rgba(4,8,15,.84);backdrop-filter:blur(8px);display:none;place-items:center;z-index:10080;padding:18px;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;overflow-y:auto}',
      '.lc-backdrop.aberto{display:grid}',
      '.lc-modal{width:min(880px,100%);background:#111824;color:#f1efe9;border:1.5px solid rgba(229,169,60,.45);border-radius:20px;padding:22px 24px;box-shadow:0 30px 80px rgba(0,0,0,.78);position:relative}',
      '[data-tema="claro"] .lc-modal{background:#fbfaf7;color:#18202c;border-color:rgba(184,125,20,.42)}',
      '.lc-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}',
      '.lc-head h3{font-family:"Newsreader",Georgia,serif;font-size:1.45rem;margin:0;font-weight:600}',
      '.lc-close{width:34px;height:34px;border-radius:9px;border:1px solid rgba(226,232,240,.18);background:transparent;color:inherit;font-size:1.2rem;cursor:pointer;display:grid;place-items:center}',
      '.lc-close:hover{border-color:#6cb4ee}',
      '.lc-preview-wrap{background:#070c14;border:1px solid rgba(226,232,240,.16);border-radius:12px;overflow:hidden;margin-bottom:16px;aspect-ratio:16/10;display:grid;place-items:center}',
      '.lc-preview-wrap img{width:100%;height:100%;object-fit:contain;display:block}',
      '.lc-controls{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}',
      '.lc-field{flex:1;min-width:210px;display:flex;flex-direction:column;gap:5px}',
      '.lc-field label{font-size:.78rem;font-weight:600;color:#b6c0cf}',
      '[data-tema="claro"] .lc-field label{color:#475569}',
      '.lc-input{width:100%;background:#080c13;color:#f1efe9;border:1.5px solid rgba(226,232,240,.22);border-radius:10px;padding:10px 13px;font-family:inherit;font-size:.92rem;outline:none}',
      '.lc-input:focus{border-color:#6cb4ee}',
      '[data-tema="claro"] .lc-input{background:#ffffff;color:#121822;border-color:rgba(24,38,58,.24)}',
      '.lc-theme-group{display:flex;flex-direction:column;gap:5px}',
      '.lc-theme-group label{font-size:.78rem;font-weight:600;color:#b6c0cf}',
      '[data-tema="claro"] .lc-theme-group label{color:#475569}',
      '.lc-seg{display:inline-flex;background:#080c13;border:1.5px solid rgba(226,232,240,.2);border-radius:10px;padding:3px;gap:3px}',
      '[data-tema="claro"] .lc-seg{background:#ece8de;border-color:rgba(24,38,58,.18)}',
      '.lc-seg-btn{padding:7px 12px;border-radius:7px;border:none;background:transparent;color:#94a3b8;font-family:inherit;font-size:.82rem;font-weight:700;cursor:pointer;transition:all .15s ease}',
      '.lc-seg-btn.ativo{background:#6cb4ee;color:#07101c}',
      '[data-tema="claro"] .lc-seg-btn{color:#475569}',
      '[data-tema="claro"] .lc-seg-btn.ativo{background:#14539a;color:#ffffff}',
      '.lc-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:11px 18px;border-radius:10px;border:1px solid transparent;font-family:inherit;font-size:.88rem;font-weight:700;cursor:pointer;white-space:nowrap}',
      '.lc-btn--pri{background:#e5a93c;color:#141008}',
      '.lc-btn--pri:hover{background:#f0bc58}',
      '.lc-btn--sec{background:transparent;border-color:rgba(226,232,240,.24);color:inherit;font-weight:600}',
      '.lc-btn--sec:hover{border-color:#6cb4ee}',
      '.lc-cod-bar{margin-top:12px;padding:10px 14px;border-radius:10px;border:1px solid rgba(229,169,60,.32);background:rgba(229,169,60,.08);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:.8rem}',
      '.lc-cod-bar code{font-family:"JetBrains Mono",Consolas,monospace;font-size:.82rem;font-weight:700;color:#e5a93c;letter-spacing:.04em}',
      '[data-tema="claro"] .lc-cod-bar code{color:#8c5d0a}',
      '.lc-dica{font-size:.75rem;color:#7c889b;margin-top:10px}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function abrirModal(config) {
    injetarEstilosModal();
    var ALF_ENT = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    var entropiaSessao = ALF_ENT[Math.floor(Math.random() * ALF_ENT.length)] + ALF_ENT[Math.floor(Math.random() * ALF_ENT.length)];
    var dataIsoSessao = (config && config.dataIso) ? config.dataIso : new Date().toISOString();
    var cfgBase = Object.assign({}, config || {}, { dataIso: dataIsoSessao, entropiaCodigo: entropiaSessao });
    var temaAtual = cfgBase.tema === 'claro' ? 'claro' : 'escuro';
    var nomeInicial = cfgBase.nomeAluno ||
      ((global.LabPerfil && typeof global.LabPerfil.obterNomeAtivo === 'function') ? global.LabPerfil.obterNomeAtivo() : '');

    var bd = document.getElementById('lc-modal-backdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'lc-modal-backdrop';
      bd.className = 'lc-backdrop';
      bd.setAttribute('role', 'dialog');
      bd.setAttribute('aria-modal', 'true');
      document.body.appendChild(bd);
      bd.addEventListener('click', function (e) {
        if (e.target === bd) bd.classList.remove('aberto');
      });
    }

    bd.innerHTML = [
      '<div class="lc-modal">',
      '  <div class="lc-head">',
      '    <h3>Seu Certificado de Desempenho (PNG)</h3>',
      '    <button type="button" class="lc-close" id="lc-btn-fechar" aria-label="Fechar">×</button>',
      '  </div>',
      '  <div class="lc-preview-wrap" id="lc-preview-wrap">',
      '    <span style="font-size:.86rem;color:#94a3b8">Gerando pré-visualização em alta resolução…</span>',
      '  </div>',
      '  <div class="lc-controls">',
      '    <div class="lc-field">',
      '      <label for="lc-input-nome">Nome no certificado (você pode ajustar antes de baixar)</label>',
      '      <input class="lc-input" id="lc-input-nome" type="text" maxlength="64" autocomplete="off" spellcheck="false" placeholder="Digite seu nome completo..." value="' + String(nomeInicial || '').replace(/"/g, '&quot;') + '" />',
      '    </div>',
      '    <div class="lc-theme-group">',
      '      <label>Estilo do certificado</label>',
      '      <div class="lc-seg" role="group" aria-label="Estilo do certificado">',
      '        <button type="button" class="lc-seg-btn' + (temaAtual === 'escuro' ? ' ativo' : '') + '" data-cert-tema="escuro">🌙 Escuro</button>',
      '        <button type="button" class="lc-seg-btn' + (temaAtual === 'claro' ? ' ativo' : '') + '" data-cert-tema="claro">☀️ Claro</button>',
      '      </div>',
      '    </div>',
      '    <button type="button" class="lc-btn lc-btn--sec" id="lc-btn-atualizar">↻ Atualizar</button>',
      '    <button type="button" class="lc-btn lc-btn--pri" id="lc-btn-baixar">⬇ Baixar PNG</button>',
      '  </div>',
      '  <div class="lc-cod-bar">',
      '    <span>Código de autenticidade: <code id="lc-codigo-txt">...</code></span>',
      '    <button type="button" class="lc-btn lc-btn--sec" id="lc-btn-copiar-cod" style="padding:6px 12px;font-size:.76rem">Copiar código</button>',
      '  </div>',
      '  <div class="lc-dica">Dica: escolha <strong>Escuro</strong> (identidade do site, ótimo para tela/WhatsApp) ou <strong>Claro</strong> (ideal para imprimir). O arquivo PNG 1600×1000 px é gerado localmente no navegador.</div>',
      '</div>'
    ].join('\n');

    bd.classList.add('aberto');

    var inputNome = document.getElementById('lc-input-nome');
    var previewWrap = document.getElementById('lc-preview-wrap');
    var codigoTxt = document.getElementById('lc-codigo-txt');
    var ultimoCodigo = '';

    function atualizarPrevia() {
      var nomeAtual = (inputNome.value || '').trim() || 'Estudante do Laboratório';
      var cfgAtual = Object.assign({}, cfgBase, { nomeAluno: nomeAtual, tema: temaAtual, codigoValidacao: '' });
      return renderizarCanvas(cfgAtual).then(function (res) {
        var url = res.canvas.toDataURL('image/png');
        previewWrap.innerHTML = '<img src="' + url + '" alt="Pré-visualização do certificado" />';
        ultimoCodigo = res.config.codigoValidacao || '';
        if (codigoTxt) codigoTxt.textContent = ultimoCodigo;
        return res;
      });
    }

    var btnCopiarCod = document.getElementById('lc-btn-copiar-cod');
    if (btnCopiarCod) {
      btnCopiarCod.addEventListener('click', function () {
        if (!ultimoCodigo) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ultimoCodigo).catch(function () {});
        }
        btnCopiarCod.textContent = '✓ Copiado!';
        setTimeout(function () { btnCopiarCod.textContent = 'Copiar código'; }, 1800);
      });
    }

    document.getElementById('lc-btn-fechar').addEventListener('click', function () {
      bd.classList.remove('aberto');
    });

    bd.querySelectorAll('[data-cert-tema]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        temaAtual = btn.dataset.certTema;
        bd.querySelectorAll('[data-cert-tema]').forEach(function (b) {
          b.classList.toggle('ativo', b.dataset.certTema === temaAtual);
        });
        atualizarPrevia();
      });
    });

    document.getElementById('lc-btn-atualizar').addEventListener('click', atualizarPrevia);

    inputNome.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        atualizarPrevia();
      }
    });

    document.getElementById('lc-btn-baixar').addEventListener('click', function () {
      atualizarPrevia().then(function (res) {
        baixarCanvasPNG(res.canvas, res.config.nomeArquivo);
      });
    });

    atualizarPrevia();
  }

  /* ==========================================================================
     6. API PÚBLICA GLOBAL (window.LabCertificado)
     ========================================================================== */
  global.LabCertificado = {
    LARGURA: W,
    ALTURA: H,
    renderizarCanvas: renderizarCanvas,
    baixar: baixar,
    abrirModal: abrirModal
  };
})(window);
