/**
 * banco-estrelas.js
 * Sistema centralizado de economia de estrelas do
 * Laboratório Virtual de Estrutura da Matéria (FCT Unesp · Presidente Prudente).
 *
 * Unifica as estrelas ganhas nos minigames e nas simulações guiadas, exibe e
 * sincroniza o saldo na barra superior (.topbar) em todo o site e já deixa a
 * estrutura pronta para a futura loja de decalques personalizáveis do Prof. Fóton.
 *
 * Para integrar em uma nova simulação guiada:
 *   1. Inclua <script src="../../banco-estrelas.js"></script> (e opcionalmente perfil-aluno.js, certificado-assets.js, certificado-png.js)
 *   2. Ao concluir todas as etapas guiadas, chame:
 *        LabEstrelas.concluirSimulacao('id-da-simulacao', 3, { titulo: '...', etapas: [...], totalAtividades: 9 });
 *   3. Para abrir o certificado PNG da simulação guiada:
 *        LabEstrelas.abrirCertificadoSimulacao('id-da-simulacao', { titulo: '...', etapas: [...], totalAtividades: 9 });
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'lab_minigames_v1';
  var STYLE_ID = 'lab-banco-estrelas-styles';
  var ESCALA_RICA = {
    SIMULACAO_ESTRELAS: 20,
    MULTIPLICADOR_MINIGAME: 5,
    BONUS_INSIGNIA: {
      comum: 10,
      raro: 20,
      lendario: 40,
      mistico: 100
    }
  };

  function gerarEstrelaPixelSVG(tamanho) {
    var tam = typeof tamanho === 'number' && tamanho > 0 ? tamanho : 19;
    var matriz = [
      '.....O.....',
      '....OGO....',
      '....OWO....',
      '.OOOGGGOOO.',
      'OGGWWWWGGGO',
      '.OGGWGGAO..',
      '..OGGAAO...',
      '.OGGOOGGO..',
      '.OGOO.OGO..',
      '.OO.....OO.'
    ];
    var pal = { O: '#451a03', G: '#fbbf24', W: '#fffbeb', A: '#d97706' };
    var rects = '';
    for (var y = 0; y < matriz.length; y++) {
      for (var x = 0; x < matriz[y].length; x++) {
        var ch = matriz[y][x];
        if (ch !== '.') {
          rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + pal[ch] + '"/>';
        }
      }
    }
    var h = Math.round((tam * 10) / 11);
    return '<svg class="mq-px-star cheia" width="' + tam + '" height="' + h + '" viewBox="0 0 11 10" shape-rendering="crispEdges" aria-hidden="true">' + rects + '</svg>';
  }

  function criarEstadoPadrao() {
    return {
      xpTotal: 0,
      estrelasSaldo: 0,
      estrelasGanhasTotal: 0,
      estrelasGastasTotal: 0,
      experimentos: {},
      conquistas: {},
      simulacoesConcluidas: {},
      loja: {
        itensComprados: [],
        equipados: {
          decalqueFoton: null
        },
        historico: []
      }
    };
  }

  function lerDados() {
    var padrao = criarEstadoPadrao();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return padrao;
      var parsed = JSON.parse(raw) || {};
      var merged = Object.assign(padrao, parsed);
      merged.estrelasSaldo = Math.max(0, Math.floor(Number(merged.estrelasSaldo) || 0));
      merged.estrelasGanhasTotal = Math.max(0, Math.floor(Number(merged.estrelasGanhasTotal) || 0));
      merged.estrelasGastasTotal = Math.max(0, Math.floor(Number(merged.estrelasGastasTotal) || 0));
      if (!merged.experimentos || typeof merged.experimentos !== 'object') merged.experimentos = {};
      if (!merged.conquistas || typeof merged.conquistas !== 'object') merged.conquistas = {};
      if (!merged.simulacoesConcluidas || typeof merged.simulacoesConcluidas !== 'object') {
        merged.simulacoesConcluidas = {};
      }
      if (!merged.loja || typeof merged.loja !== 'object') {
        merged.loja = criarEstadoPadrao().loja;
      } else {
        if (!Array.isArray(merged.loja.itensComprados)) merged.loja.itensComprados = [];
        if (!merged.loja.equipados || typeof merged.loja.equipados !== 'object') {
          merged.loja.equipados = { decalqueFoton: null };
        }
        if (!Array.isArray(merged.loja.historico)) merged.loja.historico = [];
      }
      return merged;
    } catch (e) {
      return padrao;
    }
  }

  function salvarDados(dados) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
    } catch (e) {}
  }

  function emitirEvento(nome, detalhe) {
    try {
      global.dispatchEvent(new CustomEvent(nome, { detail: detalhe }));
    } catch (e) {}
  }

  function injetarEstilos() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.mg-top-estrelas {',
      '  display: inline-flex; align-items: center; justify-content: center; gap: 7px;',
      '  padding: 6px 12px; border-radius: 8px;',
      '  border: 1.5px solid var(--ouro-borda, rgba(229,169,60,0.42));',
      '  background: var(--ouro-soft, rgba(229,169,60,0.12));',
      '  color: var(--ouro, #e5a93c);',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.86rem; font-weight: 800; font-variant-numeric: tabular-nums;',
      '  line-height: 1; white-space: nowrap; user-select: none; flex-shrink: 0;',
      '  transition: transform 0.2s ease, box-shadow 0.2s ease;',
      '}',
      '.mg-top-estrelas__ico { display: inline-flex; align-items: center; }',
      '.mg-top-estrelas svg { display: block; flex-shrink: 0; }',
      '.mg-top-estrelas.mg-pop { transform: scale(1.08); box-shadow: 0 0 16px rgba(251,191,36,0.45); }',
      '.sim-estrelas-banner {',
      '  display: flex; align-items: center; gap: 10px;',
      '  margin: 14px 0 4px; padding: 11px 14px; border-radius: 10px;',
      '  border: 1px solid var(--ouro-borda, rgba(229,169,60,0.36));',
      '  background: var(--ouro-soft, rgba(229,169,60,0.12));',
      '  color: var(--txt, #f1efe9); font-size: 0.86rem; line-height: 1.45;',
      '}',
      '.sim-estrelas-banner__ico { color: var(--ouro, #e5a93c); display: inline-flex; flex-shrink: 0; }',
      '.sim-estrelas-banner__ico svg { display: block; flex-shrink: 0; }',
      '.sim-estrelas-banner strong { color: var(--ouro, #e5a93c); font-family: "JetBrains Mono", ui-monospace, monospace; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function iconeEstrela(tamanho) {
    var s = tamanho || 19;
    if (global.MapaQuantico && typeof global.MapaQuantico.pixelStarSVG === 'function') {
      return global.MapaQuantico.pixelStarSVG(true, s);
    }
    return gerarEstrelaPixelSVG(s);
  }

  function atualizarBadge(pulsar) {
    injetarEstilos();
    var saldo = lerDados().estrelasSaldo;
    var badge = document.getElementById('mg-banco-estrelas');

    if (!badge) {
      var containerAcoes = document.querySelector('.topbar__acoes');
      var btnTema = document.getElementById('btn-tema') || document.getElementById('btnTema');
      var topbarInner = document.querySelector('.topbar__inner');

      if (!containerAcoes && !topbarInner) return;

      badge = document.createElement('div');
      badge.id = 'mg-banco-estrelas';
      badge.className = 'mg-top-estrelas';
      badge.setAttribute('title', 'Estrelas acumuladas nos jogos e simulações guiadas');
      badge.setAttribute('aria-label', 'Saldo de estrelas: ' + saldo);
      badge.innerHTML =
        '<span class="mg-top-estrelas__ico">' + iconeEstrela(19) + '</span>' +
        '<span id="mg-banco-estrelas-val">' + saldo + '</span>';

      if (containerAcoes) {
        containerAcoes.insertBefore(badge, containerAcoes.firstChild);
      } else if (btnTema && btnTema.parentNode === topbarInner) {
        topbarInner.insertBefore(badge, btnTema);
      } else {
        topbarInner.appendChild(badge);
      }
    } else {
      var valEl = badge.querySelector('#mg-banco-estrelas-val');
      if (valEl) valEl.textContent = saldo;
      badge.setAttribute('aria-label', 'Saldo de estrelas: ' + saldo);
    }

    if (pulsar) {
      badge.classList.remove('mg-pop');
      void badge.offsetWidth;
      badge.classList.add('mg-pop');
      setTimeout(function () {
        if (badge) badge.classList.remove('mg-pop');
      }, 450);
    }
  }

  function obterSaldo() {
    return lerDados().estrelasSaldo;
  }

  function adicionar(qtd, origem) {
    var n = Math.max(0, Math.floor(Number(qtd) || 0));
    if (n <= 0) return obterSaldo();
    var dados = lerDados();
    dados.estrelasSaldo += n;
    dados.estrelasGanhasTotal += n;
    salvarDados(dados);
    atualizarBadge(true);
    emitirEvento('lab-estrelas-alterado', {
      saldo: dados.estrelasSaldo,
      delta: n,
      origem: origem || 'geral'
    });
    return dados.estrelasSaldo;
  }

  function gastar(qtd, motivo) {
    var n = Math.max(0, Math.floor(Number(qtd) || 0));
    if (n <= 0) return true;
    var dados = lerDados();
    if (dados.estrelasSaldo < n) return false;
    dados.estrelasSaldo -= n;
    dados.estrelasGastasTotal += n;
    salvarDados(dados);
    atualizarBadge(false);
    emitirEvento('lab-estrelas-alterado', {
      saldo: dados.estrelasSaldo,
      delta: -n,
      origem: motivo || 'gasto'
    });
    return true;
  }

  function simulacaoConcluida(simId) {
    if (!simId) return false;
    var dados = lerDados();
    return Boolean(dados.simulacoesConcluidas && dados.simulacoesConcluidas[simId]);
  }

  function normalizarMetaSimulacao(meta) {
    if (!meta || typeof meta !== 'object') return null;
    var out = {};
    if (meta.titulo) out.titulo = String(meta.titulo);
    if (meta.totalEtapas != null) out.totalEtapas = Number(meta.totalEtapas) || 0;
    if (meta.totalAtividades != null) out.totalAtividades = Number(meta.totalAtividades) || 0;
    if (Array.isArray(meta.etapas) && meta.etapas.length) {
      out.etapas = meta.etapas.slice(0, 6).map(function (e, i) {
        if (typeof e === 'string') return { titulo: e, tag: 'Etapa ' + (i + 1) + ' ✓' };
        return {
          titulo: String((e && e.titulo) || ('Etapa ' + (i + 1))),
          tag: String((e && e.tag) || ('Etapa ' + (i + 1) + ' ✓'))
        };
      });
    }
    return out;
  }

  function concluirSimulacao(simId, qtdEstrelas, meta) {
    var qtdInformada = Math.floor(Number(qtdEstrelas) || 0);
    var n = qtdInformada > 3 ? qtdInformada : ESCALA_RICA.SIMULACAO_ESTRELAS;
    var estrelasVisuais = qtdInformada >= 1 && qtdInformada <= 3 ? qtdInformada : 3;
    var dados = lerDados();
    if (!simId) {
      return { concedido: false, jaConcluida: false, ganhas: 0, saldo: dados.estrelasSaldo };
    }
    var metaNorm = normalizarMetaSimulacao(meta);
    var agora = new Date().toISOString();

    if (dados.simulacoesConcluidas[simId]) {
      if (metaNorm) {
        dados.simulacoesConcluidas[simId] = Object.assign({}, dados.simulacoesConcluidas[simId], metaNorm, {
          ultimaConclusaoEm: agora
        });
        salvarDados(dados);
        if (global.LabPerfil && typeof global.LabPerfil.salvarSnapshotAtual === 'function') {
          global.LabPerfil.salvarSnapshotAtual();
        }
      }
      atualizarBadge(false);
      return {
        concedido: false,
        jaConcluida: true,
        ganhas: 0,
        saldo: dados.estrelasSaldo
      };
    }

    dados.simulacoesConcluidas[simId] = Object.assign({
      estrelas: n,
      estrelasVisuais: estrelasVisuais,
      concluidaEm: agora
    }, metaNorm || {});
    dados.estrelasSaldo += n;
    dados.estrelasGanhasTotal += n;
    salvarDados(dados);
    if (global.LabPerfil && typeof global.LabPerfil.salvarSnapshotAtual === 'function') {
      global.LabPerfil.salvarSnapshotAtual();
    }
    atualizarBadge(true);
    emitirEvento('lab-estrelas-alterado', {
      saldo: dados.estrelasSaldo,
      delta: n,
      origem: 'simulacao:' + simId
    });

    return {
      concedido: true,
      jaConcluida: false,
      ganhas: n,
      saldo: dados.estrelasSaldo
    };
  }

  function prefixoRaizRelativo() {
    var path = (global.location && global.location.pathname) ? global.location.pathname.replace(/\\/g, '/') : '';
    if (path.indexOf('/simula') !== -1 || path.indexOf('/simulacoes') !== -1 || path.indexOf('simula%C3%A7') !== -1) {
      return '../../';
    }
    return '';
  }

  function garantirScriptsCertificado(callback) {
    if (global.LabCertificado && global.LAB_CERT_ASSETS) {
      callback();
      return;
    }
    var pref = prefixoRaizRelativo();
    var fila = [];
    if (!global.LAB_CERT_ASSETS) fila.push(pref + 'certificado-assets.js');
    if (!global.LabCertificado) fila.push(pref + 'certificado-png.js');
    function proximo() {
      if (!fila.length) { callback(); return; }
      var s = document.createElement('script');
      s.src = fila.shift();
      s.onload = proximo;
      s.onerror = proximo;
      document.head.appendChild(s);
    }
    proximo();
  }

  function abrirCertificadoSimulacao(simId, opcoes) {
    var opts = opcoes || {};
    var dados = lerDados();
    var reg = (dados.simulacoesConcluidas && simId && dados.simulacoesConcluidas[simId]) || {};
    var estrelas = Number(opts.estrelas != null ? opts.estrelas : (reg.estrelas || ESCALA_RICA.SIMULACAO_ESTRELAS)) || ESCALA_RICA.SIMULACAO_ESTRELAS;
    var estrelasVisuais = Number(reg.estrelasVisuais || (estrelas <= 3 ? estrelas : 3)) || 3;

    var insigniaSim = null;
    var temaMatch = null;
    if (global.LabInsignias && Array.isArray(global.LabInsignias.TEMAS)) {
      temaMatch = global.LabInsignias.TEMAS.find(function (t) {
        return t.id === simId || (Array.isArray(t.simIds) && t.simIds.indexOf(simId) !== -1);
      }) || null;
      if (temaMatch && typeof global.LabInsignias.listarCatalogoCompleto === 'function') {
        var cat = global.LabInsignias.listarCatalogoCompleto();
        insigniaSim = cat.find(function (i) { return i.id === temaMatch.id + '_sim'; }) || null;
      }
    }

    var titulo = opts.titulo || reg.titulo || (temaMatch ? temaMatch.nome : 'Simulação Guiada');
    var etapasRaw = Array.isArray(opts.etapas) && opts.etapas.length
      ? opts.etapas
      : (Array.isArray(reg.etapas) && reg.etapas.length ? reg.etapas : []);
    var itens = etapasRaw.slice(0, 6).map(function (e, i) {
      if (typeof e === 'string') return { titulo: e, tag: 'Etapa ' + (i + 1) + ' ✓' };
      return {
        titulo: String((e && e.titulo) || ('Etapa ' + (i + 1))),
        tag: String((e && e.tag) || ('Etapa ' + (i + 1) + ' ✓'))
      };
    });

    var totalEtapas = Number(opts.totalEtapas || reg.totalEtapas || itens.length) || itens.length;
    var totalAtividades = Number(opts.totalAtividades || reg.totalAtividades || 0) || 0;
    var valorRoteiro = totalAtividades > 0
      ? (totalAtividades + ' atividades')
      : (totalEtapas > 0 ? (totalEtapas + (totalEtapas === 1 ? ' etapa' : ' etapas')) : 'Concluído');
    var contagemTexto = totalEtapas > 0 && totalAtividades > 0
      ? (totalEtapas + ' etapas • ' + totalAtividades + ' atividades concluídas')
      : (itens.length > 0 ? (itens.length + (itens.length === 1 ? ' etapa concluída' : ' etapas concluídas')) : 'Roteiro concluído');

    var nomeInsignia = opts.nomeInsignia || (insigniaSim ? insigniaSim.nome : 'Explorador(a) Experimental');
    var insigniaId = opts.insigniaId !== undefined ? opts.insigniaId : (insigniaSim ? insigniaSim.id : null);

    garantirScriptsCertificado(function () {
      if (!global.LabCertificado || typeof global.LabCertificado.abrirModal !== 'function') return;
      global.LabCertificado.abrirModal({
        tipo: 'simulacao',
        id: simId || 'simulacao',
        insigniaId: insigniaId,
        selo: 'CERTIFICADO DE SIMULAÇÃO GUIADA',
        frase: 'concluiu a simulação guiada',
        tituloAtividade: titulo,
        metricas: [
          { label: 'ROTEIRO EXPERIMENTAL', valor: valorRoteiro, destaque: 'azul' },
          { label: 'ESTRELAS GANHAS', estrelasGanhas: estrelasVisuais, estrelasTotal: 3, valor: '+' + estrelas + ' ★', destaque: 'ouro' },
          { label: 'INSÍGNIA DO MURAL', valor: nomeInsignia, insigniaId: insigniaId, destaque: 'ouro', serif: true }
        ],
        tituloResumo: 'ETAPAS DO ROTEIRO EXPERIMENTAL',
        contagemTexto: contagemTexto,
        itens: itens,
        dataIso: opts.dataIso || reg.ultimaConclusaoEm || reg.concluidaEm,
        expressaoFoton: 'eureka'
      });
    });
  }

  /* ==================== BASE PARA A LOJA DE DECALQUES DO PROF. FÓTON ==================== */
  function possuiItem(itemId) {
    if (!itemId) return false;
    var dados = lerDados();
    return dados.loja.itensComprados.indexOf(itemId) !== -1;
  }

  function comprarItem(itemId, custo) {
    var preco = Math.max(0, Math.floor(Number(custo) || 0));
    var dados = lerDados();
    if (!itemId) return { ok: false, motivo: 'item-invalido', saldo: dados.estrelasSaldo };
    if (dados.loja.itensComprados.indexOf(itemId) !== -1) {
      return { ok: false, motivo: 'ja-possui', saldo: dados.estrelasSaldo };
    }
    if (dados.estrelasSaldo < preco) {
      return { ok: false, motivo: 'saldo-insuficiente', saldo: dados.estrelasSaldo };
    }

    dados.estrelasSaldo -= preco;
    dados.estrelasGastasTotal += preco;
    dados.loja.itensComprados.push(itemId);
    dados.loja.historico.push({
      itemId: itemId,
      custo: preco,
      data: new Date().toISOString()
    });
    salvarDados(dados);
    atualizarBadge(false);
    emitirEvento('lab-estrelas-alterado', {
      saldo: dados.estrelasSaldo,
      delta: -preco,
      origem: 'loja:' + itemId
    });
    return { ok: true, motivo: 'comprado', saldo: dados.estrelasSaldo };
  }

  function equiparDecalque(itemId) {
    var dados = lerDados();
    if (itemId !== null && dados.loja.itensComprados.indexOf(itemId) === -1) {
      return false;
    }
    dados.loja.equipados.decalqueFoton = itemId || null;
    salvarDados(dados);
    emitirEvento('lab-decalque-alterado', { decalqueFoton: dados.loja.equipados.decalqueFoton });
    return true;
  }

  function obterDecalqueEquipado() {
    return lerDados().loja.equipados.decalqueFoton || null;
  }

  function montarBannerConclusaoHTML(resultado) {
    if (!resultado) return '';
    var texto = resultado.concedido
      ? '<strong>+' + resultado.ganhas + ' estrelas</strong> adicionadas ao seu banco! Saldo total: <strong>' + resultado.saldo + '</strong>.'
      : 'Você já resgatou as <strong>' + ESCALA_RICA.SIMULACAO_ESTRELAS + ' estrelas</strong> desta simulação guiada. Saldo atual: <strong>' + resultado.saldo + '</strong>.';
    return (
      '<div class="sim-estrelas-banner" role="status">' +
      '  <span class="sim-estrelas-banner__ico">' + iconeEstrela(20) + '</span>' +
      '  <span>' + texto + '</span>' +
      '</div>'
    );
  }

  global.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) {
      atualizarBadge(false);
      emitirEvento('lab-estrelas-alterado', { saldo: obterSaldo(), delta: 0, origem: 'storage' });
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { atualizarBadge(false); });
  } else {
    atualizarBadge(false);
  }

  global.LabEstrelas = {
    STORAGE_KEY: STORAGE_KEY,
    ESCALA_RICA: ESCALA_RICA,
    obterDados: lerDados,
    obterSaldo: obterSaldo,
    adicionar: adicionar,
    gastar: gastar,
    simulacaoConcluida: simulacaoConcluida,
    concluirSimulacao: concluirSimulacao,
    abrirCertificadoSimulacao: abrirCertificadoSimulacao,
    possuiItem: possuiItem,
    comprarItem: comprarItem,
    equiparDecalque: equiparDecalque,
    obterDecalqueEquipado: obterDecalqueEquipado,
    atualizarBadge: atualizarBadge,
    iconeEstrela: iconeEstrela,
    montarBannerConclusaoHTML: montarBannerConclusaoHTML
  };
})(window);
