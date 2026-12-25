/**
 * linha-tempo-home.js
 * Renderiza a faixa horizontal cronológica na página principal (index.html),
 * lendo diretamente de window.LAB_HISTORIA_EXPERIMENTOS (historia-dados.js).
 */
(function () {
  "use strict";

  function escapar(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function montarLinhaDoTempo() {
    var raiz = document.getElementById("linha-tempo-raiz");
    var lista = window.LAB_HISTORIA_EXPERIMENTOS;
    if (!raiz || !Array.isArray(lista) || !lista.length) return;

    var totalNobel = lista.filter(function (item) { return Boolean(item.nobel); }).length;
    var primeiroAno = lista[0].ano;
    var ultimoAno = lista[lista.length - 1].ano;

    var cardsHtml = lista.map(function (exp) {
      var ehNobel = Boolean(exp.nobel);
      var corCss = exp.cor || "#6cb4ee";
      var seloTopo = ehNobel
        ? '<span class="lt-card__nobel" title="Experimento associado a Prêmio Nobel">✦ Nobel ' + escapar(exp.nobel.ano) + "</span>"
        : '<span class="lt-card__eq">' + escapar(exp.equacao) + "</span>";

      return (
        '<a class="lt-card' + (ehNobel ? " lt-card--nobel" : "") + '"' +
        ' href="historia.html?exp=' + encodeURIComponent(exp.id) + '"' +
        ' style="--lt-cor:' + escapar(corCss) + '"' +
        ' aria-label="' + escapar(exp.ano + " · " + exp.tituloCurto + " · " + exp.pesquisador) + '">' +
          '<div class="lt-card__topo">' +
            '<span class="lt-card__ano">' + escapar(exp.ano) + "</span>" +
            seloTopo +
          "</div>" +
          '<span class="lt-card__cat">' +
            '<span class="lt-card__cat-dot" aria-hidden="true"></span>' +
            escapar(exp.categoria) +
          "</span>" +
          '<h3 class="lt-card__titulo">' + escapar(exp.tituloCurto) + "</h3>" +
          '<p class="lt-card__pesquisador">' + escapar(exp.pesquisador) + "</p>" +
          '<p class="lt-card__resumo">' + escapar(exp.resumoCurto) + "</p>" +
          '<div class="lt-card__rodape">' +
            '<span>' + escapar(exp.equacao) + "</span>" +
            '<span class="lt-card__cta">Ler dossiê' +
              '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>' +
              "</svg>" +
            "</span>" +
          "</div>" +
        "</a>"
      );
    }).join("");

    raiz.innerHTML =
      '<header class="lt-cabecalho">' +
        '<div class="lt-cabecalho__texto">' +
          '<span class="secao__eyebrow">Linha do tempo histórica · ' + primeiroAno + " a " + ultimoAno + "</span>" +
          "<h2>A história por trás dos experimentos</h2>" +
          '<p class="lt-cabecalho__sub">Clique em qualquer marco para conhecer o pesquisador, descobrir o que revolucionou na Física, por que estudamos no laboratório e acessar fontes confiáveis.</p>' +
        "</div>" +
        '<div class="lt-controles">' +
          '<button type="button" class="lt-btn-nobel" id="lt-btn-nobel" aria-pressed="false">' +
            '<span>✦</span> Destacar Prêmios Nobel (' + totalNobel + ")" +
          "</button>" +
          '<a class="lt-btn-todos" href="historia.html">' +
            "Abrir dossiê completo" +
          "</a>" +
        "</div>" +
      "</header>" +
      '<div class="lt-palco">' +
        '<button type="button" class="lt-seta lt-seta--esq" id="lt-seta-esq" aria-label="Rolar linha do tempo para a esquerda">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>' +
        "</button>" +
        '<div class="lt-scroll" id="lt-scroll" tabindex="0" aria-label="Marcos cronológicos dos experimentos">' +
          '<div class="lt-trilho" id="lt-trilho">' +
            '<div class="lt-regua" aria-hidden="true"></div>' +
            cardsHtml +
          "</div>" +
        "</div>" +
        '<button type="button" class="lt-seta lt-seta--dir" id="lt-seta-dir" aria-label="Rolar linha do tempo para a direita">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>' +
        "</button>" +
      "</div>" +
      '<div class="lt-rodape-info">' +
        '<div class="lt-legenda">' +
          '<span class="lt-legenda__item"><span class="lt-legenda__dot lt-legenda__dot--nobel"></span> Marco com Prêmio Nobel (' + totalNobel + ")</span>" +
          '<span class="lt-legenda__item"><span class="lt-legenda__dot lt-legenda__dot--marco"></span> Marco fundamental da Física (' + (lista.length - totalNobel) + ")</span>" +
        "</div>" +
        "<span>Arraste ou use as setas para percorrer os " + lista.length + " experimentos em ordem cronológica</span>" +
      "</div>";

    var $scroll = document.getElementById("lt-scroll");
    var $trilho = document.getElementById("lt-trilho");
    var $esq = document.getElementById("lt-seta-esq");
    var $dir = document.getElementById("lt-seta-dir");
    var $btnNobel = document.getElementById("lt-btn-nobel");

    function atualizarSetas() {
      if (!$scroll || !$esq || !$dir) return;
      var maxScroll = $scroll.scrollWidth - $scroll.clientWidth;
      $esq.disabled = $scroll.scrollLeft <= 4;
      $dir.disabled = $scroll.scrollLeft >= maxScroll - 4;
    }

    if ($esq && $dir && $scroll) {
      $esq.addEventListener("click", function () {
        $scroll.scrollBy({ left: -300, behavior: "smooth" });
      });
      $dir.addEventListener("click", function () {
        $scroll.scrollBy({ left: 300, behavior: "smooth" });
      });
      $scroll.addEventListener("scroll", atualizarSetas, { passive: true });
      window.addEventListener("resize", atualizarSetas);
      atualizarSetas();

      // Arrastar com o mouse no desktop (sem bloquear cliques normais nos links)
      var pressionado = false;
      var moveu = false;
      var inicioX = 0;
      var scrollInicial = 0;

      $scroll.addEventListener("mousedown", function (ev) {
        if (ev.button !== 0) return;
        pressionado = true;
        moveu = false;
        inicioX = ev.pageX - $scroll.offsetLeft;
        scrollInicial = $scroll.scrollLeft;
        $scroll.classList.add("arrastando");
      });

      window.addEventListener("mousemove", function (ev) {
        if (!pressionado) return;
        var x = ev.pageX - $scroll.offsetLeft;
        var delta = x - inicioX;
        if (Math.abs(delta) > 6) moveu = true;
        if (moveu) {
          ev.preventDefault();
          $scroll.scrollLeft = scrollInicial - delta * 1.15;
        }
      });

      window.addEventListener("mouseup", function () {
        if (!pressionado) return;
        pressionado = false;
        $scroll.classList.remove("arrastando");
      });

      $scroll.addEventListener("click", function (ev) {
        if (moveu) {
          ev.preventDefault();
          ev.stopPropagation();
          moveu = false;
        }
      }, true);
    }

    if ($btnNobel && $trilho) {
      $btnNobel.addEventListener("click", function () {
        var ativo = $trilho.classList.toggle("modo-nobel");
        $btnNobel.classList.toggle("ativo", ativo);
        $btnNobel.setAttribute("aria-pressed", ativo ? "true" : "false");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", montarLinhaDoTempo);
  } else {
    montarLinhaDoTempo();
  }
})();
