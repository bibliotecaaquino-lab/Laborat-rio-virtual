/**
 * rodape-global.js — Rodapé Oficial Padronizado (100% do site)
 * Laboratório Virtual de Estrutura da Matéria · Departamento de Física (FCT Unesp)
 *
 * - Padroniza o rodapé em todas as páginas (substitui qualquer <footer> existente
 *   ou insere um novo automaticamente quando ausente).
 * - Exibe a assinatura horizontal da FCT Unesp sem fundo com troca automática
 *   entre modo escuro (logo-fct-escuro.png) e modo claro (logo-fct-claro.png).
 * - Contato direto por e-mail para toda a equipe de coordenação e desenvolvimento.
 */
(function (global) {
  'use strict';
  if (global.LabRodape) return;

  var STYLE_ID = 'lab-rodape-global-styles-v1';

  var EMAILS_CONTATO = [
    'agda.souza@unesp.br',
    'carlos.constantino@unesp.br',
    'lgs.aquino@unesp.br'
  ];
  var MAILTO_URL = 'mailto:' + EMAILS_CONTATO.join(',');

  var ICO_EMAIL =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="2" y="4" width="20" height="16" rx="2"/>' +
      '<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>' +
    '</svg>';

  var ICO_IG =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>' +
      '<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>' +
      '<line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>' +
    '</svg>';

  function detectarBasePath() {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].getAttribute('src') || '';
      if (src.indexOf('rodape-global.js') !== -1) {
        return src.replace(/rodape-global\.js(\?.*)?$/, '');
      }
    }
    var p = (global.location && global.location.pathname || '').toLowerCase();
    if (p.indexOf('simula') !== -1) return '../../';
    return '';
  }

  var BASE_PATH = detectarBasePath();

  function injetarEstilos() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '.rg-footer {',
      '  width: 100%;',
      '  margin-top: 48px;',
      '  background: var(--bg-elevado, rgba(14, 20, 31, 0.92));',
      '  border-top: 1px solid var(--borda, rgba(226, 232, 240, 0.12));',
      '  padding: 20px 24px;',
      '  font-family: var(--font-sans, "Plus Jakarta Sans", system-ui, sans-serif);',
      '  color: var(--muted, #8a95a8);',
      '  box-sizing: border-box;',
      '}',
      '[data-tema="claro"] .rg-footer {',
      '  background: var(--bg-elevado, #f3f1eb);',
      '  border-top-color: var(--borda, rgba(26, 30, 38, 0.12));',
      '}',
      '.rg-footer__inner {',
      '  width: 100%;',
      '  max-width: none;',
      '  margin: 0;',
      '  display: grid;',
      '  grid-template-columns: 1fr auto 1fr;',
      '  align-items: center;',
      '  gap: 18px 24px;',
      '}',
      '.rg-footer__left {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 3px;',
      '  justify-self: start;',
      '  min-width: 0;',
      '}',
      '.rg-footer__titulo {',
      '  margin: 0;',
      '  font-size: 0.84rem;',
      '  line-height: 1.4;',
      '  color: var(--txt-2, #b6c0cf);',
      '}',
      '.rg-footer__titulo strong {',
      '  color: var(--txt, #eef2f7);',
      '  font-weight: 600;',
      '}',
      '.rg-footer__mini {',
      '  margin: 0;',
      '  font-family: var(--font-mono, "JetBrains Mono", ui-monospace, monospace);',
      '  font-size: 0.71rem;',
      '  color: var(--muted-2, var(--muted, #8a95a8));',
      '}',
      '.rg-footer__mini:empty { display: none; }',
      '.rg-footer__logo-link {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  justify-self: center;',
      '  text-decoration: none;',
      '  opacity: 0.94;',
      '  transition: opacity 0.18s, transform 0.18s;',
      '}',
      '.rg-footer__logo-link:hover { opacity: 1; transform: translateY(-1px); }',
      '.rg-footer__logo {',
      '  height: 36px;',
      '  width: auto;',
      '  max-width: 260px;',
      '  object-fit: contain;',
      '  display: block;',
      '}',
      '.rg-footer__logo--claro { display: none; }',
      '[data-tema="claro"] .rg-footer__logo--escuro { display: none; }',
      '[data-tema="claro"] .rg-footer__logo--claro { display: block; }',
      '.rg-footer__links {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: flex-end;',
      '  justify-self: end;',
      '  gap: 10px;',
      '  flex-wrap: wrap;',
      '}',
      '.rg-footer__link {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 6px 11px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--borda-forte, rgba(226, 232, 240, 0.18));',
      '  background: var(--bg-card, rgba(20, 27, 38, 0.72));',
      '  color: var(--txt-2, #b6c0cf);',
      '  text-decoration: none;',
      '  font-size: 0.79rem;',
      '  font-weight: 600;',
      '  line-height: 1.2;',
      '  white-space: nowrap;',
      '  transition: color 0.18s, border-color 0.18s, background 0.18s;',
      '}',
      '.rg-footer__link svg { color: var(--ouro, #e5a93c); flex-shrink: 0; }',
      '[data-tema="claro"] .rg-footer__link { background: var(--bg-card, #ffffff); color: var(--txt-2, #334155); }',
      '[data-tema="claro"] .rg-footer__link svg { color: var(--accent, #14539a); }',
      '.rg-footer__link:hover {',
      '  color: var(--txt, #eef2f7);',
      '  border-color: var(--ouro, #e5a93c);',
      '  background: var(--bg-card-hover, rgba(255, 255, 255, 0.06));',
      '}',
      '[data-tema="claro"] .rg-footer__link:hover {',
      '  color: var(--txt, #0f172a);',
      '  border-color: var(--accent, #14539a);',
      '}',
      '@media (max-width: 980px) {',
      '  .rg-footer__inner {',
      '    grid-template-columns: 1fr;',
      '    justify-items: center;',
      '    text-align: center;',
      '  }',
      '  .rg-footer__left, .rg-footer__logo-link, .rg-footer__links {',
      '    justify-self: center;',
      '    justify-content: center;',
      '  }',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  function montarRodape() {
    if (!document.body) return;
    injetarEstilos();

    // Preserva eventual texto dinâmico de #rodape-info (ex.: contagem de experimentos na index.html)
    var infoAnterior = document.getElementById('rodape-info');
    var textoInfo = infoAnterior ? (infoAnterior.textContent || '') : '';

    var antigo = document.querySelector('footer');
    var footer = document.createElement('footer');
    footer.className = 'rg-footer';
    footer.setAttribute('aria-label', 'Rodapé institucional');

    var srcEscuro = BASE_PATH + 'logo-fct-escuro.png';
    var srcClaro = BASE_PATH + 'logo-fct-claro.png';
    var titleEmail = 'Enviar e-mail para ' + EMAILS_CONTATO.join(', ');

    footer.innerHTML =
      '<div class="rg-footer__inner">' +
        '<div class="rg-footer__left">' +
          '<p class="rg-footer__titulo">' +
            '<strong>Laboratório Virtual de Estrutura da Matéria</strong> · Departamento de Física' +
          '</p>' +
          '<p id="rodape-info" class="rg-footer__mini"></p>' +
        '</div>' +
        '<a class="rg-footer__logo-link" href="https://www.fct.unesp.br" target="_blank" rel="noopener noreferrer" title="Faculdade de Ciências e Tecnologia — Unesp · Câmpus Presidente Prudente">' +
          '<img class="rg-footer__logo rg-footer__logo--escuro" src="' + srcEscuro + '" alt="FCT — Faculdade de Ciências e Tecnologia · Câmpus Presidente Prudente" />' +
          '<img class="rg-footer__logo rg-footer__logo--claro" src="' + srcClaro + '" alt="FCT — Faculdade de Ciências e Tecnologia · Câmpus Presidente Prudente" />' +
        '</a>' +
        '<div class="rg-footer__links">' +
          '<a class="rg-footer__link" href="' + BASE_PATH + 'analise-dados.html" title="Formulário, Constantes CODATA, Regressão Linear e Conversor Quântico">' +
            '<span>Bancada de Cálculo</span>' +
          '</a>' +
          '<a class="rg-footer__link" href="' + BASE_PATH + 'validar-certificado.html" title="Verificar autenticidade de um certificado emitido pelo laboratório">' +
            '<span>Validar Certificado</span>' +
          '</a>' +
          '<a class="rg-footer__link" href="https://www.instagram.com/fisica.fct?cnvx=MW01MncwOG1mMHBnNg==" target="_blank" rel="noopener noreferrer" title="Instagram do Departamento de Física da FCT Unesp">' +
            ICO_IG +
            '<span>@fisica.fct</span>' +
          '</a>' +
          '<a class="rg-footer__link" href="' + MAILTO_URL + '" title="' + titleEmail + '" aria-label="' + titleEmail + '">' +
            ICO_EMAIL +
            '<span>Contato</span>' +
          '</a>' +
        '</div>' +
      '</div>';

    if (textoInfo) {
      var novoInfo = footer.querySelector('#rodape-info');
      if (novoInfo) novoInfo.textContent = textoInfo;
    }

    if (antigo && antigo.parentNode) {
      antigo.parentNode.replaceChild(footer, antigo);
    } else {
      document.body.appendChild(footer);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', montarRodape);
  } else {
    montarRodape();
  }

  global.LabRodape = {
    emails: EMAILS_CONTATO,
    montarRodape: montarRodape
  };
})(window);
