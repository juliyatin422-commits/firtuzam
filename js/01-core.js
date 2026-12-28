/* =========================================================
   FIRTUZAM — Hiu Lapar
   Game hiu 2D tanpa library. Canvas + Web Audio.
   ========================================================= */

  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const angleLerp = (a, b, t) => {
    const d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;
    return a + d * t;
  };

  const CONFIG = {
    mealTime: 60,
    maxLives: 3,
    maxCombo: 5,
    comboWindow: 3.4,
    dashTime: 0.34,
    dashCooldown: 1.05,
    targetFish: 9,
    targetCrabs: 3,
    hazardsStart: 2,
  };

  const el = {
    app: $('app'), canvas: $('game'), flash: $('damageFlash'), hud: $('hud'),
    score: $('score'), combo: $('combo'), hunger: $('hunger'), hungerTime: $('hungerTime'),
    hungerFill: $('hungerFill'), lives: $('lives'), bestHud: $('bestHud'),
    soundBtn: $('soundBtn'), pauseBtn: $('pauseBtn'), toast: $('toast'),
    menu: $('menu'), startBtn: $('startBtn'), bestMenu: $('bestMenu'),
    pauseOverlay: $('pauseOverlay'), resumeBtn: $('resumeBtn'), pauseRestartBtn: $('pauseRestartBtn'),
    overOverlay: $('overOverlay'), overKicker: $('overKicker'), overTitle: $('overTitle'),
    overReason: $('overReason'), finalScore: $('finalScore'), newRecord: $('newRecord'),
    finalEaten: $('finalEaten'), finalCombo: $('finalCombo'), finalTime: $('finalTime'),
    finalBest: $('finalBest'), againBtn: $('againBtn'), menuBtn: $('menuBtn'),
    controls: $('controls'), dashBtn: $('dashBtn'),
  };
  const ctx = el.canvas.getContext('2d', { alpha: false });
  const padBtns = Array.from(document.querySelectorAll('.pad-btn'));

  /* ---------------- Storage ---------------- */
  function readStore(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : v; } catch (_) { return fallback; }
  }
  function writeStore(key, val) {
    try { localStorage.setItem(key, String(val)); } catch (_) { /* private mode */ }
  }
  let best = Math.max(0, parseInt(readStore('firtuzam-best', '0'), 10) || 0);
  let muted = readStore('firtuzam-muted', '0') === '1';
  const fmt = (n) => Number(n).toLocaleString('id-ID');

  /* ---------------- World / state ---------------- */
  let W = 0, H = 0, DPR = 1, floorY = 0;
  let bounds = { left: 46, right: 0, top: 110, bottom: 0 };
  let mode = 'menu';
  let clock = 0;
  let session = 0;
  let lastFrame = performance.now();
  let bgCanvas = null;
  let toastTimer = 0;
  let flashTimer = 0;
  let gameStartedAt = 0;

  const state = { shake: 0 };
  let game = blankGame();
  const player = {
    x: 0, y: 0, vx: 0, vy: 0, angle: 0, size: 1, dash: 0, dashCooldown: 0,
    invuln: 0, chomp: 0, swim: 0, trailTimer: 0, mouthOpen: 0.28,
  };
  let fish = [];
  let crabs = [];
  let hazards = [];
  let particles = [];
  let ambient = { bubbles: [], plankton: [], kelp: [] };

  const input = {
    keys: new Set(),
    pads: { up: false, down: false, left: false, right: false },
    pointer: { active: false, id: null, x: 0, y: 0 },
    dashKey: false, dashPointer: false,
  };
  const DIR_KEYS = {
    up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
    left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  };
  const KEY_DIRS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };

  function blankGame() {
    return {
      score: 0, lives: CONFIG.maxLives, hunger: CONFIG.mealTime, elapsed: 0,
      combo: 0, comboTimer: 0, bestCombo: 1, eaten: 0, shownSecond: CONFIG.mealTime,
      fishTimer: 1, crabTimer: 1, hazardTimer: 1, goldenTimer: 8,
    };
  }

  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function randR(r, a, b) { return a + r() * (b - a); }
  function modelScale() { return player.size * clamp(Math.min(W, H) / 620, 0.78, 1); }
  function playerSpeed() { return clamp(W * 0.52, 225, 320) + Math.min(35, game.elapsed * 0.2); }
  function fishMinY() { return bounds.top + 24; }
  function fishMaxY() { return floorY - 28; }
  // On wide screens keep crabs out from under the two corner controls.
  function crabMinX() {
    if (W <= 900) return Math.min(W * 0.5, H < 520 ? 182 : 62);
    return Math.min(W * 0.5, 218);
  }
  function crabMaxX() {
    if (W <= 900) return Math.max(W * 0.5, H < 520 ? W - 70 : W - 62);
    return Math.max(W * 0.5, W - 170);
  }
  function playerLeft() { return Math.max(40, 54 * modelScale()); }
  function playerRight() { return W - Math.max(38, 46 * modelScale()); }
  function playerTop() { return bounds.top; }
  function playerBottom() { return floorY + 18; }

  function countFish(type) { let n = 0; for (const f of fish) if (f.type === type) n++; return n; }
  function targetFishCount() { return CONFIG.targetFish + (game.elapsed >= 32 ? 1 : 0) + (game.elapsed >= 68 ? 1 : 0); }
  function targetHazardCount() { return CONFIG.hazardsStart + Math.min(6, Math.floor(game.elapsed / 15)); }

  /* =========================================================
     AUDIO (synthesized, no external files)
     ========================================================= */
  class SoundEngine {
    constructor() {
      this.ctx = null; this.master = null; this.noise = null; this.ambient = null; this.muted = muted;
    }
    ensure() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!this.ctx) {
        try {
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = this.muted ? 0 : 0.7;
          this.master.connect(this.ctx.destination);
          const len = Math.floor(this.ctx.sampleRate * 1.5);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
          this.noise = buf;
        } catch (_) { return false; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    setMuted(m) {
      this.muted = m;
      if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.04);
    }
    tone(f0, f1, dur, type, vol, delay = 0) {
      if (this.muted || !this.ensure()) return;
      const c = this.ctx, t0 = c.currentTime + delay;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(Math.max(20, f0), t0);
      if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.02, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(this.master);
      o.start(t0); o.stop(t0 + dur + 0.04);
    }
    noiseBurst(dur, vol, f0, f1, type = 'bandpass', q = 0.9, delay = 0) {
      if (this.muted || !this.ensure()) return;
      const c = this.ctx, t0 = c.currentTime + delay;
      const s = c.createBufferSource(); s.buffer = this.noise;
      const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
      f.frequency.setValueAtTime(Math.max(30, f0), t0);
      f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.03, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(f); f.connect(g); g.connect(this.master);
      s.start(t0); s.stop(t0 + dur + 0.04);
    }
    startAmbient() {
      if (this.ambient || !this.ensure()) return;
      const c = this.ctx;
      const bus = c.createGain(); bus.gain.value = 0; bus.connect(this.master);
      bus.gain.linearRampToValueAtTime(0.55, c.currentTime + 2.4);
      const src = c.createBufferSource(); src.buffer = this.noise; src.loop = true;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 330;
      const ng = c.createGain(); ng.gain.value = 0.1;
      src.connect(lp); lp.connect(ng); ng.connect(bus); src.start();
      const hum = c.createOscillator(); hum.type = 'sine'; hum.frequency.value = 54;
      const hg = c.createGain(); hg.gain.value = 0.035; hum.connect(hg); hg.connect(bus); hum.start();
      const lfo = c.createOscillator(); lfo.frequency.value = 0.13;
      const lg = c.createGain(); lg.gain.value = 0.018; lfo.connect(lg); lg.connect(hg.gain); lfo.start();
      this.ambient = { bus };
    }
    setAmbient(level) {
      if (this.ambient && this.ctx) this.ambient.bus.gain.setTargetAtTime(level, this.ctx.currentTime, 0.25);
    }
    chomp(combo, type) {
      this.noiseBurst(0.09, 0.2, 950, 260, 'bandpass', 1.1);
      this.tone(type === 'crab' ? 185 : 150, 62, 0.13, 'sawtooth', 0.16);
      if (combo >= 2) this.tone(620 + combo * 95, 900 + combo * 70, 0.1, 'triangle', 0.075, 0.04);
      if (type === 'golden') [784, 988, 1319].forEach((f, i) => this.tone(f, f, 0.22, 'triangle', 0.09, 0.05 + i * 0.07));
    }
    dash() {
      this.noiseBurst(0.26, 0.18, 1500, 260, 'bandpass', 0.7);
      this.tone(170, 470, 0.22, 'triangle', 0.11);
    }
    hit() {
      this.noiseBurst(0.32, 0.32, 700, 110, 'lowpass', 0.7);
      this.tone(160, 46, 0.4, 'sawtooth', 0.2);
    }
    tick() { this.tone(720, 720, 0.055, 'square', 0.03); }
    start() { [330, 440, 660].forEach((f, i) => this.tone(f, f * 1.5, 0.18, 'triangle', 0.1, i * 0.09)); }
    over(starved) {
      const seq = starved ? [300, 240, 180, 120] : [260, 220, 160, 100];
      seq.forEach((f, i) => this.tone(f, f * 0.72, 0.32, 'sawtooth', 0.11, i * 0.16));
      this.noiseBurst(0.7, 0.16, 500, 80, 'lowpass', 0.6, 0.05);
    }
  }
  const audio = new SoundEngine();
