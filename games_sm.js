window.CCL = window.CCL || {};

(() => {
  const CCL = window.CCL;
  let activeCv = null;

  CCL.stopCanvas = () => {
    if (CCL._raf) { cancelAnimationFrame(CCL._raf); CCL._raf = null; }
    if (activeCv) {
      activeCv.onpointerdown = null;
      activeCv.onpointermove = null;
      activeCv.onpointerup = null;
      activeCv.onpointercancel = null;
      activeCv.onkeydown = null;
      activeCv = null;
    }
  };

  function prepCanvas(cv, W, H, label) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr;
    cv.height = H * dpr;
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cv.tabIndex = 0;
    cv.setAttribute('aria-label', label);
    cv.style.touchAction = 'none';
    cv.style.webkitUserSelect = 'none';
    cv.style.webkitTouchCallout = 'none';
    activeCv = cv;
    return ctx;
  }

  function pt(e, cv, W, H) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
  }

  // === SCIENCE: ELEMENT DROP (HARDENED SUIKA MERGE PHYSICS) ===
  const ORBS = [
    { n: 'H2O', r: 14, c: '#38BDF8', pts: 10 },
    { n: 'Fizz', r: 20, c: '#22D3EE', pts: 25 },
    { n: 'Foam', r: 27, c: '#F59E0B', pts: 50 },
    { n: 'Volt', r: 35, c: '#A855F7', pts: 90 },
    { n: 'Magma', r: 44, c: '#FF6B00', pts: 150 },
    { n: 'NOVA', r: 53, c: '#10B981', pts: 250 },
  ];

  CCL.mountScienceGame = (cv, onStatus, onMerge, onOverflow) => {
    CCL.stopCanvas();
    const W = 340, H = 320, ctx = prepCanvas(cv, W, H, 'Element Drop Physics Game. Arrow keys aim, Space drops.');
    let aimX = W / 2, nextT = Math.floor(Math.random() * 3), cool = 0, score = 0, over = false, danger = 0, ptrId = null;
    let balls = [];

    function dropAt(x) {
      if (over || cool > 0) return;
      const o = ORBS[nextT], cx = Math.max(28 + o.r, Math.min(W - 28 - o.r, x));
      let spawnY = 40;
      if (balls.some((b) => Math.hypot(b.x - cx, b.y - spawnY) < ORBS[b.tier].r + o.r)) spawnY = 26;
      balls.push({ x: cx, y: spawnY, vx: (Math.random() - 0.5) * 0.3, vy: 1.4, tier: nextT, age: 0, dead: false });
      CCL.playTone('tap');
      nextT = Math.floor(Math.random() * 3);
      cool = 22;
      onStatus(`Score: ${score} • Next: ${ORBS[nextT].n}`);
    }

    cv.onpointerdown = (e) => {
      if (ptrId !== null) return;
      e.preventDefault(); ptrId = e.pointerId;
      try { cv.setPointerCapture(e.pointerId); } catch {}
      aimX = pt(e, cv, W, H).x;
    };
    cv.onpointermove = (e) => { if (e.pointerId === ptrId) { e.preventDefault(); aimX = pt(e, cv, W, H).x; } };
    cv.onpointerup = (e) => { if (e.pointerId === ptrId) { e.preventDefault(); ptrId = null; aimX = pt(e, cv, W, H).x; dropAt(aimX); } };
    cv.onpointercancel = () => { ptrId = null; };
    cv.onkeydown = (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); aimX = Math.max(42, aimX - 18); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); aimX = Math.min(W - 42, aimX + 18); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); dropAt(aimX); }
    };

    function step() {
      if (cool > 0) cool--;
      for (let s = 0; s < 3 && !over; s++) {
        const spawned = [];
        for (const b of balls) {
          if (b.dead) continue;
          b.age++; b.vy += 0.14; b.vx *= 0.992; b.vy *= 0.992;
          b.x += b.vx; b.y += b.vy;
          const r = ORBS[b.tier].r;
          if (b.x - r < 24) { b.x = 24 + r; b.vx = Math.abs(b.vx) * 0.35; }
          if (b.x + r > W - 24) { b.x = W - 24 - r; b.vx = -Math.abs(b.vx) * 0.35; }
          if (b.y + r > H - 14) { b.y = H - 14 - r; b.vy = -Math.abs(b.vy) * 0.22; b.vx *= 0.88; }
        }
        for (let i = 0; i < balls.length; i++) {
          const a = balls[i]; if (a.dead) continue;
          for (let j = i + 1; j < balls.length; j++) {
            const b = balls[j]; if (b.dead) continue;
            const ra = ORBS[a.tier].r, rb = ORBS[b.tier].r, dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy), minD = ra + rb;
            if (dist < minD && dist > 0.001) {
              if (a.tier === b.tier && a.tier < ORBS.length - 1) {
                a.dead = true; b.dead = true;
                const nt = a.tier + 1;
                spawned.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: 0, vy: -1.4, tier: nt, age: 0, dead: false });
                score += ORBS[nt].pts; CCL.playTone('coin');
                onMerge(nt, ORBS[nt].n, score);
                break;
              }
              const nx = dx / dist, ny = dy / dist, ov = (minD - dist) * 0.5;
              a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
              const rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
              if (vn < 0) { const imp = -0.65 * vn; a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny; }
            }
          }
        }
        if (spawned.length) balls = balls.filter((x) => !x.dead).concat(spawned);
      }
      const high = balls.some((b) => b.age > 65 && b.y - ORBS[b.tier].r < 78) || balls.length >= 65;
      if (high) { danger++; if (danger > 110 && !over) { over = true; CCL.playTone('fail'); onOverflow(score); } }
      else danger = Math.max(0, danger - 2);

      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = '#00E5FF'; ctx.lineWidth = 3; ctx.strokeRect(22, 62, W - 44, H - 74);
      ctx.setLineDash([5, 5]); ctx.strokeStyle = danger > 0 ? '#FF4500' : '#475569';
      ctx.beginPath(); ctx.moveTo(24, 78); ctx.lineTo(W - 24, 78); ctx.stroke(); ctx.setLineDash([]);
      if (danger > 0 && !over) { ctx.fillStyle = '#FF4500'; ctx.fillRect(24, 62, ((W - 48) * danger) / 110, 4); }
      if (!over && cool === 0) {
        const no = ORBS[nextT], cx = Math.max(28 + no.r, Math.min(W - 28 - no.r, aimX));
        ctx.fillStyle = no.c; ctx.beginPath(); ctx.arc(cx, 38, no.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#090d12'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(no.n, cx, 41);
      }
      for (const b of balls) {
        const o = ORBS[b.tier];
        ctx.fillStyle = o.c; ctx.beginPath(); ctx.arc(b.x, b.y, o.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#090d12'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(o.n, b.x, b.y + 3);
      }
      if (over) {
        ctx.fillStyle = 'rgba(13,17,23,0.82)'; ctx.fillRect(40, 115, W - 80, 90);
        ctx.strokeStyle = '#FF6B00'; ctx.lineWidth = 2; ctx.strokeRect(40, 115, W - 80, 90);
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('BEAKER OVERFLOW!', W / 2, 152);
        ctx.fillStyle = '#00E5FF'; ctx.font = 'bold 12px sans-serif'; ctx.fillText(`Final Score: ${score} • Tap Restart`, W / 2, 178);
        return;
      }
      CCL._raf = requestAnimationFrame(step);
    }
    onStatus(`Tap beaker to drop & merge! Score: 0`);
    CCL._raf = requestAnimationFrame(step);
  };

  // === MATH: CHAOS SLINGSHOT (REAL BLOCK STACKING + SUB-STEPPED IMPACTS) ===
  CCL.mountMathGame = (cv, lvl, onStatus, onWin, onFail) => {
    CCL.stopCanvas();
    const W = 340, H = 320, GND = 302, AX = 64, AY = 240;
    const ctx = prepCanvas(cv, W, H, 'Chaos Slingshot Game. Pull back to aim, or use arrows + Space.');
    let shots = 3, drag = false, px = AX - 25, py = AY + 15, ball = null, ended = false, settle = 0, ptrId = null;
    const bx = lvl === 1 ? 228 : (lvl === 2 ? 245 : (lvl === 3 ? 255 : 215 + Math.floor(Math.random() * 50)));
    const blocks = [
      { x: bx, y: GND - 34, w: 18, h: 34, vx: 0, vy: 0, t: false },
      { x: bx + 42, y: GND - 34, w: 18, h: 34, vx: 0, vy: 0, t: false },
      { x: bx - 4, y: GND - 48, w: 68, h: 14, vx: 0, vy: 0, t: false },
      { x: bx + 19, y: GND - 70, w: 22, h: 22, vx: 0, vy: 0, t: true },
    ];
    if (lvl >= 2) blocks.push({ x: bx + 19, y: GND - 92, w: 22, h: 22, vx: 0, vy: 0, t: true });
    if (lvl >= 3) blocks.push({ x: bx - 34, y: GND - 46, w: 16, h: 46, vx: 0, vy: 0, t: false });

    function fire(fx, fy) {
      if (ball || shots <= 0 || ended) return;
      const dx = AX - fx, dy = AY - fy;
      if (Math.hypot(dx, dy) > 10) {
        shots--; ball = { x: AX, y: AY, vx: dx * 0.22, vy: dy * 0.22, r: 9, roll: 0 };
        settle = 0; CCL.playTone('tap');
        onStatus(`Shot fired! Shots left: ${shots}`);
      }
    }

    cv.onpointerdown = (e) => {
      if (ball || shots <= 0 || ended || ptrId !== null) return;
      const p = pt(e, cv, W, H);
      if (Math.hypot(p.x - AX, p.y - AY) < 52) {
        e.preventDefault(); ptrId = e.pointerId; drag = true;
        try { cv.setPointerCapture(e.pointerId); } catch {}
        px = p.x; py = p.y;
      }
    };
    cv.onpointermove = (e) => {
      if (!drag || e.pointerId !== ptrId) return;
      e.preventDefault();
      const p = pt(e, cv, W, H), dx = p.x - AX, dy = p.y - AY, d = Math.hypot(dx, dy);
      if (d > 64) { px = AX + (dx / d) * 64; py = AY + (dy / d) * 64; } else { px = p.x; py = p.y; }
    };
    cv.onpointerup = (e) => {
      if (!drag || e.pointerId !== ptrId) return;
      e.preventDefault(); drag = false; ptrId = null;
      fire(px, py);
    };
    cv.onpointercancel = () => { drag = false; ptrId = null; };
    cv.onkeydown = (e) => {
      if (ball || shots <= 0 || ended) return;
      if (e.key === 'ArrowUp') { e.preventDefault(); py = Math.min(AY + 60, py + 6); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); py = Math.max(AY - 10, py - 6); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); px = Math.max(AX - 62, px - 6); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); px = Math.min(AX - 8, px + 6); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fire(px, py); }
    };

    function loop() {
      if (ball) {
        for (let s = 0; s < 3 && ball; s++) {
          ball.vy += 0.095; ball.x += ball.vx / 3; ball.y += ball.vy / 3;
          if (ball.y + ball.r > GND) { ball.y = GND - ball.r; ball.vy *= -0.45; ball.vx *= 0.85; }
          if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx = Math.abs(ball.vx) * 0.5; }
          for (const b of blocks) {
            if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
              b.vx += ball.vx * 0.52; b.vy += ball.vy * 0.35 - 1.2;
              ball.vx *= 0.62; ball.vy *= -0.42; CCL.playTone('coin');
            }
          }
          if (ball.y > GND - 15 && Math.abs(ball.vx) < 0.45) { ball.roll++; } else ball.roll = 0;
          if (ball.x > W + 24 || ball.roll > 30) ball = null;
        }
      }
      for (const b of blocks) {
        b.vy += 0.24; b.vx *= 0.9; b.x += b.vx; b.y += b.vy;
        if (b.y + b.h >= GND) { b.y = GND - b.h; b.vy = 0; b.vx *= 0.8; }
      }
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < blocks.length; i++) for (let j = 0; j < blocks.length; j++) {
          if (i === j) continue;
          const a = blocks[i], b = blocks[j];
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (ox > 0 && oy > 0) {
            if (oy <= ox && a.y + a.h * 0.5 < b.y + b.h * 0.5) { a.y = b.y - a.h; if (a.vy > 0) a.vy = 0; a.vx *= 0.85; }
            else if (ox < oy) { const dir = a.x + a.w / 2 < b.x + b.w / 2 ? -1 : 1; a.x += dir * ox * 0.5; b.x -= dir * ox * 0.5; const av = (a.vx + b.vx) * 0.5; a.vx = av; b.vx = av; }
          }
        }
      }

      const targetsUp = blocks.filter((b) => b.t && b.y + b.h < GND - 4 && b.x < W - 8).length;
      const allStill = !ball && blocks.every((b) => Math.abs(b.vx) < 0.2 && Math.abs(b.vy) < 0.2);
      settle = allStill ? settle + 1 : 0;
      let winState = '';
      if (!ended && targetsUp === 0) { ended = true; winState = 'win'; CCL.playTone('win'); onWin(shots); }
      else if (!ended && shots === 0 && settle > 25) { ended = true; winState = 'fail'; CCL.playTone('fail'); onFail(); }

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, GND, W, H - GND);
      ctx.strokeStyle = '#10B981'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, GND); ctx.lineTo(W, GND); ctx.stroke();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(AX, GND); ctx.lineTo(AX, AY); ctx.stroke();
      if (!ball && shots > 0 && !ended) {
        const vx = (AX - px) * 0.22, vy = (AY - py) * 0.22;
        if (drag || document.activeElement === cv) {
          ctx.fillStyle = '#00E5FF';
          for (let d = 1; d <= 5; d++) { const t = d * 4; ctx.beginPath(); ctx.arc(AX + vx * t, AY + vy * t + 0.14 * t * t, 2.2, 0, Math.PI * 2); ctx.fill(); }
          const ang = Math.round(Math.atan2(AY - py, AX - px) * (180 / Math.PI));
          ctx.font = 'bold 11px monospace'; ctx.fillText(`${ang}°`, AX - 12, AY - 24);
        }
        ctx.fillStyle = '#FF6B00'; ctx.beginPath(); ctx.arc(drag ? px : AX, drag ? py : AY, 9, 0, Math.PI * 2); ctx.fill();
      }
      if (ball) {
        ctx.fillStyle = '#FF6B00'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
        if (ball.y < 0) { ctx.fillStyle = '#00E5FF'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('▲', Math.min(W - 14, Math.max(10, ball.x)), 14); }
      }
      for (const b of blocks) {
        ctx.fillStyle = b.t ? '#FF6B00' : '#334155'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = b.t ? '#FFF' : '#64748B'; ctx.lineWidth = 1.5; ctx.strokeRect(b.x, b.y, b.w, b.h);
        if (b.t) { ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('×', b.x + b.w / 2, b.y + b.h / 2 + 4); }
      }
      ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`Shots: ${shots} • Pull slingshot back & release!`, 12, 20);
      if (ended) {
        ctx.fillStyle = 'rgba(13,17,23,0.84)'; ctx.fillRect(45, 115, W - 90, 82);
        ctx.strokeStyle = winState === 'win' ? '#10B981' : '#FF6B00'; ctx.lineWidth = 2; ctx.strokeRect(45, 115, W - 90, 82);
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(winState === 'win' ? 'TOWER WRECKED! ★' : 'OUT OF SHOTS!', W / 2, 150);
        ctx.fillStyle = '#00E5FF'; ctx.font = 'bold 12px sans-serif';
        ctx.fillText(winState === 'win' ? 'Tap Next Lv or Restart' : 'Tap Restart to try again', W / 2, 174);
        return;
      }
      CCL._raf = requestAnimationFrame(loop);
    }
    onStatus(`Knock the orange × targets down to the ground!`);
    CCL._raf = requestAnimationFrame(loop);
  };
})();