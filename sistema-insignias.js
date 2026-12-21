/**
 * sistema-insignias.js
 * Sistema oficial e editável de insígnias do
 * Laboratório Virtual de Estrutura da Matéria (FCT Unesp · Presidente Prudente).
 *
 * COMO ADICIONAR NOVOS EXPERIMENTOS E JOGOS NO FUTURO (+3 previstos):
 *   1. Na lista TEMAS abaixo, edite um dos slots com `ativo: false` (ou adicione um novo objeto),
 *      preenchendo `id`, `simIds`, `jogoIds`, `nome`, `icone` e os títulos/falas.
 *   2. Mude `ativo: false` para `ativo: true`.
 *   3. Automaticamente o sistema passa a gerar:
 *        - 2 insígnias Comuns (Simulação Guiada + Minigame)
 *        - 1 insígnia Rara (ao concluir os 2 modos do tema)
 *        - Atualização automática do requisito da insígnia Mística (100% dos temas ativos).
 *
 * INTEGRAÇÃO COM O SITE:
 *   - Simulações guiadas: basta carregar `banco-estrelas.js` e `sistema-insignias.js`.
 *     Quando `LabEstrelas.concluirSimulacao(simId, 3)` é chamado, este módulo detecta
 *     o evento `lab-estrelas-alterado` automaticamente e entrega as insígnias pelo Prof. Fóton.
 *   - Minigames: integrado ao `motor-minigame.js` via `LabInsignias.registrarJogo(cfg.id, metricas)`.
 *   - Certificado PNG: use `LabInsignias.obterResumoParaCertificado()` e
 *     `LabInsignias.desenharFaixaNoCanvas(ctx, opcoes)`.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = (global.LabEstrelas && global.LabEstrelas.STORAGE_KEY) || 'lab_minigames_v1';
  var MODAL_STYLE_ID = 'lab-insignias-modal-styles';

  /* ==========================================================================
     1. CATÁLOGO EDITÁVEL DE TEMAS (6 ATIVOS + 3 SLOTS RESERVADOS)
     ========================================================================== */
  var TEMAS = [
    {
      id: 'thomson',
      cod: '01',
      ativo: true,
      nome: 'Tubo de Thomson',
      icone: 'thomson',
      simIds: ['deflexao-eletrons-campos', 'thomson'],
      jogoIds: ['thomson', 'deflexao-eletrons-campos'],
      simNome: 'Explorador do Feixe Catódico',
      simFala: 'Excelente ajuste nos campos do tubo! Você reproduziu a descoberta do elétron.',
      jogoNome: 'Mestre da Deflexão',
      jogoFala: 'Ótimo reflexo e raciocínio físico no minigame do Tubo de Thomson!',
      raroNome: 'Domínio de Thomson',
      raroFala: 'Teoria, prática e desafio concluídos! Você forjou o medalhão Raro de Thomson.'
    },
    {
      id: 'filtro-wien',
      cod: '02',
      ativo: true,
      nome: 'Filtro de Wien',
      icone: 'wien',
      simIds: ['filtro-wien-carga-especifica', 'filtro-wien'],
      jogoIds: ['filtro-wien', 'filtro-wien-carga-especifica'],
      simNome: 'Calibrador de Velocidades',
      simFala: 'Campos elétrico e magnético equilibrados com precisão cirúrgica!',
      jogoNome: 'Seletor de Feixes',
      jogoFala: 'Nenhuma partícula fora da velocidade v = E/B escapou de você!',
      raroNome: 'Domínio de Wien',
      raroFala: 'Simulação e jogo de Wien completos! Equilíbrio perfeito entre E e B.'
    },
    {
      id: 'carga-especifica',
      cod: '03',
      ativo: true,
      nome: 'Carga Específica (e/m)',
      icone: 'carga',
      simIds: ['carga-especifica-eletron', 'carga-especifica'],
      jogoIds: ['carga-especifica-eletron', 'carga-especifica'],
      simNome: 'Observador de Órbitas',
      simFala: 'Você determinou a razão e/m observando o raio da órbita magnética!',
      jogoNome: 'Piloto de Helmholtz',
      jogoFala: 'Dominou as bobinas de Helmholtz no modo jogo!',
      raroNome: 'Domínio de e/m',
      raroFala: 'Você dominou completamente o experimento da razão carga-massa!'
    },
    {
      id: 'michelson',
      cod: '04',
      ativo: true,
      nome: 'Interferômetro de Michelson',
      icone: 'michelson',
      simIds: ['interferometro-michelson', 'michelson'],
      jogoIds: ['interferometro-michelson', 'michelson'],
      simNome: 'Caçador de Franjas',
      simFala: 'Interferência construtiva e destrutiva sob controle total!',
      jogoNome: 'Arquiteto da Luz',
      jogoFala: 'Precisão nanométrica na manipulação dos espelhos!',
      raroNome: 'Domínio de Michelson',
      raroFala: 'Interferometria dominada na bancada guiada e no minigame!'
    },
    {
      id: 'planck',
      cod: '05',
      ativo: true,
      nome: 'Constante de Planck',
      icone: 'planck',
      simIds: ['planck', 'constante-planck'],
      jogoIds: ['planck', 'constante-planck'],
      simNome: 'Medidor de Quanta',
      simFala: 'Energia quantizada em pacotes hν — Planck ficaria orgulhoso!',
      jogoNome: 'Guardião de h',
      jogoFala: 'Você atravessou o limiar quântico sem vacilar!',
      raroNome: 'Domínio de Planck',
      raroFala: 'O mundo quântico agora não tem segredos para você!'
    },
    {
      id: 'stefan-boltzmann',
      cod: '06',
      ativo: true,
      nome: 'Stefan-Boltzmann',
      icone: 'stefan',
      simIds: ['lei-stefan-boltzmann', 'stefan-boltzmann'],
      jogoIds: ['lei-stefan-boltzmann', 'stefan-boltzmann'],
      simNome: 'Analista de Corpo Negro',
      simFala: 'A lei da quarta potência da temperatura ficou cristalina!',
      jogoNome: 'Termodinâmico Estelar',
      jogoFala: 'Brilho intenso! Você dominou a radiação térmica no jogo.',
      raroNome: 'Domínio de Stefan-Boltzmann',
      raroFala: 'Radiação térmica dominada da simulação guiada ao minigame!'
    },

    /* ---------------- SLOTS RESERVADOS (+3 EXPERIMENTOS E +3 JOGOS) ----------------
       Para ativar um novo tema no futuro, preencha os campos e altere `ativo: true`. */
    {
      id: 'experimento-futuro-1',
      cod: '07',
      ativo: false,
      nome: 'Experimento Futuro #1',
      icone: 'futuro',
      simIds: ['experimento-futuro-1'],
      jogoIds: ['experimento-futuro-1'],
      simNome: 'Explorador Futuro #1',
      simFala: 'Novo experimento concluído com sucesso!',
      jogoNome: 'Desafiante Futuro #1',
      jogoFala: 'Novo minigame vencido com maestria!',
      raroNome: 'Domínio Futuro #1',
      raroFala: 'Você dominou os dois modos deste novo experimento!'
    },
    {
      id: 'experimento-futuro-2',
      cod: '08',
      ativo: false,
      nome: 'Experimento Futuro #2',
      icone: 'futuro',
      simIds: ['experimento-futuro-2'],
      jogoIds: ['experimento-futuro-2'],
      simNome: 'Explorador Futuro #2',
      simFala: 'Novo experimento concluído com sucesso!',
      jogoNome: 'Desafiante Futuro #2',
      jogoFala: 'Novo minigame vencido com maestria!',
      raroNome: 'Domínio Futuro #2',
      raroFala: 'Você dominou os dois modos deste novo experimento!'
    },
    {
      id: 'experimento-futuro-3',
      cod: '09',
      ativo: false,
      nome: 'Experimento Futuro #3',
      icone: 'futuro',
      simIds: ['experimento-futuro-3'],
      jogoIds: ['experimento-futuro-3'],
      simNome: 'Explorador Futuro #3',
      simFala: 'Novo experimento concluído com sucesso!',
      jogoNome: 'Desafiante Futuro #3',
      jogoFala: 'Novo minigame vencido com maestria!',
      raroNome: 'Domínio Futuro #3',
      raroFala: 'Você dominou os dois modos deste novo experimento!'
    }
  ];

  /* ==========================================================================
     2. CATÁLOGO EDITÁVEL DE INSÍGNIAS LENDÁRIAS
     ========================================================================== */
  var LENDARIAS = [
    {
      id: 'lend_precisao',
      cod: 'RELÍQUIA · L-01',
      nome: 'Precisão Absoluta',
      tema: 'Maestria Experimental',
      icone: 'alvo',
      requisito: 'Conclua qualquer minigame sem cometer nenhum erro (100% de precisão).',
      falaFoton: 'Nem um único desvio experimental! Rigor científico digno de publicação.',
      condicao: function (dados, ctx) {
        if (ctx && ctx.venceu && ctx.semErros) return true;
        var exps = dados.experimentos || {};
        return Object.keys(exps).some(function (k) {
          var e = exps[k];
          return e && (e.insigniaNivel === 'ouro' || e.semErros === true);
        });
      }
    },
    {
      id: 'lend_combo',
      cod: 'RELÍQUIA · L-02',
      nome: 'Reação em Cadeia',
      tema: 'Cascata Quântica',
      icone: 'raio',
      requisito: 'Atinja uma sequência (combo) de 8 ou mais acertos seguidos em qualquer jogo.',
      falaFoton: 'Uma cascata perfeita de acertos consecutivos! Energia pura!',
      condicao: function (dados, ctx) {
        if (ctx && Number(ctx.melhorCombo || 0) >= 8) return true;
        var exps = dados.experimentos || {};
        return Object.keys(exps).some(function (k) {
          return Number((exps[k] && exps[k].melhorCombo) || 0) >= 8;
        });
      }
    },
    {
      id: 'lend_trinca',
      cod: 'RELÍQUIA · L-03',
      nome: 'Maratonista Quântico',
      tema: 'Domínio Triplo',
      icone: 'trinca',
      requisito: 'Conquiste 3 insígnias Raras diferentes (simulação + jogo de 3 temas).',
      falaFoton: 'Três áreas da Física Moderna dominadas por completo!',
      condicao: function (dados) {
        var rarasConcluidas = 0;
        obterTemasAtivos().forEach(function (t) {
          if (temaSimConcluida(dados, t) && temaJogoConcluido(dados, t)) {
            rarasConcluidas++;
          }
        });
        return rarasConcluidas >= 3;
      }
    },
    {
      id: 'lend_estrelas',
      cod: 'RELÍQUIA · L-04',
      nome: 'Colecionador de Fótons',
      tema: 'Espectro Completo',
      icone: 'estrela',
      requisito: 'Acumule 30 ou mais estrelas no banco total do laboratório.',
      falaFoton: 'Seu banco de estrelas brilha como um espectro de emissão completo!',
      condicao: function (dados) {
        var ganhas = Math.max(Number(dados.estrelasGanhasTotal) || 0, Number(dados.estrelasSaldo) || 0);
        return ganhas >= 30;
      }
    },
    {
      id: 'lend_dupla',
      cod: 'RELÍQUIA · L-05',
      nome: 'Teórico & Experimental',
      tema: 'Dupla Jornada',
      icone: 'dupla',
      requisito: 'Conclua pelo menos 4 simulações guiadas e 4 minigames diferentes.',
      falaFoton: 'Você une a bancada experimental com o raciocínio rápido dos desafios!',
      condicao: function (dados) {
        var sims = 0;
        var jogos = 0;
        obterTemasAtivos().forEach(function (t) {
          if (temaSimConcluida(dados, t)) sims++;
          if (temaJogoConcluido(dados, t)) jogos++;
        });
        return sims >= 4 && jogos >= 4;
      }
    },
    {
      id: 'lend_gabarito',
      cod: 'RELÍQUIA · L-06',
      nome: 'Mestre das Três Estrelas',
      tema: 'Nota Máxima',
      icone: 'coroa',
      requisito: 'Conquiste nota máxima (3 estrelas em todas as fases) em 2 minigames diferentes.',
      falaFoton: 'Desempenho impecável em dois jogos inteiros! Verdadeiro mestre do laboratório.',
      condicao: function (dados) {
        var jogosGabaritados = 0;
        obterTemasAtivos().forEach(function (t) {
          var reg = obterRegistroJogoTema(dados, t);
          if (!reg || !reg.estrelasPorMundo) return;
          var mundos = Object.keys(reg.estrelasPorMundo);
          if (mundos.length >= 3 && mundos.every(function (m) { return Number(reg.estrelasPorMundo[m]) >= 3; })) {
            jogosGabaritados++;
          }
        });
        return jogosGabaritados >= 2;
      }
    }
  ];

  var INSIGNIA_MISTICA = {
    id: 'mistico_foton_supremo',
    cod: 'ACERVO · Ω-01',
    nome: 'Fóton Supremo da Estrutura da Matéria',
    tema: 'Honraria Máxima · Coleção Completa',
    raridade: 'mistico',
    icone: 'mistico',
    requisito: 'Conclua TODAS as simulações guiadas e TODOS os minigames ativos do laboratório.',
    falaFoton: 'Inacreditável! Você dominou cada experimento e cada desafio do nosso laboratório. Esta é a honraria máxima do Museu Quântico!'
  };

  /* ==========================================================================
     3. ÍCONES VETORIAIS (SVG INLINE — OFFLINE & PRONTOS PARA <canvas>)
     ========================================================================== */
  var ICONES_FISICA = {
    thomson:
      '<line x1="22" y1="50" x2="78" y2="50" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.45"/>' +
      '<rect x="38" y="31" width="24" height="4" rx="2" fill="currentColor" opacity="0.85"/>' +
      '<rect x="38" y="65" width="24" height="4" rx="2" fill="currentColor" opacity="0.85"/>' +
      '<path d="M22 50 Q48 50 76 34" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="76" cy="34" r="4" fill="currentColor"/>',
    wien:
      '<rect x="34" y="29" width="32" height="4" rx="2" fill="currentColor" opacity="0.85"/>' +
      '<rect x="34" y="67" width="32" height="4" rx="2" fill="currentColor" opacity="0.85"/>' +
      '<line x1="22" y1="50" x2="78" y2="50" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M40 50 Q55 50 73 37" fill="none" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3 3" opacity="0.55"/>' +
      '<path d="M40 50 Q55 50 73 63" fill="none" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3 3" opacity="0.55"/>' +
      '<circle cx="50" cy="50" r="4.2" fill="currentColor"/>',
    carga:
      '<circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="5 3" opacity="0.55"/>' +
      '<circle cx="50" cy="50" r="14" fill="none" stroke="currentColor" stroke-width="3"/>' +
      '<circle cx="64" cy="50" r="4.5" fill="currentColor"/>' +
      '<line x1="46" y1="50" x2="54" y2="50" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    michelson:
      '<line x1="41" y1="59" x2="59" y2="41" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' +
      '<line x1="23" y1="50" x2="77" y2="50" stroke="currentColor" stroke-width="2.5"/>' +
      '<line x1="50" y1="23" x2="50" y2="77" stroke="currentColor" stroke-width="2.5"/>' +
      '<line x1="77" y1="42" x2="77" y2="58" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' +
      '<line x1="42" y1="23" x2="58" y2="23" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
    planck:
      '<path d="M22 50 Q29 34 36 50 T50 50 T64 50 T78 50" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
      '<line x1="30" y1="30" x2="70" y2="30" stroke="currentColor" stroke-width="2" opacity="0.55"/>' +
      '<line x1="30" y1="70" x2="70" y2="70" stroke="currentColor" stroke-width="2" opacity="0.55"/>' +
      '<circle cx="78" cy="50" r="3.6" fill="currentColor"/>',
    stefan:
      '<path d="M24 70 L24 30 M24 70 L76 70" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>' +
      '<path d="M26 68 Q40 24 52 46 T74 66" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="43" cy="37" r="3.5" fill="currentColor"/>',
    alvo:
      '<circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" stroke-width="2.5"/>' +
      '<circle cx="50" cy="50" r="12" fill="none" stroke="currentColor" stroke-width="2.5"/>' +
      '<circle cx="50" cy="50" r="4.5" fill="currentColor"/>' +
      '<line x1="50" y1="22" x2="50" y2="32" stroke="currentColor" stroke-width="2.2"/>' +
      '<line x1="50" y1="68" x2="50" y2="78" stroke="currentColor" stroke-width="2.2"/>',
    raio:
      '<path d="M54 22 L33 53 H49 L45 78 L67 46 H51 Z" fill="currentColor"/>',
    trinca:
      '<polygon points="50,23 58,41 77,43 62,55 66,74 50,64 34,74 38,55 23,43 42,41" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="51" r="6" fill="currentColor"/>',
    estrela:
      '<path d="M50 23 L56 41 L75 41 L60 52 L66 71 L50 59 L34 71 L40 52 L25 41 L44 41 Z" fill="currentColor"/>',
    dupla:
      '<circle cx="40" cy="50" r="14" fill="none" stroke="currentColor" stroke-width="2.8"/>' +
      '<circle cx="60" cy="50" r="14" fill="none" stroke="currentColor" stroke-width="2.8"/>' +
      '<circle cx="50" cy="50" r="4" fill="currentColor"/>',
    coroa:
      '<path d="M25 65 L29 36 L42 49 L50 30 L58 49 L71 36 L75 65 Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
      '<line x1="25" y1="71" x2="75" y2="71" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    mistico:
      '<ellipse cx="50" cy="50" rx="28" ry="11" fill="none" stroke="currentColor" stroke-width="2.5" transform="rotate(0 50 50)"/>' +
      '<ellipse cx="50" cy="50" rx="28" ry="11" fill="none" stroke="currentColor" stroke-width="2.5" transform="rotate(60 50 50)"/>' +
      '<ellipse cx="50" cy="50" rx="28" ry="11" fill="none" stroke="currentColor" stroke-width="2.5" transform="rotate(120 50 50)"/>' +
      '<circle cx="50" cy="50" r="7" fill="currentColor"/>',
    futuro:
      '<circle cx="50" cy="50" r="19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="5 5"/>' +
      '<line x1="50" y1="40" x2="50" y2="60" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>' +
      '<line x1="40" y1="50" x2="60" y2="50" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'
  };

  var svgUid = 0;

  function gerarBrasaoSVG(raridade, iconeKey, subtipo, tamanho) {
    svgUid += 1;
    var uid = 'li' + svgUid;
    var icone = ICONES_FISICA[iconeKey] || ICONES_FISICA.thomson;

    if (raridade === 'comum') {
      var sC = tamanho || 102;
      var tagModo = subtipo === 'jogo' ? 'JOGO' : 'SIM';
      return (
        '<svg viewBox="0 0 100 100" width="' + sC + '" height="' + sC + '">' +
        '<defs>' +
        '<linearGradient id="' + uid + 'g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#1e3a5f"/><stop offset="100%" stop-color="#0f172a"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + 'b" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#3b82f6"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<polygon points="50,5 89,27.5 89,72.5 50,95 11,72.5 11,27.5" fill="url(#' + uid + 'g)" stroke="url(#' + uid + 'b)" stroke-width="3.5"/>' +
        '<polygon points="50,11 83,30 83,70 50,89 17,70 17,30" fill="none" stroke="#6cb4ee" stroke-width="1" opacity="0.45"/>' +
        '<g color="#93c5fd" transform="translate(0,-2) scale(0.9)" transform-origin="50 50">' + icone + '</g>' +
        '<rect x="33" y="76" width="34" height="12" rx="6" fill="#0f172a" stroke="#6cb4ee" stroke-width="1.2"/>' +
        '<text x="50" y="84.5" text-anchor="middle" fill="#bae6fd" font-family="JetBrains Mono, Consolas, monospace" font-size="7.2" font-weight="700">' + tagModo + '</text>' +
        '</svg>'
      );
    }

    if (raridade === 'raro') {
      var sR = tamanho || 104;
      return (
        '<svg viewBox="0 0 100 100" width="' + sR + '" height="' + sR + '">' +
        '<defs>' +
        '<linearGradient id="' + uid + 'g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#4e2d08"/><stop offset="55%" stop-color="#251607"/><stop offset="100%" stop-color="#120b04"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + 'b" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#e5a93c"/><stop offset="100%" stop-color="#b46918"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<polygon points="50,4 78,13 94,38 89,69 67,91 33,91 11,69 6,38 22,13" fill="url(#' + uid + 'g)" stroke="url(#' + uid + 'b)" stroke-width="4"/>' +
        '<circle cx="50" cy="50" r="35" fill="none" stroke="#fde68a" stroke-width="1.2" stroke-dasharray="3 2.5" opacity="0.72"/>' +
        '<g color="#fde68a" transform="scale(0.88)" transform-origin="50 50">' + icone + '</g>' +
        '<circle cx="50" cy="12" r="3.2" fill="#fef08a"/>' +
        '<circle cx="50" cy="88" r="3.2" fill="#e5a93c"/>' +
        '</svg>'
      );
    }

    if (raridade === 'lendario') {
      var sL = tamanho || 110;
      return (
        '<svg viewBox="0 0 100 100" width="' + sL + '" height="' + sL + '">' +
        '<defs>' +
        '<linearGradient id="' + uid + 'g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#4c1d95"/><stop offset="55%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#0f172a"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + 'b" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#f472b6"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<path d="M50 5 L88 20 L82 63 C79 77 65 89 50 95 C35 89 21 77 18 63 L12 20 Z" fill="url(#' + uid + 'g)" stroke="url(#' + uid + 'b)" stroke-width="4.2" stroke-linejoin="round"/>' +
        '<path d="M50 12 L81 24 L76 61 C73 72 62 82 50 87 C38 82 27 72 24 61 L19 24 Z" fill="none" stroke="#f5d0fe" stroke-width="1.1" opacity="0.5"/>' +
        '<g color="#fae8ff" transform="translate(0,2) scale(0.84)" transform-origin="50 50">' + icone + '</g>' +
        '<polygon points="50,12 52.2,16.8 57.5,17.2 53.5,20.6 54.8,25.6 50,22.8 45.2,25.6 46.5,20.6 42.5,17.2 47.8,16.8" fill="#fde047"/>' +
        '</svg>'
      );
    }

    if (raridade === 'mistico') {
      var sM = tamanho || 142;
      return (
        '<svg viewBox="0 0 110 110" width="' + sM + '" height="' + sM + '">' +
        '<defs>' +
        '<radialGradient id="' + uid + 'bg" cx="50%" cy="50%" r="54%">' +
        '<stop offset="0%" stop-color="#115e59"/><stop offset="55%" stop-color="#2e1065"/><stop offset="100%" stop-color="#090d16"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + uid + 'ring" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#38f2d4"/><stop offset="35%" stop-color="#c084fc"/><stop offset="70%" stop-color="#fde047"/><stop offset="100%" stop-color="#38f2d4"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<polygon points="55,6 97,30 97,80 55,104 13,80 13,30" fill="url(#' + uid + 'bg)" stroke="url(#' + uid + 'ring)" stroke-width="4.5"/>' +
        '<circle cx="55" cy="55" r="37" fill="none" stroke="url(#' + uid + 'ring)" stroke-width="1.6" opacity="0.82"/>' +
        '<g color="#99f6e4" transform="translate(5,5)">' + icone + '</g>' +
        '<circle cx="55" cy="13" r="3.6" fill="#fde047"/>' +
        '<circle cx="91" cy="34" r="3.2" fill="#38f2d4"/>' +
        '<circle cx="91" cy="76" r="3.2" fill="#c084fc"/>' +
        '<circle cx="55" cy="97" r="3.6" fill="#fde047"/>' +
        '<circle cx="19" cy="76" r="3.2" fill="#38f2d4"/>' +
        '<circle cx="19" cy="34" r="3.2" fill="#c084fc"/>' +
        '</svg>'
      );
    }

    var sF = tamanho || 100;
    return (
      '<svg viewBox="0 0 100 100" width="' + sF + '" height="' + sF + '">' +
      '<polygon points="50,6 88,28 88,72 50,94 12,72 12,28" fill="none" stroke="#64748b" stroke-width="2.4" stroke-dasharray="6 4"/>' +
      '<g color="#64748b">' + ICONES_FISICA.futuro + '</g>' +
      '</svg>'
    );
  }

  /* ==========================================================================
     4. LEITURA/GRAVAÇÃO EM lab_minigames_v1 & MOTOR DE REGRAS
     ========================================================================== */
  function lerDados() {
    if (global.LabEstrelas && typeof global.LabEstrelas.obterDados === 'function') {
      var d = global.LabEstrelas.obterDados();
      if (!d.insignias || typeof d.insignias !== 'object') d.insignias = {};
      return d;
    }
    var padrao = {
      xpTotal: 0,
      estrelasSaldo: 0,
      estrelasGanhasTotal: 0,
      estrelasGastasTotal: 0,
      experimentos: {},
      conquistas: {},
      simulacoesConcluidas: {},
      insignias: {}
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return padrao;
      var parsed = JSON.parse(raw) || {};
      var merged = Object.assign(padrao, parsed);
      if (!merged.experimentos || typeof merged.experimentos !== 'object') merged.experimentos = {};
      if (!merged.simulacoesConcluidas || typeof merged.simulacoesConcluidas !== 'object') merged.simulacoesConcluidas = {};
      if (!merged.insignias || typeof merged.insignias !== 'object') merged.insignias = {};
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

  function obterTemasAtivos() {
    return TEMAS.filter(function (t) { return t.ativo === true; });
  }

  function obterTemasFuturos() {
    return TEMAS.filter(function (t) { return !t.ativo; });
  }

  function encontrarTemaPorId(qualquerId) {
    if (!qualquerId) return null;
    var alvo = String(qualquerId).trim().toLowerCase();
    for (var i = 0; i < TEMAS.length; i++) {
      var t = TEMAS[i];
      if (t.id.toLowerCase() === alvo) return t;
      if (t.simIds && t.simIds.some(function (s) { return s.toLowerCase() === alvo; })) return t;
      if (t.jogoIds && t.jogoIds.some(function (j) { return j.toLowerCase() === alvo; })) return t;
    }
    return null;
  }

  function temaSimConcluida(dados, tema) {
    var sims = dados.simulacoesConcluidas || {};
    var ins = dados.insignias || {};
    if (ins[tema.id + '_sim']) return true;
    return (tema.simIds || [tema.id]).some(function (sid) { return Boolean(sims[sid]); });
  }

  function obterRegistroJogoTema(dados, tema) {
    var exps = dados.experimentos || {};
    var ids = tema.jogoIds || [tema.id];
    for (var i = 0; i < ids.length; i++) {
      if (exps[ids[i]]) return exps[ids[i]];
    }
    return null;
  }

  function temaJogoConcluido(dados, tema) {
    var ins = dados.insignias || {};
    if (ins[tema.id + '_jogo']) return true;
    var reg = obterRegistroJogoTema(dados, tema);
    if (!reg) return false;
    return Boolean(reg.concluido || (reg.insigniaNivel && reg.insigniaNivel !== 'none'));
  }

  function montarCatalogoDinamico() {
    var lista = [];

    // Mística
    lista.push(Object.assign({}, INSIGNIA_MISTICA));

    // Lendárias
    LENDARIAS.forEach(function (l) {
      lista.push({
        id: l.id,
        cod: l.cod,
        nome: l.nome,
        tema: l.tema,
        raridade: 'lendario',
        icone: l.icone,
        requisito: l.requisito,
        falaFoton: l.falaFoton
      });
    });

    // Raras e Comuns (geradas automaticamente a partir dos temas ativos)
    obterTemasAtivos().forEach(function (t) {
      lista.push({
        id: t.id + '_raro',
        cod: 'MEDALHÃO · R-' + t.cod,
        temaId: t.id,
        nome: t.raroNome,
        tema: t.nome + ' · Par Completo',
        raridade: 'raro',
        icone: t.icone,
        requisito: 'Conclua a simulação guiada E o minigame de ' + t.nome + '.',
        falaFoton: t.raroFala
      });
      lista.push({
        id: t.id + '_sim',
        cod: 'EXP-' + t.cod + 'A',
        temaId: t.id,
        nome: t.simNome,
        tema: t.nome,
        raridade: 'comum',
        subtipo: 'sim',
        icone: t.icone,
        requisito: 'Conclua o modo guiado da simulação ' + t.nome + '.',
        falaFoton: t.simFala
      });
      lista.push({
        id: t.id + '_jogo',
        cod: 'EXP-' + t.cod + 'B',
        temaId: t.id,
        nome: t.jogoNome,
        tema: t.nome,
        raridade: 'comum',
        subtipo: 'jogo',
        icone: t.icone,
        requisito: 'Conclua o minigame de ' + t.nome + '.',
        falaFoton: t.jogoFala
      });
    });

    // Slots futuros (+3)
    obterTemasFuturos().forEach(function (t) {
      lista.push({
        id: t.id,
        cod: 'FUTURO · ' + t.cod,
        temaId: t.id,
        nome: t.nome,
        tema: 'Vitrine Reservada · Editável',
        raridade: 'futuro',
        icone: 'futuro',
        requisito: 'Ao ativar este tema no sistema-insignias.js, gera automaticamente +2 Comuns e +1 Rara.'
      });
    });

    return lista;
  }

  function concederSeNova(dados, catalogoPorId, id, origem, novas) {
    if (!dados.insignias[id] && catalogoPorId[id]) {
      var item = catalogoPorId[id];
      var agora = new Date().toISOString();
      dados.insignias[id] = {
        desbloqueadaEm: agora,
        raridade: item.raridade,
        temaId: item.temaId || null,
        origem: origem || 'automatico'
      };
      novas.push(Object.assign({}, item, { desbloqueada: true, desbloqueadaEm: agora }));
    }
  }

  function avaliarTodas(ctx, opcoes) {
    var opts = opcoes || {};
    var dados = lerDados();
    var catalogo = montarCatalogoDinamico();
    var porId = {};
    catalogo.forEach(function (c) { porId[c.id] = c; });

    var novas = [];
    var ativos = obterTemasAtivos();

    // 1. Comuns e Raras de cada tema ativo
    var todosCompletos = ativos.length > 0;
    ativos.forEach(function (t) {
      var simOk = temaSimConcluida(dados, t);
      var jogoOk = temaJogoConcluido(dados, t);
      if (simOk) concederSeNova(dados, porId, t.id + '_sim', 'sim:' + t.id, novas);
      if (jogoOk) concederSeNova(dados, porId, t.id + '_jogo', 'jogo:' + t.id, novas);
      if (simOk && jogoOk) {
        concederSeNova(dados, porId, t.id + '_raro', 'par:' + t.id, novas);
      } else {
        todosCompletos = false;
      }
    });

    // 2. Lendárias
    LENDARIAS.forEach(function (l) {
      if (!dados.insignias[l.id]) {
        try {
          if (l.condicao(dados, ctx || {})) {
            concederSeNova(dados, porId, l.id, 'lendaria', novas);
          }
        } catch (e) {}
      }
    });

    // 3. Mística (100% dos temas ativos concluídos)
    if (todosCompletos) {
      concederSeNova(dados, porId, INSIGNIA_MISTICA.id, 'mistica', novas);
    }

    if (novas.length > 0) {
      salvarDados(dados);
      // Ordena da Comum até a Mística para a fila do Prof. Fóton criar clímax
      var peso = { comum: 1, raro: 2, lendario: 3, mistico: 4 };
      novas.sort(function (a, b) { return (peso[a.raridade] || 0) - (peso[b.raridade] || 0); });

      try {
        global.dispatchEvent(new CustomEvent('lab-insignias-atualizadas', { detail: { novas: novas } }));
      } catch (e) {}

      if (!opts.silencioso) {
        exibirFilaEntrega(novas);
      }
    }

    return novas;
  }

  function registrarSimulacao(simId, opcoes) {
    var tema = encontrarTemaPorId(simId);
    if (tema) {
      var dados = lerDados();
      if (!dados.simulacoesConcluidas[simId]) {
        dados.simulacoesConcluidas[simId] = { estrelas: 3, concluidaEm: new Date().toISOString() };
        salvarDados(dados);
      }
    }
    return avaliarTodas({ tipo: 'simulacao', simId: simId }, opcoes);
  }

  function registrarJogo(jogoId, metricas, opcoes) {
    var m = metricas || {};
    var tema = encontrarTemaPorId(jogoId);
    if (tema && m.venceu) {
      var dados = lerDados();
      var prev = dados.experimentos[jogoId] || {};
      prev.concluido = true;
      if (m.semErros) prev.semErros = true;
      if (m.melhorCombo) prev.melhorCombo = Math.max(Number(prev.melhorCombo) || 0, Number(m.melhorCombo) || 0);
      if (m.estrelasPorMundo) prev.estrelasPorMundo = Object.assign({}, prev.estrelasPorMundo || {}, m.estrelasPorMundo);
      dados.experimentos[jogoId] = prev;
      salvarDados(dados);
    }
    return avaliarTodas(Object.assign({ tipo: 'jogo', jogoId: jogoId }, m), opcoes);
  }

  function listarCatalogoCompleto() {
    var dados = lerDados();
    var salvas = dados.insignias || {};
    return montarCatalogoDinamico().map(function (item) {
      var reg = salvas[item.id];
      return Object.assign({}, item, {
        desbloqueada: Boolean(reg),
        desbloqueadaEm: reg ? reg.desbloqueadaEm : null
      });
    });
  }

  function obterDesbloqueadas() {
    return listarCatalogoCompleto().filter(function (i) {
      return i.raridade !== 'futuro' && i.desbloqueada;
    });
  }

  function obterResumoParaCertificado() {
    var todas = listarCatalogoCompleto().filter(function (i) { return i.raridade !== 'futuro'; });
    var desb = todas.filter(function (i) { return i.desbloqueada; });
    var porRaridade = { comum: 0, raro: 0, lendario: 0, mistico: 0 };
    desb.forEach(function (i) {
      if (porRaridade[i.raridade] !== undefined) porRaridade[i.raridade] += 1;
    });
    return {
      totalAtivas: todas.length,
      totalDesbloqueadas: desb.length,
      percentual: todas.length ? Math.round((desb.length / todas.length) * 100) : 0,
      porRaridade: porRaridade,
      desbloqueadas: desb.map(function (i) {
        return {
          id: i.id,
          cod: i.cod,
          nome: i.nome,
          tema: i.tema,
          raridade: i.raridade,
          desbloqueadaEm: i.desbloqueadaEm,
          svg: gerarBrasaoSVG(i.raridade, i.icone, i.subtipo, 120)
        };
      })
    };
  }

  /* ==========================================================================
     5. CONEXÃO COM FUTURO CERTIFICADO PNG (<canvas>, 100% OFFLINE)
     ========================================================================== */
  function carregarImagemBrasao(insigniaId, tamanho) {
    return new Promise(function (resolve, reject) {
      var item = listarCatalogoCompleto().find(function (i) { return i.id === insigniaId; });
      if (!item) { reject(new Error('Insígnia não encontrada: ' + insigniaId)); return; }

      var holder = document.createElement('div');
      holder.innerHTML = gerarBrasaoSVG(item.raridade, item.icone, item.subtipo, tamanho || 128);
      var svgEl = holder.querySelector('svg');
      if (!svgEl) { reject(new Error('SVG inválido')); return; }

      var xml = new XMLSerializer().serializeToString(svgEl);
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function (err) { reject(err); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    });
  }

  function desenharFaixaNoCanvas(ctx, opcoes) {
    var cfg = Object.assign({
      x: 80,
      y: 820,
      tamanho: 68,
      espacamento: 14,
      maxPorLinha: 12,
      maxTotal: null,
      ordenarPorPrioridade: true
    }, opcoes || {});
    var desb = obterDesbloqueadas().slice();

    // Prioridade oficial na vitrine do certificado: Mística > Lendária > Rara > Comum
    if (cfg.ordenarPorPrioridade !== false) {
      var pesoPrioridade = { mistico: 1, lendario: 2, raro: 3, comum: 4 };
      desb.sort(function (a, b) {
        return (pesoPrioridade[a.raridade] || 99) - (pesoPrioridade[b.raridade] || 99);
      });
    }

    if (cfg.maxTotal && cfg.maxTotal > 0 && desb.length > cfg.maxTotal) {
      desb = desb.slice(0, cfg.maxTotal);
    }

    return Promise.all(desb.map(function (item) {
      return carregarImagemBrasao(item.id, cfg.tamanho * 2).catch(function () { return null; });
    })).then(function (imagens) {
      var desenhadas = 0;
      imagens.forEach(function (img, idx) {
        if (!img) return;
        var col = idx % cfg.maxPorLinha;
        var lin = Math.floor(idx / cfg.maxPorLinha);
        var px = cfg.x + col * (cfg.tamanho + cfg.espacamento);
        var py = cfg.y + lin * (cfg.tamanho + cfg.espacamento);
        ctx.drawImage(img, px, py, cfg.tamanho, cfg.tamanho);
        desenhadas += 1;
      });
      return desenhadas;
    });
  }

  /* ==========================================================================
     6. MODAL DE ENTREGA DO PROF. FÓTON (FILA SEQUENCIAL EM QUALQUER PÁGINA)
     ========================================================================== */
  function caminhoMuralRelativo() {
    var path = (global.location && global.location.pathname) ? global.location.pathname.replace(/\\/g, '/') : '';
    if (path.indexOf('/simula') !== -1 || path.indexOf('/simulacoes') !== -1 || path.indexOf('simula%C3%A7') !== -1) {
      return '../../mural-insignias.html';
    }
    return 'mural-insignias.html';
  }

  function avatarFotonParaEntrega(raridade) {
    var expr = (raridade === 'mistico' || raridade === 'lendario') ? 'eureka' : 'comemorando';
    if (global.ProfFoton && typeof global.ProfFoton.avatarSVG === 'function') {
      return global.ProfFoton.avatarSVG(expr, 60);
    }
    return (
      '<svg width="58" height="58" viewBox="0 0 80 80" aria-hidden="true">' +
      '<circle cx="40" cy="40" r="36" fill="rgba(229,169,60,0.22)"/>' +
      '<ellipse cx="40" cy="40" rx="15" ry="16" fill="#f3c9a6"/>' +
      '<path d="M23 31 C24 19 32 15 40 15 C48 15 56 19 57 31 Z" fill="#1e3a5f"/>' +
      '<circle cx="33" cy="39" r="2" fill="#1f1712"/><circle cx="47" cy="39" r="2" fill="#1f1712"/>' +
      '<path d="M34 48 Q40 54 46 48" fill="none" stroke="#9f4338" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function injetarEstilosModal() {
    if (document.getElementById(MODAL_STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = MODAL_STYLE_ID;
    style.textContent = [
      '@keyframes liModalIn{from{opacity:0;transform:translateY(16px) scale(.95)}to{opacity:1;transform:translateY(0) scale(1)}}',
      '@keyframes liPopBrasao{0%{transform:scale(.5) rotate(-10deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}',
      '@keyframes liFloatMote{0%{transform:translateY(12px) scale(.6);opacity:0}25%{opacity:.9}85%{opacity:.6}100%{transform:translateY(-36px) scale(1.1);opacity:0}}',
      '.li-backdrop{position:fixed;inset:0;background:rgba(4,7,13,.82);backdrop-filter:blur(8px);display:none;place-items:center;z-index:9999;padding:20px;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif}',
      '.li-backdrop.aberto{display:grid}',
      '.li-modal{width:min(470px,100%);background:#121926;color:#f3f0e8;border:1.5px solid rgba(229,169,60,.52);border-radius:22px;padding:24px 22px 20px;text-align:center;position:relative;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.75);animation:liModalIn .28s cubic-bezier(.22,1,.36,1)}',
      '[data-tema="claro"] .li-modal{background:#fbf9f3;color:#18202c}',
      '.li-modal--comum{border-color:rgba(108,180,238,.52)}',
      '.li-modal--lendario{border-color:rgba(192,132,252,.62)}',
      '.li-modal--mistico{border-color:rgba(56,242,212,.68)}',
      '.li-particulas{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}',
      '.li-mote{position:absolute;border-radius:50%;animation:liFloatMote 4.2s ease-in-out infinite}',
      '.li-foton{display:flex;align-items:center;gap:12px;text-align:left;background:rgba(9,13,21,.55);border:1px solid rgba(226,232,240,.12);border-radius:12px;padding:10px 12px;margin-bottom:16px;position:relative;z-index:2}',
      '[data-tema="claro"] .li-foton{background:#f0ebe0;border-color:rgba(24,38,58,.14)}',
      '.li-foton-txt{font-size:.84rem;line-height:1.42}',
      '.li-foton-txt strong{display:block;font-family:"JetBrains Mono",Consolas,monospace;font-size:.7rem;color:#e5a93c;text-transform:uppercase;letter-spacing:.06em;margin-bottom:2px}',
      '.li-pill{display:inline-block;font-family:"JetBrains Mono",Consolas,monospace;font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;padding:3px 10px;border-radius:999px;position:relative;z-index:2}',
      '.li-pill--comum{background:rgba(108,180,238,.14);color:#6cb4ee;border:1px solid rgba(108,180,238,.4)}',
      '.li-pill--raro{background:rgba(229,169,60,.16);color:#e5a93c;border:1px solid rgba(229,169,60,.48)}',
      '.li-pill--lendario{background:rgba(168,85,247,.18);color:#c084fc;border:1px solid rgba(192,132,252,.5)}',
      '.li-pill--mistico{background:rgba(56,242,212,.16);color:#38f2d4;border:1px solid rgba(56,242,212,.55)}',
      '.li-brasao{width:148px;height:148px;margin:10px auto 10px;display:grid;place-items:center;position:relative;z-index:2;animation:liPopBrasao .45s cubic-bezier(.34,1.56,.64,1)}',
      '.li-titulo{font-family:"Newsreader",Georgia,serif;font-size:1.5rem;font-weight:600;margin:6px 0 6px;position:relative;z-index:2}',
      '.li-desc{font-size:.87rem;opacity:.82;margin:0 0 18px;line-height:1.45;position:relative;z-index:2}',
      '.li-acoes{display:flex;gap:10px;position:relative;z-index:2}',
      '.li-btn{flex:1;padding:10px 14px;border-radius:10px;border:1px solid rgba(229,169,60,.48);background:rgba(229,169,60,.16);color:#e5a93c;font-weight:700;font-size:.84rem;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}',
      '.li-btn--sec{border-color:rgba(226,232,240,.22);background:transparent;color:inherit;font-weight:600}'
    ].join('\n');
    document.head.appendChild(style);
  }

  var filaEntrega = [];
  var exibindoModal = false;

  function rotuloRaridade(r) {
    return { comum: 'Comum', raro: 'Rara', lendario: 'Lendária', mistico: 'Mística', futuro: 'Em breve' }[r] || r;
  }

  function gerarParticulasModal(raridade) {
    if (raridade !== 'lendario' && raridade !== 'mistico') return '';
    var cores = raridade === 'mistico' ? ['#38f2d4', '#c084fc', '#fde047'] : ['#c084fc', '#fde047', '#f472b6'];
    var out = '';
    for (var i = 0; i < 12; i++) {
      var l = (8 + ((i * 19) % 84)) + '%';
      var t = (30 + ((i * 23) % 58)) + '%';
      var s = (3 + (i % 3)) + 'px';
      var c = cores[i % cores.length];
      out += '<span class="li-mote" style="left:' + l + ';top:' + t + ';width:' + s + ';height:' + s + ';background:' + c + ';box-shadow:0 0 8px ' + c + ';animation-delay:' + (i * 0.4).toFixed(2) + 's"></span>';
    }
    return out;
  }

  function mostrarProximaDaFila() {
    if (!filaEntrega.length) {
      exibindoModal = false;
      var bd = document.getElementById('li-modal-backdrop');
      if (bd) bd.classList.remove('aberto');
      return;
    }

    exibindoModal = true;
    injetarEstilosModal();

    var item = filaEntrega.shift();
    var restantes = filaEntrega.length;

    var backdrop = document.getElementById('li-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'li-modal-backdrop';
      backdrop.className = 'li-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) mostrarProximaDaFila();
      });
    }

    var textoBotao = restantes > 0 ? 'Próxima insígnia (' + restantes + ' restante' + (restantes > 1 ? 's' : '') + ') →' : 'Guardar no Mural';
    var ehNoMural = (global.location && global.location.pathname && global.location.pathname.indexOf('mural-insignias') !== -1);

    backdrop.innerHTML =
      '<div class="li-modal li-modal--' + item.raridade + '">' +
      '  <div class="li-particulas">' + gerarParticulasModal(item.raridade) + '</div>' +
      '  <div class="li-foton">' +
      '    <div style="flex-shrink:0">' + avatarFotonParaEntrega(item.raridade) + '</div>' +
      '    <div class="li-foton-txt"><strong>Prof. Fóton entrega uma insígnia!</strong><span>' + (item.falaFoton || 'Parabéns pela conquista no laboratório!') + '</span></div>' +
      '  </div>' +
      '  <span class="li-pill li-pill--' + item.raridade + '">' + rotuloRaridade(item.raridade) + '</span>' +
      '  <div class="li-brasao">' + gerarBrasaoSVG(item.raridade, item.icone, item.subtipo, 134) + '</div>' +
      '  <h3 class="li-titulo">' + item.nome + '</h3>' +
      '  <p class="li-desc">' + (item.requisito || '') + '</p>' +
      '  <div class="li-acoes">' +
      (ehNoMural ? '' : '<a class="li-btn li-btn--sec" href="' + caminhoMuralRelativo() + '">Ver Mural</a>') +
      '    <button class="li-btn" id="li-btn-avancar" type="button">' + textoBotao + '</button>' +
      '  </div>' +
      '</div>';

    backdrop.classList.add('aberto');
    var btn = document.getElementById('li-btn-avancar');
    if (btn) btn.addEventListener('click', mostrarProximaDaFila);
  }

  function exibirFilaEntrega(lista) {
    if (!Array.isArray(lista) || !lista.length) return;
    lista.forEach(function (item) { filaEntrega.push(item); });
    if (!exibindoModal) mostrarProximaDaFila();
  }

  /* ==========================================================================
     7. ESCUTA AUTOMÁTICA DO BANCO DE ESTRELAS & SINCRONIZAÇÃO INICIAL
     ========================================================================== */
  global.addEventListener('lab-estrelas-alterado', function (e) {
    var detalhe = (e && e.detail) || {};
    var origem = String(detalhe.origem || '');
    if (origem.indexOf('simulacao:') === 0) {
      var simId = origem.slice('simulacao:'.length);
      avaliarTodas({ tipo: 'simulacao', simId: simId });
    } else if (detalhe.delta > 0) {
      avaliarTodas({ tipo: 'estrelas', origem: origem });
    }
  });

  // Credita silenciosamente insígnias de atividades já concluídas antes desta versão
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      avaliarTodas({ tipo: 'sincronizacao-inicial' }, { silencioso: true });
    });
  } else {
    avaliarTodas({ tipo: 'sincronizacao-inicial' }, { silencioso: true });
  }

  /* ==========================================================================
     8. API PÚBLICA GLOBAL (window.LabInsignias)
     ========================================================================== */
  global.LabInsignias = {
    STORAGE_KEY: STORAGE_KEY,
    TEMAS: TEMAS,
    LENDARIAS: LENDARIAS,
    INSIGNIA_MISTICA: INSIGNIA_MISTICA,
    registrarSimulacao: registrarSimulacao,
    registrarJogo: registrarJogo,
    sincronizar: function (silencioso) { return avaliarTodas({ tipo: 'manual' }, { silencioso: Boolean(silencioso) }); },
    listarCatalogoCompleto: listarCatalogoCompleto,
    obterDesbloqueadas: obterDesbloqueadas,
    obterResumoParaCertificado: obterResumoParaCertificado,
    gerarBrasaoSVG: gerarBrasaoSVG,
    carregarImagemBrasao: carregarImagemBrasao,
    desenharFaixaNoCanvas: desenharFaixaNoCanvas,
    exibirEntrega: function (item) { if (item) exibirFilaEntrega([item]); }
  };
})(window);
