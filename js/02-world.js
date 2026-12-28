'use strict';

  /* =========================================================
     WORLD SETUP / BACKDROP
     ========================================================= */
  function computeBounds() {
    const mobile = W <= 900;
    const short = H < 520;
    bounds.left = 44;
    bounds.right = W - 44;
    bounds.top = mobile ? (short ? 92 : 130) : 108;
    bounds.bottom = H - (mobile ? (short ? 138 : 186) : 112);
    floorY = bounds.bottom - 22;
    if (bounds.bottom - bounds.top < 96) { bounds.top = Math.max(64, bounds.bottom - 96); floorY = bounds.bottom - 22; }
  }

  function sandLine(x, top) {
    return top + Math.sin(x * 0.012 + 0.7) * 5 + Math.sin(x * 0.031 + 1.9) * 2.5;
  }

  function drawReef(b, r, color, amp, baseY) {
    b.fillStyle = color;
    b.beginPath();
    b.moveTo(-10, baseY + 60);
    const step = Math.max(30, W / 34);
    let x = -10;
    let prevY = baseY - amp * (0.35 + r() * 0.3);
    b.lineTo(-10, prevY);
    while (x < W + step) {
      const nx = x + step * (0.7 + r() * 0.7);
      const t = clamp(nx / W, 0, 1);
      const center = Math.exp(-Math.pow((t - 0.5) / 0.24, 2));
      const y = baseY - amp * (0.16 + r() * 0.84) * (1 - 0.7 * center);
      const cx = (x + nx) / 2;
      const cy = Math.min(prevY, y) - amp * (0.12 + r() * 0.32) * (1 - 0.55 * center);
      b.quadraticCurveTo(cx, cy, nx, y);
      prevY = y; x = nx;
    }
    b.lineTo(W + 10, baseY + 60); b.lineTo(-10, baseY + 60); b.closePath(); b.fill();
  }

  function drawSilFish(b, x, y, s, dir) {
    b.save(); b.translate(x, y); b.scale(dir, 1);
    b.beginPath(); b.ellipse(0, 0, s, s * 0.36, 0, 0, TAU); b.fill();
    b.beginPath(); b.moveTo(-s * 0.8, 0); b.lineTo(-s * 1.6, -s * 0.45); b.lineTo(-s * 1.45, 0); b.lineTo(-s * 1.6, s * 0.45); b.closePath(); b.fill();
    b.restore();
  }

  function coralBranch(b, r, x, y, ang, len, width, depth, color) {
    const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
    const bend = ang + (r() - 0.5) * 0.4;
    b.strokeStyle = color; b.lineWidth = width; b.lineCap = 'round';
    b.beginPath(); b.moveTo(x, y);
    b.quadraticCurveTo(x + Math.cos(bend) * len * 0.55, y + Math.sin(bend) * len * 0.55, nx, ny);
    b.stroke();
    if (depth <= 0) return;
    const spread = 0.4 + r() * 0.24;
    b.lineWidth = Math.max(1, width * 0.72);
    coralBranch(b, r, nx, ny, ang - spread, len * (0.64 + r() * 0.1), width * 0.72, depth - 1, color);
    coralBranch(b, r, nx, ny, ang + spread - 0.12, len * (0.62 + r() * 0.1), width * 0.72, depth - 1, color);
    if (depth > 1 && r() > 0.35) coralBranch(b, r, nx, ny, ang + (r() - 0.5) * 0.25, len * 0.6, width * 0.66, depth - 1, color);
  }

  function drawCoralFan(b, r, x, y, scale, color, stems = 3) {
    for (let i = 0; i < stems; i++) {
      const a = -Math.PI / 2 + (i - (stems - 1) / 2) * 0.36 + (r() - 0.5) * 0.16;
      coralBranch(b, r, x + (i - (stems - 1) / 2) * 13 * scale, y, a, (28 + r() * 10) * scale, 6 * scale, 4, color);
    }
  }

  function drawStaticRock(b, r, x, y, w, h) {
    const pts = [[-0.56, 0.05], [-0.52, -0.32], [-0.3, -0.72], [-0.08, -0.96], [0.16, -0.76], [0.4, -0.46], [0.58, 0.03]];
    b.beginPath();
    pts.forEach(([px, py], i) => {
      const px2 = x + px * w + (r() - 0.5) * w * 0.08;
      const py2 = y + py * h + (r() - 0.5) * h * 0.05;
      if (i === 0) b.moveTo(px2, py2); else b.lineTo(px2, py2);
    });
    b.closePath();
    const g = b.createLinearGradient(x, y - h, x, y);
    g.addColorStop(0, '#215c64'); g.addColorStop(0.5, '#103f4b'); g.addColorStop(1, '#082834');
    b.fillStyle = g; b.fill();
    b.strokeStyle = 'rgba(120,205,190,0.18)'; b.lineWidth = 1.6; b.stroke();
    b.beginPath(); b.ellipse(x - w * 0.12, y - h * 0.62, w * 0.16, h * 0.06, -0.5, 0, TAU);
    b.fillStyle = 'rgba(160,230,210,0.1)'; b.fill();
  }

  function buildBackdrop() {
    if (W < 2 || H < 2) return;
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = Math.max(1, Math.round(W));
    bgCanvas.height = Math.max(1, Math.round(H));
    const b = bgCanvas.getContext('2d');
    const r = rng(1337 + Math.round(W * 3 + H * 7));

    // Water column
    const wg = b.createLinearGradient(0, 0, 0, H);
    wg.addColorStop(0, '#116a75'); wg.addColorStop(0.28, '#0a4c5c');
    wg.addColorStop(0.62, '#063745'); wg.addColorStop(1, '#021a26');
    b.fillStyle = wg; b.fillRect(0, 0, W, H);

    // Sun bloom near the surface
    const bloom = b.createRadialGradient(W * 0.5, -H * 0.12, 10, W * 0.5, -H * 0.12, Math.max(W, H) * 0.82);
    bloom.addColorStop(0, 'rgba(150,255,232,0.42)');
    bloom.addColorStop(0.4, 'rgba(80,220,210,0.13)');
    bloom.addColorStop(1, 'rgba(50,170,180,0)');
    b.fillStyle = bloom; b.fillRect(0, 0, W, H * 0.8);

    // Distant silhouettes of fish
    const rSil = rng(9041);
    const nSil = Math.round(clamp(W / 105, 5, 16));
    b.fillStyle = '#c4f8ec';
    for (let i = 0; i < nSil; i++) {
      const sx = rSil() * W, sy = bounds.top + 20 + rSil() * Math.max(40, floorY - bounds.top - 110);
      b.save(); b.globalAlpha = 0.06 + rSil() * 0.08;
      drawSilFish(b, sx, sy, 6 + rSil() * 9, rSil() > 0.5 ? 1 : -1);
      b.restore();
    }

    // Layered reef silhouettes, high at the edges and low in the middle
    drawReef(b, rng(21), 'rgba(6,53,66,0.62)', Math.min(95, H * 0.12), floorY + 8);
    drawReef(b, rng(57), 'rgba(3,31,44,0.84)', Math.min(140, H * 0.17), floorY + 16);

    // Seabed
    const sg = b.createLinearGradient(0, floorY - 8, 0, H);
    sg.addColorStop(0, '#a6b183'); sg.addColorStop(0.16, '#829b7c');
    sg.addColorStop(0.48, '#47716d'); sg.addColorStop(1, '#0c3441');
    b.beginPath(); b.moveTo(0, floorY + 26);
    for (let x = 0; x <= W + 20; x += 18) b.lineTo(x, sandLine(x, floorY));
    b.lineTo(W, H + 5); b.lineTo(0, H + 5); b.closePath();
    b.fillStyle = sg; b.fill();

    // Sand rim light
    b.beginPath();
    for (let x = 0; x <= W + 20; x += 18) { const y = sandLine(x, floorY); if (x === 0) b.moveTo(x, y); else b.lineTo(x, y); }
    b.strokeStyle = 'rgba(229,244,196,0.28)'; b.lineWidth = 2.2; b.stroke();

    // Sand ripples
    b.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      const yy = floorY + 24 + i * ((H - floorY - 26) / 11) + r() * 7;
      const x0 = r() * W * 0.6, len = W * (0.14 + r() * 0.26);
      b.strokeStyle = i % 2 ? 'rgba(240,255,220,0.08)' : 'rgba(4,32,44,0.14)';
      b.lineWidth = 1.6;
      b.beginPath(); b.moveTo(x0, yy); b.quadraticCurveTo(x0 + len / 2, yy - 4 - r() * 5, Math.min(W + 10, x0 + len), yy); b.stroke();
    }
    // Pebbles and shell-like specks
    for (let i = 0; i < 90; i++) {
      const px = r() * W, py = floorY + 8 + r() * (H - floorY);
      b.fillStyle = r() > 0.5 ? 'rgba(255,245,205,0.12)' : 'rgba(0,25,35,0.18)';
      b.beginPath(); b.arc(px, py, 0.8 + r() * 1.9, 0, TAU); b.fill();
    }

    // Foreground rocks and coral at the edges
    drawStaticRock(b, rng(70), -W * 0.005, floorY + 34, 120, Math.min(105, H * 0.16));
    drawStaticRock(b, rng(91), W + W * 0.005, floorY + 36, 135, Math.min(120, H * 0.18));
    drawStaticRock(b, rng(13), W * 0.09, floorY + 46, 56, 36);
    drawStaticRock(b, rng(44), W * 0.91, floorY + 44, 64, 40);
    drawCoralFan(b, rng(301), 34, floorY + 26, clamp(W / 1100, 0.7, 1.12), '#145f5e', 3);
    drawCoralFan(b, rng(302), W - 38, floorY + 28, clamp(W / 1050, 0.72, 1.16), '#17635d', 3);
    drawCoralFan(b, rng(303), 82, floorY + 38, 0.62, '#a3564b', 2);
    drawCoralFan(b, rng(304), W - 86, floorY + 40, 0.6, '#9a5048', 2);
    if (W > 820) {
      drawCoralFan(b, rng(305), W * 0.135, floorY + 42, 0.52, '#1a6f67', 2);
      drawCoralFan(b, rng(306), W * 0.865, floorY + 44, 0.5, '#175d63', 2);
    }
  }

  function makeAmbientBubble(initial) {
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : H + 10 + Math.random() * 40,
      r: 1.4 + Math.pow(Math.random(), 2) * 5.6,
      vy: 14 + Math.random() * 32,
      vx: (Math.random() - 0.5) * 10,
      wob: Math.random() * TAU,
      alpha: 0.16 + Math.random() * 0.32,
    };
  }

  function initAmbient() {
    if (W < 2 || H < 2) { ambient = { bubbles: [], plankton: [], kelp: [] }; return; }
    const area = W * H;
    const nb = Math.round(clamp(area / 28000, 14, 44));
    ambient.bubbles = Array.from({ length: nb }, () => makeAmbientBubble(true));
    const np = Math.round(clamp(area / 20000, 22, 70));
    ambient.plankton = Array.from({ length: np }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: 0.7 + Math.random() * 1.5,
      alpha: 0.07 + Math.random() * 0.26, drift: 4 + Math.random() * 12, phase: Math.random() * TAU,
    }));
    const nk = Math.round(clamp(W / 95, 6, 18));
    ambient.kelp = Array.from({ length: nk }, (_, i) => {
      const x = i < nk * 0.42 ? Math.random() * W * 0.17 : i < nk * 0.84 ? W - Math.random() * W * 0.17 : lerp(W * 0.22, W * 0.78, Math.random());
      const colors = ['#0f5a56', '#13695f', '#0c4c4d', '#18766a'];
      return {
        x, height: rand(54, Math.min(175, Math.max(70, H * 0.28))), width: rand(4, 8),
        sway: rand(10, 25), speed: rand(0.7, 1.3), phase: Math.random() * TAU,
        color: colors[Math.floor(Math.random() * colors.length)], leaves: Math.random() > 0.3,
      };
    });
  }

  function updateAmbient(dt) {
    for (const b of ambient.bubbles) {
      b.y -= b.vy * dt;
      b.x += (b.vx + Math.sin(clock * 1.3 + b.wob) * 7) * dt;
      if (b.y < -24 || b.x < -30 || b.x > W + 30) {
        const fresh = makeAmbientBubble(false);
        fresh.x = Math.random() * W; b.y = H + 12 + Math.random() * 30;
        b.x = fresh.x; b.vy = fresh.vy; b.vx = fresh.vx; b.r = fresh.r; b.alpha = fresh.alpha; b.wob = fresh.wob;
      }
    }
    for (const p of ambient.plankton) {
      p.x -= p.drift * dt;
      p.y += Math.sin(clock * 0.6 + p.phase) * 4 * dt;
      if (p.x < -6) { p.x = W + 6; p.y = Math.random() * H; }
      if (p.y < -6) p.y = H + 6; else if (p.y > H + 6) p.y = -6;
    }
  }

  /* =========================================================
     SPAWNING
     ========================================================= */
  const FISH_PALETTES = [
    { light: '#ffd17a', mid: '#ff9a3c', dark: '#e05a2b', fin: '#ffb04a', stripe: '#ffe6b0' },
    { light: '#a8fff1', mid: '#35d7d0', dark: '#118b9c', fin: '#55ece0', stripe: '#dcfff9' },
    { light: '#ffc1e1', mid: '#ff78ac', dark: '#c33d7c', fin: '#ff9bc5', stripe: '#ffe0ef' },
    { light: '#fff3a1', mid: '#ffd34e', dark: '#d48a1e', fin: '#ffdc6e', stripe: '#fff6c9' },
  ];
  const GOLD_PALETTE = { light: '#fff7c2', mid: '#ffd24d', dark: '#da8a14', fin: '#ffbe2e', stripe: '#fffbe0' };

  function randomWaterPoint(minDistPlayer, padX = 50, padTop = 26, padBottom = 32) {
    const left = bounds.left + padX, right = bounds.right - padX;
    const top = bounds.top + padTop, bottom = floorY - padBottom;
    for (let i = 0; i < 24; i++) {
      const x = rand(Math.min(left, right), Math.max(left, right));
      const y = rand(Math.min(top, Math.max(top, bottom)), Math.max(top, bottom));
      if (!minDistPlayer || dist(x, y, player.x, player.y) > minDistPlayer) return { x, y };
    }
    return { x: lerp(left, right, 0.5), y: lerp(top, bottom, 0.5) };
  }

  function spawnFish(golden, initial = false) {
    const type = golden ? 'golden' : 'fish';
    const pos = randomWaterPoint(initial ? 150 : 190, 46, 26, 34);
    const angle = rand(0, TAU);
    const paletteIdx = randInt(0, FISH_PALETTES.length - 1);
    fish.push({
      type, x: pos.x, y: pos.y, angle, wanderAngle: angle, wanderTimer: rand(0.5, 1.6),
      speed: golden ? rand(118, 136) : rand(58, 92), r: golden ? 14 : 15,
      size: golden ? rand(0.95, 1.08) : rand(0.9, 1.24), age: 0, phase: rand(0, TAU),
      fleeing: false, palette: golden ? GOLD_PALETTE : FISH_PALETTES[paletteIdx],
    });
    if (!initial) {
      particles.push({ kind: 'ring', x: pos.x, y: pos.y, r: 8, vr: 90, age: 0, life: 0.45, color: golden ? '#ffd166' : '#8ff8e6', lw: 2 });
    }
  }

  function spawnCrab(initial = false) {
    const minX = crabMinX(), maxX = crabMaxX();
    let x = rand(minX, Math.max(minX, maxX));
    for (let i = 0; i < 15; i++) { x = rand(minX, Math.max(minX, maxX)); if (initial || dist(x, floorY, player.x, player.y) > 170) break; }
    const dir = Math.random() > 0.5 ? 1 : -1;
    crabs.push({
      x, yOffset: rand(8, 16), dir, speed: rand(25, 39), r: 22,
      size: rand(0.92, 1.08), age: 0, legPhase: rand(0, TAU), alert: false, y: floorY + 12,
    });
  }

  function spawnHazard(initial = false) {
    const pos = randomWaterPoint(initial ? 190 : 205, 54, 46, 66);
    const type = hazards.length % 2 === 0 ? 'mine' : 'jelly';
    const h = {
      type, x: pos.x, y: pos.y, r: 24, age: initial ? 2 : 0, phase: rand(0, TAU), hitCooldown: 0,
      rot: rand(0, TAU), vx: 0, vy: 0,
    };
    if (type === 'mine') {
      h.vx = (Math.random() > 0.5 ? 1 : -1) * rand(24, 40);
      h.vy = (Math.random() > 0.5 ? 1 : -1) * rand(6, 13);
    } else {
      h.vx = rand(-13, 13);
      h.vy = -rand(22, 34);
    }
    hazards.push(h);
    if (!initial) particles.push({ kind: 'ring', x: pos.x, y: pos.y, r: 10, vr: 100, age: 0, life: 0.5, color: type === 'mine' ? '#ff765c' : '#e08cff', lw: 2 });
  }
