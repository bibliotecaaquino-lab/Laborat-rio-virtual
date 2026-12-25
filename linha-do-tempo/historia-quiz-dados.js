/**
 * historia-quiz-dados.js
 * 27 perguntas dos Desafios Relâmpago (3 por experimento) para os Dossiês Históricos
 * do Laboratório Virtual de Estrutura da Matéria (FCT-Unesp).
 */
(function (global) {
  "use strict";

  var LAB_HISTORIA_QUIZZES = {
    "cubo-de-leslie": [
      {
        pergunta: "No experimento original de John Leslie (1804), qual é o principal fator que faz as quatro faces do cubo irradiarem calor em intensidades diferentes, mesmo estando à mesma temperatura?",
        opcoes: [
          "O acabamento e a emissividade da superfície de cada face",
          "A espessura da parede metálica de cada lado do cubo",
          "A pressão atmosférica local sobre cada face",
          "A velocidade de condução da água dentro do cubo"
        ],
        correta: 0,
        explicacao: "Leslie demonstrou que superfícies foscas ou pintadas têm emissividade muito maior do que superfícies metálicas polidas, irradiando muito mais energia térmica na mesma temperatura."
      },
      {
        pergunta: "O que estabelece a Lei da Radiação de Kirchhoff (1859), sintetizada por ε = α?",
        opcoes: [
          "Corpos escuros refletem toda a radiação infravermelha",
          "Em equilíbrio térmico, um bom absorvedor de radiação é também um bom emissor",
          "A temperatura de qualquer corpo cresce linearmente com sua área",
          "A radiação térmica só existe na faixa da luz visível"
        ],
        correta: 1,
        explicacao: "Kirchhoff provou que, em equilíbrio térmico, a emissividade (ε) iguala a absortividade (α), dando origem ao conceito ideal de corpo negro."
      },
      {
        pergunta: "Na faixa do infravermelho térmico (~7 μm), como se comportam as faces pintadas de preto e de branco no Cubo de Leslie?",
        opcoes: [
          "A face branca não emite nenhuma radiação térmica",
          "A face preta emite 10 vezes mais que a face branca",
          "Ambas emitem de forma quase idêntica no infravermelho",
          "Apenas a face metálica polida emite no infravermelho"
        ],
        correta: 2,
        explicacao: "A cor que enxergamos diferencia o comportamento na luz visível, mas no infravermelho térmico tintas preta e branca possuem emissividades muito próximas."
      }
    ],
    "lei-stefan-boltzmann": [
      {
        pergunta: "Segundo a Lei de Stefan-Boltzmann (M = σT⁴), se a temperatura absoluta T de um corpo negro dobrar, o que acontece com a potência total irradiada?",
        opcoes: [
          "Dobra (aumenta 2 vezes)",
          "Quadruplica (aumenta 4 vezes)",
          "Aumenta 8 vezes",
          "Aumenta 16 vezes"
        ],
        correta: 3,
        explicacao: "Como a radiância cresce com a quarta potência da temperatura absoluta, dobrar T multiplica a energia irradiada por 2⁴ = 16."
      },
      {
        pergunta: "Como Josef Stefan (1879) e Ludwig Boltzmann (1884) se complementaram na construção dessa lei?",
        opcoes: [
          "Stefan encontrou a relação empiricamente nos dados e Boltzmann a deduziu pela termodinâmica e eletromagnetismo",
          "Ambos construíram juntos o primeiro laser infravermelho",
          "Boltzmann mediu a temperatura solar e Stefan corrigiu o erro",
          "Stefan formulou a mecânica quântica e Boltzmann testou com gelo"
        ],
        correta: 0,
        explicacao: "Stefan identificou a dependência com T⁴ analisando medidas experimentais de resfriamento, e seu ex-aluno Boltzmann demonstrou a lei teoricamente usando um ciclo termodinâmico de radiação."
      },
      {
        pergunta: "No laboratório, qual fenômeno ambiental importante é ilustrado ao colocar uma janela de vidro entre o forno de corpo negro e a termopilha?",
        opcoes: [
          "A difração de elétrons em cristais",
          "O bloqueio da radiação infravermelha (mecanismo do efeito estufa)",
          "A polarização circular da luz ultravioleta",
          "O decaimento radioativo do silício"
        ],
        correta: 1,
        explicacao: "O vidro deixa passar luz visível, mas absorve fortemente o infravermelho térmico emitido pelo forno, reproduzindo o princípio do efeito estufa."
      }
    ],
    "interferometro-michelson": [
      {
        pergunta: "Qual era o objetivo original do famoso experimento de Michelson e Morley em 1887?",
        opcoes: [
          "Medir a carga elementar do elétron",
          "Detectar o movimento da Terra em relação ao suposto éter luminífero",
          "Determinar a constante de Planck usando LEDs",
          "Observar raios gama vindos do núcleo atômico"
        ],
        correta: 1,
        explicacao: "Eles buscavam medir o chamado 'vento de éter' comparando o tempo de viagem da luz em dois braços perpendiculares, mas obtiveram um resultado nulo histórico."
      },
      {
        pergunta: "Por que o resultado nulo do experimento de Michelson-Morley foi tão revolucionário para a Física?",
        opcoes: [
          "Provou que a luz não sofre interferência",
          "Mostrou que a velocidade da luz no vácuo não depende da direção, abrindo caminho para a Relatividade Especial",
          "Confirmou que o éter era um gás denso e invisível",
          "Invalidou o uso de espelhos em óptica"
        ],
        correta: 1,
        explicacao: "A ausência de deslocamento das franjas derrubou a hipótese do éter e sustentou o postulado de Einstein de que a velocidade da luz c é constante em todos os referenciais inerciais."
      },
      {
        pergunta: "Na equação do interferômetro (2Δd = mλ), por que aparece o fator 2 multiplicando o deslocamento Δd do espelho móvel?",
        opcoes: [
          "Porque existem dois lasers ligados ao mesmo tempo",
          "Porque a luz percorre o caminho de ida e volta até o espelho móvel",
          "Porque o divisor de feixes duplica o comprimento de onda",
          "Porque o olho humano enxerga duas franjas por ciclo"
        ],
        correta: 1,
        explicacao: "Quando o espelho se desloca por Δd, o feixe que vai e volta percorre uma diferença de caminho óptico total igual a 2Δd."
      }
    ],
    "deflexao-eletrons-campos": [
      {
        pergunta: "O que J. J. Thomson demonstrou em 1897 ao defletir raios catódicos com campos elétricos e magnéticos?",
        opcoes: [
          "Que raios catódicos eram ondas puras sem massa",
          "Que os raios catódicos eram feixes de partículas negativas muito mais leves que o átomo de hidrogênio",
          "Que os átomos são esferas maciças e indivisíveis",
          "Que campos magnéticos não exercem força sobre cargas em movimento"
        ],
        correta: 1,
        explicacao: "Thomson provou que os raios catódicos consistiam em corpúsculos carregados negativamente (elétrons), mostrando pela primeira vez que o átomo é divisível."
      },
      {
        pergunta: "Qual característica dos raios catódicos provou que os elétrons eram constituintes universais de toda a matéria?",
        opcoes: [
          "A razão carga-massa (e/m) era a mesma independentemente do metal do cátodo ou do gás no tubo",
          "A cor da fluorescência nunca mudava em nenhum tubo",
          "Os raios só apareciam quando se usava ouro puro",
          "A velocidade dos raios era sempre igual à do som"
        ],
        correta: 0,
        explicacao: "Trocar o material dos eletrodos ou o gás residual produzia sempre a mesma razão e/m, provando que o elétron estava presente em todos os elementos químicos."
      },
      {
        pergunta: "Por qual conquista J. J. Thomson recebeu o Prêmio Nobel de Física de 1906?",
        opcoes: [
          "Pela descoberta do núcleo atômico",
          "Por suas investigações teóricas e experimentais sobre a condução da eletricidade em gases",
          "Pela invenção do tubo Geiger-Müller",
          "Pela lei da radiação do corpo negro"
        ],
        correta: 1,
        explicacao: "O comitê do Nobel de 1906 premiou Thomson pelos estudos de condução elétrica em gases, trabalho que culminou na descoberta do elétron."
      }
    ],
    "carga-especifica-eletron": [
      {
        pergunta: "Qual é a função das bobinas de Helmholtz no experimento da carga específica do elétron (e/m)?",
        opcoes: [
          "Aquecer o filamento por indução térmica",
          "Produzir um campo magnético quase uniforme na região central onde o feixe circula",
          "Acelerar os elétrons em linha reta até a velocidade da luz",
          "Medir a massa do gás residual dentro da ampola"
        ],
        correta: 1,
        explicacao: "Duas bobinas idênticas separadas por uma distância igual ao seu raio criam um campo magnético uniforme no centro, permitindo que o feixe descreva uma circunferência bem definida."
      },
      {
        pergunta: "Quando um feixe de elétrons entra perpendicularmente em um campo magnético uniforme B, que trajetória ele descreve?",
        opcoes: [
          "Uma parábola aberta",
          "Uma trajetória circular uniforme, pois a força magnética atua como força centrípeta",
          "Uma linha reta desacelerada",
          "Uma oscilação senoidal amortecida"
        ],
        correta: 1,
        explicacao: "Como a força magnética F = evB é sempre perpendicular à velocidade, ela não altera o módulo da velocidade e curva o feixe em um círculo de raio r = mv/(eB)."
      },
      {
        pergunta: "Se aumentarmos a corrente elétrica I nas bobinas de Helmholtz mantendo a tensão aceleradora U fixa, o que acontece com o raio r do feixe circular?",
        opcoes: [
          "O raio aumenta proporcionalmente",
          "O raio diminui, pois um campo magnético B mais forte curva o feixe com mais intensidade",
          "O raio não se altera",
          "O feixe desaparece instantaneamente"
        ],
        correta: 1,
        explicacao: "Como B cresce com a corrente I e r = √(2U/(e/m)) / B, aumentar a corrente nas bobinas encolhe o raio da órbita circular dos elétrons."
      }
    ],
    "filtro-wien-carga-especifica": [
      {
        pergunta: "No Filtro de Wien (seletor de velocidades), qual condição garante que um elétron atravesse os campos cruzados E e B sem sofrer desvio?",
        opcoes: [
          "v = E · B",
          "v = E / B",
          "v = B / E",
          "v = E² + B²"
        ],
        correta: 1,
        explicacao: "O feixe segue em linha reta quando a força elétrica (eE) equilibra exatamente a força magnética (evB), resultando em v = E/B."
      },
      {
        pergunta: "Por que a velocidade selecionada pelo Filtro de Wien independe da massa ou da carga da partícula?",
        opcoes: [
          "Porque o campo magnético anula a gravidade",
          "Porque a carga q aparece dos dois lados de qE = qvB e se cancela",
          "Porque partículas pesadas não sentem força elétrica",
          "Porque o vácuo elimina a inércia das partículas"
        ],
        correta: 1,
        explicacao: "Ao igualar |F_E| = |F_B|, temos qE = qvB; a carga q cancela, deixando apenas a razão v = E/B válida para qualquer partícula carregada."
      },
      {
        pergunta: "Qual aplicação moderna usa diretamente o princípio do seletor de velocidades de Wilhelm Wien?",
        opcoes: [
          "Espectrômetros de massa e separadores de isótopos",
          "Termômetros de mercúrio",
          "Espelhos parabólicos de telescópios",
          "Bússolas náuticas simples"
        ],
        correta: 0,
        explicacao: "Filtros de Wien são componentes essenciais em espectrômetros de massa, microscópios eletrônicos e aceleradores para selecionar feixes de velocidade precisa."
      }
    ],
    "planck": [
      {
        pergunta: "Qual ideia radical Max Planck introduziu em 1900 para resolver a 'catástrofe do ultravioleta'?",
        opcoes: [
          "Que a luz viaja mais rápido no vidro do que no vácuo",
          "Que a energia da radiação só é trocada em pacotes discretos (quanta) proporcionais à frequência: E = hf",
          "Que o calor é um fluido contínuo chamado calórico",
          "Que elétrons não emitem radiação ao aquecer"
        ],
        correta: 1,
        explicacao: "Ao quantizar a energia em múltiplos de hf, Planck eliminou a divergência clássica no ultravioleta e inaugurou a Física Quântica."
      },
      {
        pergunta: "Como Albert Einstein explicou o efeito fotoelétrico em 1905 (trabalho que lhe rendeu o Nobel de 1921)?",
        opcoes: [
          "Mostrando que a luz incide como fótons de energia hf, onde a frequência (e não a intensidade) define a energia máxima dos elétrons ejetados",
          "Afirmando que qualquer cor de luz arranca elétrons se o brilho for muito alto",
          "Provando que a luz é composta por elétrons livres",
          "Relacionando o fenômeno apenas ao aquecimento lento do metal"
        ],
        correta: 0,
        explicacao: "Einstein aplicou o quantum de Planck à própria luz: cada fóton transfere energia hf a um elétron, explicando a frequência de corte e o potencial de frenagem."
      },
      {
        pergunta: "No gráfico do potencial de corte (V₀) em função da frequência da luz (f) no laboratório, o que representa o coeficiente angular da reta?",
        opcoes: [
          "A velocidade da luz c",
          "A razão h/e (constante de Planck dividida pela carga elementar)",
          "A função trabalho do metal",
          "A resistência elétrica do circuito"
        ],
        correta: 1,
        explicacao: "Da equação eV₀ = hf − Φ, temos V₀ = (h/e)f − Φ/e. Logo, a inclinação da reta é h/e, permitindo determinar h multiplicando o coeficiente angular por e."
      }
    ],
    "gota-de-oleo-millikan": [
      {
        pergunta: "Por que Robert Millikan e Harvey Fletcher trocaram gotas de água por gotas de óleo de relógio no experimento de 1909?",
        opcoes: [
          "Porque a água não conduz eletricidade",
          "Porque gotas microscópicas de água evaporavam rápido demais, alterando a massa durante a medida",
          "Porque o óleo brilhava no escuro sem iluminação",
          "Porque o óleo tem carga positiva fixa"
        ],
        correta: 1,
        explicacao: "A sugestão de Harvey Fletcher de usar óleo de baixa volatilidade permitiu observar uma mesma gotícula por vários minutos sem perda de massa por evaporação."
      },
      {
        pergunta: "Qual foi a grande prova experimental obtida ao analisar as cargas medidas em dezenas de gotículas de óleo?",
        opcoes: [
          "Que a carga elétrica varia continuamente sem valor mínimo",
          "Que todas as cargas eram múltiplos inteiros de uma carga elementar e ≈ 1,602 × 10⁻¹⁹ C",
          "Que todas as gotas tinham exatamente a mesma massa",
          "Que a gravidade não atua sobre gotas carregadas"
        ],
        correta: 1,
        explicacao: "Ao observar que q = n·e para inteiros n, Millikan e Fletcher provaram a quantização da carga elétrica e, combinando com e/m de Thomson, revelaram a massa do elétron."
      },
      {
        pergunta: "Na ausência de campo elétrico, qual força viscosa equilibra o peso aparente da gotícula de óleo fazendo-a cair com velocidade terminal constante?",
        opcoes: [
          "A força de arrasto da Lei de Stokes",
          "A força nuclear forte",
          "A força magnética terrestre",
          "A pressão de radiação do microscópio"
        ],
        correta: 0,
        explicacao: "O arrasto viscoso do ar (F_arrasto = 6πηrv, Lei de Stokes) equilibra o peso menos o empuxo, permitindo determinar o raio da gota a partir da velocidade de queda livre."
      }
    ],
    "geiger-muller-radiacao": [
      {
        pergunta: "Qual mecanismo físico permite que o tubo Geiger-Müller detecte uma única partícula ionizante gerando um pulso elétrico nítido?",
        opcoes: [
          "O aquecimento de um filamento de tungstênio",
          "Uma avalanche elétrica de elétrons no gás sob alta tensão (avalanche de Townsend)",
          "A reflexão total da luz em um prisma de vidro",
          "A vibração mecânica de uma mola metálica"
        ],
        correta: 1,
        explicacao: "A partícula ioniza átomos do gás e o campo elétrico intenso acelera os elétrons liberados, desencadeando uma avalanche em cascata que produz o pulso e o 'clique' audível."
      },
      {
        pergunta: "Por que é obrigatório medir e subtrair a contagem de fundo (N₀) no experimento com o manto de gás radioativo?",
        opcoes: [
          "Porque o contador sempre soma 100 cliques extras por erro de fábrica",
          "Porque existe radiação ambiental natural (raios cósmicos e radioisótopos do ambiente) mesmo sem a fonte próxima",
          "Porque o som do clique gera novas partículas alfa",
          "Porque a temperatura da sala altera o valor da carga elementar"
        ],
        correta: 1,
        explicacao: "A radiação de fundo natural está sempre presente no laboratório; subtraí-la (R = (N − N₀)/t) isola a taxa de contagem devida exclusivamente à fonte estudada."
      },
      {
        pergunta: "Qual distribuição estatística descreve naturalmente a flutuação nas contagens de decaimentos radioativos em intervalos de tempo iguais?",
        opcoes: [
          "Distribuição de Poisson (onde o desvio padrão é √N)",
          "Progressão geométrica exata sem incerteza",
          "Função seno periódica",
          "Distribuição uniforme determinística"
        ],
        correta: 0,
        explicacao: "Como o decaimento nuclear é um processo aleatório de eventos raros e independentes, as contagens seguem a estatística de Poisson, com incerteza típica σ = √N."
      }
    ]
  };

  global.LAB_HISTORIA_QUIZZES = LAB_HISTORIA_QUIZZES;
})(window);
