/**
 * sistema-audio.js — Motor de Trilhas Sonoras, Efeitos (SFX) e Créditos Musicais
 * Laboratório Virtual de Estrutura da Matéria (FCT Unesp · Presidente Prudente)
 *
 * Arquitetura 100% plug-and-play:
 *  - Para desativar todo o áudio sem remover o script, altere `HABILITADO` para `false`.
 *  - Para remover do site, basta excluir as tags <script src="...sistema-audio.js"></script>;
 *    todas as chamadas nos jogos/insígnias verificam `if (window.LabAudio)`.
 *  - Os créditos e licenças na janela de Configurações são gerados automaticamente
 *    a partir de `CATALOGO_AUDIO` abaixo.
 */
(function (global) {
  'use strict';
  if (global.LabAudio) return;

  /* ==========================================================================
     1. CONFIGURAÇÃO CENTRAL EDITÁVEL (CHAVE MESTRA & CATÁLOGO DE FAIXAS)
     ========================================================================== */
  var HABILITADO = true;
  var STORAGE_KEY = 'lab_audio_cfg_v1';
  var STYLE_ID = 'lab-audio-styles-v1';

  var CATALOGO_AUDIO = {
    inicio: {
      tipo: 'bgm',
      arquivo: 'Tela inicial - the-world-of-science.mp3',
      volumeBase: 0.72,
      uso: 'Tela Inicial & Catálogo de Experimentos',
      titulo: 'The World Of Science',
      artista: 'Crab_Audio',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    loja: {
      tipo: 'bgm',
      arquivo: 'Loja - DigitalLemonade.mp3',
      volumeBase: 0.68,
      uso: 'Loja do Prof. Fóton',
      titulo: 'Digital Lemonade',
      artista: 'Kevin MacLeod',
      fonte: 'Incompetech',
      fonteUrl: 'https://incompetech.com/music/royalty-free/',
      licenca: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
      licencaUrl: 'https://creativecommons.org/licenses/by/4.0/'
    },
    simulador: {
      tipo: 'bgm',
      arquivo: 'Simuladores - MesmerizingGalaxy.mp3',
      volumeBase: 0.65,
      uso: 'Simuladores Interativos',
      titulo: 'Mesmerizing Galaxy',
      artista: 'Kevin MacLeod',
      fonte: 'Incompetech',
      fonteUrl: 'https://incompetech.com/music/royalty-free/',
      licenca: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
      licencaUrl: 'https://creativecommons.org/licenses/by/4.0/'
    },
    mural: {
      tipo: 'bgm',
      arquivo: 'Mural de insignias - 8-bit-music-no-copyright-background-instrumental-pixel-party.mp3',
      volumeBase: 0.66,
      uso: 'Mural de Insígnias',
      titulo: '8-bit music no copyright background instrumental – Pixel Party',
      artista: 'NoCopyrightSound633',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-8-bit-music-no-copyright-background-instrumental-pixel-party-322342/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    jogo_menu: {
      tipo: 'bgm',
      arquivo: 'Tela dos jogos - standard-level-8bit.mp3',
      volumeBase: 0.66,
      uso: 'Menu & Seleção de Fases dos Minigames',
      titulo: 'Standard Level 8bit Music',
      artista: 'SoyKhaler',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-standard-level-8bit-music-458592/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    jogo_fase: {
      tipo: 'bgm',
      arquivo: 'Fases - 8bit happy videogame.mp3',
      volumeBase: 0.64,
      uso: 'Fases Ativas dos Minigames (Mundos 1 e 2)',
      titulo: 'Retro 8bit happy videogame music',
      artista: 'NiKneT_Art',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-retro-8bit-happy-videogame-music-418479/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_thomson: {
      tipo: 'bgm',
      arquivo: 'Boss - final boss 8 bit.mp3',
      volumeBase: 0.66,
      uso: 'Boss · Tubo de Thomson',
      titulo: 'Final boss 8 bit',
      artista: 'inono777',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/upbeat-final-boss-8-bit-406684/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_carga: {
      tipo: 'bgm',
      arquivo: 'Boss - retro bgm chan boss battle part2.mp3',
      volumeBase: 0.66,
      uso: 'Boss · Carga Específica (e/m)',
      titulo: 'BOSS Battle Part2_ ボスせん後半',
      artista: 'Retro-BGM-Chan',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-boss-battle-part2-%E3%83%9C%E3%82%B9%E3%81%9B%E3%82%93%E5%BE%8C%E5%8D%8A-534626/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_wien: {
      tipo: 'bgm',
      arquivo: 'Boss - 8 bit video game music boss.mp3',
      volumeBase: 0.66,
      uso: 'Boss · Filtro de Wien',
      titulo: 'Fun 8-Bit Video Game Music - Boss',
      artista: 'Keyframe_Audio',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/es/music/video-juegos-fun-8-bit-video-game-music-boss-133663/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_planck: {
      tipo: 'bgm',
      arquivo: 'Boss - 8bit boss.mp3',
      volumeBase: 0.66,
      uso: 'Boss · Constante de Planck',
      titulo: '8Bit Boss',
      artista: 'SoyKhaler',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-8bit-boss-457720/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_michelson: {
      tipo: 'bgm',
      arquivo: 'Boss - boss fight one.mp3',
      volumeBase: 0.66,
      uso: 'Boss · Interferômetro de Michelson',
      titulo: 'Boss Fight One',
      artista: 'BouncyRunner',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/upbeat-boss-fight-one-400508/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_stefan: {
      tipo: 'bgm',
      arquivo: 'Boss  - the return of the 8 bit era.mp3',
      volumeBase: 0.66,
      uso: 'Boss · Lei de Stefan-Boltzmann',
      titulo: 'The Return Of The 8-bit Era',
      artista: 'DJARTMUSIC',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-the-return-of-the-8-bit-era-301292/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_leslie: {
      tipo: 'bgm',
      arquivo: 'Boss - fun with my 8 bit game.mp3',
      volumeBase: 0.66,
      uso: 'Boss · Cubo de Leslie',
      titulo: 'Fun With My 8-Bit Game',
      artista: 'DJARTMUSIC',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-fun-with-my-8-bit-game-301278/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_millikan: {
      tipo: 'bgm',
      arquivo: 'Boss - my 8 bit hero.mp3',
      volumeBase: 0.66,
      uso: 'Boss · Gota de Óleo de Millikan',
      titulo: 'My 8-bit Hero',
      artista: 'DJARTMUSIC',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-my-8-bit-hero-301280/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_geiger: {
      tipo: 'bgm',
      arquivo: 'Boss - i love my 8 bit game console.mp3',
      volumeBase: 0.66,
      uso: 'Boss · Tubo Geiger-Müller',
      titulo: 'I Love My 8-bit Game Console',
      artista: 'DJARTMUSIC',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-i-love-my-8-bit-game-console-301272/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_rush: {
      tipo: 'bgm',
      arquivo: 'Boss Rush - multi boss fast paced 8 bit chiptune.mp3',
      volumeBase: 0.68,
      uso: 'Modo Boss Rush',
      titulo: 'Multi Boss | Fast-Paced 8-Bit Chiptune',
      artista: 'NickPanek',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-multi-boss-fast-paced-8-bit-chiptune-358679/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    boss_secreto: {
      tipo: 'bgm',
      arquivo: 'Boss secreto - 8 bit metal.mp3',
      volumeBase: 0.68,
      uso: 'Boss Secreto · Catástrofe do Ultravioleta',
      titulo: 'Dr. Akagi Stage | Intense 8-Bit Metal Chiptune',
      artista: 'AcidicVoid',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/video-games-dr-akagi-stage-intense-8-bit-metal-chiptune-202312/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    acerto: {
      tipo: 'sfx',
      arquivo: 'Acertos - 8 bit correct answer.wav',
      volumeBase: 0.82,
      duck: 0.62,
      uso: 'Efeito · Resposta Correta',
      titulo: '8-bit Correct Answer',
      artista: 'JapanYoshiTheGamer',
      fonte: 'Freesound',
      fonteUrl: 'https://freesound.org/people/JapanYoshiTheGamer/sounds/361263/',
      licenca: 'Creative Commons CC0 1.0 Universal',
      licencaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/'
    },
    erro: {
      tipo: 'sfx',
      arquivo: 'Resposta errada - 8-bit-wrong-sound.wav',
      volumeBase: 0.80,
      duck: 0.55,
      uso: 'Efeito · Resposta Errada',
      titulo: '8-bit Wrong Sound',
      artista: 'JapanYoshiTheGamer',
      fonte: 'Freesound',
      fonteUrl: 'https://freesound.org/people/JapanYoshiTheGamer/sounds/361260/',
      licenca: 'Creative Commons CC0 1.0 Universal',
      licencaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/'
    },
    dica: {
      tipo: 'sfx',
      arquivo: '(Usar dica) -  8 bit power up.wav',
      volumeBase: 0.80,
      duck: 0.68,
      uso: 'Efeito · Usar Dica / Power-Up',
      titulo: '8-Bit Power Up',
      artista: 'Qvantor',
      fonte: 'Freesound',
      fonteUrl: 'https://freesound.org/people/Qvantor/sounds/878317/',
      licenca: 'Creative Commons CC0 1.0 Universal',
      licencaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/'
    },
    emissao: {
      tipo: 'sfx',
      arquivo: 'Emissão - studio zap hit.mp3',
      volumeBase: 0.78,
      uso: 'Efeito · Emissão de Fótons / Disparo',
      titulo: 'Zap Hit',
      artista: 'DRAGON-STUDIO',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/sound-effects/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    vitoria: {
      tipo: 'sfx',
      arquivo: 'Vitoria - winsquare.mp3',
      volumeBase: 1.0,
      ganho: 2.3,
      duck: 0.25,
      uso: 'Efeito · Vitória de Fase / Minigame',
      titulo: 'WinSquare',
      artista: 'Fupicat (Freesound)',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/sound-effects/musical-winsquare-6993/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    gameover: {
      tipo: 'sfx',
      arquivo: 'Game Over  -  sci-fi system failure beep.wav',
      volumeBase: 0.86,
      duck: 0.22,
      uso: 'Efeito · Fim de Jogo (Derrota)',
      titulo: 'Sci-fi System Failure Beep',
      artista: 'JapanYoshiTheGamer',
      fonte: 'Freesound',
      fonteUrl: 'https://freesound.org/people/JapanYoshiTheGamer/sounds/361248/',
      licenca: 'Creative Commons CC0 1.0 Universal',
      licencaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/'
    },
    conquista_curta: {
      tipo: 'sfx',
      arquivo: 'Liberar Conquista  - best-reward-short-version-3-.mp3',
      volumeBase: 0.84,
      duck: 0.35,
      uso: 'Efeito · Liberar Conquista / Insígnia Comum',
      titulo: 'Best Reward - Short Version 3',
      artista: 'Hot_Dope',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/music/main-title-best-reward-short-version-3-148557/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    },
    conquista_epica: {
      tipo: 'sfx',
      arquivo: 'Conquista - new-world.mp3',
      volumeBase: 0.85,
      duck: 0.22,
      uso: 'Efeito · Insígnia Rara, Lendária, Mística / Mundo Completo',
      titulo: 'New World (Inspiring Epic Cinematic Music Short 1)',
      artista: 'AudioAtlant',
      fonte: 'Pixabay',
      fonteUrl: 'https://pixabay.com/sound-effects/musical-new-world-inspiring-epic-cinematic-music-short-1-510550/',
      licenca: 'Pixabay Content License',
      licencaUrl: 'https://pixabay.com/service/license-summary/'
    }
  };

  var MAPA_BOSS_AUDIO = {
    'thomson': 'boss_thomson',
    'deflexao-eletrons-campos': 'boss_thomson',
    'exp02_deflexao': 'boss_thomson',
    'carga-especifica': 'boss_carga',
    'exp04_helmholtz': 'boss_carga',
    'filtro-wien': 'boss_wien',
    'exp05_wien': 'boss_wien',
    'planck': 'boss_planck',
    'exp01_fotoeletrico': 'boss_planck',
    'michelson': 'boss_michelson',
    'interferometro-michelson': 'boss_michelson',
    'exp03_michelson': 'boss_michelson',
    'stefan-boltzmann': 'boss_stefan',
    'exp06_stefan': 'boss_stefan',
    'cubo-de-leslie': 'boss_leslie',
    'exp07_leslie': 'boss_leslie',
    'gota-de-oleo-millikan': 'boss_millikan',
    'exp08_millikan': 'boss_millikan',
    'geiger-muller-radiacao': 'boss_geiger',
    'exp09_geiger': 'boss_geiger'
  };

  if (!HABILITADO) {
    global.LabAudio = {
      habilitado: false,
      tocarCena: function () {},
      tocarBoss: function () {},
      tocarSFX: function () {},
      abrirConfiguracoes: function () {},
      alternarMudo: function () {},
      obterCatalogo: function () { return CATALOGO_AUDIO; }
    };
    return;
  }

  /* ==========================================================================
     2. RESOLUÇÃO AUTOMÁTICA DO CAMINHO BASE (RAIZ vs. SUBPASTAS)
     ========================================================================== */
  function detectarBasePath() {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].getAttribute('src') || '';
      if (src.indexOf('sistema-audio.js') !== -1) {
        return src.replace(/sistema-audio\.js(\?.*)?$/, '');
      }
    }
    var p = (global.location && global.location.pathname || '').toLowerCase();
    if (p.indexOf('simula') !== -1) return '../../';
    return '';
  }

  var BASE_PATH = detectarBasePath();

  function urlArquivo(nomeArquivo) {
    return BASE_PATH + 'Musicas/' + encodeURIComponent(nomeArquivo);
  }

  /* ==========================================================================
     3. PREFERÊNCIAS PERSISTENTES (localStorage)
     ========================================================================== */
  var cfg = {
    ativo: true,
    volBgm: 0.35,
    volSfx: 0.65
  };

  function carregarCfg() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (typeof parsed.ativo === 'boolean') cfg.ativo = parsed.ativo;
      if (typeof parsed.volBgm === 'number' && !isNaN(parsed.volBgm)) {
        cfg.volBgm = Math.max(0, Math.min(1, parsed.volBgm));
      }
      if (typeof parsed.volSfx === 'number' && !isNaN(parsed.volSfx)) {
        cfg.volSfx = Math.max(0, Math.min(1, parsed.volSfx));
      }
    } catch (_) {}
  }

  function salvarCfg() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  carregarCfg();

  /* ==========================================================================
     4. MOTOR DE ÁUDIO (BGM COM FADE / CROSSFADE + SFX COM DUCKING)
     ========================================================================== */
  var bgmAudio = null;
  var cenaAtual = null;
  var aguardandoInteracao = false;
  var fadeTimer = null;
  var duckFator = 1;
  var duckTimer = null;

  function volumeAlvoBgm() {
    if (!cfg.ativo || !cenaAtual || !CATALOGO_AUDIO[cenaAtual]) return 0;
    var base = CATALOGO_AUDIO[cenaAtual].volumeBase || 0.7;
    return Math.max(0, Math.min(1, cfg.volBgm * base * duckFator));
  }

  function limparFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function animarVolume(audioEl, alvo, durMs, aoTerminar) {
    limparFade();
    if (!audioEl) {
      if (aoTerminar) aoTerminar();
      return;
    }
    var inicio = audioEl.volume;
    var passos = Math.max(1, Math.round((durMs || 380) / 30));
    var passo = 0;
    fadeTimer = setInterval(function () {
      passo++;
      var f = Math.min(1, passo / passos);
      var v = inicio + (alvo - inicio) * f;
      audioEl.volume = Math.max(0, Math.min(1, v));
      if (passo >= passos) {
        limparFade();
        if (aoTerminar) aoTerminar();
      }
    }, 30);
  }

  function iniciarBgmImediato(cenaId) {
    var item = CATALOGO_AUDIO[cenaId];
    if (!item || item.tipo !== 'bgm') return;

    var src = urlArquivo(item.arquivo);
    if (bgmAudio && cenaAtual === cenaId) {
      if (cfg.ativo && bgmAudio.paused) {
        bgmAudio.volume = 0;
        var pSame = bgmAudio.play();
        if (pSame && typeof pSame.then === 'function') {
          pSame.then(function () {
            aguardandoInteracao = false;
            animarVolume(bgmAudio, volumeAlvoBgm(), 420);
            atualizarUI();
          }).catch(function () {
            aguardandoInteracao = true;
            atualizarUI();
          });
        }
      } else {
        animarVolume(bgmAudio, volumeAlvoBgm(), 220);
      }
      return;
    }

    var antigo = bgmAudio;
    cenaAtual = cenaId;

    var novo = new Audio(src);
    novo.loop = true;
    novo.preload = 'auto';
    novo.volume = 0;
    bgmAudio = novo;

    if (antigo) {
      try {
        antigo.pause();
        antigo.currentTime = 0;
      } catch (_) {}
    }

    if (!cfg.ativo) {
      aguardandoInteracao = false;
      atualizarUI();
      return;
    }

    var prom = novo.play();
    if (prom && typeof prom.then === 'function') {
      prom.then(function () {
        aguardandoInteracao = false;
        animarVolume(novo, volumeAlvoBgm(), 480);
        atualizarUI();
      }).catch(function () {
        aguardandoInteracao = true;
        atualizarUI();
      });
    } else {
      aguardandoInteracao = false;
      novo.volume = volumeAlvoBgm();
      atualizarUI();
    }
  }

  function tocarCena(cenaId) {
    if (!CATALOGO_AUDIO[cenaId] || CATALOGO_AUDIO[cenaId].tipo !== 'bgm') return;
    if (bgmAudio && !bgmAudio.paused && cenaAtual && cenaAtual !== cenaId) {
      var anterior = bgmAudio;
      animarVolume(anterior, 0, 260, function () {
        try { anterior.pause(); } catch (_) {}
        iniciarBgmImediato(cenaId);
      });
    } else {
      iniciarBgmImediato(cenaId);
    }
  }

  var audioCtxBoost = null;

  function tocarBoss(jogoId) {
    var key = String(jogoId || '').toLowerCase();
    var cenaBoss = MAPA_BOSS_AUDIO[key] || 'boss_thomson';
    tocarCena(cenaBoss);
  }

  function tocarSFX(sfxId) {
    var item = CATALOGO_AUDIO[sfxId];
    if (!cfg.ativo || !item || item.tipo !== 'sfx') return;

    try {
      var sfx = new Audio(urlArquivo(item.arquivo));
      var ganhoExtra = (typeof item.ganho === 'number' && item.ganho > 1) ? item.ganho : 1;
      var volNormal = Math.max(0, Math.min(1, cfg.volSfx * (item.volumeBase || 0.8)));
      sfx.volume = volNormal;

      // Boost de ganho via Web Audio API para efeitos naturalmente baixos (ex.: WinSquare)
      if (ganhoExtra > 1) {
        try {
          var Ctx = global.AudioContext || global.webkitAudioContext;
          if (Ctx) {
            if (!audioCtxBoost) audioCtxBoost = new Ctx();
            if (audioCtxBoost.state === 'suspended') audioCtxBoost.resume().catch(function () {});
            var srcNode = audioCtxBoost.createMediaElementSource(sfx);
            var gainNode = audioCtxBoost.createGain();
            gainNode.gain.value = Math.min(3.0, Math.max(0.1, cfg.volSfx * ganhoExtra));
            srcNode.connect(gainNode);
            gainNode.connect(audioCtxBoost.destination);
            sfx.volume = 1;
          }
        } catch (_) {
          sfx.volume = Math.min(1, volNormal * ganhoExtra);
        }
      }

      // Ducking suave na BGM enquanto o efeito toca
      if (bgmAudio && !bgmAudio.paused && typeof item.duck === 'number') {
        if (duckTimer) clearTimeout(duckTimer);
        duckFator = item.duck;
        bgmAudio.volume = volumeAlvoBgm();
        var restaurar = function () {
          duckFator = 1;
          if (bgmAudio && !bgmAudio.paused) {
            animarVolume(bgmAudio, volumeAlvoBgm(), 380);
          }
        };
        sfx.addEventListener('ended', restaurar, { once: true });
        duckTimer = setTimeout(restaurar, 4800);
      }

      var p = sfx.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (_) {}
  }

  function aplicarEstadoAtivo() {
    salvarCfg();
    if (!cfg.ativo) {
      if (bgmAudio && !bgmAudio.paused) {
        animarVolume(bgmAudio, 0, 220, function () {
          if (!cfg.ativo && bgmAudio) bgmAudio.pause();
        });
      }
      aguardandoInteracao = false;
    } else if (cenaAtual) {
      iniciarBgmImediato(cenaAtual);
    }
    atualizarUI();
  }

  function alternarMudo() {
    cfg.ativo = !cfg.ativo;
    aplicarEstadoAtivo();
  }

  function detectarCenaInicial() {
    var attr = document.body && document.body.getAttribute('data-audio-cena');
    if (attr && CATALOGO_AUDIO[attr]) return attr;

    var path = decodeURIComponent((global.location && global.location.pathname) || '').toLowerCase();
    if (path.indexOf('loja-prof-foton') !== -1) return 'loja';
    if (path.indexOf('mural-insignias') !== -1) return 'mural';
    if (path.indexOf('boss-catastrofe') !== -1) return 'boss_secreto';
    if (path.indexOf('jogo.html') !== -1) return 'jogo_menu';
    if (path.indexOf('simula') !== -1) return 'simulador';
    return 'inicio';
  }

  function desbloquearNoPrimeiroGesto() {
    if (!cfg.ativo || !aguardandoInteracao || !cenaAtual) return;
    iniciarBgmImediato(cenaAtual);
  }

  ['click', 'pointerdown', 'touchend', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, desbloquearNoPrimeiroGesto, { passive: true, capture: true });
  });

  // Pausa educadamente quando a aba perde foco e retoma ao voltar
  document.addEventListener('visibilitychange', function () {
    if (!bgmAudio || !cfg.ativo) return;
    if (document.hidden) {
      try { bgmAudio.pause(); } catch (_) {}
    } else if (!aguardandoInteracao) {
      var p = bgmAudio.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    }
  });

  /* ==========================================================================
     5. INTERFACE FLUTUANTE & JANELA DE CONFIGURAÇÕES + CRÉDITOS
     ========================================================================== */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function injetarEstilos() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '@keyframes laPulseHdr {',
      '  0%, 100% { box-shadow: 0 0 0 0 rgba(229, 169, 60, 0.45); }',
      '  60% { box-shadow: 0 0 0 6px rgba(229, 169, 60, 0); }',
      '}',
      '.la-hdr-group {',
      '  display: inline-flex; align-items: stretch; border-radius: 8px;',
      '  border: 1px solid var(--borda-forte, rgba(226, 232, 240, 0.2));',
      '  background: var(--bg-card, #141b26);',
      '  overflow: hidden; flex-shrink: 0;',
      '  transition: border-color 0.18s, background 0.18s;',
      '}',
      '.la-hdr-group:hover { border-color: var(--txt-2, #b6c0cf); }',
      '.la-hdr-group--pendente { border-color: var(--ouro, #e5a93c); animation: laPulseHdr 1.8s ease-out infinite; }',
      '[data-tema="claro"] .la-hdr-group {',
      '  background: var(--bg-card, #ffffff);',
      '  border-color: var(--borda-forte, rgba(26, 30, 38, 0.18));',
      '}',
      '.la-hdr-seg {',
      '  display: inline-flex; align-items: center; justify-content: center; gap: 6px;',
      '  padding: 7px 10px; border: none; background: transparent;',
      '  color: var(--txt-2, #b6c0cf);',
      '  font-family: var(--font-mono, "JetBrains Mono", ui-monospace, monospace);',
      '  font-size: 0.72rem; font-weight: 500; line-height: 1.2;',
      '  cursor: pointer; white-space: nowrap;',
      '  transition: color 0.16s, background 0.16s;',
      '}',
      '.la-hdr-seg--mudo { padding: 7px 9px; }',
      '.la-hdr-seg:hover { color: var(--txt, #eef2f7); background: var(--bg-card-hover, rgba(255, 255, 255, 0.06)); }',
      '.la-hdr-seg:focus-visible { outline: 2px solid var(--ouro, #e5a93c); outline-offset: -2px; }',
      '.la-hdr-seg svg { width: 15px; height: 15px; color: var(--ouro, #e5a93c); flex-shrink: 0; }',
      '[data-tema="claro"] .la-hdr-seg { color: var(--txt-2, #334155); }',
      '[data-tema="claro"] .la-hdr-seg:hover { color: var(--txt, #0f172a); background: var(--bg-card-hover, rgba(15, 23, 42, 0.05)); }',
      '[data-tema="claro"] .la-hdr-seg svg { color: var(--accent, #14539a); }',
      '.la-hdr-seg.mudo svg { color: var(--muted, #8a95a8); }',
      '.la-hdr-sep { width: 1px; background: var(--borda-forte, rgba(226, 232, 240, 0.18)); align-self: stretch; }',

      '.la-backdrop {',
      '  position: fixed; inset: 0; z-index: 9995;',
      '  background: rgba(6, 10, 18, 0.68);',
      '  backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);',
      '  display: none; align-items: center; justify-content: center; padding: 18px;',
      '}',
      '.la-backdrop.aberto { display: flex; }',
      '.la-modal {',
      '  width: min(560px, 100%); max-height: 86vh;',
      '  background: var(--bg-card, #141b26);',
      '  color: var(--txt, #eef2f7);',
      '  border: 1px solid var(--borda-forte, rgba(226, 232, 240, 0.2));',
      '  border-radius: 18px; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);',
      '  display: flex; flex-direction: column; overflow: hidden;',
      '  font-family: "Plus Jakarta Sans", system-ui, sans-serif;',
      '}',
      '.la-modal__head {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 12px;',
      '  padding: 16px 20px; border-bottom: 1px solid var(--borda, rgba(226, 232, 240, 0.12));',
      '}',
      '.la-modal__title {',
      '  margin: 0; font-family: "Newsreader", Georgia, serif;',
      '  font-size: 1.28rem; font-weight: 500;',
      '}',
      '.la-close {',
      '  width: 32px; height: 32px; border-radius: 9px;',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.14));',
      '  background: var(--bg-item, rgba(12, 16, 23, 0.45));',
      '  color: var(--txt-2, #b6c0cf); font-size: 1.1rem; cursor: pointer;',
      '  display: grid; place-items: center;',
      '}',
      '.la-close:hover { color: var(--txt, #eef2f7); border-color: var(--borda-forte); }',
      '.la-tabs {',
      '  display: grid; grid-template-columns: 1fr 1fr; gap: 6px;',
      '  padding: 10px 20px 0;',
      '}',
      '.la-tab {',
      '  padding: 8px 12px; border-radius: 10px;',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.12));',
      '  background: var(--bg-item, rgba(12, 16, 23, 0.45));',
      '  color: var(--txt-2, #b6c0cf); font-family: inherit;',
      '  font-size: 0.8rem; font-weight: 600; cursor: pointer;',
      '  transition: all 0.15s;',
      '}',
      '.la-tab.ativo {',
      '  background: var(--ouro-soft, rgba(229, 169, 60, 0.15));',
      '  border-color: var(--ouro, #e5a93c);',
      '  color: var(--ouro, #e5a93c);',
      '}',
      '.la-body { padding: 18px 20px 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; }',
      '.la-row {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 12px;',
      '  padding: 12px 14px; border-radius: 12px;',
      '  background: var(--bg-item, rgba(12, 16, 23, 0.45));',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.11));',
      '}',
      '.la-row__lbl { font-size: 0.86rem; font-weight: 600; }',
      '.la-row__sub { font-size: 0.75rem; color: var(--muted, #8a95a8); margin-top: 2px; }',
      '.la-slider-box {',
      '  display: flex; flex-direction: column; gap: 7px;',
      '  padding: 12px 14px; border-radius: 12px;',
      '  background: var(--bg-item, rgba(12, 16, 23, 0.45));',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.11));',
      '}',
      '.la-slider-top { display: flex; justify-content: space-between; align-items: center; font-size: 0.83rem; font-weight: 600; }',
      '.la-pct { font-family: "JetBrains Mono", monospace; font-size: 0.76rem; color: var(--ouro, #e5a93c); }',
      '.la-range { width: 100%; accent-color: var(--ouro, #e5a93c); cursor: pointer; }',
      '.la-now {',
      '  padding: 12px 14px; border-radius: 12px;',
      '  border: 1px dashed var(--borda-forte, rgba(226, 232, 240, 0.22));',
      '  font-size: 0.8rem; color: var(--txt-2, #b6c0cf);',
      '  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;',
      '}',
      '.la-now strong { color: var(--txt, #eef2f7); }',
      '.la-btn-mini {',
      '  padding: 6px 11px; border-radius: 8px;',
      '  border: 1px solid var(--borda-forte, rgba(226, 232, 240, 0.22));',
      '  background: var(--bg-card, #141b26); color: var(--txt, #eef2f7);',
      '  font-family: inherit; font-size: 0.74rem; font-weight: 600; cursor: pointer;',
      '}',
      '.la-btn-mini:hover { border-color: var(--ouro, #e5a93c); color: var(--ouro, #e5a93c); }',
      '.la-cred-list { display: flex; flex-direction: column; gap: 10px; }',
      '.la-cred-card {',
      '  padding: 12px 14px; border-radius: 12px;',
      '  background: var(--bg-item, rgba(12, 16, 23, 0.45));',
      '  border: 1px solid var(--borda, rgba(226, 232, 240, 0.11));',
      '  display: flex; flex-direction: column; gap: 4px;',
      '}',
      '.la-cred-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; }',
      '.la-cred-title { font-weight: 700; font-size: 0.86rem; color: var(--txt, #eef2f7); }',
      '.la-cred-uso {',
      '  font-family: "JetBrains Mono", monospace; font-size: 0.66rem;',
      '  padding: 2px 7px; border-radius: 999px;',
      '  background: var(--accent-soft, rgba(108, 180, 238, 0.14));',
      '  color: var(--accent, #6cb4ee);',
      '}',
      '.la-cred-meta { font-size: 0.77rem; color: var(--txt-2, #b6c0cf); line-height: 1.45; }',
      '.la-cred-links { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 2px; font-size: 0.74rem; }',
      '.la-cred-links a { color: var(--ouro, #e5a93c); text-decoration: none; font-weight: 600; }',
      '.la-cred-links a:hover { text-decoration: underline; }',
      '@media (max-width: 760px) {',
      '  .la-hdr-btn__txt { display: none; }',
      '  .la-hdr-seg { padding: 7px 8px; }',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  var ICO_SOM = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  var ICO_MUDO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  var ICO_CFG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

  var ui = { dock: null, btnMudo: null, btnHdrCfg: null, backdrop: null, body: null, aba: 'audio' };

  function renderCorpoModal() {
    if (!ui.body) return;

    if (ui.aba === 'audio') {
      var itemAtual = cenaAtual && CATALOGO_AUDIO[cenaAtual];
      var statusTxt = !cfg.ativo
        ? 'Áudio silenciado'
        : (aguardandoInteracao
          ? 'Clique em qualquer lugar para iniciar a trilha'
          : (itemAtual ? '<strong>' + esc(itemAtual.titulo) + '</strong> · ' + esc(itemAtual.artista) : 'Sem trilha ativa'));

      ui.body.innerHTML =
        '<div class="la-row">' +
          '<div>' +
            '<div class="la-row__lbl">Trilha sonora e efeitos do laboratório</div>' +
            '<div class="la-row__sub">Preferência salva automaticamente em todas as páginas</div>' +
          '</div>' +
          '<button type="button" class="la-btn-mini" id="laBtnAtivo">' + (cfg.ativo ? 'Ativado' : 'Silenciado') + '</button>' +
        '</div>' +
        '<div class="la-slider-box">' +
          '<div class="la-slider-top"><span>Volume da Música (BGM)</span><span class="la-pct" id="laPctBgm">' + Math.round(cfg.volBgm * 100) + '%</span></div>' +
          '<input class="la-range" id="laRangeBgm" type="range" min="0" max="100" value="' + Math.round(cfg.volBgm * 100) + '" />' +
        '</div>' +
        '<div class="la-slider-box">' +
          '<div class="la-slider-top"><span>Volume dos Efeitos (SFX)</span><span class="la-pct" id="laPctSfx">' + Math.round(cfg.volSfx * 100) + '%</span></div>' +
          '<input class="la-range" id="laRangeSfx" type="range" min="0" max="100" value="' + Math.round(cfg.volSfx * 100) + '" />' +
        '</div>' +
        '<div class="la-now">' +
          '<span>' + statusTxt + '</span>' +
          '<button type="button" class="la-btn-mini" id="laBtnTestarSfx">Testar efeito</button>' +
        '</div>';

      ui.body.querySelector('#laBtnAtivo').addEventListener('click', alternarMudo);
      ui.body.querySelector('#laRangeBgm').addEventListener('input', function (e) {
        cfg.volBgm = Number(e.target.value) / 100;
        ui.body.querySelector('#laPctBgm').textContent = e.target.value + '%';
        salvarCfg();
        if (bgmAudio && !bgmAudio.paused) bgmAudio.volume = volumeAlvoBgm();
      });
      ui.body.querySelector('#laRangeSfx').addEventListener('input', function (e) {
        cfg.volSfx = Number(e.target.value) / 100;
        ui.body.querySelector('#laPctSfx').textContent = e.target.value + '%';
        salvarCfg();
      });
      ui.body.querySelector('#laBtnTestarSfx').addEventListener('click', function () {
        if (!cfg.ativo) {
          cfg.ativo = true;
          aplicarEstadoAtivo();
        }
        tocarSFX('conquista_curta');
      });
    } else {
      var chaves = Object.keys(CATALOGO_AUDIO);
      ui.body.innerHTML =
        '<div class="la-cred-list">' +
        chaves.map(function (k) {
          var c = CATALOGO_AUDIO[k];
          return (
            '<article class="la-cred-card">' +
              '<div class="la-cred-top">' +
                '<span class="la-cred-title">' + esc(c.titulo) + '</span>' +
                '<span class="la-cred-uso">' + esc(c.uso) + '</span>' +
              '</div>' +
              '<div class="la-cred-meta">Artista: <strong>' + esc(c.artista) + '</strong> · Fonte: ' + esc(c.fonte) + '<br/>Licença: ' + esc(c.licenca) + '</div>' +
              '<div class="la-cred-links">' +
                '<a href="' + esc(c.fonteUrl) + '" target="_blank" rel="noopener noreferrer">Página da fonte ↗</a>' +
                '<a href="' + esc(c.licencaUrl) + '" target="_blank" rel="noopener noreferrer">Termos da licença ↗</a>' +
              '</div>' +
            '</article>'
          );
        }).join('') +
        '</div>';
    }
  }

  function atualizarUI() {
    if (ui.dock) {
      ui.dock.classList.toggle('la-hdr-group--pendente', Boolean(cfg.ativo && aguardandoInteracao));
    }
    if (ui.btnMudo) {
      ui.btnMudo.innerHTML = cfg.ativo ? ICO_SOM : ICO_MUDO;
      ui.btnMudo.classList.toggle('mudo', !cfg.ativo);
      ui.btnMudo.title = cfg.ativo
        ? (aguardandoInteracao ? 'Clique em qualquer lugar para iniciar a trilha' : 'Silenciar áudio rapidamente')
        : 'Ativar áudio';
    }
    if (ui.btnHdrCfg) {
      ui.btnHdrCfg.classList.toggle('mudo', !cfg.ativo);
    }
    if (ui.backdrop && ui.backdrop.classList.contains('aberto') && ui.aba === 'audio') {
      renderCorpoModal();
    }
  }

  function abrirConfiguracoes(abaInicial) {
    if (!ui.backdrop) montarUI();
    ui.aba = abaInicial === 'creditos' ? 'creditos' : 'audio';
    ui.backdrop.querySelectorAll('.la-tab').forEach(function (t) {
      t.classList.toggle('ativo', t.getAttribute('data-la-tab') === ui.aba);
    });
    renderCorpoModal();
    ui.backdrop.classList.add('aberto');
  }

  function fecharConfiguracoes() {
    if (ui.backdrop) ui.backdrop.classList.remove('aberto');
  }

  function montarBotaoCabecalho() {
    var existente = document.getElementById('laHdrGroup');
    if (existente) return existente;

    var alvoTema = document.getElementById('btn-tema') || document.getElementById('btnTema');
    var containerAcoes = document.querySelector('.topbar__acoes') || document.querySelector('.topbar__inner');
    if (!alvoTema && !containerAcoes) return null;

    var grupo = document.createElement('div');
    grupo.id = 'laHdrGroup';
    grupo.className = 'la-hdr-group';
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', 'Controles de áudio e créditos musicais');
    grupo.innerHTML =
      '<button type="button" class="la-hdr-seg la-hdr-seg--mudo" id="laHdrMudo" aria-label="Silenciar ou ativar som">' +
        (cfg.ativo ? ICO_SOM : ICO_MUDO) +
      '</button>' +
      '<span class="la-hdr-sep" aria-hidden="true"></span>' +
      '<button type="button" class="la-hdr-seg la-hdr-seg--cfg" id="laHdrCfg" title="Configurações de áudio e créditos musicais" aria-label="Configurações de áudio e créditos musicais">' +
        ICO_CFG + '<span class="la-hdr-btn__txt">Áudio</span>' +
      '</button>';

    if (alvoTema && alvoTema.parentNode) {
      alvoTema.insertAdjacentElement('afterend', grupo);
    } else if (containerAcoes) {
      containerAcoes.appendChild(grupo);
    }
    return grupo;
  }

  function montarUI() {
    if (ui.backdrop || !document.body) return;
    injetarEstilos();

    // Grupo unido de Áudio (mudo rápido + configurações) no cabeçalho, logo após o botão de tema
    var grupo = montarBotaoCabecalho();

    var backdrop = document.createElement('div');
    backdrop.className = 'la-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Configurações de Áudio e Créditos');
    backdrop.innerHTML =
      '<div class="la-modal">' +
        '<div class="la-modal__head">' +
          '<h2 class="la-modal__title">Configurações de Áudio &amp; Créditos</h2>' +
          '<button type="button" class="la-close" id="laClose" aria-label="Fechar">×</button>' +
        '</div>' +
        '<div class="la-tabs">' +
          '<button type="button" class="la-tab ativo" data-la-tab="audio">Controles de Áudio</button>' +
          '<button type="button" class="la-tab" data-la-tab="creditos">Créditos &amp; Licenças</button>' +
        '</div>' +
        '<div class="la-body" id="laModalBody"></div>' +
      '</div>';
    document.body.appendChild(backdrop);

    ui.dock = grupo;
    ui.btnMudo = grupo ? grupo.querySelector('#laHdrMudo') : null;
    ui.btnHdrCfg = grupo ? grupo.querySelector('#laHdrCfg') : null;
    ui.backdrop = backdrop;
    ui.body = backdrop.querySelector('#laModalBody');

    if (ui.btnMudo) ui.btnMudo.addEventListener('click', alternarMudo);
    if (ui.btnHdrCfg) {
      ui.btnHdrCfg.addEventListener('click', function () {
        abrirConfiguracoes('audio');
      });
    }
    backdrop.querySelector('#laClose').addEventListener('click', fecharConfiguracoes);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) fecharConfiguracoes();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && backdrop.classList.contains('aberto')) fecharConfiguracoes();
    });
    backdrop.querySelectorAll('.la-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        ui.aba = tab.getAttribute('data-la-tab');
        backdrop.querySelectorAll('.la-tab').forEach(function (t) {
          t.classList.toggle('ativo', t === tab);
        });
        renderCorpoModal();
      });
    });

    atualizarUI();
  }

  function inicializar() {
    montarUI();
    tocarCena(detectarCenaInicial());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializar);
  } else {
    inicializar();
  }

  global.LabAudio = {
    habilitado: true,
    tocarCena: tocarCena,
    tocarBoss: tocarBoss,
    tocarSFX: tocarSFX,
    abrirConfiguracoes: abrirConfiguracoes,
    alternarMudo: alternarMudo,
    obterCatalogo: function () { return CATALOGO_AUDIO; }
  };
})(window);
