/* ============================================================================
   perfil-aluno.js — Perfis Locais por Máquina, Boas-Vindas do Prof. Fóton e Reset
   Laboratório Virtual de Estrutura da Matéria — FCT Unesp

   Funcionalidades:
   - Na primeira visita ao site (index.html), o Prof. Fóton se apresenta e
     pergunta o nome do(a) estudante para criar seu perfil local.
   - Permite múltiplos perfis na mesma máquina (estilo perfis individuais):
     cada perfil guarda um snapshot isolado de estrelas, XP, recordes,
     insígnias, mapa quântico e progresso das simulações guiadas.
   - Permite trocar de perfil, criar novo perfil zerado, renomear, excluir um
     perfil específico ou limpar todos os dados da máquina (ideal para PCs
     compartilhados de laboratório).
   - 100% client-side (localStorage), sem servidor e compatível com file://.
   ============================================================================ */
(function (global) {
  'use strict';

  var REGISTRY_KEY = 'lab_perfis_v1';
  var SKIP_SESSION_KEY = 'lab_perfil_boas_vindas_pulado';
  var DEV_SECRET_CODE = '@#LoginSecreto#@';
  var DEV_DISPLAY_NAME = 'Grande Mestre';
  var DEV_WELCOME_KEY = 'lab_dev_welcome_pendente';
  var STYLE_ID = 'lab-perfil-styles-v1';

  function ehCodigoDev(texto) {
    return String(texto || '').trim() === DEV_SECRET_CODE;
  }

  // Chaves de progresso isoladas por perfil (além de detecção automática por prefixo/padrão)
  var CHAVES_FIXAS_PROGRESSO = [
    'lab_minigames_v1',
    'lab-mapa-quantico-v3-zerado',
    'thomson_foton_guiado_v2',
    'wien_foton_guiado_v3'
  ];

  var PALETA_AVATAR = [
    '#3b82f6', '#0ea5e9', '#10b981', '#e5a93c',
    '#a855f7', '#ec4899', '#f97316', '#14b8a6'
  ];

  /* ==========================================================================
     1. UTILITÁRIOS DE ARMAZENAMENTO E SNAPSHOT
     ========================================================================== */
  function ehChaveDeProgresso(chave) {
    if (!chave || chave === REGISTRY_KEY || chave === 'lab-tema') return false;
    if (CHAVES_FIXAS_PROGRESSO.indexOf(chave) !== -1) return true;
    if (chave.indexOf('_foton_guiado_') !== -1) return true;
    if (chave.indexOf('lab-mapa-quantico-') === 0) return true;
    if (chave.indexOf('lab_sim_') === 0) return true;
    return false;
  }

  function listarChavesAtivasDeProgresso() {
    var chaves = {};
    CHAVES_FIXAS_PROGRESSO.forEach(function (k) { chaves[k] = true; });
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (ehChaveDeProgresso(k)) chaves[k] = true;
      }
    } catch (_) {}
    return Object.keys(chaves);
  }

  function capturarSnapshotAtual() {
    var snap = {};
    var chaves = listarChavesAtivasDeProgresso();
    chaves.forEach(function (k) {
      try {
        var val = localStorage.getItem(k);
        if (val !== null) snap[k] = val;
      } catch (_) {}
    });
    return snap;
  }

  function limparChavesAtivasDeProgresso() {
    var chaves = listarChavesAtivasDeProgresso();
    chaves.forEach(function (k) {
      try { localStorage.removeItem(k); } catch (_) {}
    });
  }

  function restaurarSnapshot(snap) {
    limparChavesAtivasDeProgresso();
    if (!snap || typeof snap !== 'object') return;
    Object.keys(snap).forEach(function (k) {
      if (!ehChaveDeProgresso(k)) return;
      try {
        if (snap[k] !== null && snap[k] !== undefined) {
          localStorage.setItem(k, String(snap[k]));
        }
      } catch (_) {}
    });
  }

  function lerRegistro() {
    try {
      var raw = localStorage.getItem(REGISTRY_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.perfis && typeof parsed.perfis === 'object') {
          return parsed;
        }
      }
    } catch (_) {}
    return { ativoId: null, perfis: {} };
  }

  function salvarRegistro(reg) {
    try {
      localStorage.setItem(REGISTRY_KEY, JSON.stringify(reg));
    } catch (_) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function iniciais(nome) {
    var partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return '?';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  function primeiroNome(nome) {
    var partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return 'Visitante';
    return partes[0].length > 16 ? partes[0].slice(0, 15) + '…' : partes[0];
  }

  function escolherCor(seedStr) {
    var hash = 0;
    var s = String(seedStr || 'lab');
    for (var i = 0; i < s.length; i++) {
      hash = ((hash << 5) - hash) + s.charCodeAt(i);
      hash |= 0;
    }
    return PALETA_AVATAR[Math.abs(hash) % PALETA_AVATAR.length];
  }

  function extrairResumoSnapshot(snap) {
    var estrelas = 0;
    var insignias = 0;
    try {
      if (snap && snap.lab_minigames_v1) {
        var dados = JSON.parse(snap.lab_minigames_v1);
        if (dados && typeof dados.estrelas === 'number') estrelas = dados.estrelas;
        if (dados && dados.insignias && dados.insignias.desbloqueadas) {
          insignias = Object.keys(dados.insignias.desbloqueadas).length;
        }
      }
    } catch (_) {}
    return { estrelas: estrelas, insignias: insignias };
  }

  /* ==========================================================================
     2. OPERAÇÕES DE PERFIL (API DE NEGÓCIO)
     ========================================================================== */
  function salvarSnapshotAtual() {
    var reg = lerRegistro();
    if (!reg.ativoId || !reg.perfis[reg.ativoId]) return false;
    reg.perfis[reg.ativoId].dados = capturarSnapshotAtual();
    reg.perfis[reg.ativoId].ultimoAcesso = new Date().toISOString();
    salvarRegistro(reg);
    return true;
  }

  function obterAtivo() {
    var reg = lerRegistro();
    if (!reg.ativoId || !reg.perfis[reg.ativoId]) return null;
    var p = reg.perfis[reg.ativoId];
    return {
      id: p.id,
      nome: p.nome,
      cor: p.cor || escolherCor(p.nome),
      devMode: Boolean(p.devMode || ehCodigoDev(p.nome)),
      criadoEm: p.criadoEm,
      ultimoAcesso: p.ultimoAcesso
    };
  }

  function ehModoDev() {
    var p = obterAtivo();
    return Boolean(p && p.devMode);
  }

  function obterNomeAtivo() {
    var p = obterAtivo();
    return p ? p.nome : '';
  }

  function listarPerfis() {
    salvarSnapshotAtual();
    var reg = lerRegistro();
    return Object.keys(reg.perfis).map(function (id) {
      var p = reg.perfis[id];
      var resumo = extrairResumoSnapshot(p.dados);
      return {
        id: p.id,
        nome: p.nome,
        cor: p.cor || escolherCor(p.nome),
        devMode: Boolean(p.devMode || ehCodigoDev(p.nome)),
        ativo: reg.ativoId === p.id,
        criadoEm: p.criadoEm,
        ultimoAcesso: p.ultimoAcesso,
        estrelas: resumo.estrelas,
        insignias: resumo.insignias
      };
    }).sort(function (a, b) {
      if (a.ativo !== b.ativo) return a.ativo ? -1 : 1;
      return String(b.ultimoAcesso || '').localeCompare(String(a.ultimoAcesso || ''));
    });
  }

  function criarPerfil(nome, opcoes) {
    var limpo = String(nome || '').trim().replace(/\s+/g, ' ');
    if (!limpo) return null;
    var ativouDev = ehCodigoDev(limpo);
    var nomeFinal = ativouDev ? DEV_DISPLAY_NAME : limpo;
    var cfg = Object.assign({ preservarAtual: false, recarregar: true }, opcoes || {});
    var reg = lerRegistro();
    var tinhaPerfis = Object.keys(reg.perfis).length > 0;

    // Salva o snapshot do perfil anterior antes de trocar
    if (reg.ativoId && reg.perfis[reg.ativoId]) {
      reg.perfis[reg.ativoId].dados = capturarSnapshotAtual();
      reg.perfis[reg.ativoId].ultimoAcesso = new Date().toISOString();
    }

    // Se for o 1º perfil da máquina e já houver progresso prévio, preserva automaticamente
    var devePreservar = cfg.preservarAtual || !tinhaPerfis;
    if (!devePreservar) {
      limparChavesAtivasDeProgresso();
    }

    var id = 'perfil_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    var agora = new Date().toISOString();
    reg.perfis[id] = {
      id: id,
      nome: nomeFinal,
      cor: ativouDev ? '#e5a93c' : escolherCor(nomeFinal + id),
      devMode: ativouDev,
      criadoEm: agora,
      ultimoAcesso: agora,
      dados: capturarSnapshotAtual()
    };
    reg.ativoId = id;
    salvarRegistro(reg);

    try { sessionStorage.removeItem(SKIP_SESSION_KEY); } catch (_) {}
    atualizarChipCabecalho();
    dispararEvento('perfil-criado', reg.perfis[id]);

    if (ativouDev) {
      if (cfg.recarregar && tinhaPerfis) {
        try { sessionStorage.setItem(DEV_WELCOME_KEY, '1'); } catch (_) {}
        global.location.reload();
      } else {
        setTimeout(function () { abrirBoasVindasDev(true); }, 120);
      }
      return obterAtivo();
    }

    if (cfg.recarregar && tinhaPerfis) {
      global.location.reload();
    }
    return obterAtivo();
  }

  function trocarPerfil(id) {
    var reg = lerRegistro();
    if (!id || !reg.perfis[id]) return false;
    if (reg.ativoId === id) {
      fecharModais();
      return true;
    }

    // Salva o estado atual antes de sair
    if (reg.ativoId && reg.perfis[reg.ativoId]) {
      reg.perfis[reg.ativoId].dados = capturarSnapshotAtual();
      reg.perfis[reg.ativoId].ultimoAcesso = new Date().toISOString();
    }

    // Carrega o estado salvo do perfil de destino
    reg.ativoId = id;
    reg.perfis[id].ultimoAcesso = new Date().toISOString();
    restaurarSnapshot(reg.perfis[id].dados || {});
    salvarRegistro(reg);

    try { sessionStorage.removeItem(SKIP_SESSION_KEY); } catch (_) {}
    global.location.reload();
    return true;
  }

  function renomearPerfil(id, novoNome) {
    var limpo = String(novoNome || '').trim().replace(/\s+/g, ' ');
    if (!limpo) return false;
    var reg = lerRegistro();
    if (!reg.perfis[id]) return false;
    var ativouDev = ehCodigoDev(limpo);
    reg.perfis[id].nome = ativouDev ? DEV_DISPLAY_NAME : limpo;
    if (ativouDev) {
      reg.perfis[id].devMode = true;
      reg.perfis[id].cor = '#e5a93c';
    }
    salvarRegistro(reg);
    atualizarChipCabecalho();
    dispararEvento('perfil-renomeado', reg.perfis[id]);
    if (ativouDev && reg.ativoId === id) {
      setTimeout(function () { abrirBoasVindasDev(true); }, 120);
    }
    return true;
  }

  function excluirPerfil(id) {
    var reg = lerRegistro();
    if (!reg.perfis[id]) return false;

    var eraAtivo = (reg.ativoId === id);
    delete reg.perfis[id];

    var restantes = Object.keys(reg.perfis);
    if (eraAtivo) {
      limparChavesAtivasDeProgresso();
      if (restantes.length > 0) {
        var proximoId = restantes[0];
        reg.ativoId = proximoId;
        restaurarSnapshot(reg.perfis[proximoId].dados || {});
      } else {
        reg.ativoId = null;
      }
    }

    salvarRegistro(reg);
    if (eraAtivo) {
      try { sessionStorage.removeItem(SKIP_SESSION_KEY); } catch (_) {}
      global.location.reload();
    } else {
      renderizarListaGerenciador();
    }
    return true;
  }

  function limparTudoMaquina() {
    limparChavesAtivasDeProgresso();
    try { localStorage.removeItem(REGISTRY_KEY); } catch (_) {}
    try { sessionStorage.removeItem(SKIP_SESSION_KEY); } catch (_) {}
    global.location.reload();
  }

  function dispararEvento(tipo, detalhe) {
    try {
      global.dispatchEvent(new CustomEvent('lab-perfil-alterado', {
        detail: { tipo: tipo, perfil: detalhe || obterAtivo() }
      }));
    } catch (_) {}
  }

  /* ==========================================================================
     3. AVATAR DO PROF. FÓTON (usa prof-foton.js se disponível, ou fallback SVG)
     ========================================================================== */
  function avatarFotonHTML(expressao, tamanho) {
    var tam = tamanho || 82;
    if (global.ProfFoton && typeof global.ProfFoton.avatarSVG === 'function') {
      return global.ProfFoton.avatarSVG(expressao || 'empolgado', tam);
    }
    return (
      '<svg width="' + tam + '" height="' + tam + '" viewBox="0 0 80 80" aria-hidden="true">' +
      '<rect width="80" height="80" rx="12" fill="#0e1624"/>' +
      '<circle cx="40" cy="40" r="32" fill="rgba(108,180,238,0.16)"/>' +
      '<ellipse cx="40" cy="41" rx="15" ry="16" fill="#f3c9a6"/>' +
      '<path d="M23 32 C24 19 32 14 40 14 C48 14 56 19 57 32 Z" fill="#1e3a5f"/>' +
      '<circle cx="33" cy="40" r="2.2" fill="#1f1712"/><circle cx="47" cy="40" r="2.2" fill="#1f1712"/>' +
      '<path d="M34 49 Q40 55 46 49" fill="none" stroke="#9f4338" stroke-width="2.4" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  /* ==========================================================================
     4. ESTILOS CSS (compatíveis com tema escuro e [data-tema="claro"])
     ========================================================================== */
  function injetarEstilos() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      /* Chip no cabeçalho */
      '.lp-chip{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 12px 0 6px;border-radius:999px;border:1px solid rgba(226,232,240,.18);background:rgba(20,27,38,.78);color:#f1efe9;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;font-size:.82rem;font-weight:600;cursor:pointer;transition:border-color .18s ease,background .18s ease,transform .15s ease;white-space:nowrap;flex-shrink:0}',
      '.lp-chip:hover{border-color:rgba(108,180,238,.55);background:rgba(26,35,50,.92);transform:translateY(-1px)}',
      '[data-tema="claro"] .lp-chip{background:rgba(255,255,255,.92);color:#18202c;border-color:rgba(24,38,58,.18)}',
      '[data-tema="claro"] .lp-chip:hover{border-color:#14539a;background:#ffffff}',
      '.lp-chip__avatar{width:24px;height:24px;border-radius:50%;display:inline-grid;place-items:center;font-size:.68rem;font-weight:800;color:#fff;letter-spacing:.02em;flex-shrink:0}',
      '.lp-chip__nome{max-width:128px;overflow:hidden;text-overflow:ellipsis}',
      '.lp-chip__seta{opacity:.65;font-size:.7rem;margin-left:-2px}',
      '@media (max-width:640px){.lp-chip__nome{max-width:80px}}',

      /* Backdrop e Modais */
      '@keyframes lpFadeIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}',
      '.lp-backdrop{position:fixed;inset:0;background:rgba(4,8,15,.82);backdrop-filter:blur(8px);display:none;place-items:center;z-index:10050;padding:18px;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;overflow-y:auto}',
      '.lp-backdrop.aberto{display:grid}',
      '.lp-modal{width:min(540px,100%);background:#111824;color:#f1efe9;border:1.5px solid rgba(108,180,238,.34);border-radius:20px;padding:24px 24px 22px;box-shadow:0 30px 80px rgba(0,0,0,.72);position:relative;animation:lpFadeIn .24s cubic-bezier(.22,1,.36,1)}',
      '[data-tema="claro"] .lp-modal{background:#fbfaf7;color:#18202c;border-color:rgba(20,83,154,.28);box-shadow:0 24px 64px rgba(15,23,42,.22)}',
      '.lp-close{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:9px;border:1px solid rgba(226,232,240,.14);background:transparent;color:inherit;font-size:1.1rem;cursor:pointer;display:grid;place-items:center;opacity:.75}',
      '.lp-close:hover{opacity:1;border-color:rgba(108,180,238,.5)}',
      '[data-tema="claro"] .lp-close{border-color:rgba(24,38,58,.15)}',

      /* Cabeçalho com Prof. Fóton em moldura quadrada */
      '.lp-foton-head{display:flex;align-items:center;gap:16px;margin-bottom:18px}',
      '.lp-foton-frame{width:84px;height:84px;padding:3px;border-radius:14px;background:linear-gradient(145deg,rgba(20,83,154,.38),rgba(12,16,23,.92));border:2px solid rgba(229,169,60,.44);flex-shrink:0;overflow:hidden;box-shadow:0 8px 22px rgba(0,0,0,.35)}',
      '.lp-foton-frame svg{width:100%;height:100%;border-radius:10px;display:block}',
      '.lp-eyebrow{font-family:"JetBrains Mono",Consolas,monospace;font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#e5a93c;margin-bottom:4px}',
      '[data-tema="claro"] .lp-eyebrow{color:#9a6700}',
      '.lp-titulo{font-family:"Newsreader",Georgia,serif;font-size:1.55rem;font-weight:600;line-height:1.18;margin:0}',
      '.lp-texto{font-size:.9rem;line-height:1.55;color:#b6c0cf;margin:0 0 16px}',
      '[data-tema="claro"] .lp-texto{color:#475569}',
      '.lp-destaques{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:18px}',
      '@media (max-width:500px){.lp-destaques{grid-template-columns:1fr}}',
      '.lp-destaque{background:rgba(20,27,38,.78);border:1px solid rgba(226,232,240,.1);border-radius:11px;padding:10px 11px;font-size:.77rem;line-height:1.38;color:#cbd5e1}',
      '.lp-destaque strong{display:block;color:#6cb4ee;font-size:.8rem;margin-bottom:2px}',
      '[data-tema="claro"] .lp-destaque{background:#f1eee6;border-color:rgba(24,38,58,.1);color:#334155}',
      '[data-tema="claro"] .lp-destaque strong{color:#14539a}',

      /* Formulários e botões */
      '.lp-form{display:flex;flex-direction:column;gap:10px}',
      '.lp-label{font-size:.8rem;font-weight:600;color:#cbd5e1}',
      '[data-tema="claro"] .lp-label{color:#334155}',
      '.lp-input-row{display:flex;gap:8px}',
      '@media (max-width:480px){.lp-input-row{flex-direction:column}}',
      '.lp-input{flex:1;background:#080c13;color:#f1efe9;border:1.5px solid rgba(226,232,240,.2);border-radius:10px;padding:11px 14px;font-family:inherit;font-size:.94rem;outline:none;transition:border-color .15s ease}',
      '.lp-input:focus{border-color:#6cb4ee}',
      '[data-tema="claro"] .lp-input{background:#ffffff;color:#121822;border-color:rgba(24,38,58,.24)}',
      '[data-tema="claro"] .lp-input:focus{border-color:#14539a}',
      '.lp-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:11px 18px;border-radius:10px;border:1px solid transparent;font-family:inherit;font-size:.88rem;font-weight:700;cursor:pointer;transition:all .15s ease;white-space:nowrap}',
      '.lp-btn--pri{background:#6cb4ee;color:#07101c}',
      '.lp-btn--pri:hover{background:#89c6f5}',
      '[data-tema="claro"] .lp-btn--pri{background:#14539a;color:#ffffff}',
      '[data-tema="claro"] .lp-btn--pri:hover{background:#1b66ba}',
      '.lp-btn--sec{background:transparent;border-color:rgba(226,232,240,.22);color:inherit;font-weight:600;padding:8px 12px;font-size:.8rem}',
      '.lp-btn--sec:hover{border-color:#6cb4ee}',
      '[data-tema="claro"] .lp-btn--sec{border-color:rgba(24,38,58,.22)}',
      '.lp-btn--danger{background:rgba(239,68,68,.12);border-color:rgba(239,68,68,.4);color:#fca5a5;padding:8px 12px;font-size:.8rem}',
      '.lp-btn--danger:hover{background:rgba(239,68,68,.22)}',
      '[data-tema="claro"] .lp-btn--danger{color:#b91c1c;background:rgba(220,38,38,.08);border-color:rgba(220,38,38,.3)}',
      '.lp-nota{font-size:.74rem;color:#7c889b;line-height:1.45;margin-top:4px}',
      '.lp-pular-wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:6px;flex-wrap:wrap}',
      '.lp-link-btn{background:none;border:none;color:#7c889b;font-family:inherit;font-size:.8rem;cursor:pointer;text-decoration:underline;padding:4px 0}',
      '.lp-link-btn:hover{color:#f1efe9}',
      '[data-tema="claro"] .lp-link-btn:hover{color:#121822}',

      /* Lista de perfis no gerenciador */
      '.lp-lista{display:flex;flex-direction:column;gap:9px;max-height:290px;overflow-y:auto;margin:14px 0 18px;padding-right:2px}',
      '.lp-card{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:12px;background:rgba(20,27,38,.78);border:1px solid rgba(226,232,240,.12)}',
      '.lp-card.ativo{border-color:rgba(229,169,60,.52);background:rgba(229,169,60,.08)}',
      '[data-tema="claro"] .lp-card{background:#f3f0e8;border-color:rgba(24,38,58,.12)}',
      '[data-tema="claro"] .lp-card.ativo{border-color:rgba(184,125,20,.55);background:rgba(229,169,60,.14)}',
      '.lp-card__info{display:flex;align-items:center;gap:12px;min-width:0}',
      '.lp-card__avatar{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800;font-size:.84rem;flex-shrink:0}',
      '.lp-card__nome{font-weight:700;font-size:.94rem;display:flex;align-items:center;gap:7px;flex-wrap:wrap}',
      '.lp-pill-ativo{font-family:"JetBrains Mono",Consolas,monospace;font-size:.64rem;text-transform:uppercase;letter-spacing:.06em;padding:2px 7px;border-radius:999px;background:rgba(229,169,60,.18);color:#e5a93c;border:1px solid rgba(229,169,60,.42)}',
      '[data-tema="claro"] .lp-pill-ativo{color:#8c5d0a}',
      '.lp-card__stats{font-family:"JetBrains Mono",Consolas,monospace;font-size:.73rem;color:#94a3b8;margin-top:2px}',
      '[data-tema="claro"] .lp-card__stats{color:#64748b}',
      '.lp-card__acoes{display:flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:wrap;justify-content:flex-end}',

      '.lp-divisor{height:1px;background:rgba(226,232,240,.12);margin:14px 0}',
      '[data-tema="claro"] .lp-divisor{background:rgba(24,38,58,.12)}',
      '.lp-confirm-box{margin-top:10px;padding:12px;border-radius:10px;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.35);display:none;flex-direction:column;gap:8px;font-size:.82rem}',
      '.lp-confirm-box.aberto{display:flex}',
      '.lp-confirm-acoes{display:flex;gap:8px;justify-content:flex-end}',
      '.lp-erro{color:#fca5a5;font-size:.78rem;min-height:1em}',
      '[data-tema="claro"] .lp-erro{color:#b91c1c}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* ==========================================================================
     5. CHIP NO CABEÇALHO (inserido automaticamente ao lado do botão de tema)
     ========================================================================== */
  function atualizarChipCabecalho() {
    var btn = document.getElementById('lab-perfil-chip');
    if (!btn) return;
    var ativo = obterAtivo();
    if (ativo) {
      var seloDev = ativo.devMode
        ? '<span style="padding:2px 6px;border-radius:999px;background:rgba(251,191,36,.18);border:1px solid rgba(251,191,36,.55);color:#fbbf24;font-family:JetBrains Mono,monospace;font-size:.62rem;font-weight:700;letter-spacing:.06em">DEV</span>'
        : '';
      btn.innerHTML =
        '<span class="lp-chip__avatar" style="background:' + esc(ativo.cor) + '">' + (ativo.devMode ? '✦' : esc(iniciais(ativo.nome))) + '</span>' +
        '<span class="lp-chip__nome">' + esc(ativo.devMode ? DEV_DISPLAY_NAME : primeiroNome(ativo.nome)) + '</span>' +
        seloDev +
        '<span class="lp-chip__seta" aria-hidden="true">▾</span>';
      btn.title = ativo.devMode
        ? 'Modo Desenvolvedor ativo (Grande Mestre) — Clique para gerenciar ou trocar de perfil'
        : 'Perfil ativo: ' + ativo.nome + ' — Clique para trocar ou gerenciar perfis';
    } else {
      btn.innerHTML =
        '<span class="lp-chip__avatar" style="background:#334155">👤</span>' +
        '<span class="lp-chip__nome">Criar perfil</span>';
      btn.title = 'Criar ou escolher seu perfil no laboratório';
    }
  }

  function abrirBoasVindasDev(recarregarAoFechar) {
    injetarEstilos();
    var bd = garantirBackdrop();
    var avatarHTML = (global.FotonVisual && typeof global.FotonVisual.renderDoUsuario === 'function')
      ? global.FotonVisual.renderDoUsuario('comemorando', 74, { quadrado: true })
      : (global.ProfFoton && typeof global.ProfFoton.avatarSVG === 'function' ? global.ProfFoton.avatarSVG('comemorando', 74) : '⚛️');
    bd.innerHTML = [
      '<div class="lp-modal" style="border-color:rgba(251,191,36,.65);box-shadow:0 28px 64px -16px rgba(0,0,0,.9),0 0 40px rgba(251,191,36,.22)">',
      '  <div class="lp-foton-head">',
      '    <div class="lp-foton-frame" style="border-color:rgba(251,191,36,.65)">' + avatarHTML + '</div>',
      '    <div>',
      '      <div class="lp-eyebrow" style="color:#fbbf24">✦ Modo Desenvolvedor Ativado</div>',
      '      <h2 class="lp-titulo" style="font-size:1.18rem;line-height:1.25">Seja bem vindo grande mestre, sentimos sua falta o site é todo seu!</h2>',
      '    </div>',
      '  </div>',
      '  <p class="lp-texto">Todas as ferramentas de avaliação e teste foram liberadas apenas neste perfil.</p>',
      '  <div style="margin:12px 0 18px;padding:12px 14px;border-radius:12px;border:1px solid rgba(251,191,36,.35);background:rgba(251,191,36,.09);font-size:.83rem;line-height:1.58;color:inherit">',
      '    <div>• <strong>Loja do Fóton</strong>: todos os itens, conjuntos, Lendários e botão de teste Místico liberados.</div>',
      '    <div>• <strong>Minigames</strong>: vidas infinitas, todas as fases abertas e botão <strong>👁 Gabarito</strong> com justificativas.</div>',
      '    <div>• <strong>Simulações &amp; Mural</strong>: registro livre sem mínimo de 10 caracteres e botões rápidos de teste no Mural.</div>',
      '  </div>',
      '  <div style="display:flex;justify-content:flex-end">',
      '    <button type="button" class="lp-btn lp-btn--pri" id="lp-btn-dev-ok" style="background:linear-gradient(135deg,#fbbf24,#d97706);color:#141008;border:none;font-weight:700">Explorar como Grande Mestre →</button>',
      '  </div>',
      '</div>'
    ].join('\n');
    bd.classList.add('aberto');
    var okBtn = document.getElementById('lp-btn-dev-ok');
    if (okBtn) {
      okBtn.addEventListener('click', function () {
        fecharModais();
        if (recarregarAoFechar) global.location.reload();
      });
    }
  }

  function montarChipCabecalho() {
    if (document.getElementById('lab-perfil-chip')) {
      atualizarChipCabecalho();
      return;
    }
    injetarEstilos();
    var alvoTema = document.getElementById('btn-tema') || document.getElementById('btnTema');
    if (!alvoTema || !alvoTema.parentNode) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'lab-perfil-chip';
    btn.className = 'lp-chip';
    btn.setAttribute('aria-label', 'Perfil do estudante');
    btn.addEventListener('click', function () {
      var perfis = listarPerfis();
      if (!perfis.length) {
        abrirBoasVindas();
      } else {
        abrirGerenciador();
      }
    });

    alvoTema.parentNode.insertBefore(btn, alvoTema);
    atualizarChipCabecalho();
  }

  /* ==========================================================================
     6. MODAIS: BOAS-VINDAS DO PROF. FÓTON & GERENCIADOR DE PERFIS
     ========================================================================== */
  function garantirBackdrop() {
    injetarEstilos();
    var bd = document.getElementById('lp-modal-backdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'lp-modal-backdrop';
      bd.className = 'lp-backdrop';
      bd.setAttribute('role', 'dialog');
      bd.setAttribute('aria-modal', 'true');
      document.body.appendChild(bd);
      bd.addEventListener('click', function (e) {
        if (e.target === bd) fecharModais();
      });
    }
    return bd;
  }

  function fecharModais() {
    var bd = document.getElementById('lp-modal-backdrop');
    if (bd) {
      bd.classList.remove('aberto');
      bd.innerHTML = '';
    }
  }

  function abrirBoasVindas() {
    var bd = garantirBackdrop();
    bd.innerHTML = [
      '<div class="lp-modal">',
      '  <button type="button" class="lp-close" id="lp-btn-fechar" aria-label="Fechar">×</button>',
      '  <div class="lp-foton-head">',
      '    <div class="lp-foton-frame">' + avatarFotonHTML('empolgado', 78) + '</div>',
      '    <div>',
      '      <div class="lp-eyebrow">Prof. Fóton · FCT Unesp</div>',
      '      <h2 class="lp-titulo">Bem-vindo(a) ao Laboratório Virtual!</h2>',
      '    </div>',
      '  </div>',
      '  <p class="lp-texto">',
      '    Olá! Eu sou o <strong>Prof. Fóton</strong> e vou acompanhar você nos experimentos de',
      '    <strong>Estrutura da Matéria</strong>. Para salvarmos seu progresso, suas insígnias e já deixar',
      '    seu nome pronto nos certificados em PNG, como posso te chamar?',
      '  </p>',
      '  <div class="lp-destaques">',
      '    <div class="lp-destaque"><strong>Simulações Guiadas</strong>Experimentos passo a passo com roteiro interativo.</div>',
      '    <div class="lp-destaque"><strong>Jogos &amp; Insígnias</strong>Conquiste estrelas e ilumine o Museu Quântico.</div>',
      '    <div class="lp-destaque"><strong>Perfis por Máquina</strong>Troque de aluno ou limpe tudo quando precisar.</div>',
      '  </div>',
      '  <form class="lp-form" id="lp-form-boas-vindas" autocomplete="off">',
      '    <label class="lp-label" for="lp-input-nome-inicial">Seu nome (como aparecerá no certificado)</label>',
      '    <div class="lp-input-row">',
      '      <input class="lp-input" id="lp-input-nome-inicial" type="text" maxlength="64" autocomplete="off" spellcheck="false" placeholder="Ex.: Maria Clara Oliveira" required />',
      '      <button class="lp-btn lp-btn--pri" type="submit">Começar →</button>',
      '    </div>',
      '    <div class="lp-erro" id="lp-erro-boas-vindas"></div>',
      '    <div class="lp-pular-wrap">',
      '      <span class="lp-nota">Fica salvo apenas neste navegador. Você pode criar outros perfis ou apagar tudo a qualquer momento.</span>',
      '      <button type="button" class="lp-link-btn" id="lp-btn-pular">Continuar sem perfil</button>',
      '    </div>',
      '  </form>',
      '</div>'
    ].join('\n');

    bd.classList.add('aberto');

    var input = document.getElementById('lp-input-nome-inicial');
    setTimeout(function () { if (input) input.focus(); }, 60);

    document.getElementById('lp-btn-fechar').addEventListener('click', function () {
      try { sessionStorage.setItem(SKIP_SESSION_KEY, '1'); } catch (_) {}
      fecharModais();
    });

    document.getElementById('lp-btn-pular').addEventListener('click', function () {
      try { sessionStorage.setItem(SKIP_SESSION_KEY, '1'); } catch (_) {}
      fecharModais();
    });

    document.getElementById('lp-form-boas-vindas').addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = (input.value || '').trim();
      var erroEl = document.getElementById('lp-erro-boas-vindas');
      if (nome.length < 2) {
        erroEl.textContent = 'Digite pelo menos 2 letras para criar seu perfil.';
        input.focus();
        return;
      }
      criarPerfil(nome, { preservarAtual: true, recarregar: false });
      if (!ehCodigoDev(nome)) {
        fecharModais();
      }
    });
  }

  function renderizarListaGerenciador() {
    var container = document.getElementById('lp-lista-perfis');
    if (!container) return;
    var perfis = listarPerfis();

    if (!perfis.length) {
      container.innerHTML = '<p class="lp-texto" style="margin:8px 0">Nenhum perfil salvo nesta máquina ainda. Crie o primeiro abaixo!</p>';
      return;
    }

    container.innerHTML = perfis.map(function (p) {
      return [
        '<div class="lp-card' + (p.ativo ? ' ativo' : '') + '" data-perfil-id="' + esc(p.id) + '">',
        '  <div class="lp-card__info">',
        '    <div class="lp-card__avatar" style="background:' + esc(p.cor) + '">' + esc(iniciais(p.nome)) + '</div>',
        '    <div style="min-width:0">',
        '      <div class="lp-card__nome">',
        '        <span>' + esc(p.nome) + '</span>',
        (p.ativo ? '<span class="lp-pill-ativo">Ativo</span>' : ''),
        '      </div>',
        '      <div class="lp-card__stats">★ ' + p.estrelas + ' estrelas · ' + p.insignias + ' insígnia' + (p.insignias === 1 ? '' : 's') + '</div>',
        '    </div>',
        '  </div>',
        '  <div class="lp-card__acoes">',
        (p.ativo ? '' : '<button type="button" class="lp-btn lp-btn--pri" style="padding:7px 12px;font-size:.78rem" data-acao="trocar" data-id="' + esc(p.id) + '">Usar</button>'),
        '    <button type="button" class="lp-btn lp-btn--sec" data-acao="renomear" data-id="' + esc(p.id) + '" title="Renomear perfil">✎</button>',
        '    <button type="button" class="lp-btn lp-btn--danger" data-acao="pedir-exclusao" data-id="' + esc(p.id) + '" title="Excluir perfil">🗑</button>',
        '  </div>',
        '</div>'
      ].join('\n');
    }).join('');
  }

  function abrirGerenciador() {
    var bd = garantirBackdrop();
    bd.innerHTML = [
      '<div class="lp-modal">',
      '  <button type="button" class="lp-close" id="lp-btn-fechar" aria-label="Fechar">×</button>',
      '  <div class="lp-foton-head" style="margin-bottom:10px">',
      '    <div class="lp-foton-frame" style="width:66px;height:66px">' + avatarFotonHTML('comemorando', 60) + '</div>',
      '    <div>',
      '      <div class="lp-eyebrow">Perfis nesta máquina</div>',
      '      <h2 class="lp-titulo" style="font-size:1.35rem">Quem está usando o laboratório?</h2>',
      '    </div>',
      '  </div>',
      '  <p class="lp-texto" style="margin-bottom:8px;font-size:.84rem">',
      '    Cada perfil guarda suas próprias estrelas, insígnias e progresso nas simulações. Troque de aluno sem perder o avanço de ninguém.',
      '  </p>',
      '  <div class="lp-lista" id="lp-lista-perfis"></div>',

      '  <div class="lp-confirm-box" id="lp-box-renomear">',
      '    <div id="lp-renomear-titulo" style="font-weight:600">Renomear perfil</div>',
      '    <div class="lp-input-row">',
      '      <input class="lp-input" id="lp-input-renomear" type="text" maxlength="64" autocomplete="off" spellcheck="false" />',
      '      <button type="button" class="lp-btn lp-btn--pri" id="lp-confirmar-renomear" style="padding:9px 14px">Salvar</button>',
      '      <button type="button" class="lp-btn lp-btn--sec" id="lp-cancelar-renomear">Cancelar</button>',
      '    </div>',
      '  </div>',

      '  <div class="lp-confirm-box" id="lp-box-confirmar">',
      '    <div id="lp-confirmar-texto"></div>',
      '    <div class="lp-confirm-acoes">',
      '      <button type="button" class="lp-btn lp-btn--sec" id="lp-confirmar-nao">Cancelar</button>',
      '      <button type="button" class="lp-btn lp-btn--danger" id="lp-confirmar-sim">Confirmar exclusão</button>',
      '    </div>',
      '  </div>',

      '  <div class="lp-divisor"></div>',
      '  <form class="lp-form" id="lp-form-novo-perfil" autocomplete="off">',
      '    <label class="lp-label" for="lp-input-novo-nome">Criar novo perfil (começa do zero)</label>',
      '    <div class="lp-input-row">',
      '      <input class="lp-input" id="lp-input-novo-nome" type="text" maxlength="64" autocomplete="off" spellcheck="false" placeholder="Nome do(a) novo(a) estudante..." />',
      '      <button class="lp-btn lp-btn--pri" type="submit">+ Criar perfil</button>',
      '    </div>',
      '    <div class="lp-erro" id="lp-erro-novo"></div>',
      '  </form>',

      '  <div class="lp-pular-wrap" style="margin-top:12px">',
      '    <span class="lp-nota">Computador compartilhado?</span>',
      '    <button type="button" class="lp-link-btn" id="lp-btn-limpar-maquina" style="color:#fca5a5">Apagar todos os perfis desta máquina</button>',
      '  </div>',
      '</div>'
    ].join('\n');

    bd.classList.add('aberto');
    renderizarListaGerenciador();

    var acaoPendente = null;
    var idRenomeando = null;

    var boxConfirmar = document.getElementById('lp-box-confirmar');
    var txtConfirmar = document.getElementById('lp-confirmar-texto');
    var boxRenomear = document.getElementById('lp-box-renomear');
    var inputRenomear = document.getElementById('lp-input-renomear');

    function fecharCaixasAuxiliares() {
      boxConfirmar.classList.remove('aberto');
      boxRenomear.classList.remove('aberto');
      acaoPendente = null;
      idRenomeando = null;
    }

    document.getElementById('lp-btn-fechar').addEventListener('click', fecharModais);

    document.getElementById('lp-lista-perfis').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-acao]');
      if (!btn) return;
      var acao = btn.dataset.acao;
      var id = btn.dataset.id;

      if (acao === 'trocar') {
        trocarPerfil(id);
      } else if (acao === 'renomear') {
        fecharCaixasAuxiliares();
        var reg = lerRegistro();
        if (!reg.perfis[id]) return;
        idRenomeando = id;
        inputRenomear.value = reg.perfis[id].nome;
        boxRenomear.classList.add('aberto');
        setTimeout(function () { inputRenomear.focus(); inputRenomear.select(); }, 30);
      } else if (acao === 'pedir-exclusao') {
        fecharCaixasAuxiliares();
        var regEx = lerRegistro();
        var alvo = regEx.perfis[id];
        if (!alvo) return;
        acaoPendente = { tipo: 'excluir-um', id: id };
        txtConfirmar.innerHTML = 'Tem certeza que deseja excluir o perfil <strong>' + esc(alvo.nome) + '</strong> e todo o progresso salvo nele?';
        boxConfirmar.classList.add('aberto');
      }
    });

    document.getElementById('lp-confirmar-renomear').addEventListener('click', function () {
      if (idRenomeando && inputRenomear.value.trim().length >= 2) {
        renomearPerfil(idRenomeando, inputRenomear.value.trim());
        fecharCaixasAuxiliares();
        renderizarListaGerenciador();
      }
    });
    document.getElementById('lp-cancelar-renomear').addEventListener('click', fecharCaixasAuxiliares);

    document.getElementById('lp-btn-limpar-maquina').addEventListener('click', function () {
      fecharCaixasAuxiliares();
      acaoPendente = { tipo: 'limpar-tudo' };
      txtConfirmar.innerHTML = '<strong>Atenção:</strong> isso vai apagar <strong>todos os perfis</strong>, estrelas, insígnias e progressos salvos neste navegador. Deseja continuar?';
      boxConfirmar.classList.add('aberto');
    });

    document.getElementById('lp-confirmar-nao').addEventListener('click', fecharCaixasAuxiliares);
    document.getElementById('lp-confirmar-sim').addEventListener('click', function () {
      if (!acaoPendente) return;
      if (acaoPendente.tipo === 'excluir-um') {
        excluirPerfil(acaoPendente.id);
        fecharCaixasAuxiliares();
      } else if (acaoPendente.tipo === 'limpar-tudo') {
        limparTudoMaquina();
      }
    });

    document.getElementById('lp-form-novo-perfil').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('lp-input-novo-nome');
      var erroEl = document.getElementById('lp-erro-novo');
      var nome = (input.value || '').trim();
      if (nome.length < 2) {
        erroEl.textContent = 'Digite pelo menos 2 letras para o nome do novo perfil.';
        input.focus();
        return;
      }
      criarPerfil(nome, { preservarAtual: false, recarregar: true });
    });
  }

  /* ==========================================================================
     7. INICIALIZAÇÃO E SINCRONIZAÇÃO AUTOMÁTICA
     ========================================================================== */
  function ehPaginaInicial() {
    var p = (global.location && global.location.pathname) ? global.location.pathname.replace(/\\/g, '/') : '';
    if (p.indexOf('/simula') !== -1 || p.indexOf('simula%C3%A7') !== -1) return false;
    return p === '' || p === '/' || /\/index\.html$/i.test(p);
  }

  function iniciar() {
    montarChipCabecalho();

    var reg = lerRegistro();
    var totalPerfis = Object.keys(reg.perfis).length;

    // Se já houver perfil ativo, mantém snapshot sincronizado
    if (reg.ativoId && reg.perfis[reg.ativoId]) {
      salvarSnapshotAtual();
      var devPend = false;
      try { devPend = sessionStorage.getItem(DEV_WELCOME_KEY) === '1'; } catch (_) {}
      if (devPend && ehModoDev()) {
        try { sessionStorage.removeItem(DEV_WELCOME_KEY); } catch (_) {}
        setTimeout(function () { abrirBoasVindasDev(false); }, 280);
      }
    } else if (totalPerfis === 0 && ehPaginaInicial()) {
      var pulou = false;
      try { pulou = sessionStorage.getItem(SKIP_SESSION_KEY) === '1'; } catch (_) {}
      if (!pulou) {
        setTimeout(abrirBoasVindas, 350);
      }
    }
  }

  // Mantém o snapshot sempre atualizado quando o aluno ganha estrelas/insígnias ou sai da página
  global.addEventListener('lab-estrelas-alterado', salvarSnapshotAtual);
  global.addEventListener('lab-insignias-atualizadas', salvarSnapshotAtual);
  global.addEventListener('pagehide', salvarSnapshotAtual);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') salvarSnapshotAtual();
  });
  global.addEventListener('storage', function (e) {
    if (e.key === REGISTRY_KEY) atualizarChipCabecalho();
  });
  global.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') fecharModais();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }

  /* ==========================================================================
     8. API PÚBLICA GLOBAL (window.LabPerfil)
     ========================================================================== */
  global.LabPerfil = {
    REGISTRY_KEY: REGISTRY_KEY,
    obterAtivo: obterAtivo,
    obterNomeAtivo: obterNomeAtivo,
    ehModoDev: ehModoDev,
    listarPerfis: listarPerfis,
    salvarSnapshotAtual: salvarSnapshotAtual,
    criarPerfil: criarPerfil,
    trocarPerfil: trocarPerfil,
    renomearPerfil: renomearPerfil,
    excluirPerfil: excluirPerfil,
    limparTudoMaquina: limparTudoMaquina,
    abrirBoasVindas: abrirBoasVindas,
    abrirBoasVindasDev: abrirBoasVindasDev,
    abrirGerenciador: abrirGerenciador
  };
})(window);
