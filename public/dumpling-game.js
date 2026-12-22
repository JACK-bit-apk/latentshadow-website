import { PullCord } from "./vendor/fabric/pull-cord-engine.js";

/* ============================================================
 * 1. 11-Tier Bitten Dumpling Roster
 * ============================================================ */
const TIERS = [
  { lv: 1,  name: "白菜豆腐",   r: 21,  score: 2,   color: "#a7d47c", src: "assets/dumplings/lv1.png" },
  { lv: 2,  name: "玉米鲜肉",   r: 26,  score: 4,   color: "#f2c94c", src: "assets/dumplings/lv2.png" },
  { lv: 3,  name: "韭菜鸡蛋",   r: 32,  score: 8,   color: "#88c958", src: "assets/dumplings/lv3.png" },
  { lv: 4,  name: "番茄鸡蛋",   r: 38,  score: 14,  color: "#eb5757", src: "assets/dumplings/lv4.png" },
  { lv: 5,  name: "韭菜猪肉",   r: 45,  score: 22,  color: "#699c4a", src: "assets/dumplings/lv5.png" },
  { lv: 6,  name: "香菇马蹄肉", r: 53,  score: 34,  color: "#a8764c", src: "assets/dumplings/lv6.png" },
  { lv: 7,  name: "三鲜大虾仁", r: 62,  score: 50,  color: "#f48a6b", src: "assets/dumplings/lv7.png" },
  { lv: 8,  name: "麻辣牛肉",   r: 71,  score: 72,  color: "#c93f2b", src: "assets/dumplings/lv8.png" },
  { lv: 9,  name: "翡翠鲅鱼",   r: 81,  score: 100, color: "#98c996", src: "assets/dumplings/lv9.png" },
  { lv: 10, name: "蟹黄鲍鱼",   r: 92,  score: 140, color: "#f29938", src: "assets/dumplings/lv10.png" },
  { lv: 11, name: "冬至金饺王", r: 104, score: 200, color: "#f6c453", src: "assets/dumplings/lv11.png" },
];

// Sprite aspect ratio (all 11 PNGs are 400x256 -> 1.5625)
const HALF_W_RATIO = 1.18;
const HALF_H_RATIO = 0.76;
const VISUAL_SCALE = 1.05;

/* ============================================================
 * 2. Background Snowfall + Interactive Snow Bursts
 * ============================================================ */
function initSnowfall() {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas) return { burst() {} };
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let w = 0;
  let h = 0;
  let dpr = 1;
  const flakes = [];
  const bursts = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });

  const count = reduced ? 24 : Math.min(82, Math.max(42, Math.floor((w * h) / 22000)));
  for (let i = 0; i < count; i++) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 2.4,
      vy: 0.35 + Math.random() * 0.85,
      vx: -0.25 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.22 + Math.random() * 0.58,
    });
  }

  function burst(x, y, n = 26, gold = false) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 3.8;
      bursts.push({
        x: x + (Math.random() - 0.5) * 80,
        y: y + (Math.random() - 0.5) * 16,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        r: 1.4 + Math.random() * 2.6,
        life: 1,
        decay: 0.012 + Math.random() * 0.014,
        gold: gold && Math.random() < 0.65,
      });
    }
  }

  let t = 0;
  function tick() {
    t += 0.012;
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const flakeColor = isLight ? "148, 184, 222" : "238, 246, 255";

    for (const f of flakes) {
      if (!reduced) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t + f.phase) * 0.32;
        if (f.y > h + 6) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        if (f.x < -10) f.x = w + 10;
        if (f.x > w + 10) f.x = -10;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${flakeColor}, ${isLight ? f.alpha * 0.72 : f.alpha})`;
      ctx.fill();
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.vx *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold
        ? `rgba(246, 196, 83, ${p.life * 0.95})`
        : `rgba(${flakeColor}, ${p.life * 0.9})`;
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // Clicking "冬至快乐" title shakes loose sparkling snow
  const titleBtn = document.getElementById("snow-title-btn");
  if (titleBtn) {
    titleBtn.addEventListener("click", () => {
      const rect = titleBtn.getBoundingClientRect();
      burst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.78, 34, false);
    });
  }

  return { burst };
}

/* ============================================================
 * 3. Fabric Kit Pull Cord Theme Switcher
 * ============================================================ */
function initThemeCord(snow) {
  const rootEl = document.getElementById("theme-cord");
  const hintEl = document.getElementById("cord-hint");
  const saved = localStorage.getItem("ws-theme");
  const initialTheme = saved === "light" ? "light" : "dark";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("ws-theme", theme);
    if (hintEl) {
      hintEl.textContent = theme === "light" ? "雪昼 · 拉绳入夜" : "冬夜 · 拉绳切昼";
    }
  }

  applyTheme(initialTheme);

  if (rootEl) {
    const pullBtn = rootEl.querySelector(".pcd-pull");
    if (pullBtn) {
      pullBtn.setAttribute("aria-checked", String(initialTheme === "light"));
    }
    new PullCord(rootEl, {
      length: 108,
      sound: true,
      onChange(on) {
        applyTheme(on ? "light" : "dark");
        const rect = rootEl.getBoundingClientRect();
        snow.burst(rect.left + rect.width / 2, rect.bottom - 14, 18, false);
      },
    });
  }
}

/* ============================================================
 * 4. Synthesized Web Audio Effects (Zero External Audio Files)
 * ============================================================ */
class GameAudio {
  constructor() {
    this.ctx = null;
    this.enabled = localStorage.getItem("ws-sound") !== "off";
  }

  wake() {
    if (!this.enabled) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  setEnabled(flag) {
    this.enabled = flag;
    localStorage.setItem("ws-sound", flag ? "on" : "off");
    if (flag) this.wake();
  }

  playDrop() {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(125, t + 0.085);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  playMerge(lv, combo = 1) {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    // Warm pentatonic notes C5..C7
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
    const idx = Math.min(scale.length - 1, Math.max(0, lv - 2 + Math.min(combo - 1, 3)));
    const freq = scale[idx];
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc2.type = "sine";
    osc.frequency.setValueAtTime(freq * 0.92, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.045);
    osc2.frequency.setValueAtTime(freq * 1.5, t);

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.04, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc.connect(g).connect(this.ctx.destination);
    osc2.connect(g2).connect(this.ctx.destination);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + 0.26);
    osc2.stop(t + 0.2);
  }

  playKingFanfare() {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      const t = this.ctx.currentTime + i * 0.075;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  playGameOver() {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((f, i) => {
      const t = this.ctx.currentTime + i * 0.11;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }
}

/* ============================================================
 * 5. Suika-Style "合成大饺子" Physics Game (Matter.js)
 * ============================================================ */
function initDumplingGame(snow) {
  const { Engine, World, Bodies, Body, Events } = window.Matter;

  const LOGICAL_W = 420;
  const LOGICAL_H = 536;
  const WALL_T = 44;
  const DANGER_Y = 90;
  const DROP_Y = 44;
  const DROP_COOLDOWN_MS = 460;
  const DANGER_LIMIT_MS = 2400;

  const canvas = document.getElementById("game-canvas");
  const bowlFrame = document.getElementById("bowl-frame");
  const startOverlay = document.getElementById("start-overlay");
  const gameoverOverlay = document.getElementById("gameover-overlay");
  const btnStart = document.getElementById("btn-start");
  const btnRetry = document.getElementById("btn-retry");
  const btnRestart = document.getElementById("btn-restart");
  const btnSound = document.getElementById("btn-sound");
  const soundIcon = document.getElementById("sound-icon");
  const scoreEl = document.getElementById("score-val");
  const bestEl = document.getElementById("best-val");
  const nextImg = document.getElementById("next-img");
  const nextName = document.getElementById("next-name");
  const finalScoreEl = document.getElementById("final-score");
  const finalBestEl = document.getElementById("final-best");
  const gameoverTierEl = document.getElementById("gameover-tier");
  const gameoverImgEl = document.getElementById("gameover-img");
  const codexListEl = document.getElementById("codex-list");
  const codexProgressEl = document.getElementById("codex-progress");
  const kingBannerEl = document.getElementById("king-banner");

  const ctx = canvas.getContext("2d");
  const audio = new GameAudio();

  // Preload all 11 transparent PNG sprites
  const sprites = new Map();
  for (const tier of TIERS) {
    const img = new Image();
    img.src = tier.src;
    sprites.set(tier.lv, img);
  }

  // State
  let started = false;
  let gameOver = false;
  let score = 0;
  let best = Number(localStorage.getItem("ws-dumpling-best") || "0");
  let unlocked = new Set([1]);
  let maxLvThisRun = 1;
  let latestLv = 1;
  let currentLv = 1;
  let nextLv = 2;
  let aimX = LOGICAL_W / 2;
  let lastDropAt = 0;
  let comboCount = 0;
  let lastMergeAt = 0;
  let dangerElapsed = 0;
  let shakeMag = 0;
  let kingBannerTimer = 0;

  // Visual effects lists
  const particles = [];
  const rings = [];
  const floatTexts = [];
  const mergeQueue = [];
  const mergingIds = new Set();

  // Matter.js Engine
  const engine = Engine.create({
    gravity: { x: 0, y: 1.28, scale: 0.001 },
    positionIterations: 8,
    velocityIterations: 6,
  });

  // Static walls (left, right, floor)
  const walls = [
    Bodies.rectangle(LOGICAL_W / 2, LOGICAL_H + WALL_T / 2 - 2, LOGICAL_W + WALL_T * 2, WALL_T, {
      isStatic: true,
      friction: 0.35,
      restitution: 0.12,
      label: "wall-bottom",
    }),
    Bodies.rectangle(-WALL_T / 2 + 2, LOGICAL_H / 2, WALL_T, LOGICAL_H * 2, {
      isStatic: true,
      friction: 0.18,
      restitution: 0.15,
      label: "wall-left",
    }),
    Bodies.rectangle(LOGICAL_W + WALL_T / 2 - 2, LOGICAL_H / 2, WALL_T, LOGICAL_H * 2, {
      isStatic: true,
      friction: 0.18,
      restitution: 0.15,
      label: "wall-right",
    }),
  ];
  World.add(engine.world, walls);

  // Build 14-vertex convex oval body matching the bitten dumpling silhouette
  function createDumplingBody(x, y, lv, isMerged = false) {
    const tier = TIERS[lv - 1];
    const body = Bodies.polygon(x, y, 14, tier.r, {
      restitution: 0.16,
      friction: 0.22,
      frictionAir: 0.006,
      density: 0.0018 + lv * 0.00015,
      label: "dumpling",
    });
    Body.scale(body, HALF_W_RATIO, HALF_H_RATIO);
    body.dumplingLv = lv;
    body.bornAt = performance.now();
    body.popScale = isMerged ? 0.42 : 0.85;
    body.popVel = isMerged ? 0.18 : 0.04;
    return body;
  }

  function pickSpawnLevel() {
    // Classic Suika pool: Lv.1~5 weighted toward smaller ones early on
    const cap = Math.min(5, Math.max(3, maxLvThisRun));
    const weights = [34, 28, 20, 12, 6].slice(0, cap);
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i + 1;
    }
    return 1;
  }

  function clampAimX(x, lv) {
    const tier = TIERS[lv - 1];
    const pad = tier.r * HALF_W_RATIO + 6;
    return Math.max(pad, Math.min(LOGICAL_W - pad, x));
  }

  function updateHUD() {
    scoreEl.textContent = String(score);
    if (score > best) {
      best = score;
      localStorage.setItem("ws-dumpling-best", String(best));
    }
    bestEl.textContent = String(best);

    const nt = TIERS[nextLv - 1];
    nextImg.src = nt.src;
    nextImg.alt = nt.name;
    nextName.textContent = `Lv.${nt.lv} ${nt.name}`;
  }

  function renderCodex() {
    codexProgressEl.textContent = `${unlocked.size} / ${TIERS.length}`;
    codexListEl.innerHTML = "";
    for (const tier of TIERS) {
      const isUnlocked = unlocked.has(tier.lv);
      const row = document.createElement("div");
      row.className = `codex-row ${isUnlocked ? "unlocked" : "locked"}${tier.lv === latestLv ? " latest" : ""}`;
      row.innerHTML = `
        <span class="codex-lv">${String(tier.lv).padStart(2, "0")}</span>
        <img class="codex-thumb" src="${tier.src}" alt="${tier.name}" loading="lazy">
        <div class="codex-info">
          <span class="codex-name">${tier.name}</span>
          <span class="codex-pts">+${tier.score}</span>
        </div>
      `;
      codexListEl.appendChild(row);
    }
  }

  function updateSoundUI() {
    btnSound.setAttribute("aria-pressed", String(audio.enabled));
    soundIcon.textContent = audio.enabled ? "🔊" : "🔇";
  }

  function spawnMergeFX(x, y, tier, points, combo) {
    rings.push({
      x,
      y,
      r: tier.r * 0.55,
      maxR: tier.r * 2.15,
      color: tier.color,
      alpha: 0.9,
    });

    // Warm steam + filling crumbs
    const count = 12 + Math.min(tier.lv * 2, 18);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * (2.8 + tier.lv * 0.25);
      const isSteam = i % 3 === 0;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isSteam ? 1.4 : 0.6),
        r: isSteam ? 3.5 + Math.random() * 4 : 2 + Math.random() * 3.2,
        color: isSteam ? "rgba(255, 250, 240, 0.72)" : tier.color,
        life: 1,
        decay: isSteam ? 0.022 : 0.028 + Math.random() * 0.016,
        steam: isSteam,
      });
    }

    floatTexts.push({
      x,
      y: y - tier.r * 0.5,
      text: combo >= 2 ? `+${points} · ${combo}连击!` : `+${points}`,
      sub: tier.lv >= 6 ? tier.name : "",
      color: combo >= 2 || tier.lv >= 9 ? "#f6c453" : tier.color,
      life: 1,
    });
  }

  function showKingBanner() {
    kingBannerEl.classList.add("show");
    clearTimeout(kingBannerTimer);
    kingBannerTimer = window.setTimeout(() => {
      kingBannerEl.classList.remove("show");
    }, 3600);
    const rect = bowlFrame.getBoundingClientRect();
    snow.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.35, 56, true);
  }

  // Handle collisions & merges
  function queueMergeCheck(pairs) {
    if (gameOver) return;
    for (const pair of pairs) {
      const a = pair.bodyA;
      const b = pair.bodyB;
      if (a.label !== "dumpling" || b.label !== "dumpling") continue;
      if (a.dumplingLv !== b.dumplingLv) continue;
      if (mergingIds.has(a.id) || mergingIds.has(b.id)) continue;
      mergingIds.add(a.id);
      mergingIds.add(b.id);
      mergeQueue.push([a, b]);
    }
  }

  Events.on(engine, "collisionStart", (ev) => queueMergeCheck(ev.pairs));
  Events.on(engine, "collisionActive", (ev) => queueMergeCheck(ev.pairs));

  function processMergeQueue() {
    while (mergeQueue.length > 0) {
      const [a, b] = mergeQueue.shift();
      // Confirm both bodies are still in world
      const bodies = engine.world.bodies;
      if (!bodies.includes(a) || !bodies.includes(b)) {
        mergingIds.delete(a.id);
        mergingIds.delete(b.id);
        continue;
      }

      const lv = a.dumplingLv;
      const mx = (a.position.x + b.position.x) * 0.5;
      const my = (a.position.y + b.position.y) * 0.5;

      World.remove(engine.world, a);
      World.remove(engine.world, b);
      mergingIds.delete(a.id);
      mergingIds.delete(b.id);

      const now = performance.now();
      if (now - lastMergeAt < 1100) {
        comboCount += 1;
      } else {
        comboCount = 1;
      }
      lastMergeAt = now;

      if (lv < TIERS.length) {
        const nextTierLv = lv + 1;
        const tier = TIERS[nextTierLv - 1];
        const safeX = clampAimX(mx, nextTierLv);
        const safeY = Math.min(LOGICAL_H - tier.r * HALF_H_RATIO - 4, Math.max(DROP_Y + 12, my));
        const merged = createDumplingBody(safeX, safeY, nextTierLv, true);
        Body.setVelocity(merged, {
          x: (a.velocity.x + b.velocity.x) * 0.25,
          y: Math.min(0, (a.velocity.y + b.velocity.y) * 0.25) - 1.2,
        });
        World.add(engine.world, merged);

        const pts = Math.round(tier.score * (1 + (comboCount - 1) * 0.25));
        score += pts;
        unlocked.add(nextTierLv);
        latestLv = nextTierLv;
        if (nextTierLv > maxLvThisRun) maxLvThisRun = nextTierLv;

        spawnMergeFX(safeX, safeY, tier, pts, comboCount);
        shakeMag = Math.max(shakeMag, Math.min(7, 1.4 + nextTierLv * 0.45));

        if (nextTierLv === TIERS.length) {
          audio.playKingFanfare();
          showKingBanner();
        } else {
          audio.playMerge(nextTierLv, comboCount);
        }
      } else {
        // Two Lv.11 King Dumplings merge for a festive mega bonus!
        const king = TIERS[TIERS.length - 1];
        const pts = 500;
        score += pts;
        spawnMergeFX(mx, my, king, pts, comboCount + 1);
        shakeMag = 9;
        audio.playKingFanfare();
        showKingBanner();
      }

      updateHUD();
      renderCodex();
    }
  }

  function dropDumpling() {
    if (!started || gameOver) return;
    const now = performance.now();
    if (now - lastDropAt < DROP_COOLDOWN_MS) return;
    lastDropAt = now;
    audio.wake();
    audio.playDrop();

    const dropX = clampAimX(aimX, currentLv);
    const body = createDumplingBody(dropX, DROP_Y, currentLv, false);
    // Tiny slight random tilt so dumplings feel lively and organic
    Body.setAngle(body, (Math.random() - 0.5) * 0.14);
    World.add(engine.world, body);

    unlocked.add(currentLv);
    latestLv = currentLv;
    currentLv = nextLv;
    nextLv = pickSpawnLevel();
    aimX = clampAimX(aimX, currentLv);

    updateHUD();
    renderCodex();
  }

  function resetGame(autoStart = true) {
    // Remove all dumplings
    const toRemove = engine.world.bodies.filter((b) => b.label === "dumpling");
    for (const b of toRemove) World.remove(engine.world, b);
    mergeQueue.length = 0;
    mergingIds.clear();
    particles.length = 0;
    rings.length = 0;
    floatTexts.length = 0;

    score = 0;
    comboCount = 0;
    dangerElapsed = 0;
    shakeMag = 0;
    gameOver = false;
    unlocked = new Set([1]);
    maxLvThisRun = 1;
    latestLv = 1;
    currentLv = 1;
    nextLv = 2;
    aimX = LOGICAL_W / 2;
    lastDropAt = 0;

    gameoverOverlay.classList.add("hidden");
    if (autoStart) {
      started = true;
      startOverlay.classList.add("hidden");
    }

    updateHUD();
    renderCodex();
  }

  function triggerGameOver() {
    if (gameOver) return;
    gameOver = true;
    audio.playGameOver();
    const topTier = TIERS[maxLvThisRun - 1];
    finalScoreEl.textContent = String(score);
    finalBestEl.textContent = String(best);
    gameoverTierEl.textContent = `本局最高解锁：Lv.${topTier.lv} ${topTier.name}`;
    gameoverImgEl.src = topTier.src;
    gameoverOverlay.classList.remove("hidden");
  }

  /* ---- Fallback vector drawing if a sprite hasn't loaded yet ---- */
  function drawFallbackDumpling(c, tier, halfW, halfH) {
    c.save();
    c.beginPath();
    c.ellipse(0, 0, halfW, halfH, 0, 0, Math.PI * 2);
    c.fillStyle = "#f4e5c8";
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "#9b7748";
    c.stroke();

    c.beginPath();
    c.ellipse(halfW * 0.56, 0, halfW * 0.24, halfH * 0.62, 0, 0, Math.PI * 2);
    c.fillStyle = tier.color;
    c.fill();
    c.restore();
  }

  function drawDumplingSprite(c, tier, scale = 1, alpha = 1) {
    const img = sprites.get(tier.lv);
    const halfW = tier.r * HALF_W_RATIO * VISUAL_SCALE * scale;
    const halfH = tier.r * HALF_H_RATIO * VISUAL_SCALE * scale;
    c.save();
    c.globalAlpha = alpha;
    if (img && img.complete && img.naturalWidth > 0) {
      c.drawImage(img, -halfW, -halfH, halfW * 2, halfH * 2);
    } else {
      drawFallbackDumpling(c, tier, halfW, halfH);
    }
    c.restore();
  }

  /* ---- Main Loop (Fixed-step physics + HiDPI Canvas render) ---- */
  function setupHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_W * dpr);
    canvas.height = Math.round(LOGICAL_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setupHiDPI();

  let prevTime = performance.now();

  function frame(now) {
    const dt = Math.min(32, Math.max(4, now - prevTime));
    prevTime = now;

    if (started && !gameOver) {
      Engine.update(engine, dt);
      processMergeQueue();

      // Danger line check (only settled dumplings older than 950ms)
      let breached = false;
      for (const b of engine.world.bodies) {
        if (b.label !== "dumpling") continue;
        if (now - b.bornAt < 950) continue;
        const topY = b.bounds.min.y;
        if (topY < DANGER_Y) {
          breached = true;
          break;
        }
      }
      if (breached) {
        dangerElapsed += dt;
        if (dangerElapsed >= DANGER_LIMIT_MS) {
          triggerGameOver();
        }
      } else {
        dangerElapsed = Math.max(0, dangerElapsed - dt * 1.8);
      }
    }

    renderScene(now);
    requestAnimationFrame(frame);
  }

  function renderScene(now) {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";

    ctx.save();
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Micro screen shake on big merges
    if (shakeMag > 0.1) {
      const sx = (Math.random() - 0.5) * shakeMag;
      const sy = (Math.random() - 0.5) * shakeMag;
      ctx.translate(sx, sy);
      shakeMag *= 0.84;
    } else {
      shakeMag = 0;
    }

    // Subtle bowl depth vignette
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    if (isLight) {
      bgGrad.addColorStop(0, "rgba(255, 255, 255, 0.2)");
      bgGrad.addColorStop(1, "rgba(226, 232, 240, 0.35)");
    } else {
      bgGrad.addColorStop(0, "rgba(255, 255, 255, 0.015)");
      bgGrad.addColorStop(1, "rgba(0, 0, 0, 0.36)");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Danger line
    const dangerRatio = Math.min(1, dangerElapsed / DANGER_LIMIT_MS);
    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = dangerRatio > 0 ? 2 : 1.25;
    if (dangerRatio > 0) {
      const pulse = 0.55 + Math.sin(now * 0.018) * 0.4;
      ctx.strokeStyle = `rgba(255, 107, 107, ${0.45 + pulse * 0.5})`;
    } else {
      ctx.strokeStyle = isLight ? "rgba(30, 30, 30, 0.14)" : "rgba(255, 255, 255, 0.14)";
    }
    ctx.beginPath();
    ctx.moveTo(10, DANGER_Y);
    ctx.lineTo(LOGICAL_W - 10, DANGER_Y);
    ctx.stroke();
    ctx.restore();

    // Danger progress pill if near overflow
    if (dangerRatio > 0.08 && !gameOver) {
      const barW = 110;
      const bx = (LOGICAL_W - barW) / 2;
      ctx.save();
      ctx.fillStyle = "rgba(255, 90, 90, 0.18)";
      ctx.fillRect(bx, DANGER_Y - 14, barW, 5);
      ctx.fillStyle = "#ff6b6b";
      ctx.fillRect(bx, DANGER_Y - 14, barW * dangerRatio, 5);
      ctx.restore();
    }

    // Aiming guide & hovering current dumpling
    if (started && !gameOver) {
      const ready = now - lastDropAt >= DROP_COOLDOWN_MS;
      const curTier = TIERS[currentLv - 1];
      const cx = clampAimX(aimX, currentLv);

      // Vertical aim line
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = isLight ? "rgba(30, 30, 30, 0.2)" : "rgba(255, 255, 255, 0.18)";
      ctx.beginPath();
      ctx.moveTo(cx, DROP_Y + curTier.r * HALF_H_RATIO);
      ctx.lineTo(cx, LOGICAL_H - 8);
      ctx.stroke();
      ctx.restore();

      if (ready) {
        ctx.save();
        ctx.translate(cx, DROP_Y);
        ctx.shadowColor = isLight ? "rgba(15, 23, 42, 0.16)" : "rgba(0, 0, 0, 0.45)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 5;
        drawDumplingSprite(ctx, curTier, 1, 0.96);
        ctx.restore();
      }
    }

    // Draw all physics dumplings
    for (const b of engine.world.bodies) {
      if (b.label !== "dumpling") continue;
      // Spring pop-in animation
      if (Math.abs(1 - b.popScale) > 0.002 || Math.abs(b.popVel) > 0.002) {
        const force = (1 - b.popScale) * 0.24;
        b.popVel = (b.popVel + force) * 0.72;
        b.popScale += b.popVel;
      } else {
        b.popScale = 1;
        b.popVel = 0;
      }

      const tier = TIERS[b.dumplingLv - 1];
      ctx.save();
      ctx.translate(b.position.x, b.position.y);
      ctx.rotate(b.angle);
      ctx.shadowColor = isLight ? "rgba(15, 23, 42, 0.16)" : "rgba(0, 0, 0, 0.48)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      drawDumplingSprite(ctx, tier, b.popScale, 1);
      ctx.restore();
    }

    // Expanding merge rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * 0.18;
      rg.alpha *= 0.87;
      if (rg.alpha < 0.03) {
        rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.strokeStyle = rg.color;
      ctx.globalAlpha = rg.alpha;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    }

    // Merge particles (steam + crumbs)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.steam ? -0.025 : 0.12;
      p.vx *= 0.96;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (p.steam ? 1.5 - p.life * 0.5 : p.life), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating score texts
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 0.85;
      ft.life -= 0.018;
      if (ft.life <= 0) {
        floatTexts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life * 1.4);
      ctx.textAlign = "center";
      ctx.font = '700 15px ui-monospace, "SF Mono", Consolas, sans-serif';
      ctx.fillStyle = isLight ? "#1e1e1e" : "#ffffff";
      ctx.fillText(ft.text, ft.x, ft.y);
      if (ft.sub) {
        ctx.font = '600 11.5px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.sub, ft.x, ft.y - 16);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /* ---- Pointer & Keyboard Input ---- */
  function clientToLogicalX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * LOGICAL_W;
  }

  let pointerActive = false;

  bowlFrame.addEventListener("pointerdown", (e) => {
    if (!started || gameOver) return;
    if (e.target.closest("button")) return;
    audio.wake();
    pointerActive = true;
    aimX = clampAimX(clientToLogicalX(e.clientX), currentLv);
    bowlFrame.setPointerCapture?.(e.pointerId);
  });

  bowlFrame.addEventListener("pointermove", (e) => {
    if (!started || gameOver) return;
    aimX = clampAimX(clientToLogicalX(e.clientX), currentLv);
  });

  bowlFrame.addEventListener("pointerup", (e) => {
    if (!pointerActive || !started || gameOver) return;
    pointerActive = false;
    aimX = clampAimX(clientToLogicalX(e.clientX), currentLv);
    dropDumpling();
  });

  bowlFrame.addEventListener("pointercancel", () => {
    pointerActive = false;
  });

  // Start overlay: clicking ANYWHERE on the veil starts the game immediately
  function handleStart(e) {
    e.stopPropagation();
    audio.wake();
    if (!started) {
      started = true;
      startOverlay.classList.add("hidden");
    }
  }
  startOverlay.addEventListener("click", handleStart);
  btnStart.addEventListener("click", handleStart);

  // Restart & Retry
  btnRestart.addEventListener("click", () => {
    audio.wake();
    resetGame(true);
  });
  btnRetry.addEventListener("click", () => {
    audio.wake();
    resetGame(true);
  });

  // Sound toggle
  btnSound.addEventListener("click", () => {
    audio.setEnabled(!audio.enabled);
    updateSoundUI();
  });

  // Keyboard support
  window.addEventListener("keydown", (e) => {
    if (!started || gameOver) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      aimX = clampAimX(aimX - 18, currentLv);
      e.preventDefault();
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      aimX = clampAimX(aimX + 18, currentLv);
      e.preventDefault();
    } else if (e.key === " " || e.key === "Enter" || e.key === "ArrowDown") {
      dropDumpling();
      e.preventDefault();
    }
  });

  // Initial HUD & Codex render
  updateSoundUI();
  updateHUD();
  renderCodex();
  requestAnimationFrame(frame);
}

/* ============================================================
 * Optional Wooden Dining Table Backdrop Toggle
 * ============================================================ */
function initTableBackdrop() {
  const btn = document.getElementById("btn-table");
  let enabled = localStorage.getItem("ws-bg-table") === "on";

  function apply(flag) {
    enabled = Boolean(flag);
    document.documentElement.setAttribute("data-bg-table", enabled ? "on" : "off");
    localStorage.setItem("ws-bg-table", enabled ? "on" : "off");
    if (btn) {
      btn.setAttribute("aria-pressed", String(enabled));
      btn.title = enabled ? "关闭背景木桌场景" : "在背景加上冬至木桌";
    }
  }

  apply(enabled);

  if (btn) {
    btn.addEventListener("click", () => {
      apply(!enabled);
    });
  }
}

/* ============================================================
 * Boot
 * ============================================================ */
const snow = initSnowfall();
initThemeCord(snow);
initTableBackdrop();
initDumplingGame(snow);
