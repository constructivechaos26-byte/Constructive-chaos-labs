window.CCL = window.CCL || {};

(() => {
  const CCL = window.CCL;
  const prevStop = CCL.stopCanvas;
  let activeCv = null;
  let engState = null;

  CCL.stopCanvas = () => {
    if (prevStop) prevStop();
    if (CCL._raf2) { cancelAnimationFrame(CCL._raf2); CCL._raf2 = null; }
    if (activeCv) {
      activeCv.onpointerdown = null;
      activeCv.onpointermove = null;
      activeCv.onpointerup = null;
      activeCv.onpointercancel = null;
      activeCv.onkeydown = null;
      activeCv = null;
    }
    engState = null;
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

  // === ENGINEERING: CRASH BRIDGE (CLOSED-TRIANGLE TRUSS PHYSICS) ===
  CCL.setEngMat = (m) => { if (engState) engState.setMat(m); };
  CCL.resetEngBridge = () => { if (engState) engState.reset(); };
  CCL.undoEngBridge = () => { if (engState) engState.undo(); };
  CCL.autoDeckBridge = () => { if (engState) engState.autoDeck(); };
  CCL.driveEngBridge = () => { if (engState) engState.drive(); };

  CCL.mountEngGame = (cv, lvl, onStatus, onWin, onFail) => {
    CCL.stopCanvas();
    const W = 340, H = 240;
    const ctx = prepCanvas(cv, W, H, 'Crash Bridge Engineering. Tap dots to build triangles, or use arrows + Space.');
    const budgetMax = lvl === 1 ? 160 : (lvl === 2 ? 220 : (lvl === 3 ? 280 : 999));
    const truckWt = lvl === 1 ? 1.35 : (lvl === 2 ? 1.9 : (lvl === 3 ? 2.5 : 2.1));
    const nodes = [
      { x: 65, y: 150, fix: true, deck: true }, { x: 118, y: 150, fix: false, deck: true },
      { x: 170, y: 150, fix: false, deck: true }, { x: 222, y: 150, fix: false, deck: true },
      { x: 275, y: 150, fix: true, deck: true },
      { x: 92, y: 102, fix: false }, { x: 144, y: 102, fix: false },
      { x: 196, y: 102, fix: false }, { x: 248, y: 102, fix: false },
    ];
    let beams = [], selNode = -1, kbdNode = 0, mat = 'wood', driving = false, truckX = 18, truckY = 136, truckRot = 0, crashed = false, finished = false, running = false;
    const costOf = () => beams.reduce((s, b) => s + (b.steel ? 45 : 20), 0);
    const hasBeam = (a, b) => beams.findIndex((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));

    function updateMsg(extra) {
      onStatus(extra || `Budget: $${budgetMax - costOf()} • ${mat.toUpperCase()} • Tap 2 dots to form triangles!`);
    }

    function connectOrErase(nIdx) {
      if (mat === 'erase') {
        const idx = beams.findLastIndex((b) => b.a === nIdx || b.b === nIdx);
        if (idx >= 0) { beams.splice(idx, 1); CCL.playTone('tap'); updateMsg(); }
        return;
      }
      if (selNode < 0) { selNode = nIdx; CCL.playTone('tap'); }
      else if (selNode === nIdx) { selNode = -1; }
      else {
        const d = Math.hypot(nodes[selNode].x - nodes[nIdx].x, nodes[selNode].y - nodes[nIdx].y);
        const c = mat === 'steel' ? 45 : 20;
        if (hasBeam(selNode, nIdx) < 0 && d < 82 && costOf() + c <= budgetMax) {
          beams.push({ a: selNode, b: nIdx, steel: mat === 'steel', stress: 0, broken: false });
          CCL.playTone('coin');
        } else { CCL.playTone('fail'); }
        selNode = -1;
      }
      updateMsg();
    }

    cv.onpointerdown = (e) => {
      if (driving) return;
      e.preventDefault();
      const p = pt(e, cv, W, H);
      if (mat === 'erase') {
        const bi = beams.findIndex((b) => Math.hypot(p.x - (nodes[b.a].x + nodes[b.b].x) / 2, p.y - (nodes[b.a].y + nodes[b.b].y) / 2) < 20);
        if (bi >= 0) { beams.splice(bi, 1); CCL.playTone('tap'); updateMsg(); draw(); return; }
      }
      let best = -1, bestD = 24;
      nodes.forEach((n, i) => { const d = Math.hypot(p.x - n.x, p.y - n.y); if (d < bestD) { bestD = d; best = i; } });
      if (best >= 0) { kbdNode = best; connectOrErase(best); } else { selNode = -1; }
      draw();
    };
    cv.onkeydown = (e) => {
      if (driving) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); kbdNode = (kbdNode + 1) % nodes.length; }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); kbdNode = (kbdNode + nodes.length - 1) % nodes.length; }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); connectOrErase(kbdNode); }
      else if (e.key === 'Backspace') { e.preventDefault(); engState.undo(); }
      draw();
    };

    engState = {
      setMat(m) { mat = m; selNode = -1; updateMsg(); draw(); },
      undo() { if (!driving && beams.length) { beams.pop(); selNode = -1; CCL.playTone('tap'); updateMsg(); draw(); } },
      autoDeck() {
        if (driving) return;
        for (let i = 0; i < 4; i++) if (hasBeam(i, i + 1) < 0 && costOf() + 20 <= budgetMax) beams.push({ a: i, b: i + 1, steel: false, stress: 0, broken: false });
        CCL.playTone('coin'); updateMsg('Deck placed! Add top triangles for strength.'); draw();
      },
      reset() {
        if (CCL._raf2) { cancelAnimationFrame(CCL._raf2); CCL._raf2 = null; }
        beams = []; driving = false; running = false; crashed = false; finished = false;
        truckX = 18; truckY = 136; truckRot = 0; selNode = -1; updateMsg(); draw();
      },
      drive() {
        if (driving) return;
        driving = true; running = true; crashed = false; finished = false;
        truckX = 18; truckY = 136; truckRot = 0;
        beams.forEach((b) => { b.stress = 0; b.broken = false; });
        CCL._raf2 = requestAnimationFrame(loop);
      },
    };

    function draw(sags) {
      const sg = sags || nodes.map(() => 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 150, 68, H - 150); ctx.fillRect(272, 150, W - 272, H - 150);
      ctx.fillStyle = '#082f49'; ctx.fillRect(68, 208, 204, H - 208);
      for (const b of beams) {
        if (b.broken) continue;
        const a = nodes[b.a], c = nodes[b.b];
        ctx.strokeStyle = b.stress > 0.82 ? '#FF4500' : (b.stress > 0.55 ? '#F59E0B' : (b.steel ? '#94A3B8' : '#D97706'));
        ctx.lineWidth = b.steel ? 6 : 4.5;
        if (b.stress > 0.82) ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y + sg[b.a]); ctx.lineTo(c.x, c.y + sg[b.b]); ctx.stroke();
        ctx.setLineDash([]);
      }
      nodes.forEach((n, i) => {
        ctx.fillStyle = selNode === i ? '#FF6B00' : (n.fix ? '#10B981' : '#00E5FF');
        ctx.beginPath(); ctx.arc(n.x, n.y + sg[i], selNode === i ? 7.5 : 6, 0, Math.PI * 2); ctx.fill();
        if (document.activeElement === cv && kbdNode === i) { ctx.strokeStyle = '#FFF'; ctx.lineWidth = 2; ctx.stroke(); }
      });
      ctx.fillStyle = '#10B981'; ctx.fillRect(300, 122, 3, 28); ctx.fillRect(303, 122, 14, 10);
      ctx.save(); ctx.translate(truckX, truckY); ctx.rotate(truckRot);
      ctx.fillStyle = '#FF6B00'; ctx.fillRect(-14, -10, 28, 14);
      ctx.fillStyle = '#00E5FF'; ctx.fillRect(4, -16, 10, 8);
      ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(-8, 6, 4.5, 0, Math.PI * 2); ctx.arc(8, 6, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (finished || (crashed && truckY > H + 28)) {
        ctx.fillStyle = 'rgba(13,17,23,0.85)'; ctx.fillRect(50, 72, W - 100, 76);
        ctx.strokeStyle = finished ? '#10B981' : '#FF6B00'; ctx.lineWidth = 2; ctx.strokeRect(50, 72, W - 100, 76);
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(finished ? 'BRIDGE HELD! ★' : 'BRIDGE COLLAPSED!', W / 2, 106);
        ctx.fillStyle = '#00E5FF'; ctx.font = 'bold 11px sans-serif';
        ctx.fillText(finished ? 'Tap Next Lv or Restart' : 'Add triangles or Steel & retry!', W / 2, 128);
      }
    }

    function loop() {
      const sags = nodes.map(() => 0);
      if (driving && !crashed && !finished) {
        truckX += 1.65;
        // Count closed triangles: upper node only supports if degree >= 2
        const deg = nodes.map((_, idx) => beams.filter((x) => !x.broken && (x.a === idx || x.b === idx)).length);
        for (let i = 0; i < 4; i++) {
          const n1 = nodes[i], n2 = nodes[i + 1], bi = hasBeam(i, i + 1);
          const onSpan = truckX >= n1.x - 8 && truckX <= n2.x + 8;
          if (onSpan && (bi < 0 || beams[bi].broken)) {
            crashed = true; CCL.playTone('fail'); onFail('Missing deck span! Use Auto-Deck or connect bottom dots.'); break;
          }
          if (bi >= 0 && !beams[bi].broken) {
            const b = beams[bi];
            const validTris = beams.filter((x) => {
              if (x.broken) return false;
              const touchesSpan = (x.a === i || x.b === i || x.a === i + 1 || x.b === i + 1);
              const other = (x.a === i || x.a === i + 1) ? x.b : x.a;
              return touchesSpan && !nodes[other].deck && deg[other] >= 2;
            }).length;
            const chords = beams.filter((x) => !x.broken && !nodes[x.a].deck && !nodes[x.b].deck).length;
            const strength = (b.steel ? 2.4 : 1.0) * (1 + validTris * 0.42 + chords * 0.08);
            const st = onSpan ? truckWt / strength : 0.15;
            b.stress = st;
            if (st > 1.02) { b.broken = true; crashed = true; CCL.playTone('fail'); onFail('SNAP! Build closed triangles or use Steel!'); }
            if (onSpan) { if (!nodes[i].fix) sags[i] = Math.min(12, st * 8); if (!nodes[i + 1].fix) sags[i + 1] = Math.min(12, st * 8); }
          }
        }
        if (!crashed) {
          const midSag = Math.max(...sags);
          truckY = 136 + (truckX >= 65 && truckX <= 275 ? midSag * 0.5 : 0);
          if (truckX >= 298) { finished = true; running = false; CCL.playTone('win'); draw(sags); onWin(budgetMax - costOf()); return; }
        }
      }
      if (crashed) {
        truckY += 4.2; truckX += 0.5; truckRot = Math.min(1.1, truckRot + 0.06);
        if (truckY > H + 30) { running = false; draw(sags); return; }
      }
      draw(sags);
      if (running) CCL._raf2 = requestAnimationFrame(loop);
    }
    updateMsg();
    draw();
  };

  // === TECHNOLOGY: WIRE & LOGIC PATH DRAW (DIAGONAL BRIDGE + ZERO IDLE LOOP) ===
  CCL.mountTechGame = (cv, lvl, onStatus, onWin, onFail) => {
    CCL.stopCanvas();
    const W = 340, H = 240, COLS = 6, ROWS = 4, CS = 48, OX = 26, OY = 24;
    const ctx = prepCanvas(cv, W, H, 'Wire and Logic Path Draw. Drag or use arrow keys to connect Power through AND to CPU.');
    const boards = [
      { pwr: [0, 0], cpu: [5, 3], ands: [[2, 1]], shorts: [[1, 0], [2, 2], [4, 1]] },
      { pwr: [0, 3], cpu: [5, 0], ands: [[1, 1], [4, 2]], shorts: [[1, 3], [2, 1], [3, 2], [4, 0]] },
      { pwr: [0, 1], cpu: [5, 1], ands: [[2, 0], [3, 3]], shorts: [[1, 1], [2, 2], [4, 0], [4, 2]] },
    ];
    let board = boards[lvl - 1];
    if (!board) {
      const r0 = Math.floor(Math.random() * 4), walk = [[0, r0]];
      let cx = 0, cy = r0;
      while (cx < 5) {
        const opts = [];
        if (cx < 5) opts.push([cx + 1, cy], [cx + 1, cy]);
        if (cy > 0 && !walk.some(([x, y]) => x === cx && y === cy - 1)) opts.push([cx, cy - 1]);
        if (cy < 3 && !walk.some(([x, y]) => x === cx && y === cy + 1)) opts.push([cx, cy + 1]);
        const pick = opts[Math.floor(Math.random() * opts.length)];
        cx = pick[0]; cy = pick[1];
        walk.push([cx, cy]);
      }
      const mid = walk[Math.floor(walk.length / 2)], shorts = [];
      for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if (!walk.some(([wx, wy]) => wx === x && wy === y) && Math.random() < 0.28) shorts.push([x, y]);
      board = { pwr: [0, r0], cpu: walk[walk.length - 1], ands: [mid], shorts };
    }

    let path = [board.pwr], drawing = false, done = false, ptrId = null, spark = null;
    const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
    const has = (arr, c) => arr.some((x) => eq(x, c));

    function cellAt(e) {
      const p = pt(e, cv, W, H), c = Math.floor((p.x - OX) / CS), r = Math.floor((p.y - OY) / CS);
      return c >= 0 && c < COLS && r >= 0 && r < ROWS ? [c, r] : null;
    }

    function flashSpark(c, msg) {
      spark = c; drawing = false; CCL.playTone('fail'); onFail(msg); draw();
      setTimeout(() => { spark = null; draw(); }, 320);
    }

    function tryStep(c) {
      if (!c || done) return;
      const last = path[path.length - 1];
      if (eq(c, last)) return;
      if (path.length > 1 && eq(c, path[path.length - 2])) { path.pop(); CCL.playTone('tap'); draw(); return; }
      const dx = c[0] - last[0], dy = c[1] - last[1];
      // Auto-bridge fast diagonal swipe if 1 safe orthogonal corner exists
      if (Math.abs(dx) === 1 && Math.abs(dy) === 1 && !has(path, c)) {
        const b1 = [last[0] + dx, last[1]], b2 = [last[0], last[1] + dy];
        const bridge = (!has(board.shorts, b1) && !has(path, b1)) ? b1 : ((!has(board.shorts, b2) && !has(path, b2)) ? b2 : null);
        if (bridge) { path.push(bridge); }
      }
      const curLast = path[path.length - 1];
      if (Math.abs(c[0] - curLast[0]) + Math.abs(c[1] - curLast[1]) === 1 && !has(path, c)) {
        if (has(board.shorts, c)) { flashSpark(c, 'ZAP! Hit a 💥 Short—route around it!'); return; }
        path.push(c); CCL.playTone('tap');
        if (eq(c, board.cpu)) {
          drawing = false;
          if (board.ands.every((a) => has(path, a))) { done = true; CCL.playTone('win'); draw(); onWin(path.length); return; }
          path = [board.pwr]; flashSpark(c, 'Must pass through EVERY AND gate first!'); return;
        }
        draw();
      }
    }

    cv.onpointerdown = (e) => {
      if (done || ptrId !== null) return;
      const c = cellAt(e); if (!c) return;
      e.preventDefault(); ptrId = e.pointerId;
      try { cv.setPointerCapture(e.pointerId); } catch {}
      if (eq(c, board.pwr)) { path = [board.pwr]; drawing = true; CCL.playTone('tap'); draw(); }
      else if (eq(c, path[path.length - 1])) drawing = true;
    };
    cv.onpointermove = (e) => { if (drawing && e.pointerId === ptrId) { e.preventDefault(); tryStep(cellAt(e)); } };
    cv.onpointerup = (e) => { if (e.pointerId === ptrId) { drawing = false; ptrId = null; } };
    cv.onpointercancel = () => { drawing = false; ptrId = null; };
    cv.onkeydown = (e) => {
      if (done) return;
      const last = path[path.length - 1];
      const map = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (map[e.key]) { e.preventDefault(); const nc = [last[0] + map[e.key][0], last[1] + map[e.key][1]]; if (nc[0] >= 0 && nc[0] < COLS && nc[1] >= 0 && nc[1] < ROWS) tryStep(nc); }
      else if (e.key === 'Backspace' && path.length > 1) { e.preventDefault(); path.pop(); draw(); }
    };

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) {
        ctx.strokeStyle = '#1e293b'; ctx.fillStyle = '#090d13';
        ctx.fillRect(OX + x * CS + 2, OY + y * CS + 2, CS - 4, CS - 4);
        ctx.strokeRect(OX + x * CS + 2, OY + y * CS + 2, CS - 4, CS - 4);
      }
      if (path.length > 1) {
        ctx.strokeStyle = done ? '#10B981' : '#A855F7'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); path.forEach(([x, y], i) => { const px = OX + x * CS + CS / 2, py = OY + y * CS + CS / 2; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }); ctx.stroke();
      }
      const mark = ([x, y], txt, bg) => {
        ctx.fillStyle = bg; ctx.fillRect(OX + x * CS + 5, OY + y * CS + 5, CS - 10, CS - 10);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(txt, OX + x * CS + CS / 2, OY + y * CS + CS / 2 + 4);
      };
      board.shorts.forEach((s) => mark(s, '💥', '#7C2D12'));
      board.ands.forEach((a) => mark(a, 'AND', has(path, a) ? '#0891B2' : '#4C1D95'));
      mark(board.pwr, '⚡PWR', '#0284C7'); mark(board.cpu, '🖥️CPU', '#059669');
      if (spark) mark(spark, 'ZAP!', '#FF4500');
      if (done) {
        ctx.fillStyle = 'rgba(13,17,23,0.84)'; ctx.fillRect(55, 76, W - 110, 74);
        ctx.strokeStyle = '#10B981'; ctx.lineWidth = 2; ctx.strokeRect(55, 76, W - 110, 74);
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('CIRCUIT ONLINE! ★', W / 2, 108);
        ctx.fillStyle = '#00E5FF'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('Tap Next Lv or Restart', W / 2, 130);
      }
    }
    onStatus('Drag from ⚡PWR through AND gates to 🖥️CPU!');
    draw();
  };
})();