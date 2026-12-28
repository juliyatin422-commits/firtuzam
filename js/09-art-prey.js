'use strict';

  /* =========================================================
     DRAWING — PREY
     ========================================================= */
  function drawFish(f) {
    const grow = f.age < 0.45 ? 0.55 + 0.45 * (f.age / 0.45) : 1;
    const pal = f.palette;
    ctx.save();
    ctx.globalAlpha = f.age < 0.4 ? clamp(f.age / 0.4, 0.2, 1) : 1;
    ctx.translate(f.x, f.y);
    ctx.rotate(f.angle);
    ctx.scale(f.size * grow, f.size * grow);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const OUT = '#072633';

    if (f.type === 'golden') {
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
      halo.addColorStop(0, 'rgba(255,214,90,0.34)'); halo.addColorStop(1, 'rgba(255,214,90,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill();
    }

    const wag = Math.sin(clock * 11 + f.phase) * (f.fleeing ? 0.6 : 0.38);
    // Tail
    ctx.save();
    ctx.translate(-13, 0);
    ctx.rotate(wag);
    ctx.fillStyle = pal.fin;
    ctx.beginPath();
    ctx.moveTo(2, 0); ctx.lineTo(-11, -9.5); ctx.quadraticCurveTo(-7.5, 0, -11, 9.5); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    // Dorsal fin
    ctx.fillStyle = pal.dark;
    ctx.beginPath();
    ctx.moveTo(-5, -8.5); ctx.quadraticCurveTo(1, -18, 9, -8); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();

    // Body
    const fg = ctx.createLinearGradient(0, -11, 0, 11);
    fg.addColorStop(0, pal.light); fg.addColorStop(0.5, pal.mid); fg.addColorStop(1, pal.dark);
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.bezierCurveTo(-9, -11, 7, -12, 19, 0);
    ctx.bezierCurveTo(7, 11, -9, 10, -16, 0);
    ctx.closePath();
    ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();

    // Stripes
    ctx.strokeStyle = pal.stripe; ctx.lineWidth = 1.8; ctx.globalAlpha *= 0.8;
    ctx.beginPath(); ctx.moveTo(-4, -8); ctx.quadraticCurveTo(-1, 0, -4, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -8.5); ctx.quadraticCurveTo(6, 0, 3, 8.5); ctx.stroke();
    ctx.globalAlpha = f.age < 0.4 ? clamp(f.age / 0.4, 0.2, 1) : 1;

    // Side fin
    ctx.fillStyle = pal.fin;
    ctx.beginPath(); ctx.moveTo(1, 1.5); ctx.quadraticCurveTo(-2, 9, 6, 5); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();

    // Eye
    ctx.beginPath(); ctx.arc(10, -2.8, 3.3, 0, TAU); ctx.fillStyle = '#fffdf2'; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(11, -2.8, 1.65, 0, TAU); ctx.fillStyle = '#071c26'; ctx.fill();
    // Mouth
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(17.5, 1.5); ctx.lineTo(14.5, 2.6); ctx.stroke();
    // Belly shine
    ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(2, -8.5, 8, -6.5); ctx.stroke();

    // Spawn shimmer
    if (f.age < 0.55) {
      ctx.strokeStyle = `rgba(190,255,240,${(0.5 * (1 - f.age / 0.55)).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 22 + f.age * 24, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  function drawCrab(c) {
    const grow = c.age < 0.4 ? 0.55 + 0.45 * (c.age / 0.4) : 1;
    const s = c.size * grow;
    const walk = Math.sin(c.legPhase);
    const snap = Math.sin(c.legPhase * 1.3) * (c.alert ? 0.46 : 0.24);
    ctx.save();
    ctx.globalAlpha = c.age < 0.35 ? clamp(c.age / 0.35, 0.2, 1) : 1;
    ctx.translate(c.x, c.y);
    ctx.scale(s, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const OUT = '#07212b';

    // Shadow
    ctx.fillStyle = 'rgba(0,12,18,0.28)';
    ctx.beginPath(); ctx.ellipse(0, 11, 24, 7, 0, 0, TAU); ctx.fill();

    // Legs
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const sy = -4 + i * 5;
        const kx = side * (19 + i * 2.2), ky = sy + (i - 1) * 2.8 + walk * (i % 2 ? 1 : -1) * 2.2;
        const tx = side * (28 + i * 1.6), ty = ky + 8.5;
        ctx.beginPath(); ctx.moveTo(side * 12, sy); ctx.lineTo(kx, ky); ctx.lineTo(tx, ty);
        ctx.strokeStyle = OUT; ctx.lineWidth = 4.6; ctx.stroke();
        ctx.strokeStyle = '#d86046'; ctx.lineWidth = 2.5; ctx.stroke();
      }
    }
    // Arms
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 12, -4); ctx.lineTo(side * 22, -9);
      ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = '#ee6b47'; ctx.lineWidth = 3.2; ctx.stroke();
    }

    // Claws
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 25, -10);
      ctx.rotate(side * 0.22 + side * snap * 0.42);
      ctx.scale(side, 1);
      const cg = ctx.createLinearGradient(-4, -9, 10, 9);
      cg.addColorStop(0, '#ff9c69'); cg.addColorStop(0.55, '#ef6443'); cg.addColorStop(1, '#b63b30');
      ctx.beginPath();
      ctx.moveTo(-5, 1);
      ctx.quadraticCurveTo(1, -10, 11, -8.5);
      ctx.quadraticCurveTo(16, -5, 10, -1.8);
      ctx.lineTo(5, -0.4);
      ctx.lineTo(11, 2);
      ctx.quadraticCurveTo(16, 5.5, 10, 9);
      ctx.quadraticCurveTo(2, 10.5, -5, 3);
      ctx.closePath();
      ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.3; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,225,190,0.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.quadraticCurveTo(5, -8, 9, -6.2); ctx.stroke();
      ctx.restore();
    }

    // Shell body
    const cg = ctx.createLinearGradient(-12, -14, 10, 15);
    cg.addColorStop(0, '#ffb179'); cg.addColorStop(0.42, '#f36d47'); cg.addColorStop(1, '#b2372d');
    ctx.beginPath(); ctx.ellipse(0, 1, 18.5, 12.5, 0, 0, TAU);
    ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
    // Shell markings
    ctx.fillStyle = 'rgba(128,35,30,0.38)';
    for (const [px, py, pr] of [[-7, 1, 2.2], [1, 4, 2.6], [7, 0, 1.9], [-1, -4, 1.5]]) {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,226,190,0.52)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-4, -5, 8, 3.2, -0.3, 0, Math.PI); ctx.stroke();

    // Eyes on stalks
    for (const side of [-1, 1]) {
      const ex = side * 6.5, ey = -17 + walk * 0.6;
      ctx.beginPath(); ctx.moveTo(side * 5.5, -9); ctx.lineTo(ex, ey);
      ctx.strokeStyle = OUT; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.strokeStyle = '#f17b54'; ctx.lineWidth = 1.7; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, 3.7, 0, TAU); ctx.fillStyle = '#fffdf2'; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex + side * 0.7, ey + 0.3, 1.8, 0, TAU); ctx.fillStyle = '#071c26'; ctx.fill();
    }
    // Tiny mouth
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-4, 8); ctx.quadraticCurveTo(0, 10.5, 4, 8); ctx.stroke();

    if (c.alert) {
      ctx.fillStyle = '#fff1a8';
      ctx.font = '900 13px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', 0, -27);
    }
    ctx.restore();
  }

  /* =========================================================
     DRAWING — HAZARDS
     ========================================================= */
  function drawMine(h) {
    const pulse = 0.5 + 0.5 * Math.sin(clock * 6 + h.phase);
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.globalAlpha = h.age < 0.9 ? clamp(h.age / 0.9, 0.15, 1) : 1;

    const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 55);
    halo.addColorStop(0, `rgba(255,74,52,${(0.15 + 0.09 * pulse).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(255,74,52,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 55, 0, TAU); ctx.fill();

    ctx.rotate(h.rot);
    // Spikes
    const sg = ctx.createLinearGradient(-40, -40, 40, 40);
    sg.addColorStop(0, '#6d8a90'); sg.addColorStop(0.5, '#294b59'); sg.addColorStop(1, '#0c2734');
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU;
      const long = i % 2 === 0;
      const r1 = 21, r2 = long ? 43 : 36;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.17) * r1, Math.sin(a - 0.17) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.lineTo(Math.cos(a + 0.17) * r1, Math.sin(a + 0.17) * r1);
      ctx.closePath();
      ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#041822'; ctx.lineWidth = 2; ctx.stroke();
    }
    // Body
    const mg = ctx.createRadialGradient(-8, -9, 2, 0, 0, 27);
    mg.addColorStop(0, '#8ba7ad'); mg.addColorStop(0.38, '#486a76'); mg.addColorStop(1, '#0d2937');
    ctx.beginPath(); ctx.arc(0, 0, 23.5, 0, TAU);
    ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = '#041822'; ctx.lineWidth = 2.8; ctx.stroke();
    // Metal band
    ctx.strokeStyle = 'rgba(8,36,48,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 16, 0.3, 2.3); ctx.stroke();
    ctx.strokeStyle = 'rgba(215,245,235,0.3)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 17.5, Math.PI * 1.08, Math.PI * 1.44); ctx.stroke();
    // Bolts
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.3;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 13.2, Math.sin(a) * 13.2, 1.9, 0, TAU);
      ctx.fillStyle = '#b9cfc9'; ctx.fill();
      ctx.strokeStyle = 'rgba(5,28,38,0.9)'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.rotate(-h.rot);
    // Warning lamp
    ctx.save();
    ctx.shadowColor = '#ff4b2e'; ctx.shadowBlur = 12 + 12 * pulse;
    ctx.beginPath(); ctx.arc(0, 0, 5.4 + pulse * 0.8, 0, TAU); ctx.fillStyle = '#ff5a3c'; ctx.fill();
    ctx.beginPath(); ctx.arc(-1.2, -1.2, 1.9, 0, TAU); ctx.fillStyle = '#ffe1bd'; ctx.fill();
    ctx.restore();

    // Danger tick marks while blinking
    ctx.strokeStyle = `rgba(255,110,80,${(0.3 + 0.5 * pulse).toFixed(3)})`;
    ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 49, Math.sin(a) * 49);
      ctx.lineTo(Math.cos(a) * 54, Math.sin(a) * 54);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawJelly(h) {
    const t = clock, pulse = 0.5 + 0.5 * Math.sin(t * 2.7 + h.phase);
    const sway = Math.sin(t * 1.5 + h.phase) * 6;
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.globalAlpha = h.age < 0.9 ? clamp(h.age / 0.9, 0.15, 1) : 1;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    const halo = ctx.createRadialGradient(0, -2, 4, 0, 0, 58);
    halo.addColorStop(0, `rgba(211,106,255,${(0.16 + 0.07 * pulse).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(211,106,255,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 58, 0, TAU); ctx.fill();

    // Trailing tentacles
    for (let i = 0; i < 5; i++) {
      const bx = -11 + i * 5.5;
      const len = 32 + (i % 2) * 11 + 4 * pulse;
      const wob = Math.sin(t * 2.3 + h.phase + i * 0.9) * 7;
      ctx.beginPath();
      ctx.moveTo(bx, 3);
      ctx.bezierCurveTo(bx - wob * 0.6, 13, bx + wob, 22, bx + sway * 0.3 + wob, 3 + len);
      ctx.strokeStyle = 'rgba(80,30,126,0.7)'; ctx.lineWidth = 4.4; ctx.stroke();
      ctx.strokeStyle = h.hitCooldown > 0 ? 'rgba(255,150,170,0.9)' : 'rgba(255,176,240,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
    }
    // Oral arms (ribbons)
    for (const off of [-5, 4]) {
      const wob = Math.sin(t * 2 + h.phase + off) * 5;
      ctx.beginPath();
      ctx.moveTo(off, 5);
      ctx.bezierCurveTo(off - 5 + wob, 14, off + 5 - wob, 20, off + wob, 27);
      ctx.strokeStyle = 'rgba(255,205,250,0.72)'; ctx.lineWidth = 4.4; ctx.stroke();
    }

    // Bell
    ctx.save();
    ctx.scale(1 + 0.035 * (1 - pulse), 1 + 0.075 * pulse);
    const g = ctx.createLinearGradient(0, -32, 0, 12);
    g.addColorStop(0, '#ffd8f8'); g.addColorStop(0.4, '#e774ee'); g.addColorStop(1, '#7c3bc2');
    const path = new Path2D();
    path.moveTo(-25, 5);
    path.bezierCurveTo(-28, -15, -17, -31, 0, -32);
    path.bezierCurveTo(17, -31, 28, -15, 25, 5);
    path.quadraticCurveTo(19, 12, 11, 6);
    path.quadraticCurveTo(4, 13, -3, 6);
    path.quadraticCurveTo(-11, 12, -18, 6);
    path.quadraticCurveTo(-22, 9, -25, 5);
    path.closePath();
    ctx.save();
    ctx.shadowColor = 'rgba(218,110,255,0.7)'; ctx.shadowBlur = 18;
    ctx.fillStyle = g; ctx.fill(path);
    ctx.restore();
    ctx.strokeStyle = '#2b104d'; ctx.lineWidth = 2.3; ctx.stroke(path);
    // Inner glow & spots
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.ellipse(-8, -16, 9, 8, -0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,150,236,0.4)';
    for (const [px, py, pr] of [[7, -13, 4.2], [-2, -5, 3.2], [13, -4, 2.6]]) {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,240,255,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-4, -14, 19, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawHazard(h) {
    if (h.type === 'mine') drawMine(h); else drawJelly(h);
  }
