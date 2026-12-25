/**
 * validador-certificado.js
 * Motor determinístico de geração e validação offline de códigos de certificados
 * do Laboratório Virtual de Estrutura da Matéria (FCT Unesp).
 *
 * Formato oficial:
 *   LEM-T-AAMMDDHHMM-XXXX-DV
 *   - LEM        : Laboratório de Estrutura da Matéria
 *   - T          : Tipo (G = Geral/Mural, S = Simulação Guiada, J = Minigame)
 *   - AAMMDDHHMM : Data e hora exatas da emissão
 *   - XXXX       : 2 caracteres aleatórios + 2 caracteres vinculados ao hash do nome do estudante
 *   - DV         : 2 dígitos verificadores (módulo 97 com pesos posicionais)
 */
(function (global) {
  "use strict";

  var ALFABETO = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  var SAL_NOME = "FCT-UNESP-LEM-2026";
  var TIPOS_MAPA = {
    G: "Certificado Geral do Laboratório",
    S: "Certificado de Simulação Guiada",
    J: "Certificado de Minigame"
  };

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function normalizarNome(nome) {
    var s = String(nome || "").trim();
    if (typeof s.normalize === "function") {
      s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }
    return s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function hashNome2Chars(nome) {
    var limpo = normalizarNome(nome) || "ESTUDANTE";
    var texto = SAL_NOME + "|" + limpo;
    var h1 = 2166136261;
    var h2 = 5381;
    for (var i = 0; i < texto.length; i++) {
      var c = texto.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 16777619) >>> 0;
      h2 = (((h2 << 5) + h2) ^ c) >>> 0;
    }
    return ALFABETO[h1 % ALFABETO.length] + ALFABETO[h2 % ALFABETO.length];
  }

  function gerarAleatorio2Chars() {
    var a, b;
    if (global.crypto && typeof global.crypto.getRandomValues === "function") {
      var arr = new Uint32Array(2);
      global.crypto.getRandomValues(arr);
      a = arr[0] % ALFABETO.length;
      b = arr[1] % ALFABETO.length;
    } else {
      a = Math.floor(Math.random() * ALFABETO.length);
      b = Math.floor(Math.random() * ALFABETO.length);
    }
    return ALFABETO[a] + ALFABETO[b];
  }

  function calcularDV(tipoLetra, dataStr10, bloco4) {
    var cadeia = "LEM" + tipoLetra + dataStr10 + bloco4;
    var acc = 37;
    for (var i = 0; i < cadeia.length; i++) {
      var code = cadeia.charCodeAt(i);
      acc = (acc * 31 + code * (i + 7) + 19) % 97;
    }
    return pad2(acc);
  }

  function tipoParaLetra(tipo) {
    var t = String(tipo || "").toLowerCase();
    if (t === "geral" || t === "g") return "G";
    if (t === "simulacao" || t === "simulação" || t === "s") return "S";
    if (t === "jogo" || t === "minigame" || t === "j") return "J";
    return "G";
  }

  function formatarTimestamp10(dataRef) {
    var d = dataRef instanceof Date ? dataRef : (dataRef ? new Date(dataRef) : new Date());
    if (isNaN(d.getTime())) d = new Date();
    var aa = pad2(d.getFullYear() % 100);
    var mm = pad2(d.getMonth() + 1);
    var dd = pad2(d.getDate());
    var hh = pad2(d.getHours());
    var mi = pad2(d.getMinutes());
    return aa + mm + dd + hh + mi;
  }

  function gerarCodigo(opcoes) {
    var op = opcoes || {};
    var tipoLetra = tipoParaLetra(op.tipo);
    var dataStr10 = op.dataStr10 && /^\d{10}$/.test(op.dataStr10)
      ? op.dataStr10
      : formatarTimestamp10(op.dataIso || op.data);
    var entropia = (op.entropia && /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{2}$/.test(op.entropia))
      ? op.entropia
      : gerarAleatorio2Chars();
    var bloco4 = entropia + hashNome2Chars(op.nomeAluno || "Estudante do Laboratório");
    var dv = calcularDV(tipoLetra, dataStr10, bloco4);
    return "LEM-" + tipoLetra + "-" + dataStr10 + "-" + bloco4 + "-" + dv;
  }

  function validarCodigo(codigoBruto, nomeOpcional) {
    var limpo = String(codigoBruto || "").trim().toUpperCase().replace(/\s+/g, "");
    var re = /^LEM-([GSJ])-(\d{10})-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})-(\d{2})$/;
    var m = re.exec(limpo);
    if (!m) {
      return {
        valido: false,
        motivo: "Formato inválido. O padrão oficial é LEM-T-AAMMDDHHMM-XXXX-DV.",
        codigoNormalizado: limpo
      };
    }

    var tipoLetra = m[1];
    var dataStr10 = m[2];
    var bloco4 = m[3];
    var dvInformado = m[4];

    var aa = Number(dataStr10.slice(0, 2));
    var mes = Number(dataStr10.slice(2, 4));
    var dia = Number(dataStr10.slice(4, 6));
    var hora = Number(dataStr10.slice(6, 8));
    var min = Number(dataStr10.slice(8, 10));

    if (mes < 1 || mes > 12 || dia < 1 || dia > 31 || hora > 23 || min > 59) {
      return {
        valido: false,
        motivo: "A data ou hora embutida no código não é válida.",
        codigoNormalizado: limpo
      };
    }

    var dvEsperado = calcularDV(tipoLetra, dataStr10, bloco4);
    if (dvInformado !== dvEsperado) {
      return {
        valido: false,
        motivo: "Dígito verificador incorreto. O código pode ter sido digitado errado ou adulterado.",
        codigoNormalizado: limpo
      };
    }

    var nomeVerificado = Boolean(nomeOpcional && String(nomeOpcional).trim().length > 0);
    var nomeConferido = null;
    if (nomeVerificado) {
      nomeConferido = bloco4.slice(2, 4) === hashNome2Chars(nomeOpcional);
    }

    return {
      valido: true,
      motivo: "Código matematicamente autêntico e íntegro.",
      codigoNormalizado: limpo,
      tipoLetra: tipoLetra,
      tipoNome: TIPOS_MAPA[tipoLetra] || "Certificado do Laboratório",
      dataFormatada: pad2(dia) + "/" + pad2(mes) + "/20" + pad2(aa),
      horaFormatada: pad2(hora) + ":" + pad2(min),
      nomeVerificado: nomeVerificado,
      nomeConferido: nomeConferido
    };
  }

  global.LabValidadorCertificado = {
    gerarCodigo: gerarCodigo,
    validarCodigo: validarCodigo,
    hashNome2Chars: hashNome2Chars,
    calcularDV: calcularDV,
    normalizarNome: normalizarNome
  };
})(window);
