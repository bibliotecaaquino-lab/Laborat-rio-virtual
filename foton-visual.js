/**
 * foton-visual.js
 * Catálogo oficial da Loja do Professor Fóton + motor vetorial SVG compartilhado
 * Laboratório Virtual de Estrutura da Matéria (FCT Unesp · Presidente Prudente).
 *
 * Centraliza:
 *   - Catálogos ACESSORIOS, CONJUNTOS, tabelas de preços (PRECO_AVULSO_RAR, PRECO_CONJUNTO_RAR)
 *   - Paletas de pele/cabelo e renderizador vetorial renderProfessorFoton(config, tamanho)
 *   - Leitura do visual salvo em lab_minigames_v1 (lerVisualSalvo / renderDoUsuario)
 */
(function (global) {
  'use strict';

  /* ==========================================================================
     1. UTILITÁRIOS VISUAIS (ESTRELA PIXEL OFICIAL DO banco-estrelas.js)
     ========================================================================== */
  function estrelaSVG(tam) {
    var s = tam || 16;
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
        if (ch !== '.') rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + pal[ch] + '"/>';
      }
    }
    var h = Math.round((s * 10) / 11);
    return '<svg width="' + s + '" height="' + h + '" viewBox="0 0 11 10" shape-rendering="crispEdges" aria-hidden="true">' + rects + '</svg>';
  }

  var RAR_LABEL = { comum: 'Comum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário', mistica: 'Mística' };
  var SLOT_LABEL = {
    cabelo: 'Cabelo / Peruca',
    chapeu: 'Chapéu / Coroa',
    oculos: 'Óculos',
    olhos: 'Olhar / Olhos',
    barba: 'Barba / Bigode',
    maquiagem: 'Rosto / Maquiagem',
    pescoco: 'Pescoço',
    roupa: 'Vestimenta',
    costas: 'Costas',
    efeito: 'Efeito / Cenário',
    pet: 'Companheiro',
    extra: 'Acessório Extra'
  };

  // Logo vetorial oficial da UNESP (trama geométrica 4 quadrantes: 3 barras verticais/horizontais)
  // Logo oficial da UNESP (mosaico geométrico de 12 triângulos equiláteros, largura 98 × altura 72)
  function logoUnespSVG(x, y, largura, cor) {
    var c = cor || '#0095d9';
    var esc = largura / 98;
    var u = 14, h = 24;
    function triUp(col, row) {
      var x1 = (col * u + 2.0).toFixed(1), y1 = ((row + 1) * h - 1.2).toFixed(1);
      var x2 = ((col + 2) * u - 2.0).toFixed(1), y2 = y1;
      var x3 = ((col + 1) * u).toFixed(1), y3 = (row * h + 2.2).toFixed(1);
      return '<polygon points="' + x1 + ',' + y1 + ' ' + x2 + ',' + y2 + ' ' + x3 + ',' + y3 + '"/>';
    }
    function triDn(col, row) {
      var x1 = (col * u + 2.0).toFixed(1), y1 = (row * h + 1.2).toFixed(1);
      var x2 = ((col + 2) * u - 2.0).toFixed(1), y2 = y1;
      var x3 = ((col + 1) * u).toFixed(1), y3 = ((row + 1) * h - 2.2).toFixed(1);
      return '<polygon points="' + x1 + ',' + y1 + ' ' + x2 + ',' + y2 + ' ' + x3 + ',' + y3 + '"/>';
    }
    return (
      '<g transform="translate(' + x + ',' + y + ') scale(' + esc.toFixed(4) + ')" fill="' + c + '">' +
        // Linha 1 (topo): ▲ ▼ ▲
        triUp(1, 0) + triDn(2, 0) + triUp(3, 0) +
        // Linha 2 (meio): ▲ ▼ ▲ ▼ ▲ ▼
        triUp(0, 1) + triDn(1, 1) + triUp(2, 1) + triDn(3, 1) + triUp(4, 1) + triDn(5, 1) +
        // Linha 3 (base): ▼ ▲ ▼
        triDn(2, 2) + triUp(3, 2) + triDn(4, 2) +
      '</g>'
    );
  }

  /* ==========================================================================
     2. CATÁLOGO DE ACESSÓRIOS AVULSOS (ABA 1)
     Pirâmide equilibrada de raridades: Comum > Raro > Épico > Lendário
     ========================================================================== */
  var ACESSORIOS = [
    // --- COLEÇÃO: CHAPÉUS, BONÉS & COROAS ---
    { id: 'bone_classico', nome: 'Boné Quadriculado Oficial', cat: 'chapeu', slot: 'chapeu', rar: 'comum', preco: 0, gratuito: true, desc: 'O boné vermelho e amarelo clássico do Professor Fóton.' },
    { id: 'tiara_classica', nome: 'Faixa / Tiara Clássica', cat: 'chapeu', slot: 'chapeu', rar: 'comum', preco: 8, desc: 'Adorno leve que acompanha o contorno da cabeça sem cobrir o penteado.' },
    { id: 'boina_paris', nome: 'Boina Parisiense Bordô', cat: 'chapeu', slot: 'chapeu', rar: 'comum', preco: 10, desc: 'Estilo acadêmico europeu com caimento leve e elegante.' },
    { id: 'gorro_universitario', nome: 'Gorro de Lã Universitário', cat: 'chapeu', slot: 'chapeu', rar: 'comum', preco: 10, desc: 'Touca canelada azul-marinho confortável para manhãs frias no campus.' },
    { id: 'chapeu_bucket', nome: 'Chapéu Bucket Casual', cat: 'chapeu', slot: 'chapeu', rar: 'comum', preco: 10, desc: 'Chapéu bucket moderno em tom areia com aba curta.' },
    { id: 'cartola_vitoriana', nome: 'Cartola Vitoriana', cat: 'chapeu', slot: 'chapeu', rar: 'raro', preco: 18, desc: 'Cartola clássica do século XIX com fita dourada.' },
    { id: 'capelo_formatura', nome: 'Capelo de Formatura', cat: 'chapeu', slot: 'chapeu', rar: 'raro', preco: 18, desc: 'Chapéu quadrado acadêmico clássico com borla dourada lateral.' },
    { id: 'chapeu_cauboi', nome: 'Chapéu de Caubói', cat: 'chapeu', slot: 'chapeu', rar: 'raro', preco: 18, desc: 'Chapéu de aba curvada em couro marrom com faixa trançada.' },
    { id: 'coroa_louros', nome: 'Coroa de Louros Nobel', cat: 'chapeu', slot: 'chapeu', rar: 'raro', preco: 20, desc: 'Folhas douradas celebrando descobertas científicas.' },
    { id: 'capacete_espacial', nome: 'Capacete Espacial com Visor', cat: 'chapeu', slot: 'chapeu', rar: 'epico', preco: 30, desc: 'Capacete orbital translúcido com aro metálico e reflexo estelar.' },
    { id: 'coroa_solar', nome: 'Coroa Solar de Fótons', cat: 'chapeu', slot: 'chapeu', rar: 'epico', preco: 32, desc: 'Diadema luminoso forjado em espectro eletromagnético.' },

    // --- PERSONALIZAÇÃO: CABELOS & PENTEADOS ---
    { id: 'cabelo_calvo', nome: 'Calvo', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 0, gratuito: true, desc: 'Laterais clássicas aparadas com topo calvo — visual inicial padrão.' },
    { id: 'cabelo_fem_padrao', nome: 'Ondulado em Camadas', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 0, gratuito: true, desc: 'Cabelo ondulado em camadas suaves com caimento natural.' },
    { id: 'cabelo_careca', nome: 'Careca', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 5, desc: 'Cabeça totalmente raspada com brilho suave no topo.' },
    { id: 'cabelo_militar', nome: 'Corte Militar', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 8, desc: 'Corte bem rente e alinhado em toda a cabeça.' },
    { id: 'cabelo_curto_social', nome: 'Corte Social', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 10, desc: 'Corte clássico alinhado com risca lateral discreta.' },
    { id: 'cabelo_topete_classico', nome: 'Topete Clássico Retrô', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 12, desc: 'Topete encorpado penteado para o lado com estilo acadêmico.' },
    { id: 'cabelo_cacheado_masc', nome: 'Cacheado Curto', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 12, desc: 'Cachos curtos bem definidos no topo com laterais aparadas.' },
    { id: 'cabelo_franja_reta', nome: 'Liso com Franja', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 12, desc: 'Fios lisos de comprimento médio com franja reta alinhada.' },
    { id: 'cabelo_longo_ondulado', nome: 'Longo Ondulado', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 12, desc: 'Fios longos com ondas bem marcadas e movimento natural.' },
    { id: 'cabelo_coque_elegante', nome: 'Coque Elegante', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 12, desc: 'Coque preso clássico com presilha dourada e mechas delicadas.' },
    { id: 'cabelo_chanel', nome: 'Corte Chanel', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 12, desc: 'Corte chanel moderno com franja lateral estilosa.' },
    { id: 'cabelo_cacheado_longo', nome: 'Cacheado Longo', cat: 'cabelo', slot: 'cabelo', rar: 'comum', preco: 14, desc: 'Cachos longos e volumosos com textura bem definida.' },
    { id: 'cabelo_undercut', nome: 'Undercut Moderno', cat: 'cabelo', slot: 'cabelo', rar: 'raro', preco: 16, desc: 'Laterais baixas em degradê com topo texturizado e moderno.' },
    { id: 'cabelo_afro', nome: 'Afro Volumoso', cat: 'cabelo', slot: 'cabelo', rar: 'raro', preco: 16, desc: 'Volume marcante com textura bem definida e brilho suave.' },
    { id: 'cabelo_coque_samurai', nome: 'Coque Alto', cat: 'cabelo', slot: 'cabelo', rar: 'raro', preco: 18, desc: 'Fios puxados para trás com coque alto preso e laterais limpas.' },
    { id: 'cabelo_trancas', nome: 'Tranças Longas', cat: 'cabelo', slot: 'cabelo', rar: 'raro', preco: 18, desc: 'Duas tranças longas com presilhas de laboratório.' },
    { id: 'cabelo_punk_azul', nome: 'Topete Elétrico Ciano', cat: 'cabelo', slot: 'cabelo', rar: 'epico', preco: 26, desc: 'Penteado vibrante carregado de energia eletrostática (cor ciano fixa).' },

    // --- ÓCULOS & MÁSCARAS ---
    { id: 'oculos_classico', nome: 'Óculos Retangulares Oficiais', cat: 'oculos', slot: 'oculos', rar: 'comum', preco: 0, gratuito: true, desc: 'Armação fina retangular clássica do Professor Fóton.' },
    { id: 'oculos_redondo', nome: 'Óculos Redondos Retrô', cat: 'oculos', slot: 'oculos', rar: 'comum', preco: 10, desc: 'Armação metálica dourada de inspiração clássica.' },
    { id: 'oculos_tartaruga', nome: 'Óculos Quadrado Tartaruga', cat: 'oculos', slot: 'oculos', rar: 'comum', preco: 10, desc: 'Armação clássica de leitura em tom âmbar-marrom.' },
    { id: 'oculos_sol', nome: 'Óculos de Sol Clássicos', cat: 'oculos', slot: 'oculos', rar: 'comum', preco: 10, desc: 'Armação escura atemporal com lentes fumê contra radiação UV.' },
    { id: 'oculos_gatinho', nome: 'Óculos Gatinho Rubi', cat: 'oculos', slot: 'oculos', rar: 'comum', preco: 12, desc: 'Armação gatinho elegante em tom bordô com brilho sutil.' },
    { id: 'oculos_aviador', nome: 'Óculos Aviador Escuro', cat: 'oculos', slot: 'oculos', rar: 'comum', preco: 12, desc: 'Armação metálica fina com ponte dupla e lentes escuras degradê.' },
    { id: 'oculos_lab', nome: 'Óculos de Proteção Lab', cat: 'oculos', slot: 'oculos', rar: 'raro', preco: 16, desc: 'Lentes de policarbonato azul para experimentos ópticos.' },
    { id: 'monoculo_dourado', nome: 'Monóculo Dourado Clássico', cat: 'oculos', slot: 'oculos', rar: 'raro', preco: 16, desc: 'Monóculo retrô com aro dourado e correntinha lateral fina.' },
    { id: 'visor_holografico', nome: 'Visor Espectral Holográfico', cat: 'oculos', slot: 'oculos', rar: 'epico', preco: 26, desc: 'Visor futurista com leitura de comprimentos de onda.' },
    { id: 'mascara_gases', nome: 'Máscara de Gases Lab', cat: 'oculos', slot: 'oculos', rar: 'epico', preco: 26, desc: 'Respirador completo de proteção química com visores duplos e filtros laterais.' },
    { id: 'oculos_ar', nome: 'Óculos de Realidade Aumentada (AR)', cat: 'oculos', slot: 'oculos', rar: 'epico', preco: 28, desc: 'Armação tecnológica preta com projeção holográfica nas lentes.' },

    // --- OLHARES (MASCULINOS E FEMININOS · NEUTROS E DETERMINADOS — COMUNS E BARATOS) ---
    { id: 'olhos_masc_1', nome: 'Olhar Masculino 1 (Azul Neutro)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 5, desc: 'Olhar masculino neutro e natural com íris azul-celeste.' },
    { id: 'olhos_masc_2', nome: 'Olhar Masculino 2 (Verde Neutro)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 5, desc: 'Olhar masculino neutro e expressivo com íris verde esmeralda.' },
    { id: 'olhos_masc_3', nome: 'Olhar Masculino 3 (Castanho Neutro)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 5, desc: 'Olhar masculino neutro acolhedor com íris castanho-avelã.' },
    { id: 'olhos_masc_4', nome: 'Olhar Masculino 4 (Azul Determinado)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 6, desc: 'Olhar masculino determinado e firme com íris azul-aço.' },
    { id: 'olhos_masc_5', nome: 'Olhar Masculino 5 (Verde Determinado)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 6, desc: 'Olhar masculino determinado com foco intenso e íris verde-musgo.' },
    { id: 'olhos_masc_6', nome: 'Olhar Masculino 6 (Âmbar Determinado)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 6, desc: 'Olhar masculino determinado marcante com íris âmbar dourada.' },
    { id: 'olhos_fem_1', nome: 'Olhar Feminino 1 (Azul Neutro)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 5, desc: 'Olhar feminino neutro com cílios delicados e íris azul-safira.' },
    { id: 'olhos_fem_2', nome: 'Olhar Feminino 2 (Verde Neutro)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 5, desc: 'Olhar feminino neutro com cílios suaves e íris verde-jade.' },
    { id: 'olhos_fem_3', nome: 'Olhar Feminino 3 (Castanho Neutro)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 5, desc: 'Olhar feminino neutro acolhedor com íris castanho-mel.' },
    { id: 'olhos_fem_4', nome: 'Olhar Feminino 4 (Azul Determinado)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 6, desc: 'Olhar feminino determinado com delineado firme e íris azul-safira.' },
    { id: 'olhos_fem_5', nome: 'Olhar Feminino 5 (Violeta Determinado)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 6, desc: 'Olhar feminino determinado marcante com íris violeta luminosa.' },
    { id: 'olhos_fem_6', nome: 'Olhar Feminino 6 (Âmbar Determinado)', cat: 'olhos', slot: 'olhos', rar: 'comum', preco: 6, desc: 'Olhar feminino determinado intenso com íris âmbar dourada.' },

    // --- ROSTO: BARBAS, BIGODES & MAQUIAGENS ---
    { id: 'bigode_enrolado', nome: 'Bigode Clássico Enrolado', cat: 'rosto', slot: 'barba', rar: 'comum', preco: 10, desc: 'Bigode estilizado de física do final do século XIX.' },
    { id: 'bigode_classico', nome: 'Bigode Clássico (Chevron)', cat: 'rosto', slot: 'barba', rar: 'comum', preco: 8, desc: 'Bigode tradicional encorpado e levemente arqueado.' },
    { id: 'bigode_fino', nome: 'Bigode Fino', cat: 'rosto', slot: 'barba', rar: 'comum', preco: 8, desc: 'Traço fino e elegante logo acima do lábio superior.' },
    { id: 'barba_por_fazer', nome: 'Barba Por Fazer', cat: 'rosto', slot: 'barba', rar: 'comum', preco: 8, desc: 'Sombreado leve e moderno acompanhando a mandíbula e o queixo.' },
    { id: 'barba_curta', nome: 'Barba Curta Aparada', cat: 'rosto', slot: 'barba', rar: 'comum', preco: 10, desc: 'Barba curta rente ao contorno do rosto com linhas bem definidas.' },
    { id: 'barba_cavanhaque', nome: 'Cavanhaque Clássico', cat: 'rosto', slot: 'barba', rar: 'comum', preco: 10, desc: 'Bigode conectado ao queixo, deixando as bochechas livres.' },
    { id: 'barba_queixo', nome: 'Cavanhaque de Queixo', cat: 'rosto', slot: 'barba', rar: 'comum', preco: 9, desc: 'Design minimalista apenas no queixo e abaixo do lábio inferior.' },
    { id: 'barba_academica', nome: 'Barba Cheia Acadêmica', cat: 'rosto', slot: 'barba', rar: 'comum', preco: 12, desc: 'Barba volumosa bem aparada de professor veterano.' },
    { id: 'barba_longa', nome: 'Barba Longa', cat: 'rosto', slot: 'barba', rar: 'raro', preco: 16, desc: 'Barba comprida e imponente com volume e profundidade natural.' },
    { id: 'maquiagem_suave', nome: 'Blush & Batom Clássico', cat: 'rosto', slot: 'maquiagem', rar: 'comum', preco: 10, desc: 'Realce facial delicado com bochechas rosadas e batom rubi.' },
    { id: 'sardas_estelares', nome: 'Sardas Constelação', cat: 'rosto', slot: 'maquiagem', rar: 'comum', preco: 12, desc: 'Sardas douradas cintilantes inspiradas em constelações.' },
    { id: 'delineado_cosmico', nome: 'Delineado Gatinho Estelar', cat: 'rosto', slot: 'maquiagem', rar: 'raro', preco: 16, desc: 'Delineado marcante com pequenos brilhos cintilantes.' },
    { id: 'sombra_galaxia', nome: 'Maquiagem Nebulosa Roxa', cat: 'rosto', slot: 'maquiagem', rar: 'raro', preco: 18, desc: 'Sombra violeta luminosa com pontos estelares prateados.' },

    // --- PESCOÇO ---
    { id: 'gravata_borboleta', nome: 'Gravata Borboleta Dourada', cat: 'pescoco', slot: 'pescoco', rar: 'comum', preco: 0, gratuito: true, desc: 'A marca registrada dourada do Professor Fóton.' },
    { id: 'gravata_vermelha', nome: 'Gravata Clássica Bordô', cat: 'pescoco', slot: 'pescoco', rar: 'comum', preco: 10, desc: 'Gravata longa formal para palestras e congressos.' },
    { id: 'cachecol_listrado', nome: 'Cachecol de Inverno Listrado', cat: 'pescoco', slot: 'pescoco', rar: 'comum', preco: 10, desc: 'Cachecol macio enrolado no pescoço com listras clássicas.' },
    { id: 'lenco_seda', nome: 'Lenço de Seda Azul-Noite', cat: 'pescoco', slot: 'pescoco', rar: 'comum', preco: 12, desc: 'Lenço esvoaçante com broche prateado.' },
    { id: 'fone_pescoco', nome: 'Fone de Ouvido no Pescoço', cat: 'pescoco', slot: 'pescoco', rar: 'comum', preco: 12, desc: 'Headset moderno apoiado nos ombros para estudar com música.' },
    { id: 'colar_perolas', nome: 'Colar de Pérolas Científicas', cat: 'pescoco', slot: 'pescoco', rar: 'raro', preco: 16, desc: 'Colar clássico de pérolas claras com fecho dourado.' },
    { id: 'medalha_olimpiada', nome: 'Medalha de Olimpíada de Física', cat: 'pescoco', slot: 'pescoco', rar: 'raro', preco: 18, desc: 'Fita azul e dourada com medalha metálica de honra ao mérito.' },
    { id: 'amuleto_atomo', nome: 'Amuleto Orbital Luminoso', cat: 'pescoco', slot: 'pescoco', rar: 'epico', preco: 24, desc: 'Pingente de átomo energizado em aro dourado com núcleo brilhante.' },

    // --- VESTIMENTAS ---
    { id: 'jaleco_classico', nome: 'Jaleco Científico Oficial', cat: 'roupa', slot: 'roupa', rar: 'comum', preco: 0, gratuito: true, desc: 'Jaleco branco oficial com emblema atômico da FCT Unesp.' },
    { id: 'camiseta_fisica', nome: 'Camiseta Básica de Física (E=mc²)', cat: 'roupa', slot: 'roupa', rar: 'comum', preco: 10, desc: 'Camiseta casual grafite com estampa minimalista da equivalência massa-energia.' },
    { id: 'sueter_universitario', nome: 'Suéter Universitário de Tricô', cat: 'roupa', slot: 'roupa', rar: 'comum', preco: 12, desc: 'Suéter gola V verde-musgo sobre camisa social branca.' },
    { id: 'sueter_gola_alta', nome: 'Suéter Gola Alta Clássico', cat: 'roupa', slot: 'roupa', rar: 'comum', preco: 12, desc: 'Suéter confortável de malha canelada com gola alta elegante.' },
    { id: 'camisa_polo_academica', nome: 'Camisa Polo Acadêmica', cat: 'roupa', slot: 'roupa', rar: 'comum', preco: 12, desc: 'Polo azul-petróleo de gola estruturada e corte confortável.' },
    { id: 'camiseta_polo_vermelha', nome: 'Camiseta Polo Vermelha', cat: 'roupa', slot: 'roupa', rar: 'comum', preco: 12, desc: 'Camiseta polo vermelha vibrante com gola clássica e botões.' },
    { id: 'jaleco_feminino', nome: 'Jaleco Acinturado Elegante', cat: 'roupa', slot: 'roupa', rar: 'comum', preco: 14, desc: 'Jaleco de corte acinturado com blusa violeta e broche.' },
    { id: 'blazer_academico', nome: 'Blazer Acadêmico Tweed', cat: 'roupa', slot: 'roupa', rar: 'comum', preco: 14, desc: 'Paletó universitário clássico com colete escuro.' },
    { id: 'vestido_cientifico', nome: 'Vestido Azul Estelar', cat: 'roupa', slot: 'roupa', rar: 'raro', preco: 18, desc: 'Vestido azul-marinho com gola branca e detalhes dourados.' },
    { id: 'jaqueta_jeans', nome: 'Jaqueta Jeans Universitária', cat: 'roupa', slot: 'roupa', rar: 'raro', preco: 18, desc: 'Jaqueta jeans clássica sobre camiseta branca com pins de laboratório.' },
    { id: 'beca_formatura', nome: 'Beca de Formatura', cat: 'roupa', slot: 'roupa', rar: 'raro', preco: 20, desc: 'Toga acadêmica preta clássica com faixa azul-celeste nos ombros.' },
    { id: 'traje_quantico', nome: 'Jaqueta Quântica de Fótons', cat: 'roupa', slot: 'roupa', rar: 'epico', preco: 32, desc: 'Traje futurista preto e dourado com linhas de energia.' },
    { id: 'traje_astronauta', nome: 'Traje de Astronauta Orbital', cat: 'roupa', slot: 'roupa', rar: 'epico', preco: 32, desc: 'Traje espacial branco com módulo de controle e faixas de missão.' },
    { id: 'camiseta_fisicamente_preparado', nome: 'Camiseta "Fisicamente Preparado"', cat: 'roupa', slot: 'roupa', rar: 'lendario', preco: 48, desc: 'Edição lendária preta com Einstein musculoso, quadro de equações E=mc² e estampa "FISICAMENTE PREPARADO".' },
    { id: 'uniforme_princesa', nome: 'Uniforme de Princesa', cat: 'roupa', slot: 'roupa', rar: 'lendario', preco: 48, desc: 'Uniforme real lendário com colete azul-royal de botões dourados, mangas bufantes brancas, gravata xadrez rosa e brasão.' },

    // --- COSTAS ---
    { id: 'bolsa_carteiro', nome: 'Bolsa Carteiro Acadêmica', cat: 'costas', slot: 'costas', rar: 'comum', preco: 12, desc: 'Bolsa clássica de couro marrom com alça transversal frontal e fivelas douradas.' },
    { id: 'mochila_lab', nome: 'Mochila de Expedição Lab', cat: 'costas', slot: 'costas', rar: 'comum', preco: 14, desc: 'Mochila científica com alças fechadas no peito e frasco acoplado.' },
    { id: 'telescopio_costas', nome: 'Telescópio Portátil', cat: 'costas', slot: 'costas', rar: 'comum', preco: 14, desc: 'Tubo óptico astronômico compacto preso por alça diagonal.' },
    { id: 'capa_estelar', nome: 'Capa Estelar Azul-Marinho', cat: 'costas', slot: 'costas', rar: 'raro', preco: 20, desc: 'Capa acadêmica fluida com fecho dourado no pescoço e constelações.' },
    { id: 'mochila_rgb', nome: 'Mochila Tecnológica RGB', cat: 'costas', slot: 'costas', rar: 'raro', preco: 20, desc: 'Mochila preta estruturada com frisos luminosos ciano e violeta.' },
    { id: 'jetpack_plasma', nome: 'Propulsor de Plasma', cat: 'costas', slot: 'costas', rar: 'epico', preco: 28, desc: 'Propulsor duplo com alças frontais, núcleo energético no peito e jatos de plasma.' },
    { id: 'asas_foton', nome: 'Asas de Fótons Luminosos', cat: 'costas', slot: 'costas', rar: 'epico', preco: 34, desc: 'Asas etéreas de luz pura dourada e ciano.' },

    // --- EFEITOS & CENÁRIOS DE FUNDO ---
    { id: 'efeito_quadro_negro', nome: 'Quadro-Negro de Fórmulas', cat: 'efeito', slot: 'efeito', rar: 'comum', preco: 10, desc: 'Equações de física em giz flutuando suavemente atrás do avatar.' },
    { id: 'efeito_brilho_lab', nome: 'Brilho Suave de Laboratório', cat: 'efeito', slot: 'efeito', rar: 'comum', preco: 10, desc: 'Halo luminoso limpo e discreto em tom azul-claro.' },
    { id: 'efeito_cherenkov', nome: 'Aura Azul Cherenkov', cat: 'efeito', slot: 'efeito', rar: 'raro', preco: 18, desc: 'Brilho azul intenso inspirado na radiação Cherenkov.' },
    { id: 'efeito_orbitas_bohr', nome: 'Órbitas Atômicas de Bohr', cat: 'efeito', slot: 'efeito', rar: 'raro', preco: 18, desc: 'Anéis elípticos inclinados com elétrons orbitando o personagem.' },
    { id: 'efeito_particulas_ouro', nome: 'Partículas de Fótons Dourados', cat: 'efeito', slot: 'efeito', rar: 'raro', preco: 20, desc: 'Enxame de fótons luminosos orbitando o personagem.' },
    { id: 'efeito_arcos_eletricos', nome: 'Arcos de Alta Tensão', cat: 'efeito', slot: 'efeito', rar: 'epico', preco: 28, desc: 'Descargas elétricas azul-violeta crepitando ao redor.' },
    { id: 'efeito_prisma', nome: 'Espectro Prismático Supremo', cat: 'efeito', slot: 'efeito', rar: 'epico', preco: 32, desc: 'Halo dourado com dispersão cromática de luz visível.' },
    { id: 'efeito_buraco_negro', nome: 'Horizonte de Eventos (Buraco Negro)', cat: 'efeito', slot: 'efeito', rar: 'lendario', preco: 45, desc: 'Disco de acreção dourado-alaranjado com lente gravitacional ao fundo.' },

    // --- COMPANHEIROS (PETS) ---
    { id: 'pet_eletron', nome: 'Elétron Mascote (e⁻)', cat: 'pet', slot: 'pet', rar: 'comum', preco: 14, desc: 'Uma partícula simpática que orbita com carga negativa.' },
    { id: 'pet_proton', nome: 'Próton Mascote (p⁺)', cat: 'pet', slot: 'pet', rar: 'comum', preco: 14, desc: 'Partícula luminosa de carga positiva que faz par com o Elétron.' },
    { id: 'pet_coruja', nome: 'Coruja Sábia', cat: 'pet', slot: 'pet', rar: 'raro', preco: 20, desc: 'Companheira acadêmica de penas douradas atenta a cada experimento.' },
    { id: 'pet_drone', nome: 'Drone de Medição', cat: 'pet', slot: 'pet', rar: 'raro', preco: 20, desc: 'Mini drone quadricóptero com sensor óptico flutuando ao lado.' },
    { id: 'pet_robo', nome: 'Mini Robô Quântico', cat: 'pet', slot: 'pet', rar: 'epico', preco: 28, desc: 'Assistente flutuante que registra medições em tempo real.' },
    { id: 'pet_gato_cosmico', nome: 'Gato Nebuloso Estelar', cat: 'pet', slot: 'pet', rar: 'epico', preco: 34, desc: 'Felino cósmico cintilante com coleira de estrela.' },

    // --- OUTROS ACESSÓRIOS CRIATIVOS ---
    { id: 'extra_cafe', nome: 'Caneca de Café Quântico', cat: 'extra', slot: 'extra', rar: 'comum', preco: 10, desc: 'Energia térmica essencial para madrugadas de cálculo.' },
    { id: 'extra_calculadora', nome: 'Calculadora Científica', cat: 'extra', slot: 'extra', rar: 'comum', preco: 10, desc: 'Companheira indispensável de laboratório com visor verde.' },
    { id: 'extra_prisma', nome: 'Prisma de Dispersão Óptica', cat: 'extra', slot: 'extra', rar: 'comum', preco: 12, desc: 'Prisma de cristal decompondo um feixe de luz branca.' },
    { id: 'extra_globo_plasma', nome: 'Globo de Plasma', cat: 'extra', slot: 'extra', rar: 'raro', preco: 18, desc: 'Esfera de vidro com descargas violetas irradiando do eletrodo central.' },
    { id: 'extra_prancheta', nome: 'Prancheta Holográfica', cat: 'extra', slot: 'extra', rar: 'raro', preco: 20, desc: 'Exibe gráficos de espectroscopia flutuando no ar.' }
  ];

  /* ==========================================================================
     3. CATÁLOGO DE CONJUNTOS (ABA 2)
     15 Conjuntos de Cientistas (7 Comum, 5 Raro, 3 Épico) + 5 Conjuntos Lendários dos Criadores
     (Erwin Schrödinger reservado exclusivamente como único conjunto Místico no Desafio!)
     ========================================================================== */
  var CONJUNTOS = [
    // --- 5 CONJUNTOS LENDÁRIOS · HOMENAGEM AOS CRIADORES ---
    {
      id: 'dev_supertucano', nome: 'O Garoto do Avião', epoca: 'Homenagem aos Criadores · Edição Lendária',
      rar: 'lendario', precoCombo: 48, destaque: true, perfilSugerido: 'classico', tracosImutaveis: true,
      foco: 'Em homenagem ao repertório mais aleatório possível e à impressionante (e um tanto misteriosa) capacidade de reconhecer qualquer avião apenas pelas luzes no céu.',
      pecas: [
        { id: 'lendario_supertucano', nome: 'Céu de Voo & Monomotor', slot: 'efeito', preco: 35 },
        { id: 'dev_roupa_piloto', nome: 'Jaqueta de Piloto Amador', slot: 'roupa', preco: 20 }
      ]
    },
    {
      id: 'dev_fusca', nome: 'O Dono do Fusca', epoca: 'Homenagem aos Criadores · Edição Lendária',
      rar: 'lendario', precoCombo: 48, destaque: true, perfilSugerido: 'classico', tracosImutaveis: true,
      foco: 'Em homenagem ao jogador de vôlei mais controverso da FCT-UNESP, que queria juntar Física com Educação Física, e orgulhoso dono do Fusca verde-abacate que já rendeu boas histórias.',
      pecas: [
        { id: 'lendario_fusca_abacate', nome: 'Fusca Verde Abacate Clássico', slot: 'efeito', preco: 35 },
        { id: 'dev_roupa_volei', nome: 'Regata A.A.A. Prudente nº 25', slot: 'roupa', preco: 20 }
      ]
    },
    {
      id: 'dev_skate', nome: 'A Garota do Skate', epoca: 'Homenagem aos Criadores · Edição Lendária',
      rar: 'lendario', precoCombo: 45, destaque: true, perfilSugerido: 'feminino', tracosImutaveis: true,
      foco: 'Em homenagem à garota mais inteligente da turma, cuja frase mais marcante em toda a graduação foi um sincero: "Aquino, você é [censurado pela coordenação]!"',
      pecas: [
        { id: 'lendario_skate', nome: 'Skate Lendário nas Costas', slot: 'costas', preco: 32 },
        { id: 'dev_roupa_skate', nome: 'Jaqueta Jeans Skatista', slot: 'roupa', preco: 20 }
      ]
    },
    {
      id: 'dev_militar87', nome: 'Soldado 87', epoca: 'Homenagem aos Criadores · Edição Lendária',
      rar: 'lendario', precoCombo: 52, destaque: true, perfilSugerido: 'classico', tracosImutaveis: true,
      foco: 'Em homenagem ao soldado da turma, que durante o segundo ano de graduação teve a honra de servir às Forças Armadas e marcou a todos com suas histórias e vivências.',
      pecas: [
        { id: 'lendario_capacete_87', nome: 'Capacete do Soldado 87', slot: 'chapeu', preco: 25 },
        { id: 'dev_roupa_militar', nome: 'Farda Camuflada Unesp - FCT', slot: 'roupa', preco: 20 },
        { id: 'dev_bandeira_brasil', nome: 'Base Tática & Radar 87', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'dev_camera_biz', nome: 'O Anão Perdido', epoca: 'Homenagem aos Criadores · Edição Lendária',
      rar: 'lendario', precoCombo: 48, destaque: true, perfilSugerido: 'classico', tracosImutaveis: true,
      foco: 'Em homenagem ao anão perdido que conhece Santos na sola dos pés, vive um dia de cada vez em constante plantão de emergências e é oficialmente o maior prejuízo dos planos de saúde.',
      pecas: [
        { id: 'dev_biz_cinza', nome: 'Hospital & Moto Biz Cinza', slot: 'efeito', preco: 35 },
        { id: 'dev_roupa_social', nome: 'Camiseta Preta Casual', slot: 'roupa', preco: 20 }
      ]
    },

    // --- CONJUNTOS INSTITUCIONAIS FCT-UNESP ---
    {
      id: 'unesp_oficial', nome: 'Orgulho FCT-UNESP Masculino', epoca: 'Universidade Estadual Paulista · Edição Oficial',
      rar: 'raro', precoCombo: 95, destaque: true, perfilSugerido: 'classico',
      foco: 'Kit universitário masculino com boné, moletom, pingente, mochila, caderno e efeito mosaico UNESP.',
      pecas: [
        { id: 'bone_unesp', nome: 'Boné Oficial FCT-UNESP', slot: 'chapeu', preco: 16 },
        { id: 'moletom_unesp', nome: 'Moletom Oficial FCT-UNESP', slot: 'roupa', preco: 26 },
        { id: 'pingente_unesp', nome: 'Pingente Oficial UNESP', slot: 'pescoco', preco: 18 },
        { id: 'mochila_unesp', nome: 'Mochila Universitária UNESP', slot: 'costas', preco: 22 },
        { id: 'efeito_mosaico_unesp', nome: 'Efeito Mosaico UNESP', slot: 'efeito', preco: 28 },
        { id: 'extra_caderno_unesp', nome: 'Caderno Oficial FCT-UNESP', slot: 'extra', preco: 16 }
      ]
    },
    {
      id: 'unesp_oficial_fem', nome: 'Orgulho FCT-UNESP Feminino', epoca: 'Universidade Estadual Paulista · Edição Oficial',
      rar: 'raro', precoCombo: 88, destaque: true, perfilSugerido: 'feminino',
      foco: 'Kit universitário feminino com cabelo padrão, jaleco FCT-UNESP, crachá, mochila, caderno e efeito mosaico UNESP.',
      pecas: [
        { id: 'cabelo_fem_padrao', nome: 'Cabelo Ondulado Padrão (Feminino)', slot: 'cabelo', preco: 0 },
        { id: 'jaleco_unesp', nome: 'Jaleco Oficial FCT-UNESP', slot: 'roupa', preco: 20 },
        { id: 'cracha_unesp', nome: 'Cordão & Crachá FCT-UNESP', slot: 'pescoco', preco: 12 },
        { id: 'mochila_unesp', nome: 'Mochila Universitária UNESP', slot: 'costas', preco: 22 },
        { id: 'efeito_mosaico_unesp', nome: 'Efeito Mosaico UNESP', slot: 'efeito', preco: 28 },
        { id: 'extra_caderno_unesp', nome: 'Caderno Oficial FCT-UNESP', slot: 'extra', preco: 16 }
      ]
    },

    // --- 15 CONJUNTOS DE CIENTISTAS HISTÓRICOS ---
    {
      id: 'einstein', nome: 'Albert Einstein', epoca: '1879–1955 · Relatividade & Efeito Fotoelétrico',
      rar: 'raro', precoCombo: 40, destaque: true, perfilSugerido: 'classico',
      foco: 'Cabelo branco icônico, bigode espesso, língua de fora e malha exclusiva do espaço-tempo (E=mc²).',
      pecas: [
        { id: 'set_einstein_cabelo', nome: 'Cabelo branco rebelde', slot: 'cabelo', preco: 15 },
        { id: 'set_einstein_bigode', nome: 'Bigode branco espesso', slot: 'barba', preco: 10 },
        { id: 'set_einstein_lingua', nome: 'Língua de fora clássica', slot: 'maquiagem', preco: 15 },
        { id: 'set_einstein_efeito', nome: 'Malha Espaço-Tempo (E=mc²)', slot: 'efeito', preco: 15 }
      ]
    },
    {
      id: 'newton', nome: 'Isaac Newton', epoca: '1643–1727 · Mecânica Clássica & Óptica',
      rar: 'raro', precoCombo: 45, destaque: true, perfilSugerido: 'classico',
      foco: 'Peruca barroca, traje do século XVII, maçã gravitacional e efeito exclusivo do prisma de Newton.',
      pecas: [
        { id: 'set_newton_peruca', nome: 'Peruca clássica barroca', slot: 'cabelo', preco: 15 },
        { id: 'set_newton_roupa', nome: 'Roupa de época séc. XVII', slot: 'roupa', preco: 20 },
        { id: 'set_newton_maca', nome: 'Maçã gravitacional', slot: 'pet', preco: 10 },
        { id: 'set_newton_efeito', nome: 'Prisma & Espectro de Newton', slot: 'efeito', preco: 15 }
      ]
    },
    {
      id: 'tesla', nome: 'Nikola Tesla', epoca: '1856–1943 · Corrente Alternada & Eletromagnetismo',
      rar: 'epico', precoCombo: 50, destaque: true, perfilSugerido: 'classico',
      foco: 'Cabelo penteado com risca central, bigode fino, fraque vitoriano e raios de bobina.',
      pecas: [
        { id: 'set_tesla_cabelo', nome: 'Cabelo penteado clássico', slot: 'cabelo', preco: 15 },
        { id: 'set_tesla_bigode', nome: 'Bigode fino vitoriano', slot: 'barba', preco: 10 },
        { id: 'set_tesla_roupa', nome: 'Roupa social vitoriana', slot: 'roupa', preco: 20 },
        { id: 'set_tesla_raios', nome: 'Raios elétricos de Tesla', slot: 'efeito', preco: 15 }
      ]
    },
    {
      id: 'curie', nome: 'Marie Curie', epoca: '1867–1934 · Radioatividade (2× Nobel)',
      rar: 'raro', precoCombo: 45, destaque: true, perfilSugerido: 'feminino',
      foco: 'Coque preso clássico, vestido escuro de época com gola alta e brilho radioativo esmeralda.',
      pecas: [
        { id: 'set_curie_cabelo', nome: 'Cabelo preso em coque', slot: 'cabelo', preco: 15 },
        { id: 'set_curie_vestido', nome: 'Vestido de época escuro', slot: 'roupa', preco: 20 },
        { id: 'set_curie_efeito', nome: 'Efeito radioativo luminoso', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'bohr', nome: 'Niels Bohr', epoca: '1885–1962 · Modelo Atômico & Mecânica Quântica',
      rar: 'comum', precoCombo: 40, destaque: true, perfilSugerido: 'classico',
      foco: 'Cabelo clássico penteado, terno acadêmico formal e modelo atômico orbital flutuante.',
      pecas: [
        { id: 'set_bohr_cabelo', nome: 'Cabelo clássico de Bohr', slot: 'cabelo', preco: 10 },
        { id: 'set_bohr_roupa', nome: 'Roupa formal acadêmica', slot: 'roupa', preco: 20 },
        { id: 'set_bohr_atomo', nome: 'Modelo atômico orbital', slot: 'efeito', preco: 15 }
      ]
    },
    {
      id: 'oppenheimer', nome: 'J. Robert Oppenheimer', epoca: '1904–1967 · Física Teórica & Mecânica Quântica',
      rar: 'raro', precoCombo: 45, destaque: true, perfilSugerido: 'classico',
      foco: 'Chapéu porkpie clássico, terno sóbrio de Princeton com gravata e aura de reação atômica.',
      pecas: [
        { id: 'set_oppenheimer_chapeu', nome: 'Chapéu porkpie clássico', slot: 'chapeu', preco: 15 },
        { id: 'set_oppenheimer_roupa', nome: 'Terno formal de Princeton', slot: 'roupa', preco: 15 },
        { id: 'set_oppenheimer_efeito', nome: 'Núcleo atômico radiante', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'feynman', nome: 'Richard Feynman', epoca: '1918–1988 · Eletrodinâmica Quântica',
      rar: 'raro', precoCombo: 45, perfilSugerido: 'classico',
      foco: 'Cabelo ondulado característico, camisa casual de gola aberta e diagramas flutuantes.',
      pecas: [
        { id: 'set_feynman_cabelo', nome: 'Cabelo característico', slot: 'cabelo', preco: 15 },
        { id: 'set_feynman_roupa', nome: 'Roupa casual de aula', slot: 'roupa', preco: 15 },
        { id: 'set_feynman_diagramas', nome: 'Diagramas de Feynman', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'planck', nome: 'Max Planck', epoca: '1858–1947 · Constante de Planck & Quanta',
      rar: 'comum', precoCombo: 45, perfilSugerido: 'classico',
      foco: 'Cabelo grisalho clássico, bigode de morsa, traje alemão e partículas quânticas hν.',
      pecas: [
        { id: 'set_planck_cabelo', nome: 'Cabelo clássico grisalho', slot: 'cabelo', preco: 10 },
        { id: 'set_planck_bigode', nome: 'Bigode clássico', slot: 'barba', preco: 10 },
        { id: 'set_planck_roupa', nome: 'Roupa formal de Berlim', slot: 'roupa', preco: 15 },
        { id: 'set_planck_particulas', nome: 'Partículas quânticas (hν)', slot: 'efeito', preco: 15 }
      ]
    },
    {
      id: 'heisenberg', nome: 'Werner Heisenberg', epoca: '1901–1976 · Princípio da Incerteza',
      rar: 'comum', precoCombo: 40, perfilSugerido: 'classico',
      foco: 'Cabelo clássico penteado para trás, traje formal e nuvem de partículas incertas.',
      pecas: [
        { id: 'set_heisenberg_cabelo', nome: 'Cabelo clássico claro', slot: 'cabelo', preco: 10 },
        { id: 'set_heisenberg_roupa', nome: 'Roupa formal de Munique', slot: 'roupa', preco: 15 },
        { id: 'set_heisenberg_incertas', nome: 'Partículas incertas (ΔxΔp)', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'galileu', nome: 'Galileu Galilei', epoca: '1564–1642 · Astronomia & Método Experimental',
      rar: 'comum', precoCombo: 45, perfilSugerido: 'classico',
      foco: 'Barba renascentista, roupa italiana, luneta e cenário exclusivo de Júpiter com suas luas.',
      pecas: [
        { id: 'set_galileu_barba', nome: 'Barba renascentista', slot: 'barba', preco: 15 },
        { id: 'set_galileu_roupa', nome: 'Roupa histórica italiana', slot: 'roupa', preco: 20 },
        { id: 'set_galileu_luneta', nome: 'Luneta astronômica', slot: 'extra', preco: 15 },
        { id: 'set_galileu_efeito', nome: 'Céu de Júpiter & Luas Galileanas', slot: 'efeito', preco: 15 }
      ]
    },
    {
      id: 'maxwell', nome: 'James Clerk Maxwell', epoca: '1831–1879 · Equações do Eletromagnetismo',
      rar: 'comum', precoCombo: 45, perfilSugerido: 'classico',
      foco: 'Cabelo clássico, barba cheia escocesa, traje vitoriano e ondas eletromagnéticas E×B exclusivas.',
      pecas: [
        { id: 'set_maxwell_cabelo', nome: 'Cabelo clássico escuro', slot: 'cabelo', preco: 10 },
        { id: 'set_maxwell_barba', nome: 'Barba cheia escocesa', slot: 'barba', preco: 10 },
        { id: 'set_maxwell_roupa', nome: 'Roupa formal vitoriana', slot: 'roupa', preco: 15 },
        { id: 'set_maxwell_esferas', nome: 'Ondas Eletromagnéticas (E×B)', slot: 'efeito', preco: 15 }
      ]
    },
    {
      id: 'hawking', nome: 'Stephen Hawking', epoca: '1942–2018 · Buracos Negros & Cosmologia',
      rar: 'epico', precoCombo: 55, perfilSugerido: 'classico',
      foco: 'Visual jovem de Oxford: cabelo castanho ondulado, óculos de armação grossa, blazer sobre suéter, mini buraco negro e horizonte de eventos.',
      pecas: [
        { id: 'set_hawking_cabelo', nome: 'Cabelo jovem ondulado (Oxford)', slot: 'cabelo', preco: 10 },
        { id: 'set_hawking_oculos', nome: 'Óculos de armação grossa', slot: 'oculos', preco: 10 },
        { id: 'set_hawking_sueter', nome: 'Blazer & suéter de Oxford', slot: 'roupa', preco: 20 },
        { id: 'set_hawking_buraco', nome: 'Mini buraco negro', slot: 'pet', preco: 30 },
        { id: 'set_hawking_efeito', nome: 'Horizonte de Eventos & Radiação', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'dirac', nome: 'Paul Dirac', epoca: '1902–1984 · Antimatéria & Equação de Dirac',
      rar: 'comum', precoCombo: 40, perfilSugerido: 'classico',
      foco: 'Cabelo clássico alinhado, terno sóbrio de Cambridge e equação holográfica luminosa.',
      pecas: [
        { id: 'set_dirac_cabelo', nome: 'Cabelo clássico alinhado', slot: 'cabelo', preco: 10 },
        { id: 'set_dirac_roupa', nome: 'Roupa formal de Cambridge', slot: 'roupa', preco: 15 },
        { id: 'set_dirac_equacao', nome: 'Equação holográfica', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'fermi', nome: 'Enrico Fermi', epoca: '1901–1954 · Física Nuclear & Estatística',
      rar: 'comum', precoCombo: 35, perfilSugerido: 'classico',
      foco: 'Cabelo clássico, roupa formal italiana e efeito nuclear de reação em cadeia.',
      pecas: [
        { id: 'set_fermi_cabelo', nome: 'Cabelo clássico curto', slot: 'cabelo', preco: 10 },
        { id: 'set_fermi_roupa', nome: 'Roupa formal com gravata', slot: 'roupa', preco: 15 },
        { id: 'set_fermi_nuclear', nome: 'Efeito nuclear em cadeia', slot: 'efeito', preco: 15 }
      ]
    },
    {
      id: 'meitner', nome: 'Lise Meitner', epoca: '1878–1968 · Descoberta da Fissão Nuclear',
      rar: 'epico', precoCombo: 50, perfilSugerido: 'feminino',
      foco: 'Cabelo preso ondulado, traje histórico feminino com broche e efeito de fissão nuclear.',
      pecas: [
        { id: 'set_meitner_cabelo', nome: 'Cabelo preso ondulado', slot: 'cabelo', preco: 15 },
        { id: 'set_meitner_roupa', nome: 'Roupa histórica com broche', slot: 'roupa', preco: 20 },
        { id: 'set_meitner_fissao', nome: 'Efeito de fissão nuclear', slot: 'efeito', preco: 20 }
      ]
    },

    // --- 13 CONJUNTOS DOS PESQUISADORES DA LINHA DO TEMPO DO LABORATÓRIO ---
    {
      id: 'leslie', nome: 'John Leslie', epoca: '1766–1832 · Cubo de Leslie & Radiação Térmica',
      rar: 'comum', precoCombo: 60, perfilSugerido: 'classico',
      foco: 'Cabelo escocês grisalho, sobretudo acadêmico de Edimburgo e efeito de radiação do Cubo de Leslie.',
      pecas: [
        { id: 'set_leslie_cabelo', nome: 'Cabelo grisalho de Edimburgo', slot: 'cabelo', preco: 20 },
        { id: 'set_leslie_roupa', nome: 'Sobretudo escocês séc. XIX', slot: 'roupa', preco: 20 },
        { id: 'set_leslie_efeito', nome: 'Cubo de Leslie & Ondas Térmicas', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'kirchhoff', nome: 'Gustav Kirchhoff', epoca: '1824–1887 · Lei da Radiação & Espectroscopia',
      rar: 'comum', precoCombo: 60, perfilSugerido: 'classico',
      foco: 'Barba alemã de Heidelberg, óculos redondos clássicos, fraque acadêmico e espectro de corpo negro.',
      pecas: [
        { id: 'set_kirchhoff_cabelo', nome: 'Cabelo clássico de Heidelberg', slot: 'cabelo', preco: 20 },
        { id: 'set_kirchhoff_barba', nome: 'Barba cheia de Kirchhoff', slot: 'barba', preco: 20 },
        { id: 'set_kirchhoff_oculos', nome: 'Óculos redondos de espectroscopia', slot: 'oculos', preco: 20 },
        { id: 'set_kirchhoff_roupa', nome: 'Fraque acadêmico de Heidelberg', slot: 'roupa', preco: 20 },
        { id: 'set_kirchhoff_efeito', nome: 'Espectro & Lei de Kirchhoff (ε=α)', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'stefan', nome: 'Josef Stefan', epoca: '1835–1893 · Lei de Stefan-Boltzmann (T⁴)',
      rar: 'comum', precoCombo: 60, perfilSugerido: 'classico',
      foco: 'Barba vienense longa, traje formal austríaco e aura térmica da quarta potência da temperatura.',
      pecas: [
        { id: 'set_stefan_cabelo', nome: 'Cabelo clássico de Viena', slot: 'cabelo', preco: 20 },
        { id: 'set_stefan_barba', nome: 'Barba longa vienense', slot: 'barba', preco: 20 },
        { id: 'set_stefan_roupa', nome: 'Traje formal de Viena', slot: 'roupa', preco: 20 },
        { id: 'set_stefan_efeito', nome: 'Radiação Térmica (M=σT⁴)', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'boltzmann', nome: 'Ludwig Boltzmann', epoca: '1844–1906 · Mecânica Estatística & Entropia',
      rar: 'raro', precoCombo: 95, perfilSugerido: 'classico',
      foco: 'Barba densa icônica, traje acadêmico de Graz e partículas estatísticas da entropia (S = k·ln W).',
      pecas: [
        { id: 'set_boltzmann_cabelo', nome: 'Cabelo cheio clássico', slot: 'cabelo', preco: 30 },
        { id: 'set_boltzmann_barba', nome: 'Barba patriarcal de Boltzmann', slot: 'barba', preco: 30 },
        { id: 'set_boltzmann_roupa', nome: 'Traje acadêmico de Graz', slot: 'roupa', preco: 30 },
        { id: 'set_boltzmann_efeito', nome: 'Entropia Estatística (S=k·ln W)', slot: 'efeito', preco: 30 }
      ]
    },
    {
      id: 'michelson', nome: 'Albert A. Michelson', epoca: '1852–1931 · Interferometria & Nobel 1907',
      rar: 'raro', precoCombo: 95, perfilSugerido: 'classico',
      foco: 'Cabelo grisalho alinhado, bigode clássico, terno formal e franjas concêntricas de interferência laser.',
      pecas: [
        { id: 'set_michelson_cabelo', nome: 'Cabelo grisalho alinhado', slot: 'cabelo', preco: 30 },
        { id: 'set_michelson_bigode', nome: 'Bigode aparado de Michelson', slot: 'barba', preco: 30 },
        { id: 'set_michelson_roupa', nome: 'Terno formal de precisão', slot: 'roupa', preco: 30 },
        { id: 'set_michelson_efeito', nome: 'Franjas de Interferência (2Δd=mλ)', slot: 'efeito', preco: 30 }
      ]
    },
    {
      id: 'morley', nome: 'Edward Morley', epoca: '1838–1923 · Experimento Michelson-Morley',
      rar: 'comum', precoCombo: 60, perfilSugerido: 'classico',
      foco: 'Cabelo prateado clássico, bigode espesso de Cleveland, terno clássico e feixes ópticos ortogonais.',
      pecas: [
        { id: 'set_morley_cabelo', nome: 'Cabelo prateado de Cleveland', slot: 'cabelo', preco: 20 },
        { id: 'set_morley_bigode', nome: 'Bigode espesso de Morley', slot: 'barba', preco: 20 },
        { id: 'set_morley_roupa', nome: 'Terno clássico de laboratório', slot: 'roupa', preco: 20 },
        { id: 'set_morley_efeito', nome: 'Feixes Ortogonais (c = const)', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'thomson', nome: 'J. J. Thomson', epoca: '1856–1940 · Descoberta do Elétron · Nobel 1906',
      rar: 'raro', precoCombo: 95, perfilSugerido: 'classico',
      foco: 'Bigode vitoriano, pince-nez de Cambridge, terno do Cavendish e feixe luminoso de raios catódicos.',
      pecas: [
        { id: 'set_thomson_cabelo', nome: 'Cabelo clássico de Cambridge', slot: 'cabelo', preco: 30 },
        { id: 'set_thomson_bigode', nome: 'Bigode vitoriano de Thomson', slot: 'barba', preco: 30 },
        { id: 'set_thomson_oculos', nome: 'Pince-nez de Cambridge', slot: 'oculos', preco: 30 },
        { id: 'set_thomson_roupa', nome: 'Terno do Laboratório Cavendish', slot: 'roupa', preco: 30 },
        { id: 'set_thomson_efeito', nome: 'Feixe de Raios Catódicos (e/m)', slot: 'efeito', preco: 30 }
      ]
    },
    {
      id: 'helmholtz', nome: 'Hermann von Helmholtz', epoca: '1821–1894 · Bobinas de Helmholtz & Energia',
      rar: 'comum', precoCombo: 60, perfilSugerido: 'classico',
      foco: 'Cabelo grisalho de Berlim, traje acadêmico e anéis magnéticos uniformes das bobinas de Helmholtz.',
      pecas: [
        { id: 'set_helmholtz_cabelo', nome: 'Cabelo grisalho de Berlim', slot: 'cabelo', preco: 20 },
        { id: 'set_helmholtz_roupa', nome: 'Traje acadêmico prussiano', slot: 'roupa', preco: 20 },
        { id: 'set_helmholtz_efeito', nome: 'Bobinas de Helmholtz (B uniforme)', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'wien', nome: 'Wilhelm Wien', epoca: '1864–1928 · Filtro de Wien & Nobel 1911',
      rar: 'raro', precoCombo: 95, perfilSugerido: 'classico',
      foco: 'Bigode clássico alemão, traje de Würzburg e campos cruzados E×B do seletor de velocidades.',
      pecas: [
        { id: 'set_wien_cabelo', nome: 'Cabelo alinhado de Würzburg', slot: 'cabelo', preco: 30 },
        { id: 'set_wien_bigode', nome: 'Bigode clássico de Wien', slot: 'barba', preco: 30 },
        { id: 'set_wien_roupa', nome: 'Traje formal de Würzburg', slot: 'roupa', preco: 30 },
        { id: 'set_wien_efeito', nome: 'Filtro de Velocidades (v=E/B)', slot: 'efeito', preco: 30 }
      ]
    },
    {
      id: 'millikan', nome: 'Robert A. Millikan', epoca: '1868–1953 · Gota de Óleo & Nobel 1923',
      rar: 'raro', precoCombo: 95, perfilSugerido: 'classico',
      foco: 'Cabelo prateado bem penteado, terno de Chicago e gotas de óleo quantizadas entre placas paralelas.',
      pecas: [
        { id: 'set_millikan_cabelo', nome: 'Cabelo prateado de Chicago', slot: 'cabelo', preco: 30 },
        { id: 'set_millikan_roupa', nome: 'Terno acadêmico de Chicago', slot: 'roupa', preco: 30 },
        { id: 'set_millikan_efeito', nome: 'Gotas de Óleo Quantizadas (q=n·e)', slot: 'efeito', preco: 30 }
      ]
    },
    {
      id: 'fletcher', nome: 'Harvey Fletcher', epoca: '1884–1981 · Técnica da Gota de Óleo & Acústica',
      rar: 'comum', precoCombo: 60, perfilSugerido: 'classico',
      foco: 'Cabelo curto clássico, óculos de laboratório, terno sóbrio e microgotas douradas em suspensão.',
      pecas: [
        { id: 'set_fletcher_cabelo', nome: 'Cabelo curto clássico', slot: 'cabelo', preco: 20 },
        { id: 'set_fletcher_oculos', nome: 'Óculos clássicos de laboratório', slot: 'oculos', preco: 20 },
        { id: 'set_fletcher_roupa', nome: 'Terno experimental de Chicago', slot: 'roupa', preco: 20 },
        { id: 'set_fletcher_efeito', nome: 'Microgotas em Suspensão (e)', slot: 'efeito', preco: 20 }
      ]
    },
    {
      id: 'geiger', nome: 'Hans Geiger', epoca: '1882–1945 · Contador Geiger & Física Nuclear',
      rar: 'raro', precoCombo: 95, perfilSugerido: 'classico',
      foco: 'Cabelo curto clássico, traje experimental de Kiel e pulsos luminosos de detecção de radiação.',
      pecas: [
        { id: 'set_geiger_cabelo', nome: 'Cabelo clássico de Kiel', slot: 'cabelo', preco: 30 },
        { id: 'set_geiger_roupa', nome: 'Traje experimental de Kiel', slot: 'roupa', preco: 30 },
        { id: 'set_geiger_efeito', nome: 'Pulsos do Tubo Geiger (N−N₀)', slot: 'efeito', preco: 30 }
      ]
    },
    {
      id: 'muller', nome: 'Walther Müller', epoca: '1905–1979 · Tubo Geiger-Müller',
      rar: 'comum', precoCombo: 60, perfilSugerido: 'classico',
      foco: 'Cabelo escuro penteado, traje de laboratório e efeito de avalanche ionizante do tubo Geiger-Müller.',
      pecas: [
        { id: 'set_muller_cabelo', nome: 'Cabelo escuro penteado', slot: 'cabelo', preco: 20 },
        { id: 'set_muller_roupa', nome: 'Traje de laboratório de Kiel', slot: 'roupa', preco: 20 },
        { id: 'set_muller_efeito', nome: 'Avalanche Ionizante (GM)', slot: 'efeito', preco: 20 }
      ]
    }
  ];

  // Padronização oficial de preços por raridade (facilita ajustes futuros de economia)
  var PRECO_AVULSO_RAR = { comum: 10, raro: 20, epico: 35, lendario: 55 };
  var PRECO_CONJUNTO_RAR = {
    comum: { combo: 60, peca: 20 },
    raro: { combo: 95, peca: 30 },
    epico: { combo: 140, peca: 45 }
  };
  ACESSORIOS.forEach(function (it) {
    if (it.gratuito) {
      it.preco = 0;
    } else if (it.cat === 'olhos' && it.rar === 'comum') {
      it.preco = 5;
    } else if (PRECO_AVULSO_RAR[it.rar] != null) {
      it.preco = PRECO_AVULSO_RAR[it.rar];
    }
  });
  CONJUNTOS.forEach(function (cj) {
    if (cj.rar === 'lendario' || cj.tracosImutaveis) {
      cj.exclusivoConquista = true;
      cj.precoCombo = 0;
      cj.pecas.forEach(function (p) {
        p.preco = 0;
        p.exclusivoConquista = true;
      });
    } else if (PRECO_CONJUNTO_RAR[cj.rar]) {
      var regra = PRECO_CONJUNTO_RAR[cj.rar];
      cj.precoCombo = regra.combo;
      cj.pecas.forEach(function (p) {
        p.preco = p.preco === 0 ? 0 : regra.peca;
      });
    }
  });

  // Índice rápido de todas as peças (avulsas + peças de conjuntos)
  var TODOS_ITENS = {};
  ACESSORIOS.forEach(function (it) { TODOS_ITENS[it.id] = it; });
  CONJUNTOS.forEach(function (cj) {
    cj.pecas.forEach(function (p) {
      if (!TODOS_ITENS[p.id]) {
        TODOS_ITENS[p.id] = {
          id: p.id, nome: p.nome, slot: p.slot, preco: p.preco,
          rar: cj.rar, conjuntoId: cj.id, conjuntoNome: cj.nome,
          perfilSugerido: cj.perfilSugerido,
          exclusivoConquista: Boolean(cj.exclusivoConquista)
        };
      }
    });
  });

  // Peças da Skin Secreta (Prof. Fóton Quântico / Espectral — não comprável na vitrine comum)
  [ 
    { id: 'skin_quantico_cabelo', nome: 'Coroa de Plasma Quântico', slot: 'cabelo', preco: 0, rar: 'lendario', exclusivoConquista: true, secreto: true },
    { id: 'skin_quantico_visor', nome: 'Visor Prismático de Balmer', slot: 'oculos', preco: 0, rar: 'lendario', exclusivoConquista: true, secreto: true },
    { id: 'skin_quantico_traje', nome: 'Manto Espectral de Planck', slot: 'roupa', preco: 0, rar: 'lendario', exclusivoConquista: true, secreto: true },
    { id: 'skin_quantico_aura', nome: 'Aura Quântica Espectral', slot: 'efeito', preco: 0, rar: 'lendario', exclusivoConquista: true, secreto: true },
    { id: 'skin_quantico_orbe', nome: 'Orbe Prismático de Fótons', slot: 'pet', preco: 0, rar: 'lendario', exclusivoConquista: true, secreto: true }
  ].forEach(function (sp) {
    TODOS_ITENS[sp.id] = sp;
  });

  /* ==========================================================================
     4. RENDERIZADOR DE ÍCONES INDIVIDUAIS (SEM O PROFESSOR FÓTON!)
     Usado exclusivamente nos cards da Aba 1
     ========================================================================== */
  function iconeAcessorioSVG(id) {
    var mapa = {
      bone_classico: '<defs><pattern id="icBone" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f4c41c"/><rect width="6" height="6" fill="#d62828"/><rect x="6" y="6" width="6" height="6" fill="#d62828"/></pattern></defs><ellipse cx="50" cy="24" rx="5" ry="3" fill="#c81e1e"/><path d="M18 58 C18 36, 30 25, 50 25 C70 25, 82 36, 82 58 Q50 48 18 58 Z" fill="url(#icBone)" stroke="#7f1d1d" stroke-width="2"/><path d="M12 58 Q50 44 88 58 Q88 64 82 65 Q50 54 18 65 Q12 64 12 58 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.8"/>',
      boina_paris: '<path d="M16 56 C16 32, 36 22, 60 26 C80 29, 86 42, 80 56 Q50 48 16 56 Z" fill="#881337" stroke="#fda4af" stroke-width="1.6"/><path d="M48 25 L52 17" stroke="#881337" stroke-width="4" stroke-linecap="round"/><path d="M20 55 Q50 47 78 55" stroke="#4c0519" stroke-width="4" fill="none"/>',
      bone_unesp: '<path d="M18 58 C18 34, 30 24, 50 24 C70 24, 82 34, 82 58 Q50 48 18 58 Z" fill="#005a9e" stroke="#bae6fd" stroke-width="1.8"/><path d="M33 52 C33 34, 39 26, 50 26 C61 26, 67 34, 67 52 Q50 47 33 52 Z" fill="#ffffff"/><path d="M12 58 Q50 44 88 58 Q88 64 82 65 Q50 54 18 65 Q12 64 12 58 Z" fill="#004073" stroke="#bae6fd" stroke-width="1.5"/>' + logoUnespSVG(38, 29, 24, '#0095d9') + '<text x="50" y="50" text-anchor="middle" fill="#005a9e" font-family="sans-serif" font-size="6.4" font-weight="900" letter-spacing="0.6">UNESP</text>',
      cartola_vitoriana: '<path d="M14 68 Q50 78 86 68 Q89 62 78 60 Q50 66 22 60 Q11 62 14 68 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6"/><path d="M25 20 Q50 15 75 20 L71 62 Q50 67 29 62 Z" fill="#273449" stroke="#94a3b8" stroke-width="1.6"/><path d="M33 21 L36 58" stroke="rgba(255,255,255,0.22)" stroke-width="5" stroke-linecap="round"/><path d="M28 53 Q50 58 72 53 L71 62 Q50 67 29 62 Z" fill="#e5a93c"/><rect x="45" y="54" width="10" height="8" rx="1.8" fill="#fef08a" stroke="#92400e" stroke-width="1.2"/>',
      coroa_louros: '<path d="M24 68 C16 48, 22 28, 42 22" fill="none" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round"/><path d="M76 68 C84 48, 78 28, 58 22" fill="none" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round"/><g fill="#fde047"><ellipse cx="22" cy="52" rx="7" ry="4" transform="rotate(-30 22 52)"/><ellipse cx="24" cy="36" rx="7" ry="4" transform="rotate(-10 24 36)"/><ellipse cx="35" cy="24" rx="7" ry="4" transform="rotate(20 35 24)"/><ellipse cx="78" cy="52" rx="7" ry="4" transform="rotate(30 78 52)"/><ellipse cx="76" cy="36" rx="7" ry="4" transform="rotate(10 76 36)"/><ellipse cx="65" cy="24" rx="7" ry="4" transform="rotate(-20 65 24)"/></g><circle cx="50" cy="22" r="5" fill="#fffbeb"/>',
      coroa_solar: '<polygon points="16,64 24,30 38,48 50,18 62,48 76,30 84,64" fill="#fbbf24" stroke="#fffbeb" stroke-width="2" stroke-linejoin="round"/><rect x="16" y="60" width="68" height="10" rx="3" fill="#d97706" stroke="#fde68a" stroke-width="1.5"/><circle cx="50" cy="48" r="5" fill="#38bdf8"/><circle cx="31" cy="54" r="3" fill="#fffbeb"/><circle cx="69" cy="54" r="3" fill="#fffbeb"/>',
      gorro_universitario: '<circle cx="50" cy="21" r="7" fill="#cbd5e1" stroke="#1e3a8a" stroke-width="1.5"/><path d="M20 58 C20 32, 34 23, 50 23 C66 23, 80 32, 80 58 Z" fill="#1e3a8a" stroke="#93c5fd" stroke-width="1.6"/><path d="M36 27 L34 55 M50 24 L50 55 M64 27 L66 55" stroke="#172554" stroke-width="1.6" opacity="0.55"/><rect x="16" y="52" width="68" height="15" rx="6" fill="#172554" stroke="#93c5fd" stroke-width="1.6"/><path d="M28 53 L28 66 M40 53 L40 66 M50 53 L50 66 M60 53 L60 66 M72 53 L72 66" stroke="#3b82f6" stroke-width="1.3" opacity="0.45"/>',
      chapeu_bucket: '<path d="M26 52 L31 28 Q50 23 69 28 L74 52 Z" fill="#d6c3a5" stroke="#8c7355" stroke-width="1.8"/><path d="M12 62 Q50 48 88 62 Q86 70 76 68 Q50 60 24 68 Q14 70 12 62 Z" fill="#c4ae8c" stroke="#8c7355" stroke-width="1.8"/><path d="M27 48 Q50 44 73 48" fill="none" stroke="#57534e" stroke-width="3.2"/>',
      tiara_classica: '<path d="M20 68 C18 34, 34 22, 50 22 C66 22, 82 34, 80 68" fill="none" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/><path d="M22 65 C20 36, 35 25, 50 25 C65 25, 80 36, 78 65" fill="none" stroke="#fca5a5" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="22" r="5" fill="#fbbf24" stroke="#991b1b" stroke-width="1.4"/>',
      capelo_formatura: '<path d="M28 46 L28 64 Q50 72 72 64 L72 46 Z" fill="#1e293b" stroke="#64748b" stroke-width="1.6"/><polygon points="50,24 88,42 50,58 12,42" fill="#0f172a" stroke="#94a3b8" stroke-width="1.8" stroke-linejoin="round"/><circle cx="50" cy="41" r="3.2" fill="#fbbf24"/><path d="M50 41 L74 49 L76 68" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/><polygon points="73,66 79,66 81,77 71,77" fill="#f59e0b" stroke="#fef08a" stroke-width="1"/>',
      chapeu_cauboi: '<path d="M10 58 C18 46, 28 54, 50 54 C72 54, 82 46, 90 58 C84 68, 68 68, 50 66 C32 68, 16 68, 10 58 Z" fill="#78350f" stroke="#d97706" stroke-width="1.8"/><path d="M28 54 L33 27 C38 22, 44 26, 50 29 C56 26, 62 22, 67 27 L72 54 Z" fill="#92400e" stroke="#d97706" stroke-width="1.8" stroke-linejoin="round"/><path d="M29 48 Q50 53 71 48 L72 54 Q50 58 28 54 Z" fill="#451a03"/><rect x="45" y="48" width="10" height="6" rx="1.5" fill="#fbbf24" stroke="#78350f" stroke-width="1"/>',
      capacete_espacial: '<circle cx="50" cy="48" r="35" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.4"/><circle cx="50" cy="48" r="27" fill="#1e293b" stroke="#475569" stroke-width="2"/><circle cx="50" cy="48" r="27" fill="rgba(186,230,253,0.26)"/><path d="M29 40 C33 28, 44 23, 57 25" fill="none" stroke="rgba(255,255,255,0.82)" stroke-width="3.2" stroke-linecap="round"/><path d="M24 73 Q50 84 76 73 L73 81 Q50 90 27 81 Z" fill="#475569" stroke="#cbd5e1" stroke-width="1.8"/><rect x="44" y="78" width="12" height="5" rx="2" fill="#cbd5e1"/><rect x="11" y="41" width="7" height="14" rx="3" fill="#f97316" stroke="#e2e8f0" stroke-width="1.3"/><rect x="82" y="41" width="7" height="14" rx="3" fill="#f97316" stroke="#e2e8f0" stroke-width="1.3"/>',
      lendario_capacete_87: '<path d="M16 62 C16 30, 32 18, 50 18 C68 18, 84 30, 84 62 Q86 68 78 68 Q50 60 22 68 Q14 68 16 62 Z" fill="#4d5d33" stroke="#a3b18a" stroke-width="1.8"/><path d="M18 52 Q50 45 82 52" fill="none" stroke="#344023" stroke-width="4.5"/><path d="M24 64 L32 82 M76 64 L68 82" stroke="#3f4a2c" stroke-width="3" stroke-linecap="round"/><text x="50" y="46" text-anchor="middle" fill="#fef08a" font-family="monospace" font-size="19" font-weight="800" stroke="#1f2915" stroke-width="0.8">87</text>',
      cabelo_calvo: '<ellipse cx="50" cy="52" rx="26" ry="30" fill="#efc09d" stroke="#c88d65" stroke-width="1.6"/><path d="M35 32 Q46 24 58 28" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="3" stroke-linecap="round"/><path d="M23 42 C21 50, 22 60, 26 67 L30 67 C30 58, 31 50, 33 44 Z" fill="#63412c"/><path d="M77 42 C79 50, 78 60, 74 67 L70 67 C70 58, 69 50, 67 44 Z" fill="#63412c"/>',
      cabelo_careca: '<ellipse cx="50" cy="52" rx="26" ry="30" fill="#efc09d" stroke="#c88d65" stroke-width="1.6"/><path d="M34 32 Q45 24 58 28" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="3.4" stroke-linecap="round"/><circle cx="64" cy="31" r="2.2" fill="rgba(255,255,255,0.6)"/>',
      cabelo_militar: '<path d="M24 58 C23 34, 34 22, 50 22 C66 22, 77 34, 76 58 C71 46, 63 39, 50 39 C37 39, 29 46, 24 58 Z" fill="#3d281e" stroke="#8b5e3c" stroke-width="1.2"/>',
      cabelo_fem_padrao: '<path d="M20 82 C14 60, 16 24, 50 16 C84 24, 86 60, 80 82 C72 86, 66 78, 66 64 L66 42 L34 42 L34 64 C34 78, 28 86, 20 82 Z" fill="#3e2723"/><path d="M22 58 C22 28, 34 18, 50 18 C66 18, 78 28, 78 58 C72 44, 62 36, 54 34 C46 42, 34 46, 22 58 Z" fill="#54362a" stroke="#7b513e" stroke-width="1.2"/><path d="M30 28 Q50 18 70 28" fill="none" stroke="#8d5e46" stroke-width="2.2" stroke-linecap="round"/>',
      cabelo_curto_social: '<path d="M22 60 C20 34, 34 22, 52 22 C70 22, 80 34, 78 60 C72 48, 62 42, 46 42 C34 42, 26 48, 22 60 Z" fill="#2d221c" stroke="#78716c" stroke-width="1.3"/><path d="M36 28 Q54 24 70 36" fill="none" stroke="#57534e" stroke-width="2" stroke-linecap="round"/><line x1="34" y1="28" x2="30" y2="44" stroke="#a8a29e" stroke-width="1.4"/>',
      cabelo_topete_classico: '<path d="M22 62 C18 42, 24 24, 42 20 C56 16, 74 22, 78 36 C82 46, 80 56, 76 62 C68 48, 56 42, 42 44 C32 46, 26 52, 22 62 Z" fill="#3f2a1d" stroke="#92400e" stroke-width="1.4"/><path d="M32 32 Q50 20 68 30" fill="none" stroke="#78350f" stroke-width="2.4" stroke-linecap="round"/>',
      cabelo_cacheado_masc: '<g fill="#291d16" stroke="#78716c" stroke-width="1.1"><circle cx="34" cy="34" r="11"/><circle cx="48" cy="28" r="12"/><circle cx="63" cy="33" r="11"/><circle cx="27" cy="46" r="9"/><circle cx="73" cy="46" r="9"/><circle cx="40" cy="42" r="10"/><circle cx="58" cy="42" r="10"/></g><path d="M24 58 C24 48, 30 44, 34 48 L30 62 Z M76 58 C76 48, 70 44, 66 48 L70 62 Z" fill="#1c1410"/>',
      cabelo_franja_reta: '<path d="M22 78 C20 48, 24 20, 50 18 C76 20, 80 48, 78 78 L68 78 L68 44 L32 44 L32 78 Z" fill="#3d281e"/><path d="M24 44 C26 24, 36 18, 50 18 C64 18, 74 24, 76 44 Z" fill="#63412c"/><line x1="25" y1="43" x2="75" y2="43" stroke="#8b5e3c" stroke-width="1.5"/>',
      cabelo_longo_ondulado: '<path d="M24 80 C16 70, 26 60, 18 48 C14 34, 26 18, 50 16 C74 18, 86 34, 82 48 C74 60, 84 70, 76 80 C68 74, 68 44, 50 38 C32 44, 32 74, 24 80 Z" fill="#5c3a21" stroke="#a16207" stroke-width="1.5"/><path d="M22 46 Q29 54 22 64 Q29 72 24 78 M78 46 Q71 54 78 64 Q71 72 76 78" fill="none" stroke="#c58f65" stroke-width="1.8" stroke-linecap="round"/>',
      cabelo_coque_elegante: '<circle cx="50" cy="22" r="14" fill="#3b2618" stroke="#78350f" stroke-width="1.6"/><path d="M22 60 C22 36, 34 28, 50 28 C66 28, 78 36, 78 60 C70 46, 62 42, 50 42 C38 42, 30 46, 22 60 Z" fill="#4a3020"/><line x1="32" y1="19" x2="68" y2="25" stroke="#1e293b" stroke-width="4.4" stroke-linecap="round"/><line x1="32" y1="19" x2="68" y2="25" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="19" r="2.6" fill="#fde047" stroke="#1e293b" stroke-width="1"/><circle cx="68" cy="25" r="2.6" fill="#fde047" stroke="#1e293b" stroke-width="1"/>',
      cabelo_chanel: '<path d="M22 68 C18 42, 26 20, 50 18 C74 20, 82 42, 78 68 C72 64, 70 44, 50 38 C34 40, 28 62, 22 68 Z" fill="#271c19" stroke="#64748b" stroke-width="1.3"/><path d="M28 38 Q48 26 68 38" stroke="#57534e" stroke-width="2" fill="none"/>',
      cabelo_cacheado_longo: '<g fill="#3d281e" stroke="#8b5e3c" stroke-width="1"><circle cx="24" cy="48" r="11"/><circle cx="22" cy="64" r="10.5"/><circle cx="25" cy="78" r="9.5"/><circle cx="76" cy="48" r="11"/><circle cx="78" cy="64" r="10.5"/><circle cx="75" cy="78" r="9.5"/><circle cx="34" cy="30" r="12"/><circle cx="50" cy="24" r="13"/><circle cx="66" cy="30" r="12"/></g>',
      cabelo_undercut: '<path d="M24 62 L24 44 C24 30, 36 20, 56 20 C72 20, 80 30, 76 46 L76 62 L70 60 L70 44 C56 38, 40 38, 30 46 L30 60 Z" fill="#1e1b18" stroke="#64748b" stroke-width="1.3"/><path d="M30 34 C38 22, 62 20, 74 32 C62 30, 44 32, 30 34 Z" fill="#332d28"/>',
      cabelo_coque_samurai: '<circle cx="50" cy="22" r="12" fill="#231a15" stroke="#78716c" stroke-width="1.4"/><path d="M41 28 Q50 32 59 28" fill="none" stroke="#1e293b" stroke-width="4.4" stroke-linecap="round"/><path d="M41 28 Q50 32 59 28" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/><path d="M24 60 C24 36, 36 28, 50 28 C64 28, 76 36, 76 60 C68 48, 60 44, 50 44 C40 44, 32 48, 24 60 Z" fill="#2c211b"/>',
      cabelo_afro: '<g fill="#231915" stroke="#57534e" stroke-width="1.2"><circle cx="30" cy="38" r="16"/><circle cx="70" cy="38" r="16"/><circle cx="50" cy="26" r="18"/><circle cx="24" cy="54" r="13"/><circle cx="76" cy="54" r="13"/></g>',
      cabelo_trancas: '<path d="M20 52 C20 26, 34 16, 50 16 C66 16, 80 26, 80 52 C74 44, 64 36, 50 36 C36 36, 26 44, 20 52 Z" fill="#eab308" stroke="#a16207" stroke-width="1.4"/><path d="M50 16 L50 36" stroke="#a16207" stroke-width="1.5"/><g fill="#eab308" stroke="#a16207" stroke-width="1.3"><path d="M20 48 C18 56, 28 58, 29 50 Z"/><path d="M20 56 C18 64, 28 66, 29 58 Z"/><path d="M21 64 C19 72, 28 74, 29 66 Z"/><path d="M80 48 C82 56, 72 58, 71 50 Z"/><path d="M80 56 C82 64, 72 66, 71 58 Z"/><path d="M79 64 C81 72, 72 74, 71 66 Z"/></g><rect x="20" y="72" width="9" height="4" rx="2" fill="#38bdf8"/><rect x="71" y="72" width="9" height="4" rx="2" fill="#38bdf8"/><polygon points="21,76 28,76 24.5,84" fill="#facc15"/><polygon points="72,76 79,76 75.5,84" fill="#facc15"/>',
      cabelo_punk_azul: '<path d="M22 66 C20 48, 26 36, 36 34 C32 22, 46 14, 58 18 C52 24, 58 26, 72 22 C66 32, 74 36, 80 46 C82 56, 78 64, 74 66 C66 52, 58 46, 50 48 C40 46, 30 54, 22 66 Z" fill="#06b6d4" stroke="#a5f3fc" stroke-width="1.6" stroke-linejoin="round"/><path d="M36 40 Q48 24 62 28" fill="none" stroke="#cffafe" stroke-width="2.2" stroke-linecap="round"/><polyline points="20,30 27,25 24,33" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/><polyline points="78,24 84,18 81,27" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>',

      oculos_classico: '<rect x="14" y="38" width="30" height="22" rx="6" fill="rgba(186,230,253,0.22)" stroke="#94a3b8" stroke-width="3"/><rect x="56" y="38" width="30" height="22" rx="6" fill="rgba(186,230,253,0.22)" stroke="#94a3b8" stroke-width="3"/><path d="M44 48 Q50 43 56 48" stroke="#94a3b8" stroke-width="3" fill="none"/>',
      oculos_redondo: '<circle cx="30" cy="48" r="15" fill="rgba(254,240,138,0.16)" stroke="#fbbf24" stroke-width="3"/><circle cx="70" cy="48" r="15" fill="rgba(254,240,138,0.16)" stroke="#fbbf24" stroke-width="3"/><line x1="45" y1="48" x2="55" y2="48" stroke="#fbbf24" stroke-width="3"/>',
      oculos_gatinho: '<path d="M12 40 L44 44 C44 58, 32 62, 22 58 C14 55, 12 46, 12 40 Z" fill="rgba(244,63,94,0.18)" stroke="#fb7185" stroke-width="3"/><path d="M88 40 L56 44 C56 58, 68 62, 78 58 C86 55, 88 46, 88 40 Z" fill="rgba(244,63,94,0.18)" stroke="#fb7185" stroke-width="3"/><line x1="44" y1="46" x2="56" y2="46" stroke="#fb7185" stroke-width="2.6"/>',
      oculos_tartaruga: '<rect x="13" y="37" width="31" height="24" rx="6" fill="rgba(254,243,199,0.16)" stroke="#92400e" stroke-width="3.8"/><rect x="56" y="37" width="31" height="24" rx="6" fill="rgba(254,243,199,0.16)" stroke="#92400e" stroke-width="3.8"/><path d="M44 47 Q50 43 56 47" stroke="#92400e" stroke-width="3.2" fill="none"/><line x1="18" y1="42" x2="26" y2="42" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/><line x1="61" y1="42" x2="69" y2="42" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>',
      oculos_sol: '<path d="M12 38 L45 38 L42 58 C40 62, 18 62, 15 58 Z" fill="#0f172a" stroke="#334155" stroke-width="3" stroke-linejoin="round"/><path d="M55 38 L88 38 L85 58 C82 62, 60 62, 58 58 Z" fill="#0f172a" stroke="#334155" stroke-width="3" stroke-linejoin="round"/><line x1="45" y1="42" x2="55" y2="42" stroke="#334155" stroke-width="3.2"/><line x1="18" y1="44" x2="28" y2="53" stroke="rgba(255,255,255,0.45)" stroke-width="2.6" stroke-linecap="round"/><line x1="61" y1="44" x2="71" y2="53" stroke="rgba(255,255,255,0.45)" stroke-width="2.6" stroke-linecap="round"/>',
      oculos_aviador: '<path d="M14 40 Q30 37 45 41 L43 56 C40 64, 20 65, 16 55 Z" fill="rgba(15,23,42,0.88)" stroke="#eab308" stroke-width="2.4"/><path d="M55 41 Q70 37 86 40 L84 55 C80 65, 60 64, 57 56 Z" fill="rgba(15,23,42,0.88)" stroke="#eab308" stroke-width="2.4"/><line x1="43" y1="40" x2="57" y2="40" stroke="#eab308" stroke-width="2"/><line x1="45" y1="45" x2="55" y2="45" stroke="#eab308" stroke-width="2"/><line x1="21" y1="45" x2="29" y2="54" stroke="rgba(253,224,71,0.45)" stroke-width="2.2" stroke-linecap="round"/><line x1="64" y1="45" x2="72" y2="54" stroke="rgba(253,224,71,0.45)" stroke-width="2.2" stroke-linecap="round"/>',
      oculos_lab: '<rect x="14" y="34" width="72" height="30" rx="12" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="3.2"/><path d="M42 64 Q50 52 58 64" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2"/><line x1="22" y1="42" x2="36" y2="42" stroke="#e0f2fe" stroke-width="2.4" stroke-linecap="round"/>',
      monoculo_dourado: '<circle cx="56" cy="46" r="18" fill="rgba(254,240,138,0.18)" stroke="#f59e0b" stroke-width="3.4"/><path d="M48 38 Q56 32 64 38" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="2" stroke-linecap="round"/><path d="M74 46 C82 54, 80 72, 74 84" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="3 2.5"/>',
      visor_holografico: '<path d="M12 42 L88 42 L80 62 L20 62 Z" fill="rgba(168,85,247,0.34)" stroke="#c084fc" stroke-width="2.5"/><path d="M22 52 Q36 44 50 52 T78 52" fill="none" stroke="#38bdf8" stroke-width="2.4"/>',
      mascara_gases: '<path d="M24 34 C24 24, 76 24, 76 34 L74 64 C72 74, 62 78, 50 78 C38 78, 28 74, 26 64 Z" fill="#334155" stroke="#94a3b8" stroke-width="2"/><circle cx="37" cy="44" r="10" fill="#0f172a" stroke="#cbd5e1" stroke-width="2.4"/><circle cx="63" cy="44" r="10" fill="#0f172a" stroke="#cbd5e1" stroke-width="2.4"/><circle cx="34" cy="41" r="2.4" fill="#38bdf8" opacity="0.7"/><circle cx="60" cy="41" r="2.4" fill="#38bdf8" opacity="0.7"/><circle cx="50" cy="65" r="9" fill="#1e293b" stroke="#facc15" stroke-width="1.8"/><rect x="12" y="54" width="14" height="18" rx="4" fill="#1e293b" stroke="#facc15" stroke-width="1.8"/><rect x="74" y="54" width="14" height="18" rx="4" fill="#1e293b" stroke="#facc15" stroke-width="1.8"/>',
      oculos_ar: '<path d="M12 38 L88 38 L84 58 L56 58 L50 51 L44 58 L16 58 Z" fill="rgba(15,23,42,0.82)" stroke="#38bdf8" stroke-width="2.4" stroke-linejoin="round"/><circle cx="31" cy="48" r="6" fill="none" stroke="#34d399" stroke-width="1.6" stroke-dasharray="3 2"/><line x1="62" y1="45" x2="76" y2="45" stroke="#38bdf8" stroke-width="2"/><line x1="62" y1="51" x2="72" y2="51" stroke="#34d399" stroke-width="2"/>',

      olhos_masc_1: '<ellipse cx="31" cy="50" rx="14" ry="9.5" fill="#f8fafc" stroke="#334155" stroke-width="1.8"/><circle cx="31" cy="50" r="6.8" fill="#38bdf8"/><circle cx="31" cy="50" r="3.3" fill="#0f172a"/><circle cx="33.5" cy="47.5" r="1.7" fill="#fff"/><ellipse cx="69" cy="50" rx="14" ry="9.5" fill="#f8fafc" stroke="#334155" stroke-width="1.8"/><circle cx="69" cy="50" r="6.8" fill="#38bdf8"/><circle cx="69" cy="50" r="3.3" fill="#0f172a"/><circle cx="71.5" cy="47.5" r="1.7" fill="#fff"/>',
      olhos_masc_2: '<ellipse cx="31" cy="50" rx="14" ry="9.5" fill="#f8fafc" stroke="#334155" stroke-width="1.8"/><circle cx="31" cy="50" r="6.8" fill="#10b981"/><circle cx="31" cy="50" r="3.3" fill="#0f172a"/><circle cx="33.5" cy="47.5" r="1.7" fill="#fff"/><ellipse cx="69" cy="50" rx="14" ry="9.5" fill="#f8fafc" stroke="#334155" stroke-width="1.8"/><circle cx="69" cy="50" r="6.8" fill="#10b981"/><circle cx="69" cy="50" r="3.3" fill="#0f172a"/><circle cx="71.5" cy="47.5" r="1.7" fill="#fff"/>',
      olhos_masc_3: '<ellipse cx="31" cy="50" rx="14" ry="9.5" fill="#f8fafc" stroke="#334155" stroke-width="1.8"/><circle cx="31" cy="50" r="6.8" fill="#92400e"/><circle cx="31" cy="50" r="3.3" fill="#1c1917"/><circle cx="33.5" cy="47.5" r="1.7" fill="#fff"/><ellipse cx="69" cy="50" rx="14" ry="9.5" fill="#f8fafc" stroke="#334155" stroke-width="1.8"/><circle cx="69" cy="50" r="6.8" fill="#92400e"/><circle cx="69" cy="50" r="3.3" fill="#1c1917"/><circle cx="71.5" cy="47.5" r="1.7" fill="#fff"/>',
      olhos_masc_4: '<path d="M16 37 L44 41 M56 41 L84 37" stroke="#cbd5e1" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="31" cy="52" rx="13" ry="8" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2"/><circle cx="31" cy="52" r="6.2" fill="#2563eb"/><circle cx="31" cy="52" r="3" fill="#0f172a"/><circle cx="33" cy="50" r="1.5" fill="#fff"/><ellipse cx="69" cy="52" rx="13" ry="8" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2"/><circle cx="69" cy="52" r="6.2" fill="#2563eb"/><circle cx="69" cy="52" r="3" fill="#0f172a"/><circle cx="71" cy="50" r="1.5" fill="#fff"/>',
      olhos_masc_5: '<path d="M16 37 L44 41 M56 41 L84 37" stroke="#cbd5e1" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="31" cy="52" rx="13" ry="8" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2"/><circle cx="31" cy="52" r="6.2" fill="#15803d"/><circle cx="31" cy="52" r="3" fill="#0f172a"/><circle cx="33" cy="50" r="1.5" fill="#fff"/><ellipse cx="69" cy="52" rx="13" ry="8" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2"/><circle cx="69" cy="52" r="6.2" fill="#15803d"/><circle cx="69" cy="52" r="3" fill="#0f172a"/><circle cx="71" cy="50" r="1.5" fill="#fff"/>',
      olhos_masc_6: '<path d="M16 37 L44 41 M56 41 L84 37" stroke="#cbd5e1" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="31" cy="52" rx="13" ry="8" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2"/><circle cx="31" cy="52" r="6.2" fill="#d97706"/><circle cx="31" cy="52" r="3" fill="#1c1917"/><circle cx="33" cy="50" r="1.5" fill="#fff"/><ellipse cx="69" cy="52" rx="13" ry="8" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2"/><circle cx="69" cy="52" r="6.2" fill="#d97706"/><circle cx="69" cy="52" r="3" fill="#1c1917"/><circle cx="71" cy="50" r="1.5" fill="#fff"/>',
      olhos_fem_1: '<ellipse cx="31" cy="52" rx="13.5" ry="10" fill="#f8fafc" stroke="#0f172a" stroke-width="1.9"/><circle cx="31" cy="52" r="7" fill="#0284c7"/><circle cx="31" cy="52" r="3.4" fill="#0f172a"/><circle cx="33.5" cy="49.5" r="1.8" fill="#fff"/><path d="M18 46 L13 41 M23 43 L20 38 M29 42 L28 37" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="69" cy="52" rx="13.5" ry="10" fill="#f8fafc" stroke="#0f172a" stroke-width="1.9"/><circle cx="69" cy="52" r="7" fill="#0284c7"/><circle cx="69" cy="52" r="3.4" fill="#0f172a"/><circle cx="71.5" cy="49.5" r="1.8" fill="#fff"/><path d="M82 46 L87 41 M77 43 L80 38 M71 42 L72 37" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/>',
      olhos_fem_2: '<ellipse cx="31" cy="52" rx="13.5" ry="10" fill="#f8fafc" stroke="#0f172a" stroke-width="1.9"/><circle cx="31" cy="52" r="7" fill="#059669"/><circle cx="31" cy="52" r="3.4" fill="#0f172a"/><circle cx="33.5" cy="49.5" r="1.8" fill="#fff"/><path d="M18 46 L13 41 M23 43 L20 38 M29 42 L28 37" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="69" cy="52" rx="13.5" ry="10" fill="#f8fafc" stroke="#0f172a" stroke-width="1.9"/><circle cx="69" cy="52" r="7" fill="#059669"/><circle cx="69" cy="52" r="3.4" fill="#0f172a"/><circle cx="71.5" cy="49.5" r="1.8" fill="#fff"/><path d="M82 46 L87 41 M77 43 L80 38 M71 42 L72 37" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/>',
      olhos_fem_3: '<ellipse cx="31" cy="52" rx="13.5" ry="10" fill="#f8fafc" stroke="#0f172a" stroke-width="1.9"/><circle cx="31" cy="52" r="7" fill="#b45309"/><circle cx="31" cy="52" r="3.4" fill="#1c1917"/><circle cx="33.5" cy="49.5" r="1.8" fill="#fff"/><path d="M18 46 L13 41 M23 43 L20 38 M29 42 L28 37" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="69" cy="52" rx="13.5" ry="10" fill="#f8fafc" stroke="#0f172a" stroke-width="1.9"/><circle cx="69" cy="52" r="7" fill="#b45309"/><circle cx="69" cy="52" r="3.4" fill="#1c1917"/><circle cx="71.5" cy="49.5" r="1.8" fill="#fff"/><path d="M82 46 L87 41 M77 43 L80 38 M71 42 L72 37" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/>',
      olhos_fem_4: '<path d="M15 39 Q30 37 44 43 M56 43 Q70 37 85 39" fill="none" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="31" cy="53" rx="13.5" ry="8.5" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/><circle cx="31" cy="53" r="6.4" fill="#0284c7"/><circle cx="31" cy="53" r="3" fill="#0f172a"/><circle cx="33.2" cy="50.8" r="1.6" fill="#fff"/><path d="M17 48 L12 43 M22 45 L19 40" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/><ellipse cx="69" cy="53" rx="13.5" ry="8.5" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/><circle cx="69" cy="53" r="6.4" fill="#0284c7"/><circle cx="69" cy="53" r="3" fill="#0f172a"/><circle cx="71.2" cy="50.8" r="1.6" fill="#fff"/><path d="M83 48 L88 43 M78 45 L81 40" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>',
      olhos_fem_5: '<path d="M15 39 Q30 37 44 43 M56 43 Q70 37 85 39" fill="none" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="31" cy="53" rx="13.5" ry="8.5" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/><circle cx="31" cy="53" r="6.4" fill="#9333ea"/><circle cx="31" cy="53" r="3" fill="#1e1b4b"/><circle cx="33.2" cy="50.8" r="1.6" fill="#fff"/><path d="M17 48 L12 43 M22 45 L19 40" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/><ellipse cx="69" cy="53" rx="13.5" ry="8.5" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/><circle cx="69" cy="53" r="6.4" fill="#9333ea"/><circle cx="69" cy="53" r="3" fill="#1e1b4b"/><circle cx="71.2" cy="50.8" r="1.6" fill="#fff"/><path d="M83 48 L88 43 M78 45 L81 40" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>',
      olhos_fem_6: '<path d="M15 39 Q30 37 44 43 M56 43 Q70 37 85 39" fill="none" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="31" cy="53" rx="13.5" ry="8.5" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/><circle cx="31" cy="53" r="6.4" fill="#d97706"/><circle cx="31" cy="53" r="3" fill="#1c1917"/><circle cx="33.2" cy="50.8" r="1.6" fill="#fff"/><path d="M17 48 L12 43 M22 45 L19 40" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/><ellipse cx="69" cy="53" rx="13.5" ry="8.5" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/><circle cx="69" cy="53" r="6.4" fill="#d97706"/><circle cx="69" cy="53" r="3" fill="#1c1917"/><circle cx="71.2" cy="50.8" r="1.6" fill="#fff"/><path d="M83 48 L88 43 M78 45 L81 40" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>',

      bigode_enrolado: '<path d="M50 48 C40 36, 22 40, 14 50 C10 55, 18 62, 24 54 C32 58, 44 56, 50 52 C56 56, 68 58, 76 54 C82 62, 90 55, 86 50 C78 40, 60 36, 50 48 Z" fill="#52463d" stroke="#a8a29e" stroke-width="1.3"/>',
      bigode_classico: '<path d="M16 58 C22 42, 38 40, 50 45 C62 40, 78 42, 84 58 C73 56, 61 55, 50 54 C39 55, 27 56, 16 58 Z" fill="#52463d" stroke="#a8a29e" stroke-width="1.3"/>',
      bigode_fino: '<path d="M18 55 Q34 43 50 49 Q66 43 82 55 Q66 50 50 53 Q34 50 18 55 Z" fill="#52463d" stroke="#a8a29e" stroke-width="1.2"/>',
      barba_por_fazer: '<path d="M22 36 C22 62, 35 76, 50 78 C65 76, 78 62, 78 36 C72 44, 65 49, 59 50 C59 60, 55 64, 50 64 C45 64, 41 60, 41 50 C35 49, 28 44, 22 36 Z" fill="#6b7280" opacity="0.55" stroke="#cbd5e1" stroke-width="1.3" stroke-dasharray="3 2"/><path d="M36 47 C40 43, 46 42, 50 44 C54 42, 60 43, 64 47" fill="none" stroke="#94a3b8" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/>',
      barba_curta: '<path d="M21 35 C21 62, 35 76, 50 78 C65 76, 79 62, 79 35 C73 43, 66 48, 60 50 C60 60, 56 64, 50 64 C44 64, 40 60, 40 50 C34 48, 27 43, 21 35 Z" fill="#52463d" stroke="#a8a29e" stroke-width="1.4"/><path d="M34 48 C38 42, 46 41, 50 43 C54 41, 62 42, 66 48 C60 47, 55 47, 50 46.5 C45 47, 40 47, 34 48 Z" fill="#6b5b4f" stroke="#a8a29e" stroke-width="1"/>',
      barba_cavanhaque: '<path d="M33 44 C31 64, 39 78, 50 80 C61 78, 69 64, 67 44 L61 46 C60 59, 56 64, 50 64 C44 64, 40 59, 39 46 Z" fill="#52463d" stroke="#a8a29e" stroke-width="1.4"/><path d="M33 45 C37 38, 45 37, 50 40 C55 37, 63 38, 67 45 C61 44, 55 44, 50 43.5 C45 44, 39 44, 33 45 Z" fill="#6b5b4f" stroke="#a8a29e" stroke-width="1"/>',
      barba_queixo: '<path d="M32 58 C36 70, 43 75, 50 77 C57 75, 64 70, 68 58 C62 62, 56 64, 50 64 C44 64, 38 62, 32 58 Z" fill="#52463d" stroke="#a8a29e" stroke-width="1.4"/><path d="M46 48 Q50 51 54 48 L53 58 L47 58 Z" fill="#52463d" stroke="#a8a29e" stroke-width="1"/>',
      barba_academica: '<path d="M19 32 C19 64, 34 80, 50 82 C66 80, 81 64, 81 32 C74 42, 67 47, 61 49 C61 60, 56 65, 50 65 C44 65, 39 60, 39 49 C33 47, 26 42, 19 32 Z" fill="#52463d" stroke="#cbd5e1" stroke-width="1.4"/><path d="M32 48 C36 40, 45 39, 50 42 C55 39, 64 40, 68 48 C62 46.5, 56 46.5, 50 46 C44 46.5, 38 46.5, 32 48 Z" fill="#6b5b4f" stroke="#cbd5e1" stroke-width="1"/>',
      barba_longa: '<path d="M18 26 C16 64, 32 86, 50 90 C68 86, 84 64, 82 26 C75 36, 68 42, 61 44 C61 55, 56 60, 50 60 C44 60, 39 55, 39 44 C32 42, 25 36, 18 26 Z" fill="#52463d" stroke="#cbd5e1" stroke-width="1.4"/><path d="M32 43 C36 35, 45 34, 50 37 C55 34, 64 35, 68 43 C62 41.5, 56 41.5, 50 41 C44 41.5, 38 41.5, 32 43 Z" fill="#6b5b4f" stroke="#cbd5e1" stroke-width="1"/><path d="M39 70 Q50 76 61 70 M43 79 Q50 83 57 79" fill="none" stroke="#a8a29e" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>',
      maquiagem_suave: '<circle cx="28" cy="48" r="12" fill="#fb7185" opacity="0.45"/><circle cx="72" cy="48" r="12" fill="#fb7185" opacity="0.45"/><path d="M36 62 Q43 56 50 60 Q57 56 64 62 Q50 74 36 62 Z" fill="#e11d48" stroke="#fda4af" stroke-width="1.3"/>',
      delineado_cosmico: '<path d="M16 52 Q30 38 44 52" fill="none" stroke="#f8fafc" stroke-width="3.5" stroke-linecap="round"/><path d="M12 46 L20 50" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/><path d="M56 52 Q70 38 84 52" fill="none" stroke="#f8fafc" stroke-width="3.5" stroke-linecap="round"/><path d="M88 46 L80 50" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/><circle cx="26" cy="36" r="2.5" fill="#fde047"/><circle cx="74" cy="36" r="2.5" fill="#fde047"/>',
      sardas_estelares: '<g fill="#fbbf24"><circle cx="24" cy="48" r="3"/><circle cx="34" cy="44" r="2.2"/><circle cx="30" cy="56" r="2.5"/><circle cx="76" cy="48" r="3"/><circle cx="66" cy="44" r="2.2"/><circle cx="70" cy="56" r="2.5"/><path d="M50 32 L52 38 L58 40 L52 42 L50 48 L48 42 L42 40 L48 38 Z"/></g>',
      sombra_galaxia: '<ellipse cx="30" cy="48" rx="16" ry="10" fill="#a855f7" opacity="0.65"/><ellipse cx="70" cy="48" rx="16" ry="10" fill="#a855f7" opacity="0.65"/><circle cx="26" cy="45" r="2" fill="#fff"/><circle cx="74" cy="45" r="2" fill="#fff"/><circle cx="35" cy="50" r="1.5" fill="#38bdf8"/><circle cx="65" cy="50" r="1.5" fill="#38bdf8"/>',

      gravata_borboleta: '<polygon points="18,32 50,48 18,64" fill="#e5a93c" stroke="#fef08a" stroke-width="1.5"/><polygon points="82,32 50,48 82,64" fill="#e5a93c" stroke="#fef08a" stroke-width="1.5"/><circle cx="50" cy="48" r="8" fill="#f6e0a8" stroke="#b45309" stroke-width="1.6"/>',
      gravata_vermelha: '<polygon points="42,20 58,20 54,32 46,32" fill="#991b1b"/><polygon points="46,32 54,32 60,72 50,82 40,72" fill="#dc2626" stroke="#fca5a5" stroke-width="1.3"/>',
      lenco_seda: '<path d="M22 34 Q50 46 78 34 L72 54 Q50 64 28 54 Z" fill="#1e3a8a" stroke="#93c5fd" stroke-width="1.6"/><path d="M54 54 L66 78 L52 74 L46 56 Z" fill="#2563eb"/><circle cx="50" cy="52" r="5" fill="#fbbf24"/>',
      colar_perolas: '<path d="M22 36 Q50 68 78 36" fill="none" stroke="#cbd5e1" stroke-width="1.5"/><g fill="#f8fafc" stroke="#94a3b8" stroke-width="1"><circle cx="26" cy="42" r="4.5"/><circle cx="34" cy="50" r="4.8"/><circle cx="44" cy="55" r="5"/><circle cx="56" cy="55" r="5"/><circle cx="66" cy="50" r="4.8"/><circle cx="74" cy="42" r="4.5"/></g>',
      cracha_unesp: '<path d="M28 8 L46 38 L54 38 L72 8" fill="none" stroke="#005a9e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><rect x="45" y="35" width="10" height="8" rx="2" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/><rect x="30" y="42" width="40" height="46" rx="5" fill="#ffffff" stroke="#0095d9" stroke-width="2"/><rect x="31" y="43" width="38" height="11" rx="3" fill="#005a9e"/>' + logoUnespSVG(37, 57, 26, '#0095d9') + '<text x="50" y="83" text-anchor="middle" fill="#005a9e" font-family="sans-serif" font-size="7.8" font-weight="900" letter-spacing="0.7">UNESP</text>',
      cachecol_listrado: '<path d="M54 44 L72 44 L76 80 L56 80 Z" fill="#7f1d1d" stroke="#fca5a5" stroke-width="1.4"/><line x1="55" y1="59" x2="74" y2="59" stroke="#fbbf24" stroke-width="4"/><line x1="56" y1="70" x2="75" y2="70" stroke="#fbbf24" stroke-width="3.5"/><path d="M16 30 Q50 42 84 30 C87 38, 85 48, 79 51 Q50 61 21 51 C15 48, 13 38, 16 30 Z" fill="#991b1b" stroke="#fca5a5" stroke-width="1.6"/><path d="M31 35 L30 53 M50 37 L50 56 M69 35 L70 53" stroke="#fbbf24" stroke-width="4.2" stroke-linecap="round"/>',
      fone_pescoco: '<path d="M24 62 C22 30, 36 22, 50 22 C64 22, 78 30, 76 62" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round"/><rect x="16" y="52" width="15" height="24" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><rect x="69" y="52" width="15" height="24" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><line x1="23" y1="58" x2="23" y2="70" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/><line x1="77" y1="58" x2="77" y2="70" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>',
      medalha_olimpiada: '<path d="M24 12 L46 44 L54 44 L76 12" fill="none" stroke="#1d4ed8" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M28 12 L48 42 L52 42 L72 12" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="62" r="20" fill="#eab308" stroke="#fef08a" stroke-width="2.4"/><circle cx="50" cy="62" r="14" fill="none" stroke="#b45309" stroke-width="1.6"/><polygon points="50,52 53,59 60,59 54,64 56,71 50,67 44,71 46,64 40,59 47,59" fill="#fffbeb"/>',
      pingente_unesp: '<path d="M22 10 C30 24, 42 32, 50 34 C58 32, 70 24, 78 10" fill="none" stroke="#cbd5e1" stroke-width="2.8" stroke-linecap="round"/><rect x="47" y="31" width="6" height="8" rx="2.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.3"/><circle cx="50" cy="60" r="22" fill="#ffffff" stroke="#0095d9" stroke-width="3"/>' + logoUnespSVG(35, 44, 30, '#0095d9') + '<text x="50" y="75" text-anchor="middle" fill="#005a9e" font-family="sans-serif" font-size="8" font-weight="900" letter-spacing="0.8">UNESP</text>',
      amuleto_atomo: '<path d="M22 10 C30 25, 42 35, 50 38 C58 35, 70 25, 78 10" fill="none" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/><rect x="47.5" y="35" width="5" height="8" rx="2.2" fill="#fde047" stroke="#92400e" stroke-width="1.2"/><circle cx="50" cy="60" r="19" fill="rgba(15,23,42,0.75)" stroke="#fbbf24" stroke-width="2.4"/><ellipse cx="50" cy="60" rx="15" ry="6" fill="none" stroke="#38bdf8" stroke-width="2" transform="rotate(-28 50 60)"/><ellipse cx="50" cy="60" rx="15" ry="6" fill="none" stroke="#fde047" stroke-width="2" transform="rotate(28 50 60)"/><circle cx="50" cy="60" r="4.5" fill="#fffbeb"/>',

      jaleco_classico: '<path d="M22 82 L26 26 L42 20 L50 38 L58 20 L74 26 L78 82 Z" fill="#f1efe9" stroke="#cbd5e1" stroke-width="1.8"/><polygon points="42,20 58,20 50,42" fill="#14539a"/><circle cx="64" cy="46" r="4" fill="none" stroke="#14539a" stroke-width="1.6"/>',
      camiseta_fisica: '<path d="M16 42 L26 24 L40 20 Q50 28 60 20 L74 24 L84 42 L74 48 L70 38 L70 82 L30 82 L30 38 L26 48 Z" fill="#1e293b" stroke="#64748b" stroke-width="1.8"/><text x="50" y="58" text-anchor="middle" fill="#38bdf8" font-family="monospace" font-size="11" font-weight="800">E=mc²</text>',
      sueter_universitario: '<path d="M22 82 L26 26 L40 20 L50 38 L60 20 L74 26 L78 82 Z" fill="#14532d" stroke="#86efac" stroke-width="1.6"/><polygon points="41,20 59,20 50,36" fill="#f8fafc"/><path d="M41 20 L50 38 L59 20" fill="none" stroke="#dcfce7" stroke-width="2.2"/><line x1="24" y1="74" x2="76" y2="74" stroke="#052e16" stroke-width="3"/>',
      sueter_gola_alta: '<path d="M22 82 L26 28 L40 22 L60 22 L74 28 L78 82 Z" fill="#475569" stroke="#cbd5e1" stroke-width="1.6"/><rect x="39" y="15" width="22" height="13" rx="4" fill="#334155" stroke="#cbd5e1" stroke-width="1.5"/><path d="M34 32 L34 78 M50 30 L50 78 M66 32 L66 78" stroke="#334155" stroke-width="1.8" opacity="0.55"/>',
      camisa_polo_academica: '<path d="M18 44 L26 24 L40 20 L60 20 L74 24 L82 44 L73 48 L70 40 L70 82 L30 82 L30 40 L27 48 Z" fill="#0f766e" stroke="#5eead4" stroke-width="1.6"/><polygon points="40,20 50,32 36,30" fill="#115e59" stroke="#99f6e4" stroke-width="1.2"/><polygon points="60,20 50,32 64,30" fill="#115e59" stroke="#99f6e4" stroke-width="1.2"/><line x1="50" y1="32" x2="50" y2="46" stroke="#042f2e" stroke-width="2"/><circle cx="50" cy="38" r="1.6" fill="#f8fafc"/><circle cx="50" cy="44" r="1.6" fill="#f8fafc"/>',
      camiseta_polo_vermelha: '<path d="M18 44 L26 24 L40 20 L60 20 L74 24 L82 44 L73 48 L70 40 L70 82 L30 82 L30 40 L27 48 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="1.6"/><polygon points="40,20 50,32 36,30" fill="#991b1b" stroke="#fecaca" stroke-width="1.2"/><polygon points="60,20 50,32 64,30" fill="#991b1b" stroke="#fecaca" stroke-width="1.2"/><line x1="50" y1="32" x2="50" y2="46" stroke="#7f1d1d" stroke-width="2"/><circle cx="50" cy="38" r="1.6" fill="#fff"/><circle cx="50" cy="44" r="1.6" fill="#fff"/>',
      jaleco_feminino: '<path d="M26 82 L30 50 L24 28 L42 20 L50 36 L58 20 L76 28 L70 50 L74 82 Z" fill="#f8fafc" stroke="#c084fc" stroke-width="1.8"/><polygon points="42,20 58,20 50,40" fill="#7e22ce"/><circle cx="50" cy="54" r="3" fill="#e5a93c"/>',
      vestido_cientifico: '<path d="M30 22 L70 22 L64 46 L80 82 L20 82 L36 46 Z" fill="#1e3a8a" stroke="#93c5fd" stroke-width="1.6"/><path d="M38 22 Q50 34 62 22" fill="#f8fafc"/><line x1="36" y1="46" x2="64" y2="46" stroke="#fbbf24" stroke-width="3"/>',
      blazer_academico: '<path d="M22 82 L26 26 L42 20 L50 42 L58 20 L74 26 L78 82 Z" fill="#7c2d12" stroke="#fdba74" stroke-width="1.5"/><polygon points="42,20 58,20 50,44" fill="#fef3c7"/>',
      jaqueta_jeans: '<path d="M20 82 L24 26 L40 20 L60 20 L76 26 L80 82 Z" fill="#2563eb" stroke="#93c5fd" stroke-width="1.8"/><rect x="42" y="22" width="16" height="60" fill="#f8fafc"/><line x1="42" y1="22" x2="42" y2="82" stroke="#1e3a8a" stroke-width="2.2"/><line x1="58" y1="22" x2="58" y2="82" stroke="#1e3a8a" stroke-width="2.2"/><circle cx="33" cy="42" r="3" fill="#fbbf24"/><circle cx="67" cy="42" r="3" fill="#38bdf8"/>',
      beca_formatura: '<path d="M20 82 L24 26 L40 20 L60 20 L76 26 L80 82 Z" fill="#0f172a" stroke="#64748b" stroke-width="1.8"/><path d="M36 20 L44 82 L34 82 L29 24 Z" fill="#2563eb" stroke="#fbbf24" stroke-width="1"/><path d="M64 20 L56 82 L66 82 L71 24 Z" fill="#2563eb" stroke="#fbbf24" stroke-width="1"/>',
      jaleco_unesp: '<path d="M22 82 L26 26 L42 20 L50 38 L58 20 L74 26 L78 82 Z" fill="#ffffff" stroke="#0095d9" stroke-width="2"/><polygon points="42,20 58,20 50,42" fill="#005a9e"/><path d="M42 20 L38 36 L50 43 L62 36 L58 20" fill="none" stroke="#0095d9" stroke-width="1.8" stroke-linejoin="round"/>' + logoUnespSVG(55, 42, 18, '#0095d9') + '<text x="64" y="63" text-anchor="middle" fill="#005a9e" font-family="sans-serif" font-size="5.5" font-weight="900">UNESP</text>',
      moletom_unesp: '<path d="M20 82 L24 28 L38 20 Q50 28 62 20 L76 28 L80 82 Z" fill="#004f8c" stroke="#7dd3fc" stroke-width="1.8"/><line x1="44" y1="24" x2="44" y2="37" stroke="#f8fafc" stroke-width="2" stroke-linecap="round"/><line x1="56" y1="24" x2="56" y2="37" stroke="#f8fafc" stroke-width="2" stroke-linecap="round"/>' + logoUnespSVG(34, 41, 32, '#38bdf8') + '<text x="50" y="75" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="9.5" font-weight="900" letter-spacing="1">UNESP</text>',
      traje_quantico: '<path d="M22 82 L26 24 L42 18 L50 38 L58 18 L74 24 L78 82 Z" fill="#0f172a" stroke="#fbbf24" stroke-width="2.2"/><path d="M34 36 L34 76 M66 36 L66 76" stroke="#38bdf8" stroke-width="2"/><polygon points="44,24 56,24 50,42" fill="#fbbf24"/>',
      traje_astronauta: '<path d="M20 82 L24 26 L38 20 L62 20 L76 26 L80 82 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><ellipse cx="50" cy="22" rx="14" ry="4" fill="#475569" stroke="#cbd5e1" stroke-width="1.4"/><rect x="38" y="38" width="24" height="18" rx="3" fill="#334155" stroke="#94a3b8" stroke-width="1.4"/><circle cx="44" cy="45" r="2.4" fill="#ef4444"/><circle cx="51" cy="45" r="2.4" fill="#38bdf8"/><rect x="55" y="42" width="4" height="8" rx="1" fill="#fbbf24"/><line x1="24" y1="66" x2="76" y2="66" stroke="#f97316" stroke-width="4"/>',
      camiseta_fisicamente_preparado: '<path d="M16 42 L26 22 L40 18 Q50 26 60 18 L74 22 L84 42 L74 47 L70 38 L70 84 L30 84 L30 38 L26 47 Z" fill="#18181b" stroke="#fbbf24" stroke-width="1.8"/><path d="M33 38 L67 36 L69 59 L31 60 Z" fill="#2f855a" opacity="0.88"/><circle cx="50" cy="42" r="6" fill="#e2e8f0"/><circle cx="44" cy="40" r="3.5" fill="#f1f5f9"/><circle cx="56" cy="40" r="3.5" fill="#f1f5f9"/><circle cx="50" cy="43" r="4.2" fill="#cbd5e1"/><path d="M46 46 Q50 44 54 46" stroke="#f8fafc" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M38 56 C38 49, 44 48, 50 49 C56 48, 62 49, 62 56 L58 60 L42 60 Z" fill="#94a3b8"/><rect x="45" y="49" width="10" height="9" fill="#1e293b"/><text x="63" y="44" text-anchor="middle" fill="#dcfce7" font-family="monospace" font-size="4.6" font-weight="800">E=mc²</text><text x="50" y="68" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="5.8" font-weight="900">FISICAMENTE</text><text x="50" y="75" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="5.8" font-weight="900">PREPARADO</text>',
      uniforme_princesa: '<path d="M24 62 L76 62 L84 86 L16 86 Z" fill="#db2777" stroke="#fbcfe8" stroke-width="1.4"/><path d="M26 86 L40 62 M40 86 L54 62 M54 86 L68 62 M34 62 L48 86 M48 62 L62 86 M62 62 L76 86" stroke="#ffffff" stroke-width="2.2" opacity="0.85"/><path d="M16 44 C14 30, 22 22, 34 24 L34 46 L18 48 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/><path d="M84 44 C86 30, 78 22, 66 24 L66 46 L82 48 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/><path d="M30 22 L42 18 L50 36 L58 18 L70 22 L72 64 L50 68 L28 64 Z" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.6"/><polygon points="42,18 58,18 50,36" fill="#ffffff"/><polygon points="47,20 53,20 54,32 50,36 46,32" fill="#ec4899" stroke="#ffffff" stroke-width="0.9"/><circle cx="50" cy="42" r="2.2" fill="#fbbf24"/><circle cx="50" cy="50" r="2.2" fill="#fbbf24"/><circle cx="50" cy="58" r="2.2" fill="#fbbf24"/><rect x="31" y="49" width="12" height="4" rx="1" fill="#eab308" stroke="#fef08a" stroke-width="0.8"/><rect x="57" y="49" width="12" height="4" rx="1" fill="#eab308" stroke="#fef08a" stroke-width="0.8"/><circle cx="62" cy="32" r="4.5" fill="#f472b6" stroke="#fbbf24" stroke-width="1.3"/>',

      bolsa_carteiro: '<path d="M24 18 L74 66" stroke="#78350f" stroke-width="6" stroke-linecap="round"/><rect x="24" y="42" width="52" height="38" rx="7" fill="#92400e" stroke="#d97706" stroke-width="2"/><path d="M24 44 L76 44 L72 60 Q50 66 28 60 Z" fill="#78350f" stroke="#d97706" stroke-width="1.6"/><rect x="45" y="56" width="10" height="8" rx="2" fill="#fbbf24"/>',
      mochila_lab: '<path d="M34 24 C34 14, 66 14, 66 24" fill="none" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/><path d="M24 32 C14 40, 14 66, 24 72" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/><path d="M76 32 C86 40, 86 66, 76 72" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/><rect x="24" y="22" width="52" height="58" rx="14" fill="#334155" stroke="#94a3b8" stroke-width="2"/><rect x="32" y="46" width="36" height="24" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/><line x1="24" y1="38" x2="76" y2="38" stroke="#fbbf24" stroke-width="2.2"/><circle cx="50" cy="58" r="5" fill="#38bdf8"/>',
      telescopio_costas: '<g transform="rotate(-38 50 50)"><rect x="14" y="40" width="58" height="18" rx="4" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/><rect x="70" y="37" width="14" height="24" rx="3" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8"/><rect x="26" y="39" width="6" height="20" fill="#fbbf24"/><rect x="54" y="39" width="6" height="20" fill="#fbbf24"/><ellipse cx="84" cy="49" rx="3" ry="10" fill="#38bdf8"/></g>',
      mochila_unesp: '<path d="M34 24 C34 14, 66 14, 66 24" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-linecap="round"/><path d="M24 32 C14 40, 14 66, 24 72" fill="none" stroke="#003b6b" stroke-width="6" stroke-linecap="round"/><path d="M76 32 C86 40, 86 66, 76 72" fill="none" stroke="#003b6b" stroke-width="6" stroke-linecap="round"/><rect x="24" y="22" width="52" height="58" rx="14" fill="#004f8c" stroke="#38bdf8" stroke-width="2"/><rect x="31" y="56" width="38" height="18" rx="5" fill="#003b6b" stroke="#7dd3fc" stroke-width="1.3"/>' + logoUnespSVG(36, 29, 28, '#38bdf8') + '<text x="50" y="68" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="8.2" font-weight="900" letter-spacing="0.8">UNESP</text>',
      capa_estelar: '<path d="M34 22 Q50 30 66 22 L86 82 Q50 72 14 82 Z" fill="#1e3a8a" stroke="#6cb4ee" stroke-width="1.8"/><path d="M30 22 Q50 38 70 22 Q66 15 50 18 Q34 15 30 22 Z" fill="#172554" stroke="#fbbf24" stroke-width="1.6"/><circle cx="50" cy="28" r="5" fill="#fbbf24" stroke="#fffbeb" stroke-width="1.2"/><circle cx="38" cy="50" r="2.2" fill="#fde047"/><circle cx="60" cy="42" r="1.8" fill="#fff"/><circle cx="62" cy="62" r="2.4" fill="#fde047"/><line x1="38" y1="50" x2="60" y2="42" stroke="rgba(253,224,71,0.45)" stroke-width="1"/>',
      mochila_rgb: '<path d="M34 24 C34 14, 66 14, 66 24" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/><rect x="24" y="22" width="52" height="58" rx="13" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2"/><path d="M32 34 L32 70 M68 34 L68 70" stroke="#a855f7" stroke-width="3" stroke-linecap="round"/><path d="M36 48 L64 48" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="62" r="5" fill="#22d3ee"/>',
      asas_foton: '<path d="M48 56 C24 44, 10 24, 16 18 C28 24, 38 30, 48 44 C58 30, 68 24, 84 18 C90 24, 76 44, 52 56 Z" fill="rgba(251,191,36,0.45)" stroke="#fde68a" stroke-width="2.2"/><path d="M48 64 C28 60, 18 48, 24 42 C34 46, 42 50, 48 56 C54 50, 66 46, 76 42 C82 48, 72 60, 52 64 Z" fill="rgba(56,189,248,0.42)" stroke="#7dd3fc" stroke-width="1.8"/>',
      jetpack_plasma: '<polygon points="14,34 28,28 28,48 16,52" fill="#334155" stroke="#38bdf8" stroke-width="1.4"/><polygon points="86,34 72,28 72,48 84,52" fill="#334155" stroke="#38bdf8" stroke-width="1.4"/><rect x="36" y="32" width="28" height="18" rx="5" fill="#1e293b" stroke="#64748b" stroke-width="1.6"/><circle cx="50" cy="41" r="5" fill="#22d3ee" stroke="#e0f2fe" stroke-width="1.3"/><rect x="25" y="18" width="18" height="44" rx="8" fill="#475569" stroke="#cbd5e1" stroke-width="1.8"/><rect x="57" y="18" width="18" height="44" rx="8" fill="#475569" stroke="#cbd5e1" stroke-width="1.8"/><rect x="30" y="30" width="8" height="18" rx="3" fill="#a855f7" stroke="#38bdf8" stroke-width="1.2"/><rect x="62" y="30" width="8" height="18" rx="3" fill="#a855f7" stroke="#38bdf8" stroke-width="1.2"/><polygon points="26,62 42,62 34,88" fill="rgba(139,92,246,0.55)"/><polygon points="29,62 39,62 34,82" fill="#38bdf8"/><polygon points="32,62 36,62 34,74" fill="#e0f2fe"/><polygon points="58,62 74,62 66,88" fill="rgba(139,92,246,0.55)"/><polygon points="61,62 71,62 66,82" fill="#38bdf8"/><polygon points="64,62 68,62 66,74" fill="#e0f2fe"/>',
      lendario_skate: '<g transform="rotate(-38 50 50)"><path d="M16 39 L84 39 C93 39, 95 44, 95 50 C95 56, 93 61, 84 61 L16 61 C7 61, 5 56, 5 50 C5 44, 7 39, 16 39 Z" fill="#18181b" stroke="#d97706" stroke-width="2.2"/><path d="M26 40 L40 60 M42 40 L56 60" stroke="#f97316" stroke-width="4.5"/><path d="M58 40 L72 60" stroke="#38bdf8" stroke-width="3.5"/><rect x="25" y="44" width="9" height="12" rx="1.5" fill="#475569"/><rect x="66" y="44" width="9" height="12" rx="1.5" fill="#475569"/><rect x="27.5" y="32" width="4" height="36" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width="0.8"/><rect x="68.5" y="32" width="4" height="36" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width="0.8"/><rect x="25" y="29" width="9" height="6" rx="2.5" fill="#facc15" stroke="#b45309" stroke-width="1.2"/><rect x="25" y="65" width="9" height="6" rx="2.5" fill="#facc15" stroke="#b45309" stroke-width="1.2"/><rect x="66" y="29" width="9" height="6" rx="2.5" fill="#facc15" stroke="#b45309" stroke-width="1.2"/><rect x="66" y="65" width="9" height="6" rx="2.5" fill="#facc15" stroke="#b45309" stroke-width="1.2"/></g>',

      efeito_quadro_negro: '<rect x="14" y="22" width="72" height="56" rx="6" fill="#14532d" stroke="#92400e" stroke-width="3.2"/><text x="35" y="44" fill="#f8fafc" font-family="monospace" font-size="11" font-weight="700">E=mc²</text><text x="24" y="64" fill="#bbf7d0" font-family="monospace" font-size="10">hν · λ · Ψ</text>',
      efeito_brilho_lab: '<circle cx="50" cy="50" r="32" fill="rgba(186,230,253,0.22)" stroke="#bae6fd" stroke-width="1.8"/><circle cx="50" cy="50" r="18" fill="rgba(224,242,254,0.4)"/><circle cx="28" cy="32" r="2.8" fill="#fff"/><circle cx="74" cy="64" r="2.5" fill="#7dd3fc"/>',
      efeito_cherenkov: '<circle cx="50" cy="50" r="30" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2.5"/><circle cx="50" cy="50" r="18" fill="rgba(125,211,252,0.42)"/><circle cx="50" cy="50" r="7" fill="#e0f2fe"/>',
      efeito_orbitas_bohr: '<ellipse cx="50" cy="50" rx="34" ry="13" fill="none" stroke="#38bdf8" stroke-width="2.2" transform="rotate(-30 50 50)"/><ellipse cx="50" cy="50" rx="34" ry="13" fill="none" stroke="#fbbf24" stroke-width="2.2" transform="rotate(30 50 50)"/><circle cx="50" cy="50" r="6" fill="#fde047"/><circle cx="24" cy="36" r="3.5" fill="#7dd3fc"/><circle cx="76" cy="64" r="3.5" fill="#fde047"/>',
      efeito_particulas_ouro: '<g fill="#fbbf24"><circle cx="50" cy="24" r="5"/><circle cx="26" cy="48" r="4"/><circle cx="74" cy="44" r="4.5"/><circle cx="38" cy="72" r="3.5"/><circle cx="66" cy="70" r="5"/></g><ellipse cx="50" cy="50" rx="34" ry="14" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-dasharray="4 4" transform="rotate(-20 50 50)"/>',
      efeito_arcos_eletricos: '<polyline points="20,28 38,44 30,52 50,74" fill="none" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="78,24 60,44 70,52 50,76" fill="none" stroke="#c084fc" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
      efeito_mosaico_unesp: '<circle cx="50" cy="50" r="36" fill="rgba(0,149,217,0.18)" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="5 4"/>' + logoUnespSVG(19, 27, 62, '#0095d9'),
      efeito_prisma: '<polygon points="50,18 24,72 76,72" fill="rgba(255,255,255,0.14)" stroke="#fde68a" stroke-width="2.2"/><line x1="10" y1="52" x2="36" y2="48" stroke="#fff" stroke-width="3"/><line x1="63" y1="45" x2="90" y2="34" stroke="#ef4444" stroke-width="2.5"/><line x1="65" y1="50" x2="90" y2="48" stroke="#fbbf24" stroke-width="2.5"/><line x1="66" y1="55" x2="90" y2="62" stroke="#38bdf8" stroke-width="2.5"/>',
      efeito_buraco_negro: '<ellipse cx="50" cy="50" rx="40" ry="13" fill="none" stroke="#f97316" stroke-width="5" transform="rotate(-14 50 50)"/><circle cx="50" cy="50" r="20" fill="#020617" stroke="#fde047" stroke-width="2.4"/><ellipse cx="50" cy="50" rx="34" ry="9" fill="none" stroke="#fef08a" stroke-width="2" transform="rotate(-14 50 50)"/>',

      pet_eletron: '<circle cx="50" cy="50" r="22" fill="#0284c7" stroke="#7dd3fc" stroke-width="2.5"/><circle cx="43" cy="46" r="3" fill="#fff"/><circle cx="57" cy="46" r="3" fill="#fff"/><path d="M44 56 Q50 61 56 56" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><text x="68" y="34" fill="#7dd3fc" font-family="monospace" font-size="14" font-weight="700">e⁻</text>',
      pet_proton: '<circle cx="50" cy="50" r="22" fill="#dc2626" stroke="#fde047" stroke-width="2.5"/><circle cx="43" cy="46" r="3" fill="#fff"/><circle cx="57" cy="46" r="3" fill="#fff"/><path d="M44 56 Q50 61 56 56" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><text x="67" y="34" fill="#fde047" font-family="monospace" font-size="14" font-weight="700">p⁺</text>',
      pet_coruja: '<path d="M24 52 C18 62, 22 76, 32 76 C28 66, 28 58, 32 50 Z" fill="#78350f"/><path d="M76 52 C82 62, 78 76, 68 76 C72 66, 72 58, 68 50 Z" fill="#78350f"/><path d="M32 44 C30 28, 36 22, 50 24 C64 22, 70 28, 68 44 C72 58, 68 78, 50 80 C32 78, 28 58, 32 44 Z" fill="#92400e" stroke="#d97706" stroke-width="1.5"/><polygon points="33,28 28,16 40,24" fill="#78350f"/><polygon points="67,28 72,16 60,24" fill="#78350f"/><ellipse cx="50" cy="62" rx="13" ry="15" fill="#fef3c7"/><path d="M43 56 Q46 60 49 56 M51 56 Q54 60 57 56 M46 64 Q50 68 54 64" fill="none" stroke="#b45309" stroke-width="1.4" stroke-linecap="round"/><path d="M36 38 C36 30, 46 30, 50 36 C54 30, 64 30, 64 38 C64 46, 56 48, 50 45 C44 48, 36 46, 36 38 Z" fill="#fde68a"/><circle cx="42.5" cy="38.5" r="4.6" fill="#f59e0b"/><circle cx="57.5" cy="38.5" r="4.6" fill="#f59e0b"/><circle cx="42.5" cy="38.5" r="2.4" fill="#0f172a"/><circle cx="57.5" cy="38.5" r="2.4" fill="#0f172a"/><circle cx="43.6" cy="37.4" r="1" fill="#fff"/><circle cx="58.6" cy="37.4" r="1" fill="#fff"/><polygon points="47.5,43 52.5,43 50,49" fill="#ea580c"/><path d="M41 79 L39 84 M44 79 L44 84 M56 79 L56 84 M59 79 L61 84" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>',
      pet_drone: '<line x1="22" y1="42" x2="78" y2="42" stroke="#94a3b8" stroke-width="3.5"/><ellipse cx="22" cy="36" rx="12" ry="3" fill="#bae6fd" stroke="#38bdf8" stroke-width="1.4"/><ellipse cx="78" cy="36" rx="12" ry="3" fill="#bae6fd" stroke="#38bdf8" stroke-width="1.4"/><rect x="34" y="40" width="32" height="18" rx="7" fill="#334155" stroke="#38bdf8" stroke-width="2"/><circle cx="50" cy="50" r="5.5" fill="#0f172a" stroke="#38bdf8" stroke-width="1.6"/><circle cx="50" cy="50" r="2.2" fill="#22d3ee"/><path d="M40 58 L36 68 M60 58 L64 68" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>',
      pet_robo: '<rect x="28" y="34" width="44" height="34" rx="10" fill="#cbd5e1" stroke="#38bdf8" stroke-width="2"/><rect x="35" y="42" width="30" height="14" rx="4" fill="#0f172a"/><circle cx="43" cy="49" r="3.2" fill="#38bdf8"/><circle cx="57" cy="49" r="3.2" fill="#38bdf8"/><line x1="50" y1="34" x2="50" y2="22" stroke="#94a3b8" stroke-width="2.5"/><circle cx="50" cy="20" r="4" fill="#fbbf24"/>',
      pet_gato_cosmico: '<path d="M28 72 C28 48, 72 48, 72 72 Z" fill="#312e81" stroke="#fbbf24" stroke-width="1.8"/><circle cx="50" cy="44" r="18" fill="#312e81" stroke="#fbbf24" stroke-width="1.8"/><polygon points="34,34 38,18 46,30" fill="#312e81" stroke="#fbbf24" stroke-width="1.6"/><polygon points="66,34 62,18 54,30" fill="#312e81" stroke="#fbbf24" stroke-width="1.6"/><circle cx="43" cy="44" r="2.8" fill="#fde047"/><circle cx="57" cy="44" r="2.8" fill="#38bdf8"/>',
      lendario_supertucano: '<g transform="rotate(-14 50 52)"><polygon points="14,48 24,30 34,47" fill="#4b5d3b" stroke="#d9f99d" stroke-width="1.2"/><rect x="17" y="34" width="4" height="12" fill="#16a34a"/><rect x="21" y="34" width="3" height="12" fill="#facc15"/><path d="M16 52 L78 46 C86 46, 90 50, 88 53 C84 56, 70 58, 18 56 Z" fill="#556b44" stroke="#d9f99d" stroke-width="1.3"/><path d="M42 46 C46 37, 62 37, 66 46 Z" fill="rgba(125,211,252,0.72)" stroke="#e0f2fe" stroke-width="1.3"/><line x1="54" y1="39" x2="54" y2="46" stroke="#334155" stroke-width="1.4"/><polygon points="38,54 64,53 54,68 42,66" fill="#3f4f32" stroke="#a3b18a" stroke-width="1.2"/><polygon points="86,47 93,50 86,54" fill="#fbbf24"/><ellipse cx="91" cy="50" rx="2.5" ry="14" fill="rgba(226,232,240,0.45)" stroke="#f8fafc" stroke-width="1.2"/></g>',
      lendario_fusca_abacate: '<path d="M18 62 C18 46, 26 32, 48 30 C68 30, 76 42, 82 52 C88 54, 90 62, 86 66 L14 66 C12 64, 14 62, 18 62 Z" fill="#78a832" stroke="#bef264" stroke-width="1.6"/><path d="M30 48 C33 37, 42 35, 50 35 L50 48 Z" fill="#bae6fd" stroke="#365314" stroke-width="1.2"/><path d="M54 35 C63 35, 70 40, 73 48 L54 48 Z" fill="#bae6fd" stroke="#365314" stroke-width="1.2"/><line x1="20" y1="55" x2="82" y2="55" stroke="#e2e8f0" stroke-width="2"/><ellipse cx="84" cy="54" rx="3.5" ry="4.5" fill="#fef08a" stroke="#cbd5e1" stroke-width="1.2"/><rect x="10" y="62" width="10" height="4" rx="2" fill="#e2e8f0"/><rect x="80" y="62" width="10" height="4" rx="2" fill="#e2e8f0"/><circle cx="30" cy="68" r="10" fill="#1e293b" stroke="#f8fafc" stroke-width="2"/><circle cx="30" cy="68" r="4.5" fill="#cbd5e1"/><circle cx="70" cy="68" r="10" fill="#1e293b" stroke="#f8fafc" stroke-width="2"/><circle cx="70" cy="68" r="4.5" fill="#cbd5e1"/>',

      extra_cafe: '<rect x="28" y="38" width="36" height="36" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><path d="M64 46 C76 46, 76 64, 64 64" fill="none" stroke="#f8fafc" stroke-width="4"/><path d="M38 30 Q42 22 38 16 M50 30 Q54 22 50 16" fill="none" stroke="#6cb4ee" stroke-width="2.2" stroke-linecap="round"/><text x="46" y="61" text-anchor="middle" fill="#14539a" font-family="monospace" font-size="11" font-weight="700">hν</text>',
      extra_calculadora: '<rect x="26" y="18" width="48" height="64" rx="7" fill="#334155" stroke="#94a3b8" stroke-width="2"/><rect x="33" y="25" width="34" height="14" rx="3" fill="#bbf7d0" stroke="#15803d" stroke-width="1.2"/><text x="63" y="35" text-anchor="end" fill="#14532d" font-family="monospace" font-size="9" font-weight="700">3.14</text><g fill="#cbd5e1"><rect x="34" y="46" width="8" height="6" rx="1.5"/><rect x="46" y="46" width="8" height="6" rx="1.5"/><rect x="58" y="46" width="8" height="6" rx="1.5"/><rect x="34" y="56" width="8" height="6" rx="1.5"/><rect x="46" y="56" width="8" height="6" rx="1.5"/><rect x="58" y="56" width="8" height="6" rx="1.5"/><rect x="34" y="66" width="8" height="6" rx="1.5"/><rect x="46" y="66" width="8" height="6" rx="1.5"/></g><rect x="58" y="66" width="8" height="6" rx="1.5" fill="#f97316"/>',
      extra_caderno_unesp: '<rect x="26" y="18" width="50" height="64" rx="6" fill="#ffffff" stroke="#0095d9" stroke-width="2.2"/><rect x="22" y="24" width="7" height="52" rx="2" fill="#004f8c"/><rect x="27" y="60" width="48" height="21" rx="4" fill="#005a9e"/>' + logoUnespSVG(36, 29, 30, '#0095d9') + '<text x="51" y="74" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="9.5" font-weight="900" letter-spacing="1">UNESP</text>',
      extra_prisma: '<polygon points="50,20 22,74 78,74" fill="rgba(186,230,253,0.28)" stroke="#e0f2fe" stroke-width="2.4"/><line x1="12" y1="52" x2="36" y2="48" stroke="#fff" stroke-width="2.6"/><line x1="64" y1="48" x2="88" y2="42" stroke="#f87171" stroke-width="2.2"/><line x1="66" y1="54" x2="88" y2="56" stroke="#38bdf8" stroke-width="2.2"/>',
      extra_globo_plasma: '<path d="M34 78 L66 78 L60 66 L40 66 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6"/><circle cx="50" cy="46" r="24" fill="rgba(30,27,75,0.72)" stroke="#c084fc" stroke-width="2.2"/><circle cx="50" cy="46" r="6" fill="#e879f9"/><path d="M50 46 L34 34 M50 46 L68 38 M50 46 L36 60 M50 46 L65 58 M50 46 L50 24" stroke="#f0abfc" stroke-width="1.8" stroke-linecap="round"/>',
      extra_prancheta: '<rect x="26" y="20" width="48" height="62" rx="7" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2.2"/><rect x="40" y="15" width="20" height="9" rx="3" fill="#6cb4ee"/><path d="M34 58 L44 46 L54 52 L66 36" fill="none" stroke="#fde047" stroke-width="2.6" stroke-linecap="round"/>',
      lendario_camera: '<rect x="16" y="34" width="68" height="44" rx="8" fill="#1e293b" stroke="#cbd5e1" stroke-width="2"/><path d="M32 34 L38 22 L62 22 L68 34 Z" fill="#334155" stroke="#cbd5e1" stroke-width="1.6"/><rect x="22" y="27" width="10" height="7" rx="2" fill="#fbbf24"/><circle cx="74" cy="42" r="3.5" fill="#ef4444"/><circle cx="50" cy="56" r="16" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/><circle cx="50" cy="56" r="10" fill="#1d4ed8" stroke="#38bdf8" stroke-width="1.6"/><circle cx="46" cy="52" r="3" fill="#e0f2fe" opacity="0.85"/>'
    };
    var corpo = mapa[id] || '<circle cx="50" cy="50" r="22" fill="#6cb4ee"/>';
    return '<svg viewBox="0 0 100 100" width="88" height="88" aria-hidden="true">' + corpo + '</svg>';
  }

  /* ==========================================================================
     5. MOTOR SVG EM CAMADAS DO PROFESSOR FÓTON (FIDELIDADE AO prof-foton.js)
     Suporta perfil Clássico / Feminino / Neutro, 5 expressões, todos os
     acessórios avulsos e todos os 15 conjuntos históricos de cientistas!
     ========================================================================== */
  var svgUid = 0;

  var TONS_PELE = {
    tom_1: { top: '#fce2d2', mid: '#f6d2bc', bot: '#e8bca2', neck: '#e5b69b', ear: '#efc4ab', nose: '#cd9476' },
    tom_2: { top: '#f5c9a8', mid: '#efc09d', bot: '#e3ad88', neck: '#e6b38e', ear: '#eab894', nose: '#c88d6a' },
    tom_3: { top: '#e7b98e', mid: '#dca778', bot: '#c99161', neck: '#cc9565', ear: '#d59e6f', nose: '#a77045' },
    tom_4: { top: '#d1996b', mid: '#c18656', bot: '#ab7042', neck: '#b17547', ear: '#ba7e4f', nose: '#89532c' },
    tom_5: { top: '#a86e46', mid: '#965d38', bot: '#7f4a28', neck: '#854e2c', ear: '#8e5632', nose: '#613419' },
    tom_6: { top: '#794a2e', mid: '#683d24', bot: '#542f1a', neck: '#5a331d', ear: '#623820', nose: '#3d1f0e' }
  };
  var PELE_MIGRA = { claro_rosado: 'tom_1', padrao: 'tom_2', dourado: 'tom_3', pardo: 'tom_4', marrom: 'tom_5', retinta: 'tom_6' };

  var CORES_CABELO = {
    preto:          { base: '#201e1e', dark: '#151414', light: '#343131' },
    castanho_esc:   { base: '#3d2a21', dark: '#2d1e17', light: '#523b2f' },
    castanho:       { base: '#634330', dark: '#4e3424', light: '#7a563f' },
    castanho_claro: { base: '#8a6040', dark: '#704c31', light: '#a27654' },
    loiro_esc:      { base: '#b28842', dark: '#946e31', light: '#c9a15a' },
    loiro:          { base: '#d6b262', dark: '#b89448', light: '#e7c980' },
    ruivo:          { base: '#a64728', dark: '#85351b', light: '#c15d3c' },
    grisalho:       { base: '#79818c', dark: '#616974', light: '#949ca7' },
    branco:         { base: '#dce3ec', dark: '#bec8d5', light: '#f3f6fa' },
    vinho:          { base: '#6b233d', dark: '#50182c', light: '#863552' }
  };

  function renderProfessorFoton(config, tamanho) {
    svgUid += 1;
    var u = svgUid;
    var eq = config.equipados || {};
    var perfil = config.perfil || 'classico';
    var exp = config.expressao || 'neutro';
    var peleKey = PELE_MIGRA[config.pele] || config.pele;
    var pele = TONS_PELE[peleKey] || TONS_PELE.tom_2;
    var corCab = CORES_CABELO[config.corCabelo] || CORES_CABELO.castanho;
    var corSobrPal = CORES_CABELO[config.corSobrancelha] || null;
    var corBar = CORES_CABELO[config.corBarba] || CORES_CABELO.castanho_esc;
    var tam = tamanho || 235;
    var quadrado = Boolean(config && config.quadrado);
    var svgW = tam;
    var svgH = quadrado ? tam : Math.round(tam * 240 / 220);
    var svgAttrsBase = 'viewBox="' + (quadrado ? '-10 0 240 240' : '0 0 220 240') + '" width="' + svgW + '" height="' + svgH + '" preserveAspectRatio="xMidYMid meet"';
    var svgAttrsLend = 'viewBox="' + (quadrado ? '0 10 220 220' : '0 0 220 240') + '" width="' + svgW + '" height="' + svgH + '" preserveAspectRatio="xMidYMid meet"';

    // --- HELPER DE EXPRESSÕES PARA OS CONJUNTOS LENDÁRIOS ---
    function renderRostoLendario(e, o) {
      var sobr = o.sobrNeutro;
      var olhos = o.olhosNeutro;
      var boca = o.bocaNeutro;
      var badge = '';
      var lx = o.lx, rx = o.rx, ey = o.ey, rxE = o.rxE, ryE = o.ryE;
      var by = o.by, bw = o.bw, bc = o.bc;
      var my = o.my, mc = o.mc, ml = o.ml;
      var iris = o.iris || '#2d1c12';
      var rI = o.rI || 4.2;
      var rP = o.rP || 2.0;
      var lid = o.lid || '#2c1d15';

      if (e === 'empolgado') {
        sobr = '<path d="M' + (lx - 11) + ' ' + (by - 2) + ' Q' + lx + ' ' + (by - 7) + ' ' + (lx + 11) + ' ' + (by - 2) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>' +
               '<path d="M' + (rx - 11) + ' ' + (by - 2) + ' Q' + rx + ' ' + (by - 7) + ' ' + (rx + 11) + ' ' + (by - 2) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
        olhos = '<g>' +
          '<ellipse cx="' + lx + '" cy="' + ey + '" rx="' + (rxE + 0.5) + '" ry="' + (ryE + 0.8) + '" fill="#ffffff"/>' +
          '<ellipse cx="' + rx + '" cy="' + ey + '" rx="' + (rxE + 0.5) + '" ry="' + (ryE + 0.8) + '" fill="#ffffff"/>' +
          '<circle cx="' + lx + '" cy="' + ey + '" r="' + (rI + 0.3) + '" fill="' + iris + '"/>' +
          '<circle cx="' + rx + '" cy="' + ey + '" r="' + (rI + 0.3) + '" fill="' + iris + '"/>' +
          '<circle cx="' + lx + '" cy="' + ey + '" r="' + rP + '" fill="#0f0906"/>' +
          '<circle cx="' + rx + '" cy="' + ey + '" r="' + rP + '" fill="#0f0906"/>' +
          '<circle cx="' + (lx + 1.8) + '" cy="' + (ey - 1.7) + '" r="1.7" fill="#ffffff"/>' +
          '<circle cx="' + (rx + 1.8) + '" cy="' + (ey - 1.7) + '" r="1.7" fill="#ffffff"/>' +
          '<circle cx="' + (lx - 1.4) + '" cy="' + (ey + 1.3) + '" r="0.85" fill="#ffffff" opacity="0.85"/>' +
          '<circle cx="' + (rx - 1.4) + '" cy="' + (ey + 1.3) + '" r="0.85" fill="#ffffff" opacity="0.85"/>' +
          '<path d="M' + (lx - rxE - 0.6) + ' ' + (ey - 1.5) + ' Q' + lx + ' ' + (ey - ryE - 2.6) + ' ' + (lx + rxE + 0.6) + ' ' + (ey - 1.5) + '" fill="none" stroke="' + lid + '" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M' + (rx - rxE - 0.6) + ' ' + (ey - 1.5) + ' Q' + rx + ' ' + (ey - ryE - 2.6) + ' ' + (rx + rxE + 0.6) + ' ' + (ey - 1.5) + '" fill="none" stroke="' + lid + '" stroke-width="2" stroke-linecap="round"/>' +
        '</g>';
        boca = '<path d="M98 ' + (my - 1) + ' Q110 ' + (my + 9.5) + ' 122 ' + (my - 1) + ' Q110 ' + (my + 1.5) + ' 98 ' + (my - 1) + ' Z" fill="#6b2737" stroke="' + mc + '" stroke-width="1.4" stroke-linejoin="round"/>' +
               '<path d="M101 ' + (my - 0.2) + ' Q110 ' + (my + 2.2) + ' 119 ' + (my - 0.2) + ' L118 ' + (my + 2.4) + ' Q110 ' + (my + 3.6) + ' 102 ' + (my + 2.4) + ' Z" fill="#ffffff"/>';
        badge = '';
      } else if (e === 'pensativo') {
        sobr = '<path d="M' + (lx - 11) + ' ' + (by + 1) + ' Q' + lx + ' ' + (by - 1) + ' ' + (lx + 11) + ' ' + (by + 2) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>' +
               '<path d="M' + (rx - 11) + ' ' + (by - 2) + ' Q' + rx + ' ' + (by - 6.5) + ' ' + (rx + 11) + ' ' + (by - 1.5) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
        olhos = '<g>' +
          '<ellipse cx="' + lx + '" cy="' + ey + '" rx="' + rxE + '" ry="' + (ryE - 0.6) + '" fill="#ffffff"/>' +
          '<ellipse cx="' + rx + '" cy="' + ey + '" rx="' + rxE + '" ry="' + (ryE - 0.6) + '" fill="#ffffff"/>' +
          '<circle cx="' + (lx + 2.2) + '" cy="' + (ey - 1.1) + '" r="' + (rI - 0.2) + '" fill="' + iris + '"/>' +
          '<circle cx="' + (rx + 2.2) + '" cy="' + (ey - 1.1) + '" r="' + (rI - 0.2) + '" fill="' + iris + '"/>' +
          '<circle cx="' + (lx + 2.2) + '" cy="' + (ey - 1.1) + '" r="' + (rP - 0.1) + '" fill="#0f0906"/>' +
          '<circle cx="' + (rx + 2.2) + '" cy="' + (ey - 1.1) + '" r="' + (rP - 0.1) + '" fill="#0f0906"/>' +
          '<circle cx="' + (lx + 3.4) + '" cy="' + (ey - 2.2) + '" r="1.2" fill="#ffffff"/>' +
          '<circle cx="' + (rx + 3.4) + '" cy="' + (ey - 2.2) + '" r="1.2" fill="#ffffff"/>' +
          '<path d="M' + (lx - rxE - 0.5) + ' ' + (ey - 2.4) + ' Q' + lx + ' ' + (ey - ryE - 0.8) + ' ' + (lx + rxE + 0.5) + ' ' + (ey - 2) + '" fill="none" stroke="' + lid + '" stroke-width="2.1" stroke-linecap="round"/>' +
          '<path d="M' + (rx - rxE - 0.5) + ' ' + (ey - 2) + ' Q' + rx + ' ' + (ey - ryE - 1.6) + ' ' + (rx + rxE + 0.5) + ' ' + (ey - 2.4) + '" fill="none" stroke="' + lid + '" stroke-width="2.1" stroke-linecap="round"/>' +
        '</g>';
        boca = '<path d="M101 ' + (my + 0.8) + ' Q111 ' + (my - 1.4) + ' 120 ' + (my - 0.2) + '" fill="none" stroke="' + mc + '" stroke-width="2.2" stroke-linecap="round"/>';
        badge = '<g><circle cx="184" cy="38" r="13" fill="#0f172a" fill-opacity="0.82" stroke="#93c5fd" stroke-width="1.6"/><text x="184" y="43.5" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="900" fill="#e0f2fe">?</text><circle cx="169" cy="54" r="3.2" fill="#0f172a" fill-opacity="0.78" stroke="#93c5fd" stroke-width="1.1"/><circle cx="163" cy="61" r="1.8" fill="#93c5fd" opacity="0.85"/></g>';
      } else if (e === 'preocupado') {
        sobr = '<path d="M' + (lx - 11) + ' ' + (by + 2.2) + ' Q' + lx + ' ' + (by + 0.6) + ' ' + (lx + 11) + ' ' + (by - 4.2) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>' +
               '<path d="M' + (rx - 11) + ' ' + (by - 4.2) + ' Q' + rx + ' ' + (by + 0.6) + ' ' + (rx + 11) + ' ' + (by + 2.2) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
        olhos = '<g>' +
          '<ellipse cx="' + lx + '" cy="' + ey + '" rx="' + rxE + '" ry="' + (ryE + 0.3) + '" fill="#ffffff"/>' +
          '<ellipse cx="' + rx + '" cy="' + ey + '" rx="' + rxE + '" ry="' + (ryE + 0.3) + '" fill="#ffffff"/>' +
          '<circle cx="' + lx + '" cy="' + (ey + 0.4) + '" r="' + (rI - 0.3) + '" fill="' + iris + '"/>' +
          '<circle cx="' + rx + '" cy="' + (ey + 0.4) + '" r="' + (rI - 0.3) + '" fill="' + iris + '"/>' +
          '<circle cx="' + lx + '" cy="' + (ey + 0.4) + '" r="' + Math.max(1.5, rP - 0.2) + '" fill="#0f0906"/>' +
          '<circle cx="' + rx + '" cy="' + (ey + 0.4) + '" r="' + Math.max(1.5, rP - 0.2) + '" fill="#0f0906"/>' +
          '<circle cx="' + (lx + 1.4) + '" cy="' + (ey - 1.2) + '" r="1.2" fill="#ffffff"/>' +
          '<circle cx="' + (rx + 1.4) + '" cy="' + (ey - 1.2) + '" r="1.2" fill="#ffffff"/>' +
          '<path d="M' + (lx - rxE - 0.5) + ' ' + (ey - 1.2) + ' Q' + lx + ' ' + (ey - ryE - 1.4) + ' ' + (lx + rxE + 0.5) + ' ' + (ey - 2.4) + '" fill="none" stroke="' + lid + '" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M' + (rx - rxE - 0.5) + ' ' + (ey - 2.4) + ' Q' + rx + ' ' + (ey - ryE - 1.4) + ' ' + (rx + rxE + 0.5) + ' ' + (ey - 1.2) + '" fill="none" stroke="' + lid + '" stroke-width="2" stroke-linecap="round"/>' +
        '</g>';
        boca = '<path d="M99 ' + (my + 3.4) + ' Q110 ' + (my - 2.4) + ' 121 ' + (my + 3.4) + '" fill="none" stroke="' + mc + '" stroke-width="2.3" stroke-linecap="round"/>';
        badge = '<g><path d="M148 87 C148 87, 143.5 94.5, 143.5 97.6 C143.5 100.3, 145.5 102.2, 148 102.2 C150.5 102.2, 152.5 100.3, 152.5 97.6 C152.5 94.5, 148 87, 148 87 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1" opacity="0.9"/><ellipse cx="146.6" cy="96.8" rx="1.1" ry="2" fill="#e0f2fe" opacity="0.85"/></g>';
      } else if (e === 'eureka') {
        sobr = '<path d="M' + (lx - 11) + ' ' + (by - 3.5) + ' Q' + lx + ' ' + (by - 8.5) + ' ' + (lx + 11) + ' ' + (by - 3) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>' +
               '<path d="M' + (rx - 11) + ' ' + (by - 3) + ' Q' + rx + ' ' + (by - 8.5) + ' ' + (rx + 11) + ' ' + (by - 3.5) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
        olhos = '<g>' +
          '<ellipse cx="' + lx + '" cy="' + ey + '" rx="' + (rxE + 0.7) + '" ry="' + (ryE + 1.1) + '" fill="#ffffff"/>' +
          '<ellipse cx="' + rx + '" cy="' + ey + '" rx="' + (rxE + 0.7) + '" ry="' + (ryE + 1.1) + '" fill="#ffffff"/>' +
          '<circle cx="' + lx + '" cy="' + ey + '" r="' + (rI + 0.2) + '" fill="' + iris + '"/>' +
          '<circle cx="' + rx + '" cy="' + ey + '" r="' + (rI + 0.2) + '" fill="' + iris + '"/>' +
          '<circle cx="' + lx + '" cy="' + ey + '" r="' + (rP - 0.1) + '" fill="#0f0906"/>' +
          '<circle cx="' + rx + '" cy="' + ey + '" r="' + (rP - 0.1) + '" fill="#0f0906"/>' +
          '<circle cx="' + (lx + 1.9) + '" cy="' + (ey - 1.8) + '" r="1.8" fill="#ffffff"/>' +
          '<circle cx="' + (rx + 1.9) + '" cy="' + (ey - 1.8) + '" r="1.8" fill="#ffffff"/>' +
          '<path d="M' + (lx - rxE - 0.7) + ' ' + (ey - 1.8) + ' Q' + lx + ' ' + (ey - ryE - 3) + ' ' + (lx + rxE + 0.7) + ' ' + (ey - 1.8) + '" fill="none" stroke="' + lid + '" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M' + (rx - rxE - 0.7) + ' ' + (ey - 1.8) + ' Q' + rx + ' ' + (ey - ryE - 3) + ' ' + (rx + rxE + 0.7) + ' ' + (ey - 1.8) + '" fill="none" stroke="' + lid + '" stroke-width="2" stroke-linecap="round"/>' +
        '</g>';
        boca = '<ellipse cx="110" cy="' + (my + 2.2) + '" rx="6.4" ry="4.6" fill="#6b2737" stroke="' + mc + '" stroke-width="1.5"/>' +
               '<path d="M105.5 ' + (my + 0.4) + ' Q110 ' + (my + 2) + ' 114.5 ' + (my + 0.4) + '" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>';
        badge = '<g><circle cx="184" cy="36" r="15" fill="#fde047" opacity="0.26"/><path d="M177 35 C177 29.5, 191 29.5, 191 35 C191 38.5, 188 40, 187.5 43 L180.5 43 C180 40, 177 38.5, 177 35 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.3"/><rect x="181" y="43.5" width="6" height="3.8" rx="1.2" fill="#cbd5e1" stroke="#475569" stroke-width="0.9"/><g stroke="#fde047" stroke-width="1.6" stroke-linecap="round"><line x1="184" y1="21" x2="184" y2="25"/><line x1="171" y1="28" x2="174" y2="30"/><line x1="197" y1="28" x2="194" y2="30"/><line x1="169" y1="37" x2="173" y2="37"/><line x1="199" y1="37" x2="195" y2="37"/></g></g>';
      } else if (e === 'comemorando') {
        sobr = '<path d="M' + (lx - 11) + ' ' + (by - 3) + ' Q' + lx + ' ' + (by - 8) + ' ' + (lx + 11) + ' ' + (by - 2.5) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>' +
               '<path d="M' + (rx - 11) + ' ' + (by - 2.5) + ' Q' + rx + ' ' + (by - 8) + ' ' + (rx + 11) + ' ' + (by - 3) + '" fill="none" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
        olhos = '<g fill="none" stroke="' + lid + '" stroke-width="2.6" stroke-linecap="round">' +
          '<path d="M' + (lx - rxE) + ' ' + (ey + 1.2) + ' Q' + lx + ' ' + (ey - 6.2) + ' ' + (lx + rxE) + ' ' + (ey + 1.2) + '"/>' +
          '<path d="M' + (rx - rxE) + ' ' + (ey + 1.2) + ' Q' + rx + ' ' + (ey - 6.2) + ' ' + (rx + rxE) + ' ' + (ey + 1.2) + '"/>' +
        '</g>';
        boca = '<path d="M96.5 ' + (my - 1.5) + ' Q110 ' + (my + 11) + ' 123.5 ' + (my - 1.5) + ' Q110 ' + (my + 1.2) + ' 96.5 ' + (my - 1.5) + ' Z" fill="#6b2737" stroke="' + mc + '" stroke-width="1.4" stroke-linejoin="round"/>' +
               '<path d="M99.5 ' + (my - 0.6) + ' Q110 ' + (my + 2.2) + ' 120.5 ' + (my - 0.6) + ' L119 ' + (my + 2.6) + ' Q110 ' + (my + 4) + ' 101 ' + (my + 2.6) + ' Z" fill="#ffffff"/>' +
               '<ellipse cx="110" cy="' + (my + 5.6) + '" rx="4.5" ry="2" fill="' + (ml || '#e8798a') + '" opacity="0.85"/>';
        badge = '<g><rect x="24" y="24" width="7" height="3.4" rx="1" fill="#f472b6" transform="rotate(-28 27 25)"/><rect x="42" y="36" width="6" height="3" rx="1" fill="#38bdf8" transform="rotate(24 45 37)"/><circle cx="34" cy="48" r="2.3" fill="#fde047"/><rect x="184" y="24" width="7" height="3.4" rx="1" fill="#34d399" transform="rotate(26 187 25)"/><rect x="172" y="40" width="6" height="3" rx="1" fill="#fb923c" transform="rotate(-22 175 41)"/><circle cx="193" cy="46" r="2.4" fill="#fde047"/></g>';
      }
      return { sobr: sobr, olhos: olhos, boca: boca, badge: badge };
    }

    // --- CONJUNTOS LENDÁRIOS DOS CRIADORES (TRAÇOS IMUTÁVEIS) ---
    if (eq.chapeu === 'lendario_capacete_87' && eq.roupa === 'dev_roupa_militar' && eq.efeito === 'dev_bandeira_brasil') {
      var r87 = renderRostoLendario(exp, {
        lx: 91, rx: 129, ey: 116, rxE: 7.6, ryE: 6.2, rI: 4.6, rP: 2.2, iris: '#2d1c12', lid: '#2c1d15',
        by: 105, bw: 3.6, bc: '#352319', my: 143.5, mc: '#9e6357', ml: '#c9887b',
        sobrNeutro: '<path d="M80 105 Q91 102 102 106" fill="none" stroke="#352319" stroke-width="3.6" stroke-linecap="round"/><path d="M118 106 Q129 102 140 105" fill="none" stroke="#352319" stroke-width="3.6" stroke-linecap="round"/>',
        olhosNeutro: '<g><ellipse cx="91" cy="116" rx="7.6" ry="6.2" fill="#ffffff"/><ellipse cx="129" cy="116" rx="7.6" ry="6.2" fill="#ffffff"/><circle cx="91.5" cy="116" r="4.6" fill="#2d1c12"/><circle cx="128.5" cy="116" r="4.6" fill="#2d1c12"/><circle cx="91.5" cy="116" r="2.2" fill="#0f0906"/><circle cx="128.5" cy="116" r="2.2" fill="#0f0906"/><circle cx="93.3" cy="114.2" r="1.4" fill="#ffffff"/><circle cx="130.3" cy="114.2" r="1.4" fill="#ffffff"/><path d="M83 114 Q91 108.5 99 114" fill="none" stroke="#2c1d15" stroke-width="2.2" stroke-linecap="round"/><path d="M121 114 Q129 108.5 137 114" fill="none" stroke="#2c1d15" stroke-width="2.2" stroke-linecap="round"/></g>',
        bocaNeutro: '<path d="M99 143.5 Q110 141.5 121 143.5" fill="none" stroke="#9e6357" stroke-width="2.3" stroke-linecap="round"/><path d="M101 145 Q110 148.5 119 145" fill="#c9887b" opacity="0.55"/>'
      });
      return (
        '<svg ' + svgAttrsLend + ' role="img" aria-label="Soldado 87 — Conjunto Lendário dos Criadores">' +
          '<defs>' +
            '<linearGradient id="s87_sky_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0b1714"/><stop offset="48%" stop-color="#193326"/><stop offset="82%" stop-color="#4e5932"/><stop offset="100%" stop-color="#c48a3a"/></linearGradient>' +
            '<radialGradient id="s87_glow_' + u + '" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#fbbf24" stop-opacity="0.34"/><stop offset="60%" stop-color="#84cc16" stop-opacity="0.10"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/></radialGradient>' +
            '<linearGradient id="s87_skin_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7dfd0"/><stop offset="65%" stop-color="#ecc8b2"/><stop offset="100%" stop-color="#d8ac91"/></linearGradient>' +
            '<linearGradient id="s87_helm_' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#556b3d"/><stop offset="52%" stop-color="#3b4d2b"/><stop offset="100%" stop-color="#24301a"/></linearGradient>' +
            '<linearGradient id="s87_uni_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#56693e"/><stop offset="100%" stop-color="#374528"/></linearGradient>' +
            '<clipPath id="s87_uniClip_' + u + '"><path d="M36 240 C42 184, 72 167, 110 167 C148 167, 178 184, 184 240 Z"/></clipPath>' +
            '<clipPath id="s87_helmClip_' + u + '"><path d="M58 97 C57 52, 78 34, 110 34 C142 34, 163 52, 162 97 Q110 83 58 97 Z"/></clipPath>' +
          '</defs>' +
          '<rect width="220" height="240" rx="16" fill="url(#s87_sky_' + u + ')"/>' +
          '<rect width="220" height="240" rx="16" fill="url(#s87_glow_' + u + ')"/>' +
          '<g stroke="#a3e635" stroke-opacity="0.18" fill="none"><circle cx="110" cy="112" r="46" stroke-width="1"/><circle cx="110" cy="112" r="72" stroke-width="1" stroke-dasharray="4 4"/><circle cx="110" cy="112" r="96" stroke-width="1.2"/><line x1="110" y1="12" x2="110" y2="212" stroke-width="0.8"/><line x1="10" y1="112" x2="210" y2="112" stroke-width="0.8"/></g>' +
          '<path class="lr-radar" d="M110 112 L182 54 A92 92 0 0 1 200 106 Z" fill="#bef264" fill-opacity="0.12"/>' +
          '<path d="M0 176 L34 150 L72 168 L114 146 L156 164 L194 144 L220 158 L220 240 L0 240 Z" fill="#18271c" opacity="0.82"/>' +
          '<path d="M0 192 L48 172 L96 186 L152 170 L220 186 L220 240 L0 240 Z" fill="#101b13" opacity="0.9"/>' +
          '<g fill="#0c150f" opacity="0.9"><rect x="20" y="132" width="16" height="9" rx="1"/><polygon points="17,132 39,132 28,125"/><line x1="22" y1="141" x2="18" y2="168" stroke="#0c150f" stroke-width="2"/><line x1="34" y1="141" x2="38" y2="168" stroke="#0c150f" stroke-width="2"/><line x1="20" y1="154" x2="36" y2="154" stroke="#0c150f" stroke-width="1.4"/><rect x="24" y="134" width="8" height="4" fill="#fbbf24" opacity="0.65"/></g>' +
          '<g class="lr-radio" stroke="#d9f99d" stroke-opacity="0.35" stroke-width="1.2" fill="none"><line x1="186" y1="126" x2="186" y2="152"/><circle cx="186" cy="124" r="2" fill="#facc15" stroke="none" opacity="0.75"/><path d="M180 120 A8 8 0 0 1 192 120"/><path d="M177 116 A12 12 0 0 1 195 116"/></g>' +
          '<g stroke="#facc15" stroke-width="1.8" stroke-opacity="0.55" fill="none"><path d="M12 24 L12 12 L24 12"/><path d="M196 12 L208 12 L208 24"/><path d="M12 216 L12 228 L24 228"/><path d="M196 228 L208 228 L208 216"/></g>' +
          '<g fill="#fde047"><circle cx="34" cy="46" r="1.8" opacity="0.8"/><circle cx="184" cy="42" r="2.2" opacity="0.85"/><circle cx="196" cy="84" r="1.5" opacity="0.65"/><circle cx="26" cy="96" r="1.4" opacity="0.6"/><circle cx="168" cy="28" r="1.2" opacity="0.7"/></g>' +
          '<text x="200" y="29" text-anchor="end" font-family="monospace" font-size="8.6" font-weight="700" fill="#fde047" opacity="0.62">Unesp - FCT</text>' +
          '<path d="M36 240 C42 184, 72 167, 110 167 C148 167, 178 184, 184 240 Z" fill="url(#s87_uni_' + u + ')"/>' +
          '<g clip-path="url(#s87_uniClip_' + u + ')">' +
            '<path d="M36 196 Q58 186 72 204 Q60 220 42 216 Z" fill="#2c3a20"/><path d="M84 172 Q104 180 98 198 Q78 196 80 178 Z" fill="#634832"/><path d="M124 176 Q148 168 158 188 Q142 204 122 194 Z" fill="#2b381f"/><path d="M150 206 Q174 196 184 218 Q168 232 148 224 Z" fill="#634832"/><path d="M56 220 Q82 210 92 232 Q74 244 52 236 Z" fill="#5e4631"/><path d="M104 212 Q128 202 138 224 Q122 242 100 232 Z" fill="#28351d"/><path d="M64 178 Q78 172 82 186 Q68 192 60 184 Z" fill="#a89a70" opacity="0.72"/><path d="M138 196 Q152 190 156 204 Q142 210 134 202 Z" fill="#a89a70" opacity="0.72"/><path d="M90 228 Q104 222 108 236 Q94 242 86 234 Z" fill="#a89a70" opacity="0.65"/><path d="M40 224 Q52 218 54 232 Q42 236 38 228 Z" fill="#26331b"/>' +
            '<path d="M36 240 C39 218, 45 206, 58 202 C56 216, 54 228, 53 240 Z" fill="rgba(15,23,42,0.22)"/><path d="M184 240 C181 218, 175 206, 162 202 C164 216, 166 228, 167 240 Z" fill="rgba(15,23,42,0.22)"/>' +
            '<path d="M38 225 Q48 220 58 226 L56 236 Q46 232 36 236 Z" fill="#6b7a4b" stroke="#2c3a20" stroke-width="1.2"/><path d="M182 225 Q172 220 162 226 L164 236 Q174 232 184 236 Z" fill="#6b7a4b" stroke="#2c3a20" stroke-width="1.2"/>' +
            '<rect x="106" y="178" width="8" height="62" fill="#3a4a2a" opacity="0.65"/><line x1="110" y1="180" x2="110" y2="240" stroke="#1f2916" stroke-width="1.4"/>' +
            '<rect x="63" y="201" width="36" height="6.8" rx="1.2" fill="#465734" stroke="#232e19" stroke-width="0.9"/><text x="81" y="206.1" text-anchor="middle" font-family="sans-serif" font-size="4.6" font-weight="800" fill="#161f10" letter-spacing="0.1">Prof. Foton</text>' +
            '<rect x="75" y="209.5" width="12" height="7" rx="1" fill="#5e6f48" stroke="#232e19" stroke-width="0.8"/><text x="81" y="214.8" text-anchor="middle" font-family="sans-serif" font-size="4.8" font-weight="800" fill="#161f10">O-</text>' +
            '<path d="M64 218 L98 218 L97 238 L65 238 Z" fill="#435331" fill-opacity="0.55" stroke="#232e19" stroke-width="1"/><path d="M64 218 L98 218 L95 224 L67 224 Z" fill="#4d5f39" stroke="#232e19" stroke-width="0.9"/>' +
            '<rect x="121" y="201" width="36" height="6.8" rx="1.2" fill="#465734" stroke="#232e19" stroke-width="0.9"/><text x="139" y="206.1" text-anchor="middle" font-family="sans-serif" font-size="4.5" font-weight="800" fill="#161f10">Unesp - FCT</text>' +
            '<path d="M122 210 L156 210 L155 234 L123 234 Z" fill="#435331" fill-opacity="0.55" stroke="#232e19" stroke-width="1"/><path d="M122 210 L156 210 L153 217 L125 217 Z" fill="#4d5f39" stroke="#232e19" stroke-width="0.9"/>' +
            '<g transform="translate(164 196) rotate(8)"><rect x="0" y="0" width="14" height="10" rx="1.2" fill="#15803d" stroke="#14532d" stroke-width="0.8"/><polygon points="7,1.4 12.6,5 7,8.6 1.4,5" fill="#facc15"/><circle cx="7" cy="5" r="2.2" fill="#1d4ed8"/><path d="M5 4.8 Q7 4.2 9 5.3" fill="none" stroke="#ffffff" stroke-width="0.6"/></g>' +
          '</g>' +
          '<path d="M93 166 L110 186 L127 166 Z" fill="#232e1a"/><path d="M94 166 L80 183 L98 190 L108 182 Z" fill="#51633b" stroke="#24301a" stroke-width="1.3" stroke-linejoin="round"/><path d="M126 166 L140 183 L122 190 L112 182 Z" fill="#51633b" stroke="#24301a" stroke-width="1.3" stroke-linejoin="round"/>' +
          '<g transform="translate(91 178) rotate(-18)"><rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" fill="#166534" stroke="#e2e8f0" stroke-width="0.9"/><text x="0" y="2" text-anchor="middle" font-family="sans-serif" font-size="5" font-weight="800" fill="#f8fafc">TG</text></g>' +
          '<g transform="translate(129 178) rotate(18)"><rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" fill="#166534" stroke="#e2e8f0" stroke-width="0.9"/><text x="0" y="2" text-anchor="middle" font-family="sans-serif" font-size="5" font-weight="800" fill="#f8fafc">TG</text></g>' +
          '<rect x="97" y="151" width="26" height="24" rx="10" fill="#d9ad92"/><path d="M97 156 Q110 164 123 156 L123 163 Q110 170 97 163 Z" fill="rgba(120,60,35,0.16)"/>' +
          '<ellipse cx="67" cy="120" rx="6.2" ry="9.8" fill="#e0b59b"/><ellipse cx="153" cy="120" rx="6.2" ry="9.8" fill="#e0b59b"/><path d="M66 116 Q64 120 67 124" fill="none" stroke="#c39276" stroke-width="1.4" stroke-linecap="round"/><path d="M154 116 Q156 120 153 124" fill="none" stroke="#c39276" stroke-width="1.4" stroke-linecap="round"/>' +
          '<path d="M68 108 C68 74, 86 58, 110 58 C134 58, 152 74, 152 108 C152 138, 134 162, 110 162 C86 162, 68 138, 68 108 Z" fill="url(#s87_skin_' + u + ')"/>' +
          '<path d="M68 104 C68 78, 84 66, 110 66 C136 66, 152 78, 152 104 L147 104 C145 86, 134 79, 110 79 C86 79, 75 86, 73 104 Z" fill="#3a2a20"/><path d="M68 102 L72 114 L68 113 Z M152 102 L148 114 L152 113 Z" fill="#3a2a20" opacity="0.8"/>' +
          r87.sobr +
          r87.olhos +
          '<path d="M110 116 L108.5 129 Q110 133 114 130" fill="none" stroke="#b9866b" stroke-width="2.3" stroke-linecap="round"/>' +
          r87.boca +
          '<path d="M67 94 Q110 81 153 94" fill="none" stroke="rgba(15,23,42,0.26)" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M66 95 C64 114, 66 134, 76 146" fill="none" stroke="#2f3a24" stroke-width="3.2" stroke-linecap="round"/><path d="M154 95 C156 114, 154 134, 144 146" fill="none" stroke="#2f3a24" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M58 97 C57 52, 78 34, 110 34 C142 34, 163 52, 162 97 Q110 83 58 97 Z" fill="url(#s87_helm_' + u + ')" stroke="#1e2816" stroke-width="2"/>' +
          '<g clip-path="url(#s87_helmClip_' + u + ')"><path d="M64 62 Q82 54 90 70 Q76 80 62 74 Z" fill="#2b381f" opacity="0.82"/><path d="M126 48 Q148 44 156 64 Q140 72 126 64 Z" fill="#5e4631" opacity="0.78"/><path d="M96 42 Q114 38 122 54 Q106 60 94 52 Z" fill="#707f52" opacity="0.55"/><path d="M74 80 Q92 74 102 88 Q84 94 72 88 Z" fill="#5e4631" opacity="0.72"/><path d="M132 76 Q148 70 158 84 Q142 92 130 84 Z" fill="#24301a" opacity="0.8"/><path d="M78 48 Q110 38 140 48" fill="none" stroke="#d9f99d" stroke-width="2.4" stroke-linecap="round" opacity="0.22"/></g>' +
          '<path d="M59 86 Q110 73 161 86" fill="none" stroke="#1f2917" stroke-width="6.5" stroke-linecap="round"/><path d="M60 86 Q110 73 160 86" fill="none" stroke="#475935" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="14 6"/>' +
          '<rect x="97" y="57" width="26" height="16" rx="3.5" fill="#1e2816" fill-opacity="0.86" stroke="#eab308" stroke-width="1.3"/><text x="110" y="69" text-anchor="middle" font-family="monospace" font-size="11.5" font-weight="900" fill="#fde047" letter-spacing="0.6">87</text>' +
          '<path d="M56 97 Q110 82 164 97" fill="none" stroke="#182012" stroke-width="3.6" stroke-linecap="round"/>' +
          r87.badge +
        '</svg>'
      );
    }
    if (eq.efeito === 'lendario_supertucano' && eq.roupa === 'dev_roupa_piloto') {
      var rpa = renderRostoLendario(exp, {
        lx: 91, rx: 129, ey: 116, rxE: 7.2, ryE: 5.6, rI: 4.3, rP: 2.1, iris: '#271911', lid: '#281a12',
        by: 105, bw: 3.2, bc: '#2d2018', my: 143, mc: '#8f574b', ml: '#ba796b',
        sobrNeutro: '<path d="M80 105 Q91 101 102 105" fill="none" stroke="#2d2018" stroke-width="3.2" stroke-linecap="round"/><path d="M118 105 Q129 101 140 105" fill="none" stroke="#2d2018" stroke-width="3.2" stroke-linecap="round"/>',
        olhosNeutro: '<g><ellipse cx="91" cy="116" rx="7.2" ry="5.6" fill="#ffffff"/><ellipse cx="129" cy="116" rx="7.2" ry="5.6" fill="#ffffff"/><circle cx="91.5" cy="116" r="4.3" fill="#271911"/><circle cx="128.5" cy="116" r="4.3" fill="#271911"/><circle cx="91.5" cy="116" r="2.1" fill="#0d0805"/><circle cx="128.5" cy="116" r="2.1" fill="#0d0805"/><circle cx="93.2" cy="114.4" r="1.3" fill="#ffffff"/><circle cx="130.2" cy="114.4" r="1.3" fill="#ffffff"/><path d="M83.5 114 Q91 109.5 98.5 114" fill="none" stroke="#281a12" stroke-width="2" stroke-linecap="round"/><path d="M121.5 114 Q129 109.5 136.5 114" fill="none" stroke="#281a12" stroke-width="2" stroke-linecap="round"/></g>',
        bocaNeutro: '<path d="M98.5 143 Q110 145.5 121.5 143" fill="none" stroke="#8f574b" stroke-width="2.2" stroke-linecap="round"/><path d="M101 144.8 Q110 148.2 119 144.8" fill="#ba796b" opacity="0.5"/>'
      });
      return (
        '<svg ' + svgAttrsLend + ' role="img" aria-label="O Garoto do Avião — Conjunto Lendário dos Criadores">' +
          '<defs>' +
            '<linearGradient id="pa_sky_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0b3558"/><stop offset="48%" stop-color="#1d74b8"/><stop offset="82%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#fef08a"/></linearGradient>' +
            '<radialGradient id="pa_sun_' + u + '" cx="78%" cy="24%" r="36%"><stop offset="0%" stop-color="#fef9c3" stop-opacity="0.72"/><stop offset="45%" stop-color="#fde047" stop-opacity="0.22"/><stop offset="100%" stop-color="#fde047" stop-opacity="0"/></radialGradient>' +
            '<linearGradient id="pa_skin_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ecc6a8"/><stop offset="65%" stop-color="#ddb08d"/><stop offset="100%" stop-color="#c6936f"/></linearGradient>' +
            '<linearGradient id="pa_hair_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4a372c"/><stop offset="100%" stop-color="#281d17"/></linearGradient>' +
            '<linearGradient id="pa_jacket_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#273449"/><stop offset="100%" stop-color="#141c29"/></linearGradient>' +
          '</defs>' +
          '<rect width="220" height="240" rx="16" fill="url(#pa_sky_' + u + ')"/>' +
          '<rect width="220" height="240" rx="16" fill="url(#pa_sun_' + u + ')"/>' +
          '<g stroke="#e0f2fe" stroke-opacity="0.25" fill="none"><circle cx="110" cy="112" r="76" stroke-width="1.2"/><circle cx="110" cy="112" r="68" stroke-width="0.9" stroke-dasharray="2 5"/><line x1="110" y1="28" x2="110" y2="38" stroke-width="1.5"/><line x1="26" y1="112" x2="36" y2="112" stroke-width="1.5"/><line x1="184" y1="112" x2="194" y2="112" stroke-width="1.5"/></g>' +
          '<text x="110" y="24" text-anchor="middle" font-family="monospace" font-size="8" font-weight="700" fill="#e0f2fe" opacity="0.55">N 360°</text>' +
          '<g fill="#fef9c3" opacity="0.14"><polygon points="174,48 116,120 132,128"/><polygon points="174,48 156,144 174,146"/><polygon points="174,48 92,84 102,96"/></g>' +
          '<path d="M136 66 Q154 62 172 56" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.55"/>' +
          '<g class="lr-plane" transform="translate(174 52) rotate(-14)"><path d="M-14 0 L8 -2 L14 0 L8 2.5 L-14 2 Z" fill="#f8fafc" stroke="#1e3a8a" stroke-width="0.7"/><rect x="-4" y="-8" width="5" height="16" rx="1.2" fill="#e2e8f0" stroke="#1e3a8a" stroke-width="0.7" transform="skewX(-12)"/><polygon points="-14,0 -18,-5 -12,-1" fill="#ef4444"/><ellipse cx="14.5" cy="0" rx="1.2" ry="5.5" fill="#ffffff" opacity="0.75"/></g>' +
          '<g opacity="0.92"><path d="M-8 164 C4 146, 28 144, 42 154 C52 142, 74 146, 80 162 L80 184 L-8 184 Z" fill="#f0f9ff"/><path d="M144 156 C154 140, 178 138, 192 148 C202 142, 218 146, 226 160 L226 184 L144 184 Z" fill="#f0f9ff"/><path d="M-8 176 C14 164, 44 166, 62 178 L62 204 L-8 204 Z" fill="#bae6fd" opacity="0.65"/><path d="M156 172 C178 160, 204 162, 226 176 L226 204 L156 204 Z" fill="#bae6fd" opacity="0.65"/></g>' +
          '<path d="M14 58 C20 48, 36 48, 44 54 C50 50, 62 52, 64 60 Z" fill="#ffffff" opacity="0.65"/>' +
          '<path d="M38 240 C44 184, 74 167, 110 167 C146 167, 176 184, 182 240 Z" fill="url(#pa_jacket_' + u + ')"/>' +
          '<path d="M38 240 C41 218, 47 206, 60 203 C58 216, 56 228, 55 240 Z" fill="rgba(15,23,42,0.28)"/><path d="M182 240 C179 218, 173 206, 160 203 C162 216, 164 228, 165 240 Z" fill="rgba(15,23,42,0.28)"/>' +
          '<polygon points="94,167 126,167 110,206" fill="#86efac"/><path d="M104 184 L110 204 L116 184" fill="none" stroke="#22c55e" stroke-width="1.4" opacity="0.65"/>' +
          '<path d="M93 166 L79 184 L98 193 L106 181 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round"/><path d="M127 166 L141 184 L122 193 L114 181 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round"/>' +
          '<line x1="110" y1="205" x2="110" y2="240" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 2"/><rect x="108" y="205" width="4" height="6" rx="1" fill="#cbd5e1"/>' +
          '<g transform="translate(80 206)"><path d="M-13 -2 L-4 -2 L-2 2 L-11 2 Z M13 -2 L4 -2 L2 2 L11 2 Z" fill="#facc15" stroke="#854d0e" stroke-width="0.7"/><path d="M-11 2.2 L-4 2.2 L-3 4.5 L-9 4.5 Z M11 2.2 L4 2.2 L3 4.5 L9 4.5 Z" fill="#eab308" stroke="#854d0e" stroke-width="0.6"/><circle cx="0" cy="0.8" r="4" fill="#1d4ed8" stroke="#fde047" stroke-width="1.1"/><polygon points="0,-1.8 0.9,0.5 3.1,0.5 1.3,1.7 1.9,3.8 0,2.5 -1.9,3.8 -1.3,1.7 -3.1,0.5 -0.9,0.5" fill="#fde047" transform="scale(0.62) translate(0 0.8)"/></g>' +
          '<rect x="124" y="204" width="32" height="22" rx="3" fill="#1b2638" stroke="#334155" stroke-width="1.2"/><line x1="126" y1="209" x2="154" y2="209" stroke="#64748b" stroke-width="1.4"/>' +
          '<g transform="translate(169 208)"><circle cx="0" cy="0" r="7" fill="#0284c7" stroke="#facc15" stroke-width="1.2"/><path d="M-4 1 L4 -2 L1 3 Z" fill="#ffffff"/></g>' +
          '<rect x="64" y="173" width="18" height="7" rx="2" fill="#0f172a" stroke="#334155" stroke-width="0.9" transform="rotate(-18 73 176)"/><line x1="70" y1="173" x2="72" y2="179" stroke="#facc15" stroke-width="1.8" transform="rotate(-18 73 176)"/>' +
          '<rect x="138" y="173" width="18" height="7" rx="2" fill="#0f172a" stroke="#334155" stroke-width="0.9" transform="rotate(18 147 176)"/><line x1="150" y1="173" x2="148" y2="179" stroke="#facc15" stroke-width="1.8" transform="rotate(18 147 176)"/>' +
          '<rect x="97" y="151" width="26" height="24" rx="10" fill="#ca9875"/><path d="M97 156 Q110 164 123 156 L123 163 Q110 170 97 163 Z" fill="rgba(95,48,24,0.18)"/>' +
          '<path d="M62 112 C58 58, 76 37, 110 37 C144 37, 162 58, 158 112" fill="none" stroke="#1e293b" stroke-width="6.5" stroke-linecap="round"/><path d="M84 41 Q110 35 136 41" fill="none" stroke="#334155" stroke-width="8.5" stroke-linecap="round"/><path d="M88 39 Q110 34 132 39" fill="none" stroke="#64748b" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>' +
          '<ellipse cx="68" cy="120" rx="6" ry="9.5" fill="#d19f7c"/><ellipse cx="152" cy="120" rx="6" ry="9.5" fill="#d19f7c"/>' +
          '<path d="M68 108 C68 74, 86 58, 110 58 C134 58, 152 74, 152 108 C152 138, 134 162, 110 162 C86 162, 68 138, 68 108 Z" fill="url(#pa_skin_' + u + ')"/>' +
          '<path d="M67 104 C65 76, 73 56, 92 48 C108 42, 132 45, 146 60 C154 70, 155 86, 153 104 L147 104 C147 88, 143 78, 134 73 C122 77, 108 75, 96 69 C82 72, 74 84, 73 104 Z" fill="url(#pa_hair_' + u + ')"/><path d="M86 58 Q104 49 124 56 Q136 60 144 68" fill="none" stroke="#6b5143" stroke-width="2.1" stroke-linecap="round" opacity="0.55"/><path d="M94 64 Q112 58 132 66" fill="none" stroke="#1e1510" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>' +
          rpa.sobr +
          rpa.olhos +
          '<path d="M110 115 L108.5 129 Q110 133.5 114.5 130.5" fill="none" stroke="#a67454" stroke-width="2.3" stroke-linecap="round"/>' +
          rpa.boca +
          '<g><rect x="74" y="107.5" width="30" height="17.5" rx="4" fill="#e0f2fe" fill-opacity="0.14" stroke="#475569" stroke-width="2.3"/><rect x="116" y="107.5" width="30" height="17.5" rx="4" fill="#e0f2fe" fill-opacity="0.14" stroke="#475569" stroke-width="2.3"/><path d="M104 113 Q110 111 116 113" fill="none" stroke="#475569" stroke-width="2.1"/><line x1="68" y1="113" x2="74" y2="113" stroke="#475569" stroke-width="2.1"/><line x1="146" y1="113" x2="152" y2="113" stroke="#475569" stroke-width="2.1"/><g class="lr-lens-glint"><line x1="79" y1="111" x2="86" y2="122" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity="0.35"/><line x1="121" y1="111" x2="128" y2="122" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity="0.35"/></g></g>' +
          '<rect x="55" y="105" width="13" height="28" rx="6" fill="#0f172a" stroke="#475569" stroke-width="1.5"/><rect x="57.5" y="110" width="6" height="18" rx="3" fill="#334155"/><circle cx="60.5" cy="119" r="2.2" fill="#38bdf8"/>' +
          '<rect x="152" y="105" width="13" height="28" rx="6" fill="#0f172a" stroke="#475569" stroke-width="1.5"/><rect x="156.5" y="110" width="6" height="18" rx="3" fill="#334155"/><circle cx="159.5" cy="119" r="2.2" fill="#38bdf8"/>' +
          '<path d="M62 128 C64 142, 78 148, 95 147" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="97.5" cy="147" rx="4.2" ry="2.8" fill="#0f172a" stroke="#64748b" stroke-width="0.9"/>' +
          rpa.badge +
        '</svg>'
      );
    }
    if (eq.costas === 'lendario_skate' && eq.roupa === 'dev_roupa_skate') {
      var rgs = renderRostoLendario(exp, {
        lx: 92.5, rx: 127.5, ey: 113.5, rxE: 6.3, ryE: 4.9, rI: 3.7, rP: 1.8, iris: '#3f2b1d', lid: '#2b1a12',
        by: 102, bw: 2.3, bc: '#54392a', my: 137.5, mc: '#8e4e52', ml: '#d68b8f',
        sobrNeutro: '<path d="M82 102 Q92 99 102 102" fill="none" stroke="#54392a" stroke-width="2.3" stroke-linecap="round"/><path d="M118 102 Q128 99 138 102" fill="none" stroke="#54392a" stroke-width="2.3" stroke-linecap="round"/>',
        olhosNeutro: '<g><ellipse cx="92.5" cy="113.5" rx="6.3" ry="4.9" fill="#ffffff"/><ellipse cx="127.5" cy="113.5" rx="6.3" ry="4.9" fill="#ffffff"/><circle cx="92.8" cy="113.5" r="3.7" fill="#3f2b1d"/><circle cx="127.2" cy="113.5" r="3.7" fill="#3f2b1d"/><circle cx="92.8" cy="113.5" r="1.8" fill="#140b06"/><circle cx="127.2" cy="113.5" r="1.8" fill="#140b06"/><circle cx="94.2" cy="112.1" r="1.25" fill="#ffffff"/><circle cx="128.6" cy="112.1" r="1.25" fill="#ffffff"/><path d="M85.6 112.2 Q92.5 107.4 99.4 112.2" fill="none" stroke="#2b1a12" stroke-width="1.9" stroke-linecap="round"/><path d="M120.6 112.2 Q127.5 107.4 134.4 112.2" fill="none" stroke="#2b1a12" stroke-width="1.9" stroke-linecap="round"/></g>',
        bocaNeutro: '<g><path d="M96.5 137.5 Q103 135 110 136.4 Q117 135 123.5 137.5 Q110 139.6 96.5 137.5 Z" fill="#ba6e72"/><path d="M98 138 Q110 145.2 122 138 Q110 140.4 98 138 Z" fill="#d68b8f"/><path d="M95 136.8 Q110 140.2 125 136.8" fill="none" stroke="#8e4e52" stroke-width="1.1" stroke-linecap="round" opacity="0.78"/><path d="M105.5 141.6 Q110 142.8 114.5 141.6" fill="none" stroke="#fce7f3" stroke-width="0.95" stroke-linecap="round" opacity="0.65"/><path d="M94.2 135.2 Q93.6 137.4 95 138.8 M125.8 135.2 Q126.4 137.4 125 138.8" fill="none" stroke="#c58f75" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/></g>'
      });
      return (
        '<svg ' + svgAttrsLend + ' role="img" aria-label="A Garota do Skate — Conjunto Lendário dos Criadores">' +
          '<defs>' +
            '<linearGradient id="gs_sky_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="42%" stop-color="#6d28d9"/><stop offset="74%" stop-color="#db2777"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient>' +
            '<radialGradient id="gs_sun_' + u + '" cx="50%" cy="68%" r="46%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.75"/><stop offset="45%" stop-color="#fb923c" stop-opacity="0.28"/><stop offset="100%" stop-color="#fb923c" stop-opacity="0"/></radialGradient>' +
            '<linearGradient id="gs_skin_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f6dfd0"/><stop offset="62%" stop-color="#e9c4b0"/><stop offset="100%" stop-color="#d6aa92"/></linearGradient>' +
            '<linearGradient id="gs_neck_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dfbaa3"/><stop offset="42%" stop-color="#ecc7b2"/><stop offset="100%" stop-color="#e2b8a0"/></linearGradient>' +
            '<linearGradient id="gs_hair_back_' + u + '" gradientUnits="userSpaceOnUse" x1="0" y1="45" x2="0" y2="240"><stop offset="0%" stop-color="#4d3223"/><stop offset="26%" stop-color="#5f3f2d"/><stop offset="56%" stop-color="#4b3122"/><stop offset="82%" stop-color="#583b29"/><stop offset="100%" stop-color="#3e261a"/></linearGradient>' +
            '<linearGradient id="gs_hair_' + u + '" gradientUnits="userSpaceOnUse" x1="0" y1="45" x2="0" y2="240"><stop offset="0%" stop-color="#5d3e2d"/><stop offset="25%" stop-color="#75513b"/><stop offset="56%" stop-color="#5d3d2b"/><stop offset="82%" stop-color="#714d36"/><stop offset="100%" stop-color="#4d3122"/></linearGradient>' +
            '<radialGradient id="gs_crown_glow_' + u + '" cx="60%" cy="24%" r="38%"><stop offset="0%" stop-color="#c99c7a" stop-opacity="0.24"/><stop offset="65%" stop-color="#9b6e50" stop-opacity="0.08"/><stop offset="100%" stop-color="#5d3e2d" stop-opacity="0"/></radialGradient>' +
            '<linearGradient id="gs_denim_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5e86ad"/><stop offset="100%" stop-color="#355475"/></linearGradient>' +
            '<linearGradient id="gs_deck_' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f97316"/><stop offset="50%" stop-color="#ec4899"/><stop offset="100%" stop-color="#06b6d4"/></linearGradient>' +
          '</defs>' +
          '<rect width="220" height="240" rx="16" fill="url(#gs_sky_' + u + ')"/>' +
          '<rect width="220" height="240" rx="16" fill="url(#gs_sun_' + u + ')"/>' +
          '<circle cx="110" cy="146" r="44" fill="#fde047" opacity="0.26"/>' +
          '<g fill="#1e1b4b" opacity="0.55"><rect x="8" y="132" width="18" height="50"/><rect x="28" y="120" width="14" height="62"/><rect x="176" y="124" width="16" height="58"/><rect x="194" y="136" width="18" height="46"/></g>' +
          '<path d="M0 156 C22 156, 36 178, 56 184 L164 184 C184 178, 198 156, 220 156 L220 240 L0 240 Z" fill="#1e1b4b" opacity="0.78"/>' +
          '<path d="M0 156 C22 156, 36 178, 56 184 L164 184 C184 178, 198 156, 220 156" fill="none" stroke="#f472b6" stroke-width="2" opacity="0.75"/>' +
          '<g stroke="#fde047" stroke-opacity="0.38" stroke-width="1.4" stroke-linecap="round"><line x1="18" y1="42" x2="44" y2="34"/><line x1="24" y1="50" x2="38" y2="46"/><line x1="176" y1="38" x2="202" y2="30"/><line x1="182" y1="46" x2="198" y2="41"/></g>' +
          '<g fill="#fef08a"><circle cx="30" cy="26" r="1.8" opacity="0.85"/><circle cx="188" cy="24" r="2" opacity="0.9"/><circle cx="56" cy="32" r="1.3" opacity="0.75"/><circle cx="202" cy="78" r="1.5" opacity="0.65"/></g>' +
          '<g class="lr-skate" transform="translate(132,146) rotate(38)">' +
            '<rect x="-18" y="-102" width="36" height="204" rx="18" fill="url(#gs_deck_' + u + ')" stroke="#fef08a" stroke-width="2.2"/>' +
            '<path d="M-12 -82 L12 -62 M-12 -52 L12 -32" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.5"/>' +
            '<circle cx="0" cy="-86" r="6.5" fill="#fde047" opacity="0.92"/>' +
            '<rect x="-22" y="-74" width="44" height="5.2" rx="2.5" fill="#e2e8f0" stroke="#334155" stroke-width="1.2"/>' +
            '<rect x="-27" y="-81" width="7.2" height="17" rx="3" fill="#fbbf24" stroke="#92400e" stroke-width="1.2"/>' +
            '<rect x="19.8" y="-81" width="7.2" height="17" rx="3" fill="#fbbf24" stroke="#92400e" stroke-width="1.2"/>' +
            '<rect x="-22" y="60" width="44" height="5.2" rx="2.5" fill="#e2e8f0" stroke="#334155" stroke-width="1.2"/>' +
            '<rect x="-27" y="53" width="7.2" height="17" rx="3" fill="#fbbf24" stroke="#92400e" stroke-width="1.2"/>' +
            '<rect x="19.8" y="53" width="7.2" height="17" rx="3" fill="#fbbf24" stroke="#92400e" stroke-width="1.2"/>' +
          '</g>' +
          '<g>' +
            '<path d="M64 76 C51 94, 57 110, 46 128 C37 142, 46 158, 36 176 C28 192, 37 210, 34 226 C32 233, 34 237, 36 240 L184 240 C186 237, 188 233, 186 226 C183 210, 192 192, 184 176 C174 158, 183 142, 174 128 C163 110, 169 94, 156 76 C144 54, 128 45, 110 45 C92 45, 76 54, 64 76 Z" fill="url(#gs_hair_back_' + u + ')"/>' +
            '<path d="M51 134 C43 148, 52 164, 43 182 C36 196, 44 212, 39 232 M169 134 C177 148, 168 164, 177 182 C184 196, 176 212, 181 232" fill="none" stroke="#2b180e" stroke-width="1.35" stroke-linecap="round" opacity="0.26"/>' +
            '<path d="M56 124 C49 138, 57 154, 49 170 C43 184, 50 200, 45 220 M164 124 C171 138, 163 154, 171 170 C177 184, 170 200, 175 220" fill="none" stroke="#9c7155" stroke-width="1.2" stroke-linecap="round" opacity="0.24"/>' +
          '</g>' +
          '<path d="M99 150 C100 160, 98 169, 93 178 L127 178 C122 169, 120 160, 121 150 Z" fill="url(#gs_neck_' + u + ')"/>' +
          '<path d="M100 153 Q110 160.5 120 153 C117 159.5, 103 159.5, 100 153 Z" fill="rgba(125,70,48,0.13)"/>' +
          '<path d="M46 240 C52 187, 74 169, 95 169 Q110 180 125 169 C146 169, 168 187, 174 240 Z" fill="#18181b"/>' +
          '<path d="M46 240 C52 187, 73 169, 94 169 L98 240 Z" fill="url(#gs_denim_' + u + ')" stroke="#253d56" stroke-width="1.3"/>' +
          '<path d="M174 240 C168 187, 147 169, 126 169 L122 240 Z" fill="url(#gs_denim_' + u + ')" stroke="#253d56" stroke-width="1.3"/>' +
          '<path d="M46 240 C49 218, 54 206, 65 203 C63 216, 61 228, 60 240 Z" fill="rgba(15,23,42,0.2)"/><path d="M174 240 C171 218, 166 206, 155 203 C157 216, 159 228, 160 240 Z" fill="rgba(15,23,42,0.2)"/>' +
          '<path d="M94 169 L81 186 L95 194 L98 180 Z" fill="#6b92b8" stroke="#253d56" stroke-width="1.2" stroke-linejoin="round"/><path d="M126 169 L139 186 L125 194 L122 180 Z" fill="#6b92b8" stroke="#253d56" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<line x1="94" y1="194" x2="95" y2="238" stroke="#93c5fd" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"/><line x1="126" y1="194" x2="125" y2="238" stroke="#93c5fd" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"/>' +
          '<path d="M64 206 L87 206 L85 225 L66 225 Z" fill="#4b7094" stroke="#253d56" stroke-width="1.1"/><path d="M64 206 L87 206 L75.5 214 Z" fill="#5d84aa" stroke="#253d56" stroke-width="1"/><circle cx="75.5" cy="211" r="1.7" fill="#b45309"/>' +
          '<path d="M133 206 L156 206 L154 225 L135 225 Z" fill="#4b7094" stroke="#253d56" stroke-width="1.1"/><path d="M133 206 L156 206 L144.5 214 Z" fill="#5d84aa" stroke="#253d56" stroke-width="1"/><circle cx="144.5" cy="211" r="1.7" fill="#b45309"/>' +
          '<path d="M146 170 Q114 202 74 240" fill="none" stroke="#1e293b" stroke-width="6.8" stroke-linecap="round"/><path d="M146 170 Q114 202 74 240" fill="none" stroke="#fbbf24" stroke-width="1.3" stroke-dasharray="5 5" opacity="0.72"/>' +
          '<g transform="translate(113 202) rotate(-42)"><rect x="-4.5" y="-5.5" width="9" height="11" rx="2" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/><line x1="-2.5" y1="0" x2="2.5" y2="0" stroke="#475569" stroke-width="1.2"/></g>' +
          '<path d="M73 107 C73 77, 88 61, 110 61 C132 61, 147 77, 147 107 C147 133, 130 156, 110 157 C90 156, 73 133, 73 107 Z" fill="url(#gs_skin_' + u + ')"/>' +
          '<ellipse cx="84" cy="127" rx="7.2" ry="3.8" fill="#f472b6" opacity="0.14"/><ellipse cx="136" cy="127" rx="7.2" ry="3.8" fill="#f472b6" opacity="0.14"/>' +
          '<g>' +
            '<path d="M91 50 C102 44, 126 43, 143 57 C155 68, 161 88, 158 112 C164 128, 157 144, 167 162 C175 178, 168 196, 176 214 C180 222, 178 228, 173 232 C170 223, 166 218, 162 213 C164 221, 162 229, 156 234 C153 224, 151 215, 148 205 C144 190, 153 176, 145 158 C139 145, 146 128, 145.5 112 C145.5 101, 144 93, 139.5 87 C131 79, 118 76, 105 76.5 C98 76.8, 93 75.2, 91 74.5 C87 77.5, 83 81.5, 80 87.5 C76 94, 74.5 101, 74.5 112 C74 128, 81 145, 75 158 C67 176, 76 190, 72 205 C69 215, 67 224, 64 234 C58 229, 56 221, 58 213 C54 218, 50 223, 47 232 C42 228, 40 222, 44 214 C52 196, 45 178, 53 162 C63 144, 56 128, 62 112 C59 88, 66 67, 78 56 C83 52, 87 50.5, 91 50 Z" fill="url(#gs_hair_' + u + ')"/>' +
            '<path d="M91 50 C102 44, 126 43, 143 57 C155 68, 161 88, 158 112 L145.5 112 C145.5 101, 144 93, 139.5 87 C131 79, 118 76, 105 76.5 C98 76.8, 93 75.2, 91 74.5 C87 77.5, 83 81.5, 80 87.5 C76 94, 74.5 101, 74.5 112 L62 112 C59 88, 66 67, 78 56 C83 52, 87 50.5, 91 50 Z" fill="url(#gs_crown_glow_' + u + ')"/>' +
            '<path d="M91 51 C92 59, 92 67, 91 74" fill="none" stroke="#341e13" stroke-width="1.2" stroke-linecap="round" opacity="0.38"/>' +
            '<path d="M94 52 C110 48, 130 53, 144 68 M96 59 C113 56, 132 62, 147 78 M88 55 C77 61, 69 73, 66 90" fill="none" stroke="#b58768" stroke-width="1.35" stroke-linecap="round" opacity="0.34"/>' +
            '<path d="M97 66 C113 64, 130 70, 143 84 M87 63 C78 69, 72 80, 69 96" fill="none" stroke="#362014" stroke-width="1.1" stroke-linecap="round" opacity="0.24"/>' +
            '<path d="M98 46 C112 41, 131 45, 145 57 M76 58 C70 65, 65 76, 63 88 M93 74 C98 79, 105 80, 111 78" fill="none" stroke="#6c4a35" stroke-width="1" stroke-linecap="round" opacity="0.5"/>' +
            '<path d="M67 116 C59 131, 69 147, 58 166 C51 181, 60 198, 51 221 M153 116 C161 131, 151 147, 162 166 C169 181, 160 198, 169 221" fill="none" stroke="#a4785b" stroke-width="1.3" stroke-linecap="round" opacity="0.32"/>' +
            '<path d="M73 128 C66 144, 75 160, 66 180 C60 194, 67 210, 61 226 M147 128 C154 144, 145 160, 154 180 C160 194, 153 210, 159 226" fill="none" stroke="#2e1a0f" stroke-width="1.15" stroke-linecap="round" opacity="0.24"/>' +
          '</g>' +
          rgs.sobr +
          rgs.olhos +
          '<path d="M105.8 124.2 Q110 127.6 114.2 124.2" fill="none" stroke="#c18b70" stroke-width="1.75" stroke-linecap="round"/><path d="M106.5 123.8 C105.2 124.8, 105.8 126, 107.4 125.7 M113.5 123.8 C114.8 124.8, 114.2 126, 112.6 125.7" fill="none" stroke="#b67f64" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/>' +
          rgs.boca +
          '<g>' +
            '<path d="M75.5 111.5 C76 105.2, 83 103.5, 92 103.8 C101 104, 106 107.2, 105.8 114.5 C105.5 123.5, 99.5 129, 90.5 129 C80.5 129, 75 121.5, 75.5 111.5 Z" fill="#ffffff" fill-opacity="0.09" stroke="#d6b588" stroke-width="1.35" stroke-linejoin="round"/>' +
            '<path d="M144.5 111.5 C144 105.2, 137 103.5, 128 103.8 C119 104, 114 107.2, 114.2 114.5 C114.5 123.5, 120.5 129, 129.5 129 C139.5 129, 145 121.5, 144.5 111.5 Z" fill="#ffffff" fill-opacity="0.09" stroke="#d6b588" stroke-width="1.35" stroke-linejoin="round"/>' +
            '<path d="M105.6 111.2 Q110 108.6 114.4 111.2" fill="none" stroke="#d6b588" stroke-width="1.35"/>' +
            '<line x1="71.5" y1="111" x2="75.5" y2="111" stroke="#d6b588" stroke-width="1.45"/><line x1="144.5" y1="111" x2="148.5" y2="111" stroke="#d6b588" stroke-width="1.45"/>' +
            '<g class="lr-lens-glint"><line x1="80.5" y1="109.5" x2="86" y2="123.5" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.28"/><line x1="120.5" y1="109.5" x2="126" y2="123.5" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.28"/></g>' +
          '</g>' +
          rgs.badge +
        '</svg>'
      );
    }
    if (eq.efeito === 'lendario_fusca_abacate' && eq.roupa === 'dev_roupa_volei') {
      var rdf = renderRostoLendario(exp, {
        lx: 91, rx: 129, ey: 116, rxE: 7.2, ryE: 5.6, rI: 4.2, rP: 2.0, iris: '#2d1c12', lid: '#2c1d15',
        by: 105, bw: 3.5, bc: '#2f2018', my: 143.5, mc: '#9e6357', ml: '#c9887b',
        sobrNeutro: '<path d="M79 105 Q91 101 102 105" fill="none" stroke="#2f2018" stroke-width="3.5" stroke-linecap="round"/><path d="M118 105 Q129 101 141 105" fill="none" stroke="#2f2018" stroke-width="3.5" stroke-linecap="round"/>',
        olhosNeutro: '<g><ellipse cx="91" cy="116" rx="7.2" ry="5.6" fill="#ffffff"/><ellipse cx="129" cy="116" rx="7.2" ry="5.6" fill="#ffffff"/><circle cx="91.5" cy="116" r="4.2" fill="#2d1c12"/><circle cx="128.5" cy="116" r="4.2" fill="#2d1c12"/><circle cx="91.5" cy="116" r="2" fill="#0f0906"/><circle cx="128.5" cy="116" r="2" fill="#0f0906"/><circle cx="93.1" cy="114.4" r="1.3" fill="#ffffff"/><circle cx="130.1" cy="114.4" r="1.3" fill="#ffffff"/><path d="M83.5 114 Q91 109.5 98.5 114" fill="none" stroke="#2c1d15" stroke-width="2" stroke-linecap="round"/><path d="M121.5 114 Q129 109.5 136.5 114" fill="none" stroke="#2c1d15" stroke-width="2" stroke-linecap="round"/></g>',
        bocaNeutro: '<path d="M98 143 Q110 150 122 143" fill="none" stroke="#9e6357" stroke-width="2.3" stroke-linecap="round"/>'
      });
      return (
        '<svg ' + svgAttrsLend + ' role="img" aria-label="O Dono do Fusca — Conjunto Lendário dos Criadores">' +
          '<defs>' +
            '<linearGradient id="df_sky_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0c4a6e"/><stop offset="45%" stop-color="#0284c7"/><stop offset="78%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#fde68a"/></linearGradient>' +
            '<radialGradient id="df_sun_' + u + '" cx="82%" cy="24%" r="36%"><stop offset="0%" stop-color="#fef9c3" stop-opacity="0.8"/><stop offset="50%" stop-color="#fde047" stop-opacity="0.24"/><stop offset="100%" stop-color="#fde047" stop-opacity="0"/></radialGradient>' +
            '<linearGradient id="df_car_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a3e635"/><stop offset="52%" stop-color="#78a832"/><stop offset="100%" stop-color="#4d7c0f"/></linearGradient>' +
            '<linearGradient id="df_skin_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7dccb"/><stop offset="65%" stop-color="#e9c1aa"/><stop offset="100%" stop-color="#d4a388"/></linearGradient>' +
            '<linearGradient id="df_jersey_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1d2226"/><stop offset="100%" stop-color="#0a0c0e"/></linearGradient>' +
          '</defs>' +
          '<rect width="220" height="240" rx="16" fill="url(#df_sky_' + u + ')"/>' +
          '<rect width="220" height="240" rx="16" fill="url(#df_sun_' + u + ')"/>' +
          '<path d="M0 168 Q44 146 96 164 Q158 144 220 162 L220 240 L0 240 Z" fill="#14532d" opacity="0.55"/>' +
          '<rect x="0" y="196" width="220" height="44" fill="#334155"/><line x1="0" y1="216" x2="220" y2="216" stroke="#fde047" stroke-width="2.4" stroke-dasharray="16 12" opacity="0.72"/>' +
          '<g transform="translate(0,2)">' +
            '<ellipse cx="110" cy="216" rx="102" ry="9" fill="rgba(15,23,42,0.45)"/>' +
            '<path d="M16 190 C14 156, 36 122, 108 118 C168 116, 188 146, 200 168 C212 172, 214 190, 206 200 L12 200 C8 196, 10 190, 16 190 Z" fill="url(#df_car_' + u + ')" stroke="#d9f99d" stroke-width="2"/>' +
            '<path d="M42 160 C50 134, 74 128, 106 128 L106 160 Z" fill="#bae6fd" stroke="#365314" stroke-width="1.8"/><path d="M114 128 C144 128, 166 138, 174 160 L114 160 Z" fill="#bae6fd" stroke="#365314" stroke-width="1.8"/>' +
            '<line x1="54" y1="134" x2="66" y2="156" stroke="#ffffff" stroke-width="2" opacity="0.55"/><line x1="128" y1="134" x2="140" y2="156" stroke="#ffffff" stroke-width="2" opacity="0.55"/>' +
            '<line x1="22" y1="176" x2="198" y2="176" stroke="#f1f5f9" stroke-width="3.2"/>' +
            '<g class="lr-headlight"><circle cx="203" cy="175" r="10" fill="#fef08a" opacity="0.32"/><ellipse cx="203" cy="175" rx="5" ry="7" fill="#fef08a" stroke="#cbd5e1" stroke-width="1.6"/></g>' +
            '<rect x="6" y="190" width="16" height="7" rx="3" fill="#e2e8f0" stroke="#64748b" stroke-width="1.2"/><rect x="198" y="190" width="16" height="7" rx="3" fill="#e2e8f0" stroke="#64748b" stroke-width="1.2"/>' +
            '<circle cx="46" cy="202" r="18" fill="#1e293b" stroke="#f8fafc" stroke-width="3.2"/><circle cx="46" cy="202" r="8" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="46" cy="202" r="3" fill="#94a3b8"/>' +
            '<circle cx="174" cy="202" r="18" fill="#1e293b" stroke="#f8fafc" stroke-width="3.2"/><circle cx="174" cy="202" r="8" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="174" cy="202" r="3" fill="#94a3b8"/>' +
          '</g>' +
          '<path d="M38 240 C44 184, 72 167, 110 167 C148 167, 176 184, 182 240 Z" fill="#e7be9f"/>' +
          '<path d="M38 240 C41 218, 47 204, 62 200 C60 215, 58 228, 58 240 Z" fill="#d19f82" opacity="0.55"/><path d="M182 240 C179 218, 173 204, 158 200 C160 215, 162 228, 162 240 Z" fill="#d19f82" opacity="0.55"/>' +
          '<path d="M61 240 C60 215, 61 192, 69 175 C82 169, 95 167, 110 167 C125 167, 138 169, 151 175 C159 192, 160 215, 159 240 Z" fill="url(#df_jersey_' + u + ')"/>' +
          '<path d="M73 173 L86 170 L82 183 L69 180 Z M147 173 L134 170 L138 183 L151 180 Z" fill="#059669" opacity="0.9"/>' +
          '<path d="M62 216 L71 224 L62 232 M62 226 L71 234 L62 240 M158 216 L149 224 L158 232 M158 226 L149 234 L158 240" fill="none" stroke="#10b981" stroke-width="2.6" stroke-linejoin="round"/>' +
          '<path d="M69 175 C61 193, 60 216, 61 240 M151 175 C159 193, 160 216, 159 240" fill="none" stroke="#059669" stroke-width="3.8" stroke-linecap="round"/>' +
          '<path d="M67.5 175 C59.5 193, 58.5 216, 59.5 240 M152.5 175 C160.5 193, 161.5 216, 160.5 240" fill="none" stroke="#f8fafc" stroke-width="1.2" stroke-linecap="round"/>' +
          '<polygon points="93,167 127,167 110,190" fill="#e7be9f"/><path d="M91 167 L110 192 L129 167" fill="none" stroke="#059669" stroke-width="4.4" stroke-linejoin="round"/><path d="M93 167 L110 189.5 L127 167" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>' +
          '<path d="M77 195 Q84 189 91 195 L89 200 L79 200 Z" fill="#be123c" stroke="#fda4af" stroke-width="0.6" opacity="0.92"/>' +
          '<g transform="translate(136 198)">' +
            '<g class="lr-stars" fill="#fde047"><circle cx="-6.5" cy="-10.5" r="0.9"/><circle cx="-3.3" cy="-12" r="0.9"/><circle cx="0" cy="-12.6" r="1"/><circle cx="3.3" cy="-12" r="0.9"/><circle cx="6.5" cy="-10.5" r="0.9"/></g>' +
            '<circle cx="0" cy="0" r="9.6" fill="#059669" stroke="#f8fafc" stroke-width="0.9"/>' +
            '<circle cx="0" cy="0" r="6.7" fill="#09090b" stroke="#d1fae5" stroke-width="0.55"/>' +
            '<path d="M-3.5 -3 L-2 -6.8 L0 -5.2 L2 -6.8 L3.5 -3 Z" fill="#10b981"/>' +
            '<path d="M-4.2 -2.2 L-2.8 -4.2 L-1.6 -2.4 L1.6 -2.4 L2.8 -4.2 L4.2 -2.2 L3.4 4.6 L1.8 6.4 L-1.8 6.4 L-3.4 4.6 Z" fill="#18181b" stroke="#f8fafc" stroke-width="0.7" stroke-linejoin="round"/>' +
            '<circle cx="-1.8" cy="-0.4" r="1.1" fill="#10b981"/><circle cx="1.8" cy="-0.4" r="1.1" fill="#10b981"/>' +
            '<path d="M-2 3.8 L-1.2 4.6 M2 3.8 L1.2 4.6" stroke="#f8fafc" stroke-width="0.7" stroke-linecap="round"/>' +
          '</g>' +
          '<text x="110" y="227" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="22" font-weight="900" letter-spacing="1">25</text>' +
          '<rect x="97" y="151" width="26" height="24" rx="10" fill="#d6a58a"/><path d="M97 156 Q110 164 123 156 L123 163 Q110 170 97 163 Z" fill="rgba(110,55,35,0.16)"/>' +
          '<ellipse cx="67" cy="120" rx="6.2" ry="9.8" fill="#dfb197"/><ellipse cx="153" cy="120" rx="6.2" ry="9.8" fill="#dfb197"/>' +
          '<path d="M68 108 C68 74, 86 58, 110 58 C134 58, 152 74, 152 108 C152 138, 134 162, 110 162 C86 162, 68 138, 68 108 Z" fill="url(#df_skin_' + u + ')"/>' +
          '<path d="M67 104 C66 68, 82 52, 110 52 C138 52, 154 68, 153 104 L147 104 C146 84, 136 74, 122 73 C116 73, 113 77, 110 80 C107 77, 104 73, 98 73 C84 74, 74 84, 73 104 Z" fill="#35261e"/><path d="M82 62 Q110 55 138 62" fill="none" stroke="#574033" stroke-width="1.8" stroke-linecap="round" opacity="0.4"/>' +
          rdf.sobr +
          rdf.olhos +
          '<path d="M110 116 L108.5 128 Q110 132 114 129" fill="none" stroke="#b9866b" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M69 124 C69 152, 87 166, 110 166 C133 166, 151 152, 151 124 C146 132, 140 139, 130 141 C128 151, 120 155, 110 155 C100 155, 92 151, 90 141 C80 139, 74 132, 69 124 Z" fill="#3f2d22" opacity="0.92"/>' +
          '<path d="M106 153 Q110 156 114 153 L112 158 L108 158 Z" fill="#3f2d22"/>' +
          '<path d="M91 141 C95 134.5, 104 133.5, 110 136 C116 133.5, 125 134.5, 129 141 C123 139, 116 139, 110 138.3 C104 139, 97 139, 91 141 Z" fill="#35251c"/>' +
          rdf.boca +
          rdf.badge +
        '</svg>'
      );
    }
    if (eq.efeito === 'dev_biz_cinza' && eq.roupa === 'dev_roupa_social') {
      var rap = renderRostoLendario(exp, {
        lx: 91.5, rx: 128.5, ey: 113.5, rxE: 7.1, ryE: 4.9, rI: 3.9, rP: 1.9, iris: '#2c1b12', lid: '#241812',
        by: 103, bw: 3.6, bc: '#1c1613', my: 142.5, mc: '#9e5d55', ml: '#cf887e',
        sobrNeutro: '<path d="M80 103 Q91 98.5 103 102.5" fill="none" stroke="#1c1613" stroke-width="3.6" stroke-linecap="round"/><path d="M117 102.5 Q129 98.5 140 103" fill="none" stroke="#1c1613" stroke-width="3.6" stroke-linecap="round"/>',
        olhosNeutro: '<g><ellipse cx="91.5" cy="113.5" rx="7.1" ry="4.9" fill="#ffffff"/><ellipse cx="128.5" cy="113.5" rx="7.1" ry="4.9" fill="#ffffff"/><circle cx="92" cy="114" r="3.9" fill="#2c1b12"/><circle cx="128" cy="114" r="3.9" fill="#2c1b12"/><circle cx="92" cy="114" r="1.9" fill="#0f0906"/><circle cx="128" cy="114" r="1.9" fill="#0f0906"/><circle cx="93.4" cy="112.6" r="1.15" fill="#ffffff"/><circle cx="129.4" cy="112.6" r="1.15" fill="#ffffff"/><path d="M84 111.5 Q91.5 107.5 99 111.5" fill="none" stroke="#241812" stroke-width="2.1" stroke-linecap="round"/><path d="M121 111.5 Q128.5 107.5 136 111.5" fill="none" stroke="#241812" stroke-width="2.1" stroke-linecap="round"/><path d="M85 108.2 Q91.5 105.5 98 108.2 M122 108.2 Q128.5 105.5 135 108.2" fill="none" stroke="#b07d60" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/></g>',
        bocaNeutro: '<path d="M98 142 Q110 139.5 122 142 Q110 144.5 98 142 Z" fill="#b8736a"/><path d="M99 143 Q110 150.5 121 143 Q110 146 99 143 Z" fill="#cf887e"/><path d="M104 146.5 Q110 148 116 146.5" fill="none" stroke="#f2c4bc" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>'
      });
      return (
        '<svg ' + svgAttrsLend + ' role="img" aria-label="O Anão Perdido — Conjunto Lendário dos Criadores">' +
          '<defs>' +
            '<linearGradient id="ap_sky_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f2942"/><stop offset="52%" stop-color="#1e4e79"/><stop offset="100%" stop-color="#7dd3fc"/></linearGradient>' +
            '<linearGradient id="ap_hosp_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>' +
            '<radialGradient id="ap_cross_glow_' + u + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ef4444" stop-opacity="0.5"/><stop offset="100%" stop-color="#ef4444" stop-opacity="0"/></radialGradient>' +
            '<linearGradient id="ap_biz_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="48%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/></linearGradient>' +
            '<linearGradient id="ap_skin_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f1cbb1"/><stop offset="65%" stop-color="#e0b394"/><stop offset="100%" stop-color="#c99777"/></linearGradient>' +
            '<linearGradient id="ap_shirt_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#232529"/><stop offset="100%" stop-color="#0a0b0d"/></linearGradient>' +
          '</defs>' +
          '<rect width="220" height="240" rx="16" fill="url(#ap_sky_' + u + ')"/>' +
          '<g>' +
            '<rect x="10" y="34" width="200" height="162" rx="4" fill="url(#ap_hosp_' + u + ')" stroke="#94a3b8" stroke-width="1.2"/>' +
            '<rect x="10" y="34" width="200" height="10" rx="2" fill="#0284c7"/>' +
            '<rect x="10" y="84" width="200" height="5" fill="#0ea5e9" opacity="0.85"/>' +
            '<rect x="10" y="136" width="200" height="4" fill="#0284c7" opacity="0.75"/>' +
            '<circle class="lr-cross-glow" cx="36" cy="58" r="20" fill="url(#ap_cross_glow_' + u + ')"/>' +
            '<rect x="18" y="46" width="36" height="24" rx="4" fill="#ffffff" stroke="#ef4444" stroke-width="1.4"/>' +
            '<rect x="32.5" y="50" width="7" height="16" rx="1.2" fill="#dc2626"/>' +
            '<rect x="28" y="54.5" width="16" height="7" rx="1.2" fill="#dc2626"/>' +
            '<rect x="16" y="72" width="42" height="10" rx="2" fill="#0f172a" opacity="0.86"/>' +
            '<text x="37" y="79.4" text-anchor="middle" font-family="sans-serif" font-size="6.4" font-weight="800" letter-spacing="0.6" fill="#f8fafc">HOSPITAL</text>' +
            '<g fill="#bae6fd" stroke="#64748b" stroke-width="0.9">' +
              '<rect x="18" y="95" width="16" height="18" rx="1.5"/><rect x="39" y="95" width="16" height="18" rx="1.5"/>' +
              '<rect x="18" y="118" width="16" height="14" rx="1.5" fill="#fef3c7"/><rect x="39" y="118" width="16" height="14" rx="1.5"/>' +
              '<rect x="165" y="52" width="16" height="18" rx="1.5" fill="#fef3c7"/><rect x="186" y="52" width="16" height="18" rx="1.5"/>' +
              '<rect x="165" y="95" width="16" height="18" rx="1.5"/><rect x="186" y="95" width="16" height="18" rx="1.5" fill="#fef3c7"/>' +
              '<rect x="165" y="118" width="16" height="14" rx="1.5"/><rect x="186" y="118" width="16" height="14" rx="1.5"/>' +
            '</g>' +
            '<polyline class="lr-ecg" points="158,78 168,78 172,70 176,84 180,74 184,78 202,78" fill="none" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>' +
            '<rect x="14" y="146" width="192" height="50" fill="#e0f2fe" opacity="0.42"/>' +
            '<rect x="8" y="142" width="204" height="8" rx="2" fill="#334155" stroke="#94a3b8" stroke-width="1"/>' +
            '<circle cx="196" cy="141" r="4.5" fill="#ef4444" opacity="0.45"/><circle cx="196" cy="141" r="2.2" fill="#f87171"/>' +
          '</g>' +
          '<rect x="0" y="196" width="220" height="44" fill="#334155"/>' +
          '<rect x="0" y="194" width="220" height="4" fill="#94a3b8"/>' +
          '<line x1="0" y1="218" x2="220" y2="218" stroke="#facc15" stroke-width="2" stroke-dasharray="14 10" opacity="0.55"/>' +
          '<g transform="translate(0,2)">' +
            '<ellipse cx="110" cy="218" rx="98" ry="8.5" fill="rgba(15,23,42,0.48)"/>' +
            '<circle cx="40" cy="202" r="19" fill="#0f172a" stroke="#cbd5e1" stroke-width="2.6"/>' +
            '<circle cx="40" cy="202" r="10.5" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>' +
            '<circle cx="40" cy="202" r="4" fill="#e2e8f0"/>' +
            '<circle cx="180" cy="202" r="19" fill="#0f172a" stroke="#cbd5e1" stroke-width="2.6"/>' +
            '<circle cx="180" cy="202" r="10.5" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>' +
            '<circle cx="180" cy="202" r="4" fill="#e2e8f0"/>' +
            '<path d="M22 194 L82 194 L82 203 L24 203 Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/>' +
            '<path d="M24 166 C44 156, 86 156, 124 175 L154 175 L170 132 L190 134 L179 192 L148 195 L72 193 L28 183 Z" fill="url(#ap_biz_' + u + ')" stroke="#f1f5f9" stroke-width="1.8"/>' +
            '<path d="M34 162 C52 153, 94 153, 118 167 L111 174 L30 171 Z" fill="#18181b" stroke="#475569" stroke-width="1.4"/>' +
            '<path d="M22 170 L32 168 L30 178 L22 176 Z" fill="#ef4444" stroke="#fca5a5" stroke-width="0.9"/>' +
            '<path d="M164 134 L183 121 L196 125 L188 138 Z" fill="#64748b" stroke="#e2e8f0" stroke-width="1.4"/>' +
            '<circle cx="196" cy="129" r="10" fill="#fef08a" opacity="0.28"/><ellipse cx="193" cy="129" rx="4.2" ry="6.2" fill="#fef08a" stroke="#cbd5e1" stroke-width="1.2"/>' +
            '<line x1="177" y1="121" x2="171" y2="108" stroke="#cbd5e1" stroke-width="2.2"/><ellipse cx="168" cy="107" rx="6.2" ry="3.6" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.2"/>' +
            '<path d="M18 166 L33 163" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>' +
            '<text x="46" y="181" font-family="sans-serif" font-size="6.4" font-weight="900" letter-spacing="0.8" fill="#f8fafc" opacity="0.85">BIZ</text>' +
          '</g>' +
          '<path d="M38 240 C44 185, 72 169, 110 169 C148 169, 176 185, 182 240 Z" fill="url(#ap_shirt_' + u + ')" stroke="#27272a" stroke-width="1.2"/>' +
          '<path d="M56 196 C52 212, 50 226, 49 240 M164 196 C168 212, 170 226, 171 240" fill="none" stroke="#000000" stroke-width="2.2" opacity="0.35"/>' +
          '<path d="M91 169 Q110 184 129 169" fill="none" stroke="#3f3f46" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M93 169 Q110 181 127 169 Z" fill="#d4a688"/>' +
          '<rect x="96.5" y="150" width="27" height="25" rx="10" fill="#d6a789"/><path d="M96.5 156 Q110 165 123.5 156 L123.5 163 Q110 171 96.5 163 Z" fill="rgba(95,48,30,0.18)"/>' +
          '<ellipse cx="69" cy="118" rx="5.6" ry="9.4" fill="#d9ac8f"/><ellipse cx="151" cy="118" rx="5.6" ry="9.4" fill="#d9ac8f"/>' +
          '<path d="M71 106 C71 73, 87 58, 110 58 C133 58, 149 73, 149 106 C149 136, 132 162, 110 162 C88 162, 71 136, 71 106 Z" fill="url(#ap_skin_' + u + ')"/>' +
          '<path d="M70 102 C69 66, 84 48, 113 46 C137 45, 152 62, 150 102 L145 102 C145 84, 138 74, 128 70 C118 67, 102 68, 90 73 C79 78, 75 87, 75 102 Z" fill="#1d1714"/>' +
          '<path d="M82 60 C96 47, 122 44, 138 55 C146 61, 151 71, 150 82 C144 72, 134 66, 120 65 C106 64, 92 68, 82 75 Z" fill="#2a221d"/>' +
          '<path d="M106 65 Q102 74 96 79 M116 64 Q112 74 107 78 M126 66 Q128 73 132 77" fill="none" stroke="#1a1411" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M88 57 Q110 49 132 56" fill="none" stroke="#473a32" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>' +
          rap.sobr +
          rap.olhos +
          '<path d="M110 112 L108.2 126.5 Q110 130.5 114.2 127.2" fill="none" stroke="#b27f63" stroke-width="2.1" stroke-linecap="round"/>' +
          '<path d="M75 134 C79 152, 93 162, 110 162 C127 162, 141 152, 145 134 C139 147, 126 156, 110 156 C94 156, 81 147, 75 134 Z" fill="#2b211c" opacity="0.24"/>' +
          rap.boca +
          '<path d="M91 143.5 C93.5 135, 102.5 133, 109.2 135.8 L110 137 L110.8 135.8 C117.5 133, 126.5 135, 129 143.5 C124.5 139.5, 118 138.8, 110 139.2 C102 138.8, 95.5 139.5, 91 143.5 Z" fill="#1e1713"/>' +
          '<path d="M105.5 149.2 Q110 150.8 114.5 149.2 L113.2 154.2 Q110 155.8 106.8 154.2 Z" fill="#211915"/>' +
          rap.badge +
        '</svg>'
      );
    }

    // --- SKIN SECRETA: PROF. FÓTON QUÂNTICO / ESPECTRAL ---
    if (eq.roupa === 'skin_quantico_traje' && eq.efeito === 'skin_quantico_aura') {
      var rq = renderRostoLendario(exp, {
        lx: 91, rx: 129, ey: 117, rxE: 7.4, ryE: 5.9, rI: 4.5, rP: 2.1, iris: '#38bdf8', lid: '#1e1b4b',
        by: 104, bw: 3.3, bc: '#a5f3fc', my: 143, mc: '#67e8f9', ml: '#c084fc',
        sobrNeutro: '<path d="M80 105 Q91 101 102 105" fill="none" stroke="#a5f3fc" stroke-width="3.2" stroke-linecap="round"/><path d="M118 105 Q129 101 140 105" fill="none" stroke="#a5f3fc" stroke-width="3.2" stroke-linecap="round"/>',
        olhosNeutro: '<g><ellipse cx="91" cy="117" rx="7.4" ry="5.9" fill="#ecfeff"/><ellipse cx="129" cy="117" rx="7.4" ry="5.9" fill="#ecfeff"/><circle cx="91" cy="117" r="4.5" fill="#38bdf8"/><circle cx="129" cy="117" r="4.5" fill="#a855f7"/><circle cx="91" cy="117" r="2.1" fill="#0f172a"/><circle cx="129" cy="117" r="2.1" fill="#0f172a"/><circle cx="93" cy="115" r="1.5" fill="#ffffff"/><circle cx="131" cy="115" r="1.5" fill="#ffffff"/><path d="M83 114 Q91 109 99 114" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/><path d="M121 114 Q129 109 137 114" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/></g>',
        bocaNeutro: '<path d="M99 142 Q110 148.5 121 142" fill="none" stroke="#67e8f9" stroke-width="2.4" stroke-linecap="round"/>'
      });
      return (
        '<svg ' + svgAttrsLend + ' role="img" aria-label="Prof. Fóton Quântico Espectral — Skin Secreta">' +
          '<defs>' +
            '<radialGradient id="fq_bg_' + u + '" cx="50%" cy="46%" r="52%">' +
              '<stop offset="0%" stop-color="#38bdf8" stop-opacity="0.42"/>' +
              '<stop offset="45%" stop-color="#a855f7" stop-opacity="0.24"/>' +
              '<stop offset="78%" stop-color="#fbbf24" stop-opacity="0.10"/>' +
              '<stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>' +
            '</radialGradient>' +
            '<linearGradient id="fq_balmer_' + u + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
              '<stop offset="0%" stop-color="#ef4444"/>' +
              '<stop offset="32%" stop-color="#fde047"/>' +
              '<stop offset="62%" stop-color="#38bdf8"/>' +
              '<stop offset="100%" stop-color="#c084fc"/>' +
            '</linearGradient>' +
            '<linearGradient id="fq_manto_' + u + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
              '<stop offset="0%" stop-color="#1e1b4b"/>' +
              '<stop offset="55%" stop-color="#0f172a"/>' +
              '<stop offset="100%" stop-color="#060b18"/>' +
            '</linearGradient>' +
            '<linearGradient id="fq_pele_' + u + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
              '<stop offset="0%" stop-color="#e0f2fe"/>' +
              '<stop offset="55%" stop-color="#c7d2fe"/>' +
              '<stop offset="100%" stop-color="#a5b4fc"/>' +
            '</linearGradient>' +
            '<linearGradient id="fq_cab_' + u + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
              '<stop offset="0%" stop-color="#38bdf8"/>' +
              '<stop offset="48%" stop-color="#a855f7"/>' +
              '<stop offset="100%" stop-color="#fde047"/>' +
            '</linearGradient>' +
            '<linearGradient id="fq_visor_' + u + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
              '<stop offset="0%" stop-color="#38bdf8" stop-opacity="0.42"/>' +
              '<stop offset="50%" stop-color="#c084fc" stop-opacity="0.34"/>' +
              '<stop offset="100%" stop-color="#fde047" stop-opacity="0.44"/>' +
            '</linearGradient>' +
          '</defs>' +
          // Halo espectral e anéis orbitais traseiros
          '<circle cx="110" cy="118" r="98" fill="url(#fq_bg_' + u + ')"/>' +
          '<ellipse cx="110" cy="118" rx="94" ry="34" fill="none" stroke="url(#fq_balmer_' + u + ')" stroke-width="2.4" opacity="0.82" transform="rotate(-22 110 118)"/>' +
          '<ellipse cx="110" cy="118" rx="94" ry="34" fill="none" stroke="url(#fq_balmer_' + u + ')" stroke-width="2.0" stroke-dasharray="7 5" opacity="0.72" transform="rotate(24 110 118)"/>' +
          '<circle cx="110" cy="118" r="76" fill="none" stroke="#fde047" stroke-width="1.2" stroke-dasharray="3 7" opacity="0.55"/>' +
          // Partículas espectrais de Balmer
          '<circle cx="30" cy="68" r="3.6" fill="#ef4444"/><circle cx="190" cy="64" r="4" fill="#38bdf8"/>' +
          '<circle cx="24" cy="144" r="3.2" fill="#c084fc"/><circle cx="194" cy="150" r="3.5" fill="#fde047"/>' +
          '<path d="M42 36 L44 42 L50 44 L44 46 L42 52 L40 46 L34 44 L40 42 Z" fill="#fde047" opacity="0.9"/>' +
          '<path d="M176 32 L178 37 L183 39 L178 41 L176 46 L174 41 L169 39 L174 37 Z" fill="#38bdf8" opacity="0.9"/>' +
          // Cabelo traseiro de plasma quântico
          '<path d="M62 114 C56 76, 74 40, 110 34 C146 40, 164 76, 158 114 C150 96, 136 86, 110 86 C84 86, 70 96, 62 114 Z" fill="url(#fq_cab_' + u + ')" opacity="0.92"/>' +
          // Manto / Jaleco Quântico Espectral
          '<path d="M34 240 C40 184, 70 166, 110 166 C150 166, 180 184, 186 240 Z" fill="url(#fq_manto_' + u + ')" stroke="url(#fq_balmer_' + u + ')" stroke-width="2.4"/>' +
          // Gola erguida prismática e lapelas de circuito dourado
          '<path d="M74 170 L94 214 L110 198 L126 214 L146 170 L132 166 L110 186 L88 166 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/>' +
          '<path d="M82 174 L96 206 M138 174 L124 206" stroke="#fde047" stroke-width="2.1" stroke-linecap="round"/>' +
          '<path d="M58 196 L68 206 L68 236 M162 196 L152 206 L152 236" fill="none" stroke="#38bdf8" stroke-width="1.6" opacity="0.78" stroke-linecap="round"/>' +
          // Núcleo quântico hν no peito
          '<polygon points="110,196 122,208 110,220 98,208" fill="#0b1120" stroke="#fde047" stroke-width="1.8"/>' +
          '<text x="110" y="212" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#fde047">hν</text>' +
          // Pescoço etéreo
          '<rect x="97" y="150" width="26" height="24" rx="10" fill="url(#fq_pele_' + u + ')"/>' +
          // Orelhas etéreas
          '<ellipse cx="68.5" cy="119" rx="5.4" ry="9" fill="#c7d2fe" stroke="#38bdf8" stroke-width="1"/>' +
          '<ellipse cx="151.5" cy="119" rx="5.4" ry="9" fill="#c7d2fe" stroke="#c084fc" stroke-width="1"/>' +
          // Cabeça luminosa espectral
          '<path d="M71 107 C71 74, 87 59, 110 59 C133 59, 149 74, 149 107 C149 137, 132 162, 110 162 C88 162, 71 137, 71 107 Z" fill="url(#fq_pele_' + u + ')" stroke="#7dd3fc" stroke-width="1.5"/>' +
          // Brilho sutil nas têmporas
          '<ellipse cx="84" cy="129" rx="7" ry="3.6" fill="#38bdf8" opacity="0.24"/><ellipse cx="136" cy="129" rx="7" ry="3.6" fill="#c084fc" opacity="0.24"/>' +
          // Expressão facial dinâmica (suporta todas as 6 expressões)
          rq.sobr +
          rq.olhos +
          '<path d="M110 113 L108.5 126 Q110 129.5 113.5 126.5" fill="none" stroke="#6366f1" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>' +
          rq.boca +
          // Visor prismático translúcido (óculos quânticos)
          '<path d="M73 111 Q110 104 147 111 L144 126 Q110 131 76 126 Z" fill="url(#fq_visor_' + u + ')" stroke="#e0f2fe" stroke-width="1.8"/>' +
          '<path d="M80 114 L96 112 L88 123 Z" fill="#ffffff" opacity="0.35"/>' +
          // Cabelo frontal flamejante de plasma + coroa espectral
          '<path d="M68 96 C69 64, 86 44, 110 42 C134 44, 151 64, 152 96 C142 78, 128 70, 112 72 C102 73, 94 78, 86 73 C77 77, 72 86, 68 96 Z" fill="url(#fq_cab_' + u + ')"/>' +
          '<path d="M94 46 L104 28 L112 42 L124 25 L128 45" fill="url(#fq_balmer_' + u + ')" stroke="#fef08a" stroke-width="1.2" stroke-linejoin="round"/>' +
          // Orbe Prismático flutuante (Pet exclusivo)
          '<g transform="translate(168,156)">' +
            '<circle cx="16" cy="16" r="16" fill="#0f172a" fill-opacity="0.85" stroke="url(#fq_balmer_' + u + ')" stroke-width="2"/>' +
            '<polygon points="16,6 25,22 7,22" fill="rgba(224,242,254,0.28)" stroke="#e0f2fe" stroke-width="1.4"/>' +
            '<line x1="3" y1="16" x2="12" y2="16" stroke="#ffffff" stroke-width="1.5"/>' +
            '<line x1="20" y1="14" x2="29" y2="11" stroke="#ef4444" stroke-width="1.3"/>' +
            '<line x1="21" y1="16" x2="30" y2="16" stroke="#fde047" stroke-width="1.3"/>' +
            '<line x1="20" y1="18" x2="29" y2="21" stroke="#38bdf8" stroke-width="1.3"/>' +
          '</g>' +
          rq.badge +
        '</svg>'
      );
    }

    var fem = perfil === 'feminino';
    var neu = perfil === 'neutro';

    // --- CAMADA 0: AURA & EFEITO TRASEIRO ---
    var efeitoBack = '';
    var efeitoFront = '';
    switch (eq.efeito) {
      case 'efeito_cherenkov':
        efeitoBack = '<circle cx="110" cy="112" r="88" fill="rgba(56,189,248,0.22)"/><circle cx="110" cy="112" r="68" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 5" opacity="0.7"/>';
        break;
      case 'efeito_particulas_ouro':
        efeitoBack = '<circle cx="110" cy="112" r="86" fill="rgba(251,191,36,0.18)"/>';
        efeitoFront = '<g fill="#fde047"><circle cx="38" cy="52" r="4"/><circle cx="182" cy="64" r="4.5"/><circle cx="46" cy="164" r="3.5"/><circle cx="176" cy="156" r="4"/><circle cx="110" cy="24" r="3.5"/></g>';
        break;
      case 'efeito_arcos_eletricos':
        efeitoBack = '<circle cx="110" cy="112" r="88" fill="rgba(56,189,248,0.2)"/>';
        efeitoFront = '<polyline points="26,56 48,74 36,88 58,112" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><polyline points="194,52 170,74 184,88 162,114" fill="none" stroke="#a855f7" stroke-width="3" stroke-linecap="round"/><polyline points="38,162 56,144 48,134" fill="none" stroke="#7dd3fc" stroke-width="2.4"/>';
        break;
      case 'efeito_prisma':
        efeitoBack = '<circle cx="110" cy="112" r="88" fill="rgba(251,191,36,0.18)"/><ellipse cx="110" cy="112" rx="92" ry="30" fill="none" stroke="#f87171" stroke-width="2" opacity="0.65" transform="rotate(-18 110 112)"/><ellipse cx="110" cy="112" rx="92" ry="30" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.65" transform="rotate(18 110 112)"/>';
        break;
      case 'set_einstein_efeito':
        efeitoBack = '<circle cx="110" cy="114" r="94" fill="rgba(99,102,241,0.2)"/>' +
          '<g fill="none" stroke="rgba(251,191,36,0.42)" stroke-width="1.4">' +
            '<path d="M16 74 Q110 108 204 74"/><path d="M12 114 Q110 156 208 114"/><path d="M20 154 Q110 198 200 154"/>' +
            '<path d="M46 28 Q74 114 46 204"/><path d="M110 20 L110 212"/><path d="M174 28 Q146 114 174 204"/>' +
          '</g>' +
          '<circle cx="110" cy="114" r="80" fill="none" stroke="rgba(253,224,71,0.35)" stroke-width="1.6" stroke-dasharray="6 5"/>';
        efeitoFront = '<g font-family="serif" font-weight="700"><text x="16" y="56" fill="#fde047" font-size="15">E=mc²</text><circle cx="190" cy="58" r="4" fill="#fde047"/><circle cx="30" cy="158" r="3.5" fill="#93c5fd"/><text x="170" y="158" fill="#bae6fd" font-family="monospace" font-size="11">c</text></g>';
        break;
      case 'set_newton_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(251,191,36,0.14)"/>' +
          '<polygon points="110,20 34,162 186,162" fill="rgba(224,242,254,0.12)" stroke="rgba(254,240,138,0.5)" stroke-width="2"/>' +
          '<line x1="6" y1="104" x2="64" y2="96" stroke="#ffffff" stroke-width="3.2" opacity="0.85"/>' +
          '<line x1="154" y1="90" x2="214" y2="70" stroke="#ef4444" stroke-width="3" opacity="0.85"/>' +
          '<line x1="158" y1="98" x2="214" y2="88" stroke="#f97316" stroke-width="3" opacity="0.85"/>' +
          '<line x1="162" y1="106" x2="214" y2="106" stroke="#facc15" stroke-width="3" opacity="0.85"/>' +
          '<line x1="164" y1="114" x2="214" y2="124" stroke="#22c55e" stroke-width="3" opacity="0.85"/>' +
          '<line x1="166" y1="122" x2="214" y2="142" stroke="#38bdf8" stroke-width="3" opacity="0.85"/>' +
          '<line x1="166" y1="130" x2="214" y2="160" stroke="#a855f7" stroke-width="3" opacity="0.85"/>';
        efeitoFront = '<text x="16" y="52" fill="#fde68a" font-family="serif" font-size="13" font-weight="700">F=ma</text>';
        break;
      case 'set_tesla_raios':
        var bobinaTesla = function (cx) {
          return (
            '<g>' +
              '<rect x="' + (cx - 14) + '" y="200" width="28" height="14" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="1.2"/>' +
              '<rect x="' + (cx - 10) + '" y="192" width="20" height="9" rx="2" fill="#334155" stroke="#64748b" stroke-width="1"/>' +
              '<ellipse cx="' + cx + '" cy="191" rx="16" ry="4" fill="none" stroke="#f59e0b" stroke-width="2.2"/>' +
              '<ellipse cx="' + cx + '" cy="185" rx="13.5" ry="3.5" fill="none" stroke="#fbbf24" stroke-width="2"/>' +
              '<ellipse cx="' + cx + '" cy="179" rx="11" ry="3" fill="none" stroke="#f59e0b" stroke-width="1.8"/>' +
              '<rect x="' + (cx - 6.5) + '" y="92" width="13" height="88" rx="2" fill="#92400e" stroke="#f59e0b" stroke-width="1.3"/>' +
              '<path d="M' + (cx - 6) + ' 102 H' + (cx + 6) + ' M' + (cx - 6) + ' 110 H' + (cx + 6) + ' M' + (cx - 6) + ' 118 H' + (cx + 6) + ' M' + (cx - 6) + ' 126 H' + (cx + 6) + ' M' + (cx - 6) + ' 134 H' + (cx + 6) + ' M' + (cx - 6) + ' 142 H' + (cx + 6) + ' M' + (cx - 6) + ' 150 H' + (cx + 6) + ' M' + (cx - 6) + ' 158 H' + (cx + 6) + ' M' + (cx - 6) + ' 166 H' + (cx + 6) + ' M' + (cx - 6) + ' 174 H' + (cx + 6) + '" stroke="#fde68a" stroke-width="1.2" opacity="0.85"/>' +
              '<rect x="' + (cx - 3.5) + '" y="84" width="7" height="9" rx="1.5" fill="#64748b" stroke="#cbd5e1" stroke-width="1"/>' +
              '<ellipse cx="' + cx + '" cy="81" rx="18" ry="7.5" fill="#64748b" stroke="#e0f2fe" stroke-width="1.6"/>' +
              '<ellipse cx="' + cx + '" cy="79.5" rx="13" ry="4" fill="#cbd5e1" opacity="0.7"/>' +
              '<path d="M' + (cx - 11) + ' 77.5 Q' + cx + ' 74.5 ' + (cx + 11) + ' 77.5" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>' +
              '<line x1="' + cx + '" y1="73" x2="' + cx + '" y2="65" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/>' +
              '<circle cx="' + cx + '" cy="64" r="2.8" fill="#38bdf8" stroke="#ffffff" stroke-width="1.1"/>' +
            '</g>'
          );
        };
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(30,58,138,0.28)"/>' +
          '<circle cx="110" cy="112" r="80" fill="none" stroke="rgba(56,189,248,0.38)" stroke-width="1.6" stroke-dasharray="6 5"/>' +
          '<polyline points="28,64 56,36 74,44 110,20 146,44 164,36 192,64" fill="none" stroke="rgba(56,189,248,0.65)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<polyline points="28,64 56,36 74,44 110,20 146,44 164,36 192,64" fill="none" stroke="#f0f9ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
          bobinaTesla(28) + bobinaTesla(192);
        efeitoFront = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
          '<polyline points="28,64 46,48 38,34 62,24" stroke="#38bdf8" stroke-width="3.2"/><polyline points="28,64 46,48 38,34 62,24" stroke="#ffffff" stroke-width="1.2"/>' +
          '<polyline points="192,64 174,48 182,34 158,24" stroke="#a855f7" stroke-width="3.2"/><polyline points="192,64 174,48 182,34 158,24" stroke="#ffffff" stroke-width="1.2"/>' +
          '<polyline points="44,82 60,96 50,108 66,120" stroke="#7dd3fc" stroke-width="2.2"/><polyline points="176,82 160,96 170,108 154,120" stroke="#c084fc" stroke-width="2.2"/>' +
          '</g>';
        break;
      case 'set_curie_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(16,185,129,0.22)"/><circle cx="110" cy="112" r="76" fill="none" stroke="#34d399" stroke-width="2" stroke-dasharray="8 6" opacity="0.8"/>' +
          '<g fill="rgba(52,211,153,0.26)" transform="translate(110,112)">' +
            '<path d="M0,-14 L-38,-68 A78,78 0 0,1 38,-68 Z"/><path d="M12,8 L74,10 A78,78 0 0,1 36,68 Z"/><path d="M-12,8 L-36,68 A78,78 0 0,1 -74,10 Z"/>' +
          '</g>';
        efeitoFront = '<g fill="#6ee7b7" font-family="monospace" font-weight="700"><circle cx="34" cy="64" r="4.5"/><circle cx="184" cy="72" r="4.5"/><circle cx="176" cy="150" r="3.5"/><text x="18" y="152" font-size="12">Ra-88</text><text x="166" y="52" font-size="11">Po-84</text></g>';
        break;
      case 'set_bohr_atomo':
        efeitoBack = '<circle cx="110" cy="110" r="92" fill="rgba(56,189,248,0.16)"/>' +
          '<circle cx="110" cy="110" r="56" fill="none" stroke="rgba(125,211,252,0.45)" stroke-width="1.6"/>' +
          '<circle cx="110" cy="110" r="74" fill="none" stroke="rgba(251,191,36,0.55)" stroke-width="1.8" stroke-dasharray="6 4"/>' +
          '<circle cx="110" cy="110" r="90" fill="none" stroke="rgba(56,189,248,0.6)" stroke-width="2"/>';
        efeitoFront = '<circle cx="184" cy="66" r="5.5" fill="#fbbf24" stroke="#fff" stroke-width="1.2"/><circle cx="32" cy="144" r="5.5" fill="#38bdf8" stroke="#fff" stroke-width="1.2"/><circle cx="178" cy="152" r="4.5" fill="#7dd3fc"/><text x="16" y="48" fill="#fde68a" font-family="monospace" font-size="11" font-weight="700">n=1,2,3</text>';
        break;
      case 'set_feynman_diagramas':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(15,118,110,0.28)" stroke="rgba(253,224,71,0.42)" stroke-width="1.6" stroke-dasharray="6 5"/>' +
          '<g stroke="rgba(253,224,71,0.42)" stroke-width="2" fill="none">' +
            '<path d="M46 112 Q58 98 70 112 T94 112 T118 112 T142 112 T166 112"/>' +
            '<circle cx="110" cy="54" r="24" stroke="rgba(56,189,248,0.35)" stroke-dasharray="4 4"/>' +
          '</g>';
        efeitoFront = '<g stroke-linecap="round" stroke-linejoin="round" fill="none">' +
          '<line x1="16" y1="46" x2="44" y2="76" stroke="#fde047" stroke-width="2.4"/>' +
          '<polyline points="28,53 31,62 22,59" stroke="#fde047" stroke-width="2"/>' +
          '<line x1="16" y1="106" x2="44" y2="76" stroke="#fde047" stroke-width="2.4"/>' +
          '<polyline points="24,91 31,90 29,98" stroke="#fde047" stroke-width="2"/>' +
          '<path d="M44 76 Q50 69 56 76 T68 76" stroke="#38bdf8" stroke-width="2.4"/>' +
          '<circle cx="44" cy="76" r="3.2" fill="#ffffff" stroke="#fde047" stroke-width="1.4"/>' +
          '<path d="M154 76 Q160 69 166 76 T176 76" stroke="#38bdf8" stroke-width="2.4"/>' +
          '<circle cx="186" cy="76" r="10" stroke="#fde047" stroke-width="2.2"/>' +
          '<path d="M196 76 Q201 70 206 76" stroke="#38bdf8" stroke-width="2.2"/>' +
          '<circle cx="176" cy="76" r="2.8" fill="#ffffff" stroke="#fde047" stroke-width="1.2"/>' +
          '<circle cx="196" cy="76" r="2.8" fill="#ffffff" stroke="#fde047" stroke-width="1.2"/>' +
          '</g>' +
          '<g font-family="monospace" font-weight="700">' +
          '<text x="16" y="148" fill="#fde047" font-size="11">e⁻ → γ</text>' +
          '<text x="172" y="148" fill="#7dd3fc" font-size="11.5">QED</text>' +
          '</g>';
        break;
      case 'set_planck_particulas':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(30,27,75,0.42)" stroke="rgba(251,191,36,0.45)" stroke-width="1.6"/>' +
          '<g stroke="rgba(148,163,184,0.22)" stroke-width="1">' +
            '<line x1="24" y1="154" x2="196" y2="154"/><line x1="34" y1="42" x2="34" y2="164"/>' +
            '<line x1="24" y1="122" x2="196" y2="122" stroke-dasharray="3 4"/><line x1="24" y1="90" x2="196" y2="90" stroke-dasharray="3 4"/>' +
          '</g>' +
          '<path d="M34 154 C48 152, 58 46, 80 42 C104 38, 128 118, 194 150" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2.6"/>' +
          '<path d="M34 154 C52 152, 68 78, 96 76 C122 74, 146 130, 194 152" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" stroke-width="2.6"/>' +
          '<path d="M34 154 C58 153, 82 110, 114 108 C142 106, 166 140, 194 153" fill="rgba(249,115,22,0.16)" stroke="#f97316" stroke-width="2.4"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700">' +
          '<text x="16" y="48" fill="#fde047" font-size="12">E=hν</text>' +
          '<text x="166" y="50" fill="#7dd3fc" font-size="11">λmax</text>' +
          '<circle cx="30" cy="84" r="4.5" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2"/>' +
          '<circle cx="30" cy="100" r="4.5" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.2"/>' +
          '<circle cx="30" cy="116" r="4.5" fill="#f97316" stroke="#ffedd5" stroke-width="1.2"/>' +
          '<circle cx="186" cy="118" r="4" fill="#38bdf8" stroke="#fff" stroke-width="1"/>' +
          '<circle cx="176" cy="132" r="3.5" fill="#fbbf24"/>' +
          '<circle cx="190" cy="140" r="3.5" fill="#f97316"/>' +
          '</g>';
        break;
      case 'set_heisenberg_incertas':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(168,85,247,0.18)"/><circle cx="110" cy="112" r="72" fill="rgba(192,132,252,0.16)" stroke="#c084fc" stroke-width="1.6" stroke-dasharray="4 6"/>' +
          '<path d="M16 112 Q42 64 68 112 T120 112 T172 112 T204 112" fill="none" stroke="rgba(216,180,254,0.55)" stroke-width="2.2"/>' +
          '<path d="M16 122 Q48 168 80 122 T144 122 T204 122" fill="none" stroke="rgba(125,211,252,0.45)" stroke-width="1.8" stroke-dasharray="5 4"/>';
        efeitoFront = '<g fill="#e9d5ff" font-family="monospace" font-size="11.5" font-weight="700"><text x="16" y="52">Δx·Δp≥ℏ/2</text><circle cx="180" cy="62" r="6" opacity="0.4"/><circle cx="188" cy="70" r="4" opacity="0.85"/><circle cx="30" cy="148" r="5" opacity="0.45"/><circle cx="38" cy="154" r="3.5" opacity="0.9"/></g>';
        break;
      case 'set_galileu_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(30,58,138,0.28)"/><circle cx="110" cy="112" r="82" fill="none" stroke="rgba(251,191,36,0.42)" stroke-width="1.6" stroke-dasharray="7 5"/>' +
          '<line x1="18" y1="138" x2="202" y2="78" stroke="rgba(253,224,71,0.45)" stroke-width="1.4"/>' +
          '<g transform="translate(174,64)"><circle cx="0" cy="0" r="16" fill="#d97706" stroke="#fde68a" stroke-width="1.4"/><path d="M-15 -4 Q0 -7 15 -4 M-16 2 Q0 5 16 2 M-13 8 Q0 10 13 8" fill="none" stroke="#fef3c7" stroke-width="2" opacity="0.8"/></g>';
        efeitoFront = '<g fill="#fef08a"><circle cx="30" cy="58" r="2.4"/><circle cx="46" cy="42" r="1.8"/><circle cx="144" cy="42" r="2.2"/><circle cx="196" cy="82" r="3.2"/><circle cx="186" cy="94" r="2.6"/><circle cx="34" cy="130" r="3"/><circle cx="48" cy="125" r="2.4"/></g>';
        break;
      case 'set_maxwell_esferas':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(14,165,233,0.16)"/>' +
          '<path d="M12 112 Q36 56 60 112 T108 112 T156 112 T204 112" fill="none" stroke="rgba(56,189,248,0.7)" stroke-width="2.6"/>' +
          '<path d="M12 112 Q36 144 60 112 T108 112 T156 112 T204 112" fill="none" stroke="rgba(251,191,36,0.7)" stroke-width="2.6" stroke-dasharray="6 3"/>';
        efeitoFront = '<g><circle cx="32" cy="68" r="11" fill="rgba(56,189,248,0.38)" stroke="#38bdf8" stroke-width="2"/><text x="32" y="72" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="monospace">E</text><circle cx="188" cy="68" r="11" fill="rgba(251,191,36,0.38)" stroke="#fbbf24" stroke-width="2"/><text x="188" y="72" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="monospace">B</text><text x="18" y="154" fill="#7dd3fc" font-family="monospace" font-size="10.5" font-weight="700">∇×E</text></g>';
        break;
      case 'set_hawking_efeito':
        efeitoBack = '<circle cx="110" cy="114" r="94" fill="rgba(15,23,42,0.48)"/>' +
          '<ellipse cx="110" cy="118" rx="102" ry="30" fill="none" stroke="#f97316" stroke-width="5.5" opacity="0.65" transform="rotate(-14 110 118)"/>' +
          '<ellipse cx="110" cy="118" rx="92" ry="24" fill="none" stroke="#fde047" stroke-width="2.6" opacity="0.82" transform="rotate(-14 110 118)"/>' +
          '<circle cx="110" cy="114" r="72" fill="none" stroke="rgba(251,146,60,0.5)" stroke-width="2.2"/>';
        efeitoFront = '<g><circle cx="30" cy="66" r="4" fill="#38bdf8"/><circle cx="42" cy="58" r="3.5" fill="#fbbf24"/><path d="M30 66 Q36 52 42 58" fill="none" stroke="#e2e8f0" stroke-width="1.4" stroke-dasharray="2 2"/><text x="16" y="152" fill="#fed7aa" font-family="monospace" font-size="10.5" font-weight="700">T_H</text></g>';
        break;
      case 'set_dirac_equacao':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(14,116,144,0.22)"/>' +
          '<path d="M24 112 A86 86 0 0 1 196 112" fill="none" stroke="rgba(56,189,248,0.65)" stroke-width="2.4"/>' +
          '<path d="M24 112 A86 86 0 0 0 196 112" fill="none" stroke="rgba(244,63,94,0.65)" stroke-width="2.4" stroke-dasharray="7 4"/>' +
          '<line x1="18" y1="112" x2="202" y2="112" stroke="rgba(226,232,240,0.35)" stroke-width="1.4"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="14" y="48" fill="#7dd3fc" font-size="11.5">(iγ·∂-m)ψ=0</text><circle cx="32" cy="146" r="8" fill="rgba(56,189,248,0.3)" stroke="#38bdf8" stroke-width="1.6"/><text x="32" y="150" text-anchor="middle" fill="#e0f2fe" font-size="9">e⁻</text><circle cx="188" cy="146" r="8" fill="rgba(244,63,94,0.3)" stroke="#fb7185" stroke-width="1.6"/><text x="188" y="150" text-anchor="middle" fill="#ffe4e6" font-size="9">e⁺</text></g>';
        break;
      case 'set_fermi_nuclear':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(14,165,233,0.34)"/>' +
          '<circle cx="110" cy="102" r="62" fill="rgba(186,230,253,0.28)"/>' +
          '<polygon points="110,18 192,66 192,162 110,210 28,162 28,66" fill="none" stroke="#7dd3fc" stroke-width="2.2" stroke-dasharray="8 5"/>' +
          '<polygon points="110,36 176,74 176,150 110,188 44,150 44,74" fill="none" stroke="#e0f2fe" stroke-width="1.6" opacity="0.78"/>';
        efeitoFront = '<g stroke-linecap="round"><line x1="16" y1="86" x2="40" y2="86" stroke="#e0f2fe" stroke-width="2.4" stroke-dasharray="3 3"/><circle cx="46" cy="86" r="6.5" fill="#f97316" stroke="#fef08a" stroke-width="1.8"/><line x1="51" y1="81" x2="62" y2="62" stroke="#fde047" stroke-width="2"/><line x1="51" y1="91" x2="62" y2="110" stroke="#fde047" stroke-width="2"/><circle cx="176" cy="72" r="6" fill="#f97316" stroke="#fef08a" stroke-width="1.8"/><circle cx="188" cy="104" r="4.5" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.2"/><circle cx="174" cy="138" r="5.5" fill="#fbbf24" stroke="#fff" stroke-width="1.1"/><line x1="176" y1="78" x2="186" y2="99" stroke="#fde047" stroke-width="1.8"/><line x1="186" y1="109" x2="176" y2="133" stroke="#fde047" stroke-width="1.8"/><text x="16" y="152" fill="#e0f2fe" font-family="monospace" font-size="11" font-weight="700">²³⁵U→n</text></g>';
        break;
      case 'set_meitner_fissao':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(192,132,252,0.2)"/>' +
          '<path d="M30 112 C30 74, 72 72, 110 96 C148 72, 190 74, 190 112 C190 150, 148 152, 110 128 C72 152, 30 150, 30 112 Z" fill="rgba(168,85,247,0.22)" stroke="rgba(253,224,71,0.55)" stroke-width="2" stroke-dasharray="6 4"/>';
        efeitoFront = '<g><circle cx="30" cy="72" r="9" fill="#c084fc" stroke="#fde047" stroke-width="1.8"/><text x="30" y="76" text-anchor="middle" fill="#fff" font-size="8.5" font-family="monospace" font-weight="700">Ba</text><circle cx="190" cy="72" r="9" fill="#38bdf8" stroke="#fde047" stroke-width="1.8"/><text x="190" y="76" text-anchor="middle" fill="#fff" font-size="8.5" font-family="monospace" font-weight="700">Kr</text><line x1="42" y1="72" x2="62" y2="72" stroke="#fde047" stroke-width="2.2" stroke-dasharray="3 3"/><line x1="158" y1="72" x2="178" y2="72" stroke="#fde047" stroke-width="2.2" stroke-dasharray="3 3"/></g>';
        break;
      case 'set_oppenheimer_efeito':
        efeitoBack = '<circle cx="110" cy="114" r="94" fill="rgba(245,158,11,0.22)"/><circle cx="110" cy="114" r="78" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="7 5" opacity="0.82"/><ellipse cx="110" cy="114" rx="98" ry="32" fill="none" stroke="#fb923c" stroke-width="2.2" opacity="0.72" transform="rotate(-22 110 114)"/><ellipse cx="110" cy="114" rx="98" ry="32" fill="none" stroke="#fde047" stroke-width="2.2" opacity="0.72" transform="rotate(22 110 114)"/>';
        efeitoFront = '<g fill="#fde047" font-family="monospace" font-size="11.5" font-weight="700"><circle cx="26" cy="74" r="5" fill="#fb923c" stroke="#fef08a" stroke-width="1.2"/><circle cx="194" cy="80" r="4.5" fill="#fde047"/><text x="16" y="152" fill="#fed7aa">²³⁵U</text><text x="168" y="152" fill="#fde047">Pu</text></g>';
        break;
      case 'set_schrodinger_boss_aura':
        efeitoBack = '<circle cx="110" cy="114" r="96" fill="rgba(255,107,0,0.28)"/><circle cx="110" cy="114" r="82" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-dasharray="8 5" opacity="0.88"/><ellipse cx="110" cy="114" rx="102" ry="34" fill="none" stroke="#ff6b00" stroke-width="2.4" opacity="0.82" transform="rotate(-24 110 114)"/><ellipse cx="110" cy="114" rx="102" ry="34" fill="none" stroke="#fde047" stroke-width="2.2" opacity="0.82" transform="rotate(24 110 114)"/>';
        efeitoFront = '<g><circle cx="26" cy="58" r="4" fill="#fde047"/><circle cx="192" cy="64" r="4.5" fill="#ff6b00"/><circle cx="34" cy="156" r="3.5" fill="#fbbf24"/><circle cx="184" cy="148" r="3.5" fill="#fde047"/><text x="16" y="42" fill="#fde68a" font-family="monospace" font-size="11.5" font-weight="700">iℏ∂ψ/∂t</text></g>';
        break;
      case 'set_leslie_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(251,146,60,0.18)"/><path d="M24 88 Q36 74 24 60 M196 88 Q184 74 196 60 M28 134 Q40 120 28 106 M192 134 Q180 120 192 106" fill="none" stroke="#fb923c" stroke-width="2.2" stroke-linecap="round" opacity="0.78"/>';
        efeitoFront = '<g><polygon points="32,54 44,48 56,54 44,60" fill="#f8fafc" stroke="#fb923c" stroke-width="1.2"/><polygon points="32,54 44,60 44,74 32,68" fill="#1e293b" stroke="#fb923c" stroke-width="1.2"/><polygon points="56,54 44,60 44,74 56,68" fill="#94a3b8" stroke="#fb923c" stroke-width="1.2"/><text x="164" y="52" fill="#fed7aa" font-family="monospace" font-size="11.5" font-weight="700">ε = α</text></g>';
        break;
      case 'set_kirchhoff_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(234,88,12,0.18)"/><rect x="20" y="148" width="180" height="8" rx="4" fill="url(#pfJaleco_' + u + ')" opacity="0.16"/><line x1="24" y1="152" x2="196" y2="152" stroke="#fb923c" stroke-width="2.4" stroke-dasharray="10 6 4 6"/>';
        efeitoFront = '<g font-family="monospace" font-size="11" font-weight="700"><line x1="28" y1="46" x2="28" y2="70" stroke="#ef4444" stroke-width="2.6"/><line x1="36" y1="46" x2="36" y2="70" stroke="#fbbf24" stroke-width="2.6"/><line x1="44" y1="46" x2="44" y2="70" stroke="#38bdf8" stroke-width="2.6"/><line x1="52" y1="46" x2="52" y2="70" stroke="#a78bfa" stroke-width="2.6"/><text x="156" y="54" fill="#fdba74">ε(λ)=α</text></g>';
        break;
      case 'set_stefan_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(249,115,22,0.22)"/><circle cx="110" cy="112" r="78" fill="none" stroke="#fb923c" stroke-width="2.2" stroke-dasharray="9 5" opacity="0.82"/><circle cx="110" cy="112" r="62" fill="none" stroke="#fde047" stroke-width="1.6" opacity="0.6"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="16" y="48" fill="#fde68a" font-size="11.5">M=σT⁴</text><circle cx="184" cy="58" r="6" fill="#f97316" stroke="#fef08a" stroke-width="1.6"/><circle cx="30" cy="150" r="4" fill="#fb923c"/></g>';
        break;
      case 'set_boltzmann_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(234,88,12,0.2)"/><rect x="22" y="34" width="176" height="156" rx="26" fill="none" stroke="rgba(251,146,60,0.45)" stroke-width="1.8" stroke-dasharray="6 5"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="14" y="48" fill="#fed7aa" font-size="10.8">S=k·ln W</text><circle cx="184" cy="62" r="4.5" fill="#fb923c"/><circle cx="174" cy="80" r="3.5" fill="#fde047"/><circle cx="32" cy="144" r="4.5" fill="#fb923c"/><circle cx="46" cy="154" r="3.5" fill="#fde047"/></g>';
        break;
      case 'set_michelson_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(244,63,94,0.18)"/><circle cx="110" cy="112" r="82" fill="none" stroke="#fb7185" stroke-width="2.2" opacity="0.75"/><circle cx="110" cy="112" r="66" fill="none" stroke="#f43f5e" stroke-width="2.2" opacity="0.6"/><line x1="18" y1="112" x2="202" y2="112" stroke="rgba(251,113,133,0.65)" stroke-width="2"/><line x1="110" y1="20" x2="110" y2="204" stroke="rgba(251,113,133,0.45)" stroke-width="1.8"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="14" y="48" fill="#fda4af" font-size="11">2Δd=mλ</text><circle cx="186" cy="58" r="8" fill="none" stroke="#fb7185" stroke-width="1.8"/><circle cx="186" cy="58" r="3.5" fill="#f43f5e"/></g>';
        break;
      case 'set_morley_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(225,29,72,0.16)"/><line x1="22" y1="60" x2="198" y2="164" stroke="rgba(251,113,133,0.55)" stroke-width="2" stroke-dasharray="6 4"/><line x1="198" y1="60" x2="22" y2="164" stroke="rgba(251,113,133,0.55)" stroke-width="2" stroke-dasharray="6 4"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="16" y="48" fill="#fecdd3" font-size="11">c = const</text><rect x="176" y="46" width="16" height="16" rx="3" fill="none" stroke="#fb7185" stroke-width="1.8" transform="rotate(45 184 54)"/></g>';
        break;
      case 'set_thomson_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(56,189,248,0.2)"/><path d="M16 124 Q108 124 198 64" fill="none" stroke="#38bdf8" stroke-width="3.2" opacity="0.85"/><path d="M16 124 Q108 124 198 64" fill="none" stroke="#e0f2fe" stroke-width="1.4" opacity="0.9"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="16" y="48" fill="#7dd3fc" font-size="11.5">e/m</text><circle cx="186" cy="68" r="6.5" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.6"/><text x="186" y="71.5" text-anchor="middle" fill="#082f49" font-size="8">e⁻</text></g>';
        break;
      case 'set_helmholtz_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(14,165,233,0.18)"/><ellipse cx="62" cy="112" rx="26" ry="72" fill="none" stroke="#38bdf8" stroke-width="2.4" opacity="0.72"/><ellipse cx="158" cy="112" rx="26" ry="72" fill="none" stroke="#38bdf8" stroke-width="2.4" opacity="0.72"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="16" y="48" fill="#bae6fd" font-size="11">B unif.</text><circle cx="186" cy="148" r="7" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="1.6"/><circle cx="186" cy="148" r="2.2" fill="#e0f2fe"/></g>';
        break;
      case 'set_wien_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(56,189,248,0.18)"/><line x1="18" y1="112" x2="202" y2="112" stroke="#38bdf8" stroke-width="2.6" opacity="0.8"/><line x1="32" y1="76" x2="32" y2="148" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3" opacity="0.75"/><line x1="188" y1="76" x2="188" y2="148" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3" opacity="0.75"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="16" y="48" fill="#7dd3fc" font-size="11.5">v = E/B</text><text x="176" y="62" fill="#fde047" font-size="10">E⊥B</text></g>';
        break;
      case 'set_millikan_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(250,204,21,0.18)"/><line x1="30" y1="42" x2="190" y2="42" stroke="#facc15" stroke-width="3" opacity="0.7"/><line x1="30" y1="182" x2="190" y2="182" stroke="#facc15" stroke-width="3" opacity="0.7"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="16" y="34" fill="#fef08a" font-size="11">q = n·e</text><circle cx="34" cy="82" r="5.5" fill="#facc15" stroke="#fef9c3" stroke-width="1.4"/><circle cx="186" cy="96" r="6.5" fill="#eab308" stroke="#fef9c3" stroke-width="1.4"/><circle cx="38" cy="138" r="4.5" fill="#fde047"/></g>';
        break;
      case 'set_fletcher_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(234,179,8,0.16)"/><circle cx="110" cy="112" r="76" fill="none" stroke="rgba(250,204,21,0.45)" stroke-width="1.8" stroke-dasharray="4 6"/>';
        efeitoFront = '<g fill="#fde047"><circle cx="32" cy="62" r="4"/><circle cx="44" cy="72" r="3"/><circle cx="26" cy="78" r="2.6"/><circle cx="186" cy="68" r="4.5"/><circle cx="176" cy="82" r="3"/><text x="16" y="48" fill="#fef08a" font-family="monospace" font-size="10.5" font-weight="700">e=1.6e-19</text></g>';
        break;
      case 'set_geiger_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="94" fill="rgba(34,197,94,0.2)"/><polyline points="14,146 34,146 42,118 50,146 72,146 80,104 88,146 138,146 146,114 154,146 178,146 186,124 194,146 206,146" fill="none" stroke="#4ade80" stroke-width="2.4" stroke-linejoin="round" opacity="0.8"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="16" y="48" fill="#86efac" font-size="11">N − N₀</text><circle cx="184" cy="58" r="6" fill="rgba(34,197,94,0.35)" stroke="#4ade80" stroke-width="1.8"/><circle cx="184" cy="58" r="2.2" fill="#dcfce7"/></g>';
        break;
      case 'set_muller_efeito':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(22,163,74,0.18)"/><circle cx="110" cy="112" r="78" fill="none" stroke="#22c55e" stroke-width="2" stroke-dasharray="7 5" opacity="0.72"/>';
        efeitoFront = '<g font-family="monospace" font-weight="700"><text x="16" y="48" fill="#bbf7d0" font-size="11">GM · αβγ</text><path d="M174 54 L184 62 L178 66 L190 76" fill="none" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>';
        break;
      case 'lendario_supertucano':
        efeitoBack = '<g>' +
          '<rect width="220" height="240" rx="16" fill="#1d74b8" opacity="0.85"/>' +
          '<g stroke="#e0f2fe" stroke-opacity="0.25" fill="none"><circle cx="110" cy="112" r="76" stroke-width="1.2"/><circle cx="110" cy="112" r="68" stroke-width="0.9" stroke-dasharray="2 5"/></g>' +
          '<text x="110" y="24" text-anchor="middle" font-family="monospace" font-size="8" font-weight="700" fill="#e0f2fe" opacity="0.55">N 360°</text>' +
          '<path d="M136 66 Q154 62 172 56" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.55"/>' +
          '<g transform="translate(174 52) rotate(-14)"><path d="M-14 0 L8 -2 L14 0 L8 2.5 L-14 2 Z" fill="#f8fafc" stroke="#1e3a8a" stroke-width="0.7"/><rect x="-4" y="-8" width="5" height="16" rx="1.2" fill="#e2e8f0" stroke="#1e3a8a" stroke-width="0.7" transform="skewX(-12)"/><polygon points="-14,0 -18,-5 -12,-1" fill="#ef4444"/><ellipse cx="14.5" cy="0" rx="1.2" ry="5.5" fill="#ffffff" opacity="0.75"/></g>' +
          '<path d="M-8 164 C4 146, 28 144, 42 154 C52 142, 74 146, 80 162 L80 184 L-8 184 Z" fill="#f0f9ff" opacity="0.9"/>' +
          '<path d="M144 156 C154 140, 178 138, 192 148 C202 142, 218 146, 226 160 L226 184 L144 184 Z" fill="#f0f9ff" opacity="0.9"/>' +
          '<path d="M14 58 C20 48, 36 48, 44 54 C50 50, 62 52, 64 60 Z" fill="#ffffff" opacity="0.65"/>' +
        '</g>';
        break;
      case 'lendario_fusca_abacate':
        efeitoBack = '<g transform="translate(0,4)">' +
          '<ellipse cx="110" cy="222" rx="102" ry="10" fill="rgba(15,23,42,0.42)"/>' +
          '<path d="M16 196 C14 162, 34 128, 108 124 C168 122, 188 152, 200 174 C212 178, 214 196, 206 206 L12 206 C8 202, 10 196, 16 196 Z" fill="#78a832" stroke="#bef264" stroke-width="2.2"/>' +
          '<path d="M40 166 C48 140, 74 134, 106 134 L106 166 Z" fill="#bae6fd" stroke="#365314" stroke-width="1.8"/>' +
          '<path d="M114 134 C144 134, 166 144, 174 166 L114 166 Z" fill="#bae6fd" stroke="#365314" stroke-width="1.8"/>' +
          '<line x1="22" y1="182" x2="198" y2="182" stroke="#e2e8f0" stroke-width="3"/>' +
          '<ellipse cx="203" cy="180" rx="5" ry="7" fill="#fef08a" stroke="#cbd5e1" stroke-width="1.6"/>' +
          '<rect x="6" y="196" width="16" height="7" rx="3" fill="#e2e8f0" stroke="#64748b" stroke-width="1.2"/>' +
          '<rect x="198" y="196" width="16" height="7" rx="3" fill="#e2e8f0" stroke="#64748b" stroke-width="1.2"/>' +
          '<circle cx="46" cy="208" r="18" fill="#1e293b" stroke="#f8fafc" stroke-width="3.2"/>' +
          '<circle cx="46" cy="208" r="8" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>' +
          '<circle cx="174" cy="208" r="18" fill="#1e293b" stroke="#f8fafc" stroke-width="3.2"/>' +
          '<circle cx="174" cy="208" r="8" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>' +
        '</g>';
        break;
      case 'dev_bandeira_brasil':
        efeitoBack = '<g>' +
          '<rect width="220" height="240" rx="16" fill="#193326" opacity="0.92"/>' +
          '<g stroke="#a3e635" stroke-opacity="0.22" fill="none"><circle cx="110" cy="112" r="46" stroke-width="1"/><circle cx="110" cy="112" r="72" stroke-width="1" stroke-dasharray="4 4"/><circle cx="110" cy="112" r="96" stroke-width="1.2"/><line x1="110" y1="12" x2="110" y2="212" stroke-width="0.8"/><line x1="10" y1="112" x2="210" y2="112" stroke-width="0.8"/></g>' +
          '<path d="M110 112 L182 54 A92 92 0 0 1 200 106 Z" fill="#bef264" fill-opacity="0.14"/>' +
          '<path d="M0 176 L34 150 L72 168 L114 146 L156 164 L194 144 L220 158 L220 240 L0 240 Z" fill="#142117" opacity="0.88"/>' +
          '<g fill="#0c150f" opacity="0.9"><rect x="20" y="132" width="16" height="9" rx="1"/><polygon points="17,132 39,132 28,125"/><line x1="22" y1="141" x2="18" y2="168" stroke="#0c150f" stroke-width="2"/><line x1="34" y1="141" x2="38" y2="168" stroke="#0c150f" stroke-width="2"/><rect x="24" y="134" width="8" height="4" fill="#fbbf24" opacity="0.65"/></g>' +
          '<g stroke="#facc15" stroke-width="1.8" stroke-opacity="0.55" fill="none"><path d="M12 24 L12 12 L24 12"/><path d="M196 12 L208 12 L208 24"/><path d="M12 216 L12 228 L24 228"/><path d="M196 228 L208 228 L208 216"/></g>' +
          '<text x="200" y="29" text-anchor="end" font-family="monospace" font-size="8.6" font-weight="700" fill="#fde047" opacity="0.62">Unesp - FCT</text>' +
        '</g>';
        break;
      case 'dev_biz_cinza':
        efeitoBack = '<g transform="translate(0,4)">' +
          '<ellipse cx="110" cy="222" rx="96" ry="9" fill="rgba(15,23,42,0.4)"/>' +
          '<circle cx="44" cy="204" r="20" fill="#1e293b" stroke="#94a3b8" stroke-width="3"/>' +
          '<circle cx="44" cy="204" r="10" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>' +
          '<circle cx="176" cy="204" r="20" fill="#1e293b" stroke="#94a3b8" stroke-width="3"/>' +
          '<circle cx="176" cy="204" r="10" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>' +
          '<path d="M26 196 L84 196 L84 205 L28 205 Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/>' +
          '<path d="M28 166 C48 158, 86 158, 124 176 L154 176 L170 132 L188 134 L176 192 L148 196 L74 194 L32 184 Z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2"/>' +
          '<path d="M38 162 C56 154, 96 154, 118 168 L112 175 L34 172 Z" fill="#1e293b" stroke="#475569" stroke-width="1.4"/>' +
          '<path d="M164 134 L182 122 L194 126 L186 138 Z" fill="#64748b" stroke="#e2e8f0" stroke-width="1.4"/>' +
          '<ellipse cx="191" cy="130" rx="4" ry="6" fill="#fef08a" stroke="#cbd5e1" stroke-width="1.2"/>' +
          '<line x1="176" y1="122" x2="170" y2="110" stroke="#cbd5e1" stroke-width="2.2"/><ellipse cx="167" cy="109" rx="6" ry="3.5" fill="#334155" stroke="#cbd5e1" stroke-width="1.2"/>' +
          '<path d="M22 168 L36 164" stroke="#e2e8f0" stroke-width="3.2" stroke-linecap="round"/>' +
        '</g>';
        break;
      case 'efeito_mosaico_unesp':
        efeitoBack = '<circle cx="110" cy="112" r="92" fill="rgba(0,149,217,0.18)"/><circle cx="110" cy="112" r="76" fill="none" stroke="rgba(56,189,248,0.45)" stroke-width="1.8" stroke-dasharray="7 5"/>' +
          '<g opacity="0.35">' + logoUnespSVG(26, 42, 168, '#0095d9') + '</g>';
        efeitoFront = '<g fill="#38bdf8" opacity="0.88"><polygon points="24,62 36,62 30,52"/><polygon points="184,56 196,56 190,66"/><polygon points="28,154 38,154 33,145"/><polygon points="182,148 194,148 188,138"/></g>';
        break;
      case 'efeito_quadro_negro':
        efeitoBack = '<rect x="14" y="24" width="192" height="196" rx="14" fill="rgba(20,83,45,0.42)" stroke="rgba(180,83,9,0.55)" stroke-width="3"/>' +
          '<g fill="rgba(248,250,252,0.48)" font-family="monospace" font-weight="700">' +
            '<text x="24" y="54" font-size="11">E=mc²</text><text x="158" y="52" font-size="11">hν</text>' +
            '<text x="22" y="106" font-size="10">F=ma</text><text x="166" y="104" font-size="11">λ=h/p</text>' +
            '<text x="26" y="156" font-size="12">Ψ(x)</text><text x="168" y="158" font-size="11">ΔE·Δt</text>' +
          '</g>';
        break;
      case 'efeito_brilho_lab':
        efeitoBack = '<circle cx="110" cy="116" r="94" fill="rgba(186,230,253,0.16)"/><circle cx="110" cy="116" r="68" fill="rgba(224,242,254,0.22)"/>';
        efeitoFront = '<g fill="#e0f2fe" opacity="0.72"><circle cx="32" cy="76" r="2.6"/><circle cx="188" cy="82" r="2.2"/><circle cx="40" cy="158" r="2"/><circle cx="182" cy="152" r="2.8"/></g>';
        break;
      case 'efeito_orbitas_bohr':
        efeitoBack = '<ellipse cx="110" cy="118" rx="94" ry="34" fill="none" stroke="rgba(56,189,248,0.62)" stroke-width="2.2" transform="rotate(-28 110 118)"/>' +
          '<ellipse cx="110" cy="118" rx="94" ry="34" fill="none" stroke="rgba(251,191,36,0.58)" stroke-width="2.2" transform="rotate(28 110 118)"/>' +
          '<ellipse cx="110" cy="118" rx="88" ry="26" fill="none" stroke="rgba(192,132,252,0.48)" stroke-width="1.8"/>';
        efeitoFront = '<g><circle cx="34" cy="78" r="4.2" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2"/><circle cx="186" cy="154" r="4.2" fill="#fbbf24" stroke="#fffbeb" stroke-width="1.2"/><circle cx="184" cy="82" r="3.6" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.1"/></g>';
        break;
      case 'efeito_buraco_negro':
        efeitoBack = '<circle cx="110" cy="114" r="98" fill="rgba(234,88,12,0.14)"/>' +
          '<ellipse cx="110" cy="118" rx="102" ry="30" fill="none" stroke="#ea580c" stroke-width="11" opacity="0.78" transform="rotate(-14 110 118)"/>' +
          '<ellipse cx="110" cy="118" rx="96" ry="24" fill="none" stroke="#facc15" stroke-width="4.5" opacity="0.88" transform="rotate(-14 110 118)"/>' +
          '<circle cx="110" cy="114" r="64" fill="#020617" stroke="#fde047" stroke-width="3.2"/>' +
          '<circle cx="110" cy="114" r="70" fill="none" stroke="rgba(251,146,60,0.6)" stroke-width="2.2"/>';
        efeitoFront = '<path d="M16 140 Q110 162 204 106" fill="none" stroke="rgba(253,224,71,0.72)" stroke-width="3" stroke-linecap="round"/><g fill="#fef08a"><circle cx="28" cy="72" r="2.2"/><circle cx="192" cy="68" r="2.6"/><circle cx="184" cy="166" r="2"/></g>';
        break;
    }

    // --- CAMADA 1: COSTAS (traseira + fechamento frontal sobre os ombros/pescoço) ---
    var costasSVG = '';
    var costasFront = '';
    if (eq.costas === 'mochila_lab') {
      costasSVG = '<rect x="48" y="152" width="124" height="78" rx="20" fill="#334155" stroke="#94a3b8" stroke-width="2.2"/><rect x="40" y="174" width="12" height="32" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/><rect x="168" y="174" width="12" height="32" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>';
      costasFront = '<path d="M68 174 C64 196, 62 216, 64 238" fill="none" stroke="#475569" stroke-width="11" stroke-linecap="round"/><path d="M152 174 C156 196, 158 216, 156 238" fill="none" stroke="#475569" stroke-width="11" stroke-linecap="round"/><path d="M68 174 C64 196, 62 216, 64 238" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/><path d="M152 174 C156 196, 158 216, 156 238" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/><line x1="66" y1="204" x2="154" y2="204" stroke="#334155" stroke-width="5"/><rect x="102" y="198" width="16" height="12" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/>';
    } else if (eq.costas === 'mochila_unesp') {
      costasSVG = '<rect x="48" y="152" width="124" height="78" rx="20" fill="#004f8c" stroke="#38bdf8" stroke-width="2.2"/><rect x="40" y="174" width="12" height="32" rx="5" fill="#003b6b" stroke="#7dd3fc" stroke-width="1.5"/><rect x="168" y="174" width="12" height="32" rx="5" fill="#003b6b" stroke="#7dd3fc" stroke-width="1.5"/>';
      costasFront = '<path d="M68 174 C64 196, 62 216, 64 238" fill="none" stroke="#003b6b" stroke-width="11" stroke-linecap="round"/><path d="M152 174 C156 196, 158 216, 156 238" fill="none" stroke="#003b6b" stroke-width="11" stroke-linecap="round"/><path d="M68 174 C64 196, 62 216, 64 238" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 5"/><path d="M152 174 C156 196, 158 216, 156 238" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 5"/><line x1="66" y1="208" x2="154" y2="208" stroke="#004f8c" stroke-width="5"/><rect x="101" y="202" width="18" height="12" rx="3" fill="#ffffff" stroke="#0095d9" stroke-width="1.5"/>' + logoUnespSVG(104, 203.5, 12, '#0095d9');
    } else if (eq.costas === 'capa_estelar') {
      costasSVG = '<path d="M54 166 L166 166 L194 238 L26 238 Z" fill="#1e3a8a" stroke="#6cb4ee" stroke-width="2"/><circle cx="48" cy="204" r="2.6" fill="#fde047"/><circle cx="172" cy="198" r="2.2" fill="#fff"/><circle cx="162" cy="222" r="2.4" fill="#fde047"/>';
      costasFront = '<path d="M64 176 Q88 188 110 182 Q132 188 156 176 L164 166 Q134 178 110 172 Q86 178 56 166 Z" fill="#172554" stroke="#6cb4ee" stroke-width="1.6"/><path d="M86 176 Q110 188 134 176" fill="none" stroke="#fbbf24" stroke-width="2.2"/><circle cx="110" cy="181" r="6" fill="#fbbf24" stroke="#fffbeb" stroke-width="1.4"/><circle cx="110" cy="181" r="2.2" fill="#38bdf8"/>';
    } else if (eq.costas === 'asas_foton') {
      costasSVG = '<path d="M104 166 C48 148, 12 96, 26 80 C52 94, 78 112, 104 146 C130 112, 156 94, 194 80 C208 96, 172 148, 116 166 Z" fill="rgba(251,191,36,0.44)" stroke="#fde68a" stroke-width="2.4"/><path d="M104 182 C58 176, 30 144, 42 132 C66 142, 86 154, 104 168 C122 154, 144 142, 178 132 C190 144, 162 176, 116 182 Z" fill="rgba(56,189,248,0.4)" stroke="#7dd3fc" stroke-width="2"/>';
    } else if (eq.costas === 'jetpack_plasma') {
      costasSVG =
        '<polygon points="24,162 48,150 48,180 28,186" fill="#334155" stroke="#38bdf8" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<polygon points="196,162 172,150 172,180 192,186" fill="#334155" stroke="#38bdf8" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<line x1="30" y1="168" x2="44" y2="164" stroke="#a855f7" stroke-width="2" stroke-linecap="round"/>' +
        '<line x1="190" y1="168" x2="176" y2="164" stroke="#a855f7" stroke-width="2" stroke-linecap="round"/>' +
        '<rect x="54" y="148" width="112" height="26" rx="8" fill="#1e293b" stroke="#64748b" stroke-width="1.8"/>' +
        '<rect x="41" y="138" width="26" height="62" rx="11" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="153" y="138" width="26" height="62" rx="11" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>' +
        '<path d="M43 150 L65 150 M155 150 L177 150" stroke="#22d3ee" stroke-width="2.4"/>' +
        '<rect x="48" y="156" width="12" height="28" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="1.4"/>' +
        '<rect x="160" y="156" width="12" height="28" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="1.4"/>' +
        '<rect x="51" y="160" width="6" height="20" rx="2.5" fill="#a855f7"/>' +
        '<rect x="163" y="160" width="6" height="20" rx="2.5" fill="#a855f7"/>' +
        '<polygon points="44,198 64,198 68,208 40,208" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>' +
        '<polygon points="156,198 176,198 180,208 152,208" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>' +
        '<polygon points="41,208 67,208 54,239" fill="rgba(139,92,246,0.52)"/>' +
        '<polygon points="45,208 63,208 54,235" fill="#38bdf8"/>' +
        '<polygon points="50,208 58,208 54,225" fill="#e0f2fe"/>' +
        '<polygon points="153,208 179,208 166,239" fill="rgba(139,92,246,0.52)"/>' +
        '<polygon points="157,208 175,208 166,235" fill="#38bdf8"/>' +
        '<polygon points="162,208 170,208 166,225" fill="#e0f2fe"/>' +
        '<circle cx="42" cy="226" r="2" fill="#7dd3fc" opacity="0.85"/><circle cx="66" cy="230" r="1.8" fill="#c084fc" opacity="0.85"/>' +
        '<circle cx="154" cy="230" r="1.8" fill="#c084fc" opacity="0.85"/><circle cx="178" cy="226" r="2" fill="#7dd3fc" opacity="0.85"/>';
      costasFront =
        '<path d="M68 171 C64 194, 62 214, 64 238" fill="none" stroke="#1e293b" stroke-width="10.5" stroke-linecap="round"/>' +
        '<path d="M152 171 C156 194, 158 214, 156 238" fill="none" stroke="#1e293b" stroke-width="10.5" stroke-linecap="round"/>' +
        '<path d="M68 171 C64 194, 62 214, 64 238" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="7 5"/>' +
        '<path d="M152 171 C156 194, 158 214, 156 238" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="7 5"/>' +
        '<rect x="62" y="182" width="11" height="6" rx="2" fill="#94a3b8" stroke="#0f172a" stroke-width="1"/>' +
        '<rect x="147" y="182" width="11" height="6" rx="2" fill="#94a3b8" stroke="#0f172a" stroke-width="1"/>' +
        '<line x1="66" y1="204" x2="154" y2="204" stroke="#1e293b" stroke-width="6"/>' +
        '<line x1="68" y1="204" x2="152" y2="204" stroke="#38bdf8" stroke-width="1.4" opacity="0.75"/>' +
        '<circle cx="110" cy="204" r="10.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="2"/>' +
        '<circle cx="110" cy="204" r="6.8" fill="#0284c7" stroke="#38bdf8" stroke-width="1.8"/>' +
        '<circle cx="110" cy="204" r="3.2" fill="#e0f2fe"/>';
    } else if (eq.costas === 'lendario_skate') {
      costasSVG = '<g transform="translate(110,178) rotate(-42)">' +
        '<path d="M-68 -15 L68 -15 C82 -15, 86 -8, 86 0 C86 8, 82 15, 68 15 L-68 15 C-82 15, -86 8, -86 0 C-86 -8, -82 -15, -68 -15 Z" fill="#18181b" stroke="#d97706" stroke-width="2.6"/>' +
        '<path d="M-46 -14 L-26 14 M-22 -14 L-2 14" stroke="#f97316" stroke-width="5.5"/>' +
        '<path d="M4 -14 L24 14 M28 -14 L46 14" stroke="#38bdf8" stroke-width="4.5"/>' +
        '<rect x="-54" y="-8" width="12" height="16" rx="2" fill="#475569"/>' +
        '<rect x="42" y="-8" width="12" height="16" rx="2" fill="#475569"/>' +
        '<rect x="-50" y="-24" width="5" height="48" rx="2" fill="#cbd5e1" stroke="#475569" stroke-width="1"/>' +
        '<rect x="45" y="-24" width="5" height="48" rx="2" fill="#cbd5e1" stroke="#475569" stroke-width="1"/>' +
        '<rect x="-54" y="-28" width="13" height="8" rx="3" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>' +
        '<rect x="-54" y="20" width="13" height="8" rx="3" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>' +
        '<rect x="41" y="-28" width="13" height="8" rx="3" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>' +
        '<rect x="41" y="20" width="13" height="8" rx="3" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>' +
      '</g>';
      costasFront = '<path d="M70 174 L148 228" stroke="#334155" stroke-width="6" stroke-linecap="round" opacity="0.85"/><path d="M70 174 L148 228" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="5 5"/>';
    } else if (eq.costas === 'bolsa_carteiro') {
      costasSVG = '';
      costasFront =
        '<path d="M67 170 Q105 194 146 210" fill="none" stroke="#6c2f0c" stroke-width="9.5" stroke-linecap="round"/>' +
        '<path d="M67 170 Q105 194 146 210" fill="none" stroke="#d97706" stroke-width="1.8" stroke-dasharray="5 4" stroke-linecap="round"/>' +
        '<rect x="97" y="186" width="11" height="9" rx="2" fill="#fbbf24" stroke="#78350f" stroke-width="1.2" transform="rotate(29 102.5 190.5)"/>' +
        '<circle cx="144" cy="209" r="4.5" fill="none" stroke="#fbbf24" stroke-width="2.2"/>' +
        '<g transform="translate(130,204)">' +
          '<rect x="0" y="2" width="48" height="33" rx="6.5" fill="#92400e" stroke="#d97706" stroke-width="1.8"/>' +
          '<path d="M0 4 L48 4 L44 20 Q24 25 4 20 Z" fill="#78350f" stroke="#d97706" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<path d="M5 17 Q24 21 43 17" fill="none" stroke="#f59e0b" stroke-width="1" stroke-dasharray="3 3" opacity="0.8"/>' +
          '<rect x="10" y="6" width="5.5" height="24" rx="1.5" fill="#451a03"/>' +
          '<rect x="32.5" y="6" width="5.5" height="24" rx="1.5" fill="#451a03"/>' +
          '<rect x="9.2" y="16.5" width="7" height="6.5" rx="1.4" fill="#fbbf24" stroke="#78350f" stroke-width="1"/>' +
          '<rect x="31.8" y="16.5" width="7" height="6.5" rx="1.4" fill="#fbbf24" stroke="#78350f" stroke-width="1"/>' +
        '</g>';
    } else if (eq.costas === 'telescopio_costas') {
      costasSVG = '<g transform="translate(110,168) rotate(-38)"><rect x="-72" y="-11" width="118" height="22" rx="5" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/><rect x="44" y="-14" width="24" height="28" rx="4" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8"/><rect x="-46" y="-12" width="10" height="24" fill="#fbbf24"/><rect x="14" y="-12" width="10" height="24" fill="#fbbf24"/><ellipse cx="68" cy="0" rx="3.5" ry="12" fill="#38bdf8"/></g>';
      costasFront = '<path d="M70 174 L148 228" stroke="#475569" stroke-width="6.5" stroke-linecap="round"/><path d="M70 174 L148 228" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 5"/>';
    } else if (eq.costas === 'mochila_rgb') {
      costasSVG = '<rect x="48" y="152" width="124" height="78" rx="20" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2"/><path d="M56 168 L56 218 M164 168 L164 218" stroke="#a855f7" stroke-width="3.5" stroke-linecap="round"/><rect x="40" y="176" width="12" height="30" rx="5" fill="#1e293b" stroke="#22d3ee" stroke-width="1.6"/><rect x="168" y="176" width="12" height="30" rx="5" fill="#1e293b" stroke="#22d3ee" stroke-width="1.6"/>';
      costasFront = '<path d="M68 174 C64 196, 62 216, 64 238" fill="none" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/><path d="M152 174 C156 196, 158 216, 156 238" fill="none" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/><path d="M68 174 C64 196, 62 216, 64 238" fill="none" stroke="#22d3ee" stroke-width="2.2"/><path d="M152 174 C156 196, 158 216, 156 238" fill="none" stroke="#a855f7" stroke-width="2.2"/><line x1="66" y1="204" x2="154" y2="204" stroke="#0f172a" stroke-width="5"/><rect x="102" y="198" width="16" height="12" rx="3" fill="#0f172a" stroke="#22d3ee" stroke-width="1.6"/>';
    }

    // --- MECÂNICA DE ENCAIXE: CHAPÉUS (COBERTURA) vs ADORNOS ABERTOS ---
    var CHAPEU_COBERTURA = {
      bone_classico:          { clip: 'M62 90 Q110 75 158 90 L164 240 L56 240 Z', sombra: '<path d="M66 91 Q110 76 154 91" fill="none" stroke="rgba(15,23,42,0.22)" stroke-width="4.5" stroke-linecap="round"/>' },
      bone_unesp:             { clip: 'M62 90 Q110 75 158 90 L164 240 L56 240 Z', sombra: '<path d="M66 91 Q110 76 154 91" fill="none" stroke="rgba(15,23,42,0.22)" stroke-width="4.5" stroke-linecap="round"/>' },
      boina_paris:            { clip: 'M60 84 Q110 73 156 84 L162 240 L56 240 Z', sombra: '<path d="M63 85 Q110 75 150 85" fill="none" stroke="rgba(15,23,42,0.2)" stroke-width="4" stroke-linecap="round"/>' },
      gorro_universitario:    { clip: 'M61 92 Q110 82 159 92 L164 240 L56 240 Z', sombra: '<path d="M64 94 Q110 84 156 94" fill="none" stroke="rgba(15,23,42,0.22)" stroke-width="4" stroke-linecap="round"/>' },
      chapeu_bucket:          { clip: 'M58 92 Q110 80 162 92 L164 240 L56 240 Z', sombra: '<path d="M64 93 Q110 82 156 93" fill="none" stroke="rgba(15,23,42,0.22)" stroke-width="4.2" stroke-linecap="round"/>' },
      capelo_formatura:       { clip: 'M62 84 Q110 76 158 84 L164 240 L56 240 Z', sombra: '<path d="M66 85 Q110 77 154 85" fill="none" stroke="rgba(15,23,42,0.2)" stroke-width="3.8" stroke-linecap="round"/>' },
      chapeu_cauboi:          { clip: 'M58 88 Q110 82 162 88 L164 240 L56 240 Z', sombra: '<path d="M64 89 Q110 84 156 89" fill="none" stroke="rgba(15,23,42,0.22)" stroke-width="4" stroke-linecap="round"/>' },
      cartola_vitoriana:      { clip: 'M60 80 Q110 86 160 80 L164 240 L56 240 Z', sombra: '<path d="M64 82 Q110 92 156 82" fill="none" stroke="rgba(15,23,42,0.2)" stroke-width="4" stroke-linecap="round"/>' },
      lendario_capacete_87:   { clip: 'M60 96 Q110 84 160 96 L164 240 L56 240 Z', sombra: '<path d="M65 98 Q110 85 155 98" fill="none" stroke="rgba(15,23,42,0.24)" stroke-width="4.5" stroke-linecap="round"/>' },
      set_oppenheimer_chapeu: { clip: 'M58 84 Q110 90 162 84 L164 240 L56 240 Z', sombra: '<path d="M62 85 Q110 95 158 85" fill="none" stroke="rgba(15,23,42,0.22)" stroke-width="4" stroke-linecap="round"/>' },
      capacete_espacial:      { clip: 'M59 110 A51 56 0 1 1 161 110 A51 56 0 1 1 59 110 Z', sombra: '', clipBack: true, transparente: true, clipBarba: true }
    };
    var chapeuCob = CHAPEU_COBERTURA[eq.chapeu] || null;
    var chapeuOpaco = Boolean(chapeuCob && !chapeuCob.transparente);
    var ehAdornoCabeca = (eq.chapeu === 'coroa_louros' || eq.chapeu === 'coroa_solar' || eq.chapeu === 'tiara_classica');
    var ADORNO_DY = {
      cabelo_careca: 4,
      cabelo_calvo: 4,
      cabelo_topete_classico: -5,
      cabelo_undercut: -5,
      cabelo_longo_ondulado: -4,
      cabelo_fem_padrao: -6,
      set_schrodinger_cabelo: -5,
      set_hawking_cabelo: -5,
      set_newton_peruca: -5,
      cabelo_cacheado_masc: -8,
      cabelo_cacheado_longo: -8,
      cabelo_punk_azul: -12,
      set_einstein_cabelo: -12,
      cabelo_afro: -16
    };
    var adornoDy = ehAdornoCabeca ? (ADORNO_DY[eq.cabelo] || 0) : 0;

    // --- CAMADA 2: CABELO TRASEIRO (atrás do pescoço/orelhas) ---
    var cabeloBack = '';
    var cabeloFront = '';
    var fillCabF = 'url(#pfCabFront_' + u + ')';
    var fillCabB = 'url(#pfCabBack_' + u + ')';
    var temCabeloCustom = Boolean(eq.cabelo);
    switch (eq.cabelo) {
      case 'cabelo_calvo':
        cabeloFront = '<path d="M66 93 C65 102, 66 112, 69 119 L73 120 C73 112, 74 103, 77 95 Z" fill="' + fillCabF + '"/><path d="M154 93 C155 102, 154 112, 151 119 L147 120 C147 112, 146 103, 143 95 Z" fill="' + fillCabF + '"/><path d="M88 74 Q102 68 116 71" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="2.2" stroke-linecap="round"/>';
        break;
      case 'cabelo_careca':
        cabeloFront = '<path d="M84 76 Q98 67 114 70" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="2.8" stroke-linecap="round"/><circle cx="122" cy="72" r="1.7" fill="rgba(255,255,255,0.34)"/>';
        break;
      case 'cabelo_militar':
        cabeloFront = '<path d="M67 99 C67 66, 84 55, 110 55 C136 55, 153 66, 153 99 C146 84, 132 76, 110 76 C88 76, 74 84, 67 99 Z" fill="' + fillCabF + '"/><path d="M82 65 Q110 58 138 65" fill="none" stroke="' + corCab.light + '" stroke-width="1.8" stroke-linecap="round" opacity="0.34"/>';
        break;
      case 'cabelo_curto_social':
        cabeloFront = '<path d="M67 104 C65 66, 82 50, 112 50 C140 50, 155 66, 153 104 C147 86, 134 74, 108 74 C90 74, 76 84, 67 104 Z" fill="' + fillCabF + '"/><path d="M88 57 Q112 52 136 65" fill="none" stroke="' + corCab.light + '" stroke-width="1.9" stroke-linecap="round" opacity="0.44"/><line x1="84" y1="58" x2="80" y2="77" stroke="' + corCab.dark + '" stroke-width="1.5" opacity="0.65"/>';
        break;
      case 'cabelo_topete_classico':
        cabeloFront = '<path d="M66 104 C62 72, 72 48, 98 44 C124 40, 148 50, 154 74 C156 84, 155 96, 153 104 C146 84, 130 74, 108 74 C88 76, 74 86, 66 104 Z" fill="' + fillCabF + '"/><path d="M82 59 Q108 45 135 58" fill="none" stroke="' + corCab.light + '" stroke-width="2.2" stroke-linecap="round" opacity="0.46"/><path d="M88 68 Q112 60 138 71" fill="none" stroke="' + corCab.dark + '" stroke-width="1.5" stroke-linecap="round" opacity="0.38"/>';
        break;
      case 'cabelo_cacheado_masc':
        cabeloBack = chapeuOpaco ? '' : '<g fill="' + fillCabB + '"><circle cx="82" cy="62" r="16"/><circle cx="102" cy="54" r="18"/><circle cx="124" cy="56" r="17"/><circle cx="140" cy="66" r="15"/></g>';
        cabeloFront = chapeuOpaco
          ? '<g fill="' + fillCabF + '"><circle cx="71" cy="94" r="7.5"/><circle cx="149" cy="94" r="7.5"/><path d="M66 96 C66 86, 70 84, 75 88 L72 106 Z M154 96 C154 86, 150 84, 145 88 L148 106 Z"/></g>'
          : '<g fill="' + fillCabF + '"><circle cx="76" cy="78" r="12"/><circle cx="92" cy="66" r="14"/><circle cx="112" cy="62" r="15"/><circle cx="132" cy="67" r="14"/><circle cx="146" cy="78" r="12"/><path d="M66 96 C66 84, 70 80, 75 84 L72 106 Z M154 96 C154 84, 150 80, 145 84 L148 106 Z"/></g><path d="M84 62 A8 8 0 0 1 98 60 M106 58 A9 9 0 0 1 120 59 M126 64 A8 8 0 0 1 138 66" fill="none" stroke="' + corCab.light + '" stroke-width="1.6" stroke-linecap="round" opacity="0.35"/>';
        break;
      case 'cabelo_franja_reta':
        cabeloBack = (chapeuOpaco
          ? '<path d="M58 176 C54 140, 58 106, 68 82 L152 82 C162 106, 166 140, 162 176 C148 184, 130 186, 110 186 C90 186, 72 184, 58 176 Z" fill="' + fillCabB + '"/>'
          : '<path d="M58 176 C54 132, 56 54, 110 50 C164 54, 166 132, 162 176 C148 184, 130 186, 110 186 C90 186, 72 184, 58 176 Z" fill="' + fillCabB + '"/>') +
          '<path d="M74 176 C84 182, 136 182, 146 176 L146 144 L74 144 Z" fill="rgba(0,0,0,0.12)"/>';
        cabeloFront = '<path d="M66 104 C66 64, 84 50, 110 50 C136 50, 154 64, 154 104 L147 104 L147 84 L73 84 L73 104 Z" fill="' + fillCabF + '"/><path d="M74 84 L146 84" stroke="' + corCab.dark + '" stroke-width="1.3" opacity="0.45"/><path d="M84 61 Q110 55 136 61" fill="none" stroke="' + corCab.light + '" stroke-width="1.8" stroke-linecap="round" opacity="0.36"/>';
        break;
      case 'cabelo_undercut':
        cabeloFront = '<path d="M68 104 L68 82 C68 58, 86 44, 118 44 C142 44, 154 58, 152 84 L152 104 L146 102 L146 82 C130 72, 96 72, 74 84 L74 102 Z" fill="' + corCab.dark + '"/><path d="M74 74 C82 52, 128 45, 148 68 C130 62, 96 64, 74 74 Z" fill="' + fillCabF + '"/><path d="M86 58 Q114 49 138 61" fill="none" stroke="' + corCab.light + '" stroke-width="1.8" stroke-linecap="round" opacity="0.38"/>';
        break;
      case 'cabelo_coque_samurai':
        cabeloBack = chapeuCob ? '' : ('<circle cx="110" cy="42" r="16" fill="' + fillCabB + '" stroke="' + corCab.dark + '" stroke-width="1.2"/><path d="M101 35 Q110 31 119 35" fill="none" stroke="' + corCab.light + '" stroke-width="1.6" stroke-linecap="round" opacity="0.35"/><path d="M98 50 Q110 56 122 50" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/><path d="M98 50 Q110 56 122 50" fill="none" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/>');
        cabeloFront = '<path d="M68 102 C68 64, 86 52, 110 52 C134 52, 152 64, 152 102 C144 82, 130 74, 110 74 C90 74, 76 82, 68 102 Z" fill="' + fillCabF + '"/>';
        break;
      case 'cabelo_longo_ondulado':
        cabeloBack = (chapeuOpaco
          ? '<path d="M54 194 C42 178, 56 164, 46 146 C38 130, 54 114, 62 96 L68 82 L152 82 L158 96 C166 114, 182 130, 174 146 C164 164, 178 178, 166 194 C150 202, 132 204, 110 204 C88 204, 70 202, 54 194 Z" fill="' + fillCabB + '"/>'
          : '<path d="M54 194 C42 178, 56 164, 46 146 C38 130, 52 116, 48 98 C46 72, 68 48, 110 46 C152 48, 174 72, 172 98 C168 116, 182 130, 174 146 C164 164, 178 178, 166 194 C150 202, 132 204, 110 204 C88 204, 70 202, 54 194 Z" fill="' + fillCabB + '"/>') +
          '<path d="M70 198 C82 202, 138 202, 150 198 L148 152 L72 152 Z" fill="rgba(0,0,0,0.12)"/>' +
          '<path d="M52 104 Q61 118 51 134 Q61 150 51 168 Q60 180 56 190 M168 104 Q159 118 169 134 Q159 150 169 168 Q160 180 164 190" fill="none" stroke="' + corCab.dark + '" stroke-width="2.4" stroke-linecap="round" opacity="0.42"/>' +
          '<path d="M57 104 Q64 118 55 134 Q64 150 56 166 Q63 178 59 188 M163 104 Q156 118 165 134 Q156 150 164 166 Q157 178 161 188" fill="none" stroke="' + corCab.light + '" stroke-width="1.7" stroke-linecap="round" opacity="0.38"/>';
        cabeloFront = '<path d="M64 106 C64 66, 84 48, 110 48 C136 48, 156 66, 156 106 C149 90, 141 80, 128 75 C118 82, 102 82, 92 75 C79 80, 71 90, 64 106 Z" fill="' + fillCabF + '"/><path d="M76 70 Q93 58 110 65 Q127 58 144 70" fill="none" stroke="' + corCab.light + '" stroke-width="1.9" stroke-linecap="round" opacity="0.4"/>';
        break;
      case 'cabelo_cacheado_longo':
        cabeloBack = (chapeuOpaco
          ? '<g fill="' + fillCabB + '"><circle cx="66" cy="94" r="13"/><circle cx="154" cy="94" r="13"/><circle cx="56" cy="114" r="16"/><circle cx="164" cy="114" r="16"/><circle cx="54" cy="140" r="17"/><circle cx="166" cy="140" r="17"/><circle cx="58" cy="168" r="16"/><circle cx="162" cy="168" r="16"/><circle cx="66" cy="188" r="14"/><circle cx="154" cy="188" r="14"/><rect x="66" y="84" width="88" height="108" rx="20"/></g>'
          : '<g fill="' + fillCabB + '"><circle cx="62" cy="84" r="18"/><circle cx="158" cy="84" r="18"/><circle cx="56" cy="112" r="17"/><circle cx="164" cy="112" r="17"/><circle cx="54" cy="140" r="17"/><circle cx="166" cy="140" r="17"/><circle cx="58" cy="168" r="16"/><circle cx="162" cy="168" r="16"/><circle cx="66" cy="188" r="14"/><circle cx="154" cy="188" r="14"/><circle cx="84" cy="60" r="19"/><circle cx="110" cy="52" r="21"/><circle cx="136" cy="60" r="19"/><rect x="64" y="64" width="92" height="128" rx="22"/></g>') +
        '<path d="M50 112 A9 9 0 0 1 64 114 M48 140 A9 9 0 0 1 62 142 M52 168 A8 8 0 0 1 65 170 M156 114 A9 9 0 0 1 170 112 M158 142 A9 9 0 0 1 172 140 M155 170 A8 8 0 0 1 168 168" fill="none" stroke="' + corCab.light + '" stroke-width="1.8" stroke-linecap="round" opacity="0.34"/>' +
        '<path d="M50 124 A9 9 0 0 0 64 124 M48 152 A9 9 0 0 0 62 152 M156 124 A9 9 0 0 0 170 124 M158 152 A9 9 0 0 0 172 152" fill="none" stroke="' + corCab.dark + '" stroke-width="1.8" stroke-linecap="round" opacity="0.44"/>';
        cabeloFront = chapeuOpaco
          ? '<g fill="' + fillCabF + '"><circle cx="69" cy="98" r="9"/><circle cx="151" cy="98" r="9"/></g>'
          : '<g fill="' + fillCabF + '"><circle cx="74" cy="80" r="13"/><circle cx="92" cy="66" r="15"/><circle cx="110" cy="62" r="16"/><circle cx="128" cy="66" r="15"/><circle cx="146" cy="80" r="13"/><circle cx="68" cy="98" r="10"/><circle cx="152" cy="98" r="10"/></g><path d="M86 60 A8 8 0 0 1 99 59 M104 57 A9 9 0 0 1 118 57 M122 60 A8 8 0 0 1 135 61" fill="none" stroke="' + corCab.light + '" stroke-width="1.6" stroke-linecap="round" opacity="0.35"/>';
        break;
      case 'cabelo_coque_elegante':
      case 'set_curie_cabelo':
        var corCoque = eq.cabelo === 'set_curie_cabelo' ? '#6d5848' : fillCabF;
        var corCoqueBack = eq.cabelo === 'set_curie_cabelo' ? '#6d5848' : fillCabB;
        var corCoqueBorda = eq.cabelo === 'set_curie_cabelo' ? '#291d16' : corCab.dark;
        var presilhaCoque = eq.cabelo === 'cabelo_coque_elegante'
          ? '<line x1="82" y1="39" x2="138" y2="49" stroke="#1e293b" stroke-width="5.2" stroke-linecap="round"/><line x1="82" y1="39" x2="138" y2="49" stroke="#fbbf24" stroke-width="2.8" stroke-linecap="round"/><circle cx="82" cy="39" r="3.4" fill="#fde047" stroke="#1e293b" stroke-width="1.2"/><circle cx="138" cy="49" r="3.4" fill="#fde047" stroke="#1e293b" stroke-width="1.2"/>'
          : '';
        cabeloBack = chapeuCob ? '' : ('<circle cx="110" cy="46" r="21" fill="' + corCoqueBack + '" stroke="' + corCoqueBorda + '" stroke-width="1.4"/>' + (eq.cabelo === 'cabelo_coque_elegante' ? '<path d="M98 35 Q110 30 122 35" fill="none" stroke="' + corCab.light + '" stroke-width="1.8" stroke-linecap="round" opacity="0.36"/>' : '') + presilhaCoque);
        cabeloFront = '<path d="M67 98 C67 62, 86 52, 110 52 C134 52, 153 62, 153 98 C144 80, 128 73, 110 75 C92 73, 76 80, 67 98 Z" fill="' + corCoque + '"/>';
        break;
      case 'set_meitner_cabelo':
        cabeloBack = chapeuCob ? '' : '<ellipse cx="110" cy="48" rx="22" ry="18" fill="#4b3f39"/>';
        cabeloFront = '<path d="M66 100 C65 62, 84 52, 110 52 C136 52, 155 62, 154 100 C146 82, 128 74, 110 78 C92 74, 74 82, 66 100 Z" fill="#5b4e47"/><path d="M74 74 Q92 64 110 72 Q128 64 146 74" fill="none" stroke="#9ca3af" stroke-width="2" opacity="0.55"/>';
        break;
      case 'cabelo_chanel':
        cabeloBack = (chapeuOpaco
          ? '<path d="M60 144 C56 116, 60 98, 68 82 L152 82 C160 98, 164 116, 160 144 C146 154, 130 156, 110 156 C90 156, 74 154, 60 144 Z" fill="' + fillCabB + '"/>'
          : '<path d="M60 144 C56 100, 62 54, 110 50 C158 54, 164 100, 160 144 C146 154, 130 156, 110 156 C90 156, 74 154, 60 144 Z" fill="' + fillCabB + '"/>') +
          '<path d="M72 150 C84 155, 136 155, 148 150 L148 130 L72 130 Z" fill="rgba(0,0,0,0.12)"/>';
        cabeloFront = '<path d="M66 96 C68 62, 86 52, 110 52 C134 52, 152 62, 154 96 C138 76, 108 72, 66 96 Z" fill="' + fillCabF + '"/><path d="M80 64 Q108 55 138 66" fill="none" stroke="' + corCab.light + '" stroke-width="1.8" stroke-linecap="round" opacity="0.38"/>';
        break;
      case 'cabelo_afro':
        cabeloBack = chapeuOpaco
          ? '<g fill="' + fillCabB + '"><circle cx="63" cy="109" r="20"/><circle cx="157" cy="109" r="20"/><circle cx="72" cy="96" r="14"/><circle cx="148" cy="96" r="14"/><rect x="68" y="84" width="84" height="42" rx="14"/></g><path d="M52 122 C60 131, 74 129, 82 122 M138 122 C146 129, 160 131, 168 122" fill="none" stroke="rgba(0,0,0,0.16)" stroke-width="3" stroke-linecap="round"/>'
          : '<g fill="' + fillCabB + '"><circle cx="72" cy="78" r="28"/><circle cx="148" cy="78" r="28"/><circle cx="110" cy="56" r="32"/><circle cx="62" cy="108" r="22"/><circle cx="158" cy="108" r="22"/><rect x="66" y="64" width="88" height="58" rx="18"/></g><path d="M86 38 A18 14 0 0 1 134 38 M56 68 A14 14 0 0 1 70 54 M150 54 A14 14 0 0 1 164 68" fill="none" stroke="' + corCab.light + '" stroke-width="2" stroke-linecap="round" opacity="0.3"/><path d="M52 122 C60 132, 74 130, 82 122 M138 122 C146 130, 160 132, 168 122" fill="none" stroke="rgba(0,0,0,0.16)" stroke-width="3" stroke-linecap="round"/>';
        cabeloFront = '<path d="M67 100 C67 74, 84 60, 110 60 C136 60, 153 74, 153 100 C144 82, 128 72, 110 72 C92 72, 76 82, 67 100 Z" fill="' + fillCabF + '"/>';
        break;
      case 'cabelo_trancas':
        cabeloBack = (chapeuOpaco
          ? '<path d="M64 134 L66 84 L154 84 L156 134 Z" fill="' + fillCabB + '"/>'
          : '<path d="M64 134 C62 78, 78 52, 110 52 C142 52, 158 78, 156 134 Z" fill="' + fillCabB + '"/>') +
          '<g fill="' + fillCabF + '" stroke="' + corCab.dark + '" stroke-width="1.25"><ellipse cx="66" cy="116" rx="9" ry="8"/><ellipse cx="65" cy="130" rx="9" ry="8"/><ellipse cx="64" cy="144" rx="8.5" ry="8"/><ellipse cx="64" cy="158" rx="8" ry="7.5"/><ellipse cx="64" cy="171" rx="7.2" ry="7"/><ellipse cx="154" cy="116" rx="9" ry="8"/><ellipse cx="155" cy="130" rx="9" ry="8"/><ellipse cx="156" cy="144" rx="8.5" ry="8"/><ellipse cx="156" cy="158" rx="8" ry="7.5"/><ellipse cx="156" cy="171" rx="7.2" ry="7"/></g><rect x="58.5" y="176.5" width="11" height="5" rx="2.2" fill="#38bdf8" stroke="#0f172a" stroke-width="1.3"/><rect x="150.5" y="176.5" width="11" height="5" rx="2.2" fill="#38bdf8" stroke="#0f172a" stroke-width="1.3"/><polygon points="60,182 68,182 64,191" fill="' + fillCabF + '" stroke="' + corCab.dark + '" stroke-width="0.9"/><polygon points="152,182 160,182 156,191" fill="' + fillCabF + '" stroke="' + corCab.dark + '" stroke-width="0.9"/>';
        cabeloFront = '<path d="M67 108 C65 72, 82 54, 110 54 C138 54, 155 72, 153 108 C147 92, 141 80, 130 75 C121 71, 115 72, 110 76 C105 72, 99 71, 90 75 C79 80, 73 92, 67 108 Z" fill="' + fillCabF + '"/><line x1="110" y1="55" x2="110" y2="75" stroke="' + corCab.dark + '" stroke-width="1.5" opacity="0.72"/>';
        break;
      case 'cabelo_punk_azul':
        cabeloFront = chapeuOpaco
          ? '<path d="M66 106 L66 82 L154 82 L154 106 C148 92, 138 82, 110 82 C82 82, 72 92, 66 106 Z" fill="#06b6d4" stroke="#a5f3fc" stroke-width="1.4" stroke-linejoin="round"/>'
          : '<path d="M66 106 C64 82, 68 64, 78 58 C74 42, 94 28, 114 34 C106 42, 116 44, 136 38 C128 50, 140 54, 148 66 C154 78, 156 92, 154 106 C148 88, 138 76, 110 76 C82 76, 72 88, 66 106 Z" fill="#06b6d4" stroke="#a5f3fc" stroke-width="1.6" stroke-linejoin="round"/><path d="M86 62 Q104 42 122 46" fill="none" stroke="#cffafe" stroke-width="2.6" stroke-linecap="round"/><polyline points="64,52 72,44 69,55" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/><polyline points="146,42 156,34 151,47" fill="none" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>';
        break;
      case 'set_einstein_cabelo':
        cabeloBack = chapeuOpaco
          ? '<path d="M52 114 C46 100, 56 88, 68 84 L152 84 C164 88, 174 100, 168 114 C160 120, 152 118, 148 112 L72 112 C68 118, 60 120, 52 114 Z" fill="#e8edf3"/>'
          : '<path d="M52 114 C44 96, 50 76, 62 66 C60 46, 78 36, 94 40 C102 30, 118 30, 126 40 C142 36, 160 46, 158 66 C170 76, 176 96, 168 114 C160 120, 152 118, 148 112 L72 112 C68 118, 60 120, 52 114 Z" fill="#e8edf3"/>';
        cabeloFront = '<path d="M66 96 C64 68, 78 52, 110 52 C142 52, 156 68, 154 96 C146 80, 132 72, 110 74 C88 72, 74 80, 66 96 Z" fill="#e8edf3"/><path d="M68 72 Q86 58 104 66 M116 66 Q134 58 152 72" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>';
        break;
      case 'set_newton_peruca':
        cabeloBack = (chapeuOpaco
          ? '<path d="M58 164 C50 148, 52 124, 58 104 L68 84 L152 84 L162 104 C168 124, 170 148, 162 164 C150 172, 142 162, 142 146 L142 96 L78 96 L78 146 C78 162, 70 172, 58 164 Z" fill="#e5e0d8"/>'
          : '<path d="M58 164 C50 148, 52 124, 56 106 C54 84, 62 56, 86 48 C98 44, 122 44, 134 48 C158 56, 166 84, 164 106 C168 124, 170 148, 162 164 C150 172, 142 162, 142 146 L142 96 L78 96 L78 146 C78 162, 70 172, 58 164 Z" fill="#e5e0d8"/>') +
          '<path d="M62 108 Q54 120 62 132 Q54 144 62 156 M158 108 Q166 120 158 132 Q166 144 158 156" fill="none" stroke="#c7bfb3" stroke-width="2.4" stroke-linecap="round"/>';
        cabeloFront = '<path d="M64 102 C62 64, 80 48, 110 56 C140 48, 158 64, 156 102 C148 80, 130 70, 110 74 C90 70, 72 80, 64 102 Z" fill="#e5e0d8"/><line x1="110" y1="54" x2="110" y2="74" stroke="#c7bfb3" stroke-width="1.8"/>';
        break;
      case 'set_schrodinger_cabelo':
        cabeloBack = chapeuOpaco ? '' : '<path d="M62 104 C58 68, 74 44, 110 44 C146 44, 162 68, 158 104 Z" fill="#6b5342"/>';
        cabeloFront = '<path d="M66 98 C64 62, 80 44, 110 45 C140 44, 156 62, 154 98 C146 78, 132 70, 110 72 C88 70, 74 78, 66 98 Z" fill="#7c624f"/><path d="M76 58 Q96 48 114 55 Q130 50 144 60" fill="none" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/><path d="M68 88 L73 102 M152 88 L147 102" stroke="#cbd5e1" stroke-width="2" opacity="0.7"/>';
        break;
      case 'set_tesla_cabelo':
        cabeloFront = '<path d="M68 96 C66 60, 86 50, 110 54 C134 50, 154 60, 152 96 C144 78, 128 70, 110 72 C92 70, 76 78, 68 96 Z" fill="#18181b"/><line x1="110" y1="54" x2="110" y2="72" stroke="#52525b" stroke-width="1.8"/>';
        break;
      case 'set_hawking_cabelo':
        cabeloBack = chapeuOpaco ? '' : '<path d="M62 110 C56 76, 68 46, 108 42 C144 40, 162 66, 158 108 Z" fill="#4a3022"/>';
        cabeloFront = '<path d="M65 104 C62 66, 78 44, 112 44 C144 44, 158 66, 155 104 C148 84, 138 74, 126 74 C122 82, 115 86, 108 82 C112 76, 110 72, 102 72 C86 73, 74 84, 65 104 Z" fill="#6b4735"/>' +
          '<path d="M78 62 Q102 48 128 56 Q142 60 148 74" fill="none" stroke="#8c624c" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path d="M86 70 Q106 60 122 68" fill="none" stroke="#4a3022" stroke-width="1.8" stroke-linecap="round"/>' +
          '<path d="M66 96 C65 104, 66 112, 69 118 L73 118 C73 110, 73 102, 75 96 Z" fill="#5c3c2c"/>' +
          '<path d="M154 96 C155 104, 154 112, 151 118 L147 118 C147 110, 147 102, 145 96 Z" fill="#5c3c2c"/>';
        break;
      case 'set_bohr_cabelo':
      case 'set_planck_cabelo':
      case 'set_heisenberg_cabelo':
      case 'set_maxwell_cabelo':
      case 'set_dirac_cabelo':
      case 'set_fermi_cabelo':
      case 'set_feynman_cabelo':
      case 'set_leslie_cabelo':
      case 'set_kirchhoff_cabelo':
      case 'set_stefan_cabelo':
      case 'set_boltzmann_cabelo':
      case 'set_michelson_cabelo':
      case 'set_morley_cabelo':
      case 'set_thomson_cabelo':
      case 'set_helmholtz_cabelo':
      case 'set_wien_cabelo':
      case 'set_millikan_cabelo':
      case 'set_fletcher_cabelo':
      case 'set_geiger_cabelo':
      case 'set_muller_cabelo':
        var corC = {
          set_bohr_cabelo: '#78716c',
          set_planck_cabelo: '#cbd5e1',
          set_heisenberg_cabelo: '#a1886f',
          set_maxwell_cabelo: '#3f2e24',
          set_dirac_cabelo: '#4b3f39',
          set_fermi_cabelo: '#231f1d',
          set_feynman_cabelo: '#574940',
          set_leslie_cabelo: '#cbd5e1',
          set_kirchhoff_cabelo: '#574940',
          set_stefan_cabelo: '#4b3f39',
          set_boltzmann_cabelo: '#6b5342',
          set_michelson_cabelo: '#94a3b8',
          set_morley_cabelo: '#cbd5e1',
          set_thomson_cabelo: '#64748b',
          set_helmholtz_cabelo: '#cbd5e1',
          set_wien_cabelo: '#475569',
          set_millikan_cabelo: '#e2e8f0',
          set_fletcher_cabelo: '#574940',
          set_geiger_cabelo: '#4b3f39',
          set_muller_cabelo: '#2d2420'
        }[eq.cabelo] || '#6b7280';
        var onda = (eq.cabelo === 'set_feynman_cabelo' || eq.cabelo === 'set_leslie_cabelo' || eq.cabelo === 'set_boltzmann_cabelo')
          ? 'Q92 54 110 66 Q130 52 152 88'
          : 'C144 76, 126 70, 110 72 C94 70, 76 76, 68 94';
        cabeloFront = '<path d="M68 94 C68 58, 88 48, 110 50 C132 48, 152 58, 152 94 ' + onda + ' Z" fill="' + corC + '"/>' +
          ((eq.cabelo === 'set_fermi_cabelo' || eq.cabelo === 'set_thomson_cabelo' || eq.cabelo === 'set_wien_cabelo') ? '<path d="M70 86 L74 98 M150 86 L146 98" stroke="#94a3b8" stroke-width="1.8" opacity="0.75"/>' : '');
        break;
      case 'cabelo_fem_padrao':
        cabeloBack =
          (chapeuOpaco
            ? '<path d="M54 190 C44 160, 48 118, 60 94 L68 82 L152 82 L160 94 C172 118, 176 160, 166 190 C156 198, 134 202, 110 202 C86 202, 64 198, 54 190 Z" fill="' + fillCabB + '"/>'
            : '<path d="M54 190 C44 158, 45 110, 54 82 C62 54, 82 39, 110 39 C138 39, 158 54, 166 82 C175 110, 176 158, 166 190 C156 198, 134 202, 110 202 C86 202, 64 198, 54 190 Z" fill="' + fillCabB + '"/>') +
          '<path d="M72 196 C84 201, 136 201, 148 196 L146 154 L74 154 Z" fill="rgba(0,0,0,0.12)"/>';
        cabeloFront =
          '<path d="M62 118 C61 72, 80 43, 110 43 C140 43, 159 72, 158 118 C151 98, 142 82, 127 74 C118 83, 102 86, 86 84 C75 91, 68 103, 62 118 Z" fill="' + fillCabF + '"/>' +
          '<path d="M76 63 C92 49, 124 48, 143 63" fill="none" stroke="' + corCab.light + '" stroke-width="2.2" stroke-linecap="round" opacity="0.42"/>' +
          '<path d="M86 54 C99 47, 117 47, 130 54" fill="none" stroke="' + corCab.light + '" stroke-width="1.5" stroke-linecap="round" opacity="0.28"/>' +
          '<path d="M126 73 C117 81, 103 84, 88 82" fill="none" stroke="' + corCab.dark + '" stroke-width="1.4" stroke-linecap="round" opacity="0.46"/>';
        break;
    }
    if (!temCabeloCustom && eq.barba === 'set_galileu_barba') {
      cabeloFront = '<path d="M66 100 C66 64, 84 52, 110 54 C136 52, 154 64, 154 100 C146 82, 132 76, 110 78 C88 76, 74 82, 66 100 Z" fill="#cbd5e1"/><path d="M74 68 Q110 58 146 68" fill="none" stroke="#94a3b8" stroke-width="1.8" opacity="0.7"/>';
      temCabeloCustom = true;
    }

    // --- CAMADA 3: VESTIMENTA ---
    function bracosRoupa(corLinha, sombra, estreito) {
      var lx0 = estreito ? 46 : 40, lx1 = estreito ? 64 : 60, lx2 = estreito ? 61 : 56;
      var rx0 = estreito ? 174 : 180, rx1 = estreito ? 156 : 160, rx2 = estreito ? 159 : 164;
      var corS = sombra || 'rgba(15,23,42,0.16)';
      return (
        '<path d="M' + lx0 + ' 238 C' + (lx0 + 3) + ' 218, ' + (lx0 + 8) + ' 206, ' + lx1 + ' 204 C' + (lx1 - 2) + ' 216, ' + (lx2 + 1) + ' 227, ' + lx2 + ' 238 Z" fill="' + corS + '"/>' +
        '<path d="M' + rx0 + ' 238 C' + (rx0 - 3) + ' 218, ' + (rx0 - 8) + ' 206, ' + rx1 + ' 204 C' + (rx1 + 2) + ' 216, ' + (rx2 - 1) + ' 227, ' + rx2 + ' 238 Z" fill="' + corS + '"/>' +
        '<path d="M' + lx1 + ' 204 C' + (lx1 - 2) + ' 215, ' + (lx2 + 1) + ' 227, ' + lx2 + ' 238 M' + rx1 + ' 204 C' + (rx1 + 2) + ' 215, ' + (rx2 - 1) + ' 227, ' + rx2 + ' 238" fill="none" stroke="' + corLinha + '" stroke-width="2.2" stroke-linecap="round"/>'
      );
    }

    var roupaSVG = '';
    var roupaId = eq.roupa || 'jaleco_classico';
    if (roupaId === 'jaleco_classico') {
      if (fem) {
        roupaSVG =
          '<path d="M46 238 C52 186, 76 168, 110 168 C144 168, 168 186, 174 238 Z" fill="url(#pfJaleco_' + u + ')"/>' +
          bracosRoupa('#94a3b8', 'rgba(148,163,184,0.14)', true) +
          '<polygon points="93,168 127,168 110,206" fill="#2563eb"/>' +
          '<path d="M93 168 L87 195 L108 208 M127 168 L133 195 L112 208" fill="none" stroke="#cbd5e1" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<g><ellipse cx="138" cy="206" rx="13" ry="5.5" fill="none" stroke="#14539a" stroke-width="2" transform="rotate(-28 138 206)"/><circle cx="138" cy="206" r="3.4" fill="#14539a"/><circle cx="149" cy="199" r="2.8" fill="#e5a93c"/></g>';
      } else {
        roupaSVG =
          '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="url(#pfJaleco_' + u + ')"/>' +
          bracosRoupa('#94a3b8', 'rgba(148,163,184,0.14)') +
          '<polygon points="92,168 128,168 110,208" fill="#14539a"/>' +
          '<path d="M92 168 L85 196 L108 210 M128 168 L135 196 L112 210" fill="none" stroke="#cbd5e1" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<g><ellipse cx="141" cy="206" rx="14" ry="6" fill="none" stroke="#14539a" stroke-width="2.2" transform="rotate(-28 141 206)"/><circle cx="141" cy="206" r="3.8" fill="#14539a"/><circle cx="153" cy="199" r="3" fill="#e5a93c"/></g>';
      }
    } else if (roupaId === 'jaleco_feminino') {
      roupaSVG =
        '<path d="M48 238 C54 188, 78 168, 110 168 C142 168, 166 188, 172 238 Z" fill="#f8fafc" stroke="#d8b4fe" stroke-width="2"/>' +
        bracosRoupa('#a855f7', 'rgba(192,132,252,0.14)', true) +
        '<polygon points="92,168 128,168 110,206" fill="#7e22ce"/>' +
        '<circle cx="140" cy="204" r="5" fill="#e5a93c"/>';
    } else if (roupaId === 'vestido_cientifico') {
      roupaSVG =
        '<path d="M46 238 C54 188, 76 168, 110 168 C144 168, 166 188, 174 238 Z" fill="#1e3a8a"/>' +
        bracosRoupa('#172554', 'rgba(15,23,42,0.22)', true) +
        '<path d="M88 168 Q110 192 132 168 Z" fill="#f8fafc"/>' +
        '<path d="M64 216 Q110 226 156 216" fill="none" stroke="#fbbf24" stroke-width="3.5"/>';
    } else if (roupaId === 'blazer_academico') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#7c2d12"/>' +
        bracosRoupa('#451a03', 'rgba(45,12,2,0.22)') +
        '<polygon points="92,168 128,168 110,210" fill="#fef3c7"/>' +
        '<path d="M92 168 L84 198 L108 210 M128 168 L136 198 L112 210" fill="none" stroke="#9a3412" stroke-width="3"/>';
    } else if (roupaId === 'jaleco_unesp') {
      roupaSVG =
        (fem
          ? '<path d="M46 238 C52 186, 76 168, 110 168 C144 168, 168 186, 174 238 Z" fill="#ffffff" stroke="#0095d9" stroke-width="2"/>' + bracosRoupa('#94a3b8', 'rgba(148,163,184,0.13)', true)
          : '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#ffffff" stroke="#0095d9" stroke-width="2"/>' + bracosRoupa('#94a3b8', 'rgba(148,163,184,0.13)')) +
        '<polygon points="92,168 128,168 110,208" fill="#005a9e"/>' +
        '<path d="M92 168 L84 196 L108 210 M128 168 L136 196 L112 210" fill="none" stroke="#0095d9" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<rect x="124" y="192" width="29" height="28" rx="3" fill="#f8fafc" stroke="#bae6fd" stroke-width="1.2"/>' +
        logoUnespSVG(128, 195, 21, '#0095d9') +
        '<text x="138.5" y="217.5" text-anchor="middle" fill="#005a9e" font-family="sans-serif" font-size="6" font-weight="900">UNESP</text>';
    } else if (roupaId === 'moletom_unesp') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#004f8c" stroke="#7dd3fc" stroke-width="2"/>' +
        bracosRoupa('#002b4d', 'rgba(0,22,48,0.18)') +
        '<path d="M86 168 Q110 184 134 168" fill="none" stroke="#00335c" stroke-width="4"/>' +
        '<line x1="94" y1="176" x2="92" y2="202" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round"/><line x1="126" y1="176" x2="128" y2="202" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round"/>' +
        logoUnespSVG(93, 188, 34, '#38bdf8') +
        '<text x="110" y="228" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="11" font-weight="900" letter-spacing="1.2">UNESP</text>';
    } else if (roupaId === 'dev_roupa_piloto') {
      roupaSVG =
        '<path d="M38 238 C44 184, 74 167, 110 167 C146 167, 176 184, 182 238 Z" fill="#1e293b" stroke="#475569" stroke-width="1.6"/>' +
        bracosRoupa('#0f172a', 'rgba(15,23,42,0.28)') +
        '<polygon points="94,167 126,167 110,206" fill="#86efac"/>' +
        '<path d="M93 166 L79 184 L98 193 L106 181 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<path d="M127 166 L141 184 L122 193 L114 181 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<line x1="110" y1="205" x2="110" y2="238" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 2"/>' +
        '<g transform="translate(80 206)"><path d="M-13 -2 L-4 -2 L-2 2 L-11 2 Z M13 -2 L4 -2 L2 2 L11 2 Z" fill="#facc15" stroke="#854d0e" stroke-width="0.7"/><circle cx="0" cy="0.8" r="4" fill="#1d4ed8" stroke="#fde047" stroke-width="1.1"/></g>' +
        '<rect x="124" y="204" width="32" height="22" rx="3" fill="#1b2638" stroke="#334155" stroke-width="1.2"/><line x1="126" y1="209" x2="154" y2="209" stroke="#64748b" stroke-width="1.4"/>' +
        '<rect x="64" y="173" width="18" height="7" rx="2" fill="#0f172a" stroke="#334155" stroke-width="0.9" transform="rotate(-18 73 176)"/><line x1="70" y1="173" x2="72" y2="179" stroke="#facc15" stroke-width="1.8" transform="rotate(-18 73 176)"/>' +
        '<rect x="138" y="173" width="18" height="7" rx="2" fill="#0f172a" stroke="#334155" stroke-width="0.9" transform="rotate(18 147 176)"/><line x1="150" y1="173" x2="148" y2="179" stroke="#facc15" stroke-width="1.8" transform="rotate(18 147 176)"/>';
    } else if (roupaId === 'dev_roupa_volei') {
      roupaSVG =
        '<path d="M42 238 C48 186, 74 168, 110 168 C146 168, 172 186, 178 238 Z" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.8"/>' +
        bracosRoupa('#1e3a8a', 'rgba(15,23,42,0.18)') +
        '<polygon points="92,168 128,168 110,192" fill="' + pele.top + '"/>' +
        '<path d="M90 168 L110 194 L130 168" fill="none" stroke="#facc15" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M64 182 L73 238 M156 182 L147 238" stroke="#facc15" stroke-width="5.5"/>' +
        '<text x="110" y="223" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="22" font-weight="900">10</text>';
    } else if (roupaId === 'dev_roupa_skate') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#1e293b" stroke="#475569" stroke-width="1.8"/>' +
        '<path d="M40 238 C46 192, 62 174, 82 170 L74 238 Z" fill="#ea580c"/>' +
        '<path d="M180 238 C174 192, 158 174, 138 170 L146 238 Z" fill="#ea580c"/>' +
        bracosRoupa('#9a3412', 'rgba(67,20,7,0.2)') +
        '<path d="M86 168 Q110 184 134 168" fill="none" stroke="#0f172a" stroke-width="4.5"/>' +
        '<line x1="98" y1="176" x2="96" y2="202" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round"/><line x1="122" y1="176" x2="124" y2="202" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round"/>' +
        '<polygon points="110,192 126,214 94,214" fill="none" stroke="#facc15" stroke-width="2.4"/><circle cx="110" cy="207" r="4" fill="#38bdf8"/>';
    } else if (roupaId === 'dev_roupa_militar') {
      roupaSVG =
        '<path d="M38 238 C44 184, 72 167, 110 167 C148 167, 176 184, 182 238 Z" fill="#4b5d36" stroke="#2c3a20" stroke-width="1.5"/>' +
        '<g opacity="0.88"><ellipse cx="72" cy="206" rx="16" ry="10" fill="#2c3a20"/><ellipse cx="144" cy="216" rx="18" ry="11" fill="#2c3a20"/><ellipse cx="104" cy="222" rx="14" ry="9" fill="#5e4631"/><ellipse cx="136" cy="188" rx="14" ry="8" fill="#a89a70" opacity="0.72"/><ellipse cx="78" cy="184" rx="12" ry="7" fill="#5e4631"/></g>' +
        bracosRoupa('#253118', 'rgba(20,28,12,0.22)') +
        '<line x1="110" y1="180" x2="110" y2="238" stroke="#1f2916" stroke-width="1.4"/>' +
        '<path d="M93 166 L110 186 L127 166 Z" fill="#232e1a"/><path d="M94 166 L80 183 L98 190 L108 182 Z" fill="#51633b" stroke="#24301a" stroke-width="1.3" stroke-linejoin="round"/><path d="M126 166 L140 183 L122 190 L112 182 Z" fill="#51633b" stroke="#24301a" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<rect x="63" y="201" width="36" height="6.8" rx="1.2" fill="#465734" stroke="#232e19" stroke-width="0.9"/><text x="81" y="206.1" text-anchor="middle" font-family="sans-serif" font-size="4.6" font-weight="800" fill="#161f10">Prof. Foton</text>' +
        '<rect x="75" y="209.5" width="12" height="7" rx="1" fill="#5e6f48" stroke="#232e19" stroke-width="0.8"/><text x="81" y="214.8" text-anchor="middle" font-family="sans-serif" font-size="4.8" font-weight="800" fill="#161f10">O-</text>' +
        '<rect x="121" y="201" width="36" height="6.8" rx="1.2" fill="#465734" stroke="#232e19" stroke-width="0.9"/><text x="139" y="206.1" text-anchor="middle" font-family="sans-serif" font-size="4.5" font-weight="800" fill="#161f10">Unesp - FCT</text>' +
        '<path d="M64 218 L98 218 L97 236 L65 236 Z" fill="#435331" fill-opacity="0.55" stroke="#232e19" stroke-width="1"/><path d="M122 210 L156 210 L155 234 L123 234 Z" fill="#435331" fill-opacity="0.55" stroke="#232e19" stroke-width="1"/>' +
        '<g transform="translate(162 196) rotate(8)"><rect x="0" y="0" width="14" height="10" rx="1.2" fill="#15803d" stroke="#14532d" stroke-width="0.8"/><polygon points="7,1.4 12.6,5 7,8.6 1.4,5" fill="#facc15"/><circle cx="7" cy="5" r="2.2" fill="#1d4ed8"/></g>';
    } else if (roupaId === 'dev_roupa_social') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#18181b" stroke="#27272a" stroke-width="1.4"/>' +
        bracosRoupa('#09090b', 'rgba(0,0,0,0.28)') +
        '<path d="M91 168 Q110 183 129 168" fill="none" stroke="#3f3f46" stroke-width="3.8" stroke-linecap="round"/>';
    } else if (roupaId === 'set_oppenheimer_roupa') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#334155" stroke="#64748b" stroke-width="1.5"/>' +
        bracosRoupa('#1e293b', 'rgba(15,23,42,0.22)') +
        '<polygon points="92,168 128,168 110,212" fill="#f8fafc"/>' +
        '<polygon points="106,174 114,174 116,206 110,214 104,206" fill="#0f172a"/>' +
        '<line x1="106" y1="186" x2="114" y2="192" stroke="#94a3b8" stroke-width="1.6"/><line x1="105" y1="198" x2="115" y2="204" stroke="#94a3b8" stroke-width="1.6"/>';
    } else if (roupaId === 'traje_quantico') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#0f172a" stroke="#fbbf24" stroke-width="2.5"/>' +
        bracosRoupa('#334155', 'rgba(2,6,23,0.34)') +
        '<polygon points="92,168 128,168 110,210" fill="#1e293b"/>' +
        '<line x1="76" y1="186" x2="72" y2="236" stroke="#38bdf8" stroke-width="2.5"/><line x1="144" y1="186" x2="148" y2="236" stroke="#38bdf8" stroke-width="2.5"/>';
    } else if (roupaId === 'set_newton_roupa') {
      roupaSVG =
        '<path d="M38 238 C46 184, 74 168, 110 168 C146 168, 174 184, 182 238 Z" fill="#4c1d24"/>' +
        bracosRoupa('#2e0f14', 'rgba(24,6,10,0.24)') +
        '<path d="M94 168 L126 168 L120 210 Q110 218 100 210 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>';
    } else if (roupaId === 'set_curie_vestido') {
      roupaSVG =
        '<path d="M46 238 C54 188, 76 168, 110 168 C144 168, 166 188, 174 238 Z" fill="#18181b"/>' +
        bracosRoupa('#3f3f46', 'rgba(0,0,0,0.28)', true) +
        '<rect x="94" y="162" width="32" height="16" rx="4" fill="#27272a" stroke="#a1a1aa" stroke-width="1.2"/>' +
        '<circle cx="110" cy="186" r="5" fill="#6ee7b7" stroke="#f8fafc" stroke-width="1.4"/>';
    } else if (roupaId === 'set_meitner_roupa') {
      roupaSVG =
        '<path d="M46 238 C54 188, 76 168, 110 168 C144 168, 166 188, 174 238 Z" fill="#312e81"/>' +
        bracosRoupa('#1e1b4b', 'rgba(15,23,42,0.24)', true) +
        '<path d="M90 168 L110 192 L130 168 Z" fill="#f8fafc"/>' +
        '<circle cx="110" cy="192" r="5.5" fill="#fbbf24" stroke="#fff" stroke-width="1.4"/>';
    } else if (roupaId === 'set_galileu_roupa') {
      roupaSVG =
        '<path d="M38 238 C46 184, 74 168, 110 168 C146 168, 174 184, 182 238 Z" fill="#3b261d"/>' +
        bracosRoupa('#221510', 'rgba(18,10,6,0.24)') +
        '<path d="M84 168 Q110 184 136 168 L130 182 Q110 194 90 182 Z" fill="#f1f5f9"/>';
    } else if (roupaId === 'set_feynman_roupa') {
      roupaSVG =
        '<path d="M42 238 C48 186, 74 168, 110 168 C146 168, 172 186, 178 238 Z" fill="#e2e8f0"/>' +
        bracosRoupa('#94a3b8', 'rgba(100,116,139,0.16)') +
        '<polygon points="94,168 126,168 110,196" fill="' + pele.top + '"/>' +
        '<path d="M94 168 L84 184 L106 192 M126 168 L136 184 L114 192" fill="none" stroke="#94a3b8" stroke-width="2.2"/>';
    } else if (roupaId === 'set_hawking_sueter') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#4b443e"/>' +
        bracosRoupa('#292524', 'rgba(15,23,42,0.26)') +
        '<polygon points="84,168 136,168 126,238 94,238" fill="#1e3a8a"/>' +
        '<polygon points="94,168 126,168 110,198" fill="#f8fafc"/>' +
        '<polygon points="106,174 114,174 116,204 110,213 104,204" fill="#9f1239"/>' +
        '<path d="M105 184 L115 180 M105 194 L115 190 M106 204 L114 201" stroke="#fbbf24" stroke-width="1.6"/>' +
        '<path d="M86 168 L76 202 L98 220 M134 168 L144 202 L122 220" fill="none" stroke="#78716c" stroke-width="2.2" stroke-linejoin="round"/>';
    } else if (roupaId === 'set_schrodinger_roupa') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#262223" stroke="#d97706" stroke-width="1.5"/>' +
        bracosRoupa('#0f0d0e', 'rgba(0,0,0,0.28)') +
        '<polygon points="86,168 134,168 110,220" fill="#3f3a3c"/>' +
        '<polygon points="93,168 127,168 110,204" fill="#f8fafc"/>' +
        '<path d="M92 168 L80 198 L106 218 M128 168 L140 198 L114 218" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linejoin="round"/>' +
        '<polygon points="93,174 110,181 93,188" fill="#fbbf24" stroke="#92400e" stroke-width="1"/><polygon points="127,174 110,181 127,188" fill="#fbbf24" stroke="#92400e" stroke-width="1"/><circle cx="110" cy="181" r="4.2" fill="#fffbeb"/>';
    } else if (roupaId === 'camiseta_fisica') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#1e293b" stroke="#475569" stroke-width="1.6"/>' +
        bracosRoupa('#0f172a', 'rgba(2,6,23,0.26)') +
        '<path d="M90 168 Q110 182 130 168" fill="none" stroke="#64748b" stroke-width="3"/>' +
        '<ellipse cx="110" cy="202" rx="22" ry="7" fill="none" stroke="rgba(56,189,248,0.45)" stroke-width="1.5" transform="rotate(-18 110 202)"/>' +
        '<text x="110" y="216" text-anchor="middle" fill="#38bdf8" font-family="monospace" font-size="16" font-weight="800">E=mc²</text>';
    } else if (roupaId === 'sueter_universitario') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#14532d" stroke="#86efac" stroke-width="1.5"/>' +
        bracosRoupa('#052e16', 'rgba(5,46,22,0.26)') +
        '<polygon points="92,168 128,168 110,198" fill="#f8fafc"/>' +
        '<path d="M90 168 L110 201 L130 168" fill="none" stroke="#dcfce7" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M74 226 L146 226" stroke="#052e16" stroke-width="2.2" opacity="0.45"/>';
    } else if (roupaId === 'sueter_gola_alta') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#475569" stroke="#cbd5e1" stroke-width="1.5"/>' +
        bracosRoupa('#334155', 'rgba(15,23,42,0.24)') +
        '<path d="M84 182 L84 236 M110 180 L110 236 M136 182 L136 236" stroke="#334155" stroke-width="2" opacity="0.45"/>' +
        '<rect x="92" y="162" width="36" height="17" rx="6" fill="#334155" stroke="#cbd5e1" stroke-width="1.5"/>';
    } else if (roupaId === 'camisa_polo_academica') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#0f766e" stroke="#5eead4" stroke-width="1.5"/>' +
        bracosRoupa('#115e59', 'rgba(4,47,46,0.24)') +
        '<polygon points="90,168 110,185 84,182" fill="#115e59" stroke="#99f6e4" stroke-width="1.2"/>' +
        '<polygon points="130,168 110,185 136,182" fill="#115e59" stroke="#99f6e4" stroke-width="1.2"/>' +
        '<line x1="110" y1="185" x2="110" y2="208" stroke="#042f2e" stroke-width="2.4"/>' +
        '<circle cx="110" cy="194" r="2.2" fill="#f8fafc"/><circle cx="110" cy="203" r="2.2" fill="#f8fafc"/>';
    } else if (roupaId === 'camiseta_polo_vermelha') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="1.5"/>' +
        bracosRoupa('#991b1b', 'rgba(69,10,10,0.24)') +
        '<polygon points="90,168 110,185 84,182" fill="#991b1b" stroke="#fecaca" stroke-width="1.2"/>' +
        '<polygon points="130,168 110,185 136,182" fill="#991b1b" stroke="#fecaca" stroke-width="1.2"/>' +
        '<line x1="110" y1="185" x2="110" y2="208" stroke="#7f1d1d" stroke-width="2.4"/>' +
        '<circle cx="110" cy="194" r="2.2" fill="#fff"/><circle cx="110" cy="203" r="2.2" fill="#fff"/>';
    } else if (roupaId === 'jaqueta_jeans') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#2563eb" stroke="#93c5fd" stroke-width="1.6"/>' +
        bracosRoupa('#1e3a8a', 'rgba(15,23,42,0.26)') +
        '<rect x="94" y="170" width="32" height="68" fill="#f8fafc"/>' +
        '<path d="M94 170 L94 238 M126 170 L126 238" stroke="#1e3a8a" stroke-width="2.8"/>' +
        '<path d="M90 168 L84 188 L94 192 M130 168 L136 188 L126 192" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.2"/>' +
        '<circle cx="80" cy="204" r="4" fill="#fbbf24" stroke="#78350f" stroke-width="1"/>' +
        '<circle cx="140" cy="204" r="4" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1"/>';
    } else if (roupaId === 'beca_formatura') {
      roupaSVG =
        '<path d="M38 238 C44 184, 74 168, 110 168 C146 168, 176 184, 182 238 Z" fill="#0f172a" stroke="#64748b" stroke-width="1.6"/>' +
        bracosRoupa('#020617', 'rgba(0,0,0,0.34)') +
        '<path d="M88 168 L100 238 L86 238 L78 176 Z" fill="#2563eb" stroke="#fbbf24" stroke-width="1.4"/>' +
        '<path d="M132 168 L120 238 L134 238 L142 176 Z" fill="#2563eb" stroke="#fbbf24" stroke-width="1.4"/>' +
        '<path d="M94 168 Q110 184 126 168" fill="none" stroke="#f8fafc" stroke-width="2.4"/>';
    } else if (roupaId === 'traje_astronauta') {
      roupaSVG =
        '<path d="M38 238 C44 184, 74 168, 110 168 C146 168, 176 184, 182 238 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>' +
        bracosRoupa('#94a3b8', 'rgba(100,116,139,0.2)') +
        '<ellipse cx="110" cy="171" rx="26" ry="6" fill="#475569" stroke="#cbd5e1" stroke-width="1.6"/>' +
        '<rect x="92" y="190" width="36" height="24" rx="4" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/>' +
        '<circle cx="101" cy="200" r="3.2" fill="#ef4444"/><circle cx="111" cy="200" r="3.2" fill="#38bdf8"/>' +
        '<rect x="118" y="195" width="6" height="12" rx="1.5" fill="#fbbf24"/>' +
        '<path d="M52 222 L168 222" stroke="#f97316" stroke-width="5"/>' +
        '<path d="M56 229 L164 229" stroke="#2563eb" stroke-width="3"/>';
    } else if (roupaId === 'camiseta_fisicamente_preparado') {
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="#18181b" stroke="#3f3f46" stroke-width="1.6"/>' +
        bracosRoupa('#09090b', 'rgba(0,0,0,0.38)') +
        '<path d="M90 168 Q110 180 130 168" fill="none" stroke="#27272a" stroke-width="3.4"/>' +
        '<path d="M74 186 L146 184 L142 191 L150 194 L145 204 L151 210 L144 220 L76 220 L70 211 L75 203 L69 195 L76 190 Z" fill="#2f855a" opacity="0.92"/>' +
        '<path d="M78 182 L138 181 M72 223 L148 222" stroke="#2f855a" stroke-width="2.2" stroke-dasharray="9 4" stroke-linecap="round" opacity="0.82"/>' +
        '<text x="84" y="195" text-anchor="middle" fill="#d1fae5" font-family="monospace" font-size="4.6">K=∫c²dm</text>' +
        '<text x="135" y="196" text-anchor="middle" fill="#ecfdf5" font-family="sans-serif" font-size="7.2" font-weight="800">E=mc²</text>' +
        '<path d="M131 205 Q134 202 137 205 T143 205" fill="none" stroke="#d1fae5" stroke-width="1" stroke-linecap="round"/>' +
        '<circle cx="102" cy="187" r="5" fill="#e2e8f0"/><circle cx="118" cy="187" r="5" fill="#e2e8f0"/><circle cx="110" cy="184" r="5.5" fill="#f1f5f9"/>' +
        '<ellipse cx="110" cy="190" rx="6.2" ry="7" fill="#cbd5e1" stroke="#64748b" stroke-width="0.7"/>' +
        '<path d="M106 188 L109 188.5 M111 188.5 L114 188" stroke="#334155" stroke-width="1" stroke-linecap="round"/>' +
        '<circle cx="107.8" cy="190.2" r="0.8" fill="#1e293b"/><circle cx="112.2" cy="190.2" r="0.8" fill="#1e293b"/>' +
        '<path d="M105 193.5 Q110 191.5 115 193.5 Q110 195.5 105 193.5 Z" fill="#f8fafc"/>' +
        '<path d="M93 206 C92 197, 99 195, 105 197 L115 197 C121 195, 128 197, 127 206 C128 212, 123 215, 118 215 L102 215 C97 215, 92 212, 93 206 Z" fill="#94a3b8" stroke="#475569" stroke-width="0.9"/>' +
        '<path d="M103 197 L105 203 Q110 205 115 203 L117 197 L120 214 L100 214 Z" fill="#18181b"/>' +
        '<path d="M96 208 Q110 204 124 208 Q122 213 110 214 Q98 213 96 208 Z" fill="#cbd5e1" stroke="#475569" stroke-width="0.8"/>' +
        '<text x="110" y="224" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="9.4" font-weight="900" letter-spacing="0.4">FISICAMENTE</text>' +
        '<text x="110" y="233.5" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="9.4" font-weight="900" letter-spacing="0.5">PREPARADO</text>';
    } else if (roupaId === 'uniforme_princesa') {
      roupaSVG =
        '<path d="M42 238 C45 218, 50 206, 58 202 L72 206 L68 238 Z" fill="' + pele.mid + '" stroke="' + pele.bot + '" stroke-width="1"/>' +
        '<path d="M178 238 C175 218, 170 206, 162 202 L148 206 L152 238 Z" fill="' + pele.mid + '" stroke="' + pele.bot + '" stroke-width="1"/>' +
        '<path d="M42 206 C38 182, 52 169, 72 172 L70 212 C58 214, 46 212, 42 206 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>' +
        '<path d="M178 206 C182 182, 168 169, 148 172 L150 212 C162 214, 174 212, 178 206 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>' +
        '<path d="M52 178 C50 189, 52 198, 55 206 M62 175 C60 188, 62 198, 64 207" fill="none" stroke="#e2e8f0" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M168 178 C170 189, 168 198, 165 206 M158 175 C160 188, 158 198, 156 207" fill="none" stroke="#e2e8f0" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M43 204 Q56 211 70 208 L69 214 Q56 217 44 211 Z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2"/>' +
        '<path d="M177 204 Q164 211 150 208 L151 214 Q164 217 176 211 Z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2"/>' +
        '<path d="M64 224 L156 224 L162 238 L58 238 Z" fill="#db2777" stroke="#fbcfe8" stroke-width="1.2"/>' +
        '<path d="M66 238 L78 224 M84 238 L96 224 M102 238 L114 224 M120 238 L132 224 M138 238 L150 224 M74 224 L86 238 M92 224 L104 238 M110 224 L122 238 M128 224 L140 238 M146 224 L158 238" stroke="#ffffff" stroke-width="2.2" opacity="0.88"/>' +
        '<path d="M70 224 L68 238 M90 224 L89 238 M110 224 L110 238 M130 224 L131 238 M150 224 L152 238" stroke="#9d174d" stroke-width="1.1" opacity="0.55"/>' +
        '<path d="M68 172 C78 168, 94 168, 110 168 C126 168, 142 168, 152 172 L155 227 L133 232 L110 226 L87 232 L65 227 Z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M82 184 Q86 206 80 228 M138 184 Q134 206 140 228" fill="none" stroke="#1e40af" stroke-width="1.6" opacity="0.75"/>' +
        '<polygon points="90,168 130,168 110,197" fill="#ffffff"/>' +
        '<polygon points="104,173 116,173 118,188 110,196 102,188" fill="#ec4899"/>' +
        '<path d="M103 184 L115 174 M106 192 L117 182 M104 176 L116 188" stroke="#ffffff" stroke-width="2.2"/>' +
        '<path d="M105 186 L116 177" stroke="#1e3a8a" stroke-width="0.9"/>' +
        '<path d="M90 168 L108 181 L94 184 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M130 168 L112 181 L126 184 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<line x1="110" y1="196" x2="110" y2="226" stroke="#1e3a8a" stroke-width="1.8"/>' +
        '<circle cx="110" cy="199" r="2.6" fill="#fbbf24" stroke="#92400e" stroke-width="0.9"/><circle cx="110" cy="207.5" r="2.6" fill="#fbbf24" stroke="#92400e" stroke-width="0.9"/><circle cx="110" cy="216" r="2.6" fill="#fbbf24" stroke="#92400e" stroke-width="0.9"/><circle cx="110" cy="223.5" r="2.4" fill="#fbbf24" stroke="#92400e" stroke-width="0.9"/>' +
        '<rect x="71" y="210" width="23" height="5.5" rx="1.5" fill="#eab308" stroke="#fef08a" stroke-width="1"/>' +
        '<rect x="126" y="210" width="23" height="5.5" rx="1.5" fill="#eab308" stroke="#fef08a" stroke-width="1"/>' +
        '<ellipse cx="134" cy="187" rx="7.5" ry="6.5" fill="#f472b6" stroke="#fbbf24" stroke-width="1.6"/>' +
        '<path d="M129 186 Q134 181 139 186 Q134 191 129 186 Z" fill="#fef08a" opacity="0.9"/>' +
        '<path d="M127 192 Q134 195 141 192" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-linecap="round"/>';
    } else {
      var palTerno = {
        set_tesla_roupa: ['#111827', '#334155', '#475569'],
        set_leslie_roupa: ['#451a03', '#291002', '#d97706'],
        set_kirchhoff_roupa: ['#1e1b24', '#0f0d14', '#9a3412'],
        set_stefan_roupa: ['#27272a', '#18181b', '#b45309'],
        set_boltzmann_roupa: ['#292524', '#1c1917', '#c2410c'],
        set_michelson_roupa: ['#172554', '#0f172a', '#be123c'],
        set_morley_roupa: ['#312e2b', '#1c1917', '#9f1239'],
        set_thomson_roupa: ['#1e293b', '#0f172a', '#0284c7'],
        set_helmholtz_roupa: ['#1f2937', '#111827', '#0369a1'],
        set_wien_roupa: ['#1e293b', '#0f172a', '#0ea5e9'],
        set_millikan_roupa: ['#262626', '#171717', '#ca8a04'],
        set_fletcher_roupa: ['#334155', '#1e293b', '#eab308'],
        set_geiger_roupa: ['#1e293b', '#0f172a', '#15803d'],
        set_muller_roupa: ['#27272a', '#18181b', '#22c55e']
      }[roupaId] || ['#1e293b', '#0f172a', '#475569'];
      roupaSVG =
        '<path d="M40 238 C46 184, 74 168, 110 168 C146 168, 174 184, 180 238 Z" fill="' + palTerno[0] + '"/>' +
        bracosRoupa(palTerno[1], 'rgba(2,6,23,0.28)') +
        '<polygon points="92,168 128,168 110,210" fill="#f8fafc"/>' +
        '<polygon points="106,174 114,174 116,204 110,212 104,204" fill="' + palTerno[2] + '"/>';
    }

    // --- CAMADA 4: PESCOÇO ---
    var pescocoSVG = '';
    var pescocoFrontSVG = '';
    if (eq.pescoco === 'gravata_borboleta') {
      pescocoSVG = '<polygon points="92,175 110,183 92,191" fill="#e5a93c"/><polygon points="128,175 110,183 128,191" fill="#e5a93c"/><circle cx="110" cy="183" r="5" fill="#f6e0a8"/>';
    } else if (eq.pescoco === 'gravata_vermelha') {
      pescocoSVG = '<polygon points="105,172 115,172 118,214 110,224 102,214" fill="#dc2626"/>';
    } else if (eq.pescoco === 'lenco_seda') {
      pescocoSVG = '<path d="M84 168 Q110 184 136 168 L130 186 Q110 198 90 186 Z" fill="#1d4ed8"/><circle cx="110" cy="184" r="4.5" fill="#fbbf24"/>';
    } else if (eq.pescoco === 'colar_perolas') {
      pescocoSVG = '<g fill="#f8fafc" stroke="#94a3b8" stroke-width="0.9"><circle cx="91" cy="172" r="3.4"/><circle cx="98" cy="177" r="3.6"/><circle cx="106" cy="180" r="3.8"/><circle cx="114" cy="180" r="3.8"/><circle cx="122" cy="177" r="3.6"/><circle cx="129" cy="172" r="3.4"/></g>';
    } else if (eq.pescoco === 'cracha_unesp') {
      pescocoSVG = '<path d="M88 168 L107 195 L113 195 L132 168" fill="none" stroke="#005a9e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><rect x="106.5" y="193" width="7" height="5.5" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width="1"/><rect x="96" y="198" width="28" height="34" rx="3.5" fill="#ffffff" stroke="#0095d9" stroke-width="1.6"/><rect x="97" y="199" width="26" height="7.5" rx="2" fill="#005a9e"/>' + logoUnespSVG(101, 209, 18, '#0095d9') + '<text x="110" y="229" text-anchor="middle" fill="#005a9e" font-family="sans-serif" font-size="5.6" font-weight="900" letter-spacing="0.4">UNESP</text>';
    } else if (eq.pescoco === 'pingente_unesp') {
      pescocoSVG = '<path d="M88 168 C94 180, 102 187, 110 189 C118 187, 126 180, 132 168" fill="none" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/><rect x="108" y="186.5" width="4" height="5.5" rx="1.6" fill="#e2e8f0" stroke="#64748b" stroke-width="0.9"/><circle cx="110" cy="204.5" r="13.5" fill="#ffffff" stroke="#0095d9" stroke-width="2.2"/>' + logoUnespSVG(100.5, 194, 19, '#0095d9') + '<text x="110" y="214.5" text-anchor="middle" fill="#005a9e" font-family="sans-serif" font-size="5" font-weight="900" letter-spacing="0.4">UNESP</text>';
    } else if (eq.pescoco === 'amuleto_atomo') {
      pescocoSVG = '<path d="M90 168 C96 179, 103 185, 110 187 C117 185, 124 179, 130 168" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/><rect x="108.2" y="185" width="3.6" height="5" rx="1.5" fill="#fde047" stroke="#92400e" stroke-width="0.8"/><circle cx="110" cy="199.5" r="11" fill="rgba(15,23,42,0.75)" stroke="#fbbf24" stroke-width="1.8"/><ellipse cx="110" cy="199.5" rx="8.8" ry="3.6" fill="none" stroke="#38bdf8" stroke-width="1.4" transform="rotate(-28 110 199.5)"/><ellipse cx="110" cy="199.5" rx="8.8" ry="3.6" fill="none" stroke="#fde047" stroke-width="1.4" transform="rotate(28 110 199.5)"/><circle cx="110" cy="199.5" r="2.8" fill="#fffbeb"/>';
    } else if (eq.pescoco === 'cachecol_listrado') {
      pescocoFrontSVG =
        '<path d="M115 178 L134 176 L138 220 L118 220 Z" fill="#7f1d1d" stroke="#fca5a5" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<line x1="116.5" y1="196" x2="136" y2="196" stroke="#fbbf24" stroke-width="4"/>' +
        '<line x1="117.5" y1="208" x2="137" y2="208" stroke="#fbbf24" stroke-width="3.6"/>' +
        '<path d="M121 220 L120 225 M126 220 L126 225 M131 220 L131 225 M135 220 L136 225" stroke="#fca5a5" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M76 163 Q110 174 144 163 C148 171, 146 182, 140 186 Q110 195 80 186 C74 182, 72 171, 76 163 Z" fill="#991b1b" stroke="#fca5a5" stroke-width="1.5"/>' +
        '<path d="M92 169 Q91 178 90 188 M110 171 L110 190 M128 169 Q129 178 130 188" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M80 176 Q110 185 140 176" fill="none" stroke="#7f1d1d" stroke-width="1.4" opacity="0.45"/>';
    } else if (eq.pescoco === 'fone_pescoco') {
      pescocoSVG = '<path d="M84 176 C84 166, 94 164, 110 164 C126 164, 136 166, 136 176" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round"/><rect x="76" y="172" width="13" height="20" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/><rect x="131" y="172" width="13" height="20" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/><line x1="82.5" y1="177" x2="82.5" y2="187" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/><line x1="137.5" y1="177" x2="137.5" y2="187" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>';
    } else if (eq.pescoco === 'medalha_olimpiada') {
      pescocoSVG = '<path d="M88 168 L107 196 L113 196 L132 168" fill="none" stroke="#1d4ed8" stroke-width="5.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M90 168 L108.5 195 L111.5 195 L130 168" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-linejoin="round"/><circle cx="110" cy="208" r="12" fill="#eab308" stroke="#fef08a" stroke-width="2"/><circle cx="110" cy="208" r="8.2" fill="none" stroke="#b45309" stroke-width="1.2"/><polygon points="110,202 112,206.5 116.5,206.5 113,209.5 114,214 110,211.2 106,214 107,209.5 103.5,206.5 108,206.5" fill="#fffbeb"/>';
    }

    // --- CAMADA 5: ROSTO (Clássico / Feminino / Neutro) ---
    var rostoPath = fem
      ? 'M71 104 C71 74, 88 64, 110 64 C132 64, 149 74, 149 104 C149 124, 144 139, 134 150 C126 159, 118 164, 110 164 C102 164, 94 159, 86 150 C76 139, 71 124, 71 104 Z'
      : (neu
        ? 'M70 103 C70 73, 87 63, 110 63 C133 63, 150 73, 150 103 C150 123, 146 139, 136 150 C128 160, 119 164, 110 164 C101 164, 92 160, 84 150 C74 139, 70 123, 70 103 Z'
        : 'M69 102 C69 72, 86 62, 110 62 C134 62, 151 72, 151 102 C151 122, 148 138, 140 149 C132 160, 121 165, 110 165 C99 165, 88 160, 80 149 C72 138, 69 122, 69 102 Z');

    var corCosteleta = config.corCabelo ? corCab.base : '#6b7280';
    var costeletas = (!temCabeloCustom && !fem)
      ? '<path d="M66 93 C65 102, 66 112, 69 119 L73 120 C73 112, 74 103, 77 95 Z" fill="' + corCosteleta + '"/><path d="M154 93 C155 102, 154 112, 151 119 L147 120 C147 112, 146 103, 143 95 Z" fill="' + corCosteleta + '"/>'
      : '';

    // --- CAMADA 6: EXPRESSÕES + OLHARES + MAQUIAGEM ---
    var sobr = '', olhos = '', boca = '';
    var corSobr = corSobrPal ? corSobrPal.base : (fem ? '#5c4338' : '#524b47');
    var corOlho = '#241812';
    var corBoca = (fem || eq.maquiagem === 'maquiagem_suave') ? '#d64560' : '#a85245';
    var olhoConf = {
      olhos_masc_1: { l: '#38bdf8', r: '#38bdf8', genero: 'masc', modo: 'neutro' },
      olhos_masc_2: { l: '#10b981', r: '#10b981', genero: 'masc', modo: 'neutro' },
      olhos_masc_3: { l: '#92400e', r: '#92400e', genero: 'masc', modo: 'neutro' },
      olhos_masc_4: { l: '#2563eb', r: '#2563eb', genero: 'masc', modo: 'det' },
      olhos_masc_5: { l: '#15803d', r: '#15803d', genero: 'masc', modo: 'det' },
      olhos_masc_6: { l: '#d97706', r: '#d97706', genero: 'masc', modo: 'det' },
      olhos_fem_1: { l: '#0284c7', r: '#0284c7', genero: 'fem', modo: 'neutro' },
      olhos_fem_2: { l: '#059669', r: '#059669', genero: 'fem', modo: 'neutro' },
      olhos_fem_3: { l: '#b45309', r: '#b45309', genero: 'fem', modo: 'neutro' },
      olhos_fem_4: { l: '#0284c7', r: '#0284c7', genero: 'fem', modo: 'det' },
      olhos_fem_5: { l: '#9333ea', r: '#9333ea', genero: 'fem', modo: 'det' },
      olhos_fem_6: { l: '#d97706', r: '#d97706', genero: 'fem', modo: 'det' }
    }[eq.olhos] || null;

    var olhoDet = Boolean(olhoConf && olhoConf.modo === 'det');
    var olhoFem = Boolean(olhoConf && olhoConf.genero === 'fem');
    var olhoMasc = Boolean(olhoConf && olhoConf.genero === 'masc');

    function renderOlhoCustom(dx, dy, rIris, estrela, aberto) {
      var lx = 90 + dx, rx = 130 + dx, y = 118 + dy;
      var rySclera = aberto ? 7.2 : (olhoDet ? (olhoFem ? 5.8 : 5.4) : (olhoFem ? 6.8 : 6.2));
      var topoLinha = '';
      if (olhoFem) {
        topoLinha = olhoDet && !aberto
          ? '<path d="M80 ' + (y - 4.4) + ' L100 ' + (y - 3.2) + ' M120 ' + (y - 3.2) + ' L140 ' + (y - 4.4) + '" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/><path d="M81 ' + (y - 4.2) + ' L76 ' + (y - 7.4) + ' M85 ' + (y - 4.6) + ' L82 ' + (y - 8) + ' M139 ' + (y - 4.2) + ' L144 ' + (y - 7.4) + ' M135 ' + (y - 4.6) + ' L138 ' + (y - 8) + '" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>'
          : '<path d="M81 ' + (y - 3.5) + ' Q90 ' + (y - 7.5) + ' 99 ' + (y - 3.5) + ' M121 ' + (y - 3.5) + ' Q130 ' + (y - 7.5) + ' 139 ' + (y - 3.5) + '" fill="none" stroke="#0f172a" stroke-width="2.1" stroke-linecap="round"/><path d="M82 ' + (y - 3.5) + ' L78 ' + (y - 6.8) + ' M86 ' + (y - 5.5) + ' L84 ' + (y - 9) + ' M138 ' + (y - 3.5) + ' L142 ' + (y - 6.8) + ' M134 ' + (y - 5.5) + ' L136 ' + (y - 9) + '" stroke="#0f172a" stroke-width="1.7" stroke-linecap="round"/>';
      } else if (olhoMasc && olhoDet && !aberto) {
        topoLinha = '<path d="M80 ' + (y - 4.8) + ' L100 ' + (y - 3.6) + ' M120 ' + (y - 3.6) + ' L140 ' + (y - 4.8) + '" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>';
      }
      var brilho = estrela
        ? '<path d="M' + lx + ' ' + (y - 3.5) + ' L' + (lx + 1.4) + ' ' + (y - 0.8) + ' L' + (lx + 4) + ' ' + y + ' L' + (lx + 1.4) + ' ' + (y + 0.8) + ' L' + lx + ' ' + (y + 3.5) + ' L' + (lx - 1.4) + ' ' + (y + 0.8) + ' L' + (lx - 4) + ' ' + y + ' L' + (lx - 1.4) + ' ' + (y - 0.8) + ' Z" fill="#fef08a"/><path d="M' + rx + ' ' + (y - 3.5) + ' L' + (rx + 1.4) + ' ' + (y - 0.8) + ' L' + (rx + 4) + ' ' + y + ' L' + (rx + 1.4) + ' ' + (y + 0.8) + ' L' + rx + ' ' + (y + 3.5) + ' L' + (rx - 1.4) + ' ' + (y + 0.8) + ' L' + (rx - 4) + ' ' + y + ' L' + (rx - 1.4) + ' ' + (y - 0.8) + ' Z" fill="#fef08a"/>'
        : '<circle cx="' + (lx + 1.8) + '" cy="' + (y - 1.8) + '" r="1.6" fill="#fff"/><circle cx="' + (rx + 1.8) + '" cy="' + (y - 1.8) + '" r="1.6" fill="#fff"/>';
      return (
        '<ellipse cx="90" cy="' + y + '" rx="8.6" ry="' + rySclera + '" fill="#f8fafc" stroke="#334155" stroke-width="1.2"/>' +
        '<ellipse cx="130" cy="' + y + '" rx="8.6" ry="' + rySclera + '" fill="#f8fafc" stroke="#334155" stroke-width="1.2"/>' +
        '<circle cx="' + lx + '" cy="' + y + '" r="' + rIris + '" fill="' + olhoConf.l + '"/>' +
        '<circle cx="' + rx + '" cy="' + y + '" r="' + rIris + '" fill="' + olhoConf.r + '"/>' +
        '<circle cx="' + lx + '" cy="' + y + '" r="2.4" fill="#0f172a"/>' +
        '<circle cx="' + rx + '" cy="' + y + '" r="2.4" fill="#0f172a"/>' +
        brilho + topoLinha
      );
    }

    var espSobr = (fem || olhoFem) ? (olhoDet ? '3.3' : '3.0') : (olhoDet ? '4.2' : '3.6');
    var suorPreocupado = '';
    if (exp === 'pensativo') {
      sobr = '<path d="M78 104 Q90 102 102 105 M118 101 Q130 94 142 100" fill="none" stroke="' + corSobr + '" stroke-width="' + espSobr + '" stroke-linecap="round"/>';
      olhos = olhoConf ? renderOlhoCustom(2.2, -0.8, 4.4, false, false) : '<circle cx="93" cy="117" r="4.6" fill="' + corOlho + '"/><circle cx="131" cy="117" r="4.6" fill="' + corOlho + '"/><circle cx="95" cy="115" r="1.6" fill="#fff"/><circle cx="133" cy="115" r="1.6" fill="#fff"/>';
      boca = '<path d="M100 146 Q110 145 120 142" fill="none" stroke="' + corBoca + '" stroke-width="3.4" stroke-linecap="round"/>';
    } else if (exp === 'preocupado') {
      sobr = '<path d="M78 106 Q90 104 102 97 M118 97 Q130 104 142 106" fill="none" stroke="' + corSobr + '" stroke-width="' + espSobr + '" stroke-linecap="round"/>';
      olhos = olhoConf ? renderOlhoCustom(0, 0.5, 4.3, false, false) : '<circle cx="90" cy="119" r="4.3" fill="' + corOlho + '"/><circle cx="130" cy="119" r="4.3" fill="' + corOlho + '"/><circle cx="91.7" cy="117.3" r="1.5" fill="#fff"/><circle cx="131.7" cy="117.3" r="1.5" fill="#fff"/>';
      boca = '<path d="M97 149 Q110 140 123 149" fill="none" stroke="' + corBoca + '" stroke-width="3.4" stroke-linecap="round"/>';
      suorPreocupado = '<g><path d="M147 90 C147 90, 142.5 97.5, 142.5 100.6 C142.5 103.3, 144.5 105.2, 147 105.2 C149.5 105.2, 151.5 103.3, 151.5 100.6 C151.5 97.5, 147 90, 147 90 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1" opacity="0.9"/><ellipse cx="145.6" cy="99.8" rx="1.1" ry="2" fill="#e0f2fe" opacity="0.85"/></g>';
    } else if (exp === 'empolgado') {
      sobr = '<path d="M78 99 Q90 94 102 99 M118 99 Q130 94 142 99" fill="none" stroke="' + corSobr + '" stroke-width="' + espSobr + '" stroke-linecap="round"/>';
      olhos = olhoConf ? renderOlhoCustom(0, 0, 5.1, false, true) : '<circle cx="90" cy="118" r="5.2" fill="' + corOlho + '"/><circle cx="130" cy="118" r="5.2" fill="' + corOlho + '"/><circle cx="92" cy="116" r="2" fill="#fff"/><circle cx="132" cy="116" r="2" fill="#fff"/>';
      boca = '<path d="M94 141 L126 141 Q123 156 110 156 Q97 156 94 141 Z" fill="#5c1d1d" stroke="' + corBoca + '" stroke-width="1.8"/><path d="M98 143 L122 143" stroke="#f8fafc" stroke-width="3.4" stroke-linecap="round"/>';
    } else if (exp === 'eureka') {
      sobr = '<path d="M78 97 Q90 92 102 97 M118 97 Q130 92 142 97" fill="none" stroke="' + corSobr + '" stroke-width="' + espSobr + '" stroke-linecap="round"/>';
      olhos = olhoConf ? renderOlhoCustom(0, 0, 5.1, true, true) : '<circle cx="90" cy="118" r="5.2" fill="' + corOlho + '"/><circle cx="130" cy="118" r="5.2" fill="' + corOlho + '"/><path d="M90 114 L91.5 117 L94.5 118 L91.5 119 L90 122 L88.5 119 L85.5 118 L88.5 117 Z" fill="#fef08a"/><path d="M130 114 L131.5 117 L134.5 118 L131.5 119 L130 122 L128.5 119 L125.5 118 L128.5 117 Z" fill="#fef08a"/>';
      boca = '<ellipse cx="110" cy="146" rx="7.5" ry="6.5" fill="#5c1d1d" stroke="' + corBoca + '" stroke-width="2"/>';
    } else if (exp === 'comemorando') {
      sobr = '<path d="M78 99 Q90 94 102 99 M118 99 Q130 94 142 99" fill="none" stroke="' + corSobr + '" stroke-width="' + espSobr + '" stroke-linecap="round"/>';
      olhos = '<path d="M82 119 Q90 112 98 119 M122 119 Q130 112 138 119" fill="none" stroke="' + corOlho + '" stroke-width="4" stroke-linecap="round"/>' +
        (olhoFem ? '<path d="M82 118 L78 115 M138 118 L142 115" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>' : '');
      boca = '<path d="M92 140 L128 140 Q124 157 110 157 Q96 157 92 140 Z" fill="#5c1d1d" stroke="' + corBoca + '" stroke-width="1.8"/><rect x="97" y="141" width="26" height="4.5" rx="2" fill="#f8fafc"/>';
    } else {
      sobr = olhoDet
        ? '<path d="M77 100 L103 105 M117 105 L143 100" fill="none" stroke="' + corSobr + '" stroke-width="' + espSobr + '" stroke-linecap="round"/>'
        : ((fem || olhoFem)
          ? '<path d="M78 103 Q90 96 102 101 M118 101 Q130 96 142 103" fill="none" stroke="' + corSobr + '" stroke-width="3.0" stroke-linecap="round"/>'
          : '<path d="M78 102 Q90 98 102 102 M118 102 Q130 98 142 102" fill="none" stroke="' + corSobr + '" stroke-width="' + espSobr + '" stroke-linecap="round"/>');
      olhos = olhoConf ? renderOlhoCustom(0, 0, 4.7, false, false) : '<circle cx="90" cy="118" r="4.8" fill="' + corOlho + '"/><circle cx="130" cy="118" r="4.8" fill="' + corOlho + '"/><circle cx="92" cy="116" r="1.7" fill="#fff"/><circle cx="132" cy="116" r="1.7" fill="#fff"/>';
      boca = '<path d="M96 143 Q110 152 124 143" fill="none" stroke="' + corBoca + '" stroke-width="3.6" stroke-linecap="round"/>';
    }

    var cilios = (fem && !olhoFem && exp !== 'comemorando')
      ? '<path d="M83 115 L79 111 M86 113 L83 108 M90 112 L89 108 M137 115 L141 111 M134 113 L137 108 M130 112 L131 108" stroke="#241812" stroke-width="1.8" stroke-linecap="round"/>'
      : '';

    var maqSVG = fem ? '<ellipse cx="86" cy="132" rx="5.8" ry="3.4" fill="#fb7185" opacity="0.22"/><ellipse cx="134" cy="132" rx="5.8" ry="3.4" fill="#fb7185" opacity="0.22"/>' : '';
    if (eq.maquiagem === 'maquiagem_suave') {
      maqSVG = '<ellipse cx="86" cy="132" rx="6.2" ry="3.7" fill="#fb7185" opacity="0.34"/><ellipse cx="134" cy="132" rx="6.2" ry="3.7" fill="#fb7185" opacity="0.34"/>';
    } else if (eq.maquiagem === 'delineado_cosmico') {
      maqSVG = '<path d="M80 116 L75 112 M140 116 L145 112" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/><circle cx="75" cy="111" r="1.8" fill="#38bdf8"/><circle cx="145" cy="111" r="1.8" fill="#38bdf8"/>';
    } else if (eq.maquiagem === 'sardas_estelares') {
      maqSVG = '<g fill="#d97706" opacity="0.8"><circle cx="84" cy="131" r="1.6"/><circle cx="89" cy="134" r="1.3"/><circle cx="82" cy="135" r="1.3"/><circle cx="136" cy="131" r="1.6"/><circle cx="131" cy="134" r="1.3"/><circle cx="138" cy="135" r="1.3"/></g>';
    } else if (eq.maquiagem === 'sombra_galaxia') {
      maqSVG = '<ellipse cx="90" cy="114" rx="10" ry="5.5" fill="#a855f7" opacity="0.45"/><ellipse cx="130" cy="114" rx="10" ry="5.5" fill="#a855f7" opacity="0.45"/>';
    } else if (eq.maquiagem === 'set_einstein_lingua') {
      boca = '<path d="M96 143 Q110 148 124 143" fill="none" stroke="#881337" stroke-width="3" stroke-linecap="round"/><path d="M103 145 C103 160, 117 160, 117 145 Z" fill="#f43f5e" stroke="#9f1239" stroke-width="1.4"/><line x1="110" y1="146" x2="110" y2="154" stroke="#fda4af" stroke-width="1.3"/>';
    }

    // --- CAMADA 7: BARBAS E BIGODES (2 subcamadas: barbaBase atrás da boca + bigodeTopo adaptativo) ---
    var barbaBase = '';
    var bigodeTopo = '';
    var fillBar = 'url(#pfBarbaGrad_' + u + ')';
    var bocaAberta = (exp === 'empolgado' || exp === 'eureka' || exp === 'comemorando');
    var dyBigode = bocaAberta ? -1.8 : 0;
    if (eq.barba === 'bigode_enrolado') {
      bigodeTopo = '<path d="M110 135.5 C102 131, 90 133, 84 140 C81 144, 87 146.5, 91 141.5 C98 143.5, 105 142, 110 139.5 C115 142, 122 143.5, 129 141.5 C133 146.5, 139 144, 136 140 C130 133, 118 131, 110 135.5 Z" fill="' + fillBar + '"/>';
    } else if (eq.barba === 'bigode_classico') {
      bigodeTopo = '<path d="M88 141 C92 133.5, 103 132.5, 110 135 C117 132.5, 128 133.5, 132 141 C125 140, 117 139.5, 110 139 C103 139.5, 95 140, 88 141 Z" fill="' + fillBar + '"/>';
    } else if (eq.barba === 'bigode_fino') {
      bigodeTopo = '<path d="M92 140 Q101 134.5 110 137 Q119 134.5 128 140 Q119 138 110 139 Q101 138 92 140 Z" fill="' + fillBar + '"/>';
    } else if (eq.barba === 'barba_por_fazer') {
      barbaBase = '<path d="M70 124 C70 146, 86 164, 110 165 C134 164, 150 146, 150 124 C143 132, 135 137, 127 139 C126 150, 119 154, 110 154 C101 154, 94 150, 93 139 C85 137, 77 132, 70 124 Z" fill="' + corBar.base + '" opacity="0.34"/>';
      bigodeTopo = '<path d="M92 140 C96 135, 104 134.5, 110 136.2 C116 134.5, 124 135, 128 140 C122 139, 116 139, 110 138.5 C104 139, 98 139, 92 140 Z" fill="' + corBar.base + '" opacity="0.32"/>';
    } else if (eq.barba === 'barba_curta') {
      barbaBase = '<path d="M70 124 C70 148, 86 166, 110 167 C134 166, 150 148, 150 124 C144 133, 136 139, 127 141 C126 151, 119 155, 110 155 C101 155, 94 151, 93 141 C84 139, 76 133, 70 124 Z" fill="' + fillBar + '"/>';
      bigodeTopo = '<path d="M91 140.5 C95 135, 104 134, 110 136 C116 134, 125 135, 129 140.5 C123 139, 116 139, 110 138.4 C104 139, 97 139, 91 140.5 Z" fill="' + fillBar + '"/>';
    } else if (eq.barba === 'barba_cavanhaque') {
      barbaBase = '<path d="M91 140 C89 154, 97 166, 110 167 C123 166, 131 154, 129 140 L125 141 C124 151, 118 155, 110 155 C102 155, 96 151, 95 141 Z" fill="' + fillBar + '"/>' +
        '<path d="M106 154 Q110 156 114 154 L112.5 160 L107.5 160 Z" fill="' + fillBar + '"/>';
      bigodeTopo = '<path d="M91 140.5 C95 134.5, 104 133.5, 110 135.8 C116 133.5, 125 134.5, 129 140.5 C123 139, 116 139, 110 138.3 C104 139, 97 139, 91 140.5 Z" fill="' + fillBar + '"/>';
    } else if (eq.barba === 'barba_queixo') {
      barbaBase = '<path d="M94 156 C98 164, 104 167, 110 168 C116 167, 122 164, 126 156 C121 159, 116 160, 110 160 C104 160, 99 159, 94 156 Z" fill="' + fillBar + '"/>' +
        '<path d="M106.5 153 Q110 155.2 113.5 153 L112 159 L108 159 Z" fill="' + fillBar + '"/>';
    } else if (eq.barba === 'barba_academica' || eq.barba === 'set_maxwell_barba' || eq.barba === 'set_kirchhoff_barba') {
      var corB = eq.barba === 'set_maxwell_barba' ? '#3f2e24' : (eq.barba === 'set_kirchhoff_barba' ? '#574940' : fillBar);
      var corBDet = eq.barba === 'set_maxwell_barba' ? '#2a1d16' : (eq.barba === 'set_kirchhoff_barba' ? '#3f332c' : corBar.dark);
      barbaBase = '<path d="M70 124 C70 155, 88 173, 110 175 C132 173, 150 155, 150 124 C144 132, 136 138, 128 140 C128 151, 120 155, 110 155 C100 155, 92 151, 92 140 C84 138, 76 132, 70 124 Z" fill="' + corB + '"/>' +
        '<path d="M106 154 Q110 156.5 114 154 L112 160 L108 160 Z" fill="' + corB + '"/>' +
        '<path d="M94 164 Q110 169 126 164" fill="none" stroke="' + corBDet + '" stroke-width="1.4" stroke-linecap="round" opacity="0.38"/>';
      bigodeTopo = '<path d="M89 141 C93 134, 103 133, 110 135.5 C117 133, 127 134, 131 141 C124 139, 116 139, 110 138.2 C104 139, 96 139, 89 141 Z" fill="' + corB + '"/>';
    } else if (eq.barba === 'barba_longa' || eq.barba === 'set_stefan_barba' || eq.barba === 'set_boltzmann_barba') {
      var corBL = eq.barba === 'set_stefan_barba' ? '#4b3f39' : (eq.barba === 'set_boltzmann_barba' ? '#6b5342' : fillBar);
      var corBLDet = eq.barba === 'set_stefan_barba' ? '#2c2420' : (eq.barba === 'set_boltzmann_barba' ? '#443328' : corBar.dark);
      barbaBase = '<path d="M70 124 C68 162, 86 186, 110 190 C134 186, 152 162, 150 124 C144 133, 136 138, 128 140 C128 151, 120 155, 110 155 C100 155, 92 151, 92 140 C84 138, 76 133, 70 124 Z" fill="' + corBL + '"/>' +
        '<path d="M106 154 Q110 156.5 114 154 L112 160 L108 160 Z" fill="' + corBL + '"/>' +
        '<path d="M95 166 Q110 174 125 166 M101 176 Q110 182 119 176" fill="none" stroke="' + corBLDet + '" stroke-width="1.5" stroke-linecap="round" opacity="0.44"/>' +
        '<path d="M98 162 Q110 167 122 162" fill="none" stroke="' + corBar.light + '" stroke-width="1.2" stroke-linecap="round" opacity="0.28"/>';
      bigodeTopo = '<path d="M88 141 C92 133.5, 103 132.5, 110 135 C117 132.5, 128 133.5, 132 141 C124 139, 116 139, 110 138.2 C104 139, 96 139, 88 141 Z" fill="' + corBL + '"/>';
    } else if (eq.barba === 'set_galileu_barba') {
      barbaBase = '<path d="M70 124 C68 164, 88 188, 110 192 C132 188, 152 164, 150 124 C144 133, 136 138, 128 140 C128 151, 120 155, 110 155 C100 155, 92 151, 92 140 C84 138, 76 133, 70 124 Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.2"/>' +
        '<path d="M96 164 Q110 172 124 164 M102 174 Q110 180 118 174" fill="none" stroke="#94a3b8" stroke-width="1.4" opacity="0.75"/>';
      bigodeTopo = '<path d="M89 141 C93 134, 103 133, 110 135.5 C117 133, 127 134, 131 141 C124 139, 116 139, 110 138.2 C104 139, 96 139, 89 141 Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>';
    } else if (eq.barba === 'set_einstein_bigode' || eq.barba === 'set_morley_bigode') {
      bigodeTopo = '<path d="M88 138 C94 131, 126 131, 132 138 C134 144, 124 145, 110 142 C96 145, 86 144, 88 138 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"/>';
    } else if (eq.barba === 'set_tesla_bigode') {
      bigodeTopo = '<path d="M93 138 Q102 133 110 136 Q118 133 127 138 Q118 140 110 138 Q102 140 93 138 Z" fill="#18181b"/>';
    } else if (eq.barba === 'set_planck_bigode' || eq.barba === 'set_michelson_bigode' || eq.barba === 'set_thomson_bigode' || eq.barba === 'set_wien_bigode') {
      var corBig = {
        set_planck_bigode: '#cbd5e1',
        set_michelson_bigode: '#94a3b8',
        set_thomson_bigode: '#64748b',
        set_wien_bigode: '#475569'
      }[eq.barba] || '#cbd5e1';
      bigodeTopo = '<path d="M90 137 C96 130, 124 130, 130 137 C130 143, 120 144, 110 141 C100 144, 90 143, 90 137 Z" fill="' + corBig + '"/>';
    }
    var barbaRender = (chapeuCob && chapeuCob.clipBarba && barbaBase)
      ? '<g clip-path="url(#pfChapeuClip_' + u + ')">' + barbaBase + '</g>'
      : barbaBase;
    var bigodeRender = (bigodeTopo && dyBigode !== 0)
      ? '<g transform="translate(0,' + dyBigode + ')">' + bigodeTopo + '</g>'
      : bigodeTopo;

    // --- CAMADA 8: ÓCULOS ---
    var oculosSVG = '';
    if (eq.oculos === 'oculos_classico' || eq.oculos === 'set_fletcher_oculos') {
      oculosSVG =
        '<rect x="75" y="108" width="29" height="20" rx="5.5" fill="#dbeafe" fill-opacity="0.16" stroke="#2c3645" stroke-width="3.2"/>' +
        '<rect x="116" y="108" width="29" height="20" rx="5.5" fill="#dbeafe" fill-opacity="0.16" stroke="#2c3645" stroke-width="3.2"/>' +
        '<path d="M104 116 Q110 113 116 116 M68 115 L75 116 M145 116 L152 115" fill="none" stroke="#2c3645" stroke-width="3"/>';
    } else if (eq.oculos === 'oculos_redondo' || eq.oculos === 'set_kirchhoff_oculos' || eq.oculos === 'set_thomson_oculos') {
      var corOcu = eq.oculos === 'set_thomson_oculos' ? '#94a3b8' : (eq.oculos === 'set_kirchhoff_oculos' ? '#b45309' : '#d97706');
      oculosSVG =
        '<circle cx="90" cy="118" r="14" fill="#fef08a" fill-opacity="0.14" stroke="' + corOcu + '" stroke-width="2.8"/>' +
        '<circle cx="130" cy="118" r="14" fill="#fef08a" fill-opacity="0.14" stroke="' + corOcu + '" stroke-width="2.8"/>' +
        '<line x1="104" y1="118" x2="116" y2="118" stroke="' + corOcu + '" stroke-width="2.6"/>';
    } else if (eq.oculos === 'oculos_gatinho') {
      oculosSVG =
        '<path d="M72 110 L105 113 C105 126, 94 129, 84 127 C76 125, 72 116, 72 110 Z" fill="rgba(244,63,94,0.12)" stroke="#e11d48" stroke-width="3"/>' +
        '<path d="M148 110 L115 113 C115 126, 126 129, 136 127 C144 125, 148 116, 148 110 Z" fill="rgba(244,63,94,0.12)" stroke="#e11d48" stroke-width="3"/>' +
        '<line x1="105" y1="115" x2="115" y2="115" stroke="#e11d48" stroke-width="2.6"/>';
    } else if (eq.oculos === 'oculos_lab') {
      oculosSVG = '<rect x="72" y="104" width="76" height="27" rx="10" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="3"/>';
    } else if (eq.oculos === 'visor_holografico') {
      oculosSVG = '<path d="M70 108 L150 108 L143 128 L77 128 Z" fill="rgba(168,85,247,0.34)" stroke="#c084fc" stroke-width="2.6"/><path d="M80 118 Q96 112 110 118 T140 118" fill="none" stroke="#38bdf8" stroke-width="2.2"/>';
    } else if (eq.oculos === 'set_hawking_oculos') {
      oculosSVG =
        '<path d="M72 108 Q89 104 106 108 L104 126 Q89 133 74 126 Z" fill="rgba(226,232,240,0.2)" stroke="#111827" stroke-width="4.4" stroke-linejoin="round"/>' +
        '<path d="M114 108 Q131 104 148 108 L146 126 Q131 133 116 126 Z" fill="rgba(226,232,240,0.2)" stroke="#111827" stroke-width="4.4" stroke-linejoin="round"/>' +
        '<path d="M71 108 Q89 103 106 108 M114 108 Q131 103 149 108" fill="none" stroke="#090d16" stroke-width="5.2" stroke-linecap="round"/>' +
        '<path d="M105 112 Q110 109 115 112 M68 111 L73 111 M147 111 L152 111" fill="none" stroke="#111827" stroke-width="3.8" stroke-linecap="round"/>' +
        '<circle cx="75" cy="110" r="1.3" fill="#cbd5e1"/><circle cx="145" cy="110" r="1.3" fill="#cbd5e1"/>' +
        '<line x1="79" y1="113" x2="86" y2="119" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>' +
        '<line x1="121" y1="113" x2="128" y2="119" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>';
    } else if (eq.oculos === 'oculos_tartaruga') {
      oculosSVG =
        '<rect x="74" y="107" width="30" height="22" rx="5.5" fill="rgba(254,243,199,0.14)" stroke="#92400e" stroke-width="3.6"/>' +
        '<rect x="116" y="107" width="30" height="22" rx="5.5" fill="rgba(254,243,199,0.14)" stroke="#92400e" stroke-width="3.6"/>' +
        '<path d="M104 115 Q110 112 116 115 M68 114 L74 115 M146 115 L152 114" fill="none" stroke="#92400e" stroke-width="3.2"/>' +
        '<line x1="78" y1="111" x2="86" y2="111" stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round"/>' +
        '<line x1="120" y1="111" x2="128" y2="111" stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round"/>';
    } else if (eq.oculos === 'oculos_sol') {
      oculosSVG =
        '<path d="M72 108 L106 108 L103 127 C101 130, 78 130, 75 127 Z" fill="#0f172a" stroke="#334155" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M114 108 L148 108 L145 127 C142 130, 119 130, 117 127 Z" fill="#0f172a" stroke="#334155" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M106 112 L114 112 M68 112 L72 112 M148 112 L152 112" stroke="#334155" stroke-width="3.2"/>' +
        '<line x1="78" y1="113" x2="88" y2="122" stroke="rgba(255,255,255,0.42)" stroke-width="2.4" stroke-linecap="round"/>' +
        '<line x1="120" y1="113" x2="130" y2="122" stroke="rgba(255,255,255,0.42)" stroke-width="2.4" stroke-linecap="round"/>';
    } else if (eq.oculos === 'oculos_aviador') {
      oculosSVG =
        '<path d="M73 109 Q89 106 105 110 L103 125 C100 132, 80 133, 75 124 Z" fill="rgba(15,23,42,0.88)" stroke="#eab308" stroke-width="2.3"/>' +
        '<path d="M115 110 Q131 106 147 109 L145 124 C140 133, 120 132, 117 125 Z" fill="rgba(15,23,42,0.88)" stroke="#eab308" stroke-width="2.3"/>' +
        '<line x1="103" y1="109" x2="117" y2="109" stroke="#eab308" stroke-width="2"/><line x1="105" y1="114" x2="115" y2="114" stroke="#eab308" stroke-width="1.8"/>' +
        '<line x1="80" y1="114" x2="88" y2="123" stroke="rgba(253,224,71,0.4)" stroke-width="2" stroke-linecap="round"/>' +
        '<line x1="122" y1="114" x2="130" y2="123" stroke="rgba(253,224,71,0.4)" stroke-width="2" stroke-linecap="round"/>';
    } else if (eq.oculos === 'monoculo_dourado') {
      oculosSVG =
        '<circle cx="130" cy="118" r="14.5" fill="rgba(254,240,138,0.16)" stroke="#f59e0b" stroke-width="2.8"/>' +
        '<path d="M123 111 Q130 107 137 111" fill="none" stroke="rgba(255,255,255,0.58)" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M144.5 118 C153 128, 151 148, 143 166" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="3 2.5"/>';
    } else if (eq.oculos === 'oculos_ar') {
      oculosSVG =
        '<path d="M70 107 L150 107 L146 128 L116 128 L110 121 L104 128 L74 128 Z" fill="rgba(15,23,42,0.78)" stroke="#38bdf8" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<circle cx="90" cy="118" r="5.5" fill="none" stroke="#34d399" stroke-width="1.5" stroke-dasharray="3 2"/>' +
        '<line x1="122" y1="115" x2="138" y2="115" stroke="#38bdf8" stroke-width="1.8"/>' +
        '<line x1="122" y1="121" x2="134" y2="121" stroke="#34d399" stroke-width="1.8"/>';
    } else if (eq.oculos === 'mascara_gases') {
      oculosSVG =
        '<path d="M72 106 C72 98, 148 98, 148 106 L144 146 C140 158, 126 164, 110 164 C94 164, 80 158, 76 146 Z" fill="#334155" stroke="#94a3b8" stroke-width="2"/>' +
        '<circle cx="91" cy="118" r="12.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="2.6"/>' +
        '<circle cx="129" cy="118" r="12.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="2.6"/>' +
        '<circle cx="87" cy="114" r="3" fill="#38bdf8" opacity="0.65"/><circle cx="125" cy="114" r="3" fill="#38bdf8" opacity="0.65"/>' +
        '<circle cx="110" cy="145" r="11" fill="#1e293b" stroke="#facc15" stroke-width="2"/>' +
        '<circle cx="110" cy="145" r="5.5" fill="#0f172a" stroke="#94a3b8" stroke-width="1.2"/>' +
        '<rect x="64" y="134" width="14" height="22" rx="4.5" fill="#1e293b" stroke="#facc15" stroke-width="1.8"/>' +
        '<rect x="142" y="134" width="14" height="22" rx="4.5" fill="#1e293b" stroke="#facc15" stroke-width="1.8"/>' +
        '<line x1="67" y1="142" x2="75" y2="142" stroke="#64748b" stroke-width="1.6"/><line x1="67" y1="148" x2="75" y2="148" stroke="#64748b" stroke-width="1.6"/>' +
        '<line x1="145" y1="142" x2="153" y2="142" stroke="#64748b" stroke-width="1.6"/><line x1="145" y1="148" x2="153" y2="148" stroke="#64748b" stroke-width="1.6"/>';
    }

    // --- CAMADA 9: CHAPÉU / BONÉ / COROA ---
    var chapeuSVG = '';
    var capaceteBack = '';
    if (eq.chapeu === 'bone_classico') {
      chapeuSVG =
        '<ellipse cx="110" cy="41" rx="6" ry="3.5" fill="#c81e1e" stroke="#7f1d1d" stroke-width="1.2"/>' +
        '<g clip-path="url(#pfBoneClip_' + u + ')">' +
          '<rect x="60" y="38" width="100" height="58" fill="url(#pfBonePad_' + u + ')"/>' +
        '</g>' +
        '<path d="M64 90 C64 66, 74 46, 96 42 C106 40, 114 40, 124 42 C146 46, 156 66, 156 90" fill="none" stroke="#7f1d1d" stroke-width="1.6"/>' +
        '<path d="M62 89 Q110 71 158 89 Q159 93 154 94 Q110 79 66 94 Q61 93 62 89 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.4"/>';
    } else if (eq.chapeu === 'boina_paris') {
      chapeuSVG = '<path d="M60 84 C60 54, 86 42, 124 48 C150 52, 158 68, 152 84 Q110 74 60 84 Z" fill="#881337" stroke="#fda4af" stroke-width="1.5"/><path d="M108 46 L112 36" stroke="#881337" stroke-width="4" stroke-linecap="round"/>';
    } else if (eq.chapeu === 'cartola_vitoriana') {
      chapeuSVG = '<path d="M56 80 Q110 92 164 80 Q168 74 152 72 Q110 80 68 72 Q52 74 56 80 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6"/><path d="M74 20 Q110 14 146 20 L141 74 Q110 80 79 74 Z" fill="#273449" stroke="#94a3b8" stroke-width="1.6"/><path d="M86 22 L89 68" stroke="rgba(255,255,255,0.2)" stroke-width="6" stroke-linecap="round"/><path d="M79 63 Q110 69 141 63 L141 74 Q110 80 79 74 Z" fill="#e5a93c"/><rect x="103" y="65" width="14" height="10" rx="2" fill="#fef08a" stroke="#92400e" stroke-width="1.2"/>';
    } else if (eq.chapeu === 'bone_unesp') {
      chapeuSVG = '<path d="M64 90 C64 64, 76 44, 110 42 C144 44, 156 64, 156 90 Q110 77 64 90 Z" fill="#005a9e" stroke="#bae6fd" stroke-width="1.6"/><path d="M86 81 C86 56, 94 45, 110 45 C126 45, 134 56, 134 81 Q110 75 86 81 Z" fill="#ffffff"/><path d="M62 89 Q110 71 158 89 Q159 93 154 94 Q110 79 66 94 Q61 93 62 89 Z" fill="#004073" stroke="#bae6fd" stroke-width="1.3"/>' + logoUnespSVG(97, 48, 26, '#0095d9') + '<text x="110" y="75.5" text-anchor="middle" fill="#005a9e" font-family="sans-serif" font-size="7.5" font-weight="900" letter-spacing="0.6">UNESP</text>';
    } else if (eq.chapeu === 'coroa_louros') {
      chapeuSVG = '<g fill="#fde047" stroke="#b45309" stroke-width="1"><ellipse cx="72" cy="74" rx="8" ry="4.5" transform="rotate(-30 72 74)"/><ellipse cx="86" cy="64" rx="8" ry="4.5" transform="rotate(-10 86 64)"/><ellipse cx="134" cy="64" rx="8" ry="4.5" transform="rotate(10 134 64)"/><ellipse cx="148" cy="74" rx="8" ry="4.5" transform="rotate(30 148 74)"/><circle cx="110" cy="60" r="6" fill="#fffbeb"/></g>';
    } else if (eq.chapeu === 'coroa_solar') {
      chapeuSVG = '<polygon points="74,76 82,42 96,60 110,30 124,60 138,42 146,76" fill="#fbbf24" stroke="#fffbeb" stroke-width="2" stroke-linejoin="round"/><circle cx="110" cy="62" r="5" fill="#38bdf8"/>';
    } else if (eq.chapeu === 'lendario_capacete_87') {
      chapeuSVG = '<path d="M66 95 C64 114, 66 134, 76 146" fill="none" stroke="#2f3a24" stroke-width="3.2" stroke-linecap="round"/><path d="M154 95 C156 114, 154 134, 144 146" fill="none" stroke="#2f3a24" stroke-width="3.2" stroke-linecap="round"/><path d="M58 97 C57 52, 78 34, 110 34 C142 34, 163 52, 162 97 Q110 83 58 97 Z" fill="#435630" stroke="#1e2816" stroke-width="2"/><path d="M59 86 Q110 73 161 86" fill="none" stroke="#1f2917" stroke-width="6.5" stroke-linecap="round"/><path d="M60 86 Q110 73 160 86" fill="none" stroke="#475935" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="14 6"/><rect x="97" y="57" width="26" height="16" rx="3.5" fill="#1e2816" fill-opacity="0.86" stroke="#eab308" stroke-width="1.3"/><text x="110" y="69" text-anchor="middle" font-family="monospace" font-size="11.5" font-weight="900" fill="#fde047" letter-spacing="0.6">87</text><path d="M56 97 Q110 82 164 97" fill="none" stroke="#182012" stroke-width="3.6" stroke-linecap="round"/>';
    } else if (eq.chapeu === 'set_oppenheimer_chapeu') {
      chapeuSVG = '<path d="M52 84 Q110 96 168 84 Q172 78 156 75 Q110 83 64 75 Q48 78 52 84 Z" fill="#475569" stroke="#cbd5e1" stroke-width="1.5"/><path d="M70 50 Q110 46 150 50 L146 78 Q110 84 74 78 Z" fill="#64748b" stroke="#cbd5e1" stroke-width="1.5"/><ellipse cx="110" cy="50" rx="36" ry="5" fill="#475569"/><path d="M74 68 Q110 74 146 68 L146 78 Q110 84 74 78 Z" fill="#1e293b"/>';
    } else if (eq.chapeu === 'gorro_universitario') {
      chapeuSVG = '<circle cx="110" cy="36" r="8.5" fill="#cbd5e1" stroke="#1e3a8a" stroke-width="1.4"/><path d="M64 88 C64 56, 82 40, 110 40 C138 40, 156 56, 156 88 Z" fill="#1e3a8a" stroke="#93c5fd" stroke-width="1.5"/><path d="M88 45 L86 78 M110 41 L110 78 M132 45 L134 78" stroke="#172554" stroke-width="1.8" opacity="0.55"/><path d="M61 84 Q110 74 159 84 L158 95 Q110 85 62 95 Z" fill="#172554" stroke="#93c5fd" stroke-width="1.5"/><path d="M76 82 L76 92 M94 80 L94 90 M110 79 L110 89 M126 80 L126 90 M144 82 L144 92" stroke="#3b82f6" stroke-width="1.4" opacity="0.45"/>';
    } else if (eq.chapeu === 'chapeu_bucket') {
      chapeuSVG = '<path d="M70 80 L76 50 Q110 43 144 50 L150 80 Z" fill="#d6c3a5" stroke="#8c7355" stroke-width="1.6"/><path d="M52 90 Q110 72 168 90 Q166 98 154 96 Q110 84 66 96 Q54 98 52 90 Z" fill="#c4ae8c" stroke="#8c7355" stroke-width="1.6"/><path d="M71 74 Q110 68 149 74" fill="none" stroke="#57534e" stroke-width="3.6"/>';
    } else if (eq.chapeu === 'tiara_classica') {
      chapeuSVG = '<path d="M67 96 C66 64, 84 52, 110 52 C136 52, 154 64, 153 96" fill="none" stroke="#dc2626" stroke-width="6.5" stroke-linecap="round"/><path d="M70 92 C69 66, 86 55, 110 55 C134 55, 151 66, 150 92" fill="none" stroke="#fca5a5" stroke-width="1.8" stroke-linecap="round"/><circle cx="110" cy="52" r="4.8" fill="#fbbf24" stroke="#991b1b" stroke-width="1.3"/>';
    } else if (eq.chapeu === 'capelo_formatura') {
      chapeuSVG = '<path d="M70 84 L74 62 Q110 58 146 62 L150 84 Q110 76 70 84 Z" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/><polygon points="110,36 168,58 110,74 52,58" fill="#0f172a" stroke="#94a3b8" stroke-width="1.6" stroke-linejoin="round"/><circle cx="110" cy="56" r="3.4" fill="#fbbf24"/><path d="M110 56 L150 67 L154 98" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/><polygon points="151,95 157,95 159,108 149,108" fill="#f59e0b" stroke="#fef08a" stroke-width="1"/>';
    } else if (eq.chapeu === 'chapeu_cauboi') {
      chapeuSVG = '<path d="M44 82 C54 66, 70 78, 110 78 C150 78, 166 66, 176 82 C166 94, 142 94, 110 90 C78 94, 54 94, 44 82 Z" fill="#78350f" stroke="#d97706" stroke-width="1.8"/><path d="M72 80 L79 44 C86 38, 98 44, 110 47 C122 44, 134 38, 141 44 L148 80 Z" fill="#92400e" stroke="#d97706" stroke-width="1.8" stroke-linejoin="round"/><path d="M73 72 Q110 78 147 72 L148 80 Q110 85 72 80 Z" fill="#451a03"/><rect x="103" y="72" width="14" height="8" rx="2" fill="#fbbf24" stroke="#78350f" stroke-width="1.2"/>';
    } else if (eq.chapeu === 'capacete_espacial') {
      capaceteBack =
        '<ellipse cx="110" cy="108" rx="61" ry="62" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2.2"/>' +
        '<ellipse cx="110" cy="108" rx="52" ry="54" fill="#1e293b" stroke="#475569" stroke-width="2"/>' +
        '<ellipse cx="110" cy="112" rx="48" ry="48" fill="#0f172a" opacity="0.42"/>' +
        '<path d="M70 158 Q110 148 150 158 L146 171 Q110 164 74 171 Z" fill="#334155"/>';
      chapeuSVG =
        '<path fill-rule="evenodd" d="M49 108 A61 62 0 1 1 171 108 A61 62 0 1 1 49 108 Z M60 108 A50 52 0 1 0 160 108 A50 52 0 1 0 60 108 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>' +
        '<path d="M58 76 C68 56, 88 49, 110 49 C132 49, 152 56, 162 76" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.85"/>' +
        '<ellipse cx="110" cy="108" rx="50" ry="52" fill="rgba(186,230,253,0.13)" stroke="#334155" stroke-width="2.4"/>' +
        '<path d="M68 92 C74 68, 94 58, 120 60" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="73" cy="103" r="2.6" fill="rgba(255,255,255,0.58)"/>' +
        '<path d="M148 78 C154 88, 156 102, 154 118" fill="none" stroke="rgba(125,211,252,0.42)" stroke-width="2.4" stroke-linecap="round"/>' +
        '<rect x="44" y="96" width="10" height="24" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' +
        '<rect x="46" y="101" width="6" height="14" rx="2" fill="#f97316"/>' +
        '<rect x="166" y="96" width="10" height="24" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' +
        '<rect x="168" y="101" width="6" height="14" rx="2" fill="#f97316"/>' +
        '<circle cx="171" cy="99" r="1.6" fill="#38bdf8"/>' +
        '<path d="M65 158 Q110 174 155 158 L151 169 Q110 184 69 169 Z" fill="#475569" stroke="#cbd5e1" stroke-width="2" stroke-linejoin="round"/>' +
        '<rect x="102" y="167" width="16" height="7.5" rx="2.5" fill="#cbd5e1" stroke="#334155" stroke-width="1.3"/>' +
        '<circle cx="106" cy="170.7" r="1.3" fill="#38bdf8"/><circle cx="114" cy="170.7" r="1.3" fill="#f97316"/>';
    }

    // --- CAMADA 10: COMPANHEIRO (PET) ---
    var petSVG = '';
    if (eq.pet === 'pet_eletron') {
      petSVG = '<g transform="translate(154,126)"><circle cx="22" cy="22" r="16" fill="#0284c7" stroke="#7dd3fc" stroke-width="2"/><circle cx="17" cy="19" r="2.2" fill="#fff"/><circle cx="27" cy="19" r="2.2" fill="#fff"/><path d="M17 26 Q22 30 27 26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><text x="34" y="12" fill="#7dd3fc" font-family="monospace" font-size="11" font-weight="700">e⁻</text></g>';
    } else if (eq.pet === 'pet_coruja') {
      petSVG = '<g>' + '<path d="M152 174 Q176 171 202 175" fill="none" stroke="#6d4423" stroke-width="6" stroke-linecap="round"/><path d="M152 174 Q176 171 202 175" fill="none" stroke="#9a6537" stroke-width="2" stroke-linecap="round"/><path d="M177 174 L177 238" stroke="#5c381c" stroke-width="5.5" stroke-linecap="round"/><path d="M177 204 L194 192" stroke="#6d4423" stroke-width="3" stroke-linecap="round"/><ellipse cx="196" cy="190" rx="5" ry="2.4" fill="#22c55e" transform="rotate(-25 196 190)"/>' + '<g transform="translate(148,122) scale(0.62)"><path d="M24 52 C18 62, 22 76, 32 76 C28 66, 28 58, 32 50 Z" fill="#78350f"/><path d="M76 52 C82 62, 78 76, 68 76 C72 66, 72 58, 68 50 Z" fill="#78350f"/><path d="M32 44 C30 28, 36 22, 50 24 C64 22, 70 28, 68 44 C72 58, 68 78, 50 80 C32 78, 28 58, 32 44 Z" fill="#92400e" stroke="#d97706" stroke-width="2"/><polygon points="33,28 28,16 40,24" fill="#78350f"/><polygon points="67,28 72,16 60,24" fill="#78350f"/><ellipse cx="50" cy="62" rx="13" ry="15" fill="#fef3c7"/><path d="M43 56 Q46 60 49 56 M51 56 Q54 60 57 56 M46 64 Q50 68 54 64" fill="none" stroke="#b45309" stroke-width="1.8" stroke-linecap="round"/><path d="M36 38 C36 30, 46 30, 50 36 C54 30, 64 30, 64 38 C64 46, 56 48, 50 45 C44 48, 36 46, 36 38 Z" fill="#fde68a"/><circle cx="42.5" cy="38.5" r="4.6" fill="#f59e0b"/><circle cx="57.5" cy="38.5" r="4.6" fill="#f59e0b"/><circle cx="42.5" cy="38.5" r="2.4" fill="#0f172a"/><circle cx="57.5" cy="38.5" r="2.4" fill="#0f172a"/><circle cx="43.6" cy="37.4" r="1" fill="#fff"/><circle cx="58.6" cy="37.4" r="1" fill="#fff"/><polygon points="47.5,43 52.5,43 50,49" fill="#ea580c"/><path d="M41 79 L39 85 M44 79 L44 85 M56 79 L56 85 M59 79 L61 85" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/></g></g>';
    } else if (eq.pet === 'pet_robo') {
      petSVG = '<g transform="translate(154,124)"><rect x="6" y="14" width="32" height="24" rx="7" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.8"/><rect x="11" y="20" width="22" height="10" rx="3" fill="#0f172a"/><circle cx="17" cy="25" r="2.4" fill="#38bdf8"/><circle cx="27" cy="25" r="2.4" fill="#38bdf8"/><line x1="22" y1="14" x2="22" y2="6" stroke="#94a3b8" stroke-width="2"/><circle cx="22" cy="5" r="3" fill="#fbbf24"/></g>';
    } else if (eq.pet === 'set_schrodinger_gato') {
      petSVG = '<g><rect x="150" y="208" width="54" height="6" rx="2.5" fill="#334155" stroke="#fbbf24" stroke-width="1.2"/><rect x="172" y="214" width="10" height="24" fill="#1e293b" stroke="#475569" stroke-width="1"/><g transform="translate(150,150)">' +
        '<rect x="6" y="36" width="42" height="22" rx="3" fill="#1c1108" stroke="#fbbf24" stroke-width="1.5"/><line x1="6" y1="43" x2="48" y2="43" stroke="#f97316" stroke-width="1.2" opacity="0.75"/>' +
        '<g class="sch-cat-super"><g transform="translate(4,-2)" opacity="0.46"><circle cx="27" cy="24" r="11.5" fill="#38bdf8"/><polygon points="17,17 19,7 25,14" fill="#38bdf8"/><polygon points="37,17 35,7 29,14" fill="#38bdf8"/></g><path d="M15 37 C15 25, 39 25, 39 37 Z" fill="#181424" stroke="#fbbf24" stroke-width="1.4"/><circle cx="27" cy="23" r="11" fill="#181424" stroke="#fbbf24" stroke-width="1.4"/><polygon points="17,16 19,6 25,13" fill="#181424" stroke="#fbbf24" stroke-width="1.3"/><polygon points="37,16 35,6 29,13" fill="#181424" stroke="#fbbf24" stroke-width="1.3"/><circle cx="23" cy="23" r="2" fill="#fde047"/><circle cx="31" cy="23" r="2" fill="#38bdf8"/><polygon points="26,26 28,26 27,28" fill="#fda4af"/><text x="27" y="2" text-anchor="middle" fill="#fde68a" font-family="monospace" font-size="10.5" font-weight="700">|ψ⟩</text></g>' +
        '<g class="sch-cat-vivo"><circle cx="27" cy="20" r="16" fill="#fde047" opacity="0.22"/><path d="M15 35 C15 21, 39 21, 39 35 Z" fill="#1e1b2e" stroke="#fde047" stroke-width="1.6"/><circle cx="27" cy="19" r="11.2" fill="#1e1b2e" stroke="#fde047" stroke-width="1.6"/><polygon points="17,12 19,2 25,9" fill="#1e1b2e" stroke="#fde047" stroke-width="1.4"/><polygon points="37,12 35,2 29,9" fill="#1e1b2e" stroke="#fde047" stroke-width="1.4"/><circle cx="23" cy="18.5" r="2.4" fill="#fde047"/><circle cx="31" cy="18.5" r="2.4" fill="#fde047"/><circle cx="23.6" cy="17.8" r="0.9" fill="#ffffff"/><circle cx="31.6" cy="17.8" r="0.9" fill="#ffffff"/><path d="M24.2 22.5 Q27 25 29.8 22.5" fill="none" stroke="#fda4af" stroke-width="1.3" stroke-linecap="round"/><path d="M42 10 L43.4 13 L46.5 14 L43.4 15 L42 18 L40.6 15 L37.5 14 L40.6 13 Z" fill="#fde047"/><text x="27" y="-3" text-anchor="middle" fill="#86efac" font-family="monospace" font-size="9.5" font-weight="800">|Vivo⟩</text></g>' +
        '<g class="sch-cat-fantasma"><ellipse cx="27" cy="14" rx="16" ry="16" fill="#38bdf8" opacity="0.22"/><ellipse cx="27" cy="-1" rx="7.5" ry="2.2" fill="none" stroke="#fde047" stroke-width="1.4"/><path d="M15 28 C15 16, 39 16, 39 28 Q35 24 31 28 Q27 24 23 28 Q19 24 15 28 Z" fill="rgba(56,189,248,0.42)" stroke="#7dd3fc" stroke-width="1.4"/><circle cx="27" cy="15" r="10.8" fill="rgba(56,189,248,0.46)" stroke="#7dd3fc" stroke-width="1.4"/><polygon points="17,8 19,-1 25,6" fill="rgba(56,189,248,0.46)" stroke="#7dd3fc" stroke-width="1.3"/><polygon points="37,8 35,-1 29,6" fill="rgba(56,189,248,0.46)" stroke="#7dd3fc" stroke-width="1.3"/><path d="M21.2 13.4 L24.6 16.8 M24.6 13.4 L21.2 16.8 M29.4 13.4 L32.8 16.8 M32.8 13.4 L29.4 16.8" stroke="#e0f2fe" stroke-width="1.5" stroke-linecap="round"/><circle cx="27" cy="19.5" r="1.4" fill="#e0f2fe" opacity="0.85"/><text x="27" y="-7" text-anchor="middle" fill="#7dd3fc" font-family="monospace" font-size="8.8" font-weight="800">|Fantasma⟩</text></g>' +
      '</g></g>';
    } else if (eq.pet === 'pet_gato_cosmico') {
      petSVG = '<g transform="translate(150,126)"><ellipse cx="26" cy="28" rx="20" ry="18" fill="#fbbf24" opacity="0.2"/><path d="M12 42 C12 24, 40 24, 40 42 Z" fill="#312e81" stroke="#fbbf24" stroke-width="1.6"/><circle cx="26" cy="22" r="13" fill="#312e81" stroke="#fbbf24" stroke-width="1.6"/><polygon points="15,15 18,4 23,12" fill="#312e81" stroke="#fbbf24" stroke-width="1.3"/><polygon points="37,15 34,4 29,12" fill="#312e81" stroke="#fbbf24" stroke-width="1.3"/><circle cx="21" cy="22" r="2.2" fill="#fde047"/><circle cx="31" cy="22" r="2.2" fill="#38bdf8"/></g>';
    } else if (eq.pet === 'set_newton_maca') {
      petSVG = '<g><path d="M178 108 L178 134" stroke="#fde68a" stroke-width="1.8" stroke-dasharray="3 3" opacity="0.75"/><polygon points="174,132 182,132 178,139" fill="#fde68a" opacity="0.85"/><text x="190" y="124" fill="#fde68a" font-family="monospace" font-size="9.5" font-weight="700" opacity="0.85">g↓</text><g transform="translate(158,138)"><circle cx="20" cy="24" r="14" fill="#dc2626" stroke="#fca5a5" stroke-width="1.4"/><path d="M20 10 Q24 4 28 6" fill="none" stroke="#713f12" stroke-width="2.4"/><ellipse cx="26" cy="10" rx="5" ry="2.6" fill="#22c55e" transform="rotate(-20 26 10)"/></g></g>';
    } else if (eq.pet === 'set_hawking_buraco') {
      petSVG = '<g transform="translate(150,122)"><ellipse cx="28" cy="28" rx="24" ry="8" fill="none" stroke="#fb923c" stroke-width="3.2" transform="rotate(-16 28 28)"/><circle cx="28" cy="28" r="12" fill="#020617" stroke="#fde68a" stroke-width="2"/><ellipse cx="28" cy="28" rx="20" ry="6" fill="none" stroke="#fbbf24" stroke-width="1.6" transform="rotate(-16 28 28)"/></g>';
    } else if (eq.pet === 'pet_proton') {
      petSVG = '<g transform="translate(154,126)"><circle cx="22" cy="22" r="19" fill="rgba(251,191,36,0.18)"/><circle cx="22" cy="22" r="16" fill="#dc2626" stroke="#fde047" stroke-width="2"/><circle cx="17" cy="19" r="2.2" fill="#fff"/><circle cx="27" cy="19" r="2.2" fill="#fff"/><path d="M17 26 Q22 30 27 26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><text x="33" y="12" fill="#fde047" font-family="monospace" font-size="11" font-weight="700">p⁺</text></g>';
    } else if (eq.pet === 'pet_drone') {
      petSVG = '<g transform="translate(148,122)"><line x1="8" y1="16" x2="48" y2="16" stroke="#94a3b8" stroke-width="2.6"/><ellipse cx="8" cy="12" rx="9" ry="2.2" fill="#bae6fd" stroke="#38bdf8" stroke-width="1.1"/><ellipse cx="48" cy="12" rx="9" ry="2.2" fill="#bae6fd" stroke="#38bdf8" stroke-width="1.1"/><rect x="16" y="14" width="24" height="14" rx="5" fill="#334155" stroke="#38bdf8" stroke-width="1.6"/><circle cx="28" cy="21" r="4.2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.3"/><circle cx="28" cy="21" r="1.8" fill="#22d3ee"/><path d="M20 28 L17 35 M36 28 L39 35" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/></g>';
    }

    // --- CAMADA 11: EXTRA (APOIADOS EM BANCADA / SUPORTE / TRIPÉ) ---
    var extraSVG = '';
    var bancadaEsq = '<g><rect x="4" y="204" width="58" height="7" rx="3" fill="#6b4423" stroke="#a16207" stroke-width="1.2"/><rect x="12" y="211" width="42" height="27" rx="2" fill="#3b2616" opacity="0.92"/><line x1="8" y1="206" x2="58" y2="206" stroke="#b47b47" stroke-width="1.2" opacity="0.7"/></g>';
    if (eq.extra === 'extra_cafe') {
      extraSVG = bancadaEsq + '<g transform="translate(14,166)"><ellipse cx="19" cy="38" rx="16" ry="3.2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"/><rect x="7" y="13" width="24" height="24" rx="4" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/><path d="M31 19 C39 19, 39 31, 31 31" fill="none" stroke="#f8fafc" stroke-width="3"/><path d="M14 9 Q12 4 16 1 M22 9 Q20 4 24 1" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/><text x="19" y="29" text-anchor="middle" fill="#14539a" font-family="monospace" font-size="9" font-weight="700">hν</text></g>';
    } else if (eq.extra === 'extra_caderno_unesp') {
      extraSVG = bancadaEsq + '<g transform="translate(12,160)"><rect x="6" y="4" width="30" height="40" rx="4" fill="#ffffff" stroke="#0095d9" stroke-width="1.8"/><rect x="3" y="8" width="5" height="32" rx="1.5" fill="#004f8c"/><rect x="7" y="30" width="28" height="13" rx="2" fill="#005a9e"/>' + logoUnespSVG(11, 10, 20, '#0095d9') + '<text x="21" y="39" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="6.2" font-weight="900" letter-spacing="0.5">UNESP</text></g>';
    } else if (eq.extra === 'extra_prisma') {
      extraSVG = '<g><rect x="14" y="200" width="40" height="6" rx="2.5" fill="#334155" stroke="#94a3b8" stroke-width="1.2"/><rect x="30" y="206" width="8" height="32" fill="#1e293b" stroke="#64748b" stroke-width="1"/><g transform="translate(12,162)"><line x1="-8" y1="24" x2="14" y2="22" stroke="#f8fafc" stroke-width="2" opacity="0.85"/><polygon points="22,6 6,38 38,38" fill="rgba(186,230,253,0.34)" stroke="#e0f2fe" stroke-width="1.8"/><line x1="30" y1="22" x2="46" y2="16" stroke="#f87171" stroke-width="2"/><line x1="32" y1="26" x2="46" y2="26" stroke="#fbbf24" stroke-width="2"/><line x1="33" y1="30" x2="46" y2="36" stroke="#38bdf8" stroke-width="2"/></g></g>';
    } else if (eq.extra === 'extra_prancheta') {
      extraSVG = '<g><rect x="14" y="208" width="38" height="8" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="1.4"/><rect x="26" y="216" width="14" height="22" fill="#0f172a" stroke="#334155" stroke-width="1"/><polygon points="20,208 46,208 50,198 16,198" fill="rgba(56,189,248,0.22)"/><g transform="translate(14,154)"><rect x="4" y="6" width="30" height="38" rx="5" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="1.8"/><path d="M10 30 L16 20 L22 25 L29 14" fill="none" stroke="#fde047" stroke-width="2"/></g></g>';
    } else if (eq.extra === 'lendario_camera') {
      extraSVG = '<g><line x1="36" y1="204" x2="20" y2="238" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/><line x1="36" y1="204" x2="36" y2="238" stroke="#64748b" stroke-width="3" stroke-linecap="round"/><line x1="36" y1="204" x2="52" y2="238" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/><rect x="29" y="200" width="14" height="6" rx="2" fill="#334155" stroke="#fbbf24" stroke-width="1.2"/><g transform="translate(8,158) scale(0.62)"><rect x="12" y="26" width="68" height="44" rx="8" fill="#1e293b" stroke="#fbbf24" stroke-width="2.4"/><path d="M28 26 L34 14 L58 14 L64 26 Z" fill="#334155" stroke="#fbbf24" stroke-width="1.8"/><rect x="18" y="19" width="10" height="7" rx="2" fill="#fbbf24"/><circle cx="70" cy="34" r="3.5" fill="#ef4444"/><circle cx="46" cy="48" r="16" fill="#0f172a" stroke="#cbd5e1" stroke-width="3"/><circle cx="46" cy="48" r="10" fill="#1d4ed8" stroke="#38bdf8" stroke-width="1.8"/><circle cx="42" cy="44" r="3" fill="#e0f2fe" opacity="0.9"/></g></g>';
    } else if (eq.extra === 'set_galileu_luneta') {
      extraSVG = '<g><line x1="34" y1="174" x2="18" y2="238" stroke="#78350f" stroke-width="3.2" stroke-linecap="round"/><line x1="34" y1="174" x2="34" y2="238" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><line x1="34" y1="174" x2="50" y2="238" stroke="#78350f" stroke-width="3.2" stroke-linecap="round"/><circle cx="34" cy="173" r="4" fill="#fbbf24" stroke="#92400e" stroke-width="1.2"/><g transform="translate(8,144) rotate(-32 28 24)"><rect x="2" y="21" width="16" height="7" rx="2" fill="#92400e" stroke="#fbbf24" stroke-width="1.2"/><rect x="17" y="19" width="20" height="11" rx="2" fill="#b45309" stroke="#fde68a" stroke-width="1.3"/><rect x="36" y="16.5" width="22" height="16" rx="2.5" fill="#78350f" stroke="#fbbf24" stroke-width="1.4"/><rect x="16" y="18.5" width="3" height="12" fill="#fbbf24"/><rect x="35" y="16" width="3.5" height="17" fill="#fbbf24"/><ellipse cx="58" cy="24.5" rx="3.5" ry="7.5" fill="#38bdf8" stroke="#fde68a" stroke-width="1.3"/><line x1="57" y1="20" x2="57" y2="23" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></g><circle cx="62" cy="144" r="2" fill="#fde047"/><circle cx="52" cy="136" r="1.5" fill="#7dd3fc"/></g>';
    } else if (eq.extra === 'extra_calculadora') {
      extraSVG = bancadaEsq + '<g transform="translate(15,162)"><rect x="4" y="4" width="28" height="38" rx="4" fill="#334155" stroke="#94a3b8" stroke-width="1.6"/><rect x="8" y="8" width="20" height="9" rx="2" fill="#bbf7d0" stroke="#15803d" stroke-width="1"/><text x="26" y="15" text-anchor="end" fill="#14532d" font-family="monospace" font-size="6.2" font-weight="700">3.14</text><g fill="#cbd5e1"><rect x="8" y="21" width="5" height="4" rx="1"/><rect x="15.5" y="21" width="5" height="4" rx="1"/><rect x="23" y="21" width="5" height="4" rx="1"/><rect x="8" y="27.5" width="5" height="4" rx="1"/><rect x="15.5" y="27.5" width="5" height="4" rx="1"/><rect x="23" y="27.5" width="5" height="4" rx="1"/><rect x="8" y="34" width="5" height="4" rx="1"/><rect x="15.5" y="34" width="5" height="4" rx="1"/></g><rect x="23" y="34" width="5" height="4" rx="1" fill="#f97316"/></g>';
    } else if (eq.extra === 'extra_globo_plasma') {
      extraSVG = bancadaEsq + '<g transform="translate(10,154)"><path d="M12 50 L36 50 L32 41 L16 41 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="1.4"/><circle cx="24" cy="24" r="19" fill="rgba(30,27,75,0.78)" stroke="#c084fc" stroke-width="1.8"/><circle cx="24" cy="24" r="5" fill="#e879f9"/><path d="M24 24 L12 14 M24 24 L37 16 M24 24 L13 34 M24 24 L35 34 M24 24 L24 7" stroke="#f0abfc" stroke-width="1.5" stroke-linecap="round"/><path d="M13 15 Q17 10 24 10" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.6" stroke-linecap="round"/></g>';
    }

    var cabeloBackRender = (chapeuCob && chapeuCob.clipBack && cabeloBack)
      ? '<g clip-path="url(#pfChapeuClip_' + u + ')">' + cabeloBack + '</g>'
      : cabeloBack;
    var cabeloFrontRender = (chapeuCob && cabeloFront)
      ? '<g clip-path="url(#pfChapeuClip_' + u + ')">' + cabeloFront + '</g>'
      : cabeloFront;
    var chapeuRender = (ehAdornoCabeca && adornoDy !== 0 && chapeuSVG)
      ? '<g transform="translate(0,' + adornoDy + ')">' + chapeuSVG + '</g>'
      : ((chapeuCob ? chapeuCob.sombra : '') + chapeuSVG);

    return (
      '<svg ' + svgAttrsBase + ' role="img" aria-label="Professor Fóton personalizado">' +
        '<defs>' +
          '<linearGradient id="pfJaleco_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f1efe9"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>' +
          '<linearGradient id="pfPele_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + pele.top + '"/><stop offset="70%" stop-color="' + pele.mid + '"/><stop offset="100%" stop-color="' + pele.bot + '"/></linearGradient>' +
          '<linearGradient id="pfCabFront_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + corCab.light + '"/><stop offset="34%" stop-color="' + corCab.base + '"/><stop offset="100%" stop-color="' + corCab.base + '"/></linearGradient>' +
          '<linearGradient id="pfCabBack_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + corCab.base + '"/><stop offset="58%" stop-color="' + corCab.dark + '"/><stop offset="100%" stop-color="' + corCab.dark + '"/></linearGradient>' +
          '<linearGradient id="pfBarbaGrad_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + corBar.base + '"/><stop offset="65%" stop-color="' + corBar.base + '"/><stop offset="100%" stop-color="' + corBar.dark + '"/></linearGradient>' +
          '<pattern id="pfBonePad_' + u + '" width="22" height="22" patternUnits="userSpaceOnUse" x="66" y="40"><rect width="22" height="22" fill="#f4c41c"/><rect width="11" height="11" fill="#d62828"/><rect x="11" y="11" width="11" height="11" fill="#d62828"/></pattern>' +
          '<clipPath id="pfBoneClip_' + u + '"><path d="M64 90 C64 66, 74 46, 96 42 C106 40, 114 40, 124 42 C146 46, 156 66, 156 90 Q110 77 64 90 Z"/></clipPath>' +
          (chapeuCob ? '<clipPath id="pfChapeuClip_' + u + '"><path d="' + chapeuCob.clip + '"/></clipPath>' : '') +
        '</defs>' +
        efeitoBack +
        costasSVG +
        capaceteBack +
        cabeloBackRender +
        roupaSVG +
        costasFront +
        pescocoSVG +
        '<rect x="97" y="152" width="26" height="24" rx="10" fill="' + pele.neck + '"/>' +
        pescocoFrontSVG +
        '<ellipse cx="67" cy="120" rx="6.5" ry="10" fill="' + pele.ear + '"/>' +
        '<ellipse cx="153" cy="120" rx="6.5" ry="10" fill="' + pele.ear + '"/>' +
        '<path d="' + rostoPath + '" fill="url(#pfPele_' + u + ')"/>' +
        costeletas +
        maqSVG +
        suorPreocupado +
        sobr +
        olhos +
        cilios +
        '<path d="M110 119 L108 130 Q110 134 114 131" fill="none" stroke="' + pele.nose + '" stroke-width="2.6" stroke-linecap="round"/>' +
        barbaRender +
        boca +
        bigodeRender +
        oculosSVG +
        cabeloFrontRender +
        chapeuRender +
        petSVG +
        extraSVG +
        efeitoFront +
      '</svg>'
    );
  }

  /* ==========================================================================
     6. ESTADO & PERSISTÊNCIA (SINCRONIZADO COM lab_minigames_v1)
     ========================================================================== */
  var STORAGE_KEY = 'lab_minigames_v1';

  var EQUIPADOS_PADRAO = {
    cabelo: 'cabelo_calvo',
    chapeu: 'bone_classico',
    oculos: 'oculos_classico',
    olhos: null,
    barba: null,
    maquiagem: null,
    pescoco: 'gravata_borboleta',
    roupa: 'jaleco_classico',
    costas: null,
    efeito: null,
    pet: null,
    extra: null
  };

  var ITENS_INICIAIS = [
    'bone_classico',
    'cabelo_calvo',
    'cabelo_fem_padrao',
    'oculos_classico',
    'gravata_borboleta',
    'jaleco_classico'
  ];

  function lerVisualSalvo() {
    var padrao = {
      equipados: Object.assign({}, EQUIPADOS_PADRAO),
      perfil: 'classico',
      pele: 'tom_2',
      corCabelo: 'castanho',
      corSobrancelha: 'castanho_esc',
      corBarba: 'castanho_esc',
      expressao: 'neutro'
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return padrao;
      var parsed = JSON.parse(raw) || {};
      var lj = parsed.loja;
      if (!lj || typeof lj !== 'object') return padrao;
      var eq = Object.assign({}, EQUIPADOS_PADRAO);
      if (lj.equipados && typeof lj.equipados === 'object') {
        Object.keys(EQUIPADOS_PADRAO).forEach(function (k) {
          if (k in lj.equipados) eq[k] = lj.equipados[k];
        });
      }
      var peleKey = PELE_MIGRA[lj.pele] || lj.pele;
      return {
        equipados: eq,
        perfil: lj.perfil || 'classico',
        pele: (peleKey && TONS_PELE[peleKey]) ? peleKey : 'tom_2',
        corCabelo: (lj.corCabelo && CORES_CABELO[lj.corCabelo]) ? lj.corCabelo : 'castanho',
        corSobrancelha: (lj.corSobrancelha && CORES_CABELO[lj.corSobrancelha]) ? lj.corSobrancelha : 'castanho_esc',
        corBarba: (lj.corBarba && CORES_CABELO[lj.corBarba]) ? lj.corBarba : 'castanho_esc',
        expressao: lj.expressao || 'neutro'
      };
    } catch (e) {
      return padrao;
    }
  }

  function renderDoUsuario(expressao, tamanho, opcoes) {
    var cfg = lerVisualSalvo();
    if (expressao) cfg.expressao = expressao;
    if (opcoes && typeof opcoes === 'object') {
      if (opcoes.quadrado) cfg.quadrado = true;
    }
    return renderProfessorFoton(cfg, tamanho || 66);
  }

  function notificarAlteracao(detalhe) {
    try {
      global.dispatchEvent(new CustomEvent('lab-visual-foton-alterado', { detail: detalhe || lerVisualSalvo() }));
    } catch (e) {}
  }

  // Skin Secreta: Prof. Fóton Quântico / Espectral (desbloqueada ao derrotar A Catástrofe do Ultravioleta)
  var SKIN_QUANTICA_EQUIPADOS = {
    cabelo: 'skin_quantico_cabelo',
    chapeu: null,
    oculos: 'skin_quantico_visor',
    olhos: null,
    barba: null,
    maquiagem: null,
    pescoco: null,
    roupa: 'skin_quantico_traje',
    costas: null,
    efeito: 'skin_quantico_aura',
    pet: 'skin_quantico_orbe',
    extra: null
  };

  function estaSkinQuanticaDesbloqueada() {
    try {
      var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
      return Boolean((parsed.bossCatastrofe && parsed.bossCatastrofe.venceu) || (parsed.loja && parsed.loja.skinQuanticaDesbloqueada));
    } catch (e) {
      return false;
    }
  }

  function estaSkinQuanticaEquipada(eqOpt) {
    var eq = eqOpt || lerVisualSalvo().equipados || {};
    return eq.roupa === 'skin_quantico_traje' && eq.efeito === 'skin_quantico_aura';
  }

  function equiparSkinQuantica(opcoes) {
    try {
      var opts = opcoes || {};
      var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
      if (!parsed.loja || typeof parsed.loja !== 'object') parsed.loja = {};
      if (!Array.isArray(parsed.loja.itensComprados)) parsed.loja.itensComprados = ITENS_INICIAIS.slice();
      parsed.loja.equipados = Object.assign({}, SKIN_QUANTICA_EQUIPADOS);
      if (opts.marcarDesbloqueada !== false) {
        parsed.loja.skinQuanticaDesbloqueada = true;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      if (global.LabPerfil && typeof global.LabPerfil.salvarSnapshotAtual === 'function') {
        global.LabPerfil.salvarSnapshotAtual();
      }
      notificarAlteracao(parsed.loja);
      return true;
    } catch (e) {
      return false;
    }
  }

  function renderSkinQuantica(expressao, tamanho, opcoes) {
    var cfg = {
      equipados: Object.assign({}, SKIN_QUANTICA_EQUIPADOS),
      perfil: 'classico',
      expressao: expressao || 'eureka'
    };
    if (opcoes && opcoes.quadrado) cfg.quadrado = true;
    return renderProfessorFoton(cfg, tamanho || 172);
  }

  global.FotonVisual = {
    STORAGE_KEY: STORAGE_KEY,
    RAR_LABEL: RAR_LABEL,
    SLOT_LABEL: SLOT_LABEL,
    ACESSORIOS: ACESSORIOS,
    CONJUNTOS: CONJUNTOS,
    PRECO_AVULSO_RAR: PRECO_AVULSO_RAR,
    PRECO_CONJUNTO_RAR: PRECO_CONJUNTO_RAR,
    TODOS_ITENS: TODOS_ITENS,
    TONS_PELE: TONS_PELE,
    PELE_MIGRA: PELE_MIGRA,
    CORES_CABELO: CORES_CABELO,
    EQUIPADOS_PADRAO: EQUIPADOS_PADRAO,
    ITENS_INICIAIS: ITENS_INICIAIS,
    SKIN_QUANTICA_EQUIPADOS: SKIN_QUANTICA_EQUIPADOS,
    estrelaSVG: estrelaSVG,
    logoUnespSVG: logoUnespSVG,
    iconeAcessorioSVG: iconeAcessorioSVG,
    renderProfessorFoton: renderProfessorFoton,
    lerVisualSalvo: lerVisualSalvo,
    renderDoUsuario: renderDoUsuario,
    notificarAlteracao: notificarAlteracao,
    estaSkinQuanticaDesbloqueada: estaSkinQuanticaDesbloqueada,
    estaSkinQuanticaEquipada: estaSkinQuanticaEquipada,
    equiparSkinQuantica: equiparSkinQuantica,
    renderSkinQuantica: renderSkinQuantica
  };
})(window);