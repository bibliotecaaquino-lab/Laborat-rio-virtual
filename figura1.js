/* ============================================================================
   figura1.js — Animação interativa de Órbitas Quânticas Adaptativas (FIG. 01)
   Integrada ao tema claro/escuro do Laboratório Virtual (data-tema)
   ============================================================================ */
(function () {
  "use strict";

  const stage = document.getElementById("atomStage");
  const canvas = document.getElementById("atomCanvas");
  if (!stage || !canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const root = document.documentElement;
  const photonToast = document.getElementById("photonToast");
  const photonDot = document.getElementById("photonDot");
  const photonText = document.getElementById("photonText");

  /* =========================================================================
     1. CONFIGURAÇÃO DE TEMA E PALETAS CALIBRADAS
     ========================================================================= */
  const PALETTES = {
    light: {
      guide: "rgba(24, 38, 58, 0.11)",
      guideDash: "rgba(24, 38, 58, 0.18)",
      guideTick: "rgba(24, 38, 58, 0.25)",
      core: "#dc2626",
      coreInner: "#fca5a5",
      coreHalo: "rgba(220, 38, 38, 0.15)",
      coreWave: "rgba(220, 38, 38, 0.28)",
      glowMultiplier: 0.35,
      orbits: [
        { r: 37, g: 99, b: 235 },   // Azul elétrico (#2563eb)
        { r: 217, g: 119, b: 6 },   // Âmbar / dourado (#d97706)
        { r: 79, g: 70, b: 229 },   // Índigo (#4f46e5)
        { r: 8, g: 145, b: 178 },   // Ciano profundo (#0891b2)
        { r: 225, g: 29, b: 72 }    // Coral / vermelho suave (#e11d48)
      ]
    },
    dark: {
      guide: "rgba(226, 232, 240, 0.10)",
      guideDash: "rgba(226, 232, 240, 0.18)",
      guideTick: "rgba(226, 232, 240, 0.24)",
      core: "#ef4444",
      coreInner: "#fecaca",
      coreHalo: "rgba(239, 68, 68, 0.24)",
      coreWave: "rgba(239, 68, 68, 0.42)",
      glowMultiplier: 1.0,
      orbits: [
        { r: 96, g: 165, b: 250 },  // Azul elétrico luminoso (#60a5fa)
        { r: 251, g: 191, b: 36 },  // Âmbar / dourado (#fbbf24)
        { r: 129, g: 140, b: 248 }, // Índigo luminoso (#818cf8)
        { r: 34, g: 211, b: 238 },  // Ciano vibrante (#22d3ee)
        { r: 251, g: 113, b: 133 }  // Coral suave (#fb7185)
      ]
    }
  };

  function isDarkMode() {
    return root.dataset.tema !== "claro";
  }

  /* =========================================================================
     2. CONFIGURAÇÃO DO CANVAS HiDPI/RETINA E PARALAXE 3D
     ========================================================================= */
  let width = 400;
  let height = 300;
  let cx = 200;
  let cy = 150;
  let baseRadius = 102;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const pointer = {
    targetX: 0,
    targetY: 0,
    x: 0,
    y: 0
  };

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cx = width * 0.5;
    cy = height * 0.48;
    baseRadius = Math.max(58, Math.min(width, height) * 0.34);
  }

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
  }
  window.addEventListener("resize", resize);

  window.addEventListener("pointermove", (e) => {
    if (!window.innerWidth || !window.innerHeight) return;
    pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener("pointerleave", () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
  });

  /* =========================================================================
     3. MATEMÁTICA 3D E PROJEÇÃO EM PERSPECTIVA
     ========================================================================= */
  function project3D(x, y, z) {
    const fov = baseRadius * 3.8;
    const scale = fov / (fov - z);
    return {
      x: cx + x * scale,
      y: cy + y * scale,
      z: z,
      scale: scale
    };
  }

  function getOrbitPoint(orbit, theta, radiusScale = 1) {
    const lx = Math.cos(theta) * orbit.rx * baseRadius * radiusScale;
    const ly = Math.sin(theta) * orbit.ry * baseRadius * radiusScale;

    const rx = orbit.rotX + pointer.y * 0.28;
    const ry = orbit.rotY - pointer.x * 0.28;
    const rz = orbit.rotZ;

    const cosZ = Math.cos(rz);
    const sinZ = Math.sin(rz);
    const x1 = lx * cosZ - ly * sinZ;
    const y1 = lx * sinZ + ly * cosZ;
    const z1 = 0;

    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const x2 = x1;
    const y2 = y1 * cosX - z1 * sinX;
    const z2 = y1 * sinX + z1 * cosX;

    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const x3 = x2 * cosY + z2 * sinY;
    const y3 = y2;
    const z3 = -x2 * sinY + z2 * cosY;

    return project3D(x3, y3, z3);
  }

  /* =========================================================================
     4. SISTEMA DE PARTÍCULAS QUÂNTICAS (DISSOLUÇÃO, RASTRO E FÓTONS)
     ========================================================================= */
  const particles = [];

  function spawnParticle(x, y, z, colorOrIndex, speedScale = 1, sizeScale = 1) {
    if (particles.length > 340) return;
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.25 + Math.random() * 0.9) * speedScale;
    particles.push({
      x,
      y,
      z,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.0,
      decay: 0.014 + Math.random() * 0.022,
      size: (1.0 + Math.random() * 1.6) * sizeScale,
      colorIndex: typeof colorOrIndex === "number" ? colorOrIndex : null,
      customColor: typeof colorOrIndex === "object" ? colorOrIndex : null
    });
  }

  function updateParticles(dt) {
    const factor = dt * 60;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * factor;
      p.y += p.vy * factor;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.life -= p.decay * factor;
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }
  }

  function drawParticles(palette, isFront) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if ((p.z >= 0) !== isFront) continue;
      const col = p.customColor || palette.orbits[p.colorIndex % palette.orbits.length];
      const alpha = Math.max(0, p.life * (isFront ? 0.88 : 0.45));

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha})`;
      ctx.fill();
    }
  }

  /* =========================================================================
     4.5 SISTEMA DE EXCITAÇÃO ATÔMICA E EMISSÃO DE FÓTON (DUPLO CLIQUE)
     ========================================================================= */
  const SPECTRUM = [
    {
      lambda: 410,
      name: "Violeta",
      spatialFreq: 0.24,
      phaseSpeed: 28,
      dark: { r: 168, g: 85, b: 247, hex: "#a855f7" },
      light: { r: 126, g: 34, b: 206, hex: "#7e22ce" }
    },
    {
      lambda: 486,
      name: "Ciano",
      spatialFreq: 0.19,
      phaseSpeed: 24,
      dark: { r: 34, g: 211, b: 238, hex: "#22d3ee" },
      light: { r: 8, g: 145, b: 178, hex: "#0891b2" }
    },
    {
      lambda: 532,
      name: "Verde",
      spatialFreq: 0.165,
      phaseSpeed: 21,
      dark: { r: 52, g: 211, b: 153, hex: "#34d399" },
      light: { r: 5, g: 150, b: 105, hex: "#059669" }
    },
    {
      lambda: 589,
      name: "Âmbar",
      spatialFreq: 0.14,
      phaseSpeed: 18,
      dark: { r: 251, g: 191, b: 36, hex: "#fbbf24" },
      light: { r: 217, g: 119, b: 6, hex: "#d97706" }
    },
    {
      lambda: 656,
      name: "Vermelho-Rubi",
      spatialFreq: 0.115,
      phaseSpeed: 15,
      dark: { r: 248, g: 113, b: 113, hex: "#f87171" },
      light: { r: 220, g: 38, b: 38, hex: "#dc2626" }
    }
  ];

  let lastSpectrumIndex = -1;
  let photonToastTimer = null;
  let nucleusExciteEnergy = 0;

  const photons = [];
  const ripples = [];

  function showPhotonToast(spec) {
    if (!photonToast || !photonDot || !photonText) return;
    const dark = isDarkMode();
    const col = dark ? spec.dark : spec.light;
    photonText.textContent = `Fóton emitido · λ = ${spec.lambda} nm`;
    photonDot.style.backgroundColor = col.hex;
    photonDot.style.color = col.hex;
    photonToast.style.borderColor = `rgba(${col.r}, ${col.g}, ${col.b}, ${dark ? 0.55 : 0.45})`;
    photonToast.classList.add("visible");

    clearTimeout(photonToastTimer);
    photonToastTimer = setTimeout(() => {
      photonToast.classList.remove("visible");
    }, 2200);
  }

  function spawnPhoton(originX, originY, spec) {
    let angle = Math.atan2(originY - cy, originX - cx);
    angle += (Math.random() - 0.5) * 0.22;

    const speed = Math.max(width, height) * 0.85;
    photons.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle: angle,
      spec: spec,
      phase: 0,
      age: 0,
      length: Math.min(width, height) * 0.28,
      amplitude: Math.max(9, baseRadius * 0.095)
    });
  }

  function spawnRipple(x, y, spec, isCompression = false) {
    ripples.push({
      x,
      y,
      spec,
      age: 0,
      duration: isCompression ? 0.36 : 0.65,
      maxRadius: isCompression ? baseRadius * 0.32 : baseRadius * 0.55,
      isCompression
    });
  }

  function triggerExcitation() {
    if (orbits.length === 0) return;

    let sIdx = Math.floor(Math.random() * SPECTRUM.length);
    if (sIdx === lastSpectrumIndex) {
      sIdx = (sIdx + 1) % SPECTRUM.length;
    }
    lastSpectrumIndex = sIdx;
    const spec = SPECTRUM[sIdx];

    const candidates = orbits.filter((o) => o.phase !== "destroying" && !o.excitation);
    const targetOrbit =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : orbits[Math.floor(Math.random() * orbits.length)];

    targetOrbit.excitation = {
      state: "jumping",
      timer: 0,
      jumpDuration: 0.38,
      decayDuration: 0.26,
      spec: spec
    };

    nucleusExciteEnergy = Math.min(1.6, nucleusExciteEnergy + 0.9);

    const ep = getOrbitPoint(targetOrbit, targetOrbit.electronAngle, 1);
    spawnRipple(ep.x, ep.y, spec, true);
  }

  function updatePhotonsAndRipples(dt) {
    const dark = isDarkMode();
    const margin = Math.max(width, height) * 0.35;

    nucleusExciteEnergy = Math.max(0, nucleusExciteEnergy - dt * 2.4);

    for (let i = photons.length - 1; i >= 0; i--) {
      const ph = photons[i];
      ph.age += dt;
      ph.x += ph.vx * dt;
      ph.y += ph.vy * dt;
      ph.phase += ph.spec.phaseSpeed * dt;

      if (Math.random() < 0.7) {
        const col = dark ? ph.spec.dark : ph.spec.light;
        const offset = (Math.random() - 0.5) * ph.length * 0.5;
        const px = ph.x + Math.cos(ph.angle) * offset;
        const py = ph.y + Math.sin(ph.angle) * offset;
        spawnParticle(px, py, 10, col, 0.75, 0.95);
      }

      if (
        ph.x < -margin ||
        ph.x > width + margin ||
        ph.y < -margin ||
        ph.y > height + margin ||
        ph.age > 3.5
      ) {
        photons.splice(i, 1);
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.age += dt;
      if (rp.age >= rp.duration) {
        ripples.splice(i, 1);
      }
    }
  }

  function drawRipples(palette) {
    const dark = isDarkMode();
    for (let i = 0; i < ripples.length; i++) {
      const rp = ripples[i];
      const t = Math.min(1, rp.age / rp.duration);
      const col = dark ? rp.spec.dark : rp.spec.light;

      ctx.save();
      if (rp.isCompression) {
        const r = rp.maxRadius * (1 - t * t);
        const alpha = Math.sin(t * Math.PI) * (dark ? 0.75 : 0.65);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, Math.max(2, r), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha})`;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
      } else {
        const easeOut = 1 - Math.pow(1 - t, 3);
        const r = 6 + rp.maxRadius * easeOut;
        const alpha = (1 - t) * (1 - t) * (dark ? 0.9 : 0.75);

        if (t < 0.35) {
          const flashAlpha = (1 - t / 0.35) * (dark ? 0.95 : 0.8);
          const flashR = 24 * (1 - t * 1.4);
          const g = ctx.createRadialGradient(rp.x, rp.y, 1, rp.x, rp.y, Math.max(4, flashR));
          g.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha})`);
          g.addColorStop(0.45, `rgba(${col.r}, ${col.g}, ${col.b}, ${flashAlpha * 0.7})`);
          g.addColorStop(1, `rgba(${col.r}, ${col.g}, ${col.b}, 0)`);
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, Math.max(4, flashR), 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha})`;
        ctx.lineWidth = 2.2 * (1 - t * 0.6);
        ctx.shadowColor = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha})`;
        ctx.shadowBlur = 12 * palette.glowMultiplier;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawPhotons(palette) {
    const dark = isDarkMode();

    for (let i = 0; i < photons.length; i++) {
      const ph = photons[i];
      const col = dark ? ph.spec.dark : ph.spec.light;
      const halfLen = ph.length * 0.5;
      const sigma = ph.length * 0.21;
      const samples = 64;

      ctx.save();
      ctx.translate(ph.x, ph.y);
      ctx.rotate(ph.angle);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const buildWavePath = () => {
        ctx.beginPath();
        for (let s = 0; s <= samples; s++) {
          const u = (s / samples) * 2 - 1;
          const x = u * halfLen;
          const envelope = Math.exp(-(x * x) / (2 * sigma * sigma));
          const y = Math.sin(x * ph.spec.spatialFreq - ph.phase) * ph.amplitude * envelope;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      };

      buildWavePath();
      ctx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${dark ? 0.35 : 0.28})`;
      ctx.lineWidth = dark ? 10 : 7.5;
      ctx.shadowColor = col.hex;
      ctx.shadowBlur = dark ? 20 : 9;
      ctx.stroke();

      buildWavePath();
      ctx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${dark ? 0.95 : 0.92})`;
      ctx.lineWidth = dark ? 3.5 : 3.2;
      ctx.shadowBlur = dark ? 10 : 4;
      ctx.stroke();

      buildWavePath();
      ctx.strokeStyle = dark ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 1.4;
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.restore();
    }
  }

  // Eventos de duplo clique (desktop) e duplo toque (mobile) no canvas
  canvas.addEventListener("dblclick", (e) => {
    e.preventDefault();
    triggerExcitation();
  });

  let lastTapTime = 0;
  let lastTapX = 0;
  let lastTapY = 0;
  canvas.addEventListener("touchend", (e) => {
    if (e.changedTouches.length !== 1) return;
    const now = performance.now();
    const touch = e.changedTouches[0];
    const dist = Math.hypot(touch.clientX - lastTapX, touch.clientY - lastTapY);
    if (now - lastTapTime < 320 && dist < 44) {
      e.preventDefault();
      triggerExcitation();
      lastTapTime = 0;
    } else {
      lastTapTime = now;
      lastTapX = touch.clientX;
      lastTapY = touch.clientY;
    }
  });

  /* =========================================================================
     5. GERENCIADOR DE ÓRBITAS COM CICLO DE VIDA INFINITO
     ========================================================================= */
  const orbits = [];
  let nextColorIdx = 0;

  function createOrbit(initialPhase = "building") {
    const colorIndex = nextColorIdx % 5;
    nextColorIdx++;

    const rotZ = Math.random() * Math.PI;
    const rotX = (Math.random() * 0.95 + 0.35) * (Math.random() < 0.5 ? 1 : -1);
    const rotY = Math.random() * 0.75 - 0.375;

    const rx = 0.72 + Math.random() * 0.42;
    const ry = rx * (0.42 + Math.random() * 0.36);
    const direction = Math.random() < 0.5 ? 1 : -1;
    const speed = (0.75 + Math.random() * 0.65) * direction;
    const hasPair = Math.random() < 0.45;

    const startAngle = Math.random() * Math.PI * 2;
    return {
      colorIndex,
      rx,
      ry,
      rotX,
      rotY,
      rotZ,
      direction,
      speed,
      hasPair,
      startAngle,
      electronAngle: startAngle,
      buildProgress: initialPhase === "active" ? 1 : 0,
      destroyProgress: 0,
      phase: initialPhase,
      activeTimer: 0,
      activeDuration: 4.5 + Math.random() * 4.5,
      buildSpeed: 0.28 + Math.random() * 0.16,
      destroySpeed: 0.22 + Math.random() * 0.14,
      driftX: (Math.random() - 0.5) * 0.04,
      driftY: (Math.random() - 0.5) * 0.04,
      radiusBoost: 1.0,
      excitation: null
    };
  }

  function initOrbits() {
    orbits.length = 0;
    const o1 = createOrbit("active");
    o1.activeTimer = 2.0;
    const o2 = createOrbit("active");
    o2.activeTimer = 0.5;
    const o3 = createOrbit("building");
    o3.buildProgress = 0.45;
    const o4 = createOrbit("building");
    o4.buildProgress = 0.05;
    orbits.push(o1, o2, o3, o4);
  }

  function updateOrbits(dt) {
    for (let i = orbits.length - 1; i >= 0; i--) {
      const o = orbits[i];

      o.rotX += o.driftX * dt;
      o.rotY += o.driftY * dt;

      if (o.excitation) {
        const ex = o.excitation;
        ex.timer += dt;

        if (ex.state === "jumping") {
          const t = Math.min(1, ex.timer / ex.jumpDuration);
          const easeOutBack = 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
          o.radiusBoost = 1 + 0.46 * easeOutBack;

          if (t >= 1) {
            const decayPt = getOrbitPoint(o, o.electronAngle, o.radiusBoost);
            spawnRipple(decayPt.x, decayPt.y, ex.spec, false);
            spawnPhoton(decayPt.x, decayPt.y, ex.spec);
            showPhotonToast(ex.spec);
            nucleusExciteEnergy = Math.min(1.8, nucleusExciteEnergy + 1.0);

            const dark = isDarkMode();
            const col = dark ? ex.spec.dark : ex.spec.light;
            for (let k = 0; k < 14; k++) {
              spawnParticle(decayPt.x, decayPt.y, decayPt.z, col, 1.8, 1.25);
            }

            ex.state = "decaying";
            ex.timer = 0;
          }
        } else if (ex.state === "decaying") {
          const t = Math.min(1, ex.timer / ex.decayDuration);
          const easeOut = 1 - Math.pow(1 - t, 3);
          o.radiusBoost = 1.46 - 0.46 * easeOut;
          if (t >= 1) {
            o.radiusBoost = 1.0;
            o.excitation = null;
          }
        }
      } else {
        o.radiusBoost = 1.0;
      }

      if (o.phase === "building") {
        o.buildProgress += o.buildSpeed * dt;
        o.electronAngle = o.startAngle + o.buildProgress * Math.PI * 2 * o.direction;

        if (Math.random() < 0.35) {
          const tip = getOrbitPoint(o, o.electronAngle);
          spawnParticle(tip.x, tip.y, tip.z, o.colorIndex, 0.5, 0.8);
        }

        if (o.buildProgress >= 1) {
          o.buildProgress = 1;
          o.phase = "active";
        }
      } else if (o.phase === "active") {
        o.electronAngle += o.speed * dt;
        o.activeTimer += dt;

        if (Math.random() < 0.18) {
          const pos = getOrbitPoint(o, o.electronAngle);
          spawnParticle(pos.x, pos.y, pos.z, o.colorIndex, 0.35, 0.7);
        }

        if (o.activeTimer >= o.activeDuration) {
          o.phase = "destroying";
        }
      } else if (o.phase === "destroying") {
        o.electronAngle += o.speed * 0.85 * dt;
        o.destroyProgress += o.destroySpeed * dt;

        const tailAngle = o.startAngle + o.destroyProgress * Math.PI * 2 * o.direction;
        if (Math.random() < 0.85) {
          const tailPt = getOrbitPoint(o, tailAngle);
          spawnParticle(tailPt.x, tailPt.y, tailPt.z, o.colorIndex, 0.95, 1.05);
        }

        if (o.destroyProgress >= 1) {
          orbits.splice(i, 1);
        }
      }
    }

    const activeOrBuilding = orbits.filter((o) => o.phase !== "destroying").length;
    if (orbits.length < 4 || (activeOrBuilding < 3 && orbits.length < 5)) {
      orbits.push(createOrbit("building"));
    }
  }

  /* =========================================================================
     6. DESENHO DOS ELEMENTOS VISUAIS
     ========================================================================= */
  function drawReferenceGuides(palette, time) {
    ctx.save();

    const axisLen = baseRadius * 1.48;
    ctx.strokeStyle = palette.guideDash;
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 6]);

    ctx.beginPath();
    ctx.moveTo(cx - axisLen, cy);
    ctx.lineTo(cx + axisLen, cy);
    ctx.moveTo(cx, cy - axisLen * 0.82);
    ctx.lineTo(cx, cy + axisLen * 0.82);
    ctx.stroke();

    const rings = [
      { r: baseRadius * 0.44, dashed: false, speed: 0.04 },
      { r: baseRadius * 0.74, dashed: true, speed: -0.025 },
      { r: baseRadius * 1.08, dashed: false, speed: 0.015 }
    ];

    rings.forEach((ring, idx) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * ring.speed);
      ctx.beginPath();
      if (ring.dashed) {
        ctx.setLineDash([4, 7]);
        ctx.strokeStyle = palette.guideDash;
      } else {
        ctx.setLineDash([]);
        ctx.strokeStyle = palette.guide;
      }
      const pulse = 1 + Math.sin(time * 1.2 + idx) * 0.006;
      ctx.arc(0, 0, ring.r * pulse, 0, Math.PI * 2);
      ctx.stroke();

      if (idx === 2) {
        ctx.setLineDash([]);
        ctx.strokeStyle = palette.guideTick;
        ctx.lineWidth = 1;
        const ticks = 36;
        for (let t = 0; t < ticks; t++) {
          const ang = (t / ticks) * Math.PI * 2;
          const isMajor = t % 9 === 0;
          const inner = ring.r * pulse - (isMajor ? 5 : 2.5);
          const outer = ring.r * pulse + (isMajor ? 5 : 2.5);
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
          ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
          ctx.stroke();
        }
      }
      ctx.restore();
    });

    ctx.restore();
  }

  function drawNucleus(palette, time) {
    ctx.save();

    const jitterX = nucleusExciteEnergy > 0.02 ? (Math.random() - 0.5) * 3.2 * nucleusExciteEnergy : 0;
    const jitterY = nucleusExciteEnergy > 0.02 ? (Math.random() - 0.5) * 3.2 * nucleusExciteEnergy : 0;
    const ncx = cx + jitterX;
    const ncy = cy + jitterY;

    for (let w = 0; w < 2; w++) {
      const wavePhase = (time * 0.35 + w * 0.5) % 1;
      const waveRadius = 8 + wavePhase * (baseRadius * 0.36);
      const waveAlpha = (1 - wavePhase) * (1 - wavePhase) * 0.55;

      ctx.beginPath();
      ctx.arc(ncx, ncy, waveRadius, 0, Math.PI * 2);
      ctx.strokeStyle = palette.coreWave;
      ctx.globalAlpha = waveAlpha;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const pulse = 1 + Math.sin(time * 2.6) * 0.08 + nucleusExciteEnergy * 0.32;
    const haloRadius = Math.max(16, baseRadius * 0.14) * pulse;
    const haloGrad = ctx.createRadialGradient(ncx, ncy, 2, ncx, ncy, haloRadius);
    haloGrad.addColorStop(0, palette.coreHalo);
    haloGrad.addColorStop(0.6, palette.coreHalo);
    haloGrad.addColorStop(1, "rgba(220, 38, 38, 0)");

    ctx.beginPath();
    ctx.arc(ncx, ncy, haloRadius, 0, Math.PI * 2);
    ctx.fillStyle = haloGrad;
    ctx.fill();

    const coreRadius =
      Math.max(5.5, baseRadius * 0.048) *
      (1 + Math.sin(time * 2.6) * 0.04 + nucleusExciteEnergy * 0.16);
    ctx.shadowColor = palette.core;
    ctx.shadowBlur = (16 + nucleusExciteEnergy * 14) * palette.glowMultiplier;

    const coreGrad = ctx.createRadialGradient(
      ncx - coreRadius * 0.28,
      ncy - coreRadius * 0.28,
      coreRadius * 0.1,
      ncx,
      ncy,
      coreRadius
    );
    coreGrad.addColorStop(0, palette.coreInner);
    coreGrad.addColorStop(0.45, palette.core);
    coreGrad.addColorStop(1, palette.core);

    ctx.beginPath();
    ctx.arc(ncx, ncy, coreRadius, 0, Math.PI * 2);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    ctx.restore();
  }

  function drawOrbitLayer(orbit, palette, isFront) {
    const col = palette.orbits[orbit.colorIndex % palette.orbits.length];
    const segments = 120;
    const rScale = orbit.radiusBoost || 1.0;

    const startT = orbit.phase === "destroying" ? orbit.destroyProgress : 0;
    const endT = orbit.phase === "building" ? orbit.buildProgress : 1;
    if (endT <= startT) return;

    ctx.save();
    ctx.lineCap = "round";

    for (let i = 0; i < segments; i++) {
      const t0 = i / segments;
      const t1 = (i + 1) / segments;
      if (t1 < startT || t0 > endT) continue;

      const clampedT0 = Math.max(t0, startT);
      const clampedT1 = Math.min(t1, endT);

      const ang0 = orbit.startAngle + clampedT0 * Math.PI * 2 * orbit.direction;
      const ang1 = orbit.startAngle + clampedT1 * Math.PI * 2 * orbit.direction;

      const p0 = getOrbitPoint(orbit, ang0, rScale);
      const p1 = getOrbitPoint(orbit, ang1, rScale);
      const midZ = (p0.z + p1.z) * 0.5;

      if ((midZ >= 0) !== isFront) continue;

      let alpha = isFront ? 0.58 : 0.24;
      if (orbit.phase === "building") {
        const distFromTip = endT - clampedT1;
        alpha *= Math.max(0.18, 1 - distFromTip * 0.55);
      } else if (orbit.phase === "destroying") {
        const distFromTail = clampedT0 - startT;
        alpha *= Math.min(1, distFromTail * 4.5);
      }

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha})`;
      ctx.lineWidth = isFront ? 1.7 : 1.1;
      ctx.stroke();
    }

    const electronAngles = orbit.hasPair && orbit.phase !== "building"
      ? [orbit.electronAngle, orbit.electronAngle + Math.PI]
      : [orbit.electronAngle];

    const fadeOut = orbit.phase === "destroying" ? Math.max(0, 1 - orbit.destroyProgress * 1.15) : 1;
    const dark = isDarkMode();

    electronAngles.forEach((eAngle, eIdx) => {
      const isExcitedElectron = orbit.excitation && eIdx === 0;
      const eCol = isExcitedElectron
        ? (dark ? orbit.excitation.spec.dark : orbit.excitation.spec.light)
        : col;

      const trailSteps = 22;
      const trailSpan = 0.85;
      for (let s = 0; s < trailSteps; s++) {
        const f0 = s / trailSteps;
        const f1 = (s + 1) / trailSteps;
        const a0 = eAngle - f0 * trailSpan * orbit.direction;
        const a1 = eAngle - f1 * trailSpan * orbit.direction;

        const pt0 = getOrbitPoint(orbit, a0, rScale);
        const pt1 = getOrbitPoint(orbit, a1, rScale);
        const midZ = (pt0.z + pt1.z) * 0.5;
        if ((midZ >= 0) !== isFront) continue;

        const trailAlpha = (1 - f0) * (1 - f0) * (isFront ? 0.9 : 0.4) * fadeOut;
        if (trailAlpha <= 0.01) continue;

        ctx.beginPath();
        ctx.moveTo(pt0.x, pt0.y);
        ctx.lineTo(pt1.x, pt1.y);
        ctx.strokeStyle = `rgba(${eCol.r}, ${eCol.g}, ${eCol.b}, ${trailAlpha})`;
        ctx.lineWidth = (isFront ? 3.1 : 1.9) * (1 - f0 * 0.65);
        ctx.stroke();
      }

      const ep = getOrbitPoint(orbit, eAngle, rScale);
      if ((ep.z >= 0) === isFront && fadeOut > 0.02) {
        const depthNorm = Math.max(0.65, Math.min(1.35, ep.scale));
        const exciteScale = isExcitedElectron ? 1.45 : 1.0;
        const radius = (isFront ? 4.4 : 3.2) * depthNorm * exciteScale;

        ctx.save();
        if (isExcitedElectron) {
          const auraR = radius * 3.4;
          const auraGrad = ctx.createRadialGradient(ep.x, ep.y, radius * 0.2, ep.x, ep.y, auraR);
          auraGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
          auraGrad.addColorStop(0.35, `rgba(${eCol.r}, ${eCol.g}, ${eCol.b}, 0.65)`);
          auraGrad.addColorStop(1, `rgba(${eCol.r}, ${eCol.g}, ${eCol.b}, 0)`);
          ctx.beginPath();
          ctx.arc(ep.x, ep.y, auraR, 0, Math.PI * 2);
          ctx.fillStyle = auraGrad;
          ctx.fill();
        }

        ctx.shadowColor = `rgba(${eCol.r}, ${eCol.g}, ${eCol.b}, ${0.95 * fadeOut})`;
        ctx.shadowBlur = (isFront ? (isExcitedElectron ? 20 : 12) : 5) * palette.glowMultiplier;

        ctx.beginPath();
        ctx.arc(ep.x, ep.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${eCol.r}, ${eCol.g}, ${eCol.b}, ${(isFront ? 0.98 : 0.55) * fadeOut})`;
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, radius * (isExcitedElectron ? 0.6 : 0.42), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${(isFront ? 0.95 : 0.45) * fadeOut})`;
        ctx.fill();
        ctx.restore();
      }
    });

    ctx.restore();
  }

  /* =========================================================================
     7. LOOP PRINCIPAL DE ANIMAÇÃO (COM PAUSA AUTOMÁTICA FORA DA TELA)
     ========================================================================= */
  let lastTime = 0;
  let animId = null;
  let isVisible = true;

  function animate(timestamp) {
    if (!isVisible) {
      animId = null;
      return;
    }

    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    const time = timestamp / 1000;

    pointer.x += (pointer.targetX - pointer.x) * Math.min(1, dt * 5);
    pointer.y += (pointer.targetY - pointer.y) * Math.min(1, dt * 5);

    const palette = isDarkMode() ? PALETTES.dark : PALETTES.light;

    ctx.clearRect(0, 0, width, height);

    updateOrbits(dt);
    updateParticles(dt);
    updatePhotonsAndRipples(dt);

    drawReferenceGuides(palette, time);

    drawParticles(palette, false);
    for (let i = 0; i < orbits.length; i++) {
      drawOrbitLayer(orbits[i], palette, false);
    }

    drawNucleus(palette, time);

    for (let i = 0; i < orbits.length; i++) {
      drawOrbitLayer(orbits[i], palette, true);
    }
    drawParticles(palette, true);

    drawRipples(palette);
    drawPhotons(palette);

    animId = requestAnimationFrame(animate);
  }

  function startLoop() {
    if (animId !== null) return;
    lastTime = 0;
    animId = requestAnimationFrame(animate);
  }

  if (typeof IntersectionObserver !== "undefined") {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible) startLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(stage);
  }

  /* =========================================================================
     8. INICIALIZAÇÃO
     ========================================================================= */
  resize();
  initOrbits();
  startLoop();
})();
