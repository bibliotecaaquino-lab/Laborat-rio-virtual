/**
 * mapa-quantico.js (v2.1 — Overworld & Sub-mapa 16-bit Pixel Art + Prof. Fóton Oficial)
 * Componente reutilizável de Mapa Quântico para o Laboratório Virtual de
 * Estrutura da Matéria (FCT Unesp · Presidente Prudente).
 *
 * Baseado no design 16-bit Pixel Art horizontal, integrado ao Prof. Fóton oficial
 * (prof-foton.js) e ao motor de minigames (motor-minigame.js).
 *
 * Suporta dois modos automáticos em MapaQuantico.renderizar(alvo, opcoes):
 *  1) Modo Minigame (quando opcoes.aoEntrarMundo é fornecido — usado pelo motor-minigame.js):
 *     Renderiza o Sub-mapa Horizontal 16-bit do experimento atual com as fases/mundos
 *     lado a lado, trilha conectada, estrelas pixel art conquistadas, cadeados sequenciais
 *     e o Prof. Fóton oficial flutuando sobre o mundo em foco.
 *  2) Modo Overworld Geral (quando chamado sem aoEntrarMundo):
 *     Renderiza o Overworld Panorâmico dos 9 Mundos (M1 → M9), sub-mapas e catálogo horizontal.
 */
(function (global) {
  "use strict";

  var STYLE_ID = "mapa-quantico-styles-v2-2";
  var FONTS_ID = "mapa-quantico-fonts-v2";
  var DEFAULT_STORAGE_KEY = "lab-mapa-quantico-9mundos-v1";
  var MINIGAME_STORAGE_KEY = "lab_minigames_v1";
  var MODAL_ID = "mq-modal-fase-global";
  var TOAST_ID = "mq-toast-global";

  var instanciasPorEl = new WeakMap();

  /* ============================================================================
     1. DADOS OFICIAIS DOS 9 MUNDOS E 27 FASES (ORDEM OFICIAL DO LABORATÓRIO)
     ============================================================================ */
  var MUNDOS_PADRAO = [
    /* ===================== RODADA 1 ===================== */
    {
      numero: 1,
      rodada: 1,
      rotulo: "MUNDO 01",
      curto: "R1 · MUNDO 1",
      atalho: "M1",
      id: "mundo02-deflexao",
      minigameId: "thomson",
      experimentoId: "deflexao-eletrons-campos",
      simuladorUrl: "simulações e jogos/thomson/thomson.html",
      experimentoUrl: "experimentos.html?id=deflexao-eletrons-campos",
      categoria: "ELÉTRON",
      cor: "#38bdf8",
      corClara: "#0284c7",
      titulo: "Investigando a deflexão de elétrons em campos elétricos e magnéticos",
      descricao: "Tubo de Thomson interativo: investigue a trajetória parabólica de elétrons em campo elétrico, a deflexão circular em campo magnético e o equilíbrio entre os dois campos.",
      falaFoton: "Bem-vindo à <strong>Rodada 1</strong>! Comece observando como campos elétricos e magnéticos desviam o feixe no Tubo de Thomson. Você pode explorar o simulador primeiro ou partir direto para as 3 fases do desafio.",
      tags: ["deflexão de elétrons", "campo elétrico", "campo magnético"],
      fases: [
        { id: "mundo02-fase1", codigo: "1-1", titulo: "Fundamentos & Previsão", desc: "Quiz e previsão física sobre o feixe de elétrons no tubo.", emblema: "parabola", jogoUrl: "simulações e jogos/thomson/jogo.html" },
        { id: "mundo02-fase2", codigo: "1-2", titulo: "Desafios no Tubo", desc: "Calibração prática de campo elétrico e bobinas de Helmholtz.", emblema: "arco", jogoUrl: "simulações e jogos/thomson/jogo.html" },
        { id: "mundo02-fase3", codigo: "1-3", titulo: "Chefe Final · Razão e/m", desc: "Desafio final para determinar a razão carga-massa do elétron.", emblema: "equilibrio", jogoUrl: "simulações e jogos/thomson/jogo.html" }
      ]
    },
    {
      numero: 2,
      rodada: 1,
      rotulo: "MUNDO 02",
      curto: "R1 · MUNDO 2",
      atalho: "M2",
      id: "mundo04-carga-especifica",
      minigameId: "carga-especifica",
      experimentoId: "carga-especifica-eletron",
      simuladorUrl: "simulações e jogos/carga especifica do eletron/index.html",
      experimentoUrl: "experimentos.html?id=carga-especifica-eletron",
      categoria: "ELÉTRON",
      cor: "#38bdf8",
      corClara: "#0284c7",
      titulo: "Determinação da Carga Específica do Elétron",
      descricao: "Simulação didática com tubo de feixe fino e bobinas de Helmholtz: ajuste a tensão de aceleração U e a corrente I para medir o raio da órbita circular e determinar e/m.",
      falaFoton: "Agora que você domina a deflexão magnética, use as bobinas de Helmholtz para fechar a órbita do feixe no bulbo e medir a razão <strong>e/m</strong>. O progresso aqui vale igualmente para suas estrelas e insígnias!",
      tags: ["carga específica", "e/m", "elétron"],
      fases: [
        { id: "mundo04-fase1", codigo: "2-1", titulo: "Ação do Campo Magnético & Previsão", desc: "Feixe livre, força centrípeta, variação da tensão U e força magnética no bulbo.", emblema: "feixe", jogoUrl: "simulações e jogos/carga especifica do eletron/jogo.html" },
        { id: "mundo04-fase2", codigo: "2-2", titulo: "Desafios nas Bobinas de Helmholtz", desc: "Calibração prática da corrente I e tensão U para encaixar a órbita no cursor.", emblema: "bobina", jogoUrl: "simulações e jogos/carga especifica do eletron/jogo.html" },
        { id: "mundo04-fase3", codigo: "2-3", titulo: "Chefe Final · Razão Carga-Massa e/m", desc: "Linearização U × I², coeficiente angular α e determinação de e/mₑ.", emblema: "orbita", jogoUrl: "simulações e jogos/carga especifica do eletron/jogo.html" }
      ]
    },
    {
      numero: 3,
      rodada: 1,
      rotulo: "MUNDO 03",
      curto: "R1 · MUNDO 3",
      atalho: "M3",
      id: "mundo01-fotoeletrico",
      minigameId: "planck",
      experimentoId: "planck",
      simuladorUrl: "simulações e jogos/planck/index.html",
      experimentoUrl: "experimentos.html?id=planck",
      categoria: "EFEITO FOTOELÉTRICO",
      cor: "#a78bfa",
      corClara: "#7c3aed",
      titulo: "Determinação da Constante de Planck",
      descricao: "Simulação interativa do efeito fotoelétrico: mede-se a tensão de corte U₀ para diferentes filtros interferenciais e ajusta-se a reta U₀ × ν para obter a constante de Planck.",
      falaFoton: "Fechando a <strong>Rodada 1</strong> com chave de ouro! Meça a tensão de corte U₀ com diferentes filtros interferenciais para descobrir a constante de Planck <strong>h</strong> no simulador e no jogo.",
      tags: ["planck", "fotoelétrico", "fóton"],
      fases: [
        { id: "mundo01-fase1", codigo: "3-1", titulo: "Intensidade & Efeito Fotoelétrico", desc: "Quiz e previsão sobre fótons, intensidade luminosa e carregamento do capacitor.", emblema: "filtro", jogoUrl: "simulações e jogos/planck/jogo.html" },
        { id: "mundo01-fase2", codigo: "3-2", titulo: "Desafios na Bancada Óptica", desc: "Medição prática da tensão de corte U₀ com filtros interferenciais e conservação de energia.", emblema: "tensao", jogoUrl: "simulações e jogos/planck/jogo.html" },
        { id: "mundo01-fase3", codigo: "3-3", titulo: "Chefe Final · Constante de Planck", desc: "Análise gráfica U₀ × ν, cálculo de h, função trabalho W e frequência de corte ν₀.", emblema: "reta", jogoUrl: "simulações e jogos/planck/jogo.html" }
      ]
    },
    /* ===================== RODADA 2 ===================== */
    {
      numero: 4,
      rodada: 2,
      rotulo: "MUNDO 04",
      curto: "R2 · MUNDO 4",
      atalho: "M4",
      id: "mundo05-filtro-wien",
      minigameId: "filtro-wien",
      experimentoId: "filtro-wien-carga-especifica",
      simuladorUrl: "simulações e jogos/filtro-wien/index.html",
      experimentoUrl: "experimentos.html?id=filtro-wien-carga-especifica",
      categoria: "ELÉTRON",
      cor: "#38bdf8",
      corClara: "#0284c7",
      titulo: "Filtro de Wien para determinar a carga específica do elétron",
      descricao: "Simulação interativa do filtro de velocidade (filtro de Wien) no tubo de Thomson: ajuste os campos elétrico e magnético cruzados para compensar a deflexão do feixe e determinar e/m.",
      falaFoton: "Bem-vindo à <strong>Rodada 2</strong>! Aqui você equilibra força elétrica e magnética (Fₑ = F_B) no Filtro de Wien para selecionar velocidades e confirmar a razão e/m. Experimente a bancada ou encare as fases!",
      tags: ["filtro de wien", "velocidade", "e/m"],
      fases: [
        { id: "mundo05-fase1", codigo: "4-1", titulo: "Força Resultante & Equilíbrio", desc: "Compensação FE = FB, proporcionalidade I × Up e sentidos de deflexão no tubo.", emblema: "cruzados", jogoUrl: "simulações e jogos/filtro-wien/jogo.html" },
        { id: "mundo05-fase2", codigo: "4-2", titulo: "Desafios no Filtro de Velocidade", desc: "Calibração prática do sentido e da corrente I para anular o desvio do feixe.", emblema: "vetor", jogoUrl: "simulações e jogos/filtro-wien/jogo.html" },
        { id: "mundo05-fase3", codigo: "4-3", titulo: "Chefe Final · Carga Específica e/m", desc: "Determinação de e/m, variação de Ua e a invariância da constante do elétron.", emblema: "velocidade", jogoUrl: "simulações e jogos/filtro-wien/jogo.html" }
      ]
    },
    {
      numero: 5,
      rodada: 2,
      rotulo: "MUNDO 05",
      curto: "R2 · MUNDO 5",
      atalho: "M5",
      id: "mundo03-michelson",
      minigameId: "michelson",
      experimentoId: "interferometro-michelson",
      simuladorUrl: "simulações e jogos/michelson/index.html",
      experimentoUrl: "experimentos.html?id=interferometro-michelson",
      categoria: "ÓPTICA",
      cor: "#f43f5e",
      corClara: "#dc2626",
      titulo: "Interferômetro de Michelson",
      descricao: "Simulação interativa com laser He-Ne: observe franjas de interferência na tela, ajuste o micrômetro com engrenagem redutora e determine o comprimento de onda λ.",
      falaFoton: "Prepare o laser He-Ne! As 3 fases guiadas do <strong>Interferômetro de Michelson</strong> já estão ativas na arena 16-bit, além do simulador livre e do roteiro teórico.",
      tags: ["michelson", "interferometria", "laser"],
      fases: [
        { id: "mundo03-fase1", codigo: "5-1", titulo: "Divisor de Feixe & Franjas", desc: "Coerência do laser He-Ne, caminho óptico 2Δd e contagem de franjas.", emblema: "franjas", jogoUrl: "simulações e jogos/michelson/jogo.html" },
        { id: "mundo03-fase2", codigo: "5-2", titulo: "Micrômetro & Engrenagem", desc: "Fórmula λ = 2Δd/N, redução mecânica e controle de folga (backlash).", emblema: "engrenagem", jogoUrl: "simulações e jogos/michelson/jogo.html" },
        { id: "mundo03-fase3", codigo: "5-3", titulo: "Chefe Final · Espectro He-Ne", desc: "Determinação de λ, incerteza relativa e placa compensadora.", emblema: "onda", jogoUrl: "simulações e jogos/michelson/jogo.html" }
      ]
    },
    {
      numero: 6,
      rodada: 2,
      rotulo: "MUNDO 06",
      curto: "R2 · MUNDO 6",
      atalho: "M6",
      id: "mundo06-stefan-boltzmann",
      minigameId: "stefan-boltzmann",
      experimentoId: "lei-stefan-boltzmann",
      simuladorUrl: "simulações e jogos/stefan-boltzmann/index.html",
      experimentoUrl: "experimentos.html?id=lei-stefan-boltzmann",
      categoria: "RADIAÇÃO TÉRMICA",
      cor: "#fb923c",
      corClara: "#ea580c",
      titulo: "Lei de Stefan-Boltzmann",
      descricao: "Simulação interativa da radiação de corpo negro: meça a tensão na termopilha de Moll em função de T e de T⁴ − T₀⁴, investigue o equilíbrio radiativo e observe o efeito da janela de vidro.",
      falaFoton: "Encerrando a <strong>Rodada 2</strong> com radiação de corpo negro! Teste o forno e a janela de vidro no simulador ou avance direto nas 3 fases para testar a lei <strong>T⁴</strong>.",
      tags: ["stefan-boltzmann", "corpo negro", "radiação"],
      fases: [
        { id: "mundo06-fase1", codigo: "6-1", titulo: "Equilíbrio Radiativo & Fluxo Líquido", desc: "Trocas térmicas em T = T₀, fluxo inverso (T < T₀) e papel da temperatura ambiente.", emblema: "forno", jogoUrl: "simulações e jogos/stefan-boltzmann/jogo.html" },
        { id: "mundo06-fase2", codigo: "6-2", titulo: "Desafios na Potência T⁴", desc: "Calibração prática do forno de corpo negro e da janela de vidro na bancada.", emblema: "potencia", jogoUrl: "simulações e jogos/stefan-boltzmann/jogo.html" },
        { id: "mundo06-fase3", codigo: "6-3", titulo: "Chefe Final · Janela de Vidro & Linearização", desc: "Absorção no infravermelho, fator T⁴ e significado físico do coeficiente angular.", emblema: "janela", jogoUrl: "simulações e jogos/stefan-boltzmann/jogo.html" }
      ]
    },
    /* ===================== RODADA 3 ===================== */
    {
      numero: 7,
      rodada: 3,
      rotulo: "MUNDO 07",
      curto: "R3 · MUNDO 7",
      atalho: "M7",
      id: "mundo07-millikan",
      minigameId: "millikan",
      experimentoId: "gota-de-oleo-millikan",
      simuladorUrl: "simulações e jogos/gota-de-oleo-millikan/index.html",
      experimentoUrl: "experimentos.html?id=gota-de-oleo-millikan",
      categoria: "FÍSICA ATÔMICA",
      cor: "#facc15",
      corClara: "#b45309",
      titulo: "Determinação da Carga Elementar pelo Método da Gota de Óleo de Millikan",
      descricao: "Experimento de Millikan em capacitor de placas paralelas: observe gotas de óleo carregadas sob campo elétrico, meça velocidades de queda e subida e verifique a quantização da carga elétrica q = n·e.",
      falaFoton: "Bem-vindo à <strong>Rodada 3</strong>! Encare as 3 fases guiadas do <strong>Experimento de Millikan</strong> ou equilibre gotas de óleo no simulador para verificar a quantização da carga elétrica.",
      tags: ["millikan", "gota de óleo", "carga elementar", "quantização"],
      fases: [
        { id: "mundo07-fase1", codigo: "7-1", titulo: "Método da Flutuação", desc: "Equilíbrio da gota de óleo no campo elétrico e suspensão estática.", emblema: "gota", jogoUrl: "simulações e jogos/gota-de-oleo-millikan/jogo.html" },
        { id: "mundo07-fase2", codigo: "7-2", titulo: "Queda, Subida & Stokes", desc: "Velocidade terminal, cálculo do raio da gota e arrasto viscoso de Stokes.", emblema: "capacitor", jogoUrl: "simulações e jogos/gota-de-oleo-millikan/jogo.html" },
        { id: "mundo07-fase3", codigo: "7-3", titulo: "Chefe Final · Quantização da Carga", desc: "Múltiplos inteiros q = n·e e determinação da carga elementar.", emblema: "histograma", jogoUrl: "simulações e jogos/gota-de-oleo-millikan/jogo.html" }
      ]
    },
    {
      numero: 8,
      rodada: 3,
      rotulo: "MUNDO 08",
      curto: "R3 · MUNDO 8",
      atalho: "M8",
      id: "mundo08-cubo-leslie",
      minigameId: "cubo-de-leslie",
      experimentoId: "cubo-de-leslie",
      simuladorUrl: "simulações e jogos/cubo-de-leslie/index.html",
      experimentoUrl: "experimentos.html?id=cubo-de-leslie",
      categoria: "RADIAÇÃO TÉRMICA",
      cor: "#fb923c",
      corClara: "#ea580c",
      titulo: "Confirmando as leis da radiação com o cubo de Leslie",
      descricao: "Estudo comparativo da emissão térmica das quatro superfícies do cubo de Leslie (preta, branca, metálica fosca e metálica polida) com termopilha de Moll para confirmar as leis de Kirchhoff e Stefan-Boltzmann.",
      falaFoton: "Hora de testar o <strong>Cubo de Leslie</strong>! Encare as 3 fases guiadas na arena 16-bit ou abra o simulador para comparar as 4 faces com a termopilha de Moll e confirmar a lei de Kirchhoff.",
      tags: ["cubo de leslie", "kirchhoff", "stefan-boltzmann", "termopilha"],
      fases: [
        { id: "mundo08-fase1", codigo: "8-1", titulo: "Faces & Emissividade", desc: "Comparação da radiação emitida pelas quatro faces do cubo à mesma temperatura.", emblema: "cubo", jogoUrl: "simulações e jogos/cubo-de-leslie/jogo.html" },
        { id: "mundo08-fase2", codigo: "8-2", titulo: "Termopilha de Moll", desc: "Medição da tensão térmica U durante o resfriamento e efeito Seebeck.", emblema: "termopilha", jogoUrl: "simulações e jogos/cubo-de-leslie/jogo.html" },
        { id: "mundo08-fase3", codigo: "8-3", titulo: "Chefe Final · Kirchhoff & T⁴", desc: "Ajuste linear U × (T⁴ − T₀⁴) e comportamento de corpos cinzentos.", emblema: "espectro", jogoUrl: "simulações e jogos/cubo-de-leslie/jogo.html" }
      ]
    },
    {
      numero: 9,
      rodada: 3,
      rotulo: "MUNDO 09",
      curto: "R3 · MUNDO 9",
      atalho: "M9",
      id: "mundo09-manto-radioativo",
      minigameId: "geiger-muller",
      experimentoId: "geiger-muller-radiacao",
      simuladorUrl: "simulações e jogos/geiger-muller-radiacao/index.html",
      experimentoUrl: "experimentos.html?id=geiger-muller-radiacao",
      categoria: "FÍSICA NUCLEAR",
      cor: "#22c55e",
      corClara: "#15803d",
      titulo: "Detecção da radiação emitida por um manto de gás radioativo",
      descricao: "Detecção de radiação ionizante com tubo Geiger-Müller: determine taxas de pulsos em função do tempo, meça a radiação de fundo N₀, teste diafragmas de chumbo e mapeie a distribuição angular.",
      falaFoton: "Último mundo da <strong>Rodada 3</strong>! Encare as 3 fases guiadas de <strong>Geiger-Müller</strong> na arena 16-bit ou abra o simulador para medir radiação de fundo N₀, testar blindagens e mapear ângulos.",
      tags: ["geiger-müller", "radioatividade", "radiação de fundo", "manto de gás"],
      fases: [
        { id: "mundo09-fase1", codigo: "9-1", titulo: "Pulsos & Fundo N₀", desc: "Contagem de pulsos N × t, avalanche de ionização e distinção da radiação de fundo.", emblema: "geiger", jogoUrl: "simulações e jogos/geiger-muller-radiacao/jogo.html" },
        { id: "mundo09-fase2", codigo: "9-2", titulo: "Blindagem & Diafragmas", desc: "Atenuação com chumbo e relação entre área do diafragma e taxa de pulsos.", emblema: "diafragma", jogoUrl: "simulações e jogos/geiger-muller-radiacao/jogo.html" },
        { id: "mundo09-fase3", codigo: "9-3", titulo: "Chefe Final · Distribuição Angular", desc: "Mapeamento da emissão radioativa, isotropia e lei do inverso do quadrado.", emblema: "angular", jogoUrl: "simulações e jogos/geiger-muller-radiacao/jogo.html" }
      ]
    },
    /* ===================== ATO FINAL · CHEFE FINAL ===================== */
    {
      numero: 10,
      rodada: 4,
      rotulo: "ATO FINAL",
      curto: "⚡ CHEFE FINAL",
      atalho: "BOSS",
      id: "mundo10-catastrofe",
      minigameId: "boss-catastrofe",
      experimentoId: "boss-catastrofe",
      ehBossFinal: true,
      bossUrl: "boss-catastrofe.html",
      simuladorUrl: null,
      experimentoUrl: null,
      categoria: "CHEFE FINAL",
      cor: "#c084fc",
      corClara: "#7c3aed",
      titulo: "A Câmara da Catástrofe · Ultravioleta",
      descricao: "Batalha final 16-bit interativa contra A Catástrofe do Ultravioleta! Integra os 9 experimentos em 4 mecânicas anti-IA (calibração ao vivo, projéteis, gráficos sabotados e clímax) + Modo Boss Rush 28.",
      falaFoton: "Chegamos ao <strong>Ato Final</strong>! Enfrente <strong>A Catástrofe do Ultravioleta</strong> operando física ao vivo, conquiste a Relíquia Lendária e libere o Modo Boss Rush 28!",
      tags: ["chefe final", "boss rush", "catástrofe do ultravioleta", "9 experimentos"],
      fases: [
        { id: "mundo10-fase1", codigo: "BOSS", titulo: "A Catástrofe do Ultravioleta", desc: "Batalha final em 4 fases + Modo Boss Rush 28 com premiação especial e certificado de honra.", emblema: "catastrofe", jogoUrl: "boss-catastrofe.html" }
      ]
    }
  ];

  /* Mapeamento de tema/id do minigame ou experimento -> metadados oficiais de mundo */
  var TEMA_PARA_MUNDO_ID = {
    "planck": "mundo01-fotoeletrico",
    "fotoeletrico": "mundo01-fotoeletrico",
    "mundo01-fotoeletrico": "mundo01-fotoeletrico",
    "thomson": "mundo02-deflexao",
    "deflexao": "mundo02-deflexao",
    "deflexao-eletrons-campos": "mundo02-deflexao",
    "mundo02-deflexao": "mundo02-deflexao",
    "michelson": "mundo03-michelson",
    "interferometro-michelson": "mundo03-michelson",
    "mundo03-michelson": "mundo03-michelson",
    "carga-especifica": "mundo04-carga-especifica",
    "carga_especifica": "mundo04-carga-especifica",
    "carga-especifica-eletron": "mundo04-carga-especifica",
    "mundo04-carga-especifica": "mundo04-carga-especifica",
    "filtro-wien": "mundo05-filtro-wien",
    "filtro-wien-carga-especifica": "mundo05-filtro-wien",
    "wien": "mundo05-filtro-wien",
    "mundo05-filtro-wien": "mundo05-filtro-wien",
    "stefan-boltzmann": "mundo06-stefan-boltzmann",
    "lei-stefan-boltzmann": "mundo06-stefan-boltzmann",
    "stefan": "mundo06-stefan-boltzmann",
    "mundo06-stefan-boltzmann": "mundo06-stefan-boltzmann",
    "millikan": "mundo07-millikan",
    "gota-de-oleo": "mundo07-millikan",
    "gota-de-oleo-millikan": "mundo07-millikan",
    "mundo01-millikan": "mundo07-millikan",
    "mundo07-millikan": "mundo07-millikan",
    "leslie": "mundo08-cubo-leslie",
    "cubo-de-leslie": "mundo08-cubo-leslie",
    "mundo02-cubo-leslie": "mundo08-cubo-leslie",
    "mundo08-cubo-leslie": "mundo08-cubo-leslie",
    "geiger": "mundo09-manto-radioativo",
    "geiger-muller": "mundo09-manto-radioativo",
    "geiger-muller-radiacao": "mundo09-manto-radioativo",
    "radioatividade": "mundo09-manto-radioativo",
    "manto-radioativo": "mundo09-manto-radioativo",
    "mundo03-manto-radioativo": "mundo09-manto-radioativo",
    "mundo09-manto-radioativo": "mundo09-manto-radioativo"
  };

  function resolverMundoPorTema(tema) {
    var chave = String(tema || "thomson").toLowerCase().trim();
    var idAlvo = TEMA_PARA_MUNDO_ID[chave] || chave;
    for (var i = 0; i < MUNDOS_PADRAO.length; i++) {
      if (MUNDOS_PADRAO[i].id === idAlvo) return MUNDOS_PADRAO[i];
    }
    return MUNDOS_PADRAO[0]; // Fallback: Tubo de Thomson (M1)
  }

  /* ============================================================================
     2. UTILITÁRIOS SEGUROS (CLONAGEM, ESCAPE, HASH, TEMA E PERMISSÃO ADM)
     ============================================================================ */
  function clonarMundos(lista) {
    return lista.map(function (m, idx) {
      var numero = typeof m.numero === "number" ? m.numero : idx + 1;
      var rodada = typeof m.rodada === "number" ? m.rodada : Math.floor(idx / 3) + 1;
      var pad = String(numero).padStart(2, "0");
      var fasesOriginais = Array.isArray(m.fases) ? m.fases : [];
      return {
        numero: numero,
        rodada: rodada,
        rotulo: m.rotulo || "MUNDO " + pad,
        curto: m.curto || "R" + rodada + " · MUNDO " + numero,
        atalho: m.atalho || "M" + numero,
        id: m.id || "mundo-" + pad,
        minigameId: m.minigameId || null,
        experimentoId: m.experimentoId || null,
        simuladorUrl: m.simuladorUrl || null,
        experimentoUrl: m.experimentoUrl || null,
        categoria: m.categoria || "FÍSICA MODERNA",
        cor: m.cor || "#38bdf8",
        corClara: m.corClara || m.cor || "#0284c7",
        titulo: m.titulo || "Mundo " + numero,
        descricao: m.descricao || "",
        falaFoton: m.falaFoton || "",
        tags: Array.isArray(m.tags) ? m.tags.slice() : [],
        fases: fasesOriginais.map(function (f, fIdx) {
          return {
            id: f.id || (m.id || "mundo-" + pad) + "-fase" + (fIdx + 1),
            codigo: f.codigo || numero + "-" + (fIdx + 1),
            titulo: f.titulo || "Slot de Jogo " + (fIdx + 1) + " · Em preparação",
            desc: f.desc || "Espaço reservado para este jogo.",
            emblema: f.emblema || "orbita",
            jogoUrl: f.jogoUrl || null
          };
        })
      };
    });
  }

  function escaparHTML(valor) {
    return String(valor == null ? "" : valor)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function temaEhClaro() {
    return document.documentElement.dataset.tema === "claro";
  }

  function ehModoAdm() {
    try {
      return Boolean(global.LabPerfil && typeof global.LabPerfil.ehModoDev === "function" && global.LabPerfil.ehModoDev());
    } catch (_) {
      return false;
    }
  }

  function simulacaoMundoConcluida(m) {
    if (!m || !m.experimentoId) return false;
    try {
      return Boolean(global.LabEstrelas && typeof global.LabEstrelas.simulacaoConcluida === "function" && global.LabEstrelas.simulacaoConcluida(m.experimentoId));
    } catch (_) {
      return false;
    }
  }

  function mundoTemJogoAtivo(m) {
    return Boolean(m && Array.isArray(m.fases) && m.fases.some(function (f) { return Boolean(f && f.jogoUrl); }));
  }

  function corAtivaMundo(m) {
    if (!m) return temaEhClaro() ? "#0284c7" : "#38bdf8";
    return temaEhClaro() ? (m.corClara || m.cor || "#0284c7") : (m.cor || "#38bdf8");
  }

  function hexParaRgb(hex) {
    var h = String(hex || "").replace("#", "").trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return "56, 189, 248";
    var n = parseInt(h, 16);
    if (isNaN(n)) return "56, 189, 248";
    return ((n >> 16) & 255) + ", " + ((n >> 8) & 255) + ", " + (n & 255);
  }

  function lerProgressoRealMinigames() {
    try {
      var raw = localStorage.getItem(MINIGAME_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && parsed.experimentos) {
          return parsed.experimentos;
        }
      }
    } catch (_) {}
    return {};
  }

  function atualizarHashURL(novoHash) {
    try {
      var proto = window.location.protocol;
      if (proto === "blob:" || proto === "data:" || proto === "about:") return;
      var urlBase = window.location.href.split("#")[0];
      var destino = novoHash ? urlBase + "#" + String(novoHash).replace(/^#/, "") : urlBase;
      history.replaceState(null, "", destino);
    } catch (_) {}
  }

  function lerEstrelasSalvas(storageKey) {
    try {
      var raw = localStorage.getItem(storageKey);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (_) {}
    return {};
  }

  function salvarEstrelas(storageKey, mapa) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(mapa));
    } catch (_) {}
  }

  /* ============================================================================
     3. INJEÇÃO DE FONTES E ESTILOS ESCOPADOS (.mq-*)
     ============================================================================ */
  function injetarFontes() {
    if (document.getElementById(FONTS_ID)) return;
    if (document.querySelector('link[href*="Pixelify+Sans"]')) return;
    var link = document.createElement("link");
    link.id = FONTS_ID;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=Pixelify+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);
  }

  function injetarEstilos() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      /* Tokens escopados sincronizados com o tema do index.html */
      ".mq-root, .mq-modal-backdrop, .mq-toast-msg {",
      "  --mq-bg-elevado: var(--bg-elevado, #121822);",
      "  --mq-bg-card: var(--bg-card, #141b26);",
      "  --mq-bg-card-hover: var(--bg-card-hover, #192230);",
      "  --mq-bg-item: var(--bg-item, rgba(12, 16, 23, 0.56));",
      "  --mq-bg-input: var(--bg-input, rgba(20, 27, 38, 0.82));",
      "  --mq-bg-backdrop: var(--bg-modal-backdrop, rgba(6, 9, 14, 0.82));",
      "  --mq-grade-cor: var(--grade-cor, rgba(255, 255, 255, 0.025));",
      "  --mq-borda: var(--borda, rgba(226, 232, 240, 0.09));",
      "  --mq-borda-forte: var(--borda-forte, rgba(226, 232, 240, 0.18));",
      "  --mq-txt: var(--txt, #f1efe9);",
      "  --mq-txt-2: var(--txt-2, #b6c0cf);",
      "  --mq-muted: var(--muted, #7c889b);",
      "  --mq-muted-2: var(--muted-2, #556175);",
      "  --mq-accent: var(--accent, #6cb4ee);",
      "  --mq-ouro: var(--ouro, #e5a93c);",
      "  --mq-ouro-vivo: #fbbf24;",
      "  --mq-ouro-claro: #fde68a;",
      "  --mq-ouro-suave: rgba(251, 191, 36, 0.11);",
      "  --mq-ouro-borda: rgba(251, 191, 36, 0.44);",
      "  --mq-pixel-sombra: #05080d;",
      "  --mq-pixel-borda: rgba(226, 232, 240, 0.24);",
      "  --mq-pixel-bevel: rgba(255, 255, 255, 0.1);",
      "  --mq-ilha-bg: #131b29;",
      "  --mq-ilha-base: #0b1019;",
      "  --mq-ilha-lock-bg: #111620;",
      "  --mq-ceu-topo: #080d18;",
      "  --mq-ceu-meio: #0e1729;",
      "  --mq-ceu-base: #152138;",
      "  --mq-montanha-1: #0c1424;",
      "  --mq-montanha-2: #101a2e;",
      "  --mq-nuvem: rgba(148, 184, 224, 0.15);",
      "  --mq-path-idle: rgba(148, 163, 184, 0.36);",
      "  --mq-btn-pri-bg: var(--btn-pri-bg, #f1efe9);",
      "  --mq-btn-pri-txt: var(--btn-pri-txt, #0c1017);",
      "  --mq-sombra-card: var(--sombra-card, none);",
      "  --mq-sombra-hover: var(--sombra-hover, 0 14px 32px -18px rgba(0, 0, 0, 0.72));",
      "  --mq-sombra-modal: var(--sombra-modal, 0 28px 64px -18px rgba(0, 0, 0, 0.85));",
      "  --mq-font-serif: var(--font-serif, 'Newsreader', Georgia, serif);",
      "  --mq-font-sans: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);",
      "  --mq-font-mono: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);",
      "  --mq-font-pixel: 'Pixelify Sans', 'Plus Jakarta Sans', system-ui, sans-serif;",
      "}",
      "[data-tema='claro'] .mq-root, [data-tema='claro'] .mq-modal-backdrop, [data-tema='claro'] .mq-toast-msg {",
      "  --mq-bg-elevado: var(--bg-elevado, #fbfaf6);",
      "  --mq-bg-card: var(--bg-card, #fffdf9);",
      "  --mq-bg-card-hover: var(--bg-card-hover, #ffffff);",
      "  --mq-bg-item: var(--bg-item, #f0ece2);",
      "  --mq-bg-input: var(--bg-input, #fffdf9);",
      "  --mq-bg-backdrop: var(--bg-modal-backdrop, rgba(24, 32, 44, 0.46));",
      "  --mq-grade-cor: var(--grade-cor, rgba(20, 50, 90, 0.045));",
      "  --mq-borda: var(--borda, rgba(24, 38, 58, 0.11));",
      "  --mq-borda-forte: var(--borda-forte, rgba(24, 38, 58, 0.22));",
      "  --mq-txt: var(--txt, #18202c);",
      "  --mq-txt-2: var(--txt-2, #465366);",
      "  --mq-muted: var(--muted, #6c788b);",
      "  --mq-muted-2: var(--muted-2, #8a95a6);",
      "  --mq-accent: var(--accent, #14539a);",
      "  --mq-ouro: var(--ouro, #b46918);",
      "  --mq-ouro-vivo: #f59e0b;",
      "  --mq-ouro-suave: rgba(180, 105, 24, 0.1);",
      "  --mq-ouro-borda: rgba(180, 105, 24, 0.38);",
      "  --mq-pixel-sombra: rgba(24, 38, 58, 0.24);",
      "  --mq-pixel-borda: rgba(24, 38, 58, 0.28);",
      "  --mq-pixel-bevel: rgba(255, 255, 255, 0.85);",
      "  --mq-ilha-bg: #fffdf8;",
      "  --mq-ilha-base: #dfd8c8;",
      "  --mq-ilha-lock-bg: #ede9df;",
      "  --mq-ceu-topo: #cfe6fb;",
      "  --mq-ceu-meio: #e4f1fc;",
      "  --mq-ceu-base: #f4efe4;",
      "  --mq-montanha-1: #bfd4e2;",
      "  --mq-montanha-2: #d3e1e8;",
      "  --mq-nuvem: rgba(255, 255, 255, 0.88);",
      "  --mq-path-idle: rgba(70, 83, 102, 0.32);",
      "  --mq-btn-pri-bg: var(--btn-pri-bg, #18202c);",
      "  --mq-btn-pri-txt: var(--btn-pri-txt, #fffdf9);",
      "}",
      ".mq-root, .mq-root *, .mq-root *::before, .mq-root *::after, .mq-modal-backdrop, .mq-modal-backdrop * { box-sizing: border-box; }",
      ".mq-root { font-family: var(--mq-font-sans); color: var(--mq-txt); display: flex; flex-direction: column; gap: 28px; }",

      /* Utilitários pixel art */
      ".mq-px-svg { shape-rendering: crispEdges; image-rendering: pixelated; display: block; }",
      ".mq-px-star { display: inline-block; flex-shrink: 0; shape-rendering: crispEdges; transition: transform 0.2s cubic-bezier(0.22,1,0.36,1), filter 0.2s ease; }",
      ".mq-px-star.cheia { filter: drop-shadow(0 2px 7px rgba(251, 191, 36, 0.5)); }",
      ".mq-px-star.vazia { opacity: 0.65; }",

      /* Distintivo do Prof. Fóton Oficial sobre o mapa */
      ".mq-foton-badge {",
      "  width: 52px; height: 52px; border-radius: 10px;",
      "  padding: 2px; display: grid; place-items: center;",
      "  background: var(--mq-bg-card);",
      "  border: 2.5px solid var(--mq-ouro-vivo);",
      "  box-shadow: 0 4px 0 var(--mq-pixel-sombra), 0 0 14px rgba(251, 191, 36, 0.38);",
      "  overflow: hidden;",
      "}",
      ".mq-foton-badge svg { width: 100%; height: 100%; display: block; border-radius: 7px; }",

      ".mq-px-btn {",
      "  display: inline-flex; align-items: center; justify-content: center; gap: 7px;",
      "  padding: 8px 14px; border-radius: 5px; border: 2px solid var(--mq-pixel-borda);",
      "  background: var(--mq-bg-card); color: var(--mq-txt);",
      "  font-family: var(--mq-font-pixel); font-size: 0.98rem; font-weight: 600; line-height: 1.1; letter-spacing: 0.01em;",
      "  cursor: pointer; text-decoration: none; white-space: nowrap;",
      "  box-shadow: inset 0 2px 0 var(--mq-pixel-bevel), 0 3px 0 var(--mq-pixel-sombra);",
      "  transition: transform 0.12s ease, border-color 0.16s ease, background 0.16s ease, box-shadow 0.12s ease;",
      "}",
      ".mq-px-btn:hover:not(:disabled) { border-color: var(--mq-ouro-vivo); transform: translateY(-1px); box-shadow: inset 0 2px 0 var(--mq-pixel-bevel), 0 4px 0 var(--mq-pixel-sombra); }",
      ".mq-px-btn:active:not(:disabled) { transform: translateY(2px); box-shadow: inset 0 2px 0 var(--mq-pixel-bevel), 0 1px 0 var(--mq-pixel-sombra); }",
      ".mq-px-btn:disabled { opacity: 0.42; cursor: not-allowed; box-shadow: none; }",
      ".mq-px-btn--ouro { background: var(--mq-ouro-vivo); border-color: #78350f; color: #1c1204; box-shadow: inset 0 2px 0 rgba(255,251,235,0.55), 0 3px 0 var(--mq-pixel-sombra); }",
      ".mq-px-btn--ouro:hover:not(:disabled) { background: #fcd34d; border-color: #451a03; }",
      ".mq-px-btn--reset { border-color: var(--mq-ouro-borda); color: var(--mq-ouro-vivo); }",
      "[data-tema='claro'] .mq-px-btn--reset { color: var(--mq-ouro); }",

      /* Shell principal do Overworld */
      ".mq-shell { border-radius: 14px; border: 3px solid var(--mq-pixel-borda); background: var(--mq-bg-card); box-shadow: inset 0 2px 0 var(--mq-pixel-bevel), 0 8px 0 var(--mq-pixel-sombra); overflow: hidden; }",
      ".mq-topbar { padding: 13px 18px; border-bottom: 2px solid var(--mq-borda-forte); background: var(--mq-bg-elevado); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }",
      ".mq-topbar__info { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }",
      ".mq-topbar__kicker { font-family: var(--mq-font-pixel); font-size: 1.08rem; font-weight: 700; letter-spacing: 0.04em; color: var(--mq-txt); text-transform: uppercase; }",
      ".mq-topbar__hint { font-family: var(--mq-font-mono); font-size: 0.7rem; color: var(--mq-muted); padding: 3px 8px; border-radius: 4px; border: 1px solid var(--mq-borda); background: var(--mq-bg-item); }",
      ".mq-topbar__acoes { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }",

      ".mq-star-hud { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 5px; border: 2px solid var(--mq-ouro-borda); background: var(--mq-ouro-suave); font-family: var(--mq-font-pixel); font-size: 1.08rem; font-weight: 700; color: var(--mq-ouro-vivo); }",
      "[data-tema='claro'] .mq-star-hud { color: var(--mq-ouro); }",

      ".mq-modo-switch { display: inline-flex; border-radius: 6px; border: 2px solid var(--mq-pixel-borda); background: var(--mq-bg-item); padding: 3px; gap: 3px; }",
      ".mq-modo-switch button { border: none; background: transparent; color: var(--mq-txt-2); font-family: var(--mq-font-pixel); font-size: 0.88rem; font-weight: 600; padding: 5px 10px; border-radius: 4px; cursor: pointer; transition: background 0.16s, color 0.16s; }",
      ".mq-modo-switch button:hover { color: var(--mq-txt); }",
      ".mq-modo-switch button.ativo { background: var(--mq-ouro-vivo); color: #1c1204; }",

      /* Barra de atalhos rápidos M1..M6 */
      ".mq-quickbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 9px 18px; border-bottom: 1px solid var(--mq-borda); background: rgba(8, 12, 20, 0.25); }",
      "[data-tema='claro'] .mq-quickbar { background: rgba(24, 38, 58, 0.03); }",
      ".mq-quickbar__label { font-family: var(--mq-font-mono); font-size: 0.7rem; color: var(--mq-muted); text-transform: uppercase; letter-spacing: 0.06em; }",
      ".mq-quickbar__btns { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }",
      ".mq-jump-btn { padding: 4px 10px; border-radius: 4px; border: 1.5px solid var(--mq-borda-forte); background: var(--mq-bg-card); color: var(--mq-txt-2); font-family: var(--mq-font-pixel); font-size: 0.92rem; font-weight: 700; cursor: pointer; transition: border-color 0.15s, color 0.15s, background 0.15s; }",
      ".mq-jump-btn:hover { color: var(--mq-txt); border-color: var(--m-cor, var(--mq-ouro-vivo)); }",
      ".mq-jump-btn.ativo { border-color: var(--m-cor, var(--mq-ouro-vivo)); background: var(--mq-bg-card-hover); color: var(--m-cor, var(--mq-ouro-vivo)); }",

      /* Cenário pixelado */
      ".mq-stage { position: relative; background: linear-gradient(180deg, var(--mq-ceu-topo) 0%, var(--mq-ceu-meio) 56%, var(--mq-ceu-base) 100%); overflow: hidden; transition: background 0.3s ease; }",
      ".mq-scenery { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }",
      ".mq-stars-bg { position: absolute; inset: 0; }",
      "[data-tema='claro'] .mq-stars-bg { display: none; }",
      ".mq-px-sky-star { position: absolute; width: 4px; height: 4px; background: var(--mq-ouro-claro); opacity: 0.55; animation: mqPxTwinkle 3.2s ease-in-out infinite; }",
      ".mq-px-sky-star--azul { background: #93c5fd; }",
      "@keyframes mqPxTwinkle { 0%, 100% { opacity: 0.28; transform: scale(0.9); } 50% { opacity: 0.95; transform: scale(1.25); } }",

      ".mq-sun { display: none; position: absolute; top: 20px; right: 52px; width: 64px; height: 64px; animation: mqSunBob 6s ease-in-out infinite; }",
      "[data-tema='claro'] .mq-sun { display: block; }",
      "@keyframes mqSunBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }",

      ".mq-cloud { position: absolute; opacity: 0.9; animation: mqCloudDrift 42s linear infinite; }",
      ".mq-cloud--1 { top: 20px; left: -120px; animation-duration: 44s; }",
      ".mq-cloud--2 { top: 74px; left: -160px; animation-duration: 56s; animation-delay: -18s; }",
      ".mq-cloud--3 { top: 44px; left: -110px; animation-duration: 50s; animation-delay: -30s; }",
      "@keyframes mqCloudDrift { from { transform: translateX(-140px); } to { transform: translateX(calc(100vw + 180px)); } }",

      ".mq-hills { position: absolute; left: 0; right: 0; bottom: 0; height: 118px; width: 100%; opacity: 0.92; }",
      ".mq-risers { position: absolute; inset: 0; pointer-events: none; }",
      ".mq-riser { position: absolute; bottom: -10px; width: 4px; height: 4px; background: var(--mq-ouro-vivo); opacity: 0; animation: mqPxRise 7s linear infinite; }",
      "[data-tema='claro'] .mq-riser { background: var(--mq-accent); }",
      "@keyframes mqPxRise { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 0.35; } 85% { opacity: 0.16; } 100% { transform: translateY(-420px); opacity: 0; } }",

      ".mq-content { position: relative; z-index: 2; }",

      /* Faixa horizontal do Overworld */
      ".mq-pan-wrap { position: relative; padding: 16px 50px 18px; }",
      ".mq-nav-arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 12; width: 40px; height: 54px; border-radius: 6px; border: 2px solid var(--mq-pixel-borda); background: var(--mq-bg-card); color: var(--mq-txt); font-family: var(--mq-font-pixel); font-size: 1.5rem; font-weight: 700; display: grid; place-items: center; cursor: pointer; box-shadow: 0 4px 0 var(--mq-pixel-sombra); transition: border-color 0.16s, color 0.16s, transform 0.12s; }",
      ".mq-nav-arrow:hover { border-color: var(--mq-ouro-vivo); color: var(--mq-ouro-vivo); }",
      ".mq-nav-arrow:active { transform: translateY(calc(-50% + 2px)); }",
      ".mq-nav-arrow--left { left: 10px; }",
      ".mq-nav-arrow--right { right: 10px; }",

      ".mq-scroller { overflow-x: auto; overflow-y: hidden; scroll-snap-type: x proximity; scroll-behavior: smooth; scrollbar-width: thin; scrollbar-color: var(--mq-borda-forte) transparent; padding: 10px 4px 16px; }",
      ".mq-scroller::-webkit-scrollbar { height: 9px; }",
      ".mq-scroller::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.16); border-radius: 999px; }",
      ".mq-scroller::-webkit-scrollbar-thumb { background: var(--mq-borda-forte); border-radius: 999px; }",
      ".mq-scroller::-webkit-scrollbar-thumb:hover { background: var(--mq-ouro-vivo); }",

      ".mq-track-canvas { position: relative; width: 100%; min-width: 1200px; height: 376px; }",
      ".mq-path-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }",

      ".mq-prof-foton { position: absolute; width: 54px; height: 54px; z-index: 8; pointer-events: none; transform: translate(-50%, -100%); transition: left 0.45s cubic-bezier(0.22,1,0.36,1), top 0.45s cubic-bezier(0.22,1,0.36,1); }",
      ".mq-prof-foton__inner { animation: mqFotonFloat 2.1s ease-in-out infinite; }",
      "@keyframes mqFotonFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }",

      ".mq-row { position: relative; z-index: 3; display: grid; gap: 20px; align-items: center; height: 100%; padding: 40px 14px 12px; }",

      ".mq-island { position: relative; display: flex; flex-direction: column; width: 100%; padding: 0; border: none; background: transparent; color: inherit; cursor: pointer; outline: none; text-align: center; scroll-snap-align: center; transform: translateY(var(--wave-y, 0px)); }",
      ".mq-island__body { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; padding: 13px 12px 12px; border-radius: 10px; border: 3px solid var(--mundo-cor, var(--mq-accent)); background: linear-gradient(180deg, rgba(var(--mundo-rgb, 56, 189, 248), 0.09) 0%, var(--mq-ilha-bg) 42%); box-shadow: inset 0 3px 0 var(--mq-pixel-bevel), 0 0 18px rgba(var(--mundo-rgb, 56, 189, 248), 0.14), 0 9px 0 var(--mq-ilha-base), 0 12px 0 rgba(0,0,0,0.42); transition: transform 0.2s cubic-bezier(0.22,1,0.36,1), box-shadow 0.2s ease, border-color 0.2s ease; animation: mqIslandFloat 5.2s ease-in-out infinite; animation-delay: var(--float-delay, 0s); }",
      "@keyframes mqIslandFloat { 0%, 100% { translate: 0 0; } 50% { translate: 0 -5px; } }",

      ".mq-island.selecionado .mq-island__body, .mq-island:hover:not(.bloqueado) .mq-island__body, .mq-island:focus-visible:not(.bloqueado) .mq-island__body { transform: translateY(-6px); box-shadow: inset 0 3px 0 var(--mq-pixel-bevel), 0 0 0 3px rgba(var(--mundo-rgb, 56, 189, 248), 0.48), 0 0 26px rgba(var(--mundo-rgb, 56, 189, 248), 0.26), 0 14px 0 var(--mq-ilha-base), 0 18px 24px rgba(0,0,0,0.45); }",
      ".mq-island.completo .mq-island__body { border-color: var(--mq-ouro-vivo); box-shadow: inset 0 3px 0 rgba(255,251,235,0.32), 0 0 0 2px rgba(251,191,36,0.45), 0 0 22px rgba(251,191,36,0.24), 0 9px 0 var(--mq-ilha-base); }",
      ".mq-island--boss:not(.bloqueado) .mq-island__body { border-color: #c084fc; background: linear-gradient(180deg, rgba(88, 28, 135, 0.34), var(--mq-ilha-bg) 48%); box-shadow: inset 0 3px 0 rgba(233, 213, 255, 0.35), 0 0 0 2px rgba(192, 132, 252, 0.45), 0 0 24px rgba(168, 85, 247, 0.42), 0 9px 0 #3b0764, 0 14px 22px rgba(0,0,0,0.48); }",
      "[data-tema='claro'] .mq-island--boss:not(.bloqueado) .mq-island__body { background: linear-gradient(180deg, rgba(124, 58, 237, 0.14), var(--mq-ilha-bg) 48%); box-shadow: inset 0 3px 0 rgba(255,255,255,0.85), 0 0 0 2px rgba(124, 58, 237, 0.35), 0 9px 0 #5b21b6, 0 14px 20px rgba(91,33,182,0.22); }",
      ".mq-island.bloqueado { cursor: not-allowed; }",
      ".mq-island.bloqueado .mq-island__body { background: var(--mq-ilha-lock-bg); border-color: var(--mq-borda-forte); box-shadow: inset 0 3px 0 var(--mq-pixel-bevel), 0 9px 0 var(--mq-ilha-base), 0 12px 0 rgba(0,0,0,0.42); filter: saturate(0.25); opacity: 0.72; animation: none; }",
      ".mq-island.shake .mq-island__body, .mq-fase-card.shake { animation: mqShake 0.3s ease; }",
      "@keyframes mqShake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }",
      "@keyframes mqFlowDash { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -22; } }",
      "@keyframes mqFlowDashSub { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -18; } }",
      ".mq-trail-flow { animation: mqFlowDash 1.6s linear infinite; }",
      ".mq-trail-flow-sub { animation: mqFlowDashSub 1.4s linear infinite; }",

      ".mq-island__plate { font-family: var(--mq-font-pixel); font-size: 1.04rem; font-weight: 700; letter-spacing: 0.05em; color: var(--mundo-cor, var(--mq-accent)); padding: 2px 10px; border-radius: 4px; border: 1.5px solid var(--mundo-cor, var(--mq-accent)); background: var(--mq-bg-item); }",
      ".mq-island.completo .mq-island__plate { color: var(--mq-ouro-vivo); border-color: var(--mq-ouro-vivo); }",
      "[data-tema='claro'] .mq-island.completo .mq-island__plate { color: var(--mq-ouro); }",
      ".mq-diorama { width: 100%; height: 68px; border-radius: 6px; border: 2px solid var(--mq-borda-forte); background: rgba(8, 12, 20, 0.55); display: grid; place-items: center; overflow: hidden; }",
      "[data-tema='claro'] .mq-diorama { background: rgba(24, 38, 58, 0.06); }",
      ".mq-island__titulo { margin: 0; font-family: var(--mq-font-pixel); font-size: 0.92rem; font-weight: 700; line-height: 1.24; color: var(--mq-txt); flex: 1; display: flex; align-items: center; justify-content: center; text-wrap: balance; }",
      ".mq-stars-group { display: flex; align-items: center; justify-content: center; gap: 5px; }",
      ".mq-island__meta { font-family: var(--mq-font-pixel); font-size: 0.94rem; font-weight: 700; color: var(--mq-ouro-vivo); }",
      "[data-tema='claro'] .mq-island__meta { color: var(--mq-ouro); }",
      ".mq-island__cta { width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 5px; padding-top: 6px; border-top: 1px solid var(--mq-borda); font-family: var(--mq-font-pixel); font-size: 0.96rem; font-weight: 700; color: var(--mundo-cor, var(--mq-accent)); }",
      ".mq-island.completo .mq-island__cta { color: var(--mq-ouro-vivo); }",
      "[data-tema='claro'] .mq-island.completo .mq-island__cta { color: var(--mq-ouro); }",
      ".mq-island.bloqueado .mq-island__cta { color: var(--mq-muted); }",

      /* Sub-mapa horizontal (3 fases / 3 mundos do minigame) */
      ".mq-submapa { position: relative; z-index: 3; padding: 20px 22px 24px; display: flex; flex-direction: column; gap: 18px; }",
      ".mq-submapa__nav { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }",
      ".mq-submapa__crumb { font-family: var(--mq-font-pixel); font-size: 1.12rem; font-weight: 700; letter-spacing: 0.05em; color: var(--mundo-cor, var(--mq-accent)); }",
      ".mq-submapa__nav-dir { display: flex; gap: 8px; flex-wrap: wrap; }",
      ".mq-submapa__banner { display: grid; grid-template-columns: 184px 1fr auto; gap: 20px; align-items: center; padding: 16px 20px; border-radius: 10px; border: 3px solid var(--mundo-cor, var(--mq-accent)); background: linear-gradient(135deg, rgba(var(--mundo-rgb, 56, 189, 248), 0.11) 0%, var(--mq-ilha-bg) 54%); box-shadow: inset 0 3px 0 var(--mq-pixel-bevel), 0 0 28px -8px rgba(var(--mundo-rgb, 56, 189, 248), 0.34), 0 7px 0 var(--mq-ilha-base); }",
      ".mq-submapa__diorama { width: 100%; height: 96px; border-radius: 8px; border: 2px solid var(--mq-borda-forte); background: rgba(8,12,20,0.58); display: grid; place-items: center; }",
      "[data-tema='claro'] .mq-submapa__diorama { background: rgba(24,38,58,0.06); }",
      ".mq-submapa__eyebrow { display: block; font-family: var(--mq-font-mono); font-size: 0.7rem; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600; margin-bottom: 4px; color: var(--mundo-cor, var(--mq-accent)); }",
      ".mq-submapa__titulo { margin: 2px 0 6px; font-family: var(--mq-font-pixel); font-size: clamp(1.32rem, 2.3vw, 1.72rem); font-weight: 700; line-height: 1.15; color: var(--mq-txt); text-shadow: 0 2px 14px rgba(var(--mundo-rgb, 56, 189, 248), 0.24); }",
      "[data-tema='claro'] .mq-submapa__titulo { text-shadow: none; }",
      ".mq-submapa__desc { margin: 0 0 8px; font-size: 0.88rem; line-height: 1.5; color: var(--mq-txt-2); }",
      ".mq-submapa__tags { display: flex; flex-wrap: wrap; gap: 8px; font-family: var(--mq-font-mono); font-size: 0.7rem; color: var(--mq-muted); }",
      ".mq-submapa__score { display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 12px 16px; border-radius: 8px; border: 2px solid var(--mq-ouro-borda); background: var(--mq-ouro-suave); min-width: 128px; }",
      ".mq-submapa__score strong { font-family: var(--mq-font-pixel); font-size: 1.28rem; color: var(--mq-ouro-vivo); line-height: 1; }",
      "[data-tema='claro'] .mq-submapa__score strong { color: var(--mq-ouro); }",
      ".mq-submapa__score span { font-family: var(--mq-font-pixel); font-size: 0.82rem; color: var(--mq-txt-2); }",

      ".mq-submapa-track-box { position: relative; border-radius: 10px; border: 2px solid var(--mq-borda-forte); background: rgba(8,12,20,0.36); padding: 18px 18px 20px; overflow-x: auto; }",
      "[data-tema='claro'] .mq-submapa-track-box { background: rgba(255,255,255,0.56); }",
      ".mq-submapa-track-inner { position: relative; min-width: 680px; display: grid; gap: 28px; align-items: stretch; padding: 54px 8px 6px; }",
      ".mq-submapa-track-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }",
      ".mq-submapa-foton { position: absolute; width: 54px; height: 54px; z-index: 6; pointer-events: none; transform: translate(-50%, -100%); transition: left 0.4s cubic-bezier(0.22,1,0.36,1), top 0.4s cubic-bezier(0.22,1,0.36,1); }",

      ".mq-fase-card { position: relative; z-index: 3; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: 16px 15px 15px; border-radius: 10px; border: 3px solid var(--mundo-cor, var(--mq-accent)); background: linear-gradient(180deg, rgba(var(--mundo-rgb, 56, 189, 248), 0.08) 0%, var(--mq-ilha-bg) 42%); box-shadow: inset 0 3px 0 var(--mq-pixel-bevel), 0 0 18px rgba(var(--mundo-rgb, 56, 189, 248), 0.14), 0 8px 0 var(--mq-ilha-base), 0 12px 0 rgba(0,0,0,0.35); transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease; height: 100%; cursor: pointer; }",
      ".mq-fase-card.foco-fase:not(.bloqueado), .mq-fase-card:hover:not(.bloqueado) { transform: translateY(-5px); box-shadow: inset 0 3px 0 var(--mq-pixel-bevel), 0 0 0 2.5px rgba(var(--mundo-rgb, 56, 189, 248), 0.50), 0 0 24px rgba(var(--mundo-rgb, 56, 189, 248), 0.24), 0 12px 0 var(--mq-ilha-base), 0 18px 24px rgba(0,0,0,0.4); }",
      ".mq-fase-card.completa { border-color: var(--mq-ouro-vivo); }",
      ".mq-fase-card.bloqueado { background: var(--mq-ilha-lock-bg); border-color: var(--mq-borda-forte); box-shadow: inset 0 3px 0 var(--mq-pixel-bevel), 0 8px 0 var(--mq-ilha-base), 0 12px 0 rgba(0,0,0,0.35); filter: saturate(0.25); opacity: 0.72; cursor: not-allowed; }",
      ".mq-fase-card.recem-desb { animation: mqUnlockPop 0.75s cubic-bezier(0.22,1,0.36,1); }",
      "@keyframes mqUnlockPop { 0%{transform:scale(0.92);box-shadow:0 0 0 0 rgba(var(--mundo-rgb, 251, 191, 36), 0.85)} 50%{transform:scale(1.04);box-shadow:0 0 0 14px rgba(var(--mundo-rgb, 251, 191, 36), 0)} 100%{transform:scale(1)} }",

      ".mq-fase-card__badge { font-family: var(--mq-font-pixel); font-size: 1rem; font-weight: 700; letter-spacing: 0.06em; padding: 4px 12px; border-radius: 4px; border: 2px solid var(--mundo-cor, var(--mq-accent)); background: var(--mq-bg-item); color: var(--mundo-cor, var(--mq-accent)); }",
      ".mq-fase-card.completa .mq-fase-card__badge { border-color: var(--mq-ouro-vivo); color: var(--mq-ouro-vivo); }",
      "[data-tema='claro'] .mq-fase-card.completa .mq-fase-card__badge { color: var(--mq-ouro); }",
      ".mq-fase-card.bloqueado .mq-fase-card__badge { border-color: var(--mq-borda-forte); color: var(--mq-muted); }",
      ".mq-fase-card__emblema { width: 64px; height: 64px; display: grid; place-items: center; border-radius: 8px; border: 2px solid var(--mq-borda-forte); background: rgba(8,12,20,0.45); }",
      "[data-tema='claro'] .mq-fase-card__emblema { background: rgba(24,38,58,0.05); }",
      ".mq-fase-card__stars { display: flex; align-items: center; justify-content: center; gap: 7px; }",
      ".mq-fase-card__titulo { margin: 0; font-family: var(--mq-font-pixel); font-size: 1.18rem; font-weight: 700; line-height: 1.2; color: var(--mq-txt); }",
      ".mq-fase-card__desc { margin: 0; font-size: 0.84rem; line-height: 1.46; color: var(--mq-txt-2); flex: 1; }",
      ".mq-fase-card__status { font-family: var(--mq-font-mono); font-size: 0.67rem; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; padding: 4px 10px; border-radius: 4px; border: 1px solid var(--mq-ouro-borda); background: var(--mq-ouro-suave); color: var(--mq-ouro-vivo); }",
      "[data-tema='claro'] .mq-fase-card__status { color: var(--mq-ouro); }",
      ".mq-fase-card__status.ok { border-color: var(--ok-borda, rgba(74,222,128,0.34)); background: var(--ok-bg, rgba(34,197,94,0.1)); color: var(--ok-txt, #86efac); }",
      ".mq-fase-card__status.lock { border-color: var(--mq-borda-forte); background: var(--mq-bg-item); color: var(--mq-muted); }",
      ".mq-fase-card .mq-px-btn { width: 100%; }",

      /* Catálogo em cards horizontais (Overworld geral) */
      ".mq-catalogo { padding-top: 24px; border-top: 1px solid var(--mq-borda); }",
      ".mq-catalogo__cabecalho { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; flex-wrap: wrap; margin-bottom: 22px; }",
      ".mq-catalogo__eyebrow { display: block; font-family: var(--mq-font-mono); font-size: 0.7rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--mq-ouro); font-weight: 600; margin-bottom: 6px; }",
      ".mq-catalogo__cabecalho h2 { margin: 0 0 4px; font-family: var(--mq-font-serif); font-size: clamp(1.6rem, 2.8vw, 2.15rem); font-weight: 400; color: var(--mq-txt); }",
      ".mq-catalogo__contador { margin: 0; color: var(--mq-muted); font-size: 0.85rem; }",
      ".mq-catalogo__controles { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }",
      ".mq-busca-input { width: 280px; max-width: 100%; padding: 8px 14px; border-radius: 8px; border: 1px solid var(--mq-borda-forte); background: var(--mq-bg-input); color: var(--mq-txt); font-family: inherit; font-size: 0.84rem; }",
      ".mq-busca-input:focus { outline: none; border-color: var(--mq-ouro); background: var(--mq-bg-card); }",

      ".mq-chips { display: flex; gap: 8px; flex-wrap: wrap; }",
      ".mq-chip { display: inline-flex; align-items: center; gap: 7px; padding: 6px 13px; border-radius: 999px; border: 1px solid var(--mq-borda-forte); background: var(--mq-bg-card); color: var(--mq-txt-2); font-family: inherit; font-size: 0.78rem; font-weight: 500; cursor: pointer; transition: border-color 0.18s, background 0.18s, color 0.18s; }",
      ".mq-chip:hover { border-color: var(--mq-txt); color: var(--mq-txt); }",
      ".mq-chip.ativo { border-color: var(--mq-btn-pri-bg); background: var(--mq-btn-pri-bg); color: var(--mq-btn-pri-txt); }",
      ".mq-chip__dot { width: 7px; height: 7px; border-radius: 50%; }",

      ".mq-lista-h { display: flex; flex-direction: column; gap: 16px; }",
      ".mq-mundo-hcard { display: grid; grid-template-columns: 188px 1fr 226px; gap: 24px; align-items: center; padding: 20px 24px; border-radius: 14px; border: 1px solid var(--mq-borda); border-left: 4px solid var(--cor, var(--mq-accent)); background: var(--mq-bg-card); box-shadow: var(--mq-sombra-card); transition: border-color 0.2s, background 0.2s, transform 0.2s, box-shadow 0.2s; }",
      ".mq-mundo-hcard:hover { border-color: var(--mq-borda-forte); border-left-color: var(--cor, var(--mq-accent)); background: var(--mq-bg-card-hover); transform: translateY(-2px); box-shadow: var(--mq-sombra-hover); }",
      ".mq-mundo-hcard__left { display: flex; flex-direction: column; align-items: center; gap: 8px; }",
      ".mq-mundo-hcard__badge { font-family: var(--mq-font-pixel); font-size: 1rem; font-weight: 700; letter-spacing: 0.06em; padding: 3px 12px; border-radius: 4px; border: 2px solid var(--cor, var(--mq-accent)); background: var(--mq-bg-item); color: var(--cor, var(--mq-accent)); }",
      ".mq-mundo-hcard__diorama { width: 100%; height: 76px; border-radius: 8px; border: 2px solid var(--mq-borda-forte); background: rgba(8,12,20,0.52); display: grid; place-items: center; overflow: hidden; }",
      "[data-tema='claro'] .mq-mundo-hcard__diorama { background: rgba(24,38,58,0.06); }",
      ".mq-mundo-hcard__center { display: flex; flex-direction: column; gap: 8px; min-width: 0; }",
      ".mq-mundo-hcard__cat { display: inline-flex; align-items: center; gap: 7px; font-family: var(--mq-font-mono); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--mq-txt-2); }",
      ".mq-mundo-hcard__dot { width: 7px; height: 7px; border-radius: 50%; background: var(--cor, var(--mq-accent)); }",
      ".mq-mundo-hcard__titulo { margin: 0; font-family: var(--mq-font-serif); font-size: 1.48rem; font-weight: 400; line-height: 1.2; color: var(--mq-txt); }",
      ".mq-mundo-hcard__desc { margin: 0; font-size: 0.9rem; line-height: 1.58; color: var(--mq-txt-2); }",
      ".mq-mundo-hcard__tags { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 2px; }",
      ".mq-tag { font-size: 0.72rem; color: var(--mq-muted); font-family: var(--mq-font-mono); }",
      ".mq-mundo-hcard__right { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding-left: 20px; border-left: 1px solid var(--mq-borda); height: 100%; }",
      ".mq-mundo-hcard__stars { display: flex; align-items: center; gap: 6px; }",
      ".mq-mundo-hcard__score { font-family: var(--mq-font-pixel); font-size: 1.08rem; font-weight: 700; color: var(--mq-ouro-vivo); }",
      "[data-tema='claro'] .mq-mundo-hcard__score { color: var(--mq-ouro); }",
      ".mq-mundo-hcard__right .mq-px-btn { width: 100%; }",

      ".mq-vazio { text-align: center; padding: 52px 20px; border: 1px dashed var(--mq-borda-forte); border-radius: 14px; background: var(--mq-bg-card); }",
      ".mq-vazio h3 { margin: 0 0 6px; font-family: var(--mq-font-serif); font-weight: 400; font-size: 1.3rem; }",
      ".mq-vazio p { margin: 0 0 16px; color: var(--mq-muted); font-size: 0.88rem; }",

      /* Modal #slot-jogo */
      ".mq-modal-backdrop { position: fixed; inset: 0; z-index: 900; background: var(--mq-bg-backdrop); backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px); display: grid; place-items: center; padding: 20px; opacity: 0; pointer-events: none; transition: opacity 0.2s ease; font-family: var(--mq-font-sans); color: var(--mq-txt); }",
      ".mq-modal-backdrop.aberto { opacity: 1; pointer-events: auto; }",
      ".mq-modal-backdrop[hidden] { display: none; }",
      ".mq-fase-modal { width: 100%; max-width: 720px; max-height: 92vh; overflow-y: auto; border-radius: 12px; border: 3px solid var(--mundo-cor, var(--mq-accent)); background: var(--mq-bg-elevado); box-shadow: inset 0 2px 0 var(--mq-pixel-bevel), 0 0 32px -8px rgba(var(--mundo-rgb, 56, 189, 248), 0.30), 0 10px 0 var(--mq-pixel-sombra), var(--mq-sombra-modal); padding: 24px 26px 22px; transform: translateY(10px) scale(0.98); transition: transform 0.22s ease; }",
      ".mq-modal-backdrop.aberto .mq-fase-modal { transform: translateY(0) scale(1); }",
      ".mq-fase-modal__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 16px; }",
      ".mq-fase-modal__tag { display: block; font-family: var(--mq-font-pixel); font-size: 1.02rem; font-weight: 700; letter-spacing: 0.06em; color: var(--mundo-cor, var(--mq-accent)); margin-bottom: 4px; }",
      ".mq-fase-modal__titulo { margin: 0; font-family: var(--mq-font-pixel); font-size: 1.55rem; font-weight: 700; line-height: 1.18; color: var(--mq-txt); }",
      ".mq-fase-modal__fechar { width: 36px; height: 36px; border-radius: 6px; border: 2px solid var(--mq-pixel-borda); background: var(--mq-bg-item); color: var(--mq-txt); font-family: var(--mq-font-pixel); font-size: 1.3rem; line-height: 1; cursor: pointer; flex-shrink: 0; }",
      ".mq-fase-modal__fechar:hover { border-color: var(--mq-ouro-vivo); color: var(--mq-ouro-vivo); }",

      "#slot-jogo { width: 100%; aspect-ratio: 16 / 9; min-height: 220px; border-radius: 8px; border: 3px dashed var(--mq-borda-forte); background: linear-gradient(to right, var(--mq-grade-cor) 1px, transparent 1px), linear-gradient(to bottom, var(--mq-grade-cor) 1px, transparent 1px), var(--mq-bg-item); background-size: 28px 28px, 28px 28px, auto; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 22px; gap: 10px; margin-bottom: 16px; }",
      ".mq-slot-jogo__titulo { margin: 0; font-family: var(--mq-font-pixel); font-size: 1.32rem; font-weight: 700; letter-spacing: 0.04em; color: var(--mq-ouro-vivo); }",
      "[data-tema='claro'] .mq-slot-jogo__titulo { color: var(--mq-ouro); }",
      ".mq-slot-jogo__desc { margin: 0; max-width: 460px; font-size: 0.9rem; color: var(--mq-txt-2); line-height: 1.5; }",
      ".mq-slot-jogo__meta { font-family: var(--mq-font-mono); font-size: 0.72rem; color: var(--mq-muted); padding: 5px 10px; border-radius: 4px; border: 1px solid var(--mq-borda); background: var(--mq-bg-card); }",

      ".mq-fase-modal__stars-bar { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; padding: 12px 16px; border-radius: 8px; border: 2px solid var(--mq-borda-forte); background: var(--mq-bg-item); margin-bottom: 16px; }",
      ".mq-fase-modal__stars { display: flex; align-items: center; gap: 10px; }",
      ".mq-star-preview-ctrl { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-family: var(--mq-font-mono); font-size: 0.71rem; color: var(--mq-muted); }",
      ".mq-star-preview-ctrl[hidden] { display: none !important; }",
      ".mq-star-preview-btn { padding: 4px 10px; border-radius: 4px; border: 1.5px solid var(--mq-borda-forte); background: var(--mq-bg-card); color: var(--mq-txt-2); font-family: var(--mq-font-pixel); font-size: 0.94rem; font-weight: 700; cursor: pointer; }",
      ".mq-star-preview-btn.ativo { border-color: var(--mq-ouro-vivo); background: var(--mq-ouro-vivo); color: #1c1204; }",
      ".mq-fase-modal__foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".mq-adm-ctrl { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 4px 8px; border-radius: 6px; border: 1px dashed rgba(245,158,11,0.5); background: rgba(245,158,11,0.08); }",
      ".mq-adm-ctrl[hidden] { display: none !important; }",
      ".mq-adm-badge { font-family: var(--mq-font-mono); font-size: 0.66rem; font-weight: 700; letter-spacing: 0.08em; color: var(--mq-ouro-vivo); padding: 2px 6px; border-radius: 4px; background: rgba(245,158,11,0.16); }",
      "[data-tema='claro'] .mq-adm-badge { color: var(--mq-ouro); }",
      ".mq-sim-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; font-family: var(--mq-font-mono); font-size: 0.64rem; font-weight: 600; color: #34d399; background: rgba(16,185,129,0.14); border: 1px solid rgba(52,211,153,0.35); margin-top: 2px; }",
      "[data-tema='claro'] .mq-sim-pill { color: #047857; background: rgba(16,185,129,0.12); border-color: rgba(4,120,87,0.3); }",
      ".mq-submapa__acoes { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 12px; }",
      ".mq-submapa__foton-card { margin-bottom: 18px; }",
      ".mq-catalogo__acoes { display: flex; flex-direction: column; gap: 6px; width: 100%; }",

      /* Toast de aviso */
      ".mq-toast-msg { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%) translateY(16px); z-index: 950; padding: 10px 18px; border-radius: 6px; border: 2px solid var(--mq-ouro-vivo); background: var(--mq-bg-elevado); color: var(--mq-ouro-vivo); font-family: var(--mq-font-pixel); font-size: 1rem; font-weight: 700; box-shadow: 0 6px 0 var(--mq-pixel-sombra); opacity: 0; pointer-events: none; transition: opacity 0.2s ease, transform 0.2s ease; }",
      "[data-tema='claro'] .mq-toast-msg { color: var(--mq-ouro); }",
      ".mq-toast-msg.visivel { opacity: 1; transform: translateX(-50%) translateY(0); }",

      /* Responsivo */
      "@media (max-width: 980px) {",
      "  .mq-submapa__banner { grid-template-columns: 1fr; text-align: center; }",
      "  .mq-submapa__diorama { max-width: 240px; margin: 0 auto; }",
      "  .mq-submapa__tags { justify-content: center; }",
      "  .mq-submapa__score { justify-self: center; }",
      "  .mq-mundo-hcard { grid-template-columns: 156px 1fr; gap: 16px 20px; }",
      "  .mq-mundo-hcard__right { grid-column: 1 / -1; flex-direction: row; justify-content: space-between; padding: 14px 0 0; border-left: none; border-top: 1px solid var(--mq-borda); }",
      "  .mq-mundo-hcard__right .mq-px-btn { width: auto; }",
      "  .mq-catalogo__controles { align-items: flex-start; }",
      "}",
      "@media (max-width: 680px) {",
      "  .mq-pan-wrap { padding: 14px 12px 16px; }",
      "  .mq-nav-arrow { display: none; }",
      "  .mq-submapa { padding: 16px 12px 20px; }",
      "  .mq-mundo-hcard { grid-template-columns: 1fr; }",
      "  .mq-mundo-hcard__right { flex-direction: column; }",
      "  .mq-mundo-hcard__right .mq-px-btn { width: 100%; }",
      "}",
      "@media (prefers-reduced-motion: reduce) {",
      "  .mq-root *:not(.mq-trail-flow):not(.mq-trail-flow-sub), .mq-root *::before, .mq-root *::after, .mq-modal-backdrop, .mq-modal-backdrop * {",
      "    animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important;",
      "  }",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  /* ============================================================================
     4. GERADORES DE SVG PIXEL ART (ESTRELAS, CADEADO, PROF. FÓTON, DIORAMAS)
     ============================================================================ */
  function pixelStarSVG(cheia, size) {
    var tam = typeof size === "number" ? size : 30;
    var matriz = [
      ".....O.....",
      "....OGO....",
      "....OWO....",
      ".OOOGGGOOO.",
      "OGGWWWWGGGO",
      ".OGGWGGAO..",
      "..OGGAAO...",
      ".OGGOOGGO..",
      ".OGOO.OGO..",
      ".OO.....OO."
    ];
    var pal = cheia
      ? { O: "#451a03", G: "#fbbf24", W: "#fffbeb", A: "#d97706" }
      : (temaEhClaro()
          ? { O: "#94a3b8", G: "#e8e3d6", W: "#f3efe4", A: "#d5cebc" }
          : { O: "#475569", G: "#1a2333", W: "#253147", A: "#111826" });

    var rects = "";
    for (var y = 0; y < matriz.length; y++) {
      for (var x = 0; x < matriz[y].length; x++) {
        var ch = matriz[y][x];
        if (ch !== ".") {
          rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + pal[ch] + '"/>';
        }
      }
    }
    var h = Math.round((tam * 10) / 11);
    return '<svg class="mq-px-star ' + (cheia ? "cheia" : "vazia") + '" width="' + tam + '" height="' + h + '" viewBox="0 0 11 10" shape-rendering="crispEdges" aria-hidden="true">' + rects + "</svg>";
  }

  function pixelCadeadoSVG(size) {
    var s = typeof size === "number" ? size : 18;
    return (
      '<svg class="mq-px-svg" width="' + s + '" height="' + s + '" viewBox="0 0 12 12" aria-hidden="true">' +
        '<rect x="4" y="1" width="4" height="1" fill="var(--mq-muted)"/>' +
        '<rect x="3" y="2" width="1" height="3" fill="var(--mq-muted)"/>' +
        '<rect x="8" y="2" width="1" height="3" fill="var(--mq-muted)"/>' +
        '<rect x="2" y="5" width="8" height="6" fill="var(--mq-muted)"/>' +
        '<rect x="3" y="6" width="6" height="4" fill="var(--mq-bg-card)"/>' +
        '<rect x="5" y="7" width="2" height="2" fill="var(--mq-muted)"/>' +
      "</svg>"
    );
  }

  /**
   * Avatar do Prof. Fóton sobre o mapa:
   * Usa o Prof. Fóton oficial (prof-foton.js) dentro de um distintivo pixel art;
   * caso prof-foton.js não esteja carregado, cai no sprite pixel art original.
   */
  function profFotonSVG(expressao) {
    if (global.ProfFoton && typeof global.ProfFoton.avatarSVG === "function") {
      return '<div class="mq-foton-badge">' + global.ProfFoton.avatarSVG(expressao || "empolgado", 46) + "</div>";
    }
    var matriz = [
      "....YY....",
      "...YYYY...",
      "..BBBBBB..",
      ".BWWWWWWB.",
      ".BWKWWKWB.",
      ".BWWWWWWB.",
      "..CCCCCC..",
      ".CWWWWWWC.",
      "..WWWWWW..",
      "..KK..KK.."
    ];
    var pal = { Y: "#fbbf24", B: "#1e293b", W: "#f8fafc", K: "#0f172a", C: "#6cb4ee" };
    var r = "";
    for (var y = 0; y < matriz.length; y++) {
      for (var x = 0; x < matriz[y].length; x++) {
        var ch = matriz[y][x];
        if (ch !== ".") {
          r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + pal[ch] + '"/>';
        }
      }
    }
    return '<svg class="mq-px-svg" width="46" height="46" viewBox="0 0 10 10" aria-hidden="true">' + r + "</svg>";
  }

  function dioramaSVG(mundoId, cor) {
    if (mundoId === "mundo01-fotoeletrico") {
      return (
        '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
          '<rect x="3" y="3" width="3" height="11" fill="' + cor + '"/>' +
          '<rect x="27" y="4" width="2" height="9" fill="#94a3b8"/>' +
          '<rect x="9" y="2" width="2" height="2" fill="#fbbf24"/>' +
          '<rect x="12" y="4" width="2" height="2" fill="#fbbf24"/>' +
          '<rect x="15" y="6" width="2" height="2" fill="#fde68a"/>' +
          '<rect x="10" y="9" width="2" height="2" fill="#e0f2fe"/>' +
          '<rect x="16" y="10" width="2" height="2" fill="#7dd3fc"/>' +
          '<rect x="22" y="11" width="2" height="2" fill="' + cor + '"/>' +
        "</svg>"
      );
    }
    if (mundoId === "mundo02-deflexao") {
      return (
        '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
          '<rect x="2" y="4" width="29" height="8" fill="none" stroke="' + cor + '" stroke-width="1"/>' +
          '<rect x="11" y="2" width="8" height="2" fill="#fbbf24"/>' +
          '<rect x="11" y="12" width="8" height="2" fill="#94a3b8"/>' +
          '<rect x="4" y="8" width="4" height="1" fill="#e9d5ff"/>' +
          '<rect x="8" y="8" width="4" height="1" fill="' + cor + '"/>' +
          '<rect x="12" y="7" width="4" height="1" fill="' + cor + '"/>' +
          '<rect x="16" y="6" width="4" height="1" fill="' + cor + '"/>' +
          '<rect x="20" y="5" width="4" height="1" fill="#fde68a"/>' +
          '<rect x="24" y="5" width="3" height="2" fill="#fde68a"/>' +
        "</svg>"
      );
    }
    if (mundoId === "mundo03-michelson") {
      return (
        '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
          '<rect x="2" y="7" width="5" height="2" fill="#ef4444"/>' +
          '<rect x="7" y="8" width="8" height="1" fill="' + cor + '"/>' +
          '<rect x="15" y="6" width="1" height="1" fill="#e2e8f0"/>' +
          '<rect x="16" y="7" width="1" height="1" fill="#e2e8f0"/>' +
          '<rect x="17" y="8" width="1" height="1" fill="#e2e8f0"/>' +
          '<rect x="16" y="2" width="1" height="5" fill="' + cor + '"/>' +
          '<rect x="14" y="1" width="5" height="1" fill="#94a3b8"/>' +
          '<rect x="17" y="8" width="8" height="1" fill="' + cor + '"/>' +
          '<rect x="25" y="5" width="5" height="6" fill="none" stroke="' + cor + '" stroke-width="1"/>' +
          '<rect x="27" y="7" width="1" height="2" fill="#fecaca"/>' +
        "</svg>"
      );
    }
    if (mundoId === "mundo04-carga-especifica") {
      return (
        '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
          '<rect x="6" y="2" width="2" height="12" fill="#e5a93c"/>' +
          '<rect x="25" y="2" width="2" height="12" fill="#e5a93c"/>' +
          '<rect x="12" y="3" width="9" height="10" fill="none" stroke="' + cor + '" stroke-width="1"/>' +
          '<rect x="13" y="4" width="7" height="8" fill="none" stroke="#bae6fd" stroke-width="1"/>' +
          '<rect x="16" y="3" width="2" height="2" fill="#fffbeb"/>' +
        "</svg>"
      );
    }
    if (mundoId === "mundo05-filtro-wien") {
      return (
        '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
          '<rect x="8" y="2" width="16" height="2" fill="#fbbf24"/>' +
          '<rect x="8" y="12" width="16" height="2" fill="#94a3b8"/>' +
          '<rect x="11" y="5" width="1" height="1" fill="' + cor + '"/>' +
          '<rect x="16" y="5" width="1" height="1" fill="' + cor + '"/>' +
          '<rect x="21" y="5" width="1" height="1" fill="' + cor + '"/>' +
          '<rect x="11" y="10" width="1" height="1" fill="' + cor + '"/>' +
          '<rect x="16" y="10" width="1" height="1" fill="' + cor + '"/>' +
          '<rect x="21" y="10" width="1" height="1" fill="' + cor + '"/>' +
          '<rect x="3" y="7" width="27" height="2" fill="#dbeafe"/>' +
        "</svg>"
      );
    }
    if (mundoId === "mundo07-millikan" || mundoId === "mundo01-millikan") {
      return (
        '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
          '<rect x="5" y="2" width="23" height="2" fill="#fbbf24"/>' +
          '<rect x="5" y="12" width="23" height="2" fill="#94a3b8"/>' +
          '<rect x="8" y="5" width="1" height="6" fill="' + cor + '" opacity="0.45"/>' +
          '<rect x="24" y="5" width="1" height="6" fill="' + cor + '" opacity="0.45"/>' +
          '<rect x="15" y="6" width="3" height="3" fill="#fde68a"/>' +
          '<rect x="16" y="7" width="1" height="1" fill="#ffffff"/>' +
          '<rect x="11" y="9" width="2" height="2" fill="' + cor + '"/>' +
          '<rect x="20" y="5" width="2" height="2" fill="' + cor + '"/>' +
          '<rect x="16" y="4" width="1" height="1" fill="#38bdf8"/>' +
          '<rect x="16" y="10" width="1" height="1" fill="#f87171"/>' +
        "</svg>"
      );
    }
    if (mundoId === "mundo08-cubo-leslie" || mundoId === "mundo02-cubo-leslie") {
      return (
        '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
          '<rect x="3" y="3" width="9" height="10" fill="#1e293b" stroke="' + cor + '" stroke-width="1"/>' +
          '<rect x="4" y="4" width="4" height="8" fill="#0f172a"/>' +
          '<rect x="8" y="4" width="3" height="8" fill="#e2e8f0"/>' +
          '<rect x="6" y="1" width="3" height="2" fill="#94a3b8"/>' +
          '<rect x="14" y="5" width="3" height="1" fill="' + cor + '"/>' +
          '<rect x="17" y="6" width="3" height="1" fill="#fde68a"/>' +
          '<rect x="14" y="8" width="4" height="1" fill="' + cor + '"/>' +
          '<rect x="18" y="9" width="2" height="1" fill="#fde68a"/>' +
          '<rect x="14" y="11" width="3" height="1" fill="' + cor + '"/>' +
          '<rect x="23" y="4" width="2" height="8" fill="#fbbf24"/>' +
          '<rect x="25" y="5" width="5" height="6" fill="#64748b"/>' +
          '<rect x="26" y="6" width="3" height="4" fill="#0f172a"/>' +
        "</svg>"
      );
    }
    if (mundoId === "mundo09-manto-radioativo" || mundoId === "mundo03-manto-radioativo") {
      return (
        '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
          '<rect x="4" y="4" width="6" height="8" fill="#dcfce7" stroke="' + cor + '" stroke-width="1"/>' +
          '<rect x="6" y="6" width="2" height="4" fill="' + cor + '"/>' +
          '<rect x="12" y="5" width="2" height="1" fill="#fde047"/>' +
          '<rect x="15" y="7" width="3" height="1" fill="' + cor + '"/>' +
          '<rect x="12" y="10" width="2" height="1" fill="#86efac"/>' +
          '<rect x="19" y="5" width="2" height="6" fill="#94a3b8"/>' +
          '<rect x="21" y="4" width="9" height="8" fill="#334155" stroke="' + cor + '" stroke-width="1"/>' +
          '<rect x="23" y="6" width="5" height="4" fill="#0f172a"/>' +
          '<rect x="24" y="7" width="1" height="2" fill="' + cor + '"/>' +
          '<rect x="26" y="7" width="1" height="2" fill="#fde047"/>' +
        "</svg>"
      );
    }
    if (mundoId === "mundo10-catastrofe") {
      return (
        '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
          '<rect x="3" y="11" width="3" height="3" fill="#581c87"/>' +
          '<rect x="27" y="11" width="3" height="3" fill="#581c87"/>' +
          '<rect x="4" y="4" width="1" height="7" fill="#a855f7"/>' +
          '<rect x="28" y="4" width="1" height="7" fill="#a855f7"/>' +
          '<rect x="9" y="3" width="15" height="10" fill="none" stroke="' + cor + '" stroke-width="1"/>' +
          '<rect x="11" y="5" width="4" height="6" fill="none" stroke="#fde047" stroke-width="1"/>' +
          '<rect x="18" y="5" width="4" height="6" fill="none" stroke="#fde047" stroke-width="1"/>' +
          '<rect x="15" y="7" width="3" height="2" fill="#ffffff"/>' +
          '<rect x="7" y="2" width="2" height="2" fill="#38bdf8"/>' +
          '<rect x="24" y="2" width="2" height="2" fill="#f43f5e"/>' +
          '<rect x="15" y="1" width="3" height="2" fill="#fbbf24"/>' +
          '<rect x="15" y="13" width="3" height="2" fill="#fbbf24"/>' +
        "</svg>"
      );
    }
    return (
      '<svg class="mq-px-svg" width="132" height="64" viewBox="0 0 33 16">' +
        '<rect x="3" y="4" width="8" height="8" fill="#ea580c"/>' +
        '<rect x="4" y="5" width="6" height="6" fill="#fb923c"/>' +
        '<rect x="5" y="6" width="4" height="4" fill="#fef08a"/>' +
        '<rect x="13" y="6" width="3" height="1" fill="' + cor + '"/>' +
        '<rect x="16" y="7" width="3" height="1" fill="#fde68a"/>' +
        '<rect x="13" y="9" width="3" height="1" fill="' + cor + '"/>' +
        '<rect x="22" y="3" width="2" height="10" fill="#93c5fd"/>' +
        '<rect x="26" y="5" width="4" height="6" fill="#64748b"/>' +
      "</svg>"
    );
  }

  function emblemaFaseSVG(tipo, cor) {
    var mapa = {
      filtro: '<rect x="4" y="2" width="8" height="12" fill="none" stroke="' + cor + '" stroke-width="1"/><rect x="6" y="4" width="4" height="3" fill="#fbbf24"/><rect x="6" y="9" width="4" height="3" fill="' + cor + '"/>',
      tensao: '<rect x="3" y="3" width="10" height="10" fill="none" stroke="' + cor + '" stroke-width="1"/><rect x="5" y="9" width="6" height="1" fill="#fbbf24"/><rect x="7" y="4" width="2" height="5" fill="' + cor + '"/>',
      reta: '<rect x="2" y="13" width="12" height="1" fill="#94a3b8"/><rect x="2" y="2" width="1" height="12" fill="#94a3b8"/><rect x="4" y="11" width="2" height="2" fill="#fbbf24"/><rect x="7" y="8" width="2" height="2" fill="#fbbf24"/><rect x="10" y="5" width="2" height="2" fill="' + cor + '"/>',
      parabola: '<rect x="2" y="10" width="3" height="1" fill="' + cor + '"/><rect x="5" y="9" width="3" height="1" fill="' + cor + '"/><rect x="8" y="7" width="3" height="1" fill="#fbbf24"/><rect x="11" y="4" width="2" height="2" fill="#fbbf24"/>',
      arco: '<rect x="3" y="12" width="2" height="2" fill="' + cor + '"/><rect x="4" y="9" width="2" height="3" fill="' + cor + '"/><rect x="6" y="6" width="3" height="2" fill="#fbbf24"/><rect x="9" y="4" width="3" height="2" fill="' + cor + '"/>',
      equilibrio: '<rect x="2" y="7" width="12" height="2" fill="' + cor + '"/><rect x="7" y="3" width="2" height="10" fill="#fbbf24"/><rect x="4" y="3" width="8" height="1" fill="#fde68a"/>',
      franjas: '<rect x="3" y="3" width="10" height="10" fill="none" stroke="' + cor + '" stroke-width="1"/><rect x="5" y="5" width="6" height="6" fill="none" stroke="#fca5a5" stroke-width="1"/><rect x="7" y="7" width="2" height="2" fill="#fef08a"/>',
      engrenagem: '<rect x="5" y="5" width="6" height="6" fill="' + cor + '"/><rect x="7" y="2" width="2" height="12" fill="' + cor + '"/><rect x="2" y="7" width="12" height="2" fill="' + cor + '"/><rect x="7" y="7" width="2" height="2" fill="#0c1017"/>',
      onda: '<rect x="1" y="7" width="3" height="2" fill="' + cor + '"/><rect x="4" y="4" width="3" height="2" fill="#fbbf24"/><rect x="7" y="7" width="3" height="2" fill="' + cor + '"/><rect x="10" y="10" width="3" height="2" fill="#fbbf24"/>',
      feixe: '<rect x="2" y="5" width="3" height="6" fill="#94a3b8"/><rect x="5" y="7" width="9" height="2" fill="' + cor + '"/>',
      catastrofe: '<rect x="2" y="5" width="5" height="6" fill="none" stroke="#fde047" stroke-width="1"/><rect x="9" y="5" width="5" height="6" fill="none" stroke="#fde047" stroke-width="1"/><rect x="7" y="7" width="2" height="2" fill="#ffffff"/><rect x="6" y="2" width="4" height="1" fill="' + cor + '"/><rect x="6" y="13" width="4" height="1" fill="' + cor + '"/>',
      bobina: '<rect x="4" y="2" width="2" height="12" fill="#fbbf24"/><rect x="10" y="2" width="2" height="12" fill="#fbbf24"/><rect x="6" y="7" width="4" height="2" fill="' + cor + '"/>',
      orbita: '<rect x="3" y="3" width="10" height="10" fill="none" stroke="' + cor + '" stroke-width="1"/><rect x="7" y="2" width="2" height="2" fill="#fbbf24"/><rect x="7" y="7" width="2" height="2" fill="' + cor + '"/>',
      cruzados: '<rect x="2" y="7" width="12" height="2" fill="#fbbf24"/><rect x="7" y="2" width="2" height="12" fill="' + cor + '"/>',
      vetor: '<rect x="2" y="7" width="10" height="2" fill="' + cor + '"/><rect x="10" y="5" width="2" height="6" fill="#fbbf24"/><rect x="12" y="7" width="2" height="2" fill="#fbbf24"/>',
      velocidade: '<rect x="2" y="10" width="12" height="2" fill="' + cor + '"/><rect x="4" y="6" width="8" height="2" fill="#fbbf24"/><rect x="6" y="3" width="4" height="2" fill="#fde68a"/>',
      forno: '<rect x="3" y="3" width="10" height="10" fill="#ea580c"/><rect x="5" y="5" width="6" height="6" fill="#fb923c"/><rect x="6" y="6" width="4" height="4" fill="#fef08a"/>',
      potencia: '<rect x="2" y="12" width="12" height="1" fill="#94a3b8"/><rect x="4" y="10" width="2" height="2" fill="' + cor + '"/><rect x="7" y="7" width="2" height="5" fill="#fbbf24"/><rect x="10" y="3" width="2" height="9" fill="#fde68a"/>',
      janela: '<rect x="3" y="2" width="3" height="12" fill="#93c5fd"/><rect x="7" y="6" width="4" height="1" fill="' + cor + '"/><rect x="7" y="9" width="4" height="1" fill="#fbbf24"/><rect x="12" y="4" width="2" height="8" fill="#64748b"/>',
      gota: '<rect x="7" y="2" width="2" height="2" fill="' + cor + '"/><rect x="6" y="4" width="4" height="3" fill="' + cor + '"/><rect x="5" y="7" width="6" height="4" fill="#fbbf24"/><rect x="6" y="11" width="4" height="2" fill="#fbbf24"/><rect x="7" y="8" width="2" height="2" fill="#fffbeb"/>',
      capacitor: '<rect x="2" y="3" width="12" height="2" fill="#fbbf24"/><rect x="2" y="11" width="12" height="2" fill="#94a3b8"/><rect x="7" y="6" width="2" height="2" fill="' + cor + '"/><rect x="7" y="8" width="2" height="2" fill="#fde68a"/>',
      histograma: '<rect x="2" y="13" width="12" height="1" fill="#94a3b8"/><rect x="3" y="9" width="2" height="4" fill="' + cor + '"/><rect x="6" y="5" width="2" height="8" fill="#fbbf24"/><rect x="9" y="7" width="2" height="6" fill="' + cor + '"/><rect x="12" y="10" width="2" height="3" fill="#fde68a"/>',
      cubo: '<rect x="3" y="3" width="10" height="10" fill="none" stroke="' + cor + '" stroke-width="1"/><rect x="4" y="4" width="4" height="8" fill="#1e293b"/><rect x="8" y="4" width="4" height="8" fill="#f8fafc"/><rect x="6" y="1" width="4" height="2" fill="#fbbf24"/>',
      termopilha: '<rect x="2" y="6" width="4" height="4" fill="' + cor + '"/><rect x="6" y="7" width="3" height="2" fill="#fbbf24"/><rect x="9" y="4" width="5" height="8" fill="#64748b"/><rect x="10" y="5" width="3" height="6" fill="#0f172a"/>',
      espectro: '<rect x="2" y="12" width="12" height="1" fill="#94a3b8"/><rect x="3" y="10" width="2" height="2" fill="' + cor + '"/><rect x="6" y="7" width="2" height="5" fill="#fbbf24"/><rect x="9" y="4" width="2" height="8" fill="#fde68a"/><rect x="12" y="2" width="2" height="10" fill="' + cor + '"/>',
      geiger: '<rect x="2" y="4" width="12" height="8" fill="none" stroke="' + cor + '" stroke-width="1"/><rect x="4" y="6" width="2" height="4" fill="' + cor + '"/><rect x="7" y="7" width="2" height="3" fill="#fde047"/><rect x="10" y="5" width="2" height="5" fill="' + cor + '"/>',
      diafragma: '<rect x="3" y="2" width="10" height="12" fill="#475569"/><rect x="6" y="6" width="4" height="4" fill="#0f172a"/><rect x="7" y="7" width="2" height="2" fill="' + cor + '"/>',
      angular: '<rect x="7" y="11" width="2" height="2" fill="#fde047"/><rect x="7" y="3" width="2" height="7" fill="' + cor + '"/><rect x="3" y="5" width="2" height="2" fill="' + cor + '"/><rect x="5" y="8" width="2" height="2" fill="' + cor + '"/><rect x="11" y="5" width="2" height="2" fill="' + cor + '"/><rect x="9" y="8" width="2" height="2" fill="' + cor + '"/>'
    };
    return '<svg class="mq-px-svg" width="48" height="48" viewBox="0 0 16 16" aria-hidden="true">' + (mapa[tipo] || mapa.orbita) + "</svg>";
  }

  function sceneryHTML() {
    return [
      '<div class="mq-scenery" aria-hidden="true">',
      '  <div data-mq="stars-bg" class="mq-stars-bg"></div>',
      '  <div data-mq="risers" class="mq-risers"></div>',
      '  <svg class="mq-sun mq-px-svg" viewBox="0 0 16 16">',
      '    <rect x="7" y="0" width="2" height="2" fill="#f59e0b"/>',
      '    <rect x="7" y="14" width="2" height="2" fill="#f59e0b"/>',
      '    <rect x="0" y="7" width="2" height="2" fill="#f59e0b"/>',
      '    <rect x="14" y="7" width="2" height="2" fill="#f59e0b"/>',
      '    <rect x="2" y="2" width="2" height="2" fill="#fbbf24"/>',
      '    <rect x="12" y="2" width="2" height="2" fill="#fbbf24"/>',
      '    <rect x="2" y="12" width="2" height="2" fill="#fbbf24"/>',
      '    <rect x="12" y="12" width="2" height="2" fill="#fbbf24"/>',
      '    <rect x="4" y="4" width="8" height="8" fill="#fbbf24"/>',
      '    <rect x="5" y="5" width="6" height="6" fill="#fef08a"/>',
      '  </svg>',
      '  <svg class="mq-cloud mq-cloud--1 mq-px-svg" width="96" height="36" viewBox="0 0 24 9"><rect x="6" y="1" width="8" height="2" fill="var(--mq-nuvem)"/><rect x="3" y="3" width="15" height="2" fill="var(--mq-nuvem)"/><rect x="1" y="5" width="22" height="3" fill="var(--mq-nuvem)"/></svg>',
      '  <svg class="mq-cloud mq-cloud--2 mq-px-svg" width="120" height="44" viewBox="0 0 24 9"><rect x="8" y="1" width="7" height="2" fill="var(--mq-nuvem)"/><rect x="4" y="3" width="14" height="2" fill="var(--mq-nuvem)"/><rect x="0" y="5" width="23" height="3" fill="var(--mq-nuvem)"/></svg>',
      '  <svg class="mq-cloud mq-cloud--3 mq-px-svg" width="84" height="32" viewBox="0 0 24 9"><rect x="5" y="1" width="9" height="2" fill="var(--mq-nuvem)"/><rect x="2" y="3" width="16" height="2" fill="var(--mq-nuvem)"/><rect x="1" y="5" width="21" height="3" fill="var(--mq-nuvem)"/></svg>',
      '  <svg class="mq-hills mq-px-svg" viewBox="0 0 1200 118" preserveAspectRatio="none">',
      '    <path d="M0 118 V86 H80 V70 H160 V52 H260 V76 H360 V48 H480 V68 H590 V84 H710 V54 H840 V72 H960 V56 H1080 V78 H1200 V118 Z" fill="var(--mq-montanha-2)"/>',
      '    <path d="M0 118 V96 H120 V82 H250 V94 H400 V76 H540 V92 H690 V78 H860 V94 H1020 V84 H1200 V118 Z" fill="var(--mq-montanha-1)"/>',
      '  </svg>',
      '</div>'
    ].join("");
  }

  function preencherCenarioEl(root) {
    var $starsBg = root.querySelector('[data-mq="stars-bg"]');
    if ($starsBg) {
      $starsBg.innerHTML = "";
      for (var i = 0; i < 36; i++) {
        var el = document.createElement("span");
        el.className = "mq-px-sky-star" + (i % 3 === 0 ? " mq-px-sky-star--azul" : "");
        el.style.left = ((i * 37) % 100) + "%";
        el.style.top = ((i * 23) % 72) + "%";
        el.style.animationDelay = ((i * 0.41) % 3.5) + "s";
        $starsBg.appendChild(el);
      }
    }
    var $risers = root.querySelector('[data-mq="risers"]');
    if ($risers) {
      $risers.innerHTML = "";
      for (var j = 0; j < 14; j++) {
        var r = document.createElement("span");
        r.className = "mq-riser";
        r.style.left = (6 + ((j * 19) % 88)) + "%";
        r.style.animationDelay = ((j * 0.85) % 7) + "s";
        $risers.appendChild(r);
      }
    }
  }

  /* ============================================================================
     5. TOAST E MODAL GLOBAIS COMPARTILHADOS
     ============================================================================ */
  var toastTimer = null;
  function garantirToast() {
    var el = document.getElementById(TOAST_ID);
    if (!el) {
      el = document.createElement("div");
      el.id = TOAST_ID;
      el.className = "mq-toast-msg";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    return el;
  }

  function mostrarToast(texto) {
    var el = garantirToast();
    el.textContent = texto;
    el.classList.add("visivel");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("visivel");
    }, 2400);
  }

  function garantirModal() {
    var backdrop = document.getElementById(MODAL_ID);
    if (backdrop) return backdrop;

    backdrop = document.createElement("div");
    backdrop.id = MODAL_ID;
    backdrop.className = "mq-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "mq-fm-titulo");
    backdrop.hidden = true;
    backdrop.innerHTML = [
      '<div id="mq-fm-box" class="mq-fase-modal">',
      '  <div class="mq-fase-modal__head">',
      "    <div>",
      '      <span id="mq-fm-tag" class="mq-fase-modal__tag">MUNDO 01 · FASE 1-1</span>',
      '      <h3 id="mq-fm-titulo" class="mq-fase-modal__titulo"></h3>',
      "    </div>",
      '    <button type="button" id="mq-fm-fechar" class="mq-fase-modal__fechar" aria-label="Fechar modal">×</button>',
      "  </div>",
      '  <div id="slot-jogo">',
      '    <div id="mq-slot-jogo-body">',
      '      <svg class="mq-px-svg" width="54" height="54" viewBox="0 0 16 16" aria-hidden="true">',
      '        <rect x="2" y="5" width="12" height="7" fill="var(--mq-borda-forte)"/>',
      '        <rect x="3" y="6" width="10" height="5" fill="var(--mq-bg-card)"/>',
      '        <rect x="4" y="8" width="3" height="1" fill="var(--mq-ouro-vivo)"/>',
      '        <rect x="5" y="7" width="1" height="3" fill="var(--mq-ouro-vivo)"/>',
      '        <rect x="10" y="7" width="1" height="1" fill="var(--mq-accent)"/>',
      '        <rect x="11" y="9" width="1" height="1" fill="var(--mq-ouro-vivo)"/>',
      "      </svg>",
      '      <p class="mq-slot-jogo__titulo">Espaço reservado para o jogo (16:9)</p>',
      '      <p class="mq-slot-jogo__desc">Área <strong>#slot-jogo</strong> pronta para integrar o canvas, iframe ou componente futuro desta fase.</p>',
      "    </div>",
      '    <div id="mq-fm-meta" class="mq-slot-jogo__meta"></div>',
      "  </div>",
      '  <div class="mq-fase-modal__stars-bar">',
      '    <div id="mq-fm-stars" class="mq-fase-modal__stars" aria-label="Estrelas da fase"></div>',
      '    <div class="mq-star-preview-ctrl">',
      "      <span>(Prévia visual · padrão inicial: 0)</span>",
      '      <button type="button" class="mq-star-preview-btn" data-mq-star="0">0</button>',
      '      <button type="button" class="mq-star-preview-btn" data-mq-star="1">1</button>',
      '      <button type="button" class="mq-star-preview-btn" data-mq-star="2">2</button>',
      '      <button type="button" class="mq-star-preview-btn" data-mq-star="3">3</button>',
      '      <button type="button" id="mq-fm-zerar-fase" class="mq-star-preview-btn">Zerar fase</button>',
      "    </div>",
      "  </div>",
      '  <div class="mq-fase-modal__foot">',
      '    <button type="button" id="mq-fm-prev" class="mq-px-btn">← Fase anterior</button>',
      '    <button type="button" id="mq-fm-fechar-btn" class="mq-px-btn">Fechar</button>',
      '    <button type="button" id="mq-fm-next" class="mq-px-btn mq-px-btn--ouro">Próxima fase →</button>',
      "  </div>",
      "</div>"
    ].join("\n");
    document.body.appendChild(backdrop);
    return backdrop;
  }

  /* ============================================================================
     6A. MODO MINIGAME (SUB-MAPA 16-BIT INTEGRADO AO motor-minigame.js)
     ============================================================================ */
  function renderizarModoMinigame(host, opt) {
    var mundoBase = resolverMundoPorTema(opt.tema || opt.id);
    var corMundo = corAtivaMundo(mundoBase);
    var corMundoRgb = hexParaRgb(corMundo);
    var listaMundos = Array.isArray(opt.mundos) ? opt.mundos : [];
    var estadoMundos = Array.isArray(opt.estadoMundos) ? opt.estadoMundos : [];
    var focoIdx = typeof opt.mundoAtivoIdx === "number" ? opt.mundoAtivoIdx : 0;
    if (focoIdx < 0 || focoIdx >= listaMundos.length) focoIdx = 0;

    var maxEstrelasJogo = listaMundos.length * 3;
    var totalEstrelasJogo = 0;
    estadoMundos.forEach(function (st) {
      totalEstrelasJogo += Math.max(0, Math.min(3, Number(st && st.estrelas) || 0));
    });

    var root = document.createElement("div");
    root.className = "mq-root";

    var temTourNoTopo = !!document.getElementById("mg-btn-tour");
    var temResetNoTopo = !!document.getElementById("mg-btn-reiniciar");
    var acoesTopo = [];
    acoesTopo.push('<a class="mq-px-btn" href="../../mapa-mundos.html#mundo-' + mundoBase.numero + '" title="Ver todos os 9 mundos do laboratório">🗺️ Mapa Geral</a>');
    if (!temTourNoTopo && typeof opt.aoAbrirTour === "function") {
      acoesTopo.push('<button type="button" class="mq-px-btn" id="mg-btn-tour">Explicando o jogo</button>');
    }
    if (opt.urlSimulador) {
      acoesTopo.push('<a class="mq-px-btn" href="' + escaparHTML(opt.urlSimulador) + '">🔬 Simulador</a>');
    }
    if (!temResetNoTopo && typeof opt.aoReiniciar === "function") {
      acoesTopo.push('<button type="button" class="mq-px-btn mq-px-btn--reset" id="mq-btn-reset">↻ Reiniciar</button>');
    }

    var tagsHTML = (mundoBase.tags || []).map(function (t) {
      return "<span>#" + escaparHTML(t) + "</span>";
    }).join("");

    var modoLivre = !!opt.modoLivre;

    function montarFasesHTML() {
      corMundo = corAtivaMundo(mundoBase);
      corMundoRgb = hexParaRgb(corMundo);
      return listaMundos.map(function (m, idx) {
        var st = estadoMundos[idx] || { desbloqueado: idx === 0, concluido: false, feitas: 0, total: (m.missoes || []).length, estrelas: 0 };
        var desb = !!st.desbloqueado;
        var conc = !!st.concluido;
        var est = Math.max(0, Math.min(3, Number(st.estrelas) || 0));
        var recem = idx === opt.recemDesbloqueadoIdx;
        var faseRef = mundoBase.fases[idx] || {};
        var codigo = mundoBase.numero + "-" + (idx + 1);
        var emblema = m.emblema || faseRef.emblema || "orbita";
        var stars = [0, 1, 2].map(function (i) { return pixelStarSVG(i < est, 30); }).join("");
        var totalMs = st.total || (m.missoes || []).length || 1;
        var feitas = st.feitas || 0;

        var statusCls = conc ? "ok" : (desb ? "" : "lock");
        var statusTxt = conc
          ? (modoLivre ? "✓ Liberado · Modo Livre" : "✓ Concluído · " + feitas + "/" + totalMs)
          : (desb ? "Liberado · " + feitas + "/" + totalMs : "Bloqueado");
        var ctaTxt = !desb
          ? pixelCadeadoSVG(15) + " Conclua a fase " + mundoBase.numero + "-" + idx
          : (modoLivre ? "↻ Rejogar fase (+★) →" : (conc ? "↻ Rejogar fase →" : "▶ Jogar fase " + codigo + " →"));

        return (
          '<article class="mq-fase-card ' +
            (conc ? "completa " : "") +
            (!desb ? "bloqueado " : "") +
            (idx === focoIdx ? "foco-fase " : "") +
            (recem ? "recem-desb" : "") +
            '" data-mq-fidx="' + idx + '" tabindex="' + (desb ? "0" : "-1") + '" style="--mundo-cor:' + escaparHTML(corMundo) + ';--mundo-rgb:' + escaparHTML(corMundoRgb) + '">' +
            '<span class="mq-fase-card__badge">FASE ' + escaparHTML(codigo) + "</span>" +
            '<div class="mq-fase-card__emblema">' + (desb ? emblemaFaseSVG(emblema, corMundo) : pixelCadeadoSVG(34)) + "</div>" +
            '<div class="mq-fase-card__stars" aria-label="' + est + ' de 3 estrelas">' + stars + "</div>" +
            '<h3 class="mq-fase-card__titulo">' + escaparHTML(m.titulo || ("Mundo " + (idx + 1))) + "</h3>" +
            '<p class="mq-fase-card__desc">' + escaparHTML(m.subtitulo || "") + "</p>" +
            '<span class="mq-fase-card__status ' + statusCls + '">' + escaparHTML(statusTxt) + "</span>" +
            '<button type="button" class="mq-px-btn ' + (desb && !conc ? "mq-px-btn--ouro" : "") + '" data-mq-enter="' + idx + '"' + (!desb ? " disabled" : "") + ">" + ctaTxt + "</button>" +
          "</article>"
        );
      }).join("");
    }

    root.innerHTML = [
      '<section class="mq-shell" id="mg-mapa-quantico" aria-label="Mapa Quântico de Fases">',
      '  <div class="mq-topbar">',
      '    <div class="mq-topbar__info">',
      '      <span class="mq-topbar__kicker">🧭 ' + escaparHTML((mundoBase.rodada ? "RODADA " + mundoBase.rodada + " · " : "") + mundoBase.rotulo + " · " + (opt.titulo || mundoBase.titulo)) + (modoLivre ? ' · 🔓 Modo Livre' : '') + "</span>",
      '      <span class="mq-topbar__hint">' + (modoLivre ? 'Todas as fases liberadas · ganhe estrelas ao concluir' : 'Use ← / → para mover o Prof. Fóton') + "</span>",
      "    </div>",
      '    <div class="mq-topbar__acoes">',
      '      <div class="mq-star-hud" title="Estrelas conquistadas neste jogo" aria-live="polite">',
      '        <span data-mq="hud-star-icon">' + pixelStarSVG(totalEstrelasJogo > 0, 24) + "</span>",
      '        <span data-mq="hud-star-text">' + totalEstrelasJogo + " / " + maxEstrelasJogo + "</span>",
      "      </div>",
             acoesTopo.join(""),
      "    </div>",
      "  </div>",
      '  <div class="mq-stage">',
           sceneryHTML(),
      '    <div class="mq-content">',
      '      <div class="mq-submapa" data-mq="submapa-box" style="--mundo-cor:' + escaparHTML(corMundo) + ';--mundo-rgb:' + escaparHTML(corMundoRgb) + '">',
      '        <div class="mq-submapa__banner">',
      '          <div class="mq-submapa__diorama" data-mq="banner-diorama">' + dioramaSVG(mundoBase.id, corMundo) + "</div>",
      "          <div>",
      '            <span class="mq-submapa__eyebrow">' + escaparHTML(mundoBase.rotulo + " · " + mundoBase.categoria) + "</span>",
      '            <h2 class="mq-submapa__titulo">' + escaparHTML(opt.titulo || mundoBase.titulo) + "</h2>",
      '            <p class="mq-submapa__desc">' + escaparHTML(opt.subtitulo || mundoBase.descricao) + "</p>",
      '            <div class="mq-submapa__tags">' + tagsHTML + "</div>",
      "          </div>",
      '          <div class="mq-submapa__score" title="Conclua as fases com precisão para ganhar até 3 estrelas em cada">',
      "            " + pixelStarSVG(totalEstrelasJogo > 0, 38),
      "            <strong>" + totalEstrelasJogo + " / " + maxEstrelasJogo + "</strong>",
      "            <span>ESTRELAS</span>",
      "          </div>",
      "        </div>",
      '        <div class="mq-submapa-track-box">',
      '          <div data-mq="sub-track-inner" class="mq-submapa-track-inner" style="grid-template-columns:repeat(' + Math.max(1, listaMundos.length) + ', minmax(0, 1fr))">',
      '            <svg data-mq="sub-track-svg" class="mq-submapa-track-svg" aria-hidden="true"></svg>',
      '            <div data-mq="sub-foton" class="mq-submapa-foton" aria-hidden="true">',
      '              <div class="mq-prof-foton__inner">' + profFotonSVG("empolgado") + "</div>",
      "            </div>",
      '            <div style="display:contents" data-mq="fases-wrap">' + montarFasesHTML() + "</div>",
      "          </div>",
      "        </div>",
      "      </div>",
      "    </div>",
      "  </div>",
      "</section>"
    ].join("\n");

    host.innerHTML = "";
    host.appendChild(root);
    preencherCenarioEl(root);

    function desenharTrilha() {
      var inner = root.querySelector('[data-mq="sub-track-inner"]');
      var svg = root.querySelector('[data-mq="sub-track-svg"]');
      if (!inner || !svg) return;
      var ir = inner.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + Math.max(1, ir.width) + " " + Math.max(1, ir.height));
      var cards = Array.prototype.slice.call(inner.querySelectorAll(".mq-fase-card"));
      if (cards.length < 2) return;
      var path = "";
      for (var i = 0; i < cards.length - 1; i++) {
        var a = cards[i].getBoundingClientRect();
        var b = cards[i + 1].getBoundingClientRect();
        var x1 = a.left - ir.left + a.width / 2;
        var y1 = a.top - ir.top + a.height / 2;
        var x2 = b.left - ir.left + b.width / 2;
        var y2 = b.top - ir.top + b.height / 2;
        var stProx = estadoMundos[i + 1] || {};
        var aberto = !!stProx.desbloqueado;
        var strokeCor = aberto ? corMundo : "var(--mq-path-idle)";
        path += '<line class="mq-trail-flow-sub" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + strokeCor + '" stroke-width="' + (aberto ? 8 : 6) + '" stroke-dasharray="10 8" stroke-linecap="square" opacity="' + (aberto ? 0.85 : 0.45) + '"/>';
      }
      svg.innerHTML = path;
    }

    function posicionarFoton(idx) {
      var inner = root.querySelector('[data-mq="sub-track-inner"]');
      var foton = root.querySelector('[data-mq="sub-foton"]');
      var card = inner && inner.querySelector('.mq-fase-card[data-mq-fidx="' + idx + '"]');
      if (!inner || !foton || !card) return;
      var ir = inner.getBoundingClientRect();
      var r = card.getBoundingClientRect();
      foton.style.left = (r.left - ir.left + r.width / 2).toFixed(1) + "px";
      foton.style.top = (r.top - ir.top - 6).toFixed(1) + "px";
    }

    function moverFoco(novoIdx) {
      focoIdx = Math.max(0, Math.min(listaMundos.length - 1, novoIdx));
      root.querySelectorAll(".mq-fase-card").forEach(function (c) {
        c.classList.toggle("foco-fase", Number(c.dataset.mqFidx) === focoIdx);
      });
      posicionarFoton(focoIdx);
    }

    function tentarEntrar(idx, cardEl) {
      var st = estadoMundos[idx] || {};
      if (!st.desbloqueado) {
        if (cardEl) {
          cardEl.classList.remove("shake");
          void cardEl.offsetWidth;
          cardEl.classList.add("shake");
        }
        mostrarToast("Conclua a fase " + mundoBase.numero + "-" + idx + " para liberar esta etapa!");
        return;
      }
      if (typeof opt.aoEntrarMundo === "function") opt.aoEntrarMundo(idx);
    }

    function ligarCards() {
      root.querySelectorAll(".mq-fase-card").forEach(function (card) {
        var idx = Number(card.dataset.mqFidx);
        card.addEventListener("mouseenter", function () { moverFoco(idx); });
        card.addEventListener("focus", function () { moverFoco(idx); });
        card.addEventListener("click", function (ev) {
          if (ev.target && ev.target.closest("[data-mq-enter]")) return;
          tentarEntrar(idx, card);
        });
        card.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            tentarEntrar(idx, card);
          }
        });
      });

      root.querySelectorAll("[data-mq-enter]").forEach(function (btn) {
        btn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          var idx = Number(btn.dataset.mqEnter);
          tentarEntrar(idx, btn.closest(".mq-fase-card"));
        });
      });
    }

    ligarCards();

    var $btnReset = root.querySelector("#mq-btn-reset");
    if ($btnReset && typeof opt.aoReiniciar === "function") {
      $btnReset.addEventListener("click", opt.aoReiniciar);
    }
    var $btnTour = root.querySelector("#mg-btn-tour");
    if ($btnTour && typeof opt.aoAbrirTour === "function") {
      $btnTour.addEventListener("click", opt.aoAbrirTour);
    }

    var onKeyDown = function (ev) {
      if (!document.body.contains(root)) return;
      var tag = ev.target && ev.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        moverFoco(Math.min(listaMundos.length - 1, focoIdx + 1));
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        moverFoco(Math.max(0, focoIdx - 1));
      } else if (ev.key === "Enter" && document.activeElement === document.body) {
        tentarEntrar(focoIdx, root.querySelector('.mq-fase-card[data-mq-fidx="' + focoIdx + '"]'));
      }
    };
    document.addEventListener("keydown", onKeyDown);

    var innerEl = root.querySelector('[data-mq="sub-track-inner"]');
    var ro = null;
    if (typeof ResizeObserver !== "undefined" && innerEl) {
      ro = new ResizeObserver(function () {
        desenharTrilha();
        posicionarFoton(focoIdx);
      });
      ro.observe(innerEl);
    }

    var themeObs = null;
    if (typeof MutationObserver !== "undefined") {
      themeObs = new MutationObserver(function () {
        corMundo = corAtivaMundo(mundoBase);
        corMundoRgb = hexParaRgb(corMundo);
        var subBox = root.querySelector('[data-mq="submapa-box"]');
        if (subBox) {
          subBox.style.setProperty("--mundo-cor", corMundo);
          subBox.style.setProperty("--mundo-rgb", corMundoRgb);
        }
        var dioramaEl = root.querySelector('[data-mq="banner-diorama"]');
        if (dioramaEl) dioramaEl.innerHTML = dioramaSVG(mundoBase.id, corMundo);
        var wrap = root.querySelector('[data-mq="fases-wrap"]');
        if (wrap) {
          wrap.innerHTML = montarFasesHTML();
          ligarCards();
        }
        var hudIco = root.querySelector('[data-mq="hud-star-icon"]');
        if (hudIco) hudIco.innerHTML = pixelStarSVG(totalEstrelasJogo > 0, 24);
        var scoreStar = root.querySelector(".mq-submapa__score svg");
        if (scoreStar) scoreStar.outerHTML = pixelStarSVG(totalEstrelasJogo > 0, 38);
        requestAnimationFrame(function () {
          desenharTrilha();
          posicionarFoton(focoIdx);
        });
      });
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
    }

    requestAnimationFrame(function () {
      desenharTrilha();
      posicionarFoton(focoIdx);
    });

    var ctrl = {
      destruir: function () {
        if (ro) { ro.disconnect(); ro = null; }
        if (themeObs) { themeObs.disconnect(); themeObs = null; }
        document.removeEventListener("keydown", onKeyDown);
        instanciasPorEl.delete(host);
      }
    };
    instanciasPorEl.set(host, ctrl);
    return ctrl;
  }

  /* ============================================================================
     6B. MODO OVERWORLD COMPLETO (6 MUNDOS / 18 FASES + CATÁLOGO)
     ============================================================================ */
  function renderizar(alvo, opcoes) {
    var host = typeof alvo === "string" ? document.querySelector(alvo) : alvo;
    if (!host) {
      console.error("[MapaQuantico] Elemento alvo não encontrado:", alvo);
      return null;
    }

    var anterior = instanciasPorEl.get(host);
    if (anterior && typeof anterior.destruir === "function") {
      anterior.destruir();
    }

    injetarFontes();
    injetarEstilos();

    /* Detecta automaticamente chamada do motor-minigame.js */
    if (opcoes && typeof opcoes.aoEntrarMundo === "function") {
      return renderizarModoMinigame(host, opcoes);
    }

    var opt = Object.assign({
      mundos: MUNDOS_PADRAO,
      storageKey: DEFAULT_STORAGE_KEY,
      modoInicial: "abertos",
      mostrarCatalogo: true,
      mostrarBusca: true,
      usarHash: true,
      aoAbrirMundo: null,
      aoAbrirFase: null,
      aoMudarEstrelas: null,
      aoZerar: null
    }, opcoes || {});

    var mundos = clonarMundos(Array.isArray(opt.mundos) && opt.mundos.length ? opt.mundos : MUNDOS_PADRAO);
    var ESTRELAS_POR_SIMULADOR = 3;
    var maxEstrelasTotal = mundos.reduce(function (acc, m) {
      return acc + (m.fases.length * 3) + ESTRELAS_POR_SIMULADOR;
    }, 0);

    var ui = {
      modo: ehModoAdm() ? (opt.modoInicial === "cadeados" ? "cadeados" : "abertos") : "cadeados",
      mundoAtivo: null,
      focoMundo: 0,
      focoFase: 0,
      filtroCat: "Todos",
      busca: "",
      modal: null,
      estrelas: lerEstrelasSalvas(opt.storageKey)
    };

    var resizeObserverOW = null;
    var resizeObserverSub = null;
    var modalBackdrop = garantirModal();

    function obterDadosExperimentoReal(m) {
      if (!m || !m.minigameId) return null;
      var progReal = lerProgressoRealMinigames();
      return progReal[m.minigameId] || null;
    }

    function estrelasSimulador(mIdx) {
      var m = mundos[mIdx];
      if (!m || !m.experimentoId) return 0;
      if (!simulacaoMundoConcluida(m)) return 0;
      try {
        var raw = localStorage.getItem(MINIGAME_STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          var reg = parsed && parsed.simulacoesConcluidas && parsed.simulacoesConcluidas[m.experimentoId];
          if (reg && typeof reg === "object") {
            var v = Number(reg.estrelasVisuais || ESTRELAS_POR_SIMULADOR);
            if (v >= 1 && v <= ESTRELAS_POR_SIMULADOR) return v;
          }
        }
      } catch (_) {}
      return ESTRELAS_POR_SIMULADOR;
    }

    function estrelasFase(mIdx, fIdx) {
      var m = mundos[mIdx];
      var f = m && m.fases[fIdx];
      if (!f) return 0;
      var estReal = 0;
      var expData = obterDadosExperimentoReal(m);
      if (expData && expData.estrelasPorMundo) {
        var bruto = expData.estrelasPorMundo[fIdx];
        if (bruto === undefined) bruto = expData.estrelasPorMundo[String(fIdx)];
        if (bruto === undefined) bruto = expData.estrelasPorMundo["mundo-" + (fIdx + 1)];
        var r = Number(bruto || 0);
        if (r >= 0 && r <= 3) estReal = r;
      }
      if (!ehModoAdm()) return estReal;
      var estPreview = typeof ui.estrelas[f.id] === "number" && ui.estrelas[f.id] >= 0 && ui.estrelas[f.id] <= 3 ? ui.estrelas[f.id] : 0;
      return Math.max(estReal, estPreview);
    }

    function faseConcluida(mIdx, fIdx) {
      var m = mundos[mIdx];
      if (!m || !m.fases[fIdx]) return false;
      var expData = obterDadosExperimentoReal(m);
      if (expData && expData.concluido) return true;
      return estrelasFase(mIdx, fIdx) > 0;
    }

    function faseDesbloqueada(mIdx, fIdx) {
      var m = mundos[mIdx];
      var f = m && m.fases[fIdx];
      if (!f) return false;
      if (ehModoAdm() && ui.modo === "abertos") return true;
      if (!f.jogoUrl) return true;
      if (fIdx === 0) return true;
      return faseConcluida(mIdx, fIdx - 1);
    }

    function jogoMundoConcluido(mIdx) {
      var m = mundos[mIdx];
      if (!m || !mundoTemJogoAtivo(m)) return false;
      var expData = obterDadosExperimentoReal(m);
      if (expData && expData.concluido) return true;
      return m.fases.every(function (_, fIdx) {
        return estrelasFase(mIdx, fIdx) > 0;
      });
    }

    function mundoConcluidoParaProgressao(mIdx) {
      var m = mundos[mIdx];
      if (!m) return false;
      if (!mundoTemJogoAtivo(m)) return true;
      return simulacaoMundoConcluida(m) && jogoMundoConcluido(mIdx);
    }

    function bossCatastrofeVencido() {
      var d = lerDadosMinigames();
      return Boolean(d && d.bossCatastrofe && d.bossCatastrofe.venceu);
    }

    function estrelasMundo(mIdx) {
      var m = mundos[mIdx];
      if (!m) return 0;
      if (m.ehBossFinal) return bossCatastrofeVencido() ? 3 : 0;
      var estJogo = m.fases.reduce(function (s, _, fIdx) {
        return s + estrelasFase(mIdx, fIdx);
      }, 0);
      return estJogo + estrelasSimulador(mIdx);
    }

    function maxEstrelasMundo(mIdx) {
      var m = mundos[mIdx];
      if (m && m.ehBossFinal) return 3;
      return (m ? m.fases.length : 3) * 3 + ESTRELAS_POR_SIMULADOR;
    }

    function estrelasTotais() {
      return mundos.reduce(function (s, _, mIdx) {
        return s + estrelasMundo(mIdx);
      }, 0);
    }

    function primeiroMundoPendenteAntes(mIdx) {
      for (var k = 0; k < mIdx; k++) {
        if (mundoTemJogoAtivo(mundos[k]) && !mundoConcluidoParaProgressao(k)) {
          return k;
        }
      }
      return -1;
    }

    function mensagemBloqueioMundo(mIdx) {
      var pendIdx = primeiroMundoPendenteAntes(mIdx);
      if (pendIdx === -1) {
        return mundos[mIdx].rotulo + " bloqueado na trilha progressiva.";
      }
      var pm = mundos[pendIdx];
      var simFeito = simulacaoMundoConcluida(pm);
      var jogoFeito = jogoMundoConcluido(pendIdx);
      var falta = (!simFeito && !jogoFeito)
        ? "o simulador e o jogo"
        : (!simFeito ? "o simulador" : "o jogo");
      return mundos[mIdx].rotulo + " bloqueado: conclua " + falta + " do " + pm.rotulo + " em ordem para avançar (ou acesse livremente na aba Experimentos).";
    }

    function mundoDesbloqueado(mIdx) {
      if (ehModoAdm() && ui.modo === "abertos") return true;
      var m = mundos[mIdx];
      if (m && m.ehBossFinal && bossCatastrofeVencido()) return true;
      if (mIdx === 0) return true;
      return primeiroMundoPendenteAntes(mIdx) === -1;
    }

    var root = document.createElement("div");
    root.className = "mq-root";

    var kickerTopo = "MAPA QUÂNTICO · " + mundos[0].rotulo + " → " + mundos[mundos.length - 1].rotulo;

    root.innerHTML = [
      '<div class="mq-shell">',
      '  <div class="mq-topbar">',
      '    <div class="mq-topbar__info">',
      '      <span class="mq-topbar__kicker" data-mq="topbar-kicker">' + escaparHTML(kickerTopo) + "</span>",
      '      <span class="mq-topbar__hint" data-mq="topbar-hint">Use ← / → para mover o Prof. Fóton</span>',
      "    </div>",
      '    <div class="mq-topbar__acoes">',
      '      <div class="mq-star-hud" aria-live="polite">',
      '        <span data-mq="hud-star-icon"></span>',
      '        <span data-mq="hud-star-text">0 / ' + maxEstrelasTotal + "</span>",
      "      </div>",
      '      <div data-mq="adm-ctrl" class="mq-adm-ctrl"' + (ehModoAdm() ? "" : " hidden") + '>',
      '        <span class="mq-adm-badge">ADM</span>',
      '        <button type="button" data-mq="btn-zerar" class="mq-px-btn mq-px-btn--reset" title="Zerar todas as estrelas">Zerar estrelas</button>',
      '        <div class="mq-modo-switch" role="group" aria-label="Modo de visualização">',
      '          <button type="button" data-mq="modo-abertos" class="' + (ui.modo === "abertos" ? "ativo" : "") + '">Todos abertos</button>',
      '          <button type="button" data-mq="modo-cadeados" class="' + (ui.modo === "cadeados" ? "ativo" : "") + '">Simular cadeados</button>',
      "        </div>",
      "      </div>",
      "    </div>",
      "  </div>",
      '  <div class="mq-quickbar">',
      '    <span class="mq-quickbar__label">Atalhos rápidos:</span>',
      '    <div data-mq="quick-btns" class="mq-quickbar__btns"></div>',
      "  </div>",
      '  <div class="mq-stage">',
           sceneryHTML(),
      '    <div data-mq="content" class="mq-content"></div>',
      "  </div>",
      "</div>",
      opt.mostrarCatalogo
        ? [
            '<section class="mq-catalogo" aria-label="Catálogo dos Mundos">',
            '  <header class="mq-catalogo__cabecalho">',
            "    <div>",
            '      <span class="mq-catalogo__eyebrow">Ordem oficial do laboratório</span>',
            "      <h2>Catálogo dos Mundos</h2>",
            '      <p data-mq="catalogo-contador" class="mq-catalogo__contador"></p>',
            "    </div>",
            '    <div class="mq-catalogo__controles">',
            (opt.mostrarBusca
              ? '<input type="search" data-mq="busca" class="mq-busca-input" placeholder="Buscar mundo, tema ou tag…" autocomplete="off" aria-label="Buscar mundos">'
              : ""),
            '      <div data-mq="catalogo-filtros" class="mq-chips" role="group" aria-label="Filtrar mundos por categoria"></div>',
            "    </div>",
            "  </header>",
            '  <div data-mq="catalogo-lista" class="mq-lista-h"></div>',
            '  <div data-mq="catalogo-vazio" class="mq-vazio" hidden>',
            "    <h3>Nenhum mundo encontrado</h3>",
            "    <p>Tente outro termo de busca ou limpe o filtro selecionado.</p>",
            '    <button type="button" data-mq="btn-limpar-busca" class="mq-px-btn">Limpar busca</button>',
            "  </div>",
            "</section>"
          ].join("\n")
        : ""
    ].join("\n");

    host.innerHTML = "";
    host.appendChild(root);

    var $content = root.querySelector('[data-mq="content"]');
    var $quickBtns = root.querySelector('[data-mq="quick-btns"]');
    var $hudIcon = root.querySelector('[data-mq="hud-star-icon"]');
    var $hudText = root.querySelector('[data-mq="hud-star-text"]');
    var $admCtrl = root.querySelector('[data-mq="adm-ctrl"]');
    var $btnModoAbertos = root.querySelector('[data-mq="modo-abertos"]');
    var $btnModoCadeados = root.querySelector('[data-mq="modo-cadeados"]');
    var $btnZerar = root.querySelector('[data-mq="btn-zerar"]');

    function atualizarHudEstrelas() {
      var total = estrelasTotais();
      $hudIcon.innerHTML = pixelStarSVG(total > 0, 26);
      $hudText.textContent = total + " / " + maxEstrelasTotal;
    }

    function sincronizarBotoesModo() {
      $btnModoAbertos.classList.toggle("ativo", ui.modo === "abertos");
      $btnModoCadeados.classList.toggle("ativo", ui.modo === "cadeados");
    }

    function sincronizarPermissoesAdm() {
      var adm = ehModoAdm();
      if ($admCtrl) $admCtrl.hidden = !adm;
      if (!adm && ui.modo !== "cadeados") {
        ui.modo = "cadeados";
      }
      sincronizarBotoesModo();
      var $starCtrl = modalBackdrop.querySelector(".mq-star-preview-ctrl");
      if ($starCtrl) $starCtrl.hidden = !adm;
    }

    function renderAtalhosRapidos() {
      $quickBtns.innerHTML = mundos.map(function (m, idx) {
        var corM = corAtivaMundo(m);
        return (
          '<button type="button" class="mq-jump-btn ' + (idx === ui.focoMundo ? "ativo" : "") + '" data-mq-jump="' + idx + '" style="--m-cor:' + escaparHTML(corM) + '">' +
            escaparHTML(m.atalho) +
          "</button>"
        );
      }).join("");

      $quickBtns.querySelectorAll("[data-mq-jump]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = Number(btn.dataset.mqJump);
          if (ui.mundoAtivo === null) {
            moverFocoMundo(idx, true);
          } else if (mundoDesbloqueado(idx)) {
            abrirMundo(idx, true);
          } else {
            mostrarToast(mensagemBloqueioMundo(idx));
          }
        });
      });
    }

    function renderOverworld() {
      if (resizeObserverSub) { resizeObserverSub.disconnect(); resizeObserverSub = null; }
      var elKickerOW = root.querySelector('[data-mq="topbar-kicker"]');
      if (elKickerOW) elKickerOW.textContent = kickerTopo;
      atualizarHudEstrelas();
      renderAtalhosRapidos();

      var ilhasHTML = mundos.map(function (m, idx) {
        var desb = mundoDesbloqueado(idx);
        var est = estrelasMundo(idx);
        var maxM = maxEstrelasMundo(idx);
        var completo = est === maxM && maxM > 0;
        var simFeito = simulacaoMundoConcluida(m);
        var temJogo = mundoTemJogoAtivo(m);
        var estrelasCheias = Math.min(3, Math.floor((est / Math.max(1, maxM)) * 3));
        var stars = [0, 1, 2].map(function (i) { return pixelStarSVG(i < estrelasCheias, 28); }).join("");
        var waveY = idx % 2 === 0 ? "12px" : "-14px";
        var delay = (-idx * 0.6) + "s";
        var cta = !desb
          ? pixelCadeadoSVG(16) + " BLOQUEADO"
          : (m.ehBossFinal
              ? (completo ? "🔥 BOSS RUSH 28 →" : "⚡ ENFRENTAR BOSS →")
              : (completo ? "COMPLETO · ENTRAR →" : (temJogo ? "ENTRAR →" : "SIMULADOR →")));

        var corM = corAtivaMundo(m);
        var rgbM = hexParaRgb(corM);
        var metaTxt = m.ehBossFinal
          ? (completo ? "✓ CATÁSTROFE SUPERADA" : "28 PADRÕES · RELÍQUIA")
          : (est + " / " + maxM + " ★");
        return (
          '<button type="button" ' +
            'class="mq-island ' + (m.ehBossFinal ? "mq-island--boss " : "") + (desb ? "" : "bloqueado") + " " + (completo ? "completo" : "") + " " + (idx === ui.focoMundo ? "selecionado" : "") + '" ' +
            'data-mq-midx="' + idx + '" ' +
            'style="--mundo-cor:' + escaparHTML(corM) + ";--mundo-rgb:" + rgbM + ";--wave-y:" + waveY + ";--float-delay:" + delay + '" ' +
            'aria-label="' + escaparHTML(m.rotulo + ": " + m.titulo) + " (" + est + " de " + maxM + ' estrelas)">' +
            '<span class="mq-island__body">' +
              '<span class="mq-island__plate">' + escaparHTML(m.curto) + "</span>" +
              '<span class="mq-diorama">' + dioramaSVG(m.id, corM) + "</span>" +
              '<span class="mq-island__titulo">' + escaparHTML(m.titulo) + "</span>" +
              '<span class="mq-stars-group">' + stars + "</span>" +
              '<span class="mq-island__meta">' + metaTxt + "</span>" +
              (simFeito ? '<span class="mq-sim-pill">✓ Simulador (+3 ★)</span>' : "") +
              '<span class="mq-island__cta">' + cta + "</span>" +
            "</span>" +
          "</button>"
        );
      }).join("");

      var minTrackWidth = Math.max(920, mundos.length * 230);
      $content.innerHTML = [
        '<div class="mq-pan-wrap">',
        '  <button type="button" data-mq="scroll-left" class="mq-nav-arrow mq-nav-arrow--left" aria-label="Mover para a esquerda">‹</button>',
        '  <div class="mq-scroller">',
        '    <div data-mq="track-canvas" class="mq-track-canvas" style="min-width:' + minTrackWidth + 'px">',
        '      <svg data-mq="path-svg" class="mq-path-svg" viewBox="0 0 1440 368" preserveAspectRatio="none" aria-hidden="true"></svg>',
        '      <div data-mq="prof-foton" class="mq-prof-foton" aria-hidden="true">',
        '        <div class="mq-prof-foton__inner">' + profFotonSVG("empolgado") + "</div>",
        "      </div>",
        '      <div class="mq-row" style="grid-template-columns:repeat(' + mundos.length + ', minmax(216px, 1fr))">' + ilhasHTML + "</div>",
        "    </div>",
        "  </div>",
        '  <button type="button" data-mq="scroll-right" class="mq-nav-arrow mq-nav-arrow--right" aria-label="Mover para a direita">›</button>',
        "</div>"
      ].join("");

      $content.querySelector('[data-mq="scroll-left"]').addEventListener("click", function () {
        moverFocoMundo(Math.max(0, ui.focoMundo - 1), true);
      });
      $content.querySelector('[data-mq="scroll-right"]').addEventListener("click", function () {
        moverFocoMundo(Math.min(mundos.length - 1, ui.focoMundo + 1), true);
      });

      $content.querySelectorAll(".mq-island").forEach(function (card) {
        var idx = Number(card.dataset.mqMidx);
        card.addEventListener("mouseenter", function () { moverFocoMundo(idx, false); });
        card.addEventListener("focus", function () { moverFocoMundo(idx, true); });
        card.addEventListener("click", function () {
          if (!mundoDesbloqueado(idx)) {
            card.classList.remove("shake");
            void card.offsetWidth;
            card.classList.add("shake");
            mostrarToast(mensagemBloqueioMundo(idx));
            return;
          }
          abrirMundo(idx, true);
        });
      });

      var canvas = $content.querySelector('[data-mq="track-canvas"]');
      if (resizeObserverOW) resizeObserverOW.disconnect();
      if (typeof ResizeObserver !== "undefined" && canvas) {
        resizeObserverOW = new ResizeObserver(function () {
          desenharTrilhaOW();
          posicionarFotonOW(ui.focoMundo);
        });
        resizeObserverOW.observe(canvas);
      }

      requestAnimationFrame(function () {
        desenharTrilhaOW();
        posicionarFotonOW(ui.focoMundo);
      });
    }

    function moverFocoMundo(novoIdx, rolar) {
      ui.focoMundo = novoIdx;
      $content.querySelectorAll(".mq-island").forEach(function (c) {
        c.classList.toggle("selecionado", Number(c.dataset.mqMidx) === novoIdx);
      });
      renderAtalhosRapidos();
      posicionarFotonOW(novoIdx);
      if (rolar) {
        var card = $content.querySelector('.mq-island[data-mq-midx="' + novoIdx + '"]');
        if (card) card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    }

    function desenharTrilhaOW() {
      var canvas = $content.querySelector('[data-mq="track-canvas"]');
      var svg = $content.querySelector('[data-mq="path-svg"]');
      if (!canvas || !svg) return;
      var cr = canvas.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + Math.max(1, cr.width) + " " + Math.max(1, cr.height));
      var pts = mundos.map(function (_, i) {
        var el = canvas.querySelector('.mq-island[data-mq-midx="' + i + '"]');
        if (!el) return null;
        var r = el.getBoundingClientRect();
        return { x: r.left - cr.left + r.width / 2, y: r.top - cr.top + r.height / 2 };
      }).filter(Boolean);
      if (pts.length < 2) return;
      var path = "";
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i];
        var b = pts[i + 1];
        var cx = (a.x + b.x) / 2;
        var aberto = mundoDesbloqueado(i + 1);
        var cor = aberto ? corAtivaMundo(mundos[i + 1]) : "var(--mq-path-idle)";
        path += '<path class="mq-trail-flow" d="M ' + a.x.toFixed(1) + " " + a.y.toFixed(1) + " C " + cx.toFixed(1) + " " + a.y.toFixed(1) + ", " + cx.toFixed(1) + " " + b.y.toFixed(1) + ", " + b.x.toFixed(1) + " " + b.y.toFixed(1) + '" fill="none" stroke="' + cor + '" stroke-width="' + (aberto ? 8 : 6) + '" stroke-dasharray="12 10" stroke-linecap="square" opacity="' + (aberto ? 0.85 : 0.45) + '"/>';
      }
      svg.innerHTML = path;
    }

    function posicionarFotonOW(mIdx) {
      var canvas = $content.querySelector('[data-mq="track-canvas"]');
      var foton = $content.querySelector('[data-mq="prof-foton"]');
      var card = canvas && canvas.querySelector('.mq-island[data-mq-midx="' + mIdx + '"]');
      if (!canvas || !foton || !card) return;
      var cr = canvas.getBoundingClientRect();
      var r = card.getBoundingClientRect();
      foton.style.left = (r.left - cr.left + r.width / 2).toFixed(1) + "px";
      foton.style.top = (r.top - cr.top - 4).toFixed(1) + "px";
    }

    function abrirMundo(mIdx, atualizarHash) {
      if (mIdx < 0 || mIdx >= mundos.length) return;
      var mundoAlvo = mundos[mIdx];
      if (mundoAlvo && mundoAlvo.ehBossFinal && mundoAlvo.bossUrl) {
        global.location.href = mundoAlvo.bossUrl;
        return;
      }
      if (resizeObserverOW) { resizeObserverOW.disconnect(); resizeObserverOW = null; }
      ui.mundoAtivo = mIdx;
      ui.focoMundo = mIdx;
      ui.focoFase = 0;
      if (atualizarHash !== false && opt.usarHash) {
        atualizarHashURL("mundo-" + (mIdx + 1));
      }
      renderSubMapa(mIdx);
      root.scrollIntoView({ behavior: "smooth", block: "start" });
      if (typeof opt.aoAbrirMundo === "function") {
        try { opt.aoAbrirMundo(mIdx, mundos[mIdx]); } catch (err) { console.error(err); }
      }
    }

    function voltarOverworld(atualizarHash) {
      ui.mundoAtivo = null;
      if (atualizarHash !== false && opt.usarHash) {
        atualizarHashURL("");
      }
      renderOverworld();
    }

    function renderSubMapa(mIdx) {
      var m = mundos[mIdx];
      var corM = corAtivaMundo(m);
      var rgbM = hexParaRgb(corM);
      var estMundo = estrelasMundo(mIdx);
      var maxM = maxEstrelasMundo(mIdx);
      var simOk = simulacaoMundoConcluida(m);
      var rodadaPrefix = m.rodada ? "RODADA " + m.rodada + " · " : "";
      var elKickerSub = root.querySelector('[data-mq="topbar-kicker"]');
      if (elKickerSub) elKickerSub.textContent = "🧭 " + rodadaPrefix + m.rotulo + " · " + m.titulo;
      atualizarHudEstrelas();
      renderAtalhosRapidos();

      var tagsHTML = m.tags.map(function (t) { return "<span>#" + escaparHTML(t) + "</span>"; }).join("");
      var acoesBannerHTML = "";
      if (m.simuladorUrl || m.experimentoUrl || simOk) {
        acoesBannerHTML =
          '<div class="mq-submapa__acoes">' +
          (m.simuladorUrl ? '<a class="mq-px-btn mq-px-btn--ouro" href="' + encodeURI(m.simuladorUrl) + '">🔬 Abrir Simulador</a>' : "") +
          (m.experimentoUrl ? '<a class="mq-px-btn" href="' + encodeURI(m.experimentoUrl) + '">📖 Roteiro e Teoria</a>' : "") +
          (simOk ? '<span class="mq-sim-pill">✓ Simulador concluído (+3 ★)</span>' : "") +
          "</div>";
      }

      var fasesHTML = m.fases.map(function (f, fIdx) {
        var est = estrelasFase(mIdx, fIdx);
        var stars = [0, 1, 2].map(function (i) { return pixelStarSVG(i < est, 34); }).join("");
        var temJogo = !!f.jogoUrl;
        var desbFase = faseDesbloqueada(mIdx, fIdx);
        var concFase = temJogo && faseConcluida(mIdx, fIdx);
        var statusCls = !desbFase ? "lock" : (temJogo ? "ok" : "");
        var statusTxt = !desbFase
          ? "Bloqueada"
          : (concFase ? "✓ Concluída" : (temJogo ? "Disponível" : "Em preparação"));
        var btnTxt = !desbFase
          ? pixelCadeadoSVG(15) + " Conclua a fase " + m.fases[fIdx - 1].codigo
          : (temJogo ? (concFase ? "↻ Rejogar fase →" : "▶ Jogar agora →") : "Ver detalhes →");
        return (
          '<article class="mq-fase-card ' + (concFase ? "completa " : "") + (!desbFase ? "bloqueado " : "") + (fIdx === ui.focoFase ? "foco-fase" : "") + '" data-mq-fidx="' + fIdx + '" style="--mundo-cor:' + escaparHTML(corM) + ";--mundo-rgb:" + rgbM + '">' +
            '<span class="mq-fase-card__badge">FASE ' + escaparHTML(f.codigo) + "</span>" +
            '<div class="mq-fase-card__emblema">' + (desbFase ? emblemaFaseSVG(f.emblema, corM) : pixelCadeadoSVG(34)) + "</div>" +
            '<div class="mq-fase-card__stars">' + stars + "</div>" +
            '<h3 class="mq-fase-card__titulo">' + escaparHTML(f.titulo) + "</h3>" +
            '<p class="mq-fase-card__desc">' + escaparHTML(f.desc) + "</p>" +
            '<span class="mq-fase-card__status ' + statusCls + '">' + escaparHTML(statusTxt) + "</span>" +
            '<button type="button" class="mq-px-btn ' + (desbFase && (temJogo || est === 3) ? "mq-px-btn--ouro" : "") + '" data-mq-open-fase="' + fIdx + '"' + (!desbFase ? " disabled" : "") + ">" + btnTxt + "</button>" +
          "</article>"
        );
      }).join("");

      var prevDisabled = mIdx === 0 || !mundoDesbloqueado(mIdx - 1);
      var nextDisabled = mIdx === mundos.length - 1 || !mundoDesbloqueado(mIdx + 1);
      var totalLabel = String(mundos.length).padStart(2, "0");

      $content.innerHTML = [
        '<div class="mq-submapa" style="--mundo-cor:' + escaparHTML(corM) + ";--mundo-rgb:" + rgbM + '">',
        '  <div class="mq-submapa__nav">',
        '    <button type="button" data-mq="btn-voltar-ow" class="mq-px-btn">← Voltar ao Mapa</button>',
        '    <span class="mq-submapa__crumb">' + escaparHTML(rodadaPrefix + m.rotulo + " / " + totalLabel + " · " + m.categoria) + "</span>",
        '    <div class="mq-submapa__nav-dir">',
        '      <button type="button" data-mq="btn-mundo-prev" class="mq-px-btn"' + (prevDisabled ? " disabled" : "") + ">← Mundo anterior</button>",
        '      <button type="button" data-mq="btn-mundo-next" class="mq-px-btn"' + (nextDisabled ? " disabled" : "") + ">Próximo mundo →</button>",
        "    </div>",
        "  </div>",
        '  <div class="mq-submapa__banner">',
        '    <div class="mq-submapa__diorama">' + dioramaSVG(m.id, corM) + "</div>",
        "    <div>",
        '      <span class="mq-submapa__eyebrow" style="color:' + escaparHTML(corM) + '">' + escaparHTML(rodadaPrefix + m.rotulo + " · " + m.categoria) + "</span>",
        '      <h2 class="mq-submapa__titulo">' + escaparHTML(m.titulo) + "</h2>",
        '      <p class="mq-submapa__desc">' + escaparHTML(m.descricao) + "</p>",
        '      <div class="mq-submapa__tags">' + tagsHTML + "</div>",
        "      " + acoesBannerHTML,
        "    </div>",
        '    <div class="mq-submapa__score" title="Inclui 9 estrelas do jogo e 3 estrelas do simulador">',
        "      " + pixelStarSVG(estMundo > 0, 40),
        "      <strong>" + estMundo + " / " + maxM + "</strong>",
        "      <span>JOGO + SIM.</span>",
        "    </div>",
        "  </div>",
        '  <div data-mq="sub-foton-card" class="mq-submapa__foton-card"></div>',
        '  <div class="mq-submapa-track-box">',
        '    <div data-mq="sub-track-inner" class="mq-submapa-track-inner" style="grid-template-columns:repeat(' + m.fases.length + ', minmax(0, 1fr))">',
        '      <svg data-mq="sub-track-svg" class="mq-submapa-track-svg" aria-hidden="true"></svg>',
        '      <div data-mq="sub-foton" class="mq-submapa-foton" aria-hidden="true">',
        '        <div class="mq-prof-foton__inner">' + profFotonSVG("empolgado") + "</div>",
        "      </div>",
        "      " + fasesHTML,
        "    </div>",
        "  </div>",
        "</div>"
      ].join("");

      var $subFotonCard = $content.querySelector('[data-mq="sub-foton-card"]');
      if ($subFotonCard && global.ProfFoton && typeof global.ProfFoton.montarCard === "function") {
        global.ProfFoton.montarCard($subFotonCard, {
          expressao: mundoTemJogoAtivo(m) ? "empolgado" : "pensativo",
          titulo: "Prof. Fóton · " + (m.rodada ? "Rodada " + m.rodada + " · " : "") + m.titulo,
          fala: m.falaFoton || m.descricao
        });
      }

      $content.querySelector('[data-mq="btn-voltar-ow"]').addEventListener("click", function () { voltarOverworld(true); });
      if (!prevDisabled) {
        $content.querySelector('[data-mq="btn-mundo-prev"]').addEventListener("click", function () { abrirMundo(mIdx - 1, true); });
      }
      if (!nextDisabled) {
        $content.querySelector('[data-mq="btn-mundo-next"]').addEventListener("click", function () { abrirMundo(mIdx + 1, true); });
      }

      $content.querySelectorAll(".mq-fase-card").forEach(function (card) {
        var fIdx = Number(card.dataset.mqFidx);
        card.addEventListener("mouseenter", function () { moverFocoFase(fIdx); });
      });
      $content.querySelectorAll("[data-mq-open-fase]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var fIdx = Number(btn.dataset.mqOpenFase);
          if (!faseDesbloqueada(mIdx, fIdx)) {
            var antCod = m.fases[fIdx - 1] ? m.fases[fIdx - 1].codigo : "anterior";
            mostrarToast("Conclua a fase " + antCod + " para desbloquear esta fase.");
            return;
          }
          var fase = m.fases[fIdx];
          if (fase && fase.jogoUrl && typeof opt.aoAbrirFase !== "function") {
            window.location.href = encodeURI(fase.jogoUrl);
            return;
          }
          abrirModalFase(mIdx, fIdx);
        });
      });

      var inner = $content.querySelector('[data-mq="sub-track-inner"]');
      if (resizeObserverSub) resizeObserverSub.disconnect();
      if (typeof ResizeObserver !== "undefined" && inner) {
        resizeObserverSub = new ResizeObserver(function () {
          desenharTrilhaSubMapa(corAtivaMundo(m));
          posicionarFotonFase(ui.focoFase);
        });
        resizeObserverSub.observe(inner);
      }

      requestAnimationFrame(function () {
        desenharTrilhaSubMapa(corAtivaMundo(m));
        posicionarFotonFase(ui.focoFase);
      });
    }

    function moverFocoFase(fIdx) {
      ui.focoFase = fIdx;
      var inner = $content.querySelector('[data-mq="sub-track-inner"]');
      if (!inner) return;
      inner.querySelectorAll(".mq-fase-card").forEach(function (c) {
        c.classList.toggle("foco-fase", Number(c.dataset.mqFidx) === fIdx);
      });
      posicionarFotonFase(fIdx);
    }

    function desenharTrilhaSubMapa(cor) {
      var inner = $content.querySelector('[data-mq="sub-track-inner"]');
      var svg = $content.querySelector('[data-mq="sub-track-svg"]');
      if (!inner || !svg) return;
      var ir = inner.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + Math.max(1, ir.width) + " " + Math.max(1, ir.height));
      var cards = Array.prototype.slice.call(inner.querySelectorAll(".mq-fase-card"));
      if (cards.length < 2) return;
      var path = "";
      for (var i = 0; i < cards.length - 1; i++) {
        var a = cards[i].getBoundingClientRect();
        var b = cards[i + 1].getBoundingClientRect();
        var x1 = a.left - ir.left + a.width / 2;
        var y1 = a.top - ir.top + a.height / 2;
        var x2 = b.left - ir.left + b.width / 2;
        var y2 = b.top - ir.top + b.height / 2;
        path += '<line class="mq-trail-flow-sub" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + cor + '" stroke-width="8" stroke-dasharray="10 8" stroke-linecap="square" opacity="0.82"/>';
      }
      svg.innerHTML = path;
    }

    function posicionarFotonFase(fIdx) {
      var inner = $content.querySelector('[data-mq="sub-track-inner"]');
      var foton = $content.querySelector('[data-mq="sub-foton"]');
      var card = inner && inner.querySelector('.mq-fase-card[data-mq-fidx="' + fIdx + '"]');
      if (!inner || !foton || !card) return;
      var ir = inner.getBoundingClientRect();
      var r = card.getBoundingClientRect();
      foton.style.left = (r.left - ir.left + r.width / 2).toFixed(1) + "px";
      foton.style.top = (r.top - ir.top - 4).toFixed(1) + "px";
    }

    function renderCatalogo() {
      if (!opt.mostrarCatalogo) return;
      var $filtros = root.querySelector('[data-mq="catalogo-filtros"]');
      var $lista = root.querySelector('[data-mq="catalogo-lista"]');
      var $cont = root.querySelector('[data-mq="catalogo-contador"]');
      var $vazio = root.querySelector('[data-mq="catalogo-vazio"]');
      if (!$filtros || !$lista) return;

      var catsMap = new Map();
      mundos.forEach(function (m) {
        if (!catsMap.has(m.categoria)) {
          catsMap.set(m.categoria, { nome: m.categoria, cor: corAtivaMundo(m) });
        }
      });
      var cats = [{ nome: "Todos", cor: "" }].concat(Array.from(catsMap.values()));

      $filtros.innerHTML = cats.map(function (c) {
        var label = c.nome === "Todos"
          ? "Todos"
          : c.nome.charAt(0).toUpperCase() + c.nome.slice(1).toLowerCase();
        return (
          '<button type="button" class="mq-chip ' + (ui.filtroCat === c.nome ? "ativo" : "") + '" data-mq-cat="' + escaparHTML(c.nome) + '">' +
            (c.cor ? '<span class="mq-chip__dot" style="background:' + escaparHTML(c.cor) + '"></span>' : "") +
            escaparHTML(label) +
          "</button>"
        );
      }).join("");

      $filtros.querySelectorAll("[data-mq-cat]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          ui.filtroCat = btn.dataset.mqCat;
          renderCatalogo();
        });
      });

      var termo = ui.busca.trim().toLowerCase();
      var filtrados = mundos.filter(function (m) {
        if (ui.filtroCat !== "Todos" && m.categoria !== ui.filtroCat) return false;
        if (!termo) return true;
        var alvoBusca = [m.rotulo, m.titulo, m.descricao, m.categoria].concat(m.tags).join(" ").toLowerCase();
        return alvoBusca.indexOf(termo) !== -1;
      });

      var somaFasesFiltradas = filtrados.reduce(function (acc, m) { return acc + m.fases.length; }, 0);
      $cont.textContent = filtrados.length + " " + (filtrados.length === 1 ? "mundo" : "mundos") + " · " + somaFasesFiltradas + " fases";
      $vazio.hidden = filtrados.length !== 0;

      $lista.innerHTML = filtrados.map(function (m) {
        var mIdx = mundos.indexOf(m);
        var desb = mundoDesbloqueado(mIdx);
        var est = estrelasMundo(mIdx);
        var maxM = maxEstrelasMundo(mIdx);
        var simOk = simulacaoMundoConcluida(m);
        var estrelasCheias = Math.min(3, Math.floor((est / Math.max(1, maxM)) * 3));
        var starsHTML = [0, 1, 2].map(function (i) { return pixelStarSVG(i < estrelasCheias, 30); }).join("");
        var corM = corAtivaMundo(m);
        var badgeTxt = (m.rodada ? "R" + m.rodada + " · " : "") + m.rotulo;
        var labelBtn = desb ? "Entrar no mundo →" : (ehModoAdm() ? "Abrir (ADM) →" : "🔒 Bloqueado");
        return (
          '<article class="mq-mundo-hcard" style="--cor:' + escaparHTML(corM) + ";--mundo-rgb:" + hexParaRgb(corM) + '">' +
            '<div class="mq-mundo-hcard__left">' +
              '<span class="mq-mundo-hcard__badge">' + escaparHTML(badgeTxt) + "</span>" +
              '<div class="mq-mundo-hcard__diorama">' + dioramaSVG(m.id, corM) + "</div>" +
            "</div>" +
            '<div class="mq-mundo-hcard__center">' +
              '<span class="mq-mundo-hcard__cat"><span class="mq-mundo-hcard__dot"></span>' + escaparHTML(m.categoria) + (simOk ? ' <span class="mq-sim-pill">✓ Simulador (+3 ★)</span>' : "") + "</span>" +
              '<h3 class="mq-mundo-hcard__titulo">' + escaparHTML(m.titulo) + "</h3>" +
              '<p class="mq-mundo-hcard__desc">' + escaparHTML(m.descricao) + "</p>" +
              '<div class="mq-mundo-hcard__tags">' +
                m.tags.map(function (t) { return '<span class="mq-tag">#' + escaparHTML(t) + "</span>"; }).join("") +
              "</div>" +
            "</div>" +
            '<div class="mq-mundo-hcard__right">' +
              '<div class="mq-mundo-hcard__stars">' + starsHTML + "</div>" +
              '<span class="mq-mundo-hcard__score">' + est + " / " + maxM + " ★</span>" +
              '<div class="mq-catalogo__acoes">' +
                '<button type="button" class="mq-px-btn ' + (est === maxM && maxM > 0 ? "mq-px-btn--ouro" : "") + '" data-mq-cat-midx="' + mIdx + '">' +
                  labelBtn +
                "</button>" +
                (m.simuladorUrl ? '<a class="mq-px-btn" href="' + encodeURI(m.simuladorUrl) + '">🔬 Simulador</a>' : "") +
              "</div>" +
            "</div>" +
          "</article>"
        );
      }).join("");

      $lista.querySelectorAll("[data-mq-cat-midx]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = Number(btn.dataset.mqCatMidx);
          if (!mundoDesbloqueado(idx)) {
            if (ehModoAdm()) {
              ui.modo = "abertos";
              sincronizarBotoesModo();
            } else {
              mostrarToast(mensagemBloqueioMundo(idx));
              return;
            }
          }
          abrirMundo(idx, true);
        });
      });
    }

    var $fmBox = modalBackdrop.querySelector("#mq-fm-box");
    var $fmTag = modalBackdrop.querySelector("#mq-fm-tag");
    var $fmTitulo = modalBackdrop.querySelector("#mq-fm-titulo");
    var $fmStars = modalBackdrop.querySelector("#mq-fm-stars");
    var $fmMeta = modalBackdrop.querySelector("#mq-fm-meta");
    var $fmPrev = modalBackdrop.querySelector("#mq-fm-prev");
    var $fmNext = modalBackdrop.querySelector("#mq-fm-next");
    var $slotJogo = modalBackdrop.querySelector("#slot-jogo");
    var $slotJogoBody = modalBackdrop.querySelector("#mq-slot-jogo-body");

    function atualizarModalFase() {
      if (!ui.modal) return;
      var m = mundos[ui.modal.mIdx];
      var f = m.fases[ui.modal.fIdx];
      var est = estrelasFase(ui.modal.mIdx, ui.modal.fIdx);
      var corM = corAtivaMundo(m);
      var adm = ehModoAdm();

      $fmBox.style.setProperty("--mundo-cor", corM);
      $fmBox.style.setProperty("--mundo-rgb", hexParaRgb(corM));
      $fmTag.textContent = (m.rodada ? "RODADA " + m.rodada + " · " : "") + m.rotulo + " · FASE " + f.codigo;
      $fmTitulo.textContent = f.titulo;
      $fmStars.innerHTML = [0, 1, 2].map(function (i) { return pixelStarSVG(i < est, 40); }).join("");

      var $starCtrl = modalBackdrop.querySelector(".mq-star-preview-ctrl");
      if ($starCtrl) $starCtrl.hidden = !adm;

      if ($slotJogoBody) {
        if (!f.jogoUrl) {
          $slotJogoBody.innerHTML =
            '<p class="mq-slot-jogo__titulo">Jogo em preparação</p>' +
            '<p class="mq-slot-jogo__desc">O minigame desta fase ainda está sendo construído, mas você já pode explorar a bancada virtual e o roteiro teórico deste experimento para avançar na disciplina.</p>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:12px;">' +
              (m.simuladorUrl ? '<a class="mq-px-btn mq-px-btn--ouro" href="' + encodeURI(m.simuladorUrl) + '">🔬 Abrir Simulador deste mundo</a>' : "") +
              (m.experimentoUrl ? '<a class="mq-px-btn" href="' + encodeURI(m.experimentoUrl) + '">📖 Roteiro e Teoria</a>' : "") +
            "</div>";
        } else {
          $slotJogoBody.innerHTML =
            '<p class="mq-slot-jogo__titulo">' + escaparHTML(f.titulo) + "</p>" +
            '<p class="mq-slot-jogo__desc">' + escaparHTML(f.desc || "") + "</p>" +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:12px;">' +
              '<a class="mq-px-btn mq-px-btn--ouro" href="' + encodeURI(f.jogoUrl) + '">▶ Abrir Jogo</a>' +
              (m.simuladorUrl ? '<a class="mq-px-btn" href="' + encodeURI(m.simuladorUrl) + '">🔬 Simulador</a>' : "") +
            "</div>";
        }
      }

      if ($fmMeta) {
        if (adm) {
          $fmMeta.hidden = false;
          $fmMeta.textContent = 'id: "' + f.id + '" · mundoId: "' + m.id + '" · fase: "' + f.codigo + '" · jogoUrl: ' + (f.jogoUrl ? '"' + f.jogoUrl + '"' : "null");
        } else {
          $fmMeta.hidden = true;
        }
      }

      modalBackdrop.querySelectorAll("[data-mq-star]").forEach(function (btn) {
        btn.classList.toggle("ativo", Number(btn.dataset.mqStar) === est);
      });
      $fmPrev.disabled = ui.modal.fIdx === 0;
      $fmNext.disabled = ui.modal.fIdx >= m.fases.length - 1;
    }

    function abrirModalFase(mIdx, fIdx) {
      if (!mundos[mIdx] || !mundos[mIdx].fases[fIdx]) return;
      ui.modal = { mIdx: mIdx, fIdx: fIdx };
      atualizarModalFase();
      modalBackdrop.hidden = false;
      requestAnimationFrame(function () { modalBackdrop.classList.add("aberto"); });
      document.body.style.overflow = "hidden";

      if (typeof opt.aoAbrirFase === "function") {
        try {
          opt.aoAbrirFase({
            mundoIdx: mIdx,
            faseIdx: fIdx,
            mundo: mundos[mIdx],
            fase: mundos[mIdx].fases[fIdx],
            slotEl: $slotJogo,
            estrelas: estrelasFase(mIdx, fIdx)
          });
        } catch (err) { console.error(err); }
      }
    }

    function fecharModalFase() {
      modalBackdrop.classList.remove("aberto");
      document.body.style.overflow = "";
      setTimeout(function () { modalBackdrop.hidden = true; }, 200);
      ui.modal = null;
    }

    function limparEstrelasReaisAdm(minigameId, faseIdx) {
      if (!ehModoAdm()) return;
      try {
        var raw = localStorage.getItem(MINIGAME_STORAGE_KEY);
        if (!raw) return;
        var parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return;
        if (minigameId && parsed.experimentos) {
          var expObj = parsed.experimentos[minigameId];
          if (expObj && expObj.estrelasPorMundo) {
            if (typeof faseIdx === "number") {
              delete expObj.estrelasPorMundo[faseIdx];
              delete expObj.estrelasPorMundo[String(faseIdx)];
              delete expObj.estrelasPorMundo["mundo-" + (faseIdx + 1)];
              expObj.concluido = false;
            } else {
              expObj.estrelasPorMundo = {};
              expObj.concluido = false;
            }
          }
        } else {
          if (parsed.experimentos) {
            Object.keys(parsed.experimentos).forEach(function (k) {
              if (parsed.experimentos[k]) {
                parsed.experimentos[k].estrelasPorMundo = {};
                parsed.experimentos[k].concluido = false;
              }
            });
          }
          parsed.simulacoesConcluidas = {};
        }
        localStorage.setItem(MINIGAME_STORAGE_KEY, JSON.stringify(parsed));
      } catch (_) {}
    }

    function definirEstrelas(mIdx, fIdx, valor) {
      if (!ehModoAdm()) return;
      var m = mundos[mIdx];
      var f = m && m.fases[fIdx];
      if (!f) return;
      var v = Math.max(0, Math.min(3, Math.round(Number(valor) || 0)));
      if (v === 0) {
        delete ui.estrelas[f.id];
        if (m.minigameId) limparEstrelasReaisAdm(m.minigameId, fIdx);
      } else {
        ui.estrelas[f.id] = v;
      }
      salvarEstrelas(opt.storageKey, ui.estrelas);

      if (ui.modal) atualizarModalFase();
      if (ui.mundoAtivo !== null) renderSubMapa(ui.mundoAtivo);
      else renderOverworld();
      renderCatalogo();

      if (typeof opt.aoMudarEstrelas === "function") {
        try {
          opt.aoMudarEstrelas({
            mundoIdx: mIdx,
            faseIdx: fIdx,
            valor: v,
            total: estrelasTotais(),
            maxTotal: maxEstrelasTotal
          });
        } catch (err) { console.error(err); }
      }
    }

    function zerarTudo() {
      if (!ehModoAdm()) return;
      ui.estrelas = {};
      try { localStorage.removeItem(opt.storageKey); } catch (_) {}
      limparEstrelasReaisAdm(null, null);
      if (ui.modal) atualizarModalFase();
      if (ui.mundoAtivo !== null) {
        if (ui.modo === "cadeados" && !mundoDesbloqueado(ui.mundoAtivo)) voltarOverworld(true);
        else renderSubMapa(ui.mundoAtivo);
      } else {
        renderOverworld();
      }
      renderCatalogo();
      mostrarToast("Estrelas do mapa e do perfil ADM zeradas (0 / " + maxEstrelasTotal + ")");
      if (typeof opt.aoZerar === "function") {
        try { opt.aoZerar(); } catch (err) { console.error(err); }
      }
    }

    $btnModoAbertos.addEventListener("click", function () {
      ui.modo = "abertos";
      sincronizarBotoesModo();
      if (ui.mundoAtivo === null) renderOverworld(); else renderSubMapa(ui.mundoAtivo);
      renderCatalogo();
    });
    $btnModoCadeados.addEventListener("click", function () {
      ui.modo = "cadeados";
      sincronizarBotoesModo();
      if (ui.mundoAtivo !== null && !mundoDesbloqueado(ui.mundoAtivo)) voltarOverworld(true);
      else if (ui.mundoAtivo === null) renderOverworld();
      else renderSubMapa(ui.mundoAtivo);
      renderCatalogo();
    });
    $btnZerar.addEventListener("click", zerarTudo);

    var $buscaInput = root.querySelector('[data-mq="busca"]');
    if ($buscaInput) {
      $buscaInput.addEventListener("input", function (ev) {
        ui.busca = ev.target.value;
        renderCatalogo();
      });
    }
    var $btnLimparBusca = root.querySelector('[data-mq="btn-limpar-busca"]');
    if ($btnLimparBusca) {
      $btnLimparBusca.addEventListener("click", function () {
        ui.busca = "";
        ui.filtroCat = "Todos";
        if ($buscaInput) $buscaInput.value = "";
        renderCatalogo();
      });
    }

    modalBackdrop.querySelector("#mq-fm-fechar").onclick = fecharModalFase;
    modalBackdrop.querySelector("#mq-fm-fechar-btn").onclick = fecharModalFase;
    modalBackdrop.onclick = function (ev) {
      if (ev.target === modalBackdrop) fecharModalFase();
    };
    $fmPrev.onclick = function () {
      if (ui.modal && ui.modal.fIdx > 0) { ui.modal.fIdx -= 1; atualizarModalFase(); }
    };
    $fmNext.onclick = function () {
      if (!ui.modal) return;
      var totalF = mundos[ui.modal.mIdx].fases.length;
      if (ui.modal.fIdx < totalF - 1) { ui.modal.fIdx += 1; atualizarModalFase(); }
    };
    modalBackdrop.querySelectorAll("[data-mq-star]").forEach(function (btn) {
      btn.onclick = function () {
        if (!ui.modal) return;
        definirEstrelas(ui.modal.mIdx, ui.modal.fIdx, Number(btn.dataset.mqStar));
      };
    });
    modalBackdrop.querySelector("#mq-fm-zerar-fase").onclick = function () {
      if (!ui.modal) return;
      var f = mundos[ui.modal.mIdx].fases[ui.modal.fIdx];
      definirEstrelas(ui.modal.mIdx, ui.modal.fIdx, 0);
      mostrarToast("Fase " + f.codigo + " zerada (0 / 3)");
    };

    var onKeyDown = function (ev) {
      var tag = ev.target && ev.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (ev.target && ev.target.isContentEditable)) return;
      if (ev.key === "Escape" && ui.modal) { fecharModalFase(); return; }
      if (ui.modal) return;

      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        if (ui.mundoAtivo === null) moverFocoMundo(Math.min(mundos.length - 1, ui.focoMundo + 1), true);
        else moverFocoFase(Math.min(mundos[ui.mundoAtivo].fases.length - 1, ui.focoFase + 1));
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        if (ui.mundoAtivo === null) moverFocoMundo(Math.max(0, ui.focoMundo - 1), true);
        else moverFocoFase(Math.max(0, ui.focoFase - 1));
      } else if (ev.key === "Enter") {
        if (ui.mundoAtivo === null && mundoDesbloqueado(ui.focoMundo)) {
          abrirMundo(ui.focoMundo, true);
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);

    var onHashChange = function () {
      if (!opt.usarHash) return;
      var match = window.location.hash.match(/^#mundo-(\d+)$/);
      if (match) {
        var idx = Number(match[1]) - 1;
        if (idx >= 0 && idx < mundos.length) {
          if (mundoDesbloqueado(idx)) {
            abrirMundo(idx, false);
          } else {
            if (ui.mundoAtivo !== null) voltarOverworld(false);
            else renderOverworld();
            moverFocoMundo(idx, true);
            mostrarToast("Este mundo segue a trilha progressiva. Complete o anterior ou acesse livremente pela aba Experimentos.");
          }
        }
      } else if (ui.mundoAtivo !== null) {
        voltarOverworld(false);
      }
    };
    window.addEventListener("hashchange", onHashChange);

    var onPerfilAlterado = function () {
      sincronizarPermissoesAdm();
      if (ui.mundoAtivo !== null && !mundoDesbloqueado(ui.mundoAtivo)) {
        voltarOverworld(true);
      } else if (ui.mundoAtivo === null) {
        renderOverworld();
      } else {
        renderSubMapa(ui.mundoAtivo);
      }
      renderCatalogo();
      if (ui.modal) atualizarModalFase();
    };
    window.addEventListener("lab-perfil-alterado", onPerfilAlterado);

    var onStorage = function (ev) {
      if (ev && ev.key && ev.key !== MINIGAME_STORAGE_KEY && ev.key !== opt.storageKey) return;
      if (ui.mundoAtivo === null) renderOverworld();
      else renderSubMapa(ui.mundoAtivo);
      renderCatalogo();
      if (ui.modal) atualizarModalFase();
    };
    window.addEventListener("storage", onStorage);

    var themeObserver = null;
    if (typeof MutationObserver !== "undefined") {
      themeObserver = new MutationObserver(function () {
        if (ui.mundoAtivo === null) renderOverworld(); else renderSubMapa(ui.mundoAtivo);
        renderCatalogo();
        if (ui.modal) atualizarModalFase();
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
    }

    sincronizarPermissoesAdm();
    preencherCenarioEl(root);
    renderCatalogo();
    var hashInit = opt.usarHash ? window.location.hash.match(/^#mundo-(\d+)$/) : null;
    if (hashInit) {
      var idxInit = Number(hashInit[1]) - 1;
      if (idxInit >= 0 && idxInit < mundos.length) {
        if (mundoDesbloqueado(idxInit)) {
          abrirMundo(idxInit, false);
        } else {
          renderOverworld();
          moverFocoMundo(idxInit, true);
          mostrarToast("Este mundo segue a trilha progressiva. Complete o anterior ou acesse livremente pela aba Experimentos.");
        }
      } else {
        renderOverworld();
      }
    } else {
      renderOverworld();
    }

    var controlador = {
      abrirMundo: function (idx) { abrirMundo(idx, true); },
      voltarOverworld: function () { voltarOverworld(true); },
      abrirFase: function (mIdx, fIdx) { abrirModalFase(mIdx, fIdx); },
      fecharModal: fecharModalFase,
      definirEstrelas: definirEstrelas,
      zerarTudo: zerarTudo,
      filtrarBusca: function (texto) {
        ui.busca = String(texto == null ? "" : texto);
        if ($buscaInput) $buscaInput.value = ui.busca;
        renderCatalogo();
      },
      obterEstado: function () {
        return {
          modo: ui.modo,
          mundoAtivo: ui.mundoAtivo,
          focoMundo: ui.focoMundo,
          focoFase: ui.focoFase,
          totalEstrelas: estrelasTotais(),
          maxEstrelas: maxEstrelasTotal,
          estrelasPorFase: Object.assign({}, ui.estrelas)
        };
      },
      destruir: function () {
        if (resizeObserverOW) { resizeObserverOW.disconnect(); resizeObserverOW = null; }
        if (resizeObserverSub) { resizeObserverSub.disconnect(); resizeObserverSub = null; }
        if (themeObserver) { themeObserver.disconnect(); themeObserver = null; }
        document.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("hashchange", onHashChange);
        window.removeEventListener("lab-perfil-alterado", onPerfilAlterado);
        window.removeEventListener("storage", onStorage);
        if (ui.modal) fecharModalFase();
        instanciasPorEl.delete(host);
        host.innerHTML = "";
      }
    };

    instanciasPorEl.set(host, controlador);
    return controlador;
  }

  /* ============================================================================
     7. EXPORTAÇÃO GLOBAL
     ============================================================================ */
  global.MapaQuantico = {
    renderizar: renderizar,
    MUNDOS_PADRAO: clonarMundos(MUNDOS_PADRAO),
    resolverMundoPorTema: resolverMundoPorTema,
    pixelStarSVG: pixelStarSVG,
    obterProgresso: function (storageKey) {
      return lerEstrelasSalvas(storageKey || DEFAULT_STORAGE_KEY);
    },
    salvarEstrelaFase: function (faseId, valor, storageKey) {
      var key = storageKey || DEFAULT_STORAGE_KEY;
      var atual = lerEstrelasSalvas(key);
      var v = Math.max(0, Math.min(3, Math.round(Number(valor) || 0)));
      if ((atual[faseId] || 0) < v) {
        atual[faseId] = v;
        salvarEstrelas(key, atual);
      }
      return atual;
    }
  };
})(window);
