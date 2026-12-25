/**
 * prof-foton.js
 * Componente oficial do Prof. Fóton (v4) — Laboratório Virtual de Estrutura da Matéria (FCT Unesp)
 * Fornece:
 *   1. ProfFoton.iniciarTour(passos, opcoes)         -> Missão guiada em pop-up (Simulações)
 *   2. ProfFoton.montarCard(alvo, opcoes)            -> Card fixo na HUD (Minigames)
 *   3. ProfFoton.falar(opcoes, alvo)                 -> Atualiza fala/humor/expressão em tempo real (Minigames)
 *   4. ProfFoton.avatarSVG(expressao, tamanho)       -> Retorna o SVG vetorial oficial
 *      Expressões: 'neutro' | 'pensativo' | 'empolgado' | 'preocupado' | 'comemorando' | 'eureka'
 */
(function (global) {
  'use strict';

  /* ==========================================================================
     1. AVATAR VETORIAL OFICIAL (SVG — v4 com expressões)
     ========================================================================== */
  let uidCounter = 0;

  function gerarAvatarSVG(expressao = 'neutro', tamanho = 66) {
    // Mantém compatibilidade caso seja chamado como avatarSVG(tamanho)
    if (typeof expressao === 'number') {
      tamanho = expressao;
      expressao = 'neutro';
    }
    // Delega ao motor compartilhado da Loja (FotonVisual) quando disponível
    if (global.FotonVisual && typeof global.FotonVisual.renderDoUsuario === 'function') {
      return global.FotonVisual.renderDoUsuario(expressao || 'neutro', tamanho || 66, { quadrado: true });
    }

    uidCounter += 1;
    const auraId       = `pfAura_${uidCounter}`;
    const jalecoId     = `pfJaleco_${uidCounter}`;
    const peleId       = `pfPele_${uidCounter}`;
    const boneClipId   = `pfBoneClip_${uidCounter}`;
    const bonePadraoId = `pfBonePadrao_${uidCounter}`;
    const boneSombraId = `pfBoneSombra_${uidCounter}`;
    const abaGradId    = `pfAbaGrad_${uidCounter}`;

    // Paleta facial harmonizada (sobrancelha grisalha/castanha distinta da boca)
    const COR_SOBR       = '#524b47';
    const COR_OLHO       = '#241812';
    const COR_BOCA_LINHA = '#a85245';
    const COR_BOCA_INT   = '#5c1d1d';
    const COR_OCULOS     = '#2c3645';

    const auraConfigs = {
      neutro:      { c1: '#e5a93c', o1: '0.34', c2: '#6cb4ee', o2: '0.18' },
      pensativo:   { c1: '#6cb4ee', o1: '0.34', c2: '#a855f7', o2: '0.14' },
      empolgado:   { c1: '#e5a93c', o1: '0.48', c2: '#22d3ee', o2: '0.24' },
      preocupado:  { c1: '#ef4444', o1: '0.34', c2: '#e5a93c', o2: '0.14' },
      comemorando: { c1: '#e5a93c', o1: '0.54', c2: '#86efac', o2: '0.22' },
      eureka:      { c1: '#facc15', o1: '0.52', c2: '#6cb4ee', o2: '0.24' }
    };
    const ac = auraConfigs[expressao] || auraConfigs.neutro;

    let sobrancelhas = '';
    let olhos = '';
    let boca = '';
    let linhasSorriso = '';
    let extras = '';

    if (expressao === 'pensativo') {
      sobrancelhas = `
        <path d="M28.6 34.3 Q32.8 33.9 37.0 34.5" fill="none" stroke="${COR_SOBR}" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M43.0 33.6 Q47.1 31.4 51.2 33.0" fill="none" stroke="${COR_SOBR}" stroke-width="2.0" stroke-linecap="round"/>
      `;
      olhos = `
        <circle cx="34.1" cy="38.5" r="1.85" fill="${COR_OLHO}"/>
        <circle cx="48.3" cy="38.5" r="1.85" fill="${COR_OLHO}"/>
        <circle cx="34.7" cy="37.9" r="0.62" fill="#ffffff"/>
        <circle cx="48.9" cy="37.9" r="0.62" fill="#ffffff"/>
      `;
      boca = `
        <path d="M36.3 49.1 Q40.2 48.8 43.8 47.7" fill="none" stroke="${COR_BOCA_LINHA}" stroke-width="1.95" stroke-linecap="round"/>
      `;
      extras = `
        <circle cx="62.5" cy="24.5" r="1.4" fill="#6cb4ee" opacity="0.75"/>
        <circle cx="67.0" cy="19.8" r="2.0" fill="#6cb4ee" opacity="0.85"/>
        <circle cx="72.0" cy="14.2" r="2.6" fill="#6cb4ee" opacity="0.95"/>
      `;
    } else if (expressao === 'empolgado') {
      sobrancelhas = `
        <path d="M28.6 33.1 Q32.9 31.4 37.0 32.9" fill="none" stroke="${COR_SOBR}" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M43.0 32.9 Q47.1 31.4 51.4 33.1" fill="none" stroke="${COR_SOBR}" stroke-width="2.0" stroke-linecap="round"/>
      `;
      olhos = `
        <circle cx="32.9" cy="39.0" r="2.1" fill="${COR_OLHO}"/>
        <circle cx="47.1" cy="39.0" r="2.1" fill="${COR_OLHO}"/>
        <circle cx="33.7" cy="38.1" r="0.82" fill="#ffffff"/>
        <circle cx="47.9" cy="38.1" r="0.82" fill="#ffffff"/>
      `;
      linhasSorriso = `
        <path d="M32.6 46.6 Q31.7 48.2 32.7 49.8" fill="none" stroke="#c98d69" stroke-width="0.9" stroke-linecap="round" opacity="0.52"/>
        <path d="M47.4 46.6 Q48.3 48.2 47.3 49.8" fill="none" stroke="#c98d69" stroke-width="0.9" stroke-linecap="round" opacity="0.52"/>
      `;
      boca = `
        <path d="M34.2 47.4 L45.8 47.4 Q44.6 52.8 40 52.8 Q35.4 52.8 34.2 47.4 Z" fill="${COR_BOCA_INT}" stroke="${COR_BOCA_LINHA}" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M35.5 48.2 L44.5 48.2" stroke="#f8fafc" stroke-width="1.65" stroke-linecap="round"/>
      `;
      extras = `
        <path d="M11 19 L13 23 L17 21 L14 25 L16 28" fill="none" stroke="#e5a93c" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
        <path d="M69 19 L67 23 L63 21 L66 25 L64 28" fill="none" stroke="#6cb4ee" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
      `;
    } else if (expressao === 'preocupado') {
      sobrancelhas = `
        <path d="M28.4 34.6 Q32.5 33.9 36.7 32.2" fill="none" stroke="${COR_SOBR}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M43.3 32.2 Q47.5 33.9 51.6 34.6" fill="none" stroke="${COR_SOBR}" stroke-width="2.1" stroke-linecap="round"/>
      `;
      olhos = `
        <circle cx="32.9" cy="39.5" r="1.65" fill="${COR_OLHO}"/>
        <circle cx="47.1" cy="39.5" r="1.65" fill="${COR_OLHO}"/>
        <circle cx="33.4" cy="38.9" r="0.58" fill="#ffffff"/>
        <circle cx="47.6" cy="38.9" r="0.58" fill="#ffffff"/>
      `;
      boca = `
        <path d="M35.4 49.8 Q37.7 48.1 40 49.2 Q42.3 50.3 44.6 48.6" fill="none" stroke="${COR_BOCA_LINHA}" stroke-width="1.95" stroke-linecap="round"/>
      `;
      extras = `
        <path d="M59.5 31.2 C59.5 31.2 62.0 34.5 62.0 36.1 C62.0 37.5 60.9 38.4 59.5 38.4 C58.1 38.4 57.0 37.5 57.0 36.1 C57.0 34.5 59.5 31.2 59.5 31.2 Z" fill="#6cb4ee" opacity="0.92"/>
        <circle cx="58.7" cy="36.0" r="0.65" fill="#e0f2fe"/>
      `;
    } else if (expressao === 'comemorando') {
      sobrancelhas = `
        <path d="M28.4 33.0 Q32.8 31.3 37.0 32.8" fill="none" stroke="${COR_SOBR}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M43.0 32.8 Q47.2 31.3 51.6 33.0" fill="none" stroke="${COR_SOBR}" stroke-width="2.1" stroke-linecap="round"/>
      `;
      olhos = `
        <path d="M30.1 39.6 Q32.9 37.1 35.7 39.6" fill="none" stroke="${COR_OLHO}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M44.3 39.6 Q47.1 37.1 49.9 39.6" fill="none" stroke="${COR_OLHO}" stroke-width="2.1" stroke-linecap="round"/>
      `;
      linhasSorriso = `
        <path d="M32.2 46.5 Q31.2 48.3 32.3 50.0" fill="none" stroke="#c98d69" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>
        <path d="M47.8 46.5 Q48.8 48.3 47.7 50.0" fill="none" stroke="#c98d69" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>
      `;
      boca = `
        <path d="M33.6 47.1 L46.4 47.1 Q45.4 53.0 40 53.0 Q34.6 53.0 33.6 47.1 Z" fill="${COR_BOCA_INT}" stroke="${COR_BOCA_LINHA}" stroke-width="0.9" stroke-linejoin="round"/>
        <rect x="35.3" y="47.5" width="9.4" height="2.0" rx="0.8" fill="#f8fafc"/>
        <path d="M37.4 51.8 Q40 50.8 42.6 51.8" fill="none" stroke="#d96b6b" stroke-width="1.25" stroke-linecap="round"/>
      `;
      extras = `
        <path d="M13 14 L14.2 17 L17.2 18.2 L14.2 19.4 L13 22.4 L11.8 19.4 L8.8 18.2 L11.8 17 Z" fill="#e5a93c"/>
        <path d="M67 13 L68 15.5 L70.5 16.5 L68 17.5 L67 20 L66 17.5 L63.5 16.5 L66 15.5 Z" fill="#f4c41c"/>
        <line x1="11" y1="30" x2="16" y2="29" stroke="#86efac" stroke-width="1.6" stroke-linecap="round"/>
        <line x1="64" y1="29" x2="69" y2="30" stroke="#6cb4ee" stroke-width="1.6" stroke-linecap="round"/>
      `;
    } else if (expressao === 'eureka') {
      sobrancelhas = `
        <path d="M28.6 32.5 Q32.9 30.8 37.0 32.3" fill="none" stroke="${COR_SOBR}" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M43.0 32.3 Q47.1 30.8 51.4 32.5" fill="none" stroke="${COR_SOBR}" stroke-width="2.0" stroke-linecap="round"/>
      `;
      olhos = `
        <circle cx="32.9" cy="39.1" r="2.1" fill="${COR_OLHO}"/>
        <circle cx="47.1" cy="39.1" r="2.1" fill="${COR_OLHO}"/>
        <path d="M32.9 37.5 L33.4 38.6 L34.5 39.1 L33.4 39.6 L32.9 40.7 L32.4 39.6 L31.3 39.1 L32.4 38.6 Z" fill="#fef08a"/>
        <path d="M47.1 37.5 L47.6 38.6 L48.7 39.1 L47.6 39.6 L47.1 40.7 L46.6 39.6 L45.5 39.1 L46.6 38.6 Z" fill="#fef08a"/>
      `;
      boca = `
        <ellipse cx="40" cy="49.2" rx="2.9" ry="2.5" fill="${COR_BOCA_INT}" stroke="${COR_BOCA_LINHA}" stroke-width="1"/>
      `;
      extras = `
        <g stroke="#facc15" stroke-width="1.6" stroke-linecap="round">
          <line x1="40" y1="3.6" x2="40" y2="7.8"/>
          <line x1="30.5" y1="6.4" x2="33.2" y2="9.4"/>
          <line x1="49.5" y1="6.4" x2="46.8" y2="9.4"/>
        </g>
      `;
    } else {
      // neutro (padrão)
      sobrancelhas = `
        <path d="M28.6 33.8 Q32.9 32.5 37.0 33.6" fill="none" stroke="${COR_SOBR}" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M43.0 33.6 Q47.1 32.5 51.4 33.8" fill="none" stroke="${COR_SOBR}" stroke-width="2.0" stroke-linecap="round"/>
      `;
      olhos = `
        <circle cx="32.9" cy="39.2" r="1.85" fill="${COR_OLHO}"/>
        <circle cx="47.1" cy="39.2" r="1.85" fill="${COR_OLHO}"/>
        <circle cx="33.5" cy="38.5" r="0.65" fill="#ffffff"/>
        <circle cx="47.7" cy="38.5" r="0.65" fill="#ffffff"/>
      `;
      linhasSorriso = `
        <path d="M33.2 46.8 Q32.3 48.2 33.3 49.4" fill="none" stroke="#c98d69" stroke-width="0.85" stroke-linecap="round" opacity="0.48"/>
        <path d="M46.8 46.8 Q47.7 48.2 46.7 49.4" fill="none" stroke="#c98d69" stroke-width="0.85" stroke-linecap="round" opacity="0.48"/>
      `;
      boca = `
        <path d="M34.8 48.1 Q40 51.4 45.2 48.1" fill="none" stroke="${COR_BOCA_LINHA}" stroke-width="1.95" stroke-linecap="round"/>
      `;
    }

    return `
      <svg viewBox="0 0 80 80" width="${tamanho}" height="${tamanho}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="${auraId}" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stop-color="${ac.c1}" stop-opacity="${ac.o1}"/>
            <stop offset="60%" stop-color="${ac.c2}" stop-opacity="${ac.o2}"/>
            <stop offset="100%" stop-color="#0c1017" stop-opacity="0"/>
          </radialGradient>

          <linearGradient id="${jalecoId}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#f1efe9"/>
            <stop offset="100%" stop-color="#cbd5e1"/>
          </linearGradient>

          <linearGradient id="${peleId}" x1="50%" y1="15%" x2="50%" y2="100%">
            <stop offset="0%" stop-color="#f5c9a8"/>
            <stop offset="70%" stop-color="#efc09d"/>
            <stop offset="100%" stop-color="#e3ad88"/>
          </linearGradient>

          <!-- Padrão quadriculado vermelho e amarelo (alinhado ao eixo central x=40) -->
          <pattern id="${bonePadraoId}" width="9.6" height="9.6" patternUnits="userSpaceOnUse" x="25.6" y="12.2">
            <rect width="9.6" height="9.6" fill="#f4c41c"/>
            <rect x="0" y="0" width="4.8" height="4.8" fill="#d62828"/>
            <rect x="4.8" y="4.8" width="4.8" height="4.8" fill="#d62828"/>
          </pattern>

          <!-- Sombreamento 3D cilíndrico sobre a copa do boné -->
          <linearGradient id="${boneSombraId}" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#3b0d0c" stop-opacity="0.28"/>
            <stop offset="22%" stop-color="#ffffff" stop-opacity="0.10"/>
            <stop offset="40%" stop-color="#ffffff" stop-opacity="0.15"/>
            <stop offset="75%" stop-color="#3b0d0c" stop-opacity="0.06"/>
            <stop offset="100%" stop-color="#3b0d0c" stop-opacity="0.30"/>
          </linearGradient>

          <!-- Gradiente da aba curva vermelha -->
          <linearGradient id="${abaGradId}" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#991b1b"/>
            <stop offset="35%" stop-color="#dc2626"/>
            <stop offset="55%" stop-color="#ef4444"/>
            <stop offset="100%" stop-color="#991b1b"/>
          </linearGradient>

          <!-- Recorte anatômico da copa do boné abraçando a cabeça -->
          <clipPath id="${boneClipId}">
            <path d="M23.5 30.0 C23.3 21.8, 26.8 14.4, 34.4 12.6 C37.9 11.8, 42.1 11.8, 45.6 12.6 C53.2 14.4, 56.7 21.8, 56.5 30.0 Q40 25.4 23.5 30.0 Z"/>
          </clipPath>
        </defs>

        <!-- Fundo e órbitas sutis -->
        <rect width="80" height="80" fill="#0c1017"/>
        <circle cx="40" cy="38" r="35" fill="url(#${auraId})"/>
        <ellipse cx="40" cy="37" rx="31" ry="11" fill="none" stroke="#6cb4ee" stroke-opacity="0.32" stroke-width="1.2" transform="rotate(-22 40 37)"/>
        <ellipse cx="40" cy="37" rx="31" ry="11" fill="none" stroke="#e5a93c" stroke-opacity="0.32" stroke-width="1.2" transform="rotate(22 40 37)"/>

        <!-- Jaleco, camisa, gravata borboleta e átomo no peito -->
        <path d="M15 80 C17 62, 27 57.5, 40 57.5 C53 57.5, 63 62, 65 80 Z" fill="url(#${jalecoId})"/>
        <polygon points="33.5,57.5 46.5,57.5 40,71" fill="#14539a"/>
        <path d="M33.5 57.5 L31.2 66.5 L39.2 71.2" fill="none" stroke="#cbd5e1" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M46.5 57.5 L48.8 66.5 L40.8 71.2" fill="none" stroke="#cbd5e1" stroke-width="1.1" stroke-linejoin="round"/>
        <polygon points="33.2,60 40,62.8 33.2,65.6" fill="#e5a93c"/>
        <polygon points="46.8,60 40,62.8 46.8,65.6" fill="#e5a93c"/>
        <circle cx="40" cy="62.8" r="2.1" fill="#f6e0a8"/>

        <!-- Átomo no peito (lado direito do jaleco) -->
        <g>
          <ellipse cx="53.5" cy="70.2" rx="6.0" ry="2.6" fill="none" stroke="#14539a" stroke-width="1.15" transform="rotate(-28 53.5 70.2)"/>
          <circle cx="53.5" cy="70.2" r="1.7" fill="#14539a"/>
          <circle cx="58.6" cy="67.5" r="1.4" fill="#e5a93c" stroke="#92400e" stroke-width="0.5"/>
        </g>

        <!-- Pescoço com sombra suave do queixo -->
        <rect x="35.2" y="51.2" width="9.6" height="8.6" rx="4" fill="#e6b38e"/>
        <path d="M35.2 53.2 Q40 56.8 44.8 53.2 L44.8 55.2 Q40 58.2 35.2 55.2 Z" fill="#c98e6b" opacity="0.45"/>

        <!-- Orelhas anatômicas -->
        <ellipse cx="24.5" cy="40.4" rx="2.4" ry="3.7" fill="#eab894"/>
        <path d="M24.4 38.8 Q23.5 40.4 24.5 41.9" fill="none" stroke="#c88e6b" stroke-width="0.85" stroke-linecap="round"/>
        <ellipse cx="55.5" cy="40.4" rx="2.4" ry="3.7" fill="#eab894"/>
        <path d="M55.6 38.8 Q56.5 40.4 55.5 41.9" fill="none" stroke="#c88e6b" stroke-width="0.85" stroke-linecap="round"/>

        <!-- Rosto masculino oval-suave -->
        <path d="M25.2 33.2 C25.2 22.8, 31.5 19.6, 40 19.6 C48.5 19.6, 54.8 22.8, 54.8 33.2 C54.8 39.6, 53.8 45.2, 51.2 49.2 C48.6 53.0, 44.4 55.2, 40 55.2 C35.6 55.2, 31.4 53.0, 28.8 49.2 C26.2 45.2, 25.2 39.6, 25.2 33.2 Z" fill="url(#${peleId})"/>

        <!-- Cabelo curto grisalho / sal-e-pimenta nas têmporas e costeletas -->
        <g>
          <path d="M24.2 29.8 C23.7 32.8, 24.0 36.2, 25.0 38.8 L26.6 39.1 C26.4 36.2, 26.7 33.4, 27.8 30.6 Z" fill="#6b7280"/>
          <path d="M25.1 31.0 C24.9 33.4, 25.1 35.8, 25.7 37.8" fill="none" stroke="#cbd5e1" stroke-width="0.9" stroke-linecap="round" opacity="0.8"/>
          <path d="M55.8 29.8 C56.3 32.8, 56.0 36.2, 55.0 38.8 L53.4 39.1 C53.6 36.2, 53.3 33.4, 52.2 30.6 Z" fill="#6b7280"/>
          <path d="M54.9 31.0 C55.1 33.4, 54.9 35.8, 54.3 37.8" fill="none" stroke="#cbd5e1" stroke-width="0.9" stroke-linecap="round" opacity="0.8"/>
        </g>

        <!-- Sombra suave da aba do boné sobre a testa -->
        <path d="M25.8 29.5 Q40 26.8 54.2 29.5 Q53.8 32.0 40 30.2 Q26.2 32.0 25.8 29.5 Z" fill="#7c3e26" opacity="0.16"/>

        <!-- Boné quadriculado vermelho e amarelo -->
        <g>
          <ellipse cx="40" cy="11.7" rx="2.1" ry="1.3" fill="#c81e1e" stroke="#7f1d1d" stroke-width="0.5"/>
          <ellipse cx="39.5" cy="11.4" rx="0.8" ry="0.4" fill="#fca5a5" opacity="0.55"/>

          <g clip-path="url(#${boneClipId})">
            <rect x="22" y="11" width="36" height="21" fill="url(#${bonePadraoId})"/>
            <rect x="22" y="11" width="36" height="21" fill="url(#${boneSombraId})"/>
            <path d="M40 12.1 C35.5 16.4, 33.2 21.8, 32.5 28.0" fill="none" stroke="#7f1d1d" stroke-width="0.7" opacity="0.35"/>
            <path d="M40 12.1 C44.5 16.4, 46.8 21.8, 47.5 28.0" fill="none" stroke="#7f1d1d" stroke-width="0.7" opacity="0.35"/>
            <path d="M23.2 28.6 Q40 24.4 56.8 28.6 L56.8 30.6 Q40 26.4 23.2 30.6 Z" fill="#991b1b" opacity="0.22"/>
          </g>

          <path d="M23.5 30.0 C23.3 21.8, 26.8 14.4, 34.4 12.6 C37.9 11.8, 42.1 11.8, 45.6 12.6 C53.2 14.4, 56.7 21.8, 56.5 30.0" fill="none" stroke="#7f1d1d" stroke-width="0.65" opacity="0.55"/>
          <path d="M23.2 29.7 Q40 24.8 56.8 29.7 Q57.6 31.1 55.6 31.4 Q40 27.6 24.4 31.4 Q22.4 31.1 23.2 29.7 Z" fill="#6b1414"/>
          <path d="M22.8 29.6 Q40 23.4 57.2 29.6 Q57.5 30.5 56.0 30.7 Q40 25.9 24.0 30.7 Q22.5 30.5 22.8 29.6 Z" fill="url(#${abaGradId})" stroke="#7f1d1d" stroke-width="0.55"/>
          <path d="M25.6 29.3 Q40 24.7 54.4 29.3" fill="none" stroke="#fde047" stroke-width="0.55" stroke-linecap="round" opacity="0.55"/>
        </g>

        <!-- Sobrancelhas -->
        ${sobrancelhas}

        <!-- Lentes semitransparentes dos óculos -->
        <rect x="27.8" y="35.6" width="10.2" height="7.0" rx="2.0" fill="#dbeafe" fill-opacity="0.16"/>
        <rect x="42.0" y="35.6" width="10.2" height="7.0" rx="2.0" fill="#dbeafe" fill-opacity="0.16"/>

        <!-- Olhos -->
        ${olhos}

        <!-- Armação fina retangular -->
        <g>
          <rect x="27.8" y="35.6" width="10.2" height="7.0" rx="2.0" fill="none" stroke="${COR_OCULOS}" stroke-width="1.35"/>
          <rect x="42.0" y="35.6" width="10.2" height="7.0" rx="2.0" fill="none" stroke="${COR_OCULOS}" stroke-width="1.35"/>
          <path d="M38.0 38.4 Q40 37.6 42.0 38.4" fill="none" stroke="${COR_OCULOS}" stroke-width="1.25" stroke-linecap="round"/>
          <line x1="25.0" y1="38.2" x2="27.8" y2="38.4" stroke="${COR_OCULOS}" stroke-width="1.2" stroke-linecap="round"/>
          <line x1="52.2" y1="38.4" x2="55.0" y2="38.2" stroke="${COR_OCULOS}" stroke-width="1.2" stroke-linecap="round"/>
          <line x1="29.3" y1="37.2" x2="31.2" y2="36.6" stroke="#ffffff" stroke-width="0.85" stroke-linecap="round" opacity="0.45"/>
          <line x1="43.5" y1="37.2" x2="45.4" y2="36.6" stroke="#ffffff" stroke-width="0.85" stroke-linecap="round" opacity="0.45"/>
        </g>

        <!-- Nariz sutil e amigável -->
        <path d="M40.1 39.8 L39.4 43.4 Q40.1 44.8 41.6 43.8" fill="none" stroke="#c88d6a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Linhas suaves de expressão, boca e extras -->
        ${linhasSorriso}
        ${boca}
        ${extras}
      </svg>
    `;
  }

  /* ==========================================================================
     2. INJEÇÃO DE ESTILOS (SINCRONIZADO COM OS TOKENS DO LABORATÓRIO)
     ========================================================================== */
  function injetarEstilos() {
    if (document.getElementById('prof-foton-styles')) return;

    const css = `
      /* Card base do Prof. Fóton (usado no Tour e nos Minigames) */
      .pf-card {
        background: var(--bg-item, rgba(12, 16, 23, 0.55));
        border: 1px solid var(--borda, rgba(226, 232, 240, 0.09));
        border-radius: 12px;
        padding: 13px;
        display: grid;
        grid-template-columns: 70px 1fr;
        gap: 13px;
        align-items: start;
        transition: border-color 0.25s ease, box-shadow 0.25s ease;
      }
      .pf-card.pf-pulso {
        border-color: var(--ouro, #e5a93c);
        box-shadow: 0 0 0 3px var(--ouro-soft, rgba(229, 169, 60, 0.14));
      }
      .pf-avatar {
        width: 70px;
        height: 70px;
        border-radius: 11px;
        background: #0c1017;
        border: 1px solid var(--borda-forte, rgba(226, 232, 240, 0.18));
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        flex-shrink: 0;
      }
      .pf-corpo { min-width: 0; }
      .pf-nome {
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 0.8rem;
        font-weight: 700;
        color: var(--accent, #6cb4ee);
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
        margin-bottom: 5px;
      }
      .pf-humor {
        font-family: 'JetBrains Mono', ui-monospace, monospace;
        font-size: 0.66rem;
        color: var(--ouro, #e5a93c);
        background: var(--ouro-soft, rgba(229, 169, 60, 0.12));
        border: 1px solid var(--ouro-borda, rgba(229, 169, 60, 0.34));
        padding: 1px 7px;
        border-radius: 5px;
        white-space: nowrap;
      }
      .pf-titulo {
        margin: 0 0 6px;
        font-family: 'Newsreader', Georgia, serif;
        font-weight: 500;
        font-size: 1.12rem;
        color: var(--txt, #f1efe9);
        line-height: 1.25;
      }
      .pf-titulo:empty { display: none; }
      .pf-fala {
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 0.85rem;
        color: var(--txt-2, #b6c0cf);
        margin: 0;
        line-height: 1.5;
      }
      .pf-fala strong { color: var(--txt, #f1efe9); }

      /* Trava de scroll global enquanto o tour guiado está ativo */
      html.pf-tour-travado,
      body.pf-tour-travado {
        overflow: hidden !important;
        overscroll-behavior: none !important;
      }

      /* Backdrop e Modal da Missão Guiada (Padronizado com o Tour do Index) */
      .pf-tour-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(4, 8, 18, 0.74);
        z-index: 1000;
        display: none;
        backdrop-filter: blur(2px);
        -webkit-backdrop-filter: blur(2px);
        touch-action: none;
        overscroll-behavior: contain;
      }
      .pf-tour-backdrop.ativo { display: block; }

      .pf-tour-destaque {
        position: relative !important;
        z-index: 1002 !important;
        background: var(--bg-card, #141b26) !important;
        box-shadow: 0 0 0 2px rgba(56, 242, 212, 0.88), 0 0 28px rgba(56, 242, 212, 0.42) !important;
      }
      [data-tema="claro"] .pf-tour-destaque {
        box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.85), 0 0 24px rgba(15, 118, 110, 0.30) !important;
      }
      button.pf-tour-destaque.primario {
        background: var(--btn-pri-bg, #f1efe9) !important;
        color: var(--btn-pri-txt, #0c1017) !important;
      }
      button.pf-tour-destaque.ouro {
        background: var(--ouro, #e5a93c) !important;
        color: #0c1017 !important;
      }
      button.pf-tour-destaque.perigo {
        background: var(--err-bg, rgba(239, 68, 68, 0.10)) !important;
        color: var(--err-txt, #fca5a5) !important;
      }
      canvas.pf-tour-destaque {
        background: #070c14 !important;
        box-shadow: 0 0 0 2px rgba(56, 242, 212, 0.88), 0 0 28px rgba(56, 242, 212, 0.42) !important;
      }

      .pf-tour-popup {
        position: fixed;
        z-index: 1010;
        width: min(450px, calc(100vw - 28px));
        max-height: calc(100vh - 28px);
        overflow-y: auto;
        background: linear-gradient(165deg, #0f172a 0%, #0b1324 100%);
        color: #f8fafc;
        border: 1px solid rgba(56, 242, 212, 0.45);
        border-radius: 20px;
        padding: 22px 22px 18px;
        box-shadow: 0 26px 64px -16px rgba(0, 0, 0, 0.85), 0 0 36px rgba(56, 242, 212, 0.16);
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        display: none;
        flex-direction: column;
        gap: 0;
        transition: top 0.32s cubic-bezier(0.22, 1, 0.36, 1), left 0.32s cubic-bezier(0.22, 1, 0.36, 1), transform 0.28s ease;
      }
      [data-tema="claro"] .pf-tour-popup {
        background: linear-gradient(165deg, #ffffff 0%, #f1f5f9 100%);
        color: #0f172a;
        border-color: rgba(15, 118, 110, 0.38);
        box-shadow: 0 24px 60px -16px rgba(15, 23, 42, 0.30);
      }
      .pf-tour-popup.ativo { display: flex; }

      .pf-tour-popup.pos-centro {
        top: 50%;
        left: 50%;
        width: min(510px, calc(100vw - 28px));
        transform: translate(-50%, -50%);
      }
      .pf-tour-popup.pos-esquerda {
        top: 96px;
        left: 24px;
        width: min(380px, calc(100vw - 28px));
        transform: none;
      }
      .pf-tour-popup.pos-direita {
        top: 96px;
        left: 396px;
        width: min(450px, calc(100vw - 420px));
        transform: none;
      }
      .pf-tour-popup.pos-abaixo {
        top: auto;
        bottom: 18px;
        left: 50%;
        width: min(520px, calc(100vw - 28px));
        max-height: calc(100vh - 28px);
        overflow-y: auto;
        transform: translateX(-50%);
      }

      .pf-tour-topo {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 12px;
      }
      .pf-tour-passo {
        font-family: 'JetBrains Mono', Consolas, monospace;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #38f2d4;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(56, 242, 212, 0.12);
        border: 1px solid rgba(56, 242, 212, 0.32);
      }
      [data-tema="claro"] .pf-tour-passo {
        color: #0f766e;
        background: rgba(15, 118, 110, 0.10);
        border-color: rgba(15, 118, 110, 0.28);
      }
      .pf-btn-pular {
        background: none;
        border: none;
        color: #94a3b8;
        font-family: inherit;
        font-size: 0.77rem;
        font-weight: 600;
        cursor: pointer;
        padding: 4px 6px;
        border-radius: 8px;
        transition: color 0.15s ease, background 0.15s ease;
      }
      .pf-btn-pular:hover {
        color: #e2e8f0;
        background: rgba(255, 255, 255, 0.07);
      }
      [data-tema="claro"] .pf-btn-pular { color: #475569; }
      [data-tema="claro"] .pf-btn-pular:hover {
        color: #0f172a;
        background: rgba(15, 23, 42, 0.06);
      }

      .pf-tour-head {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 10px;
      }
      .pf-tour-popup .pf-tour-av {
        width: 70px;
        height: 70px;
        flex-shrink: 0;
        border-radius: 16px;
        display: grid;
        place-items: center;
        background: radial-gradient(circle at 50% 35%, rgba(56, 242, 212, 0.20), rgba(15, 23, 42, 0.55));
        border: 1px solid rgba(56, 242, 212, 0.35);
        overflow: hidden;
      }
      [data-tema="claro"] .pf-tour-popup .pf-tour-av {
        background: radial-gradient(circle at 50% 35%, rgba(15, 118, 110, 0.14), rgba(226, 232, 240, 0.65));
        border-color: rgba(15, 118, 110, 0.30);
      }
      .pf-tour-head-txt { min-width: 0; }
      .pf-tour-eyebrow {
        font-family: 'JetBrains Mono', Consolas, monospace;
        font-size: 0.68rem;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: #e5a93c;
        font-weight: 700;
      }
      [data-tema="claro"] .pf-tour-eyebrow { color: #9a6508; }
      .pf-tour-titulo {
        margin: 2px 0 0;
        font-family: 'Newsreader', Georgia, serif;
        font-size: 1.34rem;
        line-height: 1.18;
        font-weight: 600;
        color: inherit;
      }
      .pf-tour-titulo:empty { display: none; }

      .pf-tour-texto {
        margin: 0 0 14px;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 0.89rem;
        line-height: 1.58;
        color: #cbd5e1;
      }
      [data-tema="claro"] .pf-tour-texto { color: #334155; }
      .pf-tour-texto strong { color: #f8fafc; }
      [data-tema="claro"] .pf-tour-texto strong { color: #0f172a; }

      .pf-tour-dots {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 14px;
      }
      .pf-tour-dots.compacto { gap: 5px; }
      .pf-tour-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.32);
        transition: width 0.2s ease, background 0.2s ease;
      }
      .pf-tour-dots.compacto .pf-tour-dot { width: 6px; height: 6px; }
      .pf-tour-dot.ativo {
        width: 22px;
        background: linear-gradient(90deg, #38f2d4, #e5a93c);
      }
      .pf-tour-dots.compacto .pf-tour-dot.ativo { width: 18px; }
      .pf-tour-dot.feito { background: rgba(56, 242, 212, 0.55); }
      [data-tema="claro"] .pf-tour-dot.feito { background: rgba(15, 118, 110, 0.55); }

      .pf-tour-acoes {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .pf-btn-voltar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        background: transparent;
        border: 1px solid rgba(226, 232, 240, 0.22);
        color: inherit;
        padding: 8px 12px;
        border-radius: 10px;
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 0.16s ease, opacity 0.16s ease;
        font-family: inherit;
      }
      .pf-btn-voltar:hover:not(:disabled) { border-color: #6cb4ee; }
      [data-tema="claro"] .pf-btn-voltar { border-color: rgba(24, 38, 58, 0.22); }
      [data-tema="claro"] .pf-btn-voltar:hover:not(:disabled) { border-color: #14539a; }
      .pf-btn-voltar:disabled {
        visibility: hidden;
        pointer-events: none;
      }
      .pf-btn-prox {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin-left: auto;
        background: #6cb4ee;
        border: 1px solid transparent;
        color: #07101c;
        padding: 10px 18px;
        border-radius: 10px;
        font-size: 0.84rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.16s ease;
        font-family: inherit;
      }
      .pf-btn-prox:hover { background: #89c6f5; }
      [data-tema="claro"] .pf-btn-prox {
        background: #14539a;
        color: #ffffff;
      }
      [data-tema="claro"] .pf-btn-prox:hover { background: #1b66ba; }

      @media (max-width: 1020px) {
        .pf-tour-popup.pos-esquerda,
        .pf-tour-popup.pos-direita,
        .pf-tour-popup.pos-abaixo,
        .pf-tour-popup.pos-centro {
          top: auto !important;
          bottom: 14px !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          width: calc(100vw - 24px) !important;
          max-height: 52vh;
          overflow-y: auto;
        }
      }
    `;

    const style = document.createElement('style');
    style.id = 'prof-foton-styles';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function resolverElemento(alvo) {
    if (!alvo) return null;
    if (typeof alvo === 'string') {
      return document.getElementById(alvo) || document.querySelector(alvo);
    }
    return alvo;
  }

  function atualizarMathJax(elemento) {
    if (global.MathJax && typeof global.MathJax.typesetPromise === 'function') {
      global.MathJax.typesetPromise([elemento]).catch(() => {});
    }
  }

  /* ==========================================================================
     3. MODO CARD FIXO NA HUD (PARA MINIGAMES)
     ========================================================================== */
  let ultimoCardMontado = null;

  function criarHTMLCard({ humor = 'Guia', titulo = '', fala = '', expressao = 'neutro' } = {}) {
    return `
      <div class="pf-card">
        <div class="pf-avatar" data-pf-exp="${expressao}" data-pf-tam="66">${gerarAvatarSVG(expressao, 66)}</div>
        <div class="pf-corpo">
          <div class="pf-nome">
            <span>Prof. Fóton</span>
            <span class="pf-humor">${humor}</span>
          </div>
          <h3 class="pf-titulo">${titulo}</h3>
          <p class="pf-fala">${fala}</p>
        </div>
      </div>
    `;
  }

  function montarCard(alvo, opcoes = {}) {
    injetarEstilos();
    const container = resolverElemento(alvo);
    if (!container) return null;

    container.innerHTML = criarHTMLCard(opcoes);
    const card = container.querySelector('.pf-card');
    ultimoCardMontado = card;
    atualizarMathJax(card);
    return card;
  }

  function falar(opcoes = {}, alvo = null) {
    const container = alvo ? resolverElemento(alvo) : null;
    const card = container ? container.querySelector('.pf-card') : ultimoCardMontado;
    if (!card) return;

    if (opcoes.expressao !== undefined) {
      const elAvatar = card.querySelector('.pf-avatar');
      if (elAvatar) {
        elAvatar.dataset.pfExp = opcoes.expressao;
        elAvatar.dataset.pfTam = '66';
        elAvatar.innerHTML = gerarAvatarSVG(opcoes.expressao, 66);
      }
    }
    if (opcoes.humor !== undefined) {
      const elHumor = card.querySelector('.pf-humor');
      if (elHumor) elHumor.textContent = opcoes.humor;
    }
    if (opcoes.titulo !== undefined) {
      const elTitulo = card.querySelector('.pf-titulo');
      if (elTitulo) elTitulo.innerHTML = opcoes.titulo;
    }
    if (opcoes.fala !== undefined || opcoes.texto !== undefined) {
      const elFala = card.querySelector('.pf-fala');
      if (elFala) elFala.innerHTML = opcoes.fala !== undefined ? opcoes.fala : opcoes.texto;
    }

    card.classList.remove('pf-pulso');
    void card.offsetWidth; // reinicia animação sutil
    card.classList.add('pf-pulso');
    setTimeout(() => card.classList.remove('pf-pulso'), 650);

    atualizarMathJax(card);
  }

  /* ==========================================================================
     4. MODO MISSÃO GUIADA / TOUR (PARA SIMULAÇÕES)
     ========================================================================== */
  let tourEstado = {
    ativo: false,
    indice: 0,
    passos: [],
    opcoes: {},
    elementoDestacado: null,
    tecladoVinculado: false,
    scrollTravado: false,
    paddingRightAnterior: '',
    eventosScrollVinculados: false
  };

  function bloquearRolagemManual(e) {
    if (!tourEstado.ativo) return;
    const popup = document.getElementById('pfTourPopup');
    // Permite rolagem interna dentro do próprio pop-up em telas menores
    if (popup && popup.contains(e.target) && popup.scrollHeight > popup.clientHeight) {
      return;
    }
    e.preventDefault();
  }

  function travarScrollPagina() {
    if (!tourEstado.eventosScrollVinculados) {
      tourEstado.eventosScrollVinculados = true;
      window.addEventListener('wheel', bloquearRolagemManual, { passive: false });
      window.addEventListener('touchmove', bloquearRolagemManual, { passive: false });
    }
    if (!tourEstado.scrollTravado) {
      const larguraBarra = window.innerWidth - document.documentElement.clientWidth;
      tourEstado.paddingRightAnterior = document.body.style.paddingRight;
      if (larguraBarra > 0) {
        const paddingAtual = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
        document.body.style.paddingRight = `${paddingAtual + larguraBarra}px`;
      }
      document.documentElement.classList.add('pf-tour-travado');
      document.body.classList.add('pf-tour-travado');
      tourEstado.scrollTravado = true;
    }
  }

  function destravarScrollPagina() {
    if (!tourEstado.scrollTravado) return;
    document.documentElement.classList.remove('pf-tour-travado');
    document.body.classList.remove('pf-tour-travado');
    document.body.style.paddingRight = tourEstado.paddingRightAnterior;
    tourEstado.scrollTravado = false;
  }

  function garantirEstruturaTour() {
    injetarEstilos();
    if (document.getElementById('pfTourPopup')) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'pf-tour-backdrop';
    backdrop.id = 'pfTourBackdrop';

    const popup = document.createElement('div');
    popup.className = 'pf-tour-popup pos-centro';
    popup.id = 'pfTourPopup';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-modal', 'true');
    popup.setAttribute('aria-labelledby', 'pfTourTitulo');

    popup.innerHTML = `
      <div class="pf-tour-topo">
        <span class="pf-tour-passo" id="pfTourContador">Passo 1 de 1</span>
        <button class="pf-btn-pular" id="pfBtnPular" type="button">Pular tour ×</button>
      </div>
      <div class="pf-tour-head">
        <div class="pf-tour-av pf-avatar" data-pf-exp="neutro" data-pf-tam="64">${gerarAvatarSVG('neutro', 64)}</div>
        <div class="pf-tour-head-txt">
          <div class="pf-tour-eyebrow" id="pfTourBadge">Roteiro · Guia</div>
          <h2 class="pf-tour-titulo" id="pfTourTitulo"></h2>
        </div>
      </div>
      <div class="pf-tour-texto" id="pfTourTexto"></div>
      <div class="pf-tour-dots" id="pfTourDots" aria-hidden="true"></div>
      <div class="pf-tour-acoes">
        <button class="pf-btn-voltar" id="pfBtnVoltar" type="button">← Voltar</button>
        <button class="pf-btn-prox" id="pfBtnProx" type="button">Próximo →</button>
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(popup);

    document.getElementById('pfBtnProx').addEventListener('click', () => {
      if (tourEstado.indice < tourEstado.passos.length - 1) {
        tourEstado.indice += 1;
        renderizarPassoTour();
      } else {
        encerrarTour(false);
      }
    });

    document.getElementById('pfBtnVoltar').addEventListener('click', () => {
      if (tourEstado.indice > 0) {
        tourEstado.indice -= 1;
        renderizarPassoTour();
      }
    });

    document.getElementById('pfBtnPular').addEventListener('click', () => encerrarTour(true));

    if (!tourEstado.tecladoVinculado) {
      tourEstado.tecladoVinculado = true;
      window.addEventListener('keydown', (e) => {
        if (!tourEstado.ativo) return;
        if (e.key === 'ArrowRight' || e.key === 'Enter') {
          e.preventDefault();
          document.getElementById('pfBtnProx').click();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          document.getElementById('pfBtnVoltar').click();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          encerrarTour(true);
        } else if ([' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) {
          e.preventDefault();
        }
      });
    }
  }

  function limparDestaqueTour() {
    if (tourEstado.elementoDestacado) {
      tourEstado.elementoDestacado.classList.remove('pf-tour-destaque');
      tourEstado.elementoDestacado = null;
    }
  }

  let tourPosicaoToken = 0;

  function renderizarPassoTour() {
    limparDestaqueTour();
    const meuToken = ++tourPosicaoToken;
    const passo = tourEstado.passos[tourEstado.indice];
    const total = tourEstado.passos.length;
    if (!passo) return;

    document.getElementById('pfTourBadge').textContent = passo.secao || passo.humor || 'Roteiro · Guia';
    document.getElementById('pfTourContador').textContent = `Passo ${tourEstado.indice + 1} de ${total}`;
    const dotsEl = document.getElementById('pfTourDots');
    if (dotsEl) {
      dotsEl.classList.toggle('compacto', total > 12);
      dotsEl.innerHTML = tourEstado.passos.map((_, i) => {
        const cls = i === tourEstado.indice ? 'ativo' : (i < tourEstado.indice ? 'feito' : '');
        return `<span class="pf-tour-dot ${cls}"></span>`;
      }).join('');
    }
    document.getElementById('pfTourTitulo').innerHTML = passo.titulo || '';
    document.getElementById('pfTourTexto').innerHTML = passo.texto || passo.fala || '';

    const tourAvatar = document.querySelector('#pfTourPopup .pf-avatar');
    if (tourAvatar) {
      const expPasso = passo.expressao || 'neutro';
      tourAvatar.dataset.pfExp = expPasso;
      tourAvatar.dataset.pfTam = '64';
      tourAvatar.innerHTML = gerarAvatarSVG(expPasso, 64);
    }

    document.getElementById('pfBtnVoltar').disabled = (tourEstado.indice === 0);
    const txtConcluir = (tourEstado.opcoes && tourEstado.opcoes.textoConcluir) || 'Concluir guia';
    document.getElementById('pfBtnProx').textContent = (tourEstado.indice === total - 1) ? txtConcluir : 'Próximo →';

    const popup = document.getElementById('pfTourPopup');
    popup.classList.remove('pos-centro', 'pos-esquerda', 'pos-direita', 'pos-abaixo');
    popup.style.top = '';
    popup.style.left = '';
    popup.style.bottom = '';
    popup.style.visibility = 'visible';
    popup.style.opacity = '1';
    popup.classList.add(passo.pos || 'pos-centro');

    if (typeof tourEstado.opcoes.aoEntrar === 'function') {
      try {
        tourEstado.opcoes.aoEntrar(passo, tourEstado.indice);
      } catch (err) {
        console.error('ProfFoton aoEntrar error:', err);
      }
    }

    if (passo.dom) {
      const el = resolverElemento(passo.dom);
      if (el) {
        el.classList.add('pf-tour-destaque');
        tourEstado.elementoDestacado = el;
        destravarScrollPagina();
        el.scrollIntoView({ behavior: 'auto', block: 'center' });
        travarScrollPagina();

        if (passo.pos === 'pos-abaixo') {
          popup.style.left = '50%';
          popup.style.bottom = '18px';
          popup.style.top = 'auto';

          const ajustarPosicaoAbaixo = () => {
            if (!tourEstado.ativo || meuToken !== tourPosicaoToken) return;
            if (window.innerWidth <= 1020) return;
            const rect = el.getBoundingClientRect();
            const popRect = popup.getBoundingClientRect();
            const gap = 14;
            const margem = 14;
            const popH = Math.min(popRect.height || 240, window.innerHeight - margem * 2);
            const espacoAbaixo = window.innerHeight - rect.bottom - gap - margem;
            const espacoAcima = rect.top - gap - margem;

            let topPos;
            if (espacoAbaixo >= popH) {
              topPos = rect.bottom + gap;
            } else if (espacoAcima >= popH) {
              topPos = rect.top - popH - gap;
            } else {
              topPos = window.innerHeight - popH - margem;
            }
            topPos = Math.max(margem, Math.min(window.innerHeight - popH - margem, topPos));
            popup.style.bottom = 'auto';
            popup.style.top = `${Math.round(topPos)}px`;
            popup.style.left = '50%';
          };

          requestAnimationFrame(() => {
            ajustarPosicaoAbaixo();
            setTimeout(ajustarPosicaoAbaixo, 80);
          });
        }
      }
    }

    atualizarMathJax(popup);
  }

  function abrirTour() {
    if (!tourEstado.passos.length) return;
    garantirEstruturaTour();
    tourEstado.ativo = true;
    tourEstado.indice = 0;
    document.getElementById('pfTourBackdrop').classList.add('ativo');
    document.getElementById('pfTourPopup').classList.add('ativo');
    const primeiroPasso = tourEstado.passos[0];
    if (!primeiroPasso || !primeiroPasso.dom) {
      destravarScrollPagina();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    travarScrollPagina();
    renderizarPassoTour();
  }

  function encerrarTour(pulou = false) {
    tourEstado.ativo = false;
    limparDestaqueTour();
    destravarScrollPagina();
    const backdrop = document.getElementById('pfTourBackdrop');
    const popup = document.getElementById('pfTourPopup');
    if (backdrop) backdrop.classList.remove('ativo');
    if (popup) popup.classList.remove('ativo');

    if (typeof tourEstado.opcoes.aoEncerrar === 'function') {
      tourEstado.opcoes.aoEncerrar(pulou);
    }
  }

  function iniciarTour(passos, opcoes = {}) {
    injetarEstilos();
    tourEstado.passos = Array.isArray(passos) ? passos : [];
    tourEstado.opcoes = opcoes;

    if (opcoes.botaoAbrir) {
      const btn = resolverElemento(opcoes.botaoAbrir);
      if (btn && !btn.dataset.pfBound) {
        btn.dataset.pfBound = '1';
        btn.addEventListener('click', abrirTour);
      }
    }

    if (opcoes.autoIniciar) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', abrirTour, { once: true });
      } else {
        abrirTour();
      }
    }
  }

  function atualizarAvataresAtivos() {
    document.querySelectorAll('.pf-avatar[data-pf-exp]').forEach((el) => {
      const exp = el.dataset.pfExp || 'neutro';
      const tam = Number(el.dataset.pfTam) || 66;
      el.innerHTML = gerarAvatarSVG(exp, tam);
    });
  }

  global.addEventListener('lab-visual-foton-alterado', atualizarAvataresAtivos);
  global.addEventListener('storage', (e) => {
    if (e.key === 'lab_minigames_v1') atualizarAvataresAtivos();
  });

  // Inicializa estilos assim que o script carregar
  injetarEstilos();

  // Expõe API global
  global.ProfFoton = {
    avatarSVG: gerarAvatarSVG,
    atualizarAvatares: atualizarAvataresAtivos,
    montarCard,
    falar,
    iniciarTour,
    abrirTour,
    encerrarTour
  };
})(window);
