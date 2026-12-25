/**
 * boss-catastrofe-dados.js
 * Banco oficial dos 28 padrões de ataque do Chefe Final:
 * "A Catástrofe do Ultravioleta" — Câmara da Catástrofe (FCT Unesp · Estrutura da Matéria)
 *
 * Cobre todos os 9 experimentos do laboratório em 4 mecânicas interativas anti-IA:
 *  - calibracao (8): Bancada tática ao vivo com parâmetros sorteados e ajuste em tempo real
 *  - projeteis  (8): Rajadas de 3 esferas (destruir Ilusões Clássicas, absorver Verdades Quânticas)
 *  - grafico    (8): Diagnóstico visual interativo sobre gráficos reais sabotados pelo Boss
 *  - climax     (4): Sequências finais de quantização para disparar o Raio de Planck
 */
(function (global) {
  'use strict';

  function rand(min, max, step) {
    var s = step || 1;
    var n = Math.floor((max - min) / s);
    return +(min + Math.floor(Math.random() * (n + 1)) * s).toFixed(4);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function embaralhar(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  /* ==========================================================================
     1. CALIBRAÇÃO TÁTICA AO VIVO (8 PADRÕES — 1 POR EXPERIMENTO DE BANCADA)
     ========================================================================== */
  var ATAQUES_CALIBRACAO = [
    {
      id: 'cal_wien',
      tipo: 'calibracao',
      faseMin: 1,
      experimento: 'Filtro de Wien',
      cor: '#38bdf8',
      titulo: 'Feixe Desbalanceado no Filtro de Wien',
      tempoSeg: 22,
      gerar: function () {
        var E = rand(12, 36, 2); // kV/m
        var v = rand(2, 6, 0.5); // 10^6 m/s
        var Balvo = +(E / v).toFixed(2); // mT (pois kV/m / (10^6 m/s) = mT)
        var inicial = +(Balvo + (Math.random() > 0.5 ? 2.8 : -2.6)).toFixed(1);
        inicial = Math.max(1.0, Math.min(18.0, inicial));
        return {
          subtipo: 'wien',
          enunciado: 'A Catástrofe aplicou E = ' + E + ' kV/m sobre um feixe de elétrons a v = ' + v.toFixed(1) + ' × 10⁶ m/s. Ajuste o campo magnético B para anular a deflexão (Fₑ = F_B) e alinhar o feixe no alvo central!',
          label: 'Campo Magnético B',
          unidade: 'mT',
          min: 1.0,
          max: 18.0,
          step: 0.1,
          inicial: inicial,
          alvo: Balvo,
          tolerancia: 0.45,
          parametros: { E: E, v: v },
          dica: 'No Filtro de Wien, a força elétrica eE cancela a força magnética evB quando B = E / v. Com E em kV/m e v em 10⁶ m/s, B sai direto em mT!',
          explicacao: 'Equilíbrio no Filtro de Wien: v = E/B ⇒ B = ' + E + ' / ' + v.toFixed(1) + ' = ' + Balvo.toFixed(2) + ' mT.'
        };
      }
    },
    {
      id: 'cal_planck',
      tipo: 'calibracao',
      faseMin: 1,
      experimento: 'Constante de Planck',
      cor: '#a78bfa',
      titulo: 'Limiar Fotoelétrico Sob Ataque',
      tempoSeg: 22,
      gerar: function () {
        var metais = [
          { nome: 'Césio', phi: 2.1 },
          { nome: 'Potássio', phi: 2.3 },
          { nome: 'Sódio', phi: 2.75 },
          { nome: 'Cálcio', phi: 3.2 }
        ];
        var m = pick(metais);
        var Ktarget = rand(0.6, 1.4, 0.2); // eV
        var Ealvo = +(m.phi + Ktarget).toFixed(2); // eV
        var lambdaAlvo = Math.round(1240 / Ealvo); // nm
        return {
          subtipo: 'planck',
          enunciado: 'Placa de ' + m.nome + ' (função trabalho φ = ' + m.phi.toFixed(2) + ' eV). Sintonize o comprimento de onda λ da luz incidente para liberar fotoelétrons com energia cinética máxima K_máx ≈ ' + Ktarget.toFixed(1) + ' eV!',
          label: 'Comprimento de Onda λ',
          unidade: 'nm',
          min: 220,
          max: 680,
          step: 2,
          inicial: 640,
          alvo: lambdaAlvo,
          tolerancia: 18,
          parametros: { metal: m.nome, phi: m.phi, Ktarget: Ktarget },
          dica: 'Use E_fóton(eV) ≈ 1240 / λ(nm). Para obter K_máx, você precisa de E_fóton = φ + K_máx (menor λ = maior energia!).',
          explicacao: 'E = φ + K_máx = ' + Ealvo.toFixed(2) + ' eV ⇒ λ ≈ 1240 / ' + Ealvo.toFixed(2) + ' ≈ ' + lambdaAlvo + ' nm.'
        };
      }
    },
    {
      id: 'cal_millikan',
      tipo: 'calibracao',
      faseMin: 1,
      experimento: 'Gota de Óleo de Millikan',
      cor: '#facc15',
      titulo: 'Suspensão de Emergência da Gota',
      tempoSeg: 20,
      gerar: function () {
        var Ualvo = rand(180, 460, 10);
        var inicial = Ualvo > 320 ? 90 : 540;
        return {
          subtipo: 'millikan',
          enunciado: 'A gota de óleo carregada está despencando na câmara de Millikan! Ajuste a tensão U nas placas paralelas até equilibrar o peso da gota (q·U/d = m·g) e travá-la na linha central de suspensão!',
          label: 'Tensão nas Placas U',
          unidade: 'V',
          min: 50,
          max: 600,
          step: 5,
          inicial: inicial,
          alvo: Ualvo,
          tolerancia: 16,
          parametros: {},
          dica: 'Observe o movimento ao vivo da gota no visor: se ela desce, aumente a tensão U; se ela sobe, reduza U até parar na linha central.',
          explicacao: 'Na condição de flutuação de Millikan, a força elétrica q(U/d) equilibra exatamente o peso mg em U = ' + Ualvo + ' V.'
        };
      }
    },
    {
      id: 'cal_thomson',
      tipo: 'calibracao',
      faseMin: 1,
      experimento: 'Tubo de Thomson',
      cor: '#38bdf8',
      titulo: 'Mira Parabólica no Tubo de Thomson',
      tempoSeg: 20,
      gerar: function () {
        var yAlvo = rand(-3.6, 3.6, 0.6);
        if (Math.abs(yAlvo) < 1.0) yAlvo = 2.4;
        // k = 0.015 cm/V => Up_alvo = yAlvo / 0.015
        var UpAlvo = Math.round(yAlvo / 0.015);
        return {
          subtipo: 'thomson',
          enunciado: 'Alvo quântico detectado em y = ' + (yAlvo > 0 ? '+' : '') + yAlvo.toFixed(1) + ' cm na tela fluorescente! Ajuste a tensão defletora U_p das placas para curvar o feixe de elétrons exatamente sobre o alvo!',
          label: 'Tensão Defletora U_p',
          unidade: 'V',
          min: -300,
          max: 300,
          step: 5,
          inicial: 0,
          alvo: UpAlvo,
          tolerancia: 18,
          parametros: { yAlvo: yAlvo },
          dica: 'A deflexão vertical y no tubo de Thomson é proporcional à tensão das placas (y ∝ U_p). Inverta o sinal de U_p se o feixe desviar para o lado oposto!',
          explicacao: 'A trajetória parabólica dentro do campo elétrico uniforme atinge y = ' + yAlvo.toFixed(1) + ' cm com U_p ≈ ' + UpAlvo + ' V.'
        };
      }
    },
    {
      id: 'cal_carga',
      tipo: 'calibracao',
      faseMin: 2,
      experimento: 'Carga Específica (e/m)',
      cor: '#38bdf8',
      titulo: 'Órbita Crítica nas Bobinas de Helmholtz',
      tempoSeg: 22,
      gerar: function () {
        var rAlvo = rand(2.5, 5.0, 0.5); // cm
        // r = 7.2 / I  => I_alvo = 7.2 / rAlvo
        var Ialvo = +(7.2 / rAlvo).toFixed(2);
        return {
          subtipo: 'helmholtz',
          enunciado: 'O anel de contenção está calibrado em r = ' + rAlvo.toFixed(1) + ' cm. Ajuste a corrente I nas bobinas de Helmholtz para fechar a órbita circular dos elétrons exatamente sobre o anel brilhante!',
          label: 'Corrente nas Bobinas I',
          unidade: 'A',
          min: 0.8,
          max: 3.6,
          step: 0.05,
          inicial: 1.0,
          alvo: Ialvo,
          tolerancia: 0.14,
          parametros: { rAlvo: rAlvo },
          dica: 'Quanto maior a corrente I nas bobinas de Helmholtz, maior o campo magnético B e MENOR o raio da órbita circular (r ∝ 1/I).',
          explicacao: 'Como r = (1/B)·√(2U·m/e) e B ∝ I, a órbita de raio ' + rAlvo.toFixed(1) + ' cm fecha em I ≈ ' + Ialvo.toFixed(2) + ' A.'
        };
      }
    },
    {
      id: 'cal_stefan',
      tipo: 'calibracao',
      faseMin: 2,
      experimento: 'Lei de Stefan-Boltzmann',
      cor: '#fb923c',
      titulo: 'Sintonizar o Forno de Corpo Negro',
      tempoSeg: 22,
      gerar: function () {
        var Talvo = rand(460, 760, 20); // K
        var T0 = 300;
        var fator = +(((Math.pow(Talvo, 4) - Math.pow(T0, 4)) / 1e10)).toFixed(2);
        return {
          subtipo: 'stefan',
          enunciado: 'A termopilha de Moll precisa registrar fluxo radiativo proporcional a (T⁴ − T₀⁴) ≈ ' + fator + ' × 10¹⁰ K⁴ (com T₀ = 300 K). Regule a temperatura T do forno até igualar o sinal térmico!',
          label: 'Temperatura do Forno T',
          unidade: 'K',
          min: 320,
          max: 840,
          step: 5,
          inicial: 350,
          alvo: Talvo,
          tolerancia: 18,
          parametros: { T0: T0, fator: fator },
          dica: 'A potência radiada cresce muito rápido com T⁴! Pequenos ajustes em T causam grandes saltos na leitura da termopilha.',
          explicacao: 'Pela Lei de Stefan-Boltzmann, V ∝ (T⁴ − T₀⁴); o sinal alvo ocorre em T = ' + Talvo + ' K.'
        };
      }
    },
    {
      id: 'cal_michelson',
      tipo: 'calibracao',
      faseMin: 2,
      experimento: 'Interferômetro de Michelson',
      cor: '#f43f5e',
      titulo: 'Sintonia Fina de Franjas He-Ne',
      tempoSeg: 20,
      gerar: function () {
        // Franjas construtivas a cada lambda/2 ≈ 316 nm (laser He-Ne 632.8 nm)
        var alvo = rand(180, 520, 20);
        return {
          subtipo: 'michelson',
          enunciado: 'A Catástrofe desalinhou o espelho móvel do Interferômetro de Michelson! Gire o micrômetro (Δd) até atingir o pico máximo de interferência construtiva (100% de brilho no centro das franjas)!',
          label: 'Deslocamento do Espelho Δd',
          unidade: 'nm',
          min: 0,
          max: 640,
          step: 4,
          inicial: (alvo + 160) % 640,
          alvo: alvo,
          tolerancia: 20,
          parametros: {},
          dica: 'Observe o padrão de anéis concêntricos ao vivo: o máximo construtivo ocorre quando o núcleo central brilha em vermelho-laser intenso e o medidor de intensidade bate 100%.',
          explicacao: 'No Interferômetro de Michelson, variar o espelho em λ/2 desloca exatamente uma franja completa de interferência.'
        };
      }
    },
    {
      id: 'cal_geiger',
      tipo: 'calibracao',
      faseMin: 2,
      experimento: 'Tubo Geiger-Müller',
      cor: '#22c55e',
      titulo: 'Blindagem e Lei do Inverso do Quadrado',
      tempoSeg: 20,
      gerar: function () {
        var rAlvo = rand(10, 26, 2); // cm
        var cpmAlvo = Math.round(18000 / (rAlvo * rAlvo));
        return {
          subtipo: 'geiger',
          enunciado: 'A fonte radioativa está saturando o tubo Geiger-Müller! Afaste o detector até a distância r onde a taxa de contagem (I ∝ 1/r²) estabilize na janela segura de ' + cpmAlvo + ' cpm!',
          label: 'Distância Fonte-Detector r',
          unidade: 'cm',
          min: 5,
          max: 34,
          step: 0.5,
          inicial: 6,
          alvo: rAlvo,
          tolerancia: 1.4,
          parametros: { cpmAlvo: cpmAlvo },
          dica: 'Pela lei do inverso do quadrado (I ∝ 1/r²), dobrar a distância reduz a taxa de contagem para um quarto!',
          explicacao: 'A distância de equilíbrio para ' + cpmAlvo + ' cpm é r ≈ ' + rAlvo + ' cm pela lei do inverso do quadrado.'
        };
      }
    }
  ];

  /* ==========================================================================
     2. INTERCEPTAÇÃO DE PROJÉTEIS (8 RAJADAS — ILUSÃO CLÁSSICA vs VERDADE QUÂNTICA)
     ========================================================================== */
  var ATAQUES_PROJETEIS = [
    {
      id: 'proj_fotoeletrico',
      tipo: 'projeteis',
      faseMin: 1,
      experimento: 'Constante de Planck',
      cor: '#a78bfa',
      titulo: 'Rajada Fotoelétrica: Destrua as Ilusões Clássicas!',
      tempoSeg: 20,
      gerar: function () {
        var itens = embaralhar([
          { texto: 'Aumentar a intensidade da luz aumenta a energia cinética máxima dos fotoelétrons.', ilusao: true },
          { texto: 'Abaixo da frequência de corte ν₀, nenhum elétron é arrancado, por mais forte que seja a luz.', ilusao: false },
          { texto: 'O potencial de corte U₀ cresce linearmente com a frequência ν da luz incidente.', ilusao: false }
        ]);
        return {
          enunciado: 'CLIQUE para destruir apenas as ILUSÕES CLÁSSICAS (falsas) e DEIXE PASSAR as VERDADES QUÂNTICAS (verdadeiras)!',
          orbes: itens,
          dica: 'Na equação de Einstein (K_máx = hν − φ), a energia de cada elétron depende da frequência ν, não da intensidade luminosa.',
          explicacao: 'A intensidade altera o número de fótons (corrente), mas não a energia cinética máxima de cada elétron.'
        };
      }
    },
    {
      id: 'proj_corpo_negro',
      tipo: 'projeteis',
      faseMin: 1,
      experimento: 'Lei de Stefan-Boltzmann',
      cor: '#fb923c',
      titulo: 'Rajada do Corpo Negro: Detenha a Divergência!',
      tempoSeg: 20,
      gerar: function () {
        var itens = embaralhar([
          { texto: 'A lei clássica de Rayleigh-Jeans prevê energia infinita em comprimentos de onda curtos (UV).', ilusao: false },
          { texto: 'Um corpo negro emite energia proporcional a T² (e não a T⁴).', ilusao: true },
          { texto: 'A janela de vidro absorve boa parte da radiação infravermelha emitida pelo forno.', ilusao: false }
        ]);
        return {
          enunciado: 'CLIQUE para destruir a ILUSÃO CLÁSSICA e deixe as VERDADES FÍSICAS recarregarem o escudo!',
          orbes: itens,
          dica: 'Lembre da Lei de Stefan-Boltzmann: a radiância total de um corpo negro é proporcional à quarta potência da temperatura absoluta.',
          explicacao: 'A Lei de Stefan-Boltzmann estabelece R = σT⁴ (quarta potência, não quadrática).'
        };
      }
    },
    {
      id: 'proj_thomson',
      tipo: 'projeteis',
      faseMin: 1,
      experimento: 'Tubo de Thomson',
      cor: '#38bdf8',
      titulo: 'Rajada Catódica: Elétrons em Campos!',
      tempoSeg: 20,
      gerar: function () {
        var itens = embaralhar([
          { texto: 'Em campo elétrico uniforme perpendicular à velocidade, o elétron descreve uma parábola.', ilusao: false },
          { texto: 'A força magnética realiza trabalho e aumenta a velocidade escalar do elétron no tubo.', ilusao: true },
          { texto: 'Em campo magnético uniforme perpendicular, a trajetória do elétron é circular.', ilusao: false }
        ]);
        return {
          enunciado: 'Destrua a ILUSÃO (afirmação falsa) e deixe as VERDADES passarem!',
          orbes: itens,
          dica: 'A força magnética F = q(v × B) é sempre perpendicular à velocidade v. Uma força perpendicular realiza trabalho?',
          explicacao: 'A força magnética nunca realiza trabalho sobre a carga livre: ela muda apenas a direção de v, mantendo |v| constante.'
        };
      }
    },
    {
      id: 'proj_wien_carga',
      tipo: 'projeteis',
      faseMin: 2,
      experimento: 'Filtro de Wien & e/m',
      cor: '#38bdf8',
      titulo: 'Rajada de Lorentz: Velocidades e Órbitas',
      tempoSeg: 20,
      gerar: function () {
        var itens = embaralhar([
          { texto: 'No Filtro de Wien, apenas partículas com velocidade v = E/B atravessam sem desvio.', ilusao: false },
          { texto: 'A razão carga-massa e/m do elétron depende da tensão de aceleração U_a aplicada.', ilusao: true },
          { texto: 'Nas bobinas de Helmholtz, dobrar o campo B reduz o raio da órbita pela metade.', ilusao: false }
        ]);
        return {
          enunciado: 'Intercepte a ILUSÃO (falsa) e absorva as VERDADES!',
          orbes: itens,
          dica: 'A razão e/m é uma propriedade intrínseca do elétron ou muda conforme o botão da fonte?',
          explicacao: 'e/m ≈ 1,759 × 10¹¹ C/kg é uma constante fundamental do elétron, independente de U_a.'
        };
      }
    },
    {
      id: 'proj_millikan',
      tipo: 'projeteis',
      faseMin: 2,
      experimento: 'Gota de Óleo de Millikan',
      cor: '#facc15',
      titulo: 'Rajada de Millikan: Quantização da Carga',
      tempoSeg: 20,
      gerar: function () {
        var itens = embaralhar([
          { texto: 'A carga elétrica de qualquer gota de óleo é sempre um múltiplo inteiro de e (q = n·e).', ilusao: false },
          { texto: 'Uma gota pode possuir carga fracionária estável como 1,5·e ou 2,3·e livremente.', ilusao: true },
          { texto: 'Na queda livre sem campo elétrico, a gota atinge velocidade terminal por causa da viscosidade do ar.', ilusao: false }
        ]);
        return {
          enunciado: 'Destrua a ILUSÃO CLÁSSICA (carga contínua) e deixe as VERDADES passarem!',
          orbes: itens,
          dica: 'O grande marco do experimento de Millikan foi provar que a carga elétrica não é contínua, mas quantizada em pacotes elementares e.',
          explicacao: 'Cargas livres observadas em gotas de óleo são sempre múltiplos inteiros de e ≈ 1,602 × 10⁻¹⁹ C.'
        };
      }
    },
    {
      id: 'proj_michelson',
      tipo: 'projeteis',
      faseMin: 2,
      experimento: 'Interferômetro de Michelson',
      cor: '#f43f5e',
      titulo: 'Rajada Interferométrica: Ondas e Espelhos',
      tempoSeg: 20,
      gerar: function () {
        var itens = embaralhar([
          { texto: 'Deslocar o espelho móvel de Δd altera o caminho óptico em 2·Δd (ida e volta).', ilusao: false },
          { texto: 'Para avançar 1 franja completa, o espelho precisa mover uma distância inteira λ (e não λ/2).', ilusao: true },
          { texto: 'O experimento de Michelson-Morley não detectou o vento do éter luminífero.', ilusao: false }
        ]);
        return {
          enunciado: 'Intercepte a ILUSÃO (falsa) antes que atinja o Prof. Fóton!',
          orbes: itens,
          dica: 'Como o feixe vai até o espelho móvel e volta, Δ(caminho óptico) = 2·Δd. Para 2·Δd = λ, quanto vale Δd?',
          explicacao: 'Cada franja deslocada corresponde a Δd = λ/2, pois o feixe percorre o trecho duas vezes.'
        };
      }
    },
    {
      id: 'proj_leslie',
      tipo: 'projeteis',
      faseMin: 3,
      experimento: 'Cubo de Leslie',
      cor: '#fb923c',
      titulo: 'Rajada Térmica: As 4 Faces de Leslie',
      tempoSeg: 20,
      gerar: function () {
        var itens = embaralhar([
          { texto: 'À mesma temperatura, a face metálica polida emite mais radiação infravermelha do que a face preta fosca.', ilusao: true },
          { texto: 'Pela Lei de Kirchhoff, bons absorvedores de radiação térmica também são bons emissores.', ilusao: false },
          { texto: 'A face branca fosca apresenta emissividade alta no infravermelho, próxima à da face preta.', ilusao: false }
        ]);
        return {
          enunciado: 'Destrua a ILUSÃO sobre o Cubo de Leslie e deixe passar as VERDADES!',
          orbes: itens,
          dica: 'Superfícies metálicas polidas refletem bem o infravermelho e, portanto, têm emissividade muito baixa.',
          explicacao: 'A face metálica polida tem a MENOR emissividade entre as 4 faces do Cubo de Leslie.'
        };
      }
    },
    {
      id: 'proj_geiger',
      tipo: 'projeteis',
      faseMin: 3,
      experimento: 'Tubo Geiger-Müller',
      cor: '#22c55e',
      titulo: 'Rajada Nuclear: Detecção e Radiação de Fundo',
      tempoSeg: 20,
      gerar: function () {
        var itens = embaralhar([
          { texto: 'Mesmo sem fonte na bancada, o tubo registra contagens da radiação de fundo (background).', ilusao: false },
          { texto: 'Uma folha de papel comum bloqueia completamente a radiação gama de alta energia.', ilusao: true },
          { texto: 'A taxa de contagem de uma fonte pontual decai aproximadamente com 1/r² ao afastar o detector.', ilusao: false }
        ]);
        return {
          enunciado: 'Destrua a ILUSÃO perigosa sobre radiação e deixe passar as VERDADES!',
          orbes: itens,
          dica: 'Papel barra partículas alfa, mas raios gama são fótons muito penetrantes que exigem blindagem densa (como chumbo).',
          explicacao: 'Radiação gama exige materiais de alto número atômico e espessura (como chumbo) para atenuação significativa.'
        };
      }
    }
  ];

  /* ==========================================================================
     3. SABOTAGEM DE GRÁFICO (8 DIAGNÓSTICOS VISUAIS EM CANVAS)
     ========================================================================== */
  var ATAQUES_GRAFICO = [
    {
      id: 'graf_uv',
      tipo: 'grafico',
      faseMin: 1,
      experimento: 'Corpo Negro · Planck',
      cor: '#a78bfa',
      titulo: 'Sabotagem Espectral: Onde a Física Clássica Quebra?',
      tempoSeg: 20,
      gerar: function () {
        return {
          subtipo: 'rayleigh_planck',
          enunciado: 'A Catástrofe sobrepôs a curva clássica (Rayleigh-Jeans) à curva real de Planck. CLIQUE diretamente na região do gráfico onde ocorre a Catástrofe do Ultravioleta!',
          opcoes: [
            { id: 'uv', label: 'Região UV (λ curto / alta frequência): curva clássica diverge ao infinito', correta: true, zona: { x: 0.24, y: 0.28, r: 0.17 } },
            { id: 'pico', label: 'Pico de Wien (visível): onde a curva de Planck atinge máximo', correta: false, zona: { x: 0.48, y: 0.45, r: 0.14 } },
            { id: 'iv', label: 'Infravermelho (λ longo): onde as duas curvas concordam', correta: false, zona: { x: 0.78, y: 0.72, r: 0.16 } }
          ],
          dica: 'Rayleigh-Jeans funciona bem em grandes comprimentos de onda (direita), mas explode para infinito quando λ → 0 (esquerda)!',
          explicacao: 'A Catástrofe do Ultravioleta ocorre para λ pequeno (altas frequências), onde a previsão clássica diverge para o infinito.'
        };
      }
    },
    {
      id: 'graf_planck_reta',
      tipo: 'grafico',
      faseMin: 1,
      experimento: 'Constante de Planck',
      cor: '#a78bfa',
      titulo: 'Reta U₀ × ν Sabotada!',
      tempoSeg: 20,
      gerar: function () {
        return {
          subtipo: 'planck_reta',
          enunciado: 'No gráfico da tensão de corte U₀ em função da frequência ν, o que representa o COEFICIENTE ANGULAR (inclinação) desta reta?',
          opcoes: [
            { id: 'h_e', label: 'A razão h / e (constante de Planck dividida pela carga elementar)', correta: true },
            { id: 'phi', label: 'Apenas a função trabalho φ do metal', correta: false },
            { id: 'intensidade', label: 'A intensidade luminosa da lâmpada de mercúrio', correta: false }
          ],
          dica: 'Escreva e·U₀ = h·ν − φ e divida os dois lados por e: U₀ = (h/e)·ν − φ/e.',
          explicacao: 'Da equação U₀ = (h/e)ν − φ/e, a inclinação da reta é universal e vale h/e ≈ 4,136 × 10⁻¹⁵ V·s.'
        };
      }
    },
    {
      id: 'graf_stefan_vidro',
      tipo: 'grafico',
      faseMin: 2,
      experimento: 'Lei de Stefan-Boltzmann',
      cor: '#fb923c',
      titulo: 'Anomalia na Linearização V × (T⁴ − T₀⁴)',
      tempoSeg: 20,
      gerar: function () {
        return {
          subtipo: 'stefan_vidro',
          enunciado: 'Observe as duas curvas no gráfico V × (T⁴ − T₀⁴): a curva superior é sem filtro e a inferior despencou drasticamente. O que causou a queda na curva inferior?',
          opcoes: [
            { id: 'vidro', label: 'A janela de vidro inserida absorveu a maior parte do infravermelho térmico', correta: true },
            { id: 't0', label: 'A temperatura ambiente T₀ zerou subitamente', correta: false },
            { id: 'erro_t4', label: 'A Lei de Stefan-Boltzmann deixou de valer acima de 400 K', correta: false }
          ],
          dica: 'O vidro comum é transparente à luz visível, mas quase opaco à radiação infravermelha emitida pelo forno.',
          explicacao: 'A janela de vidro bloqueia a fração infravermelha da radiação do forno, reduzindo drasticamente o sinal da termopilha.'
        };
      }
    },
    {
      id: 'graf_millikan_hist',
      tipo: 'grafico',
      faseMin: 2,
      experimento: 'Gota de Óleo de Millikan',
      cor: '#facc15',
      titulo: 'Histograma de Cargas de Millikan',
      tempoSeg: 20,
      gerar: function () {
        return {
          subtipo: 'millikan_hist',
          enunciado: 'O gráfico exibe picos espaçados regularmente em 1,6; 3,2; 4,8 e 6,4 × 10⁻¹⁹ C, mas a Catástrofe inseriu um ponto fantasma em 2,4 × 10⁻¹⁹ C. Por que esse ponto é fisicamente impossível numa gota isolada?',
          opcoes: [
            { id: 'quant', label: 'Porque 2,4 × 10⁻¹⁹ C = 1,5·e viola a quantização da carga (n deve ser inteiro)', correta: true },
            { id: 'neg', label: 'Porque cargas de óleo nunca podem superar 2 × 10⁻¹⁹ C', correta: false },
            { id: 'peso', label: 'Porque a gravidade anula qualquer carga ímpar', correta: false }
          ],
          dica: 'Divida 2,4 × 10⁻¹⁹ C pela carga elementar e = 1,6 × 10⁻¹⁹ C.',
          explicacao: '2,4 / 1,6 = 1,5 elétrons! Como não existem frações livres de elétron na gota, esse ponto denuncia sabotagem.'
        };
      }
    },
    {
      id: 'graf_leslie_barras',
      tipo: 'grafico',
      faseMin: 2,
      experimento: 'Cubo de Leslie',
      cor: '#fb923c',
      titulo: 'Ordem Sabotada no Cubo de Leslie',
      tempoSeg: 20,
      gerar: function () {
        return {
          subtipo: 'leslie_barras',
          enunciado: 'A Catástrofe trocou uma barra no gráfico de emissão das 4 faces do Cubo de Leslie (todas à mesma temperatura T). Qual barra está claramente sabotada?',
          opcoes: [
            { id: 'polida', label: 'Face Metálica Polida aparecendo com emissão mais alta que a Preta Fosca', correta: true },
            { id: 'preta', label: 'Face Preta Fosca com alta emissividade (ε ≈ 0,95)', correta: false },
            { id: 'branca', label: 'Face Branca Fosca com emissão próxima à da Preta no infravermelho', correta: false }
          ],
          dica: 'Lembre-se da hierarquia real no Cubo de Leslie: Preta Fosca ≈ Branca Fosca > Metálica Fosca >> Metálica Polida.',
          explicacao: 'A face metálica polida tem a menor emissividade (ε muito baixo), jamais superando a face preta fosca.'
        };
      }
    },
    {
      id: 'graf_geiger_r2',
      tipo: 'grafico',
      faseMin: 3,
      experimento: 'Tubo Geiger-Müller',
      cor: '#22c55e',
      titulo: 'Curva de Atenuação com a Distância',
      tempoSeg: 20,
      gerar: function () {
        return {
          subtipo: 'geiger_r2',
          enunciado: 'No gráfico de Contagem Líquida vs. Distância r, ao dobrar a distância de 10 cm para 20 cm, qual comportamento confirma a lei geométrica da radiação?',
          opcoes: [
            { id: 'quarto', label: 'A taxa cai para aproximadamente 1/4 do valor inicial (I ∝ 1/r²)', correta: true },
            { id: 'metade', label: 'A taxa cai exatamente pela metade (I ∝ 1/r)', correta: false },
            { id: 'const', label: 'A taxa permanece constante porque fótons não perdem energia no ar', correta: false }
          ],
          dica: 'A radiação de uma fonte pontual se espalha sobre uma esfera de área 4πr².',
          explicacao: 'Dobrar r quadruplica a área da esfera (4πr²), reduzindo o fluxo por unidade de área a 1/4.'
        };
      }
    },
    {
      id: 'graf_carga_u_i2',
      tipo: 'grafico',
      faseMin: 3,
      experimento: 'Carga Específica (e/m)',
      cor: '#38bdf8',
      titulo: 'Linearização U × I² nas Bobinas de Helmholtz',
      tempoSeg: 20,
      gerar: function () {
        return {
          subtipo: 'carga_ui2',
          enunciado: 'Mantendo o raio r da órbita fixo no bulbo de feixe fino, por que plotamos a tensão de aceleração U em função de I² (e não de I)?',
          opcoes: [
            { id: 'linear', label: 'Porque U = (e/2m)·k²·r²·I², logo U × I² gera uma reta que permite extrair e/m', correta: true },
            { id: 'corrente', label: 'Porque a corrente elétrica nas bobinas é sempre negativa', correta: false },
            { id: 'tempo', label: 'Porque I² elimina a massa do elétron da equação', correta: false }
          ],
          dica: 'Combine ½mv² = eU com r = mv/(eB) e B = k·I: isole U em função de I!',
          explicacao: 'Como v ∝ √U e r ∝ v/I, manter r constante implica U ∝ I², produzindo uma reta perfeita para regressão linear.'
        };
      }
    },
    {
      id: 'graf_michelson_franjas',
      tipo: 'grafico',
      faseMin: 3,
      experimento: 'Interferômetro de Michelson',
      cor: '#f43f5e',
      titulo: 'Curva de Intensidade das Franjas',
      tempoSeg: 20,
      gerar: function () {
        return {
          subtipo: 'michelson_cos2',
          enunciado: 'No padrão senoidal de intensidade do Interferômetro de Michelson, quantas franjas completas (N) passam pelo centro quando o espelho móvel avança Δd = 5λ?',
          opcoes: [
            { id: 'dez', label: '10 franjas (pois N = 2·Δd / λ)', correta: true },
            { id: 'cinco', label: '5 franjas (pois N = Δd / λ)', correta: false },
            { id: 'duas', label: '2,5 franjas (pois N = Δd / 2λ)', correta: false }
          ],
          dica: 'Lembre do fator 2 da ida e volta do feixe no braço do espelho móvel: 2·Δd = N·λ!',
          explicacao: 'Com Δd = 5λ, a diferença de caminho óptico é 2·Δd = 10λ, deslocando exatamente 10 franjas.'
        };
      }
    }
  ];

  /* ==========================================================================
     4. CLÍMAX — COLAPSO DA FUNÇÃO DE ONDA (4 ATAQUES FINAIS DE ALTA TENSÃO)
     ========================================================================== */
  var ATAQUES_CLIMAX = [
    {
      id: 'climax_planck_h',
      tipo: 'climax',
      faseMin: 4,
      experimento: 'Raio de Planck · Quantização',
      cor: '#e5a93c',
      titulo: 'CLÍMAX: Dispare o Quantum de Planck!',
      tempoSeg: 18,
      gerar: function () {
        var nu = rand(5.0, 9.0, 0.5); // 10^14 Hz
        var Eev = +(4.136 * nu / 10).toFixed(2); // h*nu em eV (4.136e-15 * nu*1e14 = 0.4136*nu)
        return {
          subtipo: 'planck_climax',
          enunciado: 'A Catástrofe está divergindo ao infinito! Sintonize a energia do Raio de Planck (E = h·ν) para um fóton de frequência ν = ' + nu.toFixed(1) + ' × 10¹⁴ Hz (use h ≈ 4,14 × 10⁻¹⁵ eV·s) e colapse a função de onda!',
          label: 'Energia do Quantum E',
          unidade: 'eV',
          min: 1.0,
          max: 4.5,
          step: 0.05,
          inicial: 1.2,
          alvo: Eev,
          tolerancia: 0.16,
          parametros: { nu: nu },
          dica: 'Multiplique 0,414 × ' + nu.toFixed(1) + ' (pois 4,14×10⁻¹⁵ × 10¹⁴ = 0,414 eV).',
          explicacao: 'E = h·ν = 4,136×10⁻¹⁵ × ' + nu.toFixed(1) + '×10¹⁴ ≈ ' + Eev.toFixed(2) + ' eV!'
        };
      }
    },
    {
      id: 'climax_em_const',
      tipo: 'climax',
      faseMin: 4,
      experimento: 'Síntese · Carga Específica',
      cor: '#38bdf8',
      titulo: 'CLÍMAX: Trave a Constante Universal e/m!',
      tempoSeg: 18,
      gerar: function () {
        return {
          subtipo: 'constante_em',
          enunciado: 'Trave o calibrador na ordem de grandeza oficial da razão carga-massa do elétron (e/mₑ, em ×10¹¹ C/kg) para estabilizar o núcleo do laboratório!',
          label: 'Razão e/mₑ',
          unidade: '×10¹¹ C/kg',
          min: 0.5,
          max: 3.5,
          step: 0.04,
          inicial: 0.6,
          alvo: 1.76,
          tolerancia: 0.12,
          parametros: {},
          dica: 'e ≈ 1,602 × 10⁻¹⁹ C dividido por mₑ ≈ 9,109 × 10⁻³¹ kg resulta em algo próximo de 1,76 × 10¹¹ C/kg.',
          explicacao: 'O valor CODATA oficial da carga específica do elétron é e/mₑ = 1,7588 × 10¹¹ C/kg.'
        };
      }
    },
    {
      id: 'climax_millikan_e',
      tipo: 'climax',
      faseMin: 4,
      experimento: 'Síntese · Carga Elementar',
      cor: '#facc15',
      titulo: 'CLÍMAX: Trave o Quantum de Carga Elétrica!',
      tempoSeg: 18,
      gerar: function () {
        var n = pick([3, 4, 5]);
        var qAlvo = +(n * 1.60).toFixed(2);
        return {
          subtipo: 'quantum_carga',
          enunciado: 'O escudo exige exatamente n = ' + n + ' elétrons confinados! Ajuste a carga total q = n·e (em ×10⁻¹⁹ C) para selar a brecha clássica!',
          label: 'Carga Quantizada q',
          unidade: '×10⁻¹⁹ C',
          min: 1.0,
          max: 10.0,
          step: 0.1,
          inicial: 1.0,
          alvo: qAlvo,
          tolerancia: 0.25,
          parametros: { n: n },
          dica: 'Multiplique n = ' + n + ' pela carga elementar e ≈ 1,60 × 10⁻¹⁹ C.',
          explicacao: 'Para n = ' + n + ', q = ' + n + ' × 1,60×10⁻¹⁹ C = ' + qAlvo.toFixed(2) + ' × 10⁻¹⁹ C.'
        };
      }
    },
    {
      id: 'climax_stefan_razao',
      tipo: 'climax',
      faseMin: 4,
      experimento: 'Síntese · Potência T⁴',
      cor: '#fb923c',
      titulo: 'CLÍMAX: Contenção Térmica Quântica!',
      tempoSeg: 18,
      gerar: function () {
        var mult = pick([2, 3]);
        var alvo = Math.pow(mult, 4); // 16 ou 81
        return {
          subtipo: 'potencia_t4',
          enunciado: 'A temperatura absoluta T do núcleo do Boss multiplicou por ' + mult + '×! Por qual fator a potência irradiada (Lei de Stefan-Boltzmann) aumentou? Trave o absorvedor exatamente nesse fator!',
          label: 'Fator de Aumento da Potência',
          unidade: '×',
          min: 2,
          max: 90,
          step: 1,
          inicial: 4,
          alvo: alvo,
          tolerancia: 2,
          parametros: { mult: mult },
          dica: 'Se P ∝ T⁴, multiplicar T por ' + mult + ' multiplica a potência por ' + mult + '⁴!',
          explicacao: 'Pela Lei de Stefan-Boltzmann, (' + mult + 'T)⁴ = ' + alvo + '·T⁴ (' + alvo + ' vezes maior)!'
        };
      }
    }
  ];

  var TODOS_PADROES = []
    .concat(ATAQUES_CALIBRACAO)
    .concat(ATAQUES_PROJETEIS)
    .concat(ATAQUES_GRAFICO)
    .concat(ATAQUES_CLIMAX);

  function montarFilaCampanha() {
    // 10 encontros dinâmicos e variados em 4 fases (nunca 2 iguais seguidos):
    // Fase 1 (3): 1 calibração + 1 projéteis + 1 gráfico
    // Fase 2 (3): 1 calibração + 1 projéteis + 1 gráfico
    // Fase 3 (3): 1 calibração + 1 projéteis + 1 gráfico
    // Fase 4 Clímax (1): 1 ataque final de quantização
    var cals = embaralhar(ATAQUES_CALIBRACAO);
    var projs = embaralhar(ATAQUES_PROJETEIS);
    var grafs = embaralhar(ATAQUES_GRAFICO);
    var clims = embaralhar(ATAQUES_CLIMAX);

    return [
      { fase: 1, padrao: cals[0] },
      { fase: 1, padrao: projs[0] },
      { fase: 1, padrao: grafs[0] },
      { fase: 2, padrao: cals[1] },
      { fase: 2, padrao: grafs[1] },
      { fase: 2, padrao: projs[1] },
      { fase: 3, padrao: cals[2] },
      { fase: 3, padrao: projs[2] },
      { fase: 3, padrao: grafs[2] },
      { fase: 4, padrao: clims[0] }
    ];
  }

  function montarFilaBossRush28() {
    // Todos os 28 padrões em ordem aleatória (com clímax nos últimos 4)
    var base = embaralhar([]
      .concat(ATAQUES_CALIBRACAO)
      .concat(ATAQUES_PROJETEIS)
      .concat(ATAQUES_GRAFICO));
    var clims = embaralhar(ATAQUES_CLIMAX);
    var fila = [];
    base.forEach(function (p, idx) {
      var fase = idx < 8 ? 1 : (idx < 16 ? 2 : 3);
      fila.push({ fase: fase, padrao: p });
    });
    clims.forEach(function (p) {
      fila.push({ fase: 4, padrao: p });
    });
    return fila;
  }

  global.BossCatastrofeDados = {
    TOTAL_PADROES: TODOS_PADROES.length,
    ATAQUES_CALIBRACAO: ATAQUES_CALIBRACAO,
    ATAQUES_PROJETEIS: ATAQUES_PROJETEIS,
    ATAQUES_GRAFICO: ATAQUES_GRAFICO,
    ATAQUES_CLIMAX: ATAQUES_CLIMAX,
    TODOS_PADROES: TODOS_PADROES,
    montarFilaCampanha: montarFilaCampanha,
    montarFilaBossRush28: montarFilaBossRush28
  };
})(window);
