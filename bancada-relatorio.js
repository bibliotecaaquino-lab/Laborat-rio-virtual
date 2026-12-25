/**
 * bancada-relatorio.js
 * Motor da Estacao de Relatorio FCT-Unesp (analise-dados.html)
 * Importa automaticamente os CSVs dos 9 simuladores do Laboratorio Virtual,
 * executa as analises dos 10 roteiros da Profa. Aghda, desenha graficos
 * especializados (linear, multi-series, parabola, histograma, polar) e
 * exporta PNG em alta resolucao (ABNT) e planilha formatada (.xls) offline.
 */
(function (global) {
  "use strict";

  var MU0 = 4 * Math.PI * 1e-7;
  var E_CODATA = 1.602176634e-19;
  var H_CODATA = 6.62607015e-34;
  var EM_CODATA = 1.7588200108e11;
  var LAMBDA_HENE = 632.8;

  // Paleta de series (alto contraste em fundo claro e escuro)
  var PALETA_SERIES = [
    "#0284c7", "#ea580c", "#16a34a", "#9333ea", "#e11d48", "#ca8a04", "#0d9488"
  ];

  // ================== UTILITARIOS NUMERICOS ==================
  function parseNum(v) {
    if (typeof v === "number") return isFinite(v) ? v : NaN;
    if (typeof v !== "string") return NaN;
    var s = v.trim().replace(/^"|"$/g, "").replace(/\s+/g, "").replace(",", ".");
    if (!s) return NaN;
    return Number(s);
  }

  function fmtSci(val, dec) {
    if (!isFinite(val)) return "--";
    var abs = Math.abs(val);
    if (abs === 0) return "0";
    if (abs < 1e-3 || abs >= 1e5) return val.toExponential(dec !== undefined ? dec : 3).replace(".", ",");
    return Number(val.toPrecision(4)).toString().replace(".", ",");
  }

  function fmtFix(val, casas) {
    if (!isFinite(val)) return "--";
    return val.toFixed(casas !== undefined ? casas : 2).replace(".", ",");
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function mediaEDesvio(arr) {
    var vals = arr.filter(function (v) { return isFinite(v); });
    var n = vals.length;
    if (!n) return { n: 0, media: NaN, dp: NaN, erroPadrao: NaN };
    var soma = 0;
    for (var i = 0; i < n; i++) soma += vals[i];
    var media = soma / n;
    if (n < 2) return { n: n, media: media, dp: NaN, erroPadrao: NaN };
    var sq = 0;
    for (var j = 0; j < n; j++) sq += (vals[j] - media) * (vals[j] - media);
    var dp = Math.sqrt(sq / (n - 1));
    return { n: n, media: media, dp: dp, erroPadrao: dp / Math.sqrt(n) };
  }

  function calcularOLS(pts) {
    var n = pts.length;
    if (n < 2) return null;
    var sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (var i = 0; i < n; i++) {
      var x = pts[i].x, y = pts[i].y;
      sx += x; sy += y; sxx += x * x; sxy += x * y;
    }
    var denom = n * sxx - sx * sx;
    if (Math.abs(denom) < 1e-30) return null;
    var a = (n * sxy - sx * sy) / denom;
    var b = (sy - a * sx) / n;
    var yMed = sy / n;
    var ssRes = 0, ssTot = 0;
    for (var j = 0; j < n; j++) {
      var res = pts[j].y - (a * pts[j].x + b);
      ssRes += res * res;
      var dy = pts[j].y - yMed;
      ssTot += dy * dy;
    }
    var r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 1;
    var r = (a >= 0 ? 1 : -1) * Math.sqrt(r2);
    var syErr = n > 2 ? Math.sqrt(ssRes / (n - 2)) : NaN;
    var sigmaA = n > 2 ? syErr * Math.sqrt(n / denom) : NaN;
    var sigmaB = n > 2 ? syErr * Math.sqrt(sxx / denom) : NaN;
    return { n: n, a: a, b: b, sigmaA: sigmaA, sigmaB: sigmaB, syErr: syErr, r2: r2, r: r };
  }

  function calcularParabolaOrigem(pts) {
    // Ajuste y = A * x^2
    var n = pts.length;
    if (n < 2) return null;
    var s4 = 0, sx2y = 0, sy = 0;
    for (var i = 0; i < n; i++) {
      var x2 = pts[i].x * pts[i].x;
      s4 += x2 * x2;
      sx2y += x2 * pts[i].y;
      sy += pts[i].y;
    }
    if (s4 < 1e-30) return null;
    var A = sx2y / s4;
    var yMed = sy / n;
    var ssRes = 0, ssTot = 0;
    for (var j = 0; j < n; j++) {
      var pred = A * pts[j].x * pts[j].x;
      ssRes += (pts[j].y - pred) * (pts[j].y - pred);
      ssTot += (pts[j].y - yMed) * (pts[j].y - yMed);
    }
    var r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 1;
    return { n: n, A: A, r2: r2 };
  }

  // ================== PARSER CSV ROBUSTO ==================
  function splitCSVLine(line, sep) {
    var res = [];
    var cur = "";
    var inQ = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        inQ = !inQ;
      } else if (ch === sep && !inQ) {
        res.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    res.push(cur.trim());
    return res;
  }

  function parseCSV(text) {
    var clean = String(text || "").replace(/^\ufeff/, "");
    var rawLines = clean.split(/\r?\n/);
    var nonEmpty = [];
    for (var i = 0; i < rawLines.length; i++) {
      var t = rawLines[i].trim();
      if (t) nonEmpty.push(t);
    }
    if (!nonEmpty.length) return { headers: [], rows: [], sep: ";" };
    var first = nonEmpty[0];
    var sc = (first.match(/;/g) || []).length;
    var cm = (first.match(/,/g) || []).length;
    var tb = (first.match(/\t/g) || []).length;
    var sep = sc >= cm && sc >= tb ? ";" : (tb > cm ? "\t" : ",");
    var headers = splitCSVLine(first, sep).map(function (h) {
      return h.replace(/^"|"$/g, "").trim();
    });
    var rows = [];
    for (var r = 1; r < rawLines.length; r++) {
      var line = rawLines[r].trim();
      if (!line) break; // Para antes do bloco de rodape (ex: planck_dados.csv)
      var cols = splitCSVLine(line, sep);
      if (cols.length < 2) continue;
      var obj = {};
      for (var c = 0; c < headers.length; c++) {
        obj[headers[c]] = cols[c] !== undefined ? cols[c].replace(/^"|"$/g, "").trim() : "";
      }
      rows.push(obj);
    }
    return { headers: headers, rows: rows, sep: sep };
  }

  function detectarExperimentoCSV(filename, headers) {
    var fn = String(filename || "").toLowerCase();
    var h = headers.map(function (x) { return x.toLowerCase(); }).join("|");

    if (fn.indexOf("planck") >= 0 || (h.indexOf("nu_thz") >= 0 && h.indexOf("u0_v") >= 0)) return "planck";
    if (fn.indexOf("filtro_wien") >= 0 || (h.indexOf("ua_kv") >= 0 && h.indexOf("i_ma") >= 0 && h.indexOf("modo") < 0)) return "wien";
    if (fn.indexOf("thomson") >= 0 || (h.indexOf("modo") >= 0 && h.indexOf("ua_kv") >= 0 && h.indexOf("x_cm") >= 0)) return "thomson";
    if (fn.indexOf("carga_especifica") >= 0 || (h.indexOf("i2_a2") >= 0 && h.indexOf("e_m_c_kg") >= 0)) return "carga";
    if (fn.indexOf("michelson") >= 0 || (h.indexOf("voltas_n") >= 0 && h.indexOf("franjas_z") >= 0)) return "michelson";
    if (fn.indexOf("stefan") >= 0 || (h.indexOf("t4_menos_t04_x1e10") >= 0 && h.indexOf("u_mv") >= 0)) return "stefan";
    if (fn.indexOf("leslie") >= 0 || (h.indexOf("face") >= 0 && h.indexOf("u_uv") >= 0)) return "leslie";
    if (fn.indexOf("millikan") >= 0 || (h.indexOf("q_cunningham") >= 0 || h.indexOf("q0_1e-19c") >= 0)) return "millikan";
    if (fn.indexOf("geiger") >= 0 || h.indexOf("pulsos_n") >= 0 || h.indexOf("taxa_s-1") >= 0) {
      if (fn.indexOf("parte3") >= 0 || h.indexOf("angulo_graus") >= 0) return "geiger3";
      if (fn.indexOf("parte2") >= 0 || h.indexOf("diafragma") >= 0 || h.indexOf("area_mm2") >= 0) return "geiger2";
      return "geiger1";
    }
    return "livre";
  }

  // ================== METADADOS DOS 11 ROTEIROS ==================
  var ROTEIROS = {
    planck: {
      id: "planck",
      nome: "Constante de Planck",
      area: "Efeito Fotoelétrico",
      corHex: "#7c3aed",
      corVar: "var(--cor-fotoeletrico)",
      tipoGrafico: "linear",
      csvEsperado: "planck_dados.csv",
      titulo: "Efeito Fotoelétrico: Potencial de Corte U₀ × Frequência ν",
      xlabel: "Frequência ν (THz)",
      ylabel: "Potencial de corte U₀ (V)",
      dicaRoteiro: "Roteiro Profa. Aghda: Lâmpada de Hg (578, 546, 436 e 405 nm). Inclinação ΔU₀/Δν = h/e.",
      colunas: [
        { key: "filtro", label: "Filtro / Cor", tipo: "txt" },
        { key: "lambda", label: "λ (nm)", tipo: "num" },
        { key: "nu", label: "ν (THz)", tipo: "num" },
        { key: "u0", label: "U₀ (V)", tipo: "num" }
      ],
      exemplo: [
        { filtro: "Amarelo (Hg)", lambda: 578, nu: 518.67, u0: 0.64 },
        { filtro: "Verde (Hg)", lambda: 546, nu: 549.07, u0: 0.77 },
        { filtro: "Azul (Hg)", lambda: 436, nu: 687.60, u0: 1.35 },
        { filtro: "Violeta (Hg)", lambda: 405, nu: 740.23, u0: 1.56 }
      ]
    },
    thomson: {
      id: "thomson",
      nome: "Tubo de Thomson",
      area: "Elétron",
      corHex: "#0284c7",
      corVar: "var(--cor-eletron)",
      tipoGrafico: "parabola",
      csvEsperado: "tubo_de_thomson_dados.csv",
      titulo: "Tubo de Thomson: Trajetória y × x (Campos E e B)",
      xlabel: "Posição horizontal x (cm)",
      ylabel: "Deflexão vertical y (cm)",
      dicaRoteiro: "Roteiro Profa. Aghda: U<sub>A</sub> = 4,0 kV, d = 5,5 cm. Campo elétrico com fator de borda 0,75: y = 0,75·(U<sub>P</sub> / 4·U<sub>A</sub>·d)·x².",
      colunas: [
        { key: "serie", label: "Série (modo / parâm.)", tipo: "txt" },
        { key: "modo", label: "Modo", tipo: "txt" },
        { key: "ua", label: "U<sub>A</sub> (kV)", tipo: "num" },
        { key: "param", label: "U<sub>P</sub> (kV) ou I (mA)", tipo: "num" },
        { key: "x", label: "x (cm)", tipo: "num" },
        { key: "y", label: "y (cm)", tipo: "num" }
      ],
      exemplo: [
        { serie: "Elétrico Uₚ=2 kV (+y)", modo: "eletrico", ua: 4.0, param: 2.0, d_cm: 5.5, x: 2, y: 0.07 },
        { serie: "Elétrico Uₚ=2 kV (+y)", modo: "eletrico", ua: 4.0, param: 2.0, d_cm: 5.5, x: 4, y: 0.27 },
        { serie: "Elétrico Uₚ=2 kV (+y)", modo: "eletrico", ua: 4.0, param: 2.0, d_cm: 5.5, x: 6, y: 0.61 },
        { serie: "Elétrico Uₚ=2 kV (+y)", modo: "eletrico", ua: 4.0, param: 2.0, d_cm: 5.5, x: 8, y: 1.09 },
        { serie: "Elétrico Uₚ=3 kV (+y)", modo: "eletrico", ua: 4.0, param: 3.0, d_cm: 5.5, x: 2, y: 0.10 },
        { serie: "Elétrico Uₚ=3 kV (+y)", modo: "eletrico", ua: 4.0, param: 3.0, d_cm: 5.5, x: 4, y: 0.41 },
        { serie: "Elétrico Uₚ=3 kV (+y)", modo: "eletrico", ua: 4.0, param: 3.0, d_cm: 5.5, x: 6, y: 0.92 },
        { serie: "Elétrico Uₚ=3 kV (+y)", modo: "eletrico", ua: 4.0, param: 3.0, d_cm: 5.5, x: 8, y: 1.63 },
        { serie: "Elétrico Uₚ=5 kV (+y)", modo: "eletrico", ua: 4.0, param: 5.0, d_cm: 5.5, x: 2, y: 0.17 },
        { serie: "Elétrico Uₚ=5 kV (+y)", modo: "eletrico", ua: 4.0, param: 5.0, d_cm: 5.5, x: 4, y: 0.68 },
        { serie: "Elétrico Uₚ=5 kV (+y)", modo: "eletrico", ua: 4.0, param: 5.0, d_cm: 5.5, x: 6, y: 1.53 },
        { serie: "Elétrico Uₚ=5 kV (+y)", modo: "eletrico", ua: 4.0, param: 5.0, d_cm: 5.5, x: 8, y: 2.71 }
      ]
    },
    wien: {
      id: "wien",
      nome: "Filtro de Wien",
      area: "Elétron",
      corHex: "#0284c7",
      corVar: "var(--cor-eletron)",
      tipoGrafico: "linear",
      csvEsperado: "filtro_wien_thomson_dados.csv",
      titulo: "Filtro de Velocidades de Wien: (E/B)² × 2·Uₐ",
      xlabel: "2·Uₐ (V)",
      ylabel: "(E/B)² (×10¹⁵ m²/s²)",
      dicaRoteiro: "Roteiro Profa. Aghda: Pares compensados (U<sub>P</sub>, I) para U<sub>A</sub> = 3, 4 e 5 kV. E<sub>exp</sub> = 0,75·(U<sub>P</sub>/d), B = μ₀·(4/5)<sup>3/2</sup>·(320·I/0,067).",
      colunas: [
        { key: "ua", label: "U<sub>A</sub> (kV)", tipo: "num" },
        { key: "up", label: "U<sub>P</sub> (kV)", tipo: "num" },
        { key: "i_ma", label: "I (mA)", tipo: "num" },
        { key: "d_cm", label: "d (cm)", tipo: "num" }
      ],
      exemplo: [
        { ua: 3.0, up: 2.0, i_ma: 194, d_cm: 5.5 },
        { ua: 4.0, up: 3.0, i_ma: 252, d_cm: 5.5 },
        { ua: 5.0, up: 4.0, i_ma: 300, d_cm: 5.5 }
      ]
    },
    carga: {
      id: "carga",
      nome: "Carga Específica (e/m)",
      area: "Elétron",
      corHex: "#0284c7",
      corVar: "var(--cor-eletron)",
      tipoGrafico: "linear",
      csvEsperado: "carga_especifica_eletron_dados.csv",
      titulo: "Carga Específica do Elétron: Tensão U × I² (r = 4,0 cm)",
      xlabel: "Corrente ao quadrado I² (A²)",
      ylabel: "Tensão aceleradora U (V)",
      dicaRoteiro: "Roteiro Profa. Aghda: Raio fixo r = 0,04 m (diâmetro 8 cm), U de 300 V a 200 V. Inclinação α fornece e/m<sub>e</sub> = 2·α / (r²·k²).",
      colunas: [
        { key: "u", label: "U (V)", tipo: "num" },
        { key: "i", label: "I (A)", tipo: "num" },
        { key: "r_cm", label: "r (cm)", tipo: "num" }
      ],
      exemplo: [
        { u: 200, i: 1.53, r_cm: 4.0 },
        { u: 220, i: 1.61, r_cm: 4.0 },
        { u: 240, i: 1.68, r_cm: 4.0 },
        { u: 260, i: 1.75, r_cm: 4.0 },
        { u: 280, i: 1.81, r_cm: 4.0 },
        { u: 300, i: 1.88, r_cm: 4.0 }
      ]
    },
    michelson: {
      id: "michelson",
      nome: "Interferômetro de Michelson",
      area: "Óptica",
      corHex: "#e11d48",
      corVar: "var(--cor-optica)",
      tipoGrafico: "linear",
      csvEsperado: "interferometro_michelson_dados.csv",
      titulo: "Interferômetro de Michelson: Deslocamento Δs × Franjas Z",
      xlabel: "Número de franjas contadas Z",
      ylabel: "Deslocamento do espelho Δs (µm)",
      dicaRoteiro: "Roteiro Profa. Aghda: N = 1, 2, 3 voltas (Δs = 5 µm·N). O dobro da inclinação fornece λ = 2·Δs / Z (Laser He-Ne: 632,8 nm).",
      colunas: [
        { key: "n_voltas", label: "Voltas N", tipo: "num" },
        { key: "ds_um", label: "Δs (µm)", tipo: "num" },
        { key: "z", label: "Franjas Z", tipo: "num" }
      ],
      exemplo: [
        { n_voltas: 1, ds_um: 5.0, z: 16 },
        { n_voltas: 2, ds_um: 10.0, z: 32 },
        { n_voltas: 3, ds_um: 15.0, z: 47 },
        { n_voltas: 4, ds_um: 20.0, z: 63 }
      ]
    },
    stefan: {
      id: "stefan",
      nome: "Lei de Stefan-Boltzmann",
      area: "Radiação Térmica",
      corHex: "#ea580c",
      corVar: "var(--cor-termica)",
      tipoGrafico: "multi-linear",
      csvEsperado: "stefan_boltzmann_dados.csv",
      titulo: "Corpo Negro (Stefan-Boltzmann): U × (T⁴ - T₀⁴)",
      xlabel: "T⁴ - T₀⁴ (×10¹⁰ K⁴)",
      ylabel: "Tensão na termopilha U (mV)",
      dicaRoteiro: "Roteiro Profa. Aghda: Aquecimento (U↑) e Resfriamento (U↓) de 25 °C a 450 °C. Ambas as séries devem alinhar em reta passando próximo à origem.",
      colunas: [
        { key: "modo", label: "Série", tipo: "txt" },
        { key: "tc", label: "T (°C)", tipo: "num" },
        { key: "t0c", label: "T₀ (°C)", tipo: "num" },
        { key: "u_mv", label: "U (mV)", tipo: "num" }
      ],
      exemplo: [
        { modo: "Aquecimento (U↑)", tc: 100, t0c: 25, u_mv: 0.42 },
        { modo: "Aquecimento (U↑)", tc: 200, t0c: 25, u_mv: 1.54 },
        { modo: "Aquecimento (U↑)", tc: 300, t0c: 25, u_mv: 3.75 },
        { modo: "Aquecimento (U↑)", tc: 400, t0c: 25, u_mv: 7.31 },
        { modo: "Aquecimento (U↑)", tc: 450, t0c: 25, u_mv: 9.82 },
        { modo: "Resfriamento (U↓)", tc: 400, t0c: 25, u_mv: 7.18 },
        { modo: "Resfriamento (U↓)", tc: 300, t0c: 25, u_mv: 3.68 },
        { modo: "Resfriamento (U↓)", tc: 200, t0c: 25, u_mv: 1.49 },
        { modo: "Resfriamento (U↓)", tc: 100, t0c: 25, u_mv: 0.40 }
      ]
    },
    leslie: {
      id: "leslie",
      nome: "Cubo de Leslie",
      area: "Radiação Térmica",
      corHex: "#ea580c",
      corVar: "var(--cor-termica)",
      tipoGrafico: "multi-linear",
      csvEsperado: "cubo_de_leslie_dados.csv",
      titulo: "Cubo de Leslie: Comparação das 4 Faces em U × (T⁴ - T₀⁴)",
      xlabel: "T⁴ - T₀⁴ (×10⁹ K⁴)",
      ylabel: "Tensão na termopilha U (µV)",
      dicaRoteiro: "Roteiro Profa. Aghda: Compare as inclinações das 4 faces (Preta, Branca, Metálica Fosca, Metálica Polida) para obter as emissividades relativas ε.",
      colunas: [
        { key: "face", label: "Face", tipo: "txt" },
        { key: "tc", label: "T (°C)", tipo: "num" },
        { key: "t0c", label: "T₀ (°C)", tipo: "num" },
        { key: "u_uv", label: "U (µV)", tipo: "num" }
      ],
      exemplo: [
        { face: "Preta Fosca", tc: 45, t0c: 24, u_uv: 112 },
        { face: "Preta Fosca", tc: 65, t0c: 24, u_uv: 248 },
        { face: "Preta Fosca", tc: 85, t0c: 24, u_uv: 416 },
        { face: "Branca Fosca", tc: 45, t0c: 24, u_uv: 101 },
        { face: "Branca Fosca", tc: 65, t0c: 24, u_uv: 224 },
        { face: "Branca Fosca", tc: 85, t0c: 24, u_uv: 375 },
        { face: "Metálica Fosca", tc: 45, t0c: 24, u_uv: 29 },
        { face: "Metálica Fosca", tc: 65, t0c: 24, u_uv: 64 },
        { face: "Metálica Fosca", tc: 85, t0c: 24, u_uv: 108 },
        { face: "Metálica Polida", tc: 45, t0c: 24, u_uv: 9 },
        { face: "Metálica Polida", tc: 65, t0c: 24, u_uv: 19 },
        { face: "Metálica Polida", tc: 85, t0c: 24, u_uv: 32 }
      ]
    },
    millikan: {
      id: "millikan",
      nome: "Gota de Óleo de Millikan",
      area: "Física Atômica",
      corHex: "#b45309",
      corVar: "var(--cor-atomica)",
      tipoGrafico: "histogram",
      csvEsperado: "gota_de_oleo_millikan_dados.csv",
      titulo: "Millikan: Histograma Quantizado das Cargas q (com Cunningham)",
      xlabel: "Carga elétrica da gota q (×10⁻¹⁹ C)",
      ylabel: "Frequência (número de gotas)",
      dicaRoteiro: "Roteiro Profa. Aghda: 20 a 30 gotas com correção de Cunningham. Os picos do histograma aparecem nos múltiplos inteiros n·e (1,602 × 10⁻¹⁹ C).",
      colunas: [
        { key: "metodo", label: "Método", tipo: "txt" },
        { key: "u", label: "U (V)", tipo: "num" },
        { key: "q_19", label: "q (×10⁻¹⁹ C)", tipo: "num" },
        { key: "n_est", label: "n (inteiro)", tipo: "num" }
      ],
      exemplo: [
        { metodo: "Queda/Subida", u: 410, q_19: 1.58, n_est: 1 },
        { metodo: "Queda/Subida", u: 395, q_19: 1.63, n_est: 1 },
        { metodo: "Flutuação", u: 422, q_19: 1.61, n_est: 1 },
        { metodo: "Queda/Subida", u: 350, q_19: 3.16, n_est: 2 },
        { metodo: "Queda/Subida", u: 340, q_19: 3.24, n_est: 2 },
        { metodo: "Flutuação", u: 360, q_19: 3.19, n_est: 2 },
        { metodo: "Queda/Subida", u: 335, q_19: 3.28, n_est: 2 },
        { metodo: "Queda/Subida", u: 295, q_19: 4.76, n_est: 3 },
        { metodo: "Flutuação", u: 302, q_19: 4.85, n_est: 3 },
        { metodo: "Queda/Subida", u: 290, q_19: 4.81, n_est: 3 },
        { metodo: "Queda/Subida", u: 255, q_19: 6.36, n_est: 4 },
        { metodo: "Flutuação", u: 260, q_19: 6.44, n_est: 4 }
      ]
    },
    geiger1: {
      id: "geiger1",
      nome: "Geiger-Müller (Parte 1: N × t)",
      area: "Física Nuclear",
      corHex: "#15803d",
      corVar: "var(--cor-nuclear)",
      tipoGrafico: "multi-linear",
      csvEsperado: "geiger_muller_parte1_dados.csv",
      titulo: "Geiger-Müller (Parte 1): Contagens N × Tempo t",
      xlabel: "Tempo de medição t (s)",
      ylabel: "Número de pulsos N",
      dicaRoteiro: "Roteiro Profa. Aghda (Parte 1): Coleta de 30 s a 180 s para verificar taxa constante (inclinação = taxa em s⁻¹) e descontar radiação de fundo N₀.",
      colunas: [
        { key: "arranjo", label: "Arranjo", tipo: "txt" },
        { key: "t", label: "t (s)", tipo: "num" },
        { key: "n", label: "Pulsos N", tipo: "num" }
      ],
      exemplo: [
        { arranjo: "Manto de gás (N₁)", t: 30, n: 185 },
        { arranjo: "Manto de gás (N₁)", t: 60, n: 364 },
        { arranjo: "Manto de gás (N₁)", t: 90, n: 552 },
        { arranjo: "Manto de gás (N₁)", t: 120, n: 731 },
        { arranjo: "Manto de gás (N₁)", t: 150, n: 912 },
        { arranjo: "Manto de gás (N₁)", t: 180, n: 1096 },
        { arranjo: "Fundo (N₀)", t: 30, n: 14 },
        { arranjo: "Fundo (N₀)", t: 60, n: 27 },
        { arranjo: "Fundo (N₀)", t: 120, n: 55 },
        { arranjo: "Fundo (N₀)", t: 180, n: 82 }
      ]
    },
    geiger2: {
      id: "geiger2",
      nome: "Geiger-Müller (Parte 2: Diafragmas)",
      area: "Física Nuclear",
      corHex: "#15803d",
      corVar: "var(--cor-nuclear)",
      tipoGrafico: "linear",
      csvEsperado: "geiger_muller_parte2_dados.csv",
      titulo: "Geiger-Müller (Parte 2): Taxa de Contagem × Área do Diafragma",
      xlabel: "Área do diafragma de chumbo A (mm²)",
      ylabel: "Taxa de contagem R (s⁻¹)",
      dicaRoteiro: "Roteiro Profa. Aghda (Parte 2): Diafragmas de chumbo (Ø = 3,0 mm, 4,2 mm e 5,2 mm). A taxa cresce linearmente com a área A = π·(Ø/2)².",
      colunas: [
        { key: "diafragma", label: "Diafragma", tipo: "txt" },
        { key: "area", label: "Área (mm²)", tipo: "num" },
        { key: "t", label: "t (s)", tipo: "num" },
        { key: "n", label: "Pulsos N", tipo: "num" }
      ],
      exemplo: [
        { diafragma: "Ø = 3,0 mm", area: 7.07, t: 60, n: 118 },
        { diafragma: "Ø = 4,2 mm", area: 13.85, t: 60, n: 229 },
        { diafragma: "Ø = 5,2 mm", area: 21.24, t: 60, n: 352 }
      ]
    },
    geiger3: {
      id: "geiger3",
      nome: "Geiger-Müller (Parte 3: Polar)",
      area: "Física Nuclear",
      corHex: "#15803d",
      corVar: "var(--cor-nuclear)",
      tipoGrafico: "polar",
      csvEsperado: "geiger_muller_parte3_dados.csv",
      titulo: "Geiger-Müller (Parte 3): Distribuição Angular de Emissão (-45° a +45°)",
      xlabel: "Ângulo θ (graus)",
      ylabel: "Taxa de contagem R (s⁻¹)",
      dicaRoteiro: "Roteiro Profa. Aghda (Parte 3): Medidas de -45° a +45° (passo 15°). O diagrama polar confirma a direcionalidade/isotropia da emissão.",
      colunas: [
        { key: "angulo", label: "Ângulo (°)", tipo: "num" },
        { key: "t", label: "t (s)", tipo: "num" },
        { key: "n", label: "Pulsos N", tipo: "num" }
      ],
      exemplo: [
        { angulo: -45, t: 60, n: 162 },
        { angulo: -30, t: 60, n: 248 },
        { angulo: -15, t: 60, n: 318 },
        { angulo: 0, t: 60, n: 356 },
        { angulo: 15, t: 60, n: 322 },
        { angulo: 30, t: 60, n: 244 },
        { angulo: 45, t: 60, n: 158 }
      ]
    },
    livre: {
      id: "livre",
      nome: "Modo Livre (x, y)",
      area: "Personalizado",
      corHex: "#64748b",
      corVar: "var(--accent)",
      tipoGrafico: "linear",
      csvEsperado: "Qualquer CSV de 2 colunas",
      titulo: "Regressão Linear Personalizada",
      xlabel: "Eixo X",
      ylabel: "Eixo Y",
      dicaRoteiro: "Modo livre: digite ou cole qualquer tabela (x, y) da aula presencial ou de outro experimento.",
      colunas: [
        { key: "x", label: "x", tipo: "num" },
        { key: "y", label: "y", tipo: "num" }
      ],
      exemplo: [
        { x: 1, y: 2.1 },
        { x: 2, y: 4.0 },
        { x: 3, y: 5.9 },
        { x: 4, y: 8.1 },
        { x: 5, y: 9.9 }
      ]
    }
  };

  // ================== CONVERSOR CSV -> LINHAS DO ROTEIRO ==================
  function mapearCSVParaRoteiro(roteiroId, parsed) {
    var rows = parsed.rows;
    var out = [];
    if (roteiroId === "planck") {
      rows.forEach(function (r) {
        var nu = parseNum(r.nu_THz);
        var u0 = parseNum(r.U0_V);
        var lam = parseNum(r.lambda_nm);
        if (isFinite(nu) && isFinite(u0)) {
          out.push({ filtro: r.Filtro || "Filtro", lambda: isFinite(lam) ? lam : "", nu: nu, u0: u0 });
        }
      });
    } else if (roteiroId === "thomson") {
      rows.forEach(function (r) {
        var modo = (r.modo || "eletrico").toLowerCase();
        var ua = parseNum(r.Ua_kV);
        var up = parseNum(r.Up_kV);
        var ima = parseNum(r.i_mA);
        var dcm = parseNum(r.d_cm);
        var x = parseNum(r.x_cm);
        var y = parseNum(r.y_cm);
        if (!isFinite(x) || !isFinite(y)) return;
        var param = modo.indexOf("mag") >= 0 ? ima : up;
        var sentRaw = String(r.sentido || "").trim().toLowerCase();
        var sentTag = sentRaw.indexOf("-") >= 0 || sentRaw.indexOf("inv") >= 0 || sentRaw.indexOf("baixo") >= 0
          ? " (-y)"
          : (sentRaw ? " (+y)" : (y < 0 ? " (-y)" : " (+y)"));
        var label = modo.indexOf("mag") >= 0
          ? ("Magnético I=" + (isFinite(ima) ? ima : "?") + " mA" + sentTag)
          : ("Elétrico Uₚ=" + (isFinite(up) ? up : "?") + " kV" + sentTag);
        out.push({ serie: label, modo: modo, ua: isFinite(ua) ? ua : 4.0, param: isFinite(param) ? param : 0, d_cm: isFinite(dcm) && dcm > 0 ? dcm : 5.5, x: x, y: y });
      });
    } else if (roteiroId === "wien") {
      // Deduplica pares (Ua, Up, I, d) do CSV de series x=1..9
      var vistos = {};
      rows.forEach(function (r) {
        var ua = parseNum(r.Ua_kV), up = parseNum(r.Up_kV), ima = parseNum(r.I_mA), d = parseNum(r.d_cm);
        if (!isFinite(ua) || !isFinite(up) || !isFinite(ima) || ima === 0) return;
        var chave = ua.toFixed(2) + "|" + up.toFixed(2) + "|" + ima.toFixed(1);
        if (!vistos[chave]) {
          vistos[chave] = true;
          out.push({ ua: ua, up: up, i_ma: ima, d_cm: isFinite(d) ? d : 5.5 });
        }
      });
    } else if (roteiroId === "carga") {
      rows.forEach(function (r) {
        var u = parseNum(r.U_V), i = parseNum(r.I_A), rcm = parseNum(r.r_cm);
        if (isFinite(u) && isFinite(i)) {
          out.push({ u: u, i: i, r_cm: isFinite(rcm) ? rcm : 4.0 });
        }
      });
    } else if (roteiroId === "michelson") {
      rows.forEach(function (r) {
        var nv = parseNum(r.voltas_N), ds = parseNum(r.deslocamento_ds_um), z = parseNum(r.franjas_Z);
        if (isFinite(ds) && isFinite(z)) {
          out.push({ n_voltas: isFinite(nv) ? nv : ds / 5, ds_um: ds, z: z });
        }
      });
    } else if (roteiroId === "stefan") {
      rows.forEach(function (r) {
        var tc = parseNum(r.T_C), t0c = parseNum(r.T0_C), u = parseNum(r.U_mV);
        if (isFinite(tc) && isFinite(u)) {
          var jv = String(r.janela_vidro || "").trim().toLowerCase();
          var comVidro = jv === "sim" || jv === "true" || jv === "1";
          var m = (r.modo || "manual").toLowerCase();
          var nomeModo = comVidro
            ? "Com janela de vidro"
            : (m.indexOf("aque") >= 0 ? "Aquecimento (U↑)" : (m.indexOf("resf") >= 0 ? "Resfriamento (U↓)" : "Manual"));
          out.push({ modo: nomeModo, tc: tc, t0c: isFinite(t0c) ? t0c : 25, u_mv: u });
        }
      });
    } else if (roteiroId === "leslie") {
      rows.forEach(function (r) {
        var tc = parseNum(r.temp_C), t0c = parseNum(r.amb_C), u = parseNum(r.U_uV);
        if (isFinite(tc) && isFinite(u)) {
          out.push({ face: r.face || "Face", tc: tc, t0c: isFinite(t0c) ? t0c : 24, u_uv: u });
        }
      });
    } else if (roteiroId === "millikan") {
      rows.forEach(function (r) {
        var q = parseNum(r["q_cunningham_1e-19C"]);
        if (!isFinite(q)) q = parseNum(r["q0_1e-19C"]);
        var u = parseNum(r.U_V);
        var nEst = parseNum(r.n_est);
        if (isFinite(q) && q > 0) {
          out.push({
            metodo: r.metodo || "Gota",
            u: isFinite(u) ? u : 0,
            q_19: q,
            n_est: isFinite(nEst) && nEst >= 1 ? Math.round(nEst) : Math.max(1, Math.round(q / 1.602))
          });
        }
      });
    } else if (roteiroId === "geiger1") {
      rows.forEach(function (r) {
        var t = parseNum(r.tempo_s), n = parseNum(r.pulsos_n);
        if (isFinite(t) && isFinite(n)) {
          out.push({ arranjo: r.arranjo || "Fonte", t: t, n: n });
        }
      });
    } else if (roteiroId === "geiger2") {
      rows.forEach(function (r) {
        var area = parseNum(r.area_mm2), t = parseNum(r.tempo_s), n = parseNum(r.pulsos_N);
        if (isFinite(area) && isFinite(t) && isFinite(n) && t > 0) {
          out.push({ diafragma: r.diafragma || "Diafragma", area: area, t: t, n: n });
        }
      });
    } else if (roteiroId === "geiger3") {
      rows.forEach(function (r) {
        var ang = parseNum(r.angulo_graus), t = parseNum(r.tempo_s), n = parseNum(r.pulsos_N);
        if (isFinite(ang) && isFinite(t) && isFinite(n) && t > 0) {
          out.push({ angulo: ang, t: t, n: n });
        }
      });
    } else {
      // Modo livre: tenta as 2 primeiras colunas numericas
      rows.forEach(function (r) {
        var keys = Object.keys(r);
        var nums = [];
        for (var k = 0; k < keys.length; k++) {
          var v = parseNum(r[keys[k]]);
          if (isFinite(v)) nums.push(v);
          if (nums.length === 2) break;
        }
        if (nums.length === 2) out.push({ x: nums[0], y: nums[1] });
      });
    }
    return out;
  }

  // ================== MOTOR DE ANALISE FISICA POR ROTEIRO ==================
  function analisarRoteiro(roteiroId, dados, opcoes) {
    var rot = ROTEIROS[roteiroId] || ROTEIROS.livre;
    var resultado = {
      roteiro: rot,
      tipoGrafico: rot.tipoGrafico,
      titulo: (opcoes && opcoes.titulo) || rot.titulo,
      xlabel: (opcoes && opcoes.xlabel) || rot.xlabel,
      ylabel: (opcoes && opcoes.ylabel) || rot.ylabel,
      series: [],
      histograma: null,
      polar: null,
      kpis: [],
      comparacaoHtml: "",
      exportCols: [],
      exportRows: [],
      resumoTexto: []
    };

    if (roteiroId === "planck") {
      var pts = [];
      dados.forEach(function (d) {
        var nu = parseNum(d.nu), u0 = parseNum(d.u0);
        if (isFinite(nu) && isFinite(u0)) pts.push({ x: nu, y: u0 });
      });
      var reg = calcularOLS(pts);
      resultado.series.push({ nome: "Medidas (Hg)", cor: rot.corHex, pts: pts, reg: reg });
      resultado.exportCols = ["Filtro", "λ (nm)", "Frequência ν (THz)", "Potencial U₀ (V)"];
      dados.forEach(function (d) {
        resultado.exportRows.push([d.filtro, d.lambda, d.nu, d.u0]);
      });
      if (reg) {
        var hExp = reg.a * 1e-12 * E_CODATA;
        var sigmaH = isFinite(reg.sigmaA) ? reg.sigmaA * 1e-12 * E_CODATA : NaN;
        var W = -reg.b;
        var errPct = (Math.abs(hExp - H_CODATA) / H_CODATA) * 100;
        resultado.kpis = [
          { label: "Constante de Planck (h)", val: fmtSci(hExp) + (isFinite(sigmaH) ? " ± " + fmtSci(sigmaH, 1) : "") + " J·s", sub: "h = e · (ΔU₀ / Δν)" },
          { label: "Inclinação (a = h/e)", val: fmtSci(reg.a) + " V/THz", sub: "N = " + reg.n + " pontos válidos" },
          { label: "Função Trabalho (W)", val: fmtFix(W, 3) + " eV", sub: "Frequência de corte: " + fmtFix(-reg.b / reg.a, 1) + " THz" },
          { label: "Determinação (R²)", val: fmtFix(reg.r2, 5), sub: "Correlação r = " + fmtFix(reg.r, 5) }
        ];
        resultado.comparacaoHtml = montarComparacao(hExp, sigmaH, H_CODATA, "h (CODATA 2022)", "J·s");
        resultado.resumoTexto = [
          ["Constante de Planck experimental (h)", fmtSci(hExp) + " J·s"],
          ["Incerteza (σₕ)", isFinite(sigmaH) ? fmtSci(sigmaH, 2) + " J·s" : "N/A"],
          ["Valor de referência CODATA", "6,62607e-34 J·s"],
          ["Erro percentual", fmtFix(errPct, 2) + "%"],
          ["Função trabalho estimada (W)", fmtFix(W, 3) + " eV"],
          ["Coeficiente R²", fmtFix(reg.r2, 5)]
        ];
      }
      return resultado;
    }

    if (roteiroId === "thomson") {
      var grupos = {};
      var emVals = [];
      var erroParabs = [];
      dados.forEach(function (d) {
        var x = parseNum(d.x), y = parseNum(d.y), ua = parseNum(d.ua), param = parseNum(d.param);
        var dcm = parseNum(d.d_cm);
        if (!isFinite(dcm) || dcm <= 0) dcm = 5.5;
        if (!isFinite(x) || !isFinite(y)) return;
        var nome = d.serie || (d.modo + " " + param);
        if (!grupos[nome]) grupos[nome] = { nome: nome, modo: (d.modo || "").toLowerCase(), ua: ua, param: param, d_cm: dcm, pts: [] };
        grupos[nome].pts.push({ x: x, y: y });
      });
      var nomes = Object.keys(grupos);
      nomes.forEach(function (k, idx) {
        var g = grupos[k];
        var ajuste = calcularParabolaOrigem(g.pts);
        var cor = PALETA_SERIES[idx % PALETA_SERIES.length];
        resultado.series.push({ nome: g.nome, cor: cor, pts: g.pts, parabola: ajuste });
        if (g.modo.indexOf("mag") >= 0 && isFinite(g.ua) && isFinite(g.param) && g.param > 0) {
          // B = mu0 * (4/5)^(3/2) * (320 * I / 0.067)
          var I_A = g.param / 1000;
          var B = MU0 * Math.pow(0.8, 1.5) * (320 * I_A / 0.067);
          var rVals = [];
          g.pts.forEach(function (p) {
            var xm = p.x / 100, ym = Math.abs(p.y) / 100;
            if (ym > 1e-4) rVals.push((xm * xm + ym * ym) / (2 * ym));
          });
          var rMed = mediaEDesvio(rVals).media;
          if (isFinite(rMed) && rMed > 0 && B > 0) {
            emVals.push((2 * g.ua * 1000) / (B * B * rMed * rMed));
          }
        } else if (ajuste && isFinite(g.ua) && isFinite(g.param) && g.ua > 0) {
          // A_teo (em cm^-1) = 0.75 * U_P / (4 * U_A * d_cm)
          var A_teo = (0.75 * g.param) / (4 * g.ua * g.d_cm);
          if (A_teo > 0) erroParabs.push((Math.abs(Math.abs(ajuste.A) - A_teo) / A_teo) * 100);
        }
      });
      resultado.exportCols = ["Série", "Modo", "Uₐ (kV)", "Uₚ (kV) ou I (mA)", "x (cm)", "y exp (cm)", "y teo (cm)"];
      dados.forEach(function (d) {
        var x = parseNum(d.x), ua = parseNum(d.ua), param = parseNum(d.param);
        var dcm = parseNum(d.d_cm);
        if (!isFinite(dcm) || dcm <= 0) dcm = 5.5;
        var yTeo = (String(d.modo || "").toLowerCase().indexOf("mag") < 0 && isFinite(x) && isFinite(ua) && isFinite(param) && ua > 0)
          ? ((0.75 * param) / (4 * ua * dcm) * x * x).toFixed(4)
          : "--";
        resultado.exportRows.push([d.serie, d.modo, d.ua, d.param, d.x, d.y, yTeo]);
      });
      var emEst = mediaEDesvio(emVals);
      var errP = mediaEDesvio(erroParabs);
      var r2Med = mediaEDesvio(resultado.series.map(function (s) { return s.parabola ? s.parabola.r2 : NaN; }));
      resultado.kpis = [
        { label: "Séries analisadas", val: String(resultado.series.length), sub: dados.length + " pontos experimentais" },
        { label: "R² médio parabólico", val: isFinite(r2Med.media) ? fmtFix(r2Med.media, 5) : "--", sub: "Ajuste y = A·x² (fator 0,75)" },
        { label: "Desvio médio (Elétrico)", val: isFinite(errP.media) ? fmtFix(errP.media, 2) + "%" : "Sem série elétrica", sub: "Comparado com y<sub>teo</sub> (fator 0,75)" },
        { label: "e/m (Série Magnética)", val: isFinite(emEst.media) ? fmtSci(emEst.media) + " C/kg" : "Sem série magnética", sub: isFinite(emEst.media) ? "N = 320, R = 6,7 cm" : "Importe série magnética para calcular" }
      ];
      if (isFinite(emEst.media)) {
        resultado.comparacaoHtml = montarComparacao(emEst.media, emEst.erroPadrao, EM_CODATA, "e/mₑ (CODATA)", "C/kg");
      } else if (isFinite(errP.media)) {
        resultado.comparacaoHtml = "As parábolas elétricas ajustadas apresentaram desvio médio de <strong>" + fmtFix(errP.media, 2) + "%</strong> em relação ao modelo teórico com fator de borda 0,75 do roteiro.";
      }
      resultado.resumoTexto = [
        ["Séries analisadas", String(resultado.series.length)],
        ["R² médio parabólico", isFinite(r2Med.media) ? fmtFix(r2Med.media, 5) : "--"],
        ["Desvio médio elétrico vs teórico (fator 0,75)", isFinite(errP.media) ? fmtFix(errP.media, 2) + "%" : "N/A"],
        ["e/m médio (série magnética)", isFinite(emEst.media) ? fmtSci(emEst.media) + " C/kg" : "N/A"]
      ];
      return resultado;
    }

    if (roteiroId === "wien") {
      var ptsW = [];
      var emLista = [];
      resultado.exportCols = ["Uₐ (kV)", "Uₚ (kV)", "I (mA)", "d (cm)", "E exp (V/m)", "B (mT)", "v = E/B (m/s)", "e/m (C/kg)"];
      dados.forEach(function (d) {
        var ua = parseNum(d.ua), up = parseNum(d.up), ima = parseNum(d.i_ma), dcm = parseNum(d.d_cm);
        if (!isFinite(ua) || !isFinite(up) || !isFinite(ima) || !isFinite(dcm) || ua <= 0 || ima <= 0 || dcm <= 0) return;
        var E_exp = 0.75 * (up * 1000) / (dcm / 100);
        var B = MU0 * Math.pow(0.8, 1.5) * (320 * (ima / 1000) / 0.067);
        var v = E_exp / B;
        var em = (v * v) / (2 * ua * 1000);
        emLista.push(em);
        ptsW.push({ x: 2 * ua * 1000, y: (v * v) / 1e15 });
        resultado.exportRows.push([ua, up, ima, dcm, E_exp.toFixed(1), (B * 1e3).toFixed(4), v.toExponential(3), em.toExponential(4)]);
      });
      var regW = calcularOLS(ptsW);
      var est = mediaEDesvio(emLista);
      resultado.series.push({ nome: "Pares compensados", cor: rot.corHex, pts: ptsW, reg: regW });
      resultado.kpis = [
        { label: "e/m Médio (Wien)", val: fmtSci(est.media) + (isFinite(est.erroPadrao) ? " ± " + fmtSci(est.erroPadrao, 1) : "") + " C/kg", sub: "Média dos " + est.n + " pares compensados" },
        { label: "e/m pela Inclinação", val: regW ? fmtSci(regW.a * 1e15) + " C/kg" : "--", sub: "Inclinação de (E/B)² × 2·U<sub>A</sub>" },
        { label: "Fator de Correção E", val: "0,75", sub: "E<sub>exp</sub> = 0,75·(U<sub>P</sub>/d) (roteiro)" },
        { label: "Determinação (R²)", val: regW ? fmtFix(regW.r2, 5) : "--", sub: "N = " + est.n + " pontos" }
      ];
      if (isFinite(est.media)) {
        resultado.comparacaoHtml = montarComparacao(est.media, est.erroPadrao, EM_CODATA, "e/mₑ (CODATA)", "C/kg");
      }
      resultado.resumoTexto = [
        ["e/m médio experimental", fmtSci(est.media) + " C/kg"],
        ["Desvio padrão da média", isFinite(est.erroPadrao) ? fmtSci(est.erroPadrao, 2) + " C/kg" : "N/A"],
        ["Valor CODATA", "1,75882e+11 C/kg"],
        ["R² do ajuste linear", regW ? fmtFix(regW.r2, 5) : "--"]
      ];
      return resultado;
    }

    if (roteiroId === "carga") {
      var kHelm = MU0 * Math.pow(0.8, 1.5) * (130 / 0.150); // ~0.7795 mT/A
      var ptsC = [];
      var rVals = [];
      resultado.exportCols = ["U (V)", "I (A)", "I² (A²)", "B (mT)", "r (cm)", "e/m pontual (C/kg)"];
      dados.forEach(function (d) {
        var u = parseNum(d.u), i = parseNum(d.i), rcm = parseNum(d.r_cm);
        if (!isFinite(u) || !isFinite(i)) return;
        var rm = (isFinite(rcm) && rcm > 0 ? rcm : 4.0) / 100;
        rVals.push(rm);
        var B = kHelm * i;
        var emPt = (B > 0 && rm > 0) ? (2 * u) / (rm * rm * B * B) : NaN;
        ptsC.push({ x: i * i, y: u });
        resultado.exportRows.push([u, i, (i * i).toFixed(4), (B * 1e3).toFixed(4), (rm * 100).toFixed(1), isFinite(emPt) ? emPt.toExponential(4) : "--"]);
      });
      var regC = calcularOLS(ptsC);
      var rMed = mediaEDesvio(rVals).media || 0.04;
      resultado.series.push({ nome: "U × I² (r = " + fmtFix(rMed * 100, 1) + " cm)", cor: rot.corHex, pts: ptsC, reg: regC });
      if (regC) {
        var emSlope = (2 * regC.a) / (rMed * rMed * kHelm * kHelm);
        var sigmaEm = isFinite(regC.sigmaA) ? (2 * regC.sigmaA) / (rMed * rMed * kHelm * kHelm) : NaN;
        resultado.kpis = [
          { label: "e/mₑ (pela inclinação α)", val: fmtSci(emSlope) + (isFinite(sigmaEm) ? " ± " + fmtSci(sigmaEm, 1) : "") + " C/kg", sub: "e/mₑ = 2·α / (r²·k²)" },
          { label: "Inclinação α (ΔU/ΔI²)", val: fmtFix(regC.a, 2) + " V/A²", sub: "Fator k = " + fmtFix(kHelm * 1e3, 4) + " mT/A" },
          { label: "Raio médio da órbita", val: fmtFix(rMed * 100, 2) + " cm", sub: "Bobinas: n = 130, R = 150 mm" },
          { label: "Determinação (R²)", val: fmtFix(regC.r2, 5), sub: "N = " + regC.n + " pontos" }
        ];
        resultado.comparacaoHtml = montarComparacao(emSlope, sigmaEm, EM_CODATA, "e/mₑ (CODATA)", "C/kg");
        resultado.resumoTexto = [
          ["e/m experimental (inclinação)", fmtSci(emSlope) + " C/kg"],
          ["Incerteza", isFinite(sigmaEm) ? fmtSci(sigmaEm, 2) + " C/kg" : "N/A"],
          ["Fator k (Helmholtz)", fmtFix(kHelm * 1e3, 4) + " mT/A"],
          ["Valor CODATA", "1,75882e+11 C/kg"],
          ["Coeficiente R²", fmtFix(regC.r2, 5)]
        ];
      }
      return resultado;
    }

    if (roteiroId === "michelson") {
      var ptsM = [];
      var lambdas = [];
      resultado.exportCols = ["Voltas N", "Deslocamento Δs (µm)", "Franjas Z", "λ = 2·Δs/Z (nm)"];
      dados.forEach(function (d) {
        var nv = parseNum(d.n_voltas), ds = parseNum(d.ds_um), z = parseNum(d.z);
        if (!isFinite(ds) || !isFinite(z) || z <= 0) return;
        var lam = (2 * ds * 1000) / z;
        lambdas.push(lam);
        ptsM.push({ x: z, y: ds });
        resultado.exportRows.push([isFinite(nv) ? nv : (ds / 5).toFixed(2), ds, z, lam.toFixed(2)]);
      });
      var regM = calcularOLS(ptsM);
      var estL = mediaEDesvio(lambdas);
      resultado.series.push({ nome: "Laser He-Ne", cor: rot.corHex, pts: ptsM, reg: regM });
      if (regM) {
        var lamSlope = 2 * regM.a * 1000;
        var sigLam = isFinite(regM.sigmaA) ? 2 * regM.sigmaA * 1000 : NaN;
        resultado.kpis = [
          { label: "λ (pela inclinação)", val: fmtFix(lamSlope, 1) + (isFinite(sigLam) ? " ± " + fmtFix(sigLam, 1) : "") + " nm", sub: "λ = 2 · (Δs / ΔZ)" },
          { label: "λ médio pontual", val: fmtFix(estL.media, 1) + (isFinite(estL.erroPadrao) ? " ± " + fmtFix(estL.erroPadrao, 1) : "") + " nm", sub: "Média direta de 2·Δs/Z" },
          { label: "Referência Laser He-Ne", val: "632,8 nm", sub: "N = " + regM.n + " medidas" },
          { label: "Determinação (R²)", val: fmtFix(regM.r2, 5), sub: "Correlação r = " + fmtFix(regM.r, 5) }
        ];
        resultado.comparacaoHtml = montarComparacao(lamSlope, sigLam, LAMBDA_HENE, "λ He-Ne", "nm");
        resultado.resumoTexto = [
          ["Comprimento de onda (inclinação)", fmtFix(lamSlope, 2) + " nm"],
          ["Incerteza", isFinite(sigLam) ? fmtFix(sigLam, 2) + " nm" : "N/A"],
          ["Referência He-Ne", "632,8 nm"],
          ["Coeficiente R²", fmtFix(regM.r2, 5)]
        ];
      }
      return resultado;
    }

    if (roteiroId === "stefan") {
      var gruposS = {};
      var todosPts = [];
      resultado.exportCols = ["Série", "T (°C)", "T (K)", "T₀ (K)", "T⁴ - T₀⁴ (×10¹⁰ K⁴)", "U (mV)"];
      dados.forEach(function (d) {
        var tc = parseNum(d.tc), t0c = parseNum(d.t0c), u = parseNum(d.u_mv);
        if (!isFinite(tc) || !isFinite(u)) return;
        var tk = tc + 273.15;
        var t0k = (isFinite(t0c) ? t0c : 25) + 273.15;
        var dt4 = (Math.pow(tk, 4) - Math.pow(t0k, 4)) / 1e10;
        var serie = d.modo || "Aquecimento";
        if (!gruposS[serie]) gruposS[serie] = [];
        gruposS[serie].push({ x: dt4, y: u });
        todosPts.push({ x: dt4, y: u });
        resultado.exportRows.push([serie, tc.toFixed(1), tk.toFixed(2), t0k.toFixed(2), dt4.toFixed(4), u.toFixed(4)]);
      });
      var coresStefan = { "Aquecimento (U↑)": "#ea580c", "Resfriamento (U↓)": "#0284c7", "Com janela de vidro": "#9333ea", "Manual": "#16a34a" };
      Object.keys(gruposS).forEach(function (k, idx) {
        var ptsS = gruposS[k];
        resultado.series.push({
          nome: k,
          cor: coresStefan[k] || PALETA_SERIES[idx % PALETA_SERIES.length],
          pts: ptsS,
          reg: calcularOLS(ptsS)
        });
      });
      var regAll = calcularOLS(todosPts);
      resultado.kpis = [
        { label: "Inclinação global (U / ΔT⁴)", val: regAll ? fmtSci(regAll.a) + " mV/(10¹⁰ K⁴)" : "--", sub: "Confirma proporcionalidade U ∝ T⁴" },
        { label: "Determinação global (R²)", val: regAll ? fmtFix(regAll.r2, 5) : "--", sub: "N = " + todosPts.length + " pontos" },
        { label: "Séries no gráfico", val: String(resultado.series.length), sub: Object.keys(gruposS).join(" · ") || "--" },
        { label: "Intercepto (b)", val: regAll ? fmtFix(regAll.b, 3) + " mV" : "--", sub: "Esperado próximo de 0 mV" }
      ];
      if (regAll) {
        var diagS = regAll.r2 >= 0.99
          ? '<span class="tag-ok">Excelente linearidade em T⁴</span> (R² = ' + fmtFix(regAll.r2, 5) + '), confirmando a Lei de Stefan-Boltzmann.'
          : '<span class="tag-warn">Linearidade moderada</span> (R² = ' + fmtFix(regAll.r2, 4) + '). Verifique possível histerese térmica entre aquecimento e resfriamento.';
        resultado.comparacaoHtml = diagS;
      }
      resultado.resumoTexto = [
        ["Inclinação global", regAll ? fmtSci(regAll.a) + " mV/(10¹⁰ K⁴)" : "--"],
        ["R² global", regAll ? fmtFix(regAll.r2, 5) : "--"],
        ["Total de pontos", String(todosPts.length)]
      ];
      return resultado;
    }

    if (roteiroId === "leslie") {
      var gruposL = {};
      resultado.exportCols = ["Face", "T (°C)", "T (K)", "T₀ (K)", "T⁴ - T₀⁴ (×10⁹ K⁴)", "U (µV)"];
      dados.forEach(function (d) {
        var tc = parseNum(d.tc), t0c = parseNum(d.t0c), u = parseNum(d.u_uv);
        if (!isFinite(tc) || !isFinite(u)) return;
        var tk = tc + 273.15;
        var t0k = (isFinite(t0c) ? t0c : 24) + 273.15;
        var dt4 = (Math.pow(tk, 4) - Math.pow(t0k, 4)) / 1e9;
        var face = d.face || "Face";
        if (!gruposL[face]) gruposL[face] = [];
        gruposL[face].push({ x: dt4, y: u });
        resultado.exportRows.push([face, tc.toFixed(1), tk.toFixed(2), t0k.toFixed(2), dt4.toFixed(4), u.toFixed(2)]);
      });
      var coresFaces = ["#1e293b", "#0284c7", "#ea580c", "#ca8a04", "#16a34a"];
      var aPreta = NaN;
      Object.keys(gruposL).forEach(function (face, idx) {
        var regF = calcularOLS(gruposL[face]);
        resultado.series.push({ nome: face, cor: coresFaces[idx % coresFaces.length], pts: gruposL[face], reg: regF });
        if (face.toLowerCase().indexOf("pret") >= 0 && regF && regF.a > 0) aPreta = regF.a;
      });
      if (!isFinite(aPreta)) {
        // Usa maior inclinacao como referencia
        resultado.series.forEach(function (s) {
          if (s.reg && (!isFinite(aPreta) || s.reg.a > aPreta)) aPreta = s.reg.a;
        });
      }
      var epsLinhas = [];
      resultado.series.forEach(function (s) {
        var eps = (s.reg && isFinite(aPreta) && aPreta > 0) ? (s.reg.a / aPreta) : NaN;
        if (isFinite(eps)) epsLinhas.push("<strong>" + escHtml(s.nome) + ":</strong> ε ≈ " + fmtFix(eps, 3) + " (R² = " + fmtFix(s.reg.r2, 4) + ")");
        resultado.resumoTexto.push(["Emissividade relativa (" + s.nome + ")", isFinite(eps) ? fmtFix(eps, 3) : "--"]);
      });
      resultado.kpis = resultado.series.slice(0, 4).map(function (s) {
        var eps = (s.reg && isFinite(aPreta) && aPreta > 0) ? (s.reg.a / aPreta) : NaN;
        return {
          label: s.nome,
          val: isFinite(eps) ? "ε ≈ " + fmtFix(eps, 3) : "--",
          sub: s.reg ? "Inclinação: " + fmtFix(s.reg.a, 2) + " · R² = " + fmtFix(s.reg.r2, 4) : "Poucos pontos"
        };
      });
      resultado.comparacaoHtml = epsLinhas.length
        ? "Emissividades relativas à face preta (ε = 1,00): " + epsLinhas.join(" | ")
        : "Adicione ao menos 2 temperaturas por face para comparar as emissividades.";
      return resultado;
    }

    if (roteiroId === "millikan") {
      var qs = [];
      var eIndiv = [];
      var numLS = 0, denLS = 0;
      resultado.exportCols = ["Método", "U (V)", "q (×10⁻¹⁹ C)", "n estimado", "q/n (×10⁻¹⁹ C)"];
      dados.forEach(function (d) {
        var q = parseNum(d.q_19), n = Math.round(parseNum(d.n_est));
        if (!isFinite(q) || q <= 0) return;
        if (!isFinite(n) || n < 1) n = Math.max(1, Math.round(q / 1.6022));
        qs.push(q);
        eIndiv.push((q / n) * 1e-19);
        numLS += n * q;
        denLS += n * n;
        resultado.exportRows.push([d.metodo || "Gota", d.u, q.toFixed(3), n, (q / n).toFixed(3)]);
      });
      var eLS = denLS > 0 ? (numLS / denLS) * 1e-19 : NaN;
      var estE = mediaEDesvio(eIndiv);
      // Histograma de bins de 0.25 x 10^-19 C
      var maxQ = qs.length ? Math.max.apply(null, qs) : 8;
      var binW = 0.25;
      var nBins = Math.max(8, Math.ceil((maxQ + 0.5) / binW));
      var bins = [];
      for (var b = 0; b < nBins; b++) bins.push({ x0: b * binW, x1: (b + 1) * binW, count: 0 });
      qs.forEach(function (q) {
        var idx = Math.min(nBins - 1, Math.floor(q / binW));
        if (idx >= 0) bins[idx].count += 1;
      });
      resultado.histograma = { bins: bins, binW: binW, maxQ: nBins * binW, eRef: 1.60218, cor: rot.corHex };
      resultado.kpis = [
        { label: "Carga Elementar e (média q/n)", val: fmtSci(estE.media) + (isFinite(estE.erroPadrao) ? " ± " + fmtSci(estE.erroPadrao, 1) : "") + " C", sub: "N = " + qs.length + " gotas medidas" },
        { label: "e por Mínimos Quadrados", val: fmtSci(eLS) + " C", sub: "Σ(nᵢ·qᵢ) / Σ(nᵢ²)" },
        { label: "Referência CODATA 2022", val: "1,60218 × 10⁻¹⁹ C", sub: "Múltiplos marcados no histograma" },
        { label: "Faixa de cargas (q)", val: qs.length ? fmtFix(Math.min.apply(null, qs), 2) + " a " + fmtFix(maxQ, 2) : "--", sub: "Unidade: ×10⁻¹⁹ C" }
      ];
      if (isFinite(estE.media)) {
        resultado.comparacaoHtml = montarComparacao(estE.media, estE.erroPadrao, E_CODATA, "e (CODATA 2022)", "C");
      }
      resultado.resumoTexto = [
        ["Carga elementar e (média q/n)", fmtSci(estE.media) + " C"],
        ["Incerteza padrão da média", isFinite(estE.erroPadrao) ? fmtSci(estE.erroPadrao, 2) + " C" : "N/A"],
        ["e por mínimos quadrados", fmtSci(eLS) + " C"],
        ["Referência CODATA", "1,60218e-19 C"]
      ];
      return resultado;
    }

    if (roteiroId === "geiger1") {
      var gruposG = {};
      resultado.exportCols = ["Arranjo", "Tempo t (s)", "Pulsos N", "Incerteza √N", "Taxa R (s⁻¹)"];
      dados.forEach(function (d) {
        var t = parseNum(d.t), n = parseNum(d.n);
        if (!isFinite(t) || !isFinite(n) || t <= 0) return;
        var arr = d.arranjo || "Fonte";
        if (!gruposG[arr]) gruposG[arr] = [];
        gruposG[arr].push({ x: t, y: n });
        resultado.exportRows.push([arr, t, n, Math.sqrt(Math.max(0, n)).toFixed(2), (n / t).toFixed(3)]);
      });
      var taxaFundo = NaN, taxaFonte = NaN;
      Object.keys(gruposG).forEach(function (arr, idx) {
        var regG = calcularOLS(gruposG[arr]);
        var cor = arr.toLowerCase().indexOf("fund") >= 0 ? "#64748b" : PALETA_SERIES[idx % PALETA_SERIES.length];
        resultado.series.push({ nome: arr, cor: cor, pts: gruposG[arr], reg: regG });
        var taxa = regG ? regG.a : (gruposG[arr][0].y / gruposG[arr][0].x);
        if (arr.toLowerCase().indexOf("fund") >= 0) taxaFundo = taxa;
        else if (!isFinite(taxaFonte)) taxaFonte = taxa;
      });
      var taxaLiq = (isFinite(taxaFonte) && isFinite(taxaFundo)) ? (taxaFonte - taxaFundo) : NaN;
      resultado.kpis = [
        { label: "Taxa da Fonte (R₁)", val: isFinite(taxaFonte) ? fmtFix(taxaFonte, 3) + " s⁻¹" : "--", sub: "Inclinação ΔN/Δt" },
        { label: "Radiação de Fundo (R₀)", val: isFinite(taxaFundo) ? fmtFix(taxaFundo, 3) + " s⁻¹" : "--", sub: "Inclinação da série de fundo" },
        { label: "Taxa Líquida (R₁ - R₀)", val: isFinite(taxaLiq) ? fmtFix(taxaLiq, 3) + " s⁻¹" : "--", sub: "Descontando o fundo do laboratório" },
        { label: "Séries analisadas", val: String(resultado.series.length), sub: dados.length + " medições" }
      ];
      resultado.comparacaoHtml = isFinite(taxaLiq)
        ? 'Taxa líquida obtida: <strong>' + fmtFix(taxaLiq, 3) + ' pulsos/s</strong> (fundo = ' + fmtFix(taxaFundo, 3) + ' s⁻¹). A linearidade de N × t confirma a atividade constante da fonte durante a coleta.'
        : "Inclua medições da fonte e do fundo (N₀) para calcular automaticamente a taxa líquida R₁ - R₀.";
      resultado.resumoTexto = [
        ["Taxa da fonte (R₁)", isFinite(taxaFonte) ? fmtFix(taxaFonte, 3) + " s⁻¹" : "--"],
        ["Radiação de fundo (R₀)", isFinite(taxaFundo) ? fmtFix(taxaFundo, 3) + " s⁻¹" : "--"],
        ["Taxa líquida (R₁ - R₀)", isFinite(taxaLiq) ? fmtFix(taxaLiq, 3) + " s⁻¹" : "--"]
      ];
      return resultado;
    }

    if (roteiroId === "geiger2") {
      var ptsG2 = [];
      resultado.exportCols = ["Diafragma", "Área A (mm²)", "Tempo t (s)", "Pulsos N", "Taxa R (s⁻¹)", "R/A (s⁻¹/mm²)"];
      dados.forEach(function (d) {
        var area = parseNum(d.area), t = parseNum(d.t), n = parseNum(d.n);
        if (!isFinite(area) || !isFinite(t) || !isFinite(n) || t <= 0) return;
        var taxa = n / t;
        ptsG2.push({ x: area, y: taxa });
        resultado.exportRows.push([d.diafragma, area.toFixed(2), t, n, taxa.toFixed(3), area > 0 ? (taxa / area).toFixed(4) : "--"]);
      });
      var regG2 = calcularOLS(ptsG2);
      resultado.series.push({ nome: "Diafragmas de Pb", cor: rot.corHex, pts: ptsG2, reg: regG2 });
      resultado.kpis = [
        { label: "Taxa por Área (ΔR/ΔA)", val: regG2 ? fmtFix(regG2.a, 4) + " s⁻¹/mm²" : "--", sub: "Fluxo por unidade de área" },
        { label: "Determinação (R²)", val: regG2 ? fmtFix(regG2.r2, 5) : "--", sub: "Proporcionalidade R ∝ A" },
        { label: "Intercepto (b)", val: regG2 ? fmtFix(regG2.b, 3) + " s⁻¹" : "--", sub: "Radiação vazada / fundo" },
        { label: "Diafragmas testados", val: String(ptsG2.length), sub: "Roteiro: Ø 3,0 / 4,2 / 5,2 mm" }
      ];
      resultado.comparacaoHtml = regG2
        ? 'O ajuste linear R × A apresentou <strong>R² = ' + fmtFix(regG2.r2, 4) + '</strong>, verificando que a taxa detectada é proporcional à área da abertura do diafragma de chumbo.'
        : "Adicione ao menos 2 diafragmas para ajustar R × A.";
      resultado.resumoTexto = [
        ["Inclinação ΔR/ΔA", regG2 ? fmtFix(regG2.a, 4) + " s⁻¹/mm²" : "--"],
        ["Coeficiente R²", regG2 ? fmtFix(regG2.r2, 5) : "--"]
      ];
      return resultado;
    }

    if (roteiroId === "geiger3") {
      var ptsP = [];
      resultado.exportCols = ["Ângulo (°)", "Tempo t (s)", "Pulsos N", "Taxa R (s⁻¹)"];
      dados.forEach(function (d) {
        var ang = parseNum(d.angulo), t = parseNum(d.t), n = parseNum(d.n);
        if (!isFinite(ang) || !isFinite(t) || !isFinite(n) || t <= 0) return;
        var taxa = n / t;
        ptsP.push({ ang: ang, r: taxa });
        resultado.exportRows.push([ang, t, n, taxa.toFixed(3)]);
      });
      ptsP.sort(function (a, b) { return a.ang - b.ang; });
      var maxPt = ptsP.reduce(function (best, p) { return (!best || p.r > best.r) ? p : best; }, null);
      var minPt = ptsP.reduce(function (best, p) { return (!best || p.r < best.r) ? p : best; }, null);
      resultado.polar = { pts: ptsP, cor: rot.corHex };
      resultado.kpis = [
        { label: "Pico de emissão", val: maxPt ? fmtFix(maxPt.r, 3) + " s⁻¹" : "--", sub: maxPt ? "Em θ = " + maxPt.ang + "°" : "--" },
        { label: "Mínimo medido", val: minPt ? fmtFix(minPt.r, 3) + " s⁻¹" : "--", sub: minPt ? "Em θ = " + minPt.ang + "°" : "--" },
        { label: "Razão Máx / Mín", val: (maxPt && minPt && minPt.r > 0) ? fmtFix(maxPt.r / minPt.r, 2) + "×" : "--", sub: "Contraste angular do feixe" },
        { label: "Ângulos coletados", val: String(ptsP.length), sub: "Varredura de -45° a +45°" }
      ];
      resultado.comparacaoHtml = maxPt
        ? 'O diagrama polar mostra máximo de detecção em <strong>' + maxPt.ang + '° (' + fmtFix(maxPt.r, 3) + ' s⁻¹)</strong>, decaindo simetricamente nas bordas conforme o alinhamento fonte-detector.'
        : "Adicione medidas angulares para montar o diagrama polar.";
      resultado.resumoTexto = [
        ["Pico angular", maxPt ? maxPt.ang + "° (" + fmtFix(maxPt.r, 3) + " s⁻¹)" : "--"],
        ["Mínimo angular", minPt ? minPt.ang + "° (" + fmtFix(minPt.r, 3) + " s⁻¹)" : "--"]
      ];
      return resultado;
    }

    // Modo livre
    var ptsL = [];
    resultado.exportCols = ["x", "y"];
    dados.forEach(function (d) {
      var x = parseNum(d.x), y = parseNum(d.y);
      if (isFinite(x) && isFinite(y)) {
        ptsL.push({ x: x, y: y });
        resultado.exportRows.push([x, y]);
      }
    });
    var regL = calcularOLS(ptsL);
    resultado.series.push({ nome: "Dados (x, y)", cor: "#0284c7", pts: ptsL, reg: regL });
    if (regL) {
      resultado.kpis = [
        { label: "Coeficiente Angular (a ± σ<sub>a</sub>)", val: fmtSci(regL.a) + (isFinite(regL.sigmaA) ? " ± " + fmtSci(regL.sigmaA, 1) : ""), sub: "Incerteza relativa: " + (isFinite(regL.sigmaA) && regL.a !== 0 ? fmtFix((regL.sigmaA / Math.abs(regL.a)) * 100, 2) + "%" : "--") },
        { label: "Coeficiente Linear (b ± σ<sub>b</sub>)", val: fmtSci(regL.b) + (isFinite(regL.sigmaB) ? " ± " + fmtSci(regL.sigmaB, 1) : ""), sub: "N = " + regL.n + " pontos" },
        { label: "Determinação (R²)", val: fmtFix(regL.r2, 5), sub: "Correlação r = " + fmtFix(regL.r, 5) },
        { label: "Erro Padrão (s<sub>y</sub>)", val: isFinite(regL.syErr) ? fmtSci(regL.syErr) : "N/A", sub: "Graus de liberdade: N - 2" }
      ];
      resultado.resumoTexto = [
        ["Coeficiente angular (a)", fmtSci(regL.a)],
        ["Coeficiente linear (b)", fmtSci(regL.b)],
        ["Coeficiente R²", fmtFix(regL.r2, 5)]
      ];
    }
    return resultado;
  }

  function montarComparacao(exp, sigma, ref, nomeRef, unid) {
    if (!isFinite(exp) || !isFinite(ref) || ref === 0) return "";
    var errPct = (Math.abs(exp - ref) / Math.abs(ref)) * 100;
    var txt = "Comparação com <strong>" + nomeRef + " = " + fmtSci(ref) + " " + unid + "</strong>: erro percentual de <strong>" + fmtFix(errPct, 2) + "%</strong>. ";
    if (isFinite(sigma) && sigma > 0) {
      var z = Math.abs(exp - ref) / sigma;
      if (z <= 1) txt += '<span class="tag-ok">Compatível dentro de 1σ</span> (z = ' + fmtFix(z, 2) + ").";
      else if (z <= 2) txt += '<span class="tag-warn">Compatível dentro de 2σ</span> (z = ' + fmtFix(z, 2) + ").";
      else txt += '<span class="tag-err">Fora de 2σ</span> (z = ' + fmtFix(z, 2) + ").";
    } else {
      if (errPct <= 5) txt += '<span class="tag-ok">Excelente concordância experimental</span> (erro ≤ 5%).';
      else if (errPct <= 12) txt += '<span class="tag-warn">Concordância aceitável</span> (erro entre 5% e 12%).';
      else txt += '<span class="tag-err">Desvio elevado</span> (> 12%); revise calibração ou unidades.';
    }
    return txt;
  }

  // ================== DESENHO DE GRAFICOS (CANVAS 2D) ==================
  function paletaCanvas(forcarClaro) {
    var claro = forcarClaro || document.documentElement.dataset.tema === "claro";
    return claro
      ? { bg: "#ffffff", grid: "rgba(15,23,42,0.10)", eixo: "#334155", txt: "#0f172a", muted: "#475569", caixaBg: "rgba(248,250,252,0.95)", caixaBorda: "rgba(15,23,42,0.18)" }
      : { bg: "#121822", grid: "rgba(226,232,240,0.09)", eixo: "#94a3b8", txt: "#f1efe9", muted: "#9aa6b8", caixaBg: "rgba(12,16,23,0.90)", caixaBorda: "rgba(226,232,240,0.18)" };
  }

  function desenharGrafico(ctx, W, H, analise, forcarClaro) {
    var c = paletaCanvas(forcarClaro);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);

    // Titulo
    ctx.fillStyle = c.txt;
    ctx.font = "600 15px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(analise.titulo || "Gráfico Experimental", W / 2, 26);

    if (analise.tipoGrafico === "histogram" && analise.histograma) {
      desenharHistograma(ctx, W, H, analise, c);
      return;
    }
    if (analise.tipoGrafico === "polar" && analise.polar) {
      desenharPolar(ctx, W, H, analise, c);
      return;
    }

    // Scatter + linear ou parabola (single ou multi-series)
    var todos = [];
    analise.series.forEach(function (s) {
      s.pts.forEach(function (p) { todos.push(p); });
    });
    if (!todos.length) {
      ctx.fillStyle = c.muted;
      ctx.font = "14px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillText("Importe um arquivo CSV ou adicione pontos na tabela para gerar o gráfico.", W / 2, H / 2);
      return;
    }

    var pad = { top: 46, right: 28, bottom: 56, left: 74 };
    var plotW = W - pad.left - pad.right;
    var plotH = H - pad.top - pad.bottom;

    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    todos.forEach(function (p) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });
    if (analise.tipoGrafico === "parabola") {
      minX = Math.min(0, minX);
      minY = Math.min(0, minY);
    }
    var spanX = maxX - minX || Math.abs(maxX) * 0.2 || 1;
    var spanY = maxY - minY || Math.abs(maxY) * 0.2 || 1;
    minX -= spanX * 0.08; maxX += spanX * 0.08;
    minY -= spanY * 0.12; maxY += spanY * 0.12;

    function sx(x) { return pad.left + ((x - minX) / (maxX - minX)) * plotW; }
    function sy(y) { return pad.top + plotH - ((y - minY) / (maxY - minY)) * plotH; }

    // Grade e ticks
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.fillStyle = c.muted;
    for (var i = 0; i <= 5; i++) {
      var f = i / 5;
      var px = pad.left + f * plotW;
      ctx.beginPath(); ctx.moveTo(px, pad.top); ctx.lineTo(px, pad.top + plotH); ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillText(fmtSci(minX + f * (maxX - minX), 2), px, pad.top + plotH + 17);

      var py = pad.top + plotH - f * plotH;
      ctx.beginPath(); ctx.moveTo(pad.left, py); ctx.lineTo(pad.left + plotW, py); ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(fmtSci(minY + f * (maxY - minY), 2), pad.left - 8, py + 4);
    }

    // Eixos
    ctx.strokeStyle = c.eixo;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + plotH);
    ctx.lineTo(pad.left + plotW, pad.top + plotH);
    ctx.stroke();

    // Rotulos
    ctx.fillStyle = c.txt;
    ctx.font = "600 12.5px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(analise.xlabel || "x", pad.left + plotW / 2, H - 14);
    ctx.save();
    ctx.translate(18, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(analise.ylabel || "y", 0, 0);
    ctx.restore();

    // Curvas e retas ajustadas
    ctx.save();
    ctx.beginPath(); ctx.rect(pad.left, pad.top, plotW, plotH); ctx.clip();
    analise.series.forEach(function (s) {
      ctx.strokeStyle = s.cor;
      ctx.lineWidth = 2.3;
      if (s.parabola) {
        ctx.beginPath();
        for (var k = 0; k <= 60; k++) {
          var xv = minX + (k / 60) * (maxX - minX);
          var yv = s.parabola.A * xv * xv;
          if (k === 0) ctx.moveTo(sx(xv), sy(yv));
          else ctx.lineTo(sx(xv), sy(yv));
        }
        ctx.stroke();
      } else if (s.reg) {
        ctx.beginPath();
        ctx.moveTo(sx(minX), sy(s.reg.a * minX + s.reg.b));
        ctx.lineTo(sx(maxX), sy(s.reg.a * maxX + s.reg.b));
        ctx.stroke();
      }
    });
    ctx.restore();

    // Pontos
    analise.series.forEach(function (s) {
      s.pts.forEach(function (p) {
        ctx.fillStyle = s.cor;
        ctx.beginPath();
        ctx.arc(sx(p.x), sy(p.y), 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = c.bg;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    });

    // Caixa de legenda / equacao
    ctx.font = "500 11px 'JetBrains Mono', monospace";
    var linhasBox = [];
    if (analise.series.length === 1 && analise.series[0].reg) {
      var rg = analise.series[0].reg;
      var sb = rg.b >= 0 ? " + " : " - ";
      linhasBox.push({ cor: analise.series[0].cor, txt: "y = " + fmtSci(rg.a) + "·x" + sb + fmtSci(Math.abs(rg.b)) });
      linhasBox.push({ cor: c.muted, txt: "R² = " + fmtFix(rg.r2, 5) + "  (N = " + rg.n + ")" });
    } else {
      analise.series.forEach(function (s) {
        var extra = s.reg ? " (R²=" + fmtFix(s.reg.r2, 3) + ")" : (s.parabola ? " (A=" + fmtSci(s.parabola.A, 2) + ")" : "");
        linhasBox.push({ cor: s.cor, txt: s.nome + extra });
      });
    }
    if (linhasBox.length) {
      var maxW = 0;
      linhasBox.forEach(function (l) { maxW = Math.max(maxW, ctx.measureText(l.txt).width); });
      var boxW = maxW + 32;
      var boxH = linhasBox.length * 18 + 14;
      var bx = pad.left + 12, by = pad.top + 10;
      ctx.fillStyle = c.caixaBg;
      ctx.strokeStyle = c.caixaBorda;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.rect(bx, by, boxW, boxH); ctx.fill(); ctx.stroke();
      ctx.textAlign = "left";
      linhasBox.forEach(function (l, idx) {
        var ly = by + 18 + idx * 18;
        ctx.fillStyle = l.cor;
        ctx.beginPath(); ctx.arc(bx + 12, ly - 4, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c.txt;
        ctx.fillText(l.txt, bx + 22, ly);
      });
    }
  }

  function desenharHistograma(ctx, W, H, analise, c) {
    var h = analise.histograma;
    var pad = { top: 48, right: 28, bottom: 56, left: 64 };
    var plotW = W - pad.left - pad.right;
    var plotH = H - pad.top - pad.bottom;
    var maxCount = 1;
    h.bins.forEach(function (b) { if (b.count > maxCount) maxCount = b.count; });

    function sx(q) { return pad.left + (q / h.maxQ) * plotW; }
    function sy(cnt) { return pad.top + plotH - (cnt / (maxCount + 0.5)) * plotH; }

    // Grade Y
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.fillStyle = c.muted;
    for (var yv = 0; yv <= maxCount; yv++) {
      var py = sy(yv);
      ctx.beginPath(); ctx.moveTo(pad.left, py); ctx.lineTo(pad.left + plotW, py); ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(String(yv), pad.left - 8, py + 4);
    }

    // Linhas tracejadas de multiplos n*e
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 1.4;
    var maxMult = Math.floor(h.maxQ / h.eRef);
    var passoMult = maxMult > 10 ? Math.ceil(maxMult / 8) : 1;
    for (var n = 1; n * h.eRef < h.maxQ; n++) {
      var px = sx(n * h.eRef);
      ctx.beginPath(); ctx.moveTo(px, pad.top); ctx.lineTo(px, pad.top + plotH); ctx.stroke();
      if (passoMult === 1 || n === 1 || n % passoMult === 0) {
        ctx.fillStyle = "#e11d48";
        ctx.textAlign = "center";
        ctx.fillText(n + "e", px, pad.top + 12);
      }
    }
    ctx.restore();

    // Barras
    h.bins.forEach(function (b) {
      if (b.count <= 0) return;
      var x0 = sx(b.x0) + 1;
      var bw = Math.max(4, sx(b.x1) - sx(b.x0) - 2);
      var yTop = sy(b.count);
      ctx.fillStyle = h.cor;
      ctx.globalAlpha = 0.82;
      ctx.fillRect(x0, yTop, bw, pad.top + plotH - yTop);
      ctx.globalAlpha = 1;
    });

    // Ticks X
    ctx.fillStyle = c.muted;
    ctx.textAlign = "center";
    var passoX = Math.max(1, Math.ceil(h.maxQ / 12));
    for (var q = 0; q <= h.maxQ; q += passoX) {
      var qx = sx(q);
      ctx.fillText(String(q), qx, pad.top + plotH + 17);
    }

    // Eixos e rotulos
    ctx.strokeStyle = c.eixo;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + plotH);
    ctx.lineTo(pad.left + plotW, pad.top + plotH);
    ctx.stroke();

    ctx.fillStyle = c.txt;
    ctx.font = "600 12.5px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(analise.xlabel, pad.left + plotW / 2, H - 14);
    ctx.save();
    ctx.translate(18, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(analise.ylabel, 0, 0);
    ctx.restore();
  }

  function desenharPolar(ctx, W, H, analise, c) {
    var pts = analise.polar.pts;
    if (!pts.length) {
      ctx.fillStyle = c.muted;
      ctx.font = "14px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillText("Adicione medidas angulares para gerar o diagrama polar.", W / 2, H / 2);
      return;
    }
    var cx = W / 2;
    var cy = H - 46;
    var R = Math.min(W < 460 ? W * 0.34 : W * 0.40, H - 96);
    var maxR = Math.max.apply(null, pts.map(function (p) { return p.r; })) || 1;

    // Arcos concentricos (semicirculo -90 a +90, 0 graus no topo)
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.font = "11px 'JetBrains Mono', monospace";
    for (var k = 1; k <= 4; k++) {
      var rk = (k / 4) * R;
      ctx.beginPath();
      ctx.arc(cx, cy, rk, Math.PI, 0, false);
      ctx.stroke();
      ctx.fillStyle = c.muted;
      ctx.textAlign = "left";
      ctx.fillText(fmtFix((k / 4) * maxR, 1) + " s⁻¹", cx + rk + 4, cy - 3);
    }

    // Raios angulares (-60 a +60 passo 15)
    for (var deg = -75; deg <= 75; deg += 15) {
      var rad = (deg - 90) * Math.PI / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + R * Math.cos(rad), cy + R * Math.sin(rad));
      ctx.stroke();
      ctx.fillStyle = c.muted;
      ctx.textAlign = "center";
      ctx.fillText((deg > 0 ? "+" : "") + deg + "°", cx + (R + 18) * Math.cos(rad), cy + (R + 18) * Math.sin(rad) + 4);
    }

    // Poligono de emissao
    ctx.beginPath();
    pts.forEach(function (p, idx) {
      var rad = (p.ang - 90) * Math.PI / 180;
      var rr = (p.r / maxR) * R;
      var px = cx + rr * Math.cos(rad);
      var py = cy + rr * Math.sin(rad);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = analise.polar.cor;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Area preenchida suave
    ctx.lineTo(cx, cy);
    ctx.closePath();
    ctx.fillStyle = analise.polar.cor;
    ctx.globalAlpha = 0.16;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Pontos
    pts.forEach(function (p) {
      var rad = (p.ang - 90) * Math.PI / 180;
      var rr = (p.r / maxR) * R;
      ctx.fillStyle = analise.polar.cor;
      ctx.beginPath();
      ctx.arc(cx + rr * Math.cos(rad), cy + rr * Math.sin(rad), 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = c.bg;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    });
  }

  // ================== EXPORTADOR DE PLANILHA FORMATADA (.XLS OFFLINE) ==================
  function exportarPlanilhaXLS(analise) {
    var cor = analise.roteiro.corHex || "#0284c7";
    var dataHoje = new Date().toLocaleDateString("pt-BR");

    var html =
      '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="UTF-8"><style>' +
      'body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; }' +
      'table { border-collapse: collapse; margin-bottom: 18px; }' +
      'th, td { border: 1px solid #cbd5e1; padding: 6px 10px; }' +
      '.banner { background: ' + cor + '; color: #ffffff; font-size: 14pt; font-weight: bold; text-align: left; padding: 10px 12px; }' +
      '.sub { background: #f1f5f9; color: #334155; font-size: 10pt; }' +
      '.sec { background: #e2e8f0; color: #0f172a; font-weight: bold; text-align: left; }' +
      '.th-dados { background: #1e293b; color: #ffffff; font-weight: bold; text-align: center; }' +
      '.num { text-align: right; mso-number-format:"General"; }' +
      '</style></head><body>' +
      '<table>' +
        '<tr><td class="banner" colspan="' + Math.max(2, analise.exportCols.length) + '">FCT Unesp · Laboratório de Estrutura da Matéria · ' + escHtml(analise.roteiro.nome) + '</td></tr>' +
        '<tr><td class="sub" colspan="' + Math.max(2, analise.exportCols.length) + '">Título: ' + escHtml(analise.titulo) + ' | Área: ' + escHtml(analise.roteiro.area) + ' | Gerado em: ' + dataHoje + '</td></tr>' +
      '</table>';

    if (analise.resumoTexto && analise.resumoTexto.length) {
      html += '<table><tr><td class="sec" colspan="2">Resumo da Análise Experimental</td></tr>';
      analise.resumoTexto.forEach(function (par) {
        html += '<tr><td><strong>' + escHtml(par[0]) + '</strong></td><td class="num">' + escHtml(par[1]) + '</td></tr>';
      });
      html += '</table>';
    }

    html += '<table><tr><td class="sec" colspan="' + analise.exportCols.length + '">Tabela de Dados e Grandezas Calculadas</td></tr><tr>';
    analise.exportCols.forEach(function (col) {
      html += '<th class="th-dados">' + escHtml(col) + '</th>';
    });
    html += '</tr>';
    analise.exportRows.forEach(function (row) {
      html += '<tr>';
      row.forEach(function (val) {
        var isNum = typeof val === "number" || (/^-?\d+([.,]\d+)?(e[+-]?\d+)?$/i).test(String(val || "").trim());
        var texto = isNum ? String(val).replace(".", ",") : String(val == null ? "" : val);
        html += '<td class="' + (isNum ? "num" : "") + '">' + escHtml(texto) + '</td>';
      });
      html += '</tr>';
    });
    html += '</table></body></html>';

    var blob = new Blob(["\ufeff" + html], { type: "application/vnd.ms-excel;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "relatorio_" + analise.roteiro.id + "_fct_unesp.xls";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function copiarTabelaRelatorio(analise, onDone) {
    var linhas = [analise.exportCols.join("\t")];
    analise.exportRows.forEach(function (row) {
      linhas.push(row.map(function (v) { return String(v == null ? "" : v).replace(".", ","); }).join("\t"));
    });
    var tsv = linhas.join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tsv).then(function () { if (onDone) onDone(true); }).catch(function () { fallbackCopy(tsv, onDone); });
    } else {
      fallbackCopy(tsv, onDone);
    }
  }

  function fallbackCopy(txt, onDone) {
    var ta = document.createElement("textarea");
    ta.value = txt;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    if (onDone) onDone(ok);
  }

  global.BancadaRelatorio = {
    ROTEIROS: ROTEIROS,
    parseCSV: parseCSV,
    detectarExperimentoCSV: detectarExperimentoCSV,
    mapearCSVParaRoteiro: mapearCSVParaRoteiro,
    analisarRoteiro: analisarRoteiro,
    desenharGrafico: desenharGrafico,
    exportarPlanilhaXLS: exportarPlanilhaXLS,
    copiarTabelaRelatorio: copiarTabelaRelatorio,
    parseNum: parseNum,
    fmtSci: fmtSci
  };
})(window);
