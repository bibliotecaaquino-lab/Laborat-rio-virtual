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

    {
      id: 'cubo-de-leslie',
      cod: '07',
      ativo: true,
      nome: 'Cubo de Leslie',
      icone: 'leslie',
      simIds: ['cubo-de-leslie', 'leslie'],
      jogoIds: ['cubo-de-leslie', 'leslie'],
      simNome: 'Mestre da Emissividade',
      simFala: 'Você comparou todas as faces do Cubo de Leslie e comprovou a lei de Stefan-Boltzmann!',
      jogoNome: 'Desafiante Térmico',
      jogoFala: 'Reflexo térmico afiado! Você venceu o desafio de radiação do Cubo de Leslie.',
      raroNome: 'Domínio do Cubo de Leslie',
      raroFala: 'Simulação e desafio térmico dominados — nenhuma face radiante escapa da sua análise!'
    },
    {
      id: 'gota-de-oleo-millikan',
      cod: '08',
      ativo: true,
      nome: 'Gota de Óleo de Millikan',
      icone: 'millikan',
      simIds: ['gota-de-oleo-millikan', 'millikan'],
      jogoIds: ['gota-de-oleo-millikan', 'millikan'],
      simNome: 'Equilibrista de Cargas',
      simFala: 'Você suspendeu gotas microscópicas no campo elétrico e mediu a carga elementar e!',
      jogoNome: 'Caçador do Quantum e',
      jogoFala: 'Precisão microscópica no minigame de Millikan — cada elétron contado!',
      raroNome: 'Domínio de Millikan',
      raroFala: 'Você dominou a bancada e o desafio da Gota de Óleo com rigor digno de Nobel!'
    },
    {
      id: 'geiger-muller-radiacao',
      cod: '09',
      ativo: true,
      nome: 'Tubo Geiger-Müller',
      icone: 'geiger',
      simIds: ['geiger-muller-radiacao', 'geiger-muller', 'geiger'],
      jogoIds: ['geiger-muller-radiacao', 'geiger-muller', 'geiger'],
      simNome: 'Detector de Radiação',
      simFala: 'Contagem de fundo, diafragmas de chumbo e diagrama polar concluídos com segurança!',
      jogoNome: 'Sentinela Geiger-Müller',
      jogoFala: 'Você decifrou pulsos, colimação e decaimento no desafio Geiger-Müller!',
      raroNome: 'Domínio da Radiação',
      raroFala: 'Bancada nuclear e minigame concluídos — domínio completo do tubo Geiger-Müller!'
    }
    /* Para adicionar futuros temas em preparação, basta incluir um novo objeto com `ativo: false` */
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
      requisito: 'Acumule 250 ou mais estrelas no banco total do laboratório.',
      falaFoton: 'Seu banco de estrelas brilha como um espectro de emissão completo!',
      condicao: function (dados) {
        var ganhas = Math.max(Number(dados.estrelasGanhasTotal) || 0, Number(dados.estrelasSaldo) || 0);
        return ganhas >= 250;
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
    },
    {
      id: 'lend_catastrofe',
      cod: 'RELÍQUIA · L-07',
      nome: 'Domador da Catástrofe',
      tema: 'Chefe Final · Câmara da Catástrofe',
      icone: 'catastrofe',
      requisito: 'Derrote o Chefe Final (A Catástrofe do Ultravioleta) no Ato Final do Mapa de Mundos.',
      falaFoton: 'Você conteve a divergência clássica e quantizou a Catástrofe do Ultravioleta! Honraria lendária do laboratório!',
      condicao: function (dados) {
        return Boolean(dados && dados.bossCatastrofe && dados.bossCatastrofe.venceu);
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
    catastrofe:
      '<circle cx="50" cy="50" r="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="5 3" opacity="0.7"/>' +
      '<path d="M30 50 C30 37 44 37 50 50 C56 63 70 63 70 50 C70 37 56 37 50 50 C44 63 30 63 30 50 Z" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="50" r="4.5" fill="currentColor"/>',
    mistico:
      '<ellipse cx="50" cy="50" rx="28" ry="11" fill="none" stroke="currentColor" stroke-width="2.5" transform="rotate(0 50 50)"/>' +
      '<ellipse cx="50" cy="50" rx="28" ry="11" fill="none" stroke="currentColor" stroke-width="2.5" transform="rotate(60 50 50)"/>' +
      '<ellipse cx="50" cy="50" rx="28" ry="11" fill="none" stroke="currentColor" stroke-width="2.5" transform="rotate(120 50 50)"/>' +
      '<circle cx="50" cy="50" r="7" fill="currentColor"/>',
    leslie:
      '<polygon points="36,30 56,22 72,30 52,38" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<polygon points="36,30 52,38 52,66 36,58" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<polygon points="52,38 72,30 72,58 52,66" fill="currentColor" opacity="0.45" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<path d="M77 36 Q82 39 77 42 Q72 45 77 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M77 48 Q82 51 77 54 Q72 57 77 60" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M22 40 Q27 43 22 46 Q17 49 22 52" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" opacity="0.7"/>',
    millikan:
      '<line x1="24" y1="26" x2="76" y2="26" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
      '<line x1="24" y1="74" x2="76" y2="74" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
      '<text x="72" y="21" text-anchor="end" fill="currentColor" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">+</text>' +
      '<text x="72" y="84" text-anchor="end" fill="currentColor" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">−</text>' +
      '<circle cx="50" cy="50" r="9.5" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="2.5"/>' +
      '<circle cx="47" cy="47" r="2.2" fill="currentColor"/>' +
      '<line x1="50" y1="38" x2="50" y2="30" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
      '<polyline points="46.5,33.5 50,29.5 53.5,33.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<line x1="50" y1="62" x2="50" y2="70" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
      '<polyline points="46.5,66.5 50,70.5 53.5,66.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    geiger:
      '<circle cx="50" cy="50" r="6" fill="currentColor"/>' +
      '<path d="M50 40 L40 24 A28 28 0 0 1 60 24 Z" fill="currentColor" opacity="0.88"/>' +
      '<path d="M41.5 54.5 L23 55 A28 28 0 0 0 33 72 Z" fill="currentColor" opacity="0.88"/>' +
      '<path d="M58.5 54.5 L77 55 A28 28 0 0 1 67 72 Z" fill="currentColor" opacity="0.88"/>' +
      '<circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.55"/>',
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
        requisito: 'Conclua a simulação guiada e o minigame de ' + t.nome + '.',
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

  function obterBonusEstrelasInsignia(raridade) {
    var mapa = (global.LabEstrelas && global.LabEstrelas.ESCALA_RICA && global.LabEstrelas.ESCALA_RICA.BONUS_INSIGNIA) || {
      comum: 10,
      raro: 20,
      lendario: 40,
      mistico: 100
    };
    return Number(mapa[raridade]) || 0;
  }

  function concederSeNova(dados, catalogoPorId, id, origem, novas) {
    if (!dados.insignias[id] && catalogoPorId[id]) {
      var item = catalogoPorId[id];
      var agora = new Date().toISOString();
      var bonusEstrelas = obterBonusEstrelasInsignia(item.raridade);
      dados.insignias[id] = {
        desbloqueadaEm: agora,
        raridade: item.raridade,
        temaId: item.temaId || null,
        origem: origem || 'automatico',
        bonusEstrelas: bonusEstrelas
      };
      novas.push(Object.assign({}, item, {
        desbloqueada: true,
        desbloqueadaEm: agora,
        bonusEstrelas: bonusEstrelas
      }));
      return bonusEstrelas;
    }
    return 0;
  }

  function avaliarTodas(ctx, opcoes) {
    var opts = opcoes || {};
    var dados = lerDados();
    var catalogo = montarCatalogoDinamico();
    var porId = {};
    catalogo.forEach(function (c) { porId[c.id] = c; });

    var novas = [];
    var bonusTotal = 0;
    var ativos = obterTemasAtivos();

    // 1. Comuns e Raras de cada tema ativo
    var todosCompletos = ativos.length > 0;
    ativos.forEach(function (t) {
      var simOk = temaSimConcluida(dados, t);
      var jogoOk = temaJogoConcluido(dados, t);
      if (simOk) bonusTotal += concederSeNova(dados, porId, t.id + '_sim', 'sim:' + t.id, novas);
      if (jogoOk) bonusTotal += concederSeNova(dados, porId, t.id + '_jogo', 'jogo:' + t.id, novas);
      if (simOk && jogoOk) {
        bonusTotal += concederSeNova(dados, porId, t.id + '_raro', 'par:' + t.id, novas);
      } else {
        todosCompletos = false;
      }
    });

    // 2. Lendárias
    LENDARIAS.forEach(function (l) {
      if (!dados.insignias[l.id]) {
        try {
          if (l.condicao(dados, ctx || {})) {
            bonusTotal += concederSeNova(dados, porId, l.id, 'lendaria', novas);
          }
        } catch (e) {}
      }
    });

    // 3. Mística (100% dos temas ativos concluídos)
    if (todosCompletos) {
      bonusTotal += concederSeNova(dados, porId, INSIGNIA_MISTICA.id, 'mistica', novas);
    }

    if (novas.length > 0) {
      if (bonusTotal > 0) {
        dados.estrelasSaldo = Math.max(0, Math.floor(Number(dados.estrelasSaldo) || 0)) + bonusTotal;
        dados.estrelasGanhasTotal = Math.max(0, Math.floor(Number(dados.estrelasGanhasTotal) || 0)) + bonusTotal;
        // Reavalia apenas lend_estrelas uma vez caso o próprio bônus de insígnias tenha cruzado a meta de 250★
        if (!dados.insignias.lend_estrelas) {
          var lendEst = LENDARIAS.find(function (l) { return l.id === 'lend_estrelas'; });
          if (lendEst && lendEst.condicao(dados, ctx || {})) {
            var bonusExtra = concederSeNova(dados, porId, lendEst.id, 'lendaria', novas);
            if (bonusExtra > 0) {
              dados.estrelasSaldo += bonusExtra;
              dados.estrelasGanhasTotal += bonusExtra;
              bonusTotal += bonusExtra;
            }
          }
        }
      }
      salvarDados(dados);
      if (global.LabPerfil && typeof global.LabPerfil.salvarSnapshotAtual === 'function') {
        global.LabPerfil.salvarSnapshotAtual();
      }
      if (bonusTotal > 0) {
        if (global.LabEstrelas && typeof global.LabEstrelas.atualizarBadge === 'function') {
          global.LabEstrelas.atualizarBadge(true);
        }
        try {
          global.dispatchEvent(new CustomEvent('lab-estrelas-alterado', {
            detail: { saldo: dados.estrelasSaldo, delta: bonusTotal, origem: 'insignias' }
          }));
        } catch (e) {}
      }
      // Ordena da Comum até a Mística para a fila do Prof. Fóton criar clímax
      var peso = { comum: 1, raro: 2, lendario: 3, mistico: 4 };
      novas.sort(function (a, b) { return (peso[a.raridade] || 0) - (peso[b.raridade] || 0); });

      try {
        global.dispatchEvent(new CustomEvent('lab-insignias-atualizadas', { detail: { novas: novas, bonusEstrelas: bonusTotal } }));
      } catch (e) {}

      // Verifica se todas as insígnias do catálogo ativo foram conquistadas -> Prof. Fóton Místico (Erwin Schrödinger)
      var desbloqueouMisticoAgora = false;
      if (!misticoJaConquistado(dados) && verificarTodasInsigniasConquistadas(dados, catalogo)) {
        desbloqueouMisticoAgora = concederMisticoSeNovo(dados, 'todas-insignias');
      }

      if (!opts.silencioso) {
        if (desbloqueouMisticoAgora) misticoPendenteAnimacao = true;
        if (global.LabAudio) {
          var temEpica = desbloqueouMisticoAgora || novas.some(function (n) {
            return n.raridade === 'raro' || n.raridade === 'lendario' || n.raridade === 'mistico';
          });
          global.LabAudio.tocarSFX(temEpica ? 'conquista_epica' : 'conquista_curta');
        }
        exibirFilaEntrega(novas);
      }
    } else if (!misticoJaConquistado(dados) && verificarTodasInsigniasConquistadas(dados, catalogo)) {
      var desbExtra = concederMisticoSeNovo(dados, 'todas-insignias');
      if (desbExtra && !opts.silencioso) {
        abrirAnimacaoMistica();
      }
    }

    return novas;
  }

  function registrarSimulacao(simId, opcoes) {
    var tema = encontrarTemaPorId(simId);
    if (tema) {
      var dados = lerDados();
      if (!dados.simulacoesConcluidas[simId]) {
        var estSim = (global.LabEstrelas && global.LabEstrelas.ESCALA_RICA && global.LabEstrelas.ESCALA_RICA.SIMULACAO_ESTRELAS) || 20;
        dados.simulacoesConcluidas[simId] = { estrelas: estSim, estrelasVisuais: 3, concluidaEm: new Date().toISOString() };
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
      if (misticoPendenteAnimacao) {
        misticoPendenteAnimacao = false;
        setTimeout(abrirAnimacaoMistica, 260);
      }
      return;
    }

    exibindoModal = true;
    injetarEstilosModal();

    var item = filaEntrega.shift();
    if (item && item.raridade === 'mistico') {
      var bdPrev = document.getElementById('li-modal-backdrop');
      if (bdPrev) bdPrev.classList.remove('aberto');
      abrirAnimacaoInsigniaMistica(item, {
        onClose: function () {
          setTimeout(mostrarProximaDaFila, 240);
        }
      });
      return;
    }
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
      '  <div style="display:inline-flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
      '    <span class="li-pill li-pill--' + item.raridade + '">' + rotuloRaridade(item.raridade) + '</span>' +
      (item.bonusEstrelas > 0 ? '<span class="li-pill" style="background:rgba(251,191,36,.16);color:#fbbf24;border:1px solid rgba(251,191,36,.42)">+' + item.bonusEstrelas + ' ★ Bônus</span>' : '') +
      '  </div>' +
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
     6B. PROF. FÓTON MÍSTICO (ERWIN SCHRÖDINGER) — REGRA DINÂMICA & ANIMAÇÃO
     ========================================================================== */
  var MISTICO_PECAS = [
    'set_schrodinger_cabelo',
    'set_schrodinger_roupa',
    'set_schrodinger_gato',
    'set_schrodinger_boss_aura',
    'oculos_redondo'
  ];
  var MISTICO_EQUIPADOS = {
    chapeu: null,
    cabelo: 'set_schrodinger_cabelo',
    oculos: 'oculos_redondo',
    barba: null,
    maquiagem: null,
    roupa: 'set_schrodinger_roupa',
    pescoco: null,
    costas: null,
    pet: 'set_schrodinger_gato',
    extra: null,
    efeito: 'set_schrodinger_boss_aura'
  };
  var misticoPendenteAnimacao = false;
  var misticoRafId = null;

  function verificarTodasInsigniasConquistadas(dados, catalogo) {
    if (!Array.isArray(catalogo) || !catalogo.length) return false;
    var ativas = catalogo.filter(function (c) { return c.raridade !== 'futuro'; });
    if (!ativas.length) return false;
    var ins = (dados && dados.insignias) || {};
    return ativas.every(function (c) { return Boolean(ins[c.id]); });
  }

  function misticoJaConquistado(dados) {
    var d = dados || lerDados();
    if (!d.loja || typeof d.loja !== 'object') return false;
    if (d.loja.misticoConquistado) return true;
    var comp = Array.isArray(d.loja.itensComprados) ? d.loja.itensComprados : [];
    return comp.indexOf('set_schrodinger_gato') !== -1 && comp.indexOf('set_schrodinger_boss_aura') !== -1;
  }

  function concederMisticoSeNovo(dados, origem) {
    var d = dados || lerDados();
    if (!d.loja || typeof d.loja !== 'object') d.loja = {};
    if (!Array.isArray(d.loja.itensComprados)) d.loja.itensComprados = [];
    if (!Array.isArray(d.loja.historico)) d.loja.historico = [];
    var jaTinha = misticoJaConquistado(d);
    MISTICO_PECAS.forEach(function (pid) {
      if (d.loja.itensComprados.indexOf(pid) === -1) d.loja.itensComprados.push(pid);
    });
    d.loja.misticoConquistado = true;
    if (!d.loja.misticoDesbloqueadoEm) d.loja.misticoDesbloqueadoEm = new Date().toISOString();
    if (!jaTinha) {
      d.loja.historico.push({
        itemId: 'mistico:schrodinger',
        custo: 0,
        origem: origem || 'todas-insignias',
        data: new Date().toISOString()
      });
    }
    salvarDados(d);
    if (global.LabPerfil && typeof global.LabPerfil.salvarSnapshotAtual === 'function') {
      global.LabPerfil.salvarSnapshotAtual();
    }
    try {
      global.dispatchEvent(new CustomEvent('lab-mistico-desbloqueado', { detail: { origem: origem || 'todas-insignias', novo: !jaTinha } }));
    } catch (e) {}
    return !jaTinha;
  }

  function equiparMisticoSchrodinger() {
    var d = lerDados();
    if (!misticoJaConquistado(d)) return false;
    if (!d.loja || typeof d.loja !== 'object') d.loja = {};
    var baseEq = (global.FotonVisual && global.FotonVisual.EQUIPADOS_PADRAO)
      ? Object.assign({}, global.FotonVisual.EQUIPADOS_PADRAO, MISTICO_EQUIPADOS)
      : Object.assign({}, MISTICO_EQUIPADOS);
    d.loja.equipados = baseEq;
    d.loja.perfil = 'classico';
    salvarDados(d);
    if (global.LabPerfil && typeof global.LabPerfil.salvarSnapshotAtual === 'function') {
      global.LabPerfil.salvarSnapshotAtual();
    }
    if (global.FotonVisual && typeof global.FotonVisual.notificarAlteracao === 'function') {
      global.FotonVisual.notificarAlteracao();
    }
    return true;
  }

  function injetarEstilosMistico() {
    if (document.getElementById('li-mistico-styles')) return;
    var css = [
      '.lm-overlay{position:fixed;inset:0;z-index:99999;background:radial-gradient(circle at 50% 45%,#140b24 0%,#060913 58%,#020308 100%);display:grid;place-items:center;padding:20px;opacity:0;pointer-events:none;transition:opacity .42s ease;overflow:hidden;font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#f8fafc}',
      '.lm-overlay.aberto{opacity:1;pointer-events:auto}',
      '.lm-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}',
      '.lm-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#fffbeb 0%,#fbbf24 28%,#ff6b00 58%,transparent 85%);opacity:0;pointer-events:none;transition:opacity .18s ease}',
      '.lm-flash.ativo{opacity:.95}',
      '.lm-eq-float{position:absolute;font-family:"JetBrains Mono",monospace;font-size:.82rem;letter-spacing:.08em;color:rgba(56,242,212,.38);pointer-events:none;user-select:none;animation:lmDrift 6s ease-in-out infinite}',
      '@keyframes lmDrift{0%,100%{transform:translateY(0) scale(1);opacity:.28}50%{transform:translateY(-14px) scale(1.06);opacity:.62}}',
      '.lm-ato1{position:relative;z-index:2;text-align:center;max-width:460px;transition:opacity .35s ease,transform .35s ease}',
      '.lm-ato1.saindo{opacity:0;transform:scale(1.18);pointer-events:none}',
      '.lm-kicker{display:inline-flex;align-items:center;gap:8px;padding:5px 14px;border-radius:999px;border:1px solid rgba(56,242,212,.5);background:rgba(56,242,212,.12);color:#38f2d4;font-family:"JetBrains Mono",monospace;font-size:.7rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin-bottom:18px}',
      '.lm-caixa-btn{position:relative;display:inline-grid;place-items:center;width:210px;height:210px;border:none;background:transparent;cursor:pointer;padding:0;outline:none;animation:lmLevitar 2.8s ease-in-out infinite}',
      '.lm-caixa-btn:hover .lm-caixa-svg{transform:scale(1.07)}',
      '.lm-caixa-btn.colapsando{animation:lmTremer .42s linear infinite}',
      '.lm-caixa-svg{width:190px;height:190px;filter:drop-shadow(0 0 28px rgba(255,138,0,.55)) drop-shadow(0 0 14px rgba(56,242,212,.45));transition:transform .24s ease}',
      '@keyframes lmLevitar{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}',
      '@keyframes lmTremer{0%{transform:translate(0,0) scale(1.05)}25%{transform:translate(-5px,3px) scale(1.1)}50%{transform:translate(5px,-4px) scale(1.12)}75%{transform:translate(-4px,-3px) scale(1.09)}100%{transform:translate(4px,4px) scale(1.06)}}',
      '.lm-prompt{margin:18px 0 6px;font-family:"Newsreader",Georgia,serif;font-size:1.55rem;font-weight:600;color:#fef3c7;text-shadow:0 0 24px rgba(251,191,36,.35)}',
      '.lm-sub{margin:0;font-size:.88rem;color:#cbd5e1;opacity:.9}',
      '.lm-gato-ghost{position:absolute;z-index:3;inset:0;display:grid;place-items:center;pointer-events:none;opacity:0;transform:scale(.6);transition:opacity .22s ease,transform .45s cubic-bezier(.22,1,.36,1)}',
      '.lm-gato-ghost.visivel{opacity:1;transform:scale(1.12)}',
      '.lm-gato-badge{padding:10px 22px;border-radius:999px;border:1.5px solid rgba(56,242,212,.75);background:rgba(6,14,26,.85);color:#38f2d4;font-family:"JetBrains Mono",monospace;font-size:1rem;font-weight:700;letter-spacing:.12em;box-shadow:0 0 40px rgba(56,242,212,.55),0 0 24px rgba(255,107,0,.4)}',
      '.lm-card{position:relative;z-index:4;width:100%;max-width:490px;border-radius:24px;padding:30px 28px 26px;text-align:center;border:1.5px solid rgba(255,138,0,.78);background:radial-gradient(circle at 50% 0%,rgba(255,107,0,.26),transparent 54%),radial-gradient(circle at 85% 92%,rgba(56,242,212,.16),transparent 50%),linear-gradient(170deg,#140f24 0%,#0b1020 55%,#140c08 100%);box-shadow:0 34px 80px -16px rgba(0,0,0,.95),0 0 55px rgba(255,107,0,.32),inset 0 1px 0 rgba(255,255,255,.12);opacity:0;transform:translateY(28px) scale(.86);pointer-events:none;transition:opacity .55s ease,transform .62s cubic-bezier(.18,1,.32,1)}',
      '.lm-card.visivel{opacity:1;transform:translateY(0) scale(1);pointer-events:auto}',
      '.lm-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 14px;border-radius:999px;border:1px solid rgba(255,138,0,.8);background:linear-gradient(90deg,rgba(255,107,0,.28),rgba(251,191,36,.26));color:#fef08a;font-family:"JetBrains Mono",monospace;font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase}',
      '.lm-halo-wrap{position:relative;width:186px;height:186px;margin:16px auto 12px;display:grid;place-items:center}',
      '.lm-halo-ring{position:absolute;inset:0;border-radius:50%;border:2px dashed rgba(251,191,36,.65);box-shadow:0 0 36px rgba(255,107,0,.42),inset 0 0 28px rgba(56,242,212,.25);animation:lmSpin 14s linear infinite}',
      '.lm-halo-ring--2{inset:10px;border:1.5px solid rgba(56,242,212,.55);border-left-color:transparent;border-right-color:transparent;animation:lmSpinRev 8s linear infinite}',
      '@keyframes lmSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
      '@keyframes lmSpinRev{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}',
      '.lm-retrato{position:relative;z-index:1;width:154px;height:154px;border-radius:50%;background:radial-gradient(circle at 50% 42%,rgba(255,138,0,.25),rgba(10,13,26,.9) 74%);border:2px solid rgba(251,191,36,.72);display:grid;place-items:center;overflow:hidden;box-shadow:0 0 36px rgba(255,107,0,.48)}',
      '.lm-titulo{margin:4px 0 2px;font-family:"Newsreader",Georgia,serif;font-size:1.78rem;font-weight:600;background:linear-gradient(90deg,#fef08a,#fbbf24,#ff8a00,#38f2d4);-webkit-background-clip:text;background-clip:text;color:transparent}',
      '.lm-cargo{margin:0 0 14px;font-family:"JetBrains Mono",monospace;font-size:.73rem;color:#94a3b8;letter-spacing:.06em;text-transform:uppercase}',
      '.lm-fala{margin:0 0 20px;padding:14px 16px;border-radius:14px;border:1px solid rgba(255,138,0,.36);background:rgba(8,12,24,.72);color:#e2e8f0;font-size:.92rem;line-height:1.52;font-style:italic}',
      '.lm-acoes{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
      '.lm-btn{appearance:none;border-radius:11px;padding:10px 18px;font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-size:.86rem;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:transform .16s ease,filter .16s ease}',
      '.lm-btn:hover{transform:translateY(-1px)}',
      '.lm-btn--pri{flex:1.3 1 180px;border:1px solid rgba(254,240,138,.75);background:linear-gradient(135deg,#ff7b00,#fbbf24);color:#140c04;box-shadow:0 10px 26px -8px rgba(255,123,0,.65)}',
      '.lm-btn--pri.equipado{background:rgba(52,211,153,.18);color:#34d399;border-color:rgba(52,211,153,.55);box-shadow:none}',
      '.lm-btn--sec{flex:0.8 1 120px;border:1px solid rgba(226,232,240,.22);background:rgba(255,255,255,.06);color:#e2e8f0}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'li-mistico-styles';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function fecharAnimacaoMistica() {
    if (misticoRafId) {
      cancelAnimationFrame(misticoRafId);
      misticoRafId = null;
    }
    var ov = document.getElementById('li-mistico-overlay');
    if (!ov) return;
    ov.classList.remove('aberto');
    setTimeout(function () {
      if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    }, 360);
  }

  function abrirAnimacaoMistica() {
    injetarEstilosMistico();
    var antigo = document.getElementById('li-mistico-overlay');
    if (antigo && antigo.parentNode) antigo.parentNode.removeChild(antigo);
    if (misticoRafId) { cancelAnimationFrame(misticoRafId); misticoRafId = null; }

    var retratoHTML = (global.FotonVisual && typeof global.FotonVisual.renderProfessorFoton === 'function')
      ? global.FotonVisual.renderProfessorFoton({ equipados: MISTICO_EQUIPADOS, perfil: 'classico', expressao: 'comemorando' }, 150, { quadrado: true })
      : '<span style="font-size:3rem">⚛️</span>';

    var caixaSVG =
      '<svg class="lm-caixa-svg" viewBox="0 0 200 200" fill="none" aria-hidden="true">' +
      '  <defs>' +
      '    <linearGradient id="lmBoxTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38f2d4"/><stop offset="55%" stop-color="#6366f1"/><stop offset="100%" stop-color="#ff8a00"/></linearGradient>' +
      '    <linearGradient id="lmBoxLeft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>' +
      '    <linearGradient id="lmBoxRight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#312e81"/><stop offset="100%" stop-color="#1e1326"/></linearGradient>' +
      '  </defs>' +
      '  <ellipse cx="100" cy="100" rx="86" ry="30" stroke="rgba(56,242,212,0.55)" stroke-width="1.6" transform="rotate(-24 100 100)"/>' +
      '  <ellipse cx="100" cy="100" rx="86" ry="30" stroke="rgba(255,138,0,0.6)" stroke-width="1.6" transform="rotate(24 100 100)"/>' +
      '  <polygon points="100,32 162,64 100,96 38,64" fill="url(#lmBoxTop)" stroke="#fef08a" stroke-width="2"/>' +
      '  <polygon points="38,64 100,96 100,164 38,132" fill="url(#lmBoxLeft)" stroke="#38f2d4" stroke-width="1.8"/>' +
      '  <polygon points="162,64 100,96 100,164 162,132" fill="url(#lmBoxRight)" stroke="#ff8a00" stroke-width="1.8"/>' +
      '  <text x="100" y="71" text-anchor="middle" fill="#090d1a" font-family="Georgia,serif" font-size="22" font-weight="700">|ψ⟩</text>' +
      '  <circle cx="69" cy="116" r="10" fill="rgba(56,242,212,0.18)" stroke="#38f2d4" stroke-width="1.5"/>' +
      '  <circle cx="131" cy="116" r="10" fill="rgba(255,138,0,0.2)" stroke="#fbbf24" stroke-width="1.5"/>' +
      '</svg>';

    var ov = document.createElement('div');
    ov.id = 'li-mistico-overlay';
    ov.className = 'lm-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML =
      '<canvas id="li-mistico-canvas" class="lm-canvas"></canvas>' +
      '<div id="lm-flash" class="lm-flash"></div>' +
      '<span class="lm-eq-float" style="top:12%;left:10%">iℏ ∂ψ/∂t = Ĥψ</span>' +
      '<span class="lm-eq-float" style="top:18%;right:11%;animation-delay:1.2s">|ψ⟩ = α|Vivo⟩ + β|Morto⟩</span>' +
      '<span class="lm-eq-float" style="bottom:14%;left:13%;animation-delay:2.1s">∫ |ψ(x,t)|² dx = 1</span>' +
      '<span class="lm-eq-float" style="bottom:18%;right:12%;animation-delay:.7s">Δx · Δp ≥ ℏ/2</span>' +
      '<div id="lm-ato1" class="lm-ato1">' +
      '  <div class="lm-kicker">✦ Superposição Quântica Detectada ✦</div>' +
      '  <div><button type="button" id="lm-caixa-btn" class="lm-caixa-btn" aria-label="Abrir a Caixa Quântica de Schrödinger">' + caixaSVG + '</button></div>' +
      '  <h2 class="lm-prompt">A Caixa de Schrödinger aguarda observação</h2>' +
      '  <p class="lm-sub">Clique na caixa para colapsar a função de onda</p>' +
      '</div>' +
      '<div id="lm-gato-ghost" class="lm-gato-ghost" aria-hidden="true"><span class="lm-gato-badge">|ψ⟩ → COLAPSO QUÂNTICO</span></div>' +
      '<div id="lm-card" class="lm-card">' +
      '  <span class="lm-pill">✦ Raridade Mística · Mestre do Laboratório ✦</span>' +
      '  <div class="lm-halo-wrap">' +
      '    <div class="lm-halo-ring"></div>' +
      '    <div class="lm-halo-ring lm-halo-ring--2"></div>' +
      '    <div class="lm-retrato">' + retratoHTML + '</div>' +
      '  </div>' +
      '  <h3 class="lm-titulo">Erwin Schrödinger</h3>' +
      '  <p class="lm-cargo">Prof. Fóton Místico · Edição Única</p>' +
      '  <p class="lm-fala">“A caixa foi aberta e a função de onda colapsou no único estado possível: você dominou cada experimento e desafio do laboratório!”</p>' +
      '  <div class="lm-acoes">' +
      '    <button type="button" id="lm-btn-equipar" class="lm-btn lm-btn--pri">Equipar Erwin Schrödinger</button>' +
      '    <button type="button" id="lm-btn-fechar" class="lm-btn lm-btn--sec">Fechar</button>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('aberto'); });

    // Motor <canvas> — Onda estacionária (Ato 1) -> Colapso + Shockwaves + Explosão de Partículas (Ato 2/3)
    var canvas = document.getElementById('li-mistico-canvas');
    var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    var W = 0, H = 0, t = 0, fase = 'superposicao', colapsoT = 0;
    var ondasChoque = [];
    var faiscas = [];
    var estrelasFundo = [];

    function resizeCanvas() {
      if (!canvas) return;
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resizeCanvas();
    for (var s = 0; s < 70; s++) {
      estrelasFundo.push({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() * 1.6, p: Math.random() * 6.28 });
    }

    function dispararExplosaoCanvas() {
      var cx = W / 2, cy = H / 2;
      var coresRing = ['#fbbf24', '#ff6b00', '#38f2d4', '#c084fc'];
      for (var r = 0; r < 4; r++) {
        ondasChoque.push({ x: cx, y: cy, radius: 12, maxR: Math.max(W, H) * (0.58 + r * 0.14), alpha: 0.95, cor: coresRing[r], delay: r * 5, width: 4 - r * 0.6 });
      }
      var coresSp = ['#fef08a', '#fbbf24', '#ff6b00', '#38f2d4', '#c084fc'];
      for (var i = 0; i < 105; i++) {
        var ang = Math.random() * Math.PI * 2;
        var vel = 2.4 + Math.random() * 11.5;
        faiscas.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * vel,
          vy: Math.sin(ang) * vel,
          r: 1.4 + Math.random() * 3.2,
          cor: coresSp[i % coresSp.length],
          life: 1,
          decay: 0.008 + Math.random() * 0.012
        });
      }
    }

    function loopCanvas() {
      if (!ctx) return;
      t += 0.045;
      ctx.clearRect(0, 0, W, H);

      for (var s = 0; s < estrelasFundo.length; s++) {
        var st = estrelasFundo[s];
        var al = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.3 + st.p));
        ctx.fillStyle = 'rgba(226,232,240,' + al.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      var ampFactor = fase === 'superposicao' ? 1 : Math.max(0, 1 - colapsoT * 0.045);
      if (ampFactor > 0.01) {
        var ondasCfg = [
          { cor: 'rgba(56,242,212,0.55)', freq: 0.012, amp: 52, vel: 1.5, lw: 2.2 },
          { cor: 'rgba(192,132,252,0.48)', freq: 0.018, amp: 36, vel: -1.1, lw: 1.8 },
          { cor: 'rgba(255,138,0,0.62)', freq: 0.009, amp: 66, vel: 0.9, lw: 2.6 }
        ];
        ondasCfg.forEach(function (o) {
          ctx.beginPath();
          ctx.strokeStyle = o.cor;
          ctx.lineWidth = o.lw;
          for (var x = 0; x <= W; x += 6) {
            var norm = (x - W / 2) / (W * 0.38);
            var envelope = Math.exp(-norm * norm * (fase === 'superposicao' ? 0.85 : (0.85 + colapsoT * 0.6)));
            var y = H / 2 + Math.sin(x * o.freq + t * o.vel) * o.amp * envelope * ampFactor;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
      }

      if (fase !== 'superposicao') colapsoT += 1;

      for (var r = ondasChoque.length - 1; r >= 0; r--) {
        var rg = ondasChoque[r];
        if (rg.delay > 0) { rg.delay--; continue; }
        rg.radius += (rg.maxR - rg.radius) * 0.095 + 4;
        rg.alpha *= 0.94;
        ctx.save();
        ctx.strokeStyle = rg.cor;
        ctx.globalAlpha = Math.max(0, rg.alpha);
        ctx.lineWidth = rg.width;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (rg.alpha < 0.02) ondasChoque.splice(r, 1);
      }

      for (var i = faiscas.length - 1; i >= 0; i--) {
        var p = faiscas[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.972;
        p.vy *= 0.972;
        p.life -= p.decay;
        if (p.life <= 0) { faiscas.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.cor;
        ctx.shadowColor = p.cor;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      misticoRafId = requestAnimationFrame(loopCanvas);
    }
    misticoRafId = requestAnimationFrame(loopCanvas);

    var btnCaixa = document.getElementById('lm-caixa-btn');
    var ato1 = document.getElementById('lm-ato1');
    var flashEl = document.getElementById('lm-flash');
    var ghostEl = document.getElementById('lm-gato-ghost');
    var cardEl = document.getElementById('lm-card');
    var jaColapsou = false;

    function iniciarColapso() {
      if (jaColapsou) return;
      jaColapsou = true;
      if (btnCaixa) btnCaixa.classList.add('colapsando');

      setTimeout(function () {
        fase = 'colapso';
        if (ato1) ato1.classList.add('saindo');
        if (flashEl) flashEl.classList.add('ativo');
        dispararExplosaoCanvas();

        setTimeout(function () {
          if (flashEl) flashEl.classList.remove('ativo');
          if (ghostEl) ghostEl.classList.add('visivel');
        }, 210);

        setTimeout(function () {
          if (ghostEl) ghostEl.classList.remove('visivel');
          if (ato1) ato1.style.display = 'none';
          if (cardEl) cardEl.classList.add('visivel');
        }, 820);
      }, 420);
    }

    if (btnCaixa) btnCaixa.addEventListener('click', iniciarColapso);

    var btnEq = document.getElementById('lm-btn-equipar');
    if (btnEq) {
      btnEq.addEventListener('click', function () {
        equiparMisticoSchrodinger();
        btnEq.textContent = '✓ Equipado no site!';
        btnEq.classList.add('equipado');
      });
    }
    var btnFechar = document.getElementById('lm-btn-fechar');
    if (btnFechar) btnFechar.addEventListener('click', fecharAnimacaoMistica);
  }

  /* ==========================================================================
     6C. INSÍGNIA MÍSTICA (FÓTON SUPREMO) — ANIMAÇÃO FUSÃO ESPECTRAL (3 ATOS)
     ========================================================================== */
  var insMisticaRafId = null;

  function injetarEstilosInsigniaMistica() {
    if (document.getElementById('li-ins-mistica-styles')) return;
    var css = [
      '.lim-overlay{position:fixed;inset:0;z-index:99998;background:radial-gradient(circle at 50% 44%,#0b1a36 0%,#050b18 56%,#02040a 100%);display:grid;place-items:center;padding:20px;opacity:0;pointer-events:none;transition:opacity .42s ease;overflow:hidden;font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#f8fafc}',
      '.lim-overlay.aberto{opacity:1;pointer-events:auto}',
      '.lim-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}',
      '.lim-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#ffffff 0%,#99f6e4 24%,#c084fc 54%,transparent 85%);opacity:0;pointer-events:none;transition:opacity .18s ease}',
      '.lim-flash.ativo{opacity:.96}',
      '.lim-formula{position:absolute;font-family:"JetBrains Mono",monospace;font-size:.8rem;letter-spacing:.08em;color:rgba(192,132,252,.36);pointer-events:none;user-select:none;animation:limDrift 6.4s ease-in-out infinite}',
      '@keyframes limDrift{0%,100%{transform:translateY(0) scale(1);opacity:.26}50%{transform:translateY(-13px) scale(1.05);opacity:.62}}',
      '.lim-ato1{position:relative;z-index:2;text-align:center;max-width:480px;transition:opacity .35s ease,transform .35s ease}',
      '.lim-ato1.saindo{opacity:0;transform:scale(1.16);pointer-events:none}',
      '.lim-kicker{display:inline-flex;align-items:center;gap:8px;padding:5px 14px;border-radius:999px;border:1px solid rgba(56,242,212,.55);background:rgba(56,242,212,.12);color:#5eead4;font-family:"JetBrains Mono",monospace;font-size:.7rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin-bottom:18px}',
      '.lim-prisma-btn{position:relative;display:inline-grid;place-items:center;width:214px;height:214px;border:none;background:transparent;cursor:pointer;padding:0;outline:none;animation:limLevitar 3s ease-in-out infinite}',
      '.lim-prisma-btn:hover .lim-prisma-svg{transform:scale(1.07)}',
      '.lim-prisma-btn.fundindo{animation:limPulsoForte .36s linear infinite}',
      '.lim-prisma-svg{width:194px;height:194px;filter:drop-shadow(0 0 28px rgba(56,242,212,.6)) drop-shadow(0 0 18px rgba(192,132,252,.5));transition:transform .24s ease}',
      '@keyframes limLevitar{0%,100%{transform:translateY(0)}50%{transform:translateY(-11px)}}',
      '@keyframes limPulsoForte{0%{transform:scale(1.04) rotate(0deg)}50%{transform:scale(1.16) rotate(4deg)}100%{transform:scale(1.06) rotate(-4deg)}}',
      '.lim-prompt{margin:16px 0 6px;font-family:"Newsreader",Georgia,serif;font-size:1.58rem;font-weight:600;color:#ecfeff;text-shadow:0 0 24px rgba(56,242,212,.4)}',
      '.lim-sub{margin:0;font-size:.89rem;color:#cbd5e1;opacity:.92}',
      '.lim-banner-fusao{position:absolute;z-index:3;inset:0;display:grid;place-items:center;pointer-events:none;opacity:0;transform:scale(.62);transition:opacity .22s ease,transform .46s cubic-bezier(.22,1,.36,1)}',
      '.lim-banner-fusao.visivel{opacity:1;transform:scale(1.1)}',
      '.lim-banner-pill{padding:11px 24px;border-radius:999px;border:1.5px solid rgba(192,132,252,.8);background:rgba(6,12,28,.88);color:#5eead4;font-family:"JetBrains Mono",monospace;font-size:.96rem;font-weight:700;letter-spacing:.12em;box-shadow:0 0 42px rgba(56,242,212,.55),0 0 26px rgba(192,132,252,.45)}',
      '.lim-card{position:relative;z-index:4;width:100%;max-width:500px;border-radius:24px;padding:28px 26px 24px;text-align:center;border:1.5px solid rgba(56,242,212,.72);background:radial-gradient(circle at 50% 0%,rgba(56,242,212,.22),transparent 54%),radial-gradient(circle at 86% 92%,rgba(192,132,252,.2),transparent 52%),linear-gradient(170deg,#0c152d 0%,#090e1f 55%,#140c24 100%);box-shadow:0 34px 80px -16px rgba(0,0,0,.95),0 0 58px rgba(56,242,212,.28),0 0 34px rgba(192,132,252,.22),inset 0 1px 0 rgba(255,255,255,.14);opacity:0;transform:translateY(28px) scale(.86);pointer-events:none;transition:opacity .55s ease,transform .62s cubic-bezier(.18,1,.32,1)}',
      '.lim-card.visivel{opacity:1;transform:translateY(0) scale(1);pointer-events:auto}',
      '.lim-pills{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}',
      '.lim-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 14px;border-radius:999px;border:1px solid rgba(56,242,212,.75);background:linear-gradient(90deg,rgba(56,242,212,.2),rgba(192,132,252,.24));color:#99f6e4;font-family:"JetBrains Mono",monospace;font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase}',
      '.lim-pill--bonus{border-color:rgba(253,224,71,.58);background:rgba(253,224,71,.14);color:#fef08a}',
      '.lim-halo-wrap{position:relative;width:190px;height:190px;margin:16px auto 12px;display:grid;place-items:center}',
      '.lim-halo-ring{position:absolute;inset:0;border-radius:50%;border:2px dashed rgba(56,242,212,.68);box-shadow:0 0 36px rgba(56,242,212,.38),inset 0 0 28px rgba(192,132,252,.24);animation:limSpin 15s linear infinite}',
      '.lim-halo-ring--2{inset:10px;border:1.5px solid rgba(192,132,252,.65);border-left-color:transparent;border-right-color:transparent;animation:limSpinRev 9s linear infinite}',
      '@keyframes limSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
      '@keyframes limSpinRev{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}',
      '.lim-brasao{position:relative;z-index:1;display:grid;place-items:center;filter:drop-shadow(0 0 22px rgba(56,242,212,.52)) drop-shadow(0 0 14px rgba(192,132,252,.38));animation:limLevitar 3.6s ease-in-out infinite}',
      '.lim-titulo{margin:4px 0 4px;font-family:"Newsreader",Georgia,serif;font-size:1.68rem;line-height:1.18;font-weight:600;background:linear-gradient(90deg,#5eead4,#c084fc,#fde047,#5eead4);-webkit-background-clip:text;background-clip:text;color:transparent}',
      '.lim-subtitulo{margin:0 0 14px;font-family:"JetBrains Mono",monospace;font-size:.73rem;color:#94a3b8;letter-spacing:.05em;text-transform:uppercase}',
      '.lim-foton-box{display:flex;align-items:center;gap:12px;text-align:left;margin:0 0 18px;padding:12px 14px;border-radius:14px;border:1px solid rgba(56,242,212,.3);background:rgba(7,13,28,.75)}',
      '.lim-foton-av{flex-shrink:0}',
      '.lim-foton-txt{font-size:.86rem;line-height:1.48;color:#e2e8f0}',
      '.lim-foton-txt strong{display:block;font-size:.76rem;color:#5eead4;letter-spacing:.04em;text-transform:uppercase;margin-bottom:2px}',
      '.lim-acoes{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
      '.lim-btn{appearance:none;border-radius:11px;padding:10px 18px;font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-size:.86rem;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:transform .16s ease}',
      '.lim-btn:hover{transform:translateY(-1px)}',
      '.lim-btn--pri{flex:1.3 1 190px;border:1px solid rgba(153,246,228,.75);background:linear-gradient(135deg,#2dd4bf,#a855f7);color:#041019;box-shadow:0 10px 26px -8px rgba(56,242,212,.55)}',
      '.lim-btn--sec{flex:0.8 1 120px;border:1px solid rgba(226,232,240,.24);background:rgba(255,255,255,.06);color:#e2e8f0}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'li-ins-mistica-styles';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function fecharAnimacaoInsigniaMistica(onClose) {
    if (insMisticaRafId) {
      cancelAnimationFrame(insMisticaRafId);
      insMisticaRafId = null;
    }
    var ov = document.getElementById('li-ins-mistica-overlay');
    if (ov) {
      ov.classList.remove('aberto');
      setTimeout(function () {
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
        if (typeof onClose === 'function') onClose();
      }, 360);
    } else if (typeof onClose === 'function') {
      onClose();
    }
  }

  function abrirAnimacaoInsigniaMistica(item, opcoes) {
    var opts = opcoes || {};
    var ins = item || Object.assign({}, INSIGNIA_MISTICA, { bonusEstrelas: obterBonusEstrelasInsignia('mistico') });
    injetarEstilosInsigniaMistica();

    var antigo = document.getElementById('li-ins-mistica-overlay');
    if (antigo && antigo.parentNode) antigo.parentNode.removeChild(antigo);
    if (insMisticaRafId) { cancelAnimationFrame(insMisticaRafId); insMisticaRafId = null; }

    var temasAtivos = obterTemasAtivos();
    var totalTemas = temasAtivos.length;
    var ehNoMural = (global.location && global.location.pathname && global.location.pathname.indexOf('mural-insignias') !== -1);

    var prismaSVG =
      '<svg class="lim-prisma-svg" viewBox="0 0 200 200" fill="none" aria-hidden="true">' +
      '  <defs>' +
      '    <radialGradient id="limCoreBg" cx="50%" cy="50%" r="54%"><stop offset="0%" stop-color="#115e59"/><stop offset="55%" stop-color="#2e1065"/><stop offset="100%" stop-color="#060b18"/></radialGradient>' +
      '    <linearGradient id="limRingGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38f2d4"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#fde047"/></linearGradient>' +
      '  </defs>' +
      '  <ellipse cx="100" cy="100" rx="88" ry="30" stroke="rgba(56,242,212,0.58)" stroke-width="1.6" transform="rotate(-30 100 100)"/>' +
      '  <ellipse cx="100" cy="100" rx="88" ry="30" stroke="rgba(192,132,252,0.58)" stroke-width="1.6" transform="rotate(30 100 100)"/>' +
      '  <ellipse cx="100" cy="100" rx="88" ry="30" stroke="rgba(253,224,71,0.45)" stroke-width="1.4" transform="rotate(90 100 100)"/>' +
      '  <polygon points="100,26 164,63 164,137 100,174 36,137 36,63" fill="url(#limCoreBg)" stroke="url(#limRingGrad)" stroke-width="3.6"/>' +
      '  <polygon points="100,44 148,72 148,128 100,156 52,128 52,72" fill="none" stroke="rgba(153,246,228,0.5)" stroke-width="1.4" stroke-dasharray="4 3"/>' +
      '  <text x="100" y="109" text-anchor="middle" fill="#ecfeff" font-family="Georgia,serif" font-size="30" font-weight="700">Ω</text>' +
      '</svg>';

    var bonusPill = ins.bonusEstrelas > 0
      ? '<span class="lim-pill lim-pill--bonus">+' + ins.bonusEstrelas + ' ★ Bônus</span>'
      : '';

    var ov = document.createElement('div');
    ov.id = 'li-ins-mistica-overlay';
    ov.className = 'lim-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML =
      '<canvas id="li-ins-mistica-canvas" class="lim-canvas"></canvas>' +
      '<div id="lim-flash" class="lim-flash"></div>' +
      '<span class="lim-formula" style="top:11%;left:9%">E = hν</span>' +
      '<span class="lim-formula" style="top:16%;right:10%;animation-delay:1.1s">v = E / B</span>' +
      '<span class="lim-formula" style="bottom:15%;left:11%;animation-delay:2.0s">2d = mλ</span>' +
      '<span class="lim-formula" style="bottom:18%;right:10%;animation-delay:.6s">P = σAT⁴</span>' +
      '<div id="lim-ato1" class="lim-ato1">' +
      '  <div class="lim-kicker">✦ Convergência do Laboratório · ' + totalTemas + '/' + totalTemas + ' Temas ✦</div>' +
      '  <div><button type="button" id="lim-prisma-btn" class="lim-prisma-btn" aria-label="Forjar a Insígnia Mística">' + prismaSVG + '</button></div>' +
      '  <h2 class="lim-prompt">Todos os experimentos convergiram</h2>' +
      '  <p class="lim-sub">Clique no núcleo hexagonal para forjar a Insígnia Mística</p>' +
      '</div>' +
      '<div id="lim-banner-fusao" class="lim-banner-fusao" aria-hidden="true"><span class="lim-banner-pill">✦ FUSÃO ESPECTRAL · FÓTON SUPREMO ✦</span></div>' +
      '<div id="lim-card" class="lim-card">' +
      '  <div class="lim-pills"><span class="lim-pill">✦ Insígnia Mística · ' + (ins.cod || 'ACERVO · Ω-01') + '</span>' + bonusPill + '</div>' +
      '  <div class="lim-halo-wrap">' +
      '    <div class="lim-halo-ring"></div>' +
      '    <div class="lim-halo-ring lim-halo-ring--2"></div>' +
      '    <div class="lim-brasao">' + gerarBrasaoSVG('mistico', 'mistico', null, 148) + '</div>' +
      '  </div>' +
      '  <h3 class="lim-titulo">' + (ins.nome || INSIGNIA_MISTICA.nome) + '</h3>' +
      '  <p class="lim-subtitulo">Todas as ' + totalTemas + ' simulações guiadas e ' + totalTemas + ' minigames ativos dominados</p>' +
      '  <div class="lim-foton-box">' +
      '    <div class="lim-foton-av">' + avatarFotonParaEntrega('mistico') + '</div>' +
      '    <div class="lim-foton-txt"><strong>Prof. Fóton · Honraria Máxima</strong><span>' + (ins.falaFoton || INSIGNIA_MISTICA.falaFoton) + '</span></div>' +
      '  </div>' +
      '  <div class="lim-acoes">' +
      (ehNoMural ? '' : '<a class="lim-btn lim-btn--sec" href="' + caminhoMuralRelativo() + '">Ver no Mural</a>') +
      '    <button type="button" id="lim-btn-fechar" class="lim-btn lim-btn--pri">Guardar no Museu Quântico</button>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('aberto'); });

    // Motor <canvas> — N orbes dos experimentos ativos em órbita -> Espiral de Fusão -> Ondas de Interferência & Fótons
    var canvas = document.getElementById('li-ins-mistica-canvas');
    var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    var W = 0, H = 0, t = 0, fase = 'orbita', espiralP = 0;
    var coresEspectro = ['#38f2d4', '#c084fc', '#fde047', '#38bdf8', '#f472b6', '#34d399'];
    var orbes = [];
    var qtdOrbes = Math.max(6, totalTemas);
    for (var o = 0; o < qtdOrbes; o++) {
      orbes.push({
        ang: (Math.PI * 2 * o) / qtdOrbes,
        vel: 0.012 + (o % 3) * 0.003,
        rxFator: 0.27 + (o % 2) * 0.07,
        ryFator: 0.16 + ((o + 1) % 3) * 0.05,
        inclinacao: (o * Math.PI) / qtdOrbes,
        cor: coresEspectro[o % coresEspectro.length],
        trilha: []
      });
    }
    var aneisInterferencia = [];
    var fotons = [];

    function redimensionar() {
      if (!canvas) return;
      W = canvas.width = global.innerWidth || 1280;
      H = canvas.height = global.innerHeight || 720;
    }
    redimensionar();

    function dispararFusaoCanvas() {
      var cx = W / 2, cy = H / 2;
      aneisInterferencia = [
        { r: 16, maxR: Math.max(W, H) * 0.78, alpha: 0.96, cor: '#38f2d4', lw: 5 },
        { r: 6, maxR: Math.max(W, H) * 0.66, alpha: 0.88, cor: '#c084fc', lw: 3.5 },
        { r: 2, maxR: Math.max(W, H) * 0.54, alpha: 0.82, cor: '#fde047', lw: 2.5 }
      ];
      for (var i = 0; i < 150; i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = 2.4 + Math.random() * 11.5;
        fotons.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 1.4 + Math.random() * 3.4,
          life: 1,
          decay: 0.007 + Math.random() * 0.012,
          cor: coresEspectro[i % coresEspectro.length]
        });
      }
    }

    function loopCanvas() {
      if (!ctx) return;
      t += 0.02;
      ctx.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2;
      var escala = Math.min(W, H);

      // Grade sutil de interferência espectral ao fundo
      ctx.save();
      ctx.globalAlpha = fase === 'orbita' ? 0.14 : 0.08;
      for (var r = 1; r <= 4; r++) {
        ctx.strokeStyle = r % 2 === 0 ? '#c084fc' : '#38f2d4';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r * escala * 0.12 + Math.sin(t * 2 + r) * 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Orbes dos experimentos ativos
      if (fase === 'orbita' || fase === 'espiral') {
        if (fase === 'espiral') espiralP = Math.min(1, espiralP + 0.032);
        var encolhe = fase === 'espiral' ? (1 - espiralP * espiralP) : 1;
        var acel = fase === 'espiral' ? (1 + espiralP * 7.5) : 1;

        for (var i = 0; i < orbes.length; i++) {
          var ob = orbes[i];
          ob.ang += ob.vel * acel;
          var lx = Math.cos(ob.ang) * escala * ob.rxFator * encolhe;
          var ly = Math.sin(ob.ang) * escala * ob.ryFator * encolhe;
          var cosI = Math.cos(ob.inclinacao), sinI = Math.sin(ob.inclinacao);
          var px = cx + lx * cosI - ly * sinI;
          var py = cy + lx * sinI + ly * cosI;

          ob.trilha.push({ x: px, y: py });
          if (ob.trilha.length > 18) ob.trilha.shift();

          // Rastro luminoso
          if (ob.trilha.length > 1) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(ob.trilha[0].x, ob.trilha[0].y);
            for (var k = 1; k < ob.trilha.length; k++) {
              ctx.lineTo(ob.trilha[k].x, ob.trilha[k].y);
            }
            ctx.strokeStyle = ob.cor;
            ctx.lineWidth = fase === 'espiral' ? 3 : 2;
            ctx.globalAlpha = 0.45;
            ctx.stroke();
            ctx.restore();
          }

          // Núcleo do orbe
          ctx.save();
          ctx.fillStyle = ob.cor;
          ctx.shadowColor = ob.cor;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(px, py, fase === 'espiral' ? 6.5 : 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Anéis de interferência pós-fusão
      for (var a = aneisInterferencia.length - 1; a >= 0; a--) {
        var an = aneisInterferencia[a];
        an.r += (an.maxR - an.r) * 0.08 + 7;
        an.alpha *= 0.945;
        if (an.alpha < 0.015) { aneisInterferencia.splice(a, 1); continue; }
        ctx.save();
        ctx.strokeStyle = an.cor;
        ctx.globalAlpha = an.alpha;
        ctx.lineWidth = an.lw;
        ctx.shadowColor = an.cor;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(cx, cy, an.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Fótons da explosão e brilho ambiente no Ato 3
      if (fase === 'revelado' && Math.random() < 0.35) {
        fotons.push({
          x: cx + (Math.random() - 0.5) * 320,
          y: cy + 160 + Math.random() * 80,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -(0.7 + Math.random() * 1.4),
          r: 1.3 + Math.random() * 2.2,
          life: 1,
          decay: 0.008 + Math.random() * 0.008,
          cor: coresEspectro[Math.floor(Math.random() * coresEspectro.length)]
        });
      }

      for (var f = fotons.length - 1; f >= 0; f--) {
        var p = fotons[f];
        p.x += p.vx;
        p.y += p.vy;
        if (fase !== 'revelado') { p.vx *= 0.97; p.vy *= 0.97; }
        p.life -= p.decay;
        if (p.life <= 0) { fotons.splice(f, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.cor;
        ctx.shadowColor = p.cor;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      insMisticaRafId = requestAnimationFrame(loopCanvas);
    }
    insMisticaRafId = requestAnimationFrame(loopCanvas);

    var btnPrisma = document.getElementById('lim-prisma-btn');
    var ato1 = document.getElementById('lim-ato1');
    var flashEl = document.getElementById('lim-flash');
    var bannerEl = document.getElementById('lim-banner-fusao');
    var cardEl = document.getElementById('lim-card');
    var jaFundiu = false;

    function iniciarFusao() {
      if (jaFundiu) return;
      jaFundiu = true;
      fase = 'espiral';
      if (btnPrisma) btnPrisma.classList.add('fundindo');

      setTimeout(function () {
        fase = 'revelado';
        if (ato1) ato1.classList.add('saindo');
        if (flashEl) flashEl.classList.add('ativo');
        dispararFusaoCanvas();

        setTimeout(function () {
          if (flashEl) flashEl.classList.remove('ativo');
          if (bannerEl) bannerEl.classList.add('visivel');
        }, 220);

        setTimeout(function () {
          if (bannerEl) bannerEl.classList.remove('visivel');
          if (ato1) ato1.style.display = 'none';
          if (cardEl) cardEl.classList.add('visivel');
        }, 880);
      }, 580);
    }

    if (btnPrisma) btnPrisma.addEventListener('click', iniciarFusao);
    var btnFechar = document.getElementById('lim-btn-fechar');
    if (btnFechar) {
      btnFechar.addEventListener('click', function () {
        fecharAnimacaoInsigniaMistica(opts.onClose);
      });
    }
  }

  /* ==========================================================================
     7. ESCUTA AUTOMÁTICA DO BANCO DE ESTRELAS & SINCRONIZAÇÃO INICIAL
     ========================================================================== */
  global.addEventListener('lab-estrelas-alterado', function (e) {
    var detalhe = (e && e.detail) || {};
    var origem = String(detalhe.origem || '');
    if (origem === 'insignias') return;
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
    exibirEntrega: function (item) { if (item) exibirFilaEntrega([item]); },
    misticoConquistado: function () { return misticoJaConquistado(lerDados()); },
    equiparMistico: equiparMisticoSchrodinger,
    conquistarMistico: function (origem) {
      concederMisticoSeNovo(lerDados(), origem || 'teste-loja');
      abrirAnimacaoMistica();
    },
    abrirAnimacaoMistica: abrirAnimacaoMistica,
    abrirAnimacaoInsigniaMistica: function (opcoes) {
      var opts = opcoes || {};
      var item = Object.assign({}, INSIGNIA_MISTICA, {
        bonusEstrelas: obterBonusEstrelasInsignia('mistico')
      });
      abrirAnimacaoInsigniaMistica(item, opts);
    },
    testarComboMistico: function () {
      var item = Object.assign({}, INSIGNIA_MISTICA, {
        bonusEstrelas: obterBonusEstrelasInsignia('mistico')
      });
      abrirAnimacaoInsigniaMistica(item, {
        onClose: function () {
          setTimeout(abrirAnimacaoMistica, 260);
        }
      });
    }
  };
})(window);
