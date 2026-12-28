'use strict';

  /* =========================================================
     DRAWING — SHARK
     ========================================================= */
  function tooth(tx, ty, dir, size) {
    ctx.beginPath();
    ctx.moveTo(tx - size * 0.44, ty);
    ctx.lineTo(tx + size * 0.44, ty);
    ctx.lineTo(tx + size * 0.06, ty + dir * size);
    ctx.closePath();
    ctx.fillStyle = '#f6f0d4'; ctx.fill();
    ctx.strokeStyle = '#3c3a2d'; ctx.lineWidth = 1; ctx.stroke();
  }

  function drawPlayer(t) {
    const p = player, sc = modelScale();
    const open = clamp(p.mouthOpen, 0, 1);
    const lip = open * 15;

    ctx.save();
    if (p.invuln > 0 && Math.floor(p.invuln * 16) % 2 === 0) ctx.globalAlpha = 0.46;

    // Dash aura
    if (p.dash > 0) {
      const aura = ctx.createRadialGradient(p.x, p.y, 5 * sc, p.x, p.y, 106 * sc);
      aura.addColorStop(0, 'rgba(199,255,63,0.34)');
      aura.addColorStop(0.55, 'rgba(80,240,200,0.12)');
      aura.addColorStop(1, 'rgba(80,240,200,0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(p.x, p.y, 106 * sc, 0, TAU); ctx.fill();
    }

    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.scale(sc, sc);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const OUT = '#072633';

    // Soft body shadow on the water
    ctx.fillStyle = 'rgba(0,10,16,0.23)';
    ctx.beginPath(); ctx.ellipse(-8, 13, 70, 27, 0, 0, TAU); ctx.fill();

    // ---- Tail (swings around the tail root)
    ctx.save();
    ctx.translate(-42, 0);
    ctx.rotate(Math.sin(p.swim) * 0.27 + (p.dash > 0 ? 0.1 : 0));
    const tg = ctx.createLinearGradient(-46, -34, 6, 30);
    tg.addColorStop(0, '#3c6e7c'); tg.addColorStop(0.45, '#6e9999'); tg.addColorStop(1, '#9db9a8');
    ctx.beginPath();
    ctx.moveTo(5, -7);
    ctx.bezierCurveTo(-13, -10, -27, -25, -46, -35);
    ctx.bezierCurveTo(-36, -18, -32, -8, -23, 0);
    ctx.bezierCurveTo(-33, 12, -38, 26, -43, 37);
    ctx.bezierCurveTo(-24, 29, -8, 13, 7, 8);
    ctx.closePath();
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(8,39,52,0.42)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-31, -19); ctx.moveTo(-2, 2); ctx.lineTo(-31, 20); ctx.stroke();
    ctx.restore();

    // ---- Dorsal fin
    const dfg = ctx.createLinearGradient(0, -68, 26, -22);
    dfg.addColorStop(0, '#b9d3c1'); dfg.addColorStop(0.45, '#6c9999'); dfg.addColorStop(1, '#315e6e');
    ctx.beginPath();
    ctx.moveTo(-15, -24);
    ctx.bezierCurveTo(-9, -47, -3, -61, 11, -68);
    ctx.bezierCurveTo(15, -53, 22, -38, 36, -24);
    ctx.closePath();
    ctx.fillStyle = dfg; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(8,39,52,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(3, -31); ctx.lineTo(10, -54); ctx.stroke();
    ctx.fillStyle = 'rgba(190,240,70,0.8)';
    ctx.beginPath(); ctx.moveTo(11, -66); ctx.lineTo(17, -50); ctx.lineTo(13, -51); ctx.closePath(); ctx.fill();

    // ---- Main body
    const bg = ctx.createLinearGradient(0, -36, 0, 38);
    bg.addColorStop(0, '#e3ebcd'); bg.addColorStop(0.34, '#b4ccb3');
    bg.addColorStop(0.68, '#73a09a'); bg.addColorStop(1, '#3f6a73');
    ctx.beginPath();
    ctx.moveTo(72, 4);
    ctx.bezierCurveTo(64, -14, 44, -30, 18, -33);
    ctx.bezierCurveTo(-6, -36, -36, -24, -50, -5);
    ctx.bezierCurveTo(-38, 8, -20, 26, 10, 33);
    ctx.bezierCurveTo(34, 37, 56, 29, 68, 16);
    ctx.closePath();
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();

    // Belly armor plates / scratches
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(72, 4);
    ctx.bezierCurveTo(64, -14, 44, -30, 18, -33);
    ctx.bezierCurveTo(-6, -36, -36, -24, -50, -5);
    ctx.bezierCurveTo(-38, 8, -20, 26, 10, 33);
    ctx.bezierCurveTo(34, 37, 56, 29, 68, 16);
    ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(9,46,58,0.36)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-24, 17); ctx.quadraticCurveTo(-6, 21, 12, 19); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, 26); ctx.quadraticCurveTo(10, 29, 28, 25); ctx.stroke();
    ctx.strokeStyle = 'rgba(10,45,55,0.28)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(30, 23); ctx.lineTo(35, 19); ctx.moveTo(38, 25); ctx.lineTo(44, 21); ctx.moveTo(44, 18); ctx.lineTo(48, 15); ctx.stroke();
    ctx.restore();

    // ---- Top armor plate
    const ag = ctx.createLinearGradient(26, -35, 44, 10);
    ag.addColorStop(0, '#c1dacb'); ag.addColorStop(0.25, '#83aba6');
    ag.addColorStop(0.58, '#4c7d86'); ag.addColorStop(1, '#2a5366');
    ctx.beginPath();
    ctx.moveTo(72, 2);
    ctx.bezierCurveTo(62, -16, 42, -32, 18, -34);
    ctx.bezierCurveTo(2, -35, -14, -31, -31, -24);
    ctx.lineTo(-20, -14); ctx.lineTo(-8, -11); ctx.lineTo(7, -6);
    ctx.lineTo(23, 0); ctx.lineTo(43, 8); ctx.lineTo(61, 11);
    ctx.bezierCurveTo(66, 9, 70, 6, 72, 2);
    ctx.closePath();
    ctx.fillStyle = ag; ctx.fill(); ctx.strokeStyle = '#0a2a36'; ctx.lineWidth = 2.4; ctx.stroke();

    // Plate seams
    ctx.strokeStyle = 'rgba(7,37,50,0.62)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, -33); ctx.lineTo(9, -7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, -32); ctx.lineTo(-9, -11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, -24); ctx.lineTo(-20, -14); ctx.stroke();
    // Plate cool highlight
    ctx.strokeStyle = 'rgba(228,255,245,0.34)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(66, -6); ctx.bezierCurveTo(58, -17, 42, -28, 23, -31); ctx.stroke();
    // Rivets
    const rivets = [[61, 4], [48, 0], [36, -4], [24, -8], [10, -12], [-6, -17], [-22, -21], [54, -18], [40, -26], [25, -31]];
    for (const [rx, ry] of rivets) {
      ctx.beginPath(); ctx.arc(rx, ry, 2.05, 0, TAU);
      ctx.fillStyle = '#d6e7d8'; ctx.fill();
      ctx.strokeStyle = 'rgba(12,44,55,0.9)'; ctx.lineWidth = 1; ctx.stroke();
    }

    // Green back spikes
    for (const [sx, sy, sh] of [[-39, -21, 9], [-26, -27, 10], [-13, -31, 8]]) {
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy); ctx.lineTo(sx - 1, sy - sh - 4); ctx.lineTo(sx + 7, sy + 2);
      ctx.closePath();
      ctx.fillStyle = '#bbef43'; ctx.fill();
      ctx.strokeStyle = '#163b23'; ctx.lineWidth = 1.8; ctx.stroke();
    }

    // ---- Gill slits
    ctx.strokeStyle = 'rgba(7,37,50,0.7)'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      const gx = 16 - i * 6;
      ctx.beginPath(); ctx.moveTo(gx, -3); ctx.quadraticCurveTo(gx - 5, 5, gx, 13); ctx.stroke();
    }

    // ---- Pectoral fin (front)
    const pfg = ctx.createLinearGradient(38, 20, 4, 54);
    pfg.addColorStop(0, '#7faaa1'); pfg.addColorStop(0.55, '#416f79'); pfg.addColorStop(1, '#274f5e');
    ctx.beginPath();
    ctx.moveTo(40, 17);
    ctx.bezierCurveTo(28, 33, 10, 47, -8, 54);
    ctx.bezierCurveTo(9, 57, 34, 45, 49, 22);
    ctx.closePath();
    ctx.fillStyle = pfg; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(215,245,230,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(38, 23); ctx.bezierCurveTo(28, 36, 14, 46, 2, 51); ctx.stroke();
    ctx.beginPath(); ctx.arc(40, 25, 2, 0, TAU); ctx.fillStyle = '#d6e7d8'; ctx.fill();

    // ---- Mouth cavity
    ctx.beginPath();
    ctx.moveTo(71, 6);
    ctx.bezierCurveTo(60, 11, 46, 13, 30, 14);
    ctx.lineTo(29, 23 + lip * 0.4);
    ctx.bezierCurveTo(42, 25 + lip * 0.72, 57, 25 + lip, 68, 18 + lip);
    ctx.closePath();
    const mg = ctx.createLinearGradient(50, 10, 50, 38);
    mg.addColorStop(0, '#1a060b'); mg.addColorStop(0.5, '#3f111b'); mg.addColorStop(1, '#752536');
    ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = '#061c26'; ctx.lineWidth = 2.2; ctx.stroke();

    // Tongue inside the mouth
    ctx.beginPath();
    ctx.moveTo(34, 22 + lip * 0.42);
    ctx.bezierCurveTo(42, 19.5 + lip * 0.55, 53, 20 + lip * 0.8, 62, 18.5 + lip * 0.9);
    ctx.bezierCurveTo(55, 24.5 + lip * 0.92, 44, 25 + lip * 0.67, 34, 22.8 + lip * 0.42);
    ctx.closePath();
    ctx.fillStyle = 'rgba(170,63,84,0.92)'; ctx.fill();

    // Teeth
    for (let i = 0; i < 6; i++) {
      const tt = i / 5, x = lerp(63.5, 35.5, tt), y = lerp(10.4, 14.1, tt);
      tooth(x, y, 1, 8.4 - (i % 2) * 1.3);
    }
    for (let i = 0; i < 5; i++) {
      const tt = i / 4, x = lerp(38, 61.5, tt), y = lerp(24.2 + lip * 0.48, 21.6 + lip * 0.93, tt);
      tooth(x, y, -1, 7.9 - (i % 2) * 1.2);
    }

    // Lower jaw lip
    ctx.beginPath();
    ctx.moveTo(29, 24 + lip * 0.4);
    ctx.bezierCurveTo(42, 26 + lip * 0.78, 57, 26 + lip * 1.02, 69, 19.5 + lip * 1.02);
    ctx.strokeStyle = '#082531'; ctx.lineWidth = 8.5; ctx.stroke();
    ctx.strokeStyle = '#bfd5bb'; ctx.lineWidth = 4.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(245,255,235,0.45)'; ctx.lineWidth = 1.4; ctx.stroke();

    // ---- Eyes (three glowing green eyes, like an armored deep-sea hunter)
    const eyes = [[52, -12, 5.2], [39.5, -17, 4.8], [27.5, -21, 4.3]];
    for (const [ex, ey, er] of eyes) {
      ctx.beginPath(); ctx.arc(ex, ey, er + 2.3, 0, TAU);
      ctx.fillStyle = '#07222d'; ctx.fill();
      ctx.save();
      ctx.shadowColor = '#c8ff3d'; ctx.shadowBlur = 15;
      const eg = ctx.createRadialGradient(ex - 1, ey - 1, 0.5, ex, ey, er);
      eg.addColorStop(0, '#fbffd6'); eg.addColorStop(0.5, '#d4ff4d'); eg.addColorStop(1, '#8edb1f');
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.arc(ex - er * 0.32, ey - er * 0.34, er * 0.28, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#0d3a24'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.stroke();
    }

    // Battle scar on the snout
    ctx.strokeStyle = 'rgba(174,56,52,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(64, -7); ctx.lineTo(68, -2); ctx.moveTo(66, -8); ctx.lineTo(69, -4); ctx.stroke();

    ctx.restore();

    // Invulnerability ring
    if (p.invuln > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(255,140,112,${(0.2 + 0.18 * Math.sin(t * 16)).toFixed(3)})`;
      ctx.lineWidth = 2.5; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.arc(p.x, p.y, 55 * sc + 4, t * 1.5, t * 1.5 + TAU); ctx.stroke();
      ctx.restore();
    }
  }
