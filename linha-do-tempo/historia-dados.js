/**
 * historia-dados.js
 * Fonte única de verdade da Linha do Tempo Histórica do
 * Laboratório Virtual de Estrutura da Matéria (FCT-Unesp).
 *
 * Para editar textos, datas, links ou adicionar um novo experimento,
 * basta alterar os objetos da lista LAB_HISTORIA_EXPERIMENTOS abaixo.
 */
(function (global) {
  "use strict";

  var LAB_HISTORIA_EXPERIMENTOS = [
    {
      id: "cubo-de-leslie",
      ano: 1804,
      anoRotulo: "1804 · 1859",
      tituloCurto: "Cubo de Leslie",
      titulo: "Confirmando as Leis da Radiação com o Cubo de Leslie",
      destaqueTitulo: "Cubo de Leslie",
      categoria: "Radiação Térmica",
      cor: "#fb923c",
      corClara: "#c2410c",
      equacao: "ε = α",
      pesquisador: "John Leslie & Gustav Kirchhoff",
      pesquisadorPeriodo: "Leslie (1766–1832) · Kirchhoff (1824–1887)",
      pesquisadorLocal: "Edimburgo (Escócia) e Heidelberg (Alemanha)",
      iniciais: "JL",
      pesquisadores: [
        { nome: "John Leslie", periodo: "1766–1832", local: "Edimburgo (Escócia)", conjuntoId: "leslie" },
        { nome: "Gustav Kirchhoff", periodo: "1824–1887", local: "Heidelberg (Alemanha)", conjuntoId: "kirchhoff" }
      ],
      nobel: null,
      resumoCurto: "Mostrou que o acabamento da superfície controla a radiação térmica emitida, abrindo caminho para o conceito de corpo negro.",
      pesquisadorBio: "No início do século XIX, o físico e matemático escocês John Leslie investigava como o calor se propaga à distância sem contato direto. Em 1804, ele publicou o tratado 'An Experimental Inquiry into the Nature and Propagation of Heat', desafiando a visão da época de que apenas a temperatura determinaria quanto calor um corpo irradia. Meio século depois, em 1859, o físico alemão Gustav Kirchhoff retomou essas observações experimentais para formular uma lei universal da radiação térmica.",
      oQueRevolucionou: "Com um cubo metálico oco preenchido com água quente e quatro faces distintas (preta, branca, metálica fosca e metálica polida), Leslie demonstrou que superfícies polidas irradiam muito menos calor do que superfícies foscas ou pintadas, mesmo estando exatamente à mesma temperatura. Kirchhoff transformou essa descoberta na Lei da Radiação (ε = α): em equilíbrio térmico, todo bom absorvedor é também um bom emissor. Esse passo criou o conceito ideal de 'corpo negro', que décadas mais tarde levaria Max Planck à Física Quântica.",
      porQueEstudamos: "Na bancada da FCT-Unesp, o Cubo de Leslie permite medir diretamente com uma termopilha de Moll como a emissividade depende do material e do acabamento da superfície, além de verificar a dependência com T⁴. Esse mesmo princípio explica desde garrafas térmicas espelhadas e mantas térmicas de satélites até câmeras termográficas usadas na medicina e na engenharia.",
      curiosidade: "Na faixa do infravermelho térmico (em torno de 7 μm), as faces pintadas de preto e de branco emitem radiação de forma quase idêntica! A cor que enxergamos só diferencia o comportamento na região da luz visível.",
      linksLab: {
        experimentoUrl: "experimentos.html?id=cubo-de-leslie",
        simuladorUrl: "simulações e jogos/cubo-de-leslie/index.html",
        jogoUrl: null,
        mundoNumero: 8,
        rodada: 3
      },
      fontes: [
        {
          tipo: "Enciclopédia",
          titulo: "Leslie cube (Wikipedia EN)",
          descricao: "Histórico do aparato original de 1804, emissividade das faces e demonstração experimental.",
          url: "https://en.wikipedia.org/wiki/Leslie_cube"
        },
        {
          tipo: "Biografia",
          titulo: "Sir John Leslie (Wikipedia EN)",
          descricao: "Vida, obras e contribuições de John Leslie para a termologia e a instrumentação científica.",
          url: "https://en.wikipedia.org/wiki/John_Leslie_(physicist)"
        },
        {
          tipo: "Lei Física",
          titulo: "Kirchhoff's law of thermal radiation (Wikipedia EN)",
          descricao: "Formulação de 1859 que conecta emissividade, absortividade e a definição de corpo negro.",
          url: "https://en.wikipedia.org/wiki/Kirchhoff%27s_law_of_thermal_radiation"
        },
        {
          tipo: "Bibliografia",
          titulo: "Eisberg, R. & Resnick, R.: Física Quântica (Cap. 1)",
          descricao: "Capítulo introdutório sobre radiação térmica, cavidades de corpo negro e a ponte para a quantização.",
          url: null
        }
      ]
    },
    {
      id: "lei-stefan-boltzmann",
      ano: 1879,
      anoRotulo: "1879 · 1884",
      tituloCurto: "Stefan-Boltzmann",
      titulo: "Lei de Stefan-Boltzmann",
      destaqueTitulo: "Stefan-Boltzmann",
      categoria: "Radiação Térmica",
      cor: "#fb923c",
      corClara: "#c2410c",
      equacao: "M = σT⁴",
      pesquisador: "Josef Stefan & Ludwig Boltzmann",
      pesquisadorPeriodo: "Stefan (1835–1893) · Boltzmann (1844–1906)",
      pesquisadorLocal: "Viena e Graz (Áustria)",
      iniciais: "SB",
      pesquisadores: [
        { nome: "Josef Stefan", periodo: "1835–1893", local: "Viena (Áustria)", conjuntoId: "stefan" },
        { nome: "Ludwig Boltzmann", periodo: "1844–1906", local: "Graz e Viena (Áustria)", conjuntoId: "boltzmann" }
      ],
      nobel: null,
      resumoCurto: "Estabeleceu que a potência irradiada por um corpo negro cresce com a quarta potência da temperatura absoluta (T⁴).",
      pesquisadorBio: "Josef Stefan foi um físico austro-esloveno renomado por sua habilidade de extrair leis limpas de dados experimentais complexos. Em 1879, reanalisando medidas de resfriamento de fios de platina feitas por Dulong e Petit, ele percebeu uma regularidade matemática surpreendente. Cinco anos depois, seu ex-aluno Ludwig Boltzmann, um dos pais da mecânica estatística, demonstrou teoricamente essa lei tratando a radiação dentro de uma cavidade como um gás eletromagnético submetido a um ciclo termodinâmico.",
      oQueRevolucionou: "A relação M = σT⁴ unificou pela primeira vez a termodinâmica clássica com a teoria eletromagnética de Maxwell, prevendo com precisão como a energia irradiada dispara quando a temperatura aumenta. Pouco depois, tentar explicar não apenas a energia total, mas também a distribuição dessa energia por comprimento de onda, levou à chamada 'catástrofe do ultravioleta' e à revolução quântica de 1900.",
      porQueEstudamos: "No laboratório, você testa o fluxo radiativo líquido M' = σ(T⁴ − T₀⁴) em um forno de corpo negro com termopilha de Moll e investiga como uma janela de vidro bloqueia o infravermelho (o mesmo mecanismo do efeito estufa). Na astronomia e na engenharia, essa lei é a ferramenta básica para medir a temperatura superficial de estrelas e dimensionar sistemas térmicos.",
      curiosidade: "Se a temperatura absoluta de um corpo negro dobra, a energia irradiada por ele não apenas dobra: ela aumenta 16 vezes (2⁴ = 16)! Usando sua lei em 1879, Stefan estimou a temperatura da superfície do Sol em 5.700 K, quase idêntica ao valor moderno.",
      linksLab: {
        experimentoUrl: "experimentos.html?id=lei-stefan-boltzmann",
        simuladorUrl: "simulações e jogos/stefan-boltzmann/index.html",
        jogoUrl: "simulações e jogos/stefan-boltzmann/jogo.html",
        mundoNumero: 6,
        rodada: 2
      },
      fontes: [
        {
          tipo: "Lei Física",
          titulo: "Stefan-Boltzmann law (Wikipedia EN)",
          descricao: "Dedução termodinâmica de Boltzmann, constante σ e aplicações em astrofísica.",
          url: "https://en.wikipedia.org/wiki/Stefan-Boltzmann_law"
        },
        {
          tipo: "Biografia",
          titulo: "Ludwig Boltzmann (Wikipedia EN)",
          descricao: "Trajetória do físico austríaco que conectou entropia, estatística e radiação térmica.",
          url: "https://en.wikipedia.org/wiki/Ludwig_Boltzmann"
        },
        {
          tipo: "Biografia",
          titulo: "Josef Stefan (Wikipedia EN)",
          descricao: "Trabalho experimental de 1879 e estimativa pioneira da temperatura solar.",
          url: "https://en.wikipedia.org/wiki/Josef_Stefan"
        },
        {
          tipo: "Bibliografia",
          titulo: "Tipler, P. A. & Llewellyn, R. A.: Física Moderna (Cap. 3)",
          descricao: "Discussão completa sobre radiação de corpo negro, lei de Stefan-Boltzmann e lei de Wien.",
          url: null
        }
      ]
    },
    {
      id: "interferometro-michelson",
      ano: 1881,
      anoRotulo: "1881 · 1887",
      tituloCurto: "Michelson",
      titulo: "Interferômetro de Michelson",
      destaqueTitulo: "Michelson",
      categoria: "Óptica",
      cor: "#f43f5e",
      corClara: "#be123c",
      equacao: "2Δd = mλ",
      pesquisador: "Albert A. Michelson & Edward Morley",
      pesquisadorPeriodo: "Michelson (1852–1931) · Morley (1838–1923)",
      pesquisadorLocal: "Potsdam (Alemanha) e Cleveland (EUA)",
      iniciais: "AM",
      pesquisadores: [
        { nome: "Albert A. Michelson", periodo: "1852–1931", local: "Potsdam (Alemanha) e Cleveland (EUA)", conjuntoId: "michelson" },
        { nome: "Edward Morley", periodo: "1838–1923", local: "Cleveland (EUA)", conjuntoId: "morley" }
      ],
      nobel: {
        ano: 1907,
        area: "Física",
        laureado: "Albert Abraham Michelson",
        motivacao: "Por seus instrumentos ópticos de precisão e pelas investigações espectroscópicas e metrológicas realizadas com o auxílio deles.",
        url: "https://www.nobelprize.org/prizes/physics/1907/michelson/facts/"
      },
      resumoCurto: "Criou a interferometria de precisão, derrubou a hipótese do éter e pavimentou o caminho para a Relatividade Restrita.",
      pesquisadorBio: "Nascido na Prússia e criado nos Estados Unidos, Albert A. Michelson dedicou a carreira a medir a luz com precisão sem precedentes. Em 1881, construiu o primeiro interferômetro para testar se a Terra se movia através do suposto 'éter luminífero'. Em 1887, ao lado do químico Edward Morley, montou uma versão ultrassensível sobre um bloco de arenito flutuando em mercúrio.",
      oQueRevolucionou: "Dividindo um feixe de luz em dois caminhos perpendiculares e recombinando-os para formar franjas de interferência, o instrumento detectava deslocamentos menores que um comprimento de onda. O famoso resultado nulo de 1887 mostrou que a velocidade da luz é a mesma em todas as direções, derrubando o éter e fornecendo a base empírica para a Teoria da Relatividade Restrita de Einstein (1905).",
      porQueEstudamos: "Na bancada virtual com laser He-Ne, o aluno conta franjas passando enquanto desloca o espelho com um micrômetro de engrenagem redutora, medindo comprimentos de onda na casa dos nanômetros. Essa mesma arquitetura de interferômetro de Michelson é o coração dos observatórios LIGO e Virgo, que detectaram ondas gravitacionais pela primeira vez em 2015.",
      curiosidade: "Albert Michelson foi o primeiro cientista norte-americano a receber um Prêmio Nobel em ciências (Física, 1907). Seu instrumento era tão preciso que chegou a ser usado para redefinir o metro padrão em termos do comprimento de onda da luz.",
      linksLab: {
        experimentoUrl: "experimentos.html?id=interferometro-michelson",
        simuladorUrl: "simulações e jogos/michelson/index.html",
        jogoUrl: null,
        mundoNumero: 5,
        rodada: 2
      },
      fontes: [
        {
          tipo: "Prêmio Nobel",
          titulo: "NobelPrize.org: Albert A. Michelson (1907)",
          descricao: "Página oficial da Fundação Nobel com biografia, motivação do prêmio e palestra Nobel.",
          url: "https://www.nobelprize.org/prizes/physics/1907/michelson/facts/"
        },
        {
          tipo: "Instrumento",
          titulo: "Michelson interferometer (Wikipedia EN)",
          descricao: "Princípio óptico, divisor de feixe, formação de franjas e aplicações modernas no LIGO.",
          url: "https://en.wikipedia.org/wiki/Michelson_interferometer"
        },
        {
          tipo: "Experimento",
          titulo: "Michelson-Morley experiment (Wikipedia EN)",
          descricao: "Detalhes históricos do experimento de 1887 e seu papel na Relatividade Restrita.",
          url: "https://en.wikipedia.org/wiki/Michelson-Morley_experiment"
        },
        {
          tipo: "Bibliografia",
          titulo: "Halliday, Resnick & Walker: Fundamentos de Física (Vol. 4, Óptica)",
          descricao: "Seção dedicada à interferência luminosa e ao interferômetro de Michelson.",
          url: null
        }
      ]
    },
    {
      id: "deflexao-eletrons-campos",
      ano: 1897,
      anoRotulo: "1897",
      tituloCurto: "Tubo de Thomson",
      titulo: "Investigando a Deflexão de Elétrons em Campos Elétricos e Magnéticos",
      destaqueTitulo: "Deflexão de Elétrons",
      categoria: "Elétron",
      cor: "#38bdf8",
      corClara: "#0369a1",
      equacao: "F = q(E + v × B)",
      pesquisador: "Joseph John (J. J.) Thomson",
      pesquisadorPeriodo: "1856–1940",
      pesquisadorLocal: "Laboratório Cavendish · Cambridge (Reino Unido)",
      iniciais: "JT",
      pesquisadores: [
        { nome: "Joseph John (J. J.) Thomson", periodo: "1856–1940", local: "Laboratório Cavendish · Cambridge (Reino Unido)", conjuntoId: "thomson" }
      ],
      nobel: {
        ano: 1906,
        area: "Física",
        laureado: "Joseph John Thomson",
        motivacao: "Em reconhecimento aos grandes méritos de suas investigações teóricas e experimentais sobre a condução da eletricidade por gases.",
        url: "https://www.nobelprize.org/prizes/physics/1906/thomson/facts/"
      },
      resumoCurto: "Provou que os raios catódicos são partículas negativas muito menores que o átomo, inaugurando a descoberta do elétron.",
      pesquisadorBio: "Diretor do lendário Laboratório Cavendish em Cambridge aos 28 anos, J. J. Thomson liderava investigações sobre descargas elétricas em gases rarefeitos. Na década de 1890, havia um grande embate científico: físicos alemães defendiam que os raios catódicos eram ondas no éter, enquanto físicos britânicos suspeitavam que fossem partículas carregadas.",
      oQueRevolucionou: "Alcançando vácuo muito superior ao de tentativas anteriores, Thomson conseguiu desviar o feixe catódico tanto com placas elétricas (gerando uma parábola) quanto com bobinas magnéticas (gerando um arco circular). Ao medir o desvio e encontrar uma razão carga/massa cerca de 1.800 vezes maior que a do íon de hidrogênio, ele derrubou o dogma milenar do átomo indivisível e descobriu a primeira partícula subatômica: o elétron.",
      porQueEstudamos: "Na Rodada 1 da FCT-Unesp, este experimento mostra visualmente a força de Lorentz atuando sobre um feixe real em tempo real. Dominar como campos elétricos e magnéticos curvam trajetórias é a base de tubos de imagem, osciloscópios, microscópios eletrônicos e dos grandes aceleradores de partículas como o LHC.",
      curiosidade: "J. J. Thomson chamava as novas partículas de 'corpúsculos' e demorou anos para adotar o nome 'elétron'. Ele também orientou oito futuros ganhadores do Prêmio Nobel, incluindo seu próprio filho, George Paget Thomson!",
      linksLab: {
        experimentoUrl: "experimentos.html?id=deflexao-eletrons-campos",
        simuladorUrl: "simulações e jogos/thomson/thomson.html",
        jogoUrl: "simulações e jogos/thomson/jogo.html",
        mundoNumero: 1,
        rodada: 1
      },
      fontes: [
        {
          tipo: "Prêmio Nobel",
          titulo: "NobelPrize.org: J. J. Thomson (1906)",
          descricao: "Biografia oficial, citação do Nobel e contexto histórico da descoberta do elétron.",
          url: "https://www.nobelprize.org/prizes/physics/1906/thomson/facts/"
        },
        {
          tipo: "Biografia",
          titulo: "J. J. Thomson (Wikipedia EN)",
          descricao: "Os três experimentos de 1897 com raios catódicos e o modelo atômico de Thomson.",
          url: "https://en.wikipedia.org/wiki/J._J._Thomson"
        },
        {
          tipo: "Instrumento",
          titulo: "Cathode-ray tube (Wikipedia EN)",
          descricao: "Funcionamento do canhão de elétrons, placas defletoras e tela fluorescente.",
          url: "https://en.wikipedia.org/wiki/Cathode-ray_tube"
        },
        {
          tipo: "Bibliografia",
          titulo: "Tipler, P. A. & Llewellyn, R. A.: Física Moderna (Cap. 3 e 4)",
          descricao: "Análise quantitativa da descoberta do elétron e da razão carga/massa.",
          url: null
        }
      ]
    },
    {
      id: "carga-especifica-eletron",
      ano: 1897,
      anoRotulo: "1897 · Helmholtz",
      tituloCurto: "Razão e/m",
      titulo: "Determinação da Carga Específica do Elétron",
      destaqueTitulo: "Carga Específica do Elétron",
      categoria: "Elétron",
      cor: "#38bdf8",
      corClara: "#0369a1",
      equacao: "e/m = 2U / (rB)²",
      pesquisador: "J. J. Thomson & Hermann von Helmholtz",
      pesquisadorPeriodo: "Thomson (1856–1940) · Helmholtz (1821–1894)",
      pesquisadorLocal: "Cambridge (Reino Unido) e Berlim (Alemanha)",
      iniciais: "e/m",
      pesquisadores: [
        { nome: "J. J. Thomson", periodo: "1856–1940", local: "Cambridge (Reino Unido)", conjuntoId: "thomson" },
        { nome: "Hermann von Helmholtz", periodo: "1821–1894", local: "Berlim (Alemanha)", conjuntoId: "helmholtz" }
      ],
      nobel: {
        ano: 1906,
        area: "Física",
        laureado: "Joseph John Thomson",
        motivacao: "Em reconhecimento aos grandes méritos de suas investigações teóricas e experimentais sobre a condução da eletricidade por gases.",
        url: "https://www.nobelprize.org/prizes/physics/1906/thomson/facts/"
      },
      resumoCurto: "Demonstrou que e/m é constante para qualquer material, provando que o elétron é um bloco universal de toda a matéria.",
      pesquisadorBio: "Após identificar os corpúsculos negativos nos raios catódicos, Thomson precisava responder a uma pergunta crucial: essas partículas mudavam conforme o metal do cátodo ou o gás dentro do tubo? Para medir com precisão a razão carga/massa (e/m), a física experimental combinou a aceleração eletrostática com o campo magnético altamente uniforme produzido pelas bobinas criadas por Hermann von Helmholtz.",
      oQueRevolucionou: "Independentemente do metal usado no cátodo ou do gás residual no bulbo, a razão e/m dava sempre o mesmo valor (cerca de 1,76 × 10¹¹ C/kg). Isso provou que o elétron não era um fragmento químico específico de um elemento, mas sim um constituinte universal presente em todos os átomos do universo.",
      porQueEstudamos: "No tubo de feixe fino da bancada virtual, colisões dos elétrons com traços de gás iluminam uma órbita circular brilhante. Ao variar a tensão U e a corrente I nas bobinas de Helmholtz e linearizar os dados, o estudante vivencia como físicos medem propriedades de partículas invisíveis sem nunca colocá-las em uma balança.",
      curiosidade: "O filho de J. J. Thomson, George Paget Thomson, ganhou o Prêmio Nobel de Física em 1937 por provar que o elétron sofre difração como uma onda. Como costuma se brincar na Física: o pai ganhou o Nobel provando que o elétron é partícula, e o filho provando que é onda!",
      linksLab: {
        experimentoUrl: "experimentos.html?id=carga-especifica-eletron",
        simuladorUrl: "simulações e jogos/carga especifica do eletron/index.html",
        jogoUrl: "simulações e jogos/carga especifica do eletron/jogo.html",
        mundoNumero: 2,
        rodada: 1
      },
      fontes: [
        {
          tipo: "Prêmio Nobel",
          titulo: "NobelPrize.org: J. J. Thomson (1906)",
          descricao: "Palestra Nobel 'Carriers of Negative Electricity' e detalhes das medições de e/m.",
          url: "https://www.nobelprize.org/prizes/physics/1906/thomson/facts/"
        },
        {
          tipo: "Conceito",
          titulo: "Mass-to-charge ratio (Wikipedia EN)",
          descricao: "Importância histórica da razão e/m na física atômica e na espectrometria de massa.",
          url: "https://en.wikipedia.org/wiki/Mass-to-charge_ratio"
        },
        {
          tipo: "Instrumento",
          titulo: "Helmholtz coil (Wikipedia EN)",
          descricao: "Geometria das bobinas de Helmholtz e cálculo do campo magnético uniforme no centro.",
          url: "https://en.wikipedia.org/wiki/Helmholtz_coil"
        },
        {
          tipo: "Bibliografia",
          titulo: "Nussenzveig, H. M.: Curso de Física Básica (Vol. 3 e 4)",
          descricao: "Movimento de cargas em campos magnéticos uniformes e descoberta do elétron.",
          url: null
        }
      ]
    },
    {
      id: "filtro-wien-carga-especifica",
      ano: 1898,
      anoRotulo: "1898",
      tituloCurto: "Filtro de Wien",
      titulo: "Filtro de Wien para Determinar a Carga Específica do Elétron",
      destaqueTitulo: "Filtro de Wien",
      categoria: "Elétron",
      cor: "#38bdf8",
      corClara: "#0369a1",
      equacao: "v = E / B",
      pesquisador: "Wilhelm Wien",
      pesquisadorPeriodo: "1864–1928",
      pesquisadorLocal: "Aachen e Würzburg (Alemanha)",
      iniciais: "WW",
      pesquisadores: [
        { nome: "Wilhelm Wien", periodo: "1864–1928", local: "Aachen e Würzburg (Alemanha)", conjuntoId: "wien" }
      ],
      nobel: {
        ano: 1911,
        area: "Física",
        laureado: "Wilhelm Wien",
        motivacao: "Por suas descobertas sobre as leis que governam a radiação do calor.",
        url: "https://www.nobelprize.org/prizes/physics/1911/wien/facts/"
      },
      resumoCurto: "Usou campos elétrico e magnético cruzados para selecionar partículas de velocidade exata sem desvio no feixe.",
      pesquisadorBio: "Físico alemão versátil que transitava com igual maestria entre a teoria e o laboratório, Wilhelm Wien estudou tanto a radiação de corpo negro (onde formulou a célebre Lei do Deslocamento de Wien) quanto os feixes de partículas carregadas em tubos de descarga. Em 1898, ao analisar raios anódicos (íons positivos), enfrentou o problema de medir feixes com múltiplas velocidades misturadas.",
      oQueRevolucionou: "Wien concebeu uma solução de elegância geométrica rara: cruzar um campo elétrico E e um campo magnético B perpendicularmente de modo que exerçam forças opostas sobre a partícula. Apenas partículas cuja velocidade satisfaz exatamente v = E/B atravessam o tubo em linha reta sem desvio. Combinando esse seletor com a tensão de aceleração, mede-se e/m diretamente por condição de equilíbrio nulo.",
      porQueEstudamos: "Na Rodada 2, o Filtro de Wien complementa o experimento das bobinas de Helmholtz mostrando um método de 'medida de zero' (compensação de forças), muito menos sujeito a distorções geométricas. Hoje, filtros de Wien são peças essenciais em espectrômetros de massa, aceleradores e microscópios eletrônicos de alta resolução.",
      curiosidade: "Wien recebeu o Prêmio Nobel de Física de 1911 não pelo filtro de velocidades, mas por suas leis sobre a radiação térmica. Ainda assim, seu filtro de 1898 foi o primeiro dispositivo capaz de separar íons positivos pela razão massa/carga, antecipando a espectrometria de massa!",
      linksLab: {
        experimentoUrl: "experimentos.html?id=filtro-wien-carga-especifica",
        simuladorUrl: "simulações e jogos/filtro-wien/index.html",
        jogoUrl: "simulações e jogos/filtro-wien/jogo.html",
        mundoNumero: 4,
        rodada: 2
      },
      fontes: [
        {
          tipo: "Prêmio Nobel",
          titulo: "NobelPrize.org: Wilhelm Wien (1911)",
          descricao: "Biografia oficial do físico alemão e resumo de suas contribuições à Física Moderna.",
          url: "https://www.nobelprize.org/prizes/physics/1911/wien/facts/"
        },
        {
          tipo: "Instrumento",
          titulo: "Wien filter (Wikipedia EN)",
          descricao: "Equações do seletor de velocidades cruzado e aplicações em feixes de íons e elétrons.",
          url: "https://en.wikipedia.org/wiki/Wien_filter"
        },
        {
          tipo: "Biografia",
          titulo: "Wilhelm Wien (Wikipedia EN)",
          descricao: "Obra científica completa, incluindo a Lei do Deslocamento e os estudos com raios canais.",
          url: "https://en.wikipedia.org/wiki/Wilhelm_Wien"
        },
        {
          tipo: "Bibliografia",
          titulo: "Halliday, Resnick & Walker: Fundamentos de Física (Vol. 3, Cap. 28)",
          descricao: "Campos cruzados, seletor de velocidades e medição de e/m.",
          url: null
        }
      ]
    },
    {
      id: "planck",
      ano: 1905,
      anoRotulo: "1900 · 1905",
      tituloCurto: "Constante de Planck",
      titulo: "Determinação da Constante de Planck pelo Efeito Fotoelétrico",
      destaqueTitulo: "Constante de Planck",
      categoria: "Efeito Fotoelétrico",
      cor: "#a78bfa",
      corClara: "#6d28d9",
      equacao: "eU₀ = hν − W",
      pesquisador: "Max Planck & Albert Einstein",
      pesquisadorPeriodo: "Planck (1858–1947) · Einstein (1879–1955)",
      pesquisadorLocal: "Berlim (Alemanha) e Berna (Suíça)",
      iniciais: "hν",
      pesquisadores: [
        { nome: "Max Planck", periodo: "1858–1947", local: "Berlim (Alemanha)", conjuntoId: "planck" },
        { nome: "Albert Einstein", periodo: "1879–1955", local: "Berna (Suíça)", conjuntoId: "einstein" }
      ],
      nobel: {
        ano: 1921,
        area: "Física",
        laureado: "Albert Einstein (e Max Planck em 1918)",
        motivacao: "Por seus serviços à Física Teórica e, especialmente, por sua descoberta da lei do efeito fotoelétrico.",
        url: "https://www.nobelprize.org/prizes/physics/1921/einstein/facts/"
      },
      resumoCurto: "Mostrou que a luz transfere energia em pacotes discretos (fótons), consolidando a constante h e a Mecânica Quântica.",
      pesquisadorBio: "Em 1900, Max Planck introduziu a constante h como um recurso matemático para resolver o espectro da radiação de corpo negro. Cinco anos depois, em seu 'ano miraculoso' de 1905 enquanto trabalhava no escritório de patentes em Berna, Albert Einstein deu um salto ousado: propôs que a própria luz viaja em pacotes discretos de energia (fótons) de valor E = hν.",
      oQueRevolucionou: "Pela física clássica, aumentar o brilho de uma luz vermelha deveria arrancar elétrons de uma placa metálica com cada vez mais energia. Na prática, luz vermelha intensa não arrancava nada, enquanto luz violeta fraca arrancava elétrons instantaneamente. A equação de Einstein (eU₀ = hν − W), confirmada experimentalmente por Robert Millikan em 1916, provou a natureza quântica da luz e estabeleceu h como o marco fundamental do mundo microscópico.",
      porQueEstudamos: "Na bancada virtual da Rodada 1, o aluno seleciona filtros interferenciais de diferentes cores, mede a tensão de corte U₀ e ajusta a reta U₀ × ν para determinar h diretamente do coeficiente angular. O efeito fotoelétrico está na base dos painéis solares, sensores de câmeras digitais (CCD/CMOS), fotomultiplicadoras e fibra óptica.",
      curiosidade: "Muita gente acha que Einstein ganhou o Nobel pela Relatividade, mas o comitê de 1921 premiou especificamente a lei do efeito fotoelétrico! E Millikan passou dez anos tentando refutar a equação de Einstein no laboratório, até acabar provando que ela estava certíssima.",
      linksLab: {
        experimentoUrl: "experimentos.html?id=planck",
        simuladorUrl: "simulações e jogos/planck/index.html",
        jogoUrl: "simulações e jogos/planck/jogo.html",
        mundoNumero: 3,
        rodada: 1
      },
      fontes: [
        {
          tipo: "Prêmio Nobel",
          titulo: "NobelPrize.org: Albert Einstein (1921)",
          descricao: "Página oficial do Prêmio Nobel de Física de 1921 pela lei do efeito fotoelétrico.",
          url: "https://www.nobelprize.org/prizes/physics/1921/einstein/facts/"
        },
        {
          tipo: "Prêmio Nobel",
          titulo: "NobelPrize.org: Max Planck (1918)",
          descricao: "Página oficial do Prêmio Nobel de 1918 pela descoberta dos quanta de energia.",
          url: "https://www.nobelprize.org/prizes/physics/1918/planck/facts/"
        },
        {
          tipo: "Fenômeno",
          titulo: "Photoelectric effect (Wikipedia EN)",
          descricao: "Teoria de Einstein, função trabalho, tensão de corte e verificação experimental de Millikan.",
          url: "https://en.wikipedia.org/wiki/Photoelectric_effect"
        },
        {
          tipo: "Bibliografia",
          titulo: "Eisberg, R. & Resnick, R.: Física Quântica (Cap. 2)",
          descricao: "Fótons, propriedades corpusculares da radiação e determinação experimental de h.",
          url: null
        }
      ]
    },
    {
      id: "gota-de-oleo-millikan",
      ano: 1909,
      anoRotulo: "1909 · 1913",
      tituloCurto: "Gota de Óleo",
      titulo: "Determinação da Carga Elementar pelo Método da Gota de Óleo de Millikan",
      destaqueTitulo: "Gota de Óleo de Millikan",
      categoria: "Física Atômica",
      cor: "#facc15",
      corClara: "#a16207",
      equacao: "q = n · e",
      pesquisador: "Robert A. Millikan & Harvey Fletcher",
      pesquisadorPeriodo: "Millikan (1868–1953) · Fletcher (1884–1981)",
      pesquisadorLocal: "Universidade de Chicago (EUA)",
      iniciais: "RM",
      pesquisadores: [
        { nome: "Robert A. Millikan", periodo: "1868–1953", local: "Universidade de Chicago (EUA)", conjuntoId: "millikan" },
        { nome: "Harvey Fletcher", periodo: "1884–1981", local: "Universidade de Chicago (EUA)", conjuntoId: "fletcher" }
      ],
      nobel: {
        ano: 1923,
        area: "Física",
        laureado: "Robert Andrews Millikan",
        motivacao: "Por seu trabalho sobre a carga elementar da eletricidade e sobre o efeito fotoelétrico.",
        url: "https://www.nobelprize.org/prizes/physics/1923/millikan/facts/"
      },
      resumoCurto: "Mediu pela primeira vez a carga elétrica elementar (e) e provou que toda carga na natureza é quantizada.",
      pesquisadorBio: "Depois que Thomson determinou a razão e/m, a grande questão em aberto era descobrir quanto valia separadamente a carga elétrica elementar e (e, por consequência, a massa real do elétron). Na Universidade de Chicago, Robert Millikan e seu doutorando Harvey Fletcher projetaram um aparato capaz de observar uma única gotícula microscópica suspensa no ar entre placas metálicas.",
      oQueRevolucionou: "Trocando gotas de água (que evaporavam rápido demais) por gotas finíssimas de óleo de relógio, eles cronometraram a velocidade de queda livre sob a gravidade e a velocidade de subida sob um campo elétrico conhecido. Todas as cargas medidas eram múltiplos inteiros de um único valor mínimo: e ≈ 1,602 × 10⁻¹⁹ C. Pela primeira vez, provou-se diretamente a quantização da carga elétrica e obteve-se a massa do elétron (≈ 9,11 × 10⁻³¹ kg).",
      porQueEstudamos: "Na Rodada 3 da FCT-Unesp, o experimento de Millikan ensina paciência experimental, equilíbrio de forças (peso, empuxo, arrasto de Stokes e força elétrica) e análise estatística de dados discretos. O valor de e é hoje uma constante exata que define o próprio ampere no Sistema Internacional de Unidades (SI).",
      curiosidade: "A ideia decisiva de borrifar óleo de relógio em vez de água foi de Harvey Fletcher, que montou o protótipo em um único dia usando um frasco de perfume comprado em farmácia! Em acordo com Millikan, Fletcher usou outro resultado em sua tese de doutorado, e Millikan publicou o famoso artigo de 1913 como autor único.",
      linksLab: {
        experimentoUrl: "experimentos.html?id=gota-de-oleo-millikan",
        simuladorUrl: "simulações e jogos/gota-de-oleo-millikan/index.html",
        jogoUrl: null,
        mundoNumero: 7,
        rodada: 3
      },
      fontes: [
        {
          tipo: "Prêmio Nobel",
          titulo: "NobelPrize.org: Robert A. Millikan (1923)",
          descricao: "Biografia, motivação oficial do Nobel de 1923 e palestra Nobel sobre a carga elementar.",
          url: "https://www.nobelprize.org/prizes/physics/1923/millikan/facts/"
        },
        {
          tipo: "Experimento",
          titulo: "Oil drop experiment (Wikipedia EN)",
          descricao: "Equações da Lei de Stokes, método de queda e subida e histórico completo do experimento.",
          url: "https://en.wikipedia.org/wiki/Oil_drop_experiment"
        },
        {
          tipo: "Biografia",
          titulo: "Harvey Fletcher (Wikipedia EN)",
          descricao: "O papel fundamental de Harvey Fletcher na criação da técnica da gota de óleo e na acústica.",
          url: "https://en.wikipedia.org/wiki/Harvey_Fletcher"
        },
        {
          tipo: "Bibliografia",
          titulo: "Tipler, P. A. & Llewellyn, R. A.: Física Moderna (Cap. 3)",
          descricao: "Derivação completa do experimento de Millikan e cálculo da carga elementar.",
          url: null
        }
      ]
    },
    {
      id: "geiger-muller-radiacao",
      ano: 1928,
      anoRotulo: "1908 · 1928",
      tituloCurto: "Geiger-Müller",
      titulo: "Detecção da Radiação Emitida por um Manto de Gás Radioativo",
      destaqueTitulo: "Radiação",
      categoria: "Física Nuclear",
      cor: "#22c55e",
      corClara: "#15803d",
      equacao: "R = (N − N₀) / t",
      pesquisador: "Hans Geiger & Walther Müller",
      pesquisadorPeriodo: "Geiger (1882–1945) · Müller (1905–1979)",
      pesquisadorLocal: "Manchester (Reino Unido) e Kiel (Alemanha)",
      iniciais: "GM",
      pesquisadores: [
        { nome: "Hans Geiger", periodo: "1882–1945", local: "Manchester (Reino Unido) e Kiel (Alemanha)", conjuntoId: "geiger" },
        { nome: "Walther Müller", periodo: "1905–1979", local: "Kiel (Alemanha)", conjuntoId: "muller" }
      ],
      nobel: null,
      resumoCurto: "Criou o detector eletrônico de radiação ionizante mais célebre da história, substituindo a contagem visual no escuro.",
      pesquisadorBio: "No começo do século XX, contar partículas alfa emitidas por fontes radioativas exigia ficar horas em uma sala escura observando minúsculos clarões em telas fluorescentes. Em 1908, trabalhando com Ernest Rutherford em Manchester, Hans Geiger criou o primeiro contador elétrico de partículas alfa. Vinte anos depois, em 1928, na Universidade de Kiel, Geiger e seu estudante Walther Müller aperfeiçoaram o tubo selado de alta sensibilidade que levou o nome de ambos.",
      oQueRevolucionou: "No tubo Geiger-Müller, um gás sob alta tensão transforma uma única partícula ionizante (alfa, beta ou gama) em uma avalanche elétrica de elétrons, gerando um pulso eletrônico nítido e o famoso 'clique' audível. Isso automatizou e democratizou a detecção de radiação ionizante, impulsionando a física nuclear, a descoberta de raios cósmicos e a proteção radiológica.",
      porQueEstudamos: "Fechando a Rodada 3 da FCT-Unesp, o experimento com manto de gás (camisa de lampião contendo tório) ensina conceitos indispensáveis da física nuclear experimental: contagem estatística de Poisson, subtração da radiação de fundo natural (N₀), atenuação por blindagens de chumbo e distribuição angular da radiação.",
      curiosidade: "Embora Geiger e Müller nunca tenham recebido o Nobel, Ernest Rutherford (orientador de Geiger em 1908) ganhou o Prêmio Nobel de Química naquele mesmo ano, e o próprio Geiger foi coautor do famoso experimento da folha de ouro que revelou o núcleo atômico!",
      linksLab: {
        experimentoUrl: "experimentos.html?id=geiger-muller-radiacao",
        simuladorUrl: "simulações e jogos/geiger-muller-radiacao/index.html",
        jogoUrl: null,
        mundoNumero: 9,
        rodada: 3
      },
      fontes: [
        {
          tipo: "Instrumento",
          titulo: "Geiger counter (Wikipedia EN)",
          descricao: "Princípio da avalanche de Townsend, platô Geiger, tempo morto e aplicações.",
          url: "https://en.wikipedia.org/wiki/Geiger_counter"
        },
        {
          tipo: "Biografia",
          titulo: "Hans Geiger (Wikipedia EN)",
          descricao: "Contribuições de Geiger para a descoberta do núcleo atômico e instrumentação nuclear.",
          url: "https://en.wikipedia.org/wiki/Hans_Geiger"
        },
        {
          tipo: "Contexto Nobel",
          titulo: "NobelPrize.org: Ernest Rutherford (1908)",
          descricao: "Prêmio Nobel de Química de 1908 pelo estudo da desintegração dos elementos radioativos.",
          url: "https://www.nobelprize.org/prizes/chemistry/1908/rutherford/facts/"
        },
        {
          tipo: "Bibliografia",
          titulo: "Knoll, G. F.: Radiation Detection and Measurement",
          descricao: "Referência clássica em física nuclear experimental sobre tubos Geiger-Müller e estatística de contagem.",
          url: null
        }
      ]
    }
  ];

  global.LAB_HISTORIA_EXPERIMENTOS = LAB_HISTORIA_EXPERIMENTOS;
})(window);
