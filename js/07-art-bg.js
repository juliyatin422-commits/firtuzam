'use strict';

  /* =========================================================
     DRAWING — BACKGROUND LIFE
     ========================================================= */
  function drawRays(t) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) {
      const phase = t * 0.05 + i * 1.31;
      const topX = W * (i + 0.5) / 6 + Math.sin(phase) * W * 0.055;
      const halfTop = W * (0.015 + (i % 3) * 0.006);
      const bottomX = topX + W * 0.08 + Math.sin(phase * 0.7 + i) * W * 0.07;
      const halfBottom = W * (0.07 + ((i * 7) % 4) * 0.018);
      const g = ctx.createLinearGradient(0, 0, 0, floorY + 70);
      g.addColorStop(0, 'rgba(125,255,229,0.17)');
      g.addColorStop(0.55, 'rgba(85,224,210,0.055)');
      g.addColorStop(1, 'rgba(70,200,200,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(topX - halfTop, 0); ctx.lineTo(topX + halfTop, 0);
      ctx.lineTo(bottomX + halfBottom, floorY + 70); ctx.lineTo(bottomX - halfBottom, floorY + 70);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawAmbientLife(t) {
    // Plankton
    for (const p of ambient.plankton) {
      const a = p.alpha * (0.62 + 0.38 * Math.sin(t * 1.5 + p.phase));
      ctx.fillStyle = `rgba(190,250,236,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    }
    // Bubbles (behind creatures)
    ctx.save();
    ctx.lineWidth = 1.25;
    for (const b of ambient.bubbles) {
      ctx.strokeStyle = `rgba(185,250,242,${b.alpha.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke();
      ctx.fillStyle = `rgba(210,255,250,${(b.alpha * 0.35).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.7, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${(b.alpha * 0.85).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.34, Math.max(0.7, b.r * 0.2), 0, TAU); ctx.fill();
    }
    ctx.restore();
    // Seaweed
    for (const k of ambient.kelp) {
      const h = k.height;
      const sway = Math.sin(t * k.speed + k.phase) * k.sway + Math.sin(t * 0.37 + k.phase * 1.7) * k.sway * 0.4;
      const y0 = floorY + 12, x = k.x;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = k.color; ctx.lineWidth = k.width;
      ctx.beginPath(); ctx.moveTo(x, y0);
      ctx.bezierCurveTo(x + sway * 0.35, y0 - h * 0.35, x - sway * 0.35, y0 - h * 0.7, x + sway, y0 - h);
      ctx.stroke();
      if (k.leaves) {
        ctx.fillStyle = k.color;
        for (let j = 0; j < 3; j++) {
          const tt = (j + 1) / 4;
          ctx.beginPath();
          ctx.ellipse(x + sway * tt * tt + (j % 2 ? 1 : -1) * k.width * 0.95, y0 - h * tt, k.width * 1.55, k.width * 0.55, j % 2 ? -0.55 : 0.55, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }
