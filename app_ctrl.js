window.CCL = window.CCL || {};

(() => {
  const CCL = window.CCL;
  const appEl = document.getElementById('app');

  function renderQuizPage() {
    const { activeProfile, QUIZZES, WINGS, STANDARDS, ui, esc } = CCL;
    const p = activeProfile(), qw = ui.quizWing || 'science', list = QUIZZES[qw] || QUIZZES.science;
    const graded = !!(ui.quizGraded && ui.quizGraded[qw]);
    const stars = Object.values(p.bestStars).reduce((a, b) => a + b, 0);
    const logs = Object.values(p.logs || {}), qTotal = Object.values(p.quizBest || {}).reduce((a, b) => a + b, 0);
    const certName = p.certName || p.nickname;

    return `
      <main class="max-w-4xl mx-auto px-3 sm:px-4 py-5 space-y-4">
        <div class="no-print bg-chaos-panel border border-slate-800 rounded-2xl p-4 space-y-3">
          <div class="flex flex-wrap justify-between items-center gap-2">
            <h1 class="text-lg font-black text-white">🏆 Subject Mastery Checks (${qTotal}/12 Total)</h1>
            <div class="flex flex-wrap gap-1.5 text-xs">
              ${Object.values(WINGS).map((w) => `<button type="button" data-qwing="${w.id}" class="px-2.5 py-1 rounded-lg font-bold border ${qw === w.id ? 'bg-chaos-cyan text-slate-950 border-chaos-cyan' : 'bg-slate-900 border-slate-700 text-slate-200'}">${w.icon} ${(p.quizBest || {})[w.id] || 0}/3</button>`).join('')}
            </div>
          </div>
          ${list.map((q, i) => {
            const ansKey = `${qw}_${i}`, picked = ui.quizAns[ansKey], right = picked === q.ans;
            return `
              <div class="bg-chaos-card border ${graded ? (right ? 'border-emerald-500' : 'border-chaos-orange') : 'border-slate-700'} rounded-xl p-3 text-xs space-y-1.5">
                <div class="font-bold text-white">${i + 1}. ${esc(q.q)}</div>
                ${q.opts.map((o, oi) => `<label class="flex items-center gap-2 text-slate-200 cursor-pointer"><input type="radio" name="q_${ansKey}" value="${oi}" ${picked === oi ? 'checked' : ''} data-qkey="${ansKey}" /><span>${esc(o)}</span></label>`).join('')}
                ${graded ? `<div class="pt-1 font-bold ${right ? 'text-emerald-300' : 'text-chaos-orange'}">${right ? '✅ Correct!' : '❌ Missed:'} ${esc(q.exp)}</div>` : ''}
              </div>`;
          }).join('')}
          <button type="button" data-action="grade-quiz" class="px-5 py-2.5 rounded-xl bg-chaos-cyan text-slate-950 font-black text-xs">Grade ${esc((WINGS[qw] || WINGS.science).label)} Quiz (+10 🪙 each)</button>
          ${ui.quizMsg ? `<div class="text-xs font-bold text-chaos-orange">${esc(ui.quizMsg)}</div>` : ''}
        </div>
        <div class="no-print bg-chaos-panel border border-slate-800 rounded-xl p-3 flex flex-wrap gap-2 items-center text-xs">
          <label for="cert-name-input" class="font-bold text-slate-200">Student Name:</label>
          <input id="cert-name-input" type="text" value="${esc(certName)}" placeholder="Student Full Name (Saved Locally)" class="flex-1 min-w-[180px] px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white" />
          <button type="button" data-action="print-cert" class="px-4 py-2 rounded-lg bg-slate-100 text-slate-950 font-black">🖨️ Print Report</button>
        </div>
        <div class="${ui.printId && ui.printId !== 'cert' ? 'no-print ' : ''}print-sheet bg-chaos-panel border-2 border-chaos-cyan rounded-2xl p-5 space-y-3">
          <div class="flex justify-between border-b border-slate-700 pb-2"><div><div class="text-xs font-black text-chaos-cyan">CONSTRUCTIVE CHAOS LABS™</div><h2 class="text-lg font-black text-white">Official S-T-E-M Lab Report</h2></div><div class="text-xs text-slate-300">${esc(new Date().toLocaleDateString())}</div></div>
          <div class="text-sm">Student: <strong id="cert-student-name" class="text-white text-base">${esc(certName)}</strong></div>
          <div class="grid grid-cols-4 gap-2 text-center text-xs">
            <div class="bg-slate-900 rounded p-2"><div class="font-black text-chaos-cyan">${stars}</div><div>Stars</div></div>
            <div class="bg-slate-900 rounded p-2"><div class="font-black text-chaos-orange">${qTotal}/12</div><div>Quiz</div></div>
            <div class="bg-slate-900 rounded p-2"><div class="font-black text-emerald-400">${logs.length}/16</div><div>Projects</div></div>
            <div class="bg-slate-900 rounded p-2"><div class="font-black text-white">${p.chaosCoins}</div><div>Coins</div></div>
          </div>
          ${logs.length ? `<div class="text-xs space-y-1"><div class="font-bold text-slate-200">Completed Projects:</div>${logs.map((l) => `<div class="text-slate-300">• ${esc(l.title)}${l.note ? `: ${esc(l.note)}` : ''}</div>`).join('')}</div>` : ''}
          <div class="text-[11px] text-slate-300 border-t border-slate-800 pt-2">Standards: ${STANDARDS.map(([c]) => esc(c)).join(' • ')}</div>
        </div>
      </main>`;
  }

  function renderModals() {
    const { ui, state, activeProfile, esc } = CCL;
    if (!ui.modal) return '';
    const p = activeProfile();
    if (ui.modal === 'profiles') {
      return `
        <div data-backdrop="1" class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div class="bg-chaos-panel border border-chaos-cyan/60 rounded-2xl max-w-md w-full p-5 space-y-3 max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center"><h2 class="font-black text-lg text-white">Local Profiles & Backup</h2><button type="button" data-action="close-modal" class="px-2.5 py-1 rounded bg-slate-800 text-xs font-bold">✕</button></div>
            <div class="space-y-1.5">${state.profiles.map((pr) => `
              <div class="flex gap-1.5">
                <button type="button" data-switch-profile="${pr.id}" class="flex-1 px-3 py-2 rounded-xl border text-left flex justify-between text-xs font-bold ${pr.id===p.id?'bg-chaos-cyan/15 border-chaos-cyan text-white':'bg-slate-900 border-slate-700 text-slate-300'}"><span>👤 ${esc(pr.nickname)}</span><span class="text-chaos-cyan">🪙${pr.chaosCoins} ★${Object.values(pr.bestStars).reduce((a,b)=>a+b,0)}</span></button>
                ${state.profiles.length > 1 ? `<button type="button" data-del-profile="${pr.id}" aria-label="Delete profile" class="px-2.5 rounded-xl bg-red-950/60 border border-red-700 text-red-200 text-xs font-bold">🗑</button>` : ''}
              </div>`).join('')}
            </div>
            <form id="add-profile-form" class="flex gap-2"><input id="new-profile-name" type="text" maxlength="20" required placeholder="Add sibling nickname..." class="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" /><button type="submit" class="px-3 py-2 rounded-lg bg-chaos-cyan text-slate-950 font-black text-xs">+ Add</button></form>
            <div class="border-t border-slate-800 pt-3 space-y-2 text-xs">
              <div class="font-bold text-slate-200">Portfolio Save Code (Protect Against Cache Clears)</div>
              <div class="flex gap-2"><button type="button" data-action="export-save" class="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-600 font-bold text-chaos-cyan">Copy Backup Code</button><button type="button" data-action="reset-profile" class="ml-auto px-3 py-1.5 rounded-lg bg-orange-950 border border-chaos-orange text-chaos-orange font-bold">Reset ${esc(p.nickname)}</button></div>
              ${ui.saveCode ? `<textarea readonly rows="2" class="w-full p-2 rounded bg-slate-950 border border-slate-700 font-mono text-[10px] text-emerald-300">${esc(ui.saveCode)}</textarea>` : ''}
              <form id="import-save-form" class="flex gap-2"><input id="import-code-input" type="text" placeholder="Paste CCL1-... code to restore" class="flex-1 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white" /><button type="submit" class="px-3 py-1.5 rounded bg-emerald-600 text-slate-950 font-black">Restore</button></form>
            </div>
          </div>
        </div>`;
    }
    return `
      <div data-backdrop="1" class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" role="dialog" aria-modal="true">
        <div class="bg-chaos-panel border border-chaos-orange/60 rounded-2xl max-w-md w-full p-5 space-y-3">
          <div class="flex justify-between items-center"><h2 class="font-black text-lg text-white">Enter 12-Month License Key</h2><button type="button" data-action="close-modal" class="px-2.5 py-1 rounded bg-slate-800 text-xs font-bold">✕</button></div>
          <p class="text-xs text-slate-300">Keys are emailed after Arkansas EFA approval or activated automatically on Card checkout (up to 4 devices; 15 for Co-Op).</p>
          <form id="unlock-key-form" class="space-y-3"><input id="license-key-input" type="text" required placeholder="e.g. CCL-STEM-XXXX" class="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-sm font-mono uppercase text-white" /><button type="submit" ${ui.verifying?'disabled':''} class="w-full py-2.5 rounded-xl bg-chaos-orange text-slate-950 font-black text-sm">${ui.verifying?'Verifying...':'Unlock Lab →'}</button></form>
          ${ui.unlockMsg ? `<div class="text-xs font-bold text-chaos-cyan">${esc(ui.unlockMsg)}</div>` : ''}
        </div>
      </div>`;
  }

  function updateHudDom(statusText) {
    const p = CCL.activeProfile();
    const sEl = document.getElementById('game-status'); if (sEl && statusText) sEl.textContent = statusText;
    const cEl = document.getElementById('hud-coins'); if (cEl) cEl.textContent = p.chaosCoins;
    const stEl = document.getElementById('hud-stars'); if (stEl) stEl.textContent = Object.values(p.bestStars).reduce((a, b) => a + b, 0);
  }

  function mountActiveGame() {
    CCL.stopCanvas();
    const { ui } = CCL;
    if (ui.view !== 'category' || ui.tab !== 'game') return;
    const cv = document.getElementById('game-canvas'); if (!cv) return;
    const w = ui.wing, lvl = ui.gameLvl || 1;
    const winReward = (key, firstAmt, replayAmt, starsVal, msg) => {
      const p = CCL.activeProfile();
      const first = !p.firstWin[key], amt = first ? firstAmt : replayAmt;
      p.chaosCoins += amt; p.firstWin[key] = true;
      p.bestStars[key] = Math.max(p.bestStars[key] || 0, starsVal);
      CCL.saveState(); updateHudDom(`${msg} +${amt} 🪙`);
    };
    const bountyOnce = (bKey, amt, msg) => {
      const p = CCL.activeProfile();
      if (!p.bountyClaimed[bKey]) { p.bountyClaimed[bKey] = true; p.chaosCoins += amt; CCL.saveState(); updateHudDom(`${msg} (+${amt} 🪙 Bounty!)`); }
      else updateHudDom(msg);
    };

    if (w === 'science') {
      CCL.mountScienceGame(cv, (m) => updateHudDom(m),
        (tier, name, score) => {
          const p = CCL.activeProfile();
          if (tier >= 2 && !p.mergeAwarded[`t${tier}`]) {
            p.mergeAwarded[`t${tier}`] = true; p.chaosCoins += 20;
            p.bestStars.sci_merge = Math.max(p.bestStars.sci_merge || 0, tier >= 4 ? 3 : 2);
            CCL.saveState(); updateHudDom(`New Discovery: ${name}! +20 🪙 • Score: ${score}`);
          } else updateHudDom(`Score: ${score} • Fused ${name}!`);
        },
        (score) => bountyOnce('sci_over', 15, `Beaker Overflow! Score: ${score}`));
    } else if (w === 'math') {
      CCL.mountMathGame(cv, lvl, (m) => updateHudDom(m),
        (left) => winReward(`math_${lvl}`, left >= 2 ? 40 : 25, 5, left >= 2 ? 3 : 2, 'TOWER WRECKED!'),
        () => bountyOnce('math_fail', 10, 'Out of shots! Tap Restart!'));
    } else if (w === 'eng') {
      CCL.mountEngGame(cv, lvl, (m) => updateHudDom(m),
        () => winReward(`eng_${lvl}`, 45, 5, 3, 'BRIDGE HELD!'),
        (m) => bountyOnce('eng_fail', 15, m));
    } else if (w === 'tech') {
      CCL.mountTechGame(cv, lvl, (m) => updateHudDom(m),
        () => winReward(`tech_${lvl}`, 40, 5, 3, 'CIRCUIT ONLINE!'),
        (m) => updateHudDom(m));
    }
  }

  function render(skipCanvas) {
    if (!skipCanvas) CCL.stopCanvas();
    const { ui, v4Views } = CCL;
    let body = '';
    if (ui.view === 'home') body = v4Views.renderHome();
    else if (ui.view === 'category') body = v4Views.renderCategory();
    else if (ui.view === 'quiz') body = renderQuizPage();
    else if (ui.view === 'enroll') body = v4Views.renderEnroll();
    else body = v4Views.renderLegal();
    appEl.innerHTML = v4Views.renderHeader() + body + v4Views.renderFooter() + renderModals();
    if (!skipCanvas) mountActiveGame();
  }

  function printSingle(id) {
    CCL.ui.printId = id; render();
    window.print();
    setTimeout(() => { if (CCL.ui.printId) { CCL.ui.printId = null; render(); } }, 800);
  }

  appEl.addEventListener('click', (e) => {
    if (e.target.dataset && e.target.dataset.backdrop) { CCL.ui.modal = null; render(CCL.ui.view === 'category' && CCL.ui.tab === 'game'); return; }
    const btn = e.target.closest('button'); if (!btn) return;
    const { ui, state, activeProfile, hasAccess, BONUS, PROJECTS, QUIZZES, playTone, speak, saveState } = CCL;
    const p = activeProfile();

    if (btn.dataset.nav) { ui.view = btn.dataset.nav; ui.modal = null; ui.toast = ''; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (btn.dataset.wing) { ui.wing = btn.dataset.wing; ui.tab = btn.dataset.tab || 'game'; ui.gameLvl = 1; ui.view = 'category'; ui.toast = ''; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (btn.dataset.tab) { if (ui.tab === btn.dataset.tab) return; ui.tab = btn.dataset.tab; ui.toast = ''; render(); return; }
    if (btn.dataset.qwing) { ui.quizWing = btn.dataset.qwing; ui.quizMsg = ''; render(); return; }
    if (btn.dataset.glvl) { const lv = Number(btn.dataset.glvl); if (!hasAccess(ui.wing) && lv > 1) { ui.view = 'enroll'; render(); return; } ui.gameLvl = lv; render(); return; }
    if (btn.dataset.emat) {
      ui.engMat = btn.dataset.emat; CCL.setEngMat(ui.engMat);
      appEl.querySelectorAll('[data-emat]').forEach((b) => b.classList.toggle('ring-2', b.dataset.emat === ui.engMat));
      appEl.querySelectorAll('[data-emat]').forEach((b) => b.classList.toggle('ring-white', b.dataset.emat === ui.engMat));
      return;
    }
    if (btn.dataset.modal) { ui.modal = btn.dataset.modal; ui.unlockMsg = ''; ui.saveCode = ''; render(ui.view === 'category' && ui.tab === 'game'); return; }
    if (btn.dataset.switchProfile) { state.activeProfileId = btn.dataset.switchProfile; ui.modal = null; saveState(); render(); return; }
    if (btn.dataset.delProfile && state.profiles.length > 1) {
      state.profiles = state.profiles.filter((x) => x.id !== btn.dataset.delProfile);
      state.activeProfileId = state.profiles[0].id; saveState(); render(); return;
    }
    if (btn.dataset.unlockBonus) {
      const b = BONUS.find((x) => x.id === btn.dataset.unlockBonus); if (!b || !hasAccess(ui.wing)) return;
      p.bonusUnlocked = p.bonusUnlocked || {};
      if (!p.bonusUnlocked[b.id] && p.chaosCoins >= b.cost) { p.chaosCoins -= b.cost; p.bonusUnlocked[b.id] = true; ui.toast = `Unlocked ${b.title}!`; playTone('coin'); saveState(); render(); }
      else if (p.chaosCoins < b.cost) { playTone('fail'); ui.toast = `Need ${b.cost - p.chaosCoins} more Chaos Coins! Play games or log builds to earn coins.`; render(); }
      return;
    }
    if (btn.dataset.logId) {
      const id = btn.dataset.logId, val = (document.getElementById(`note-${id}`)?.value || '').trim();
      if (!val) { ui.toast = 'Type a quick note about what happened in your test to claim +25 🪙!'; playTone('fail'); render(); return; }
      p.logs = p.logs || {};
      if (!p.logs[id]) { p.logs[id] = { title: btn.dataset.logTitle, note: val }; p.chaosCoins += 25; ui.toast = `Logged! +25 Chaos Coins!`; playTone('coin'); }
      else { p.logs[id].note = val; ui.toast = 'Build note updated!'; }
      saveState(); render(); return;
    }
    if (btn.dataset.printId) { printSingle(btn.dataset.printId); return; }
    if (btn.dataset.speakId) {
      const pr = PROJECTS[ui.wing]?.id === btn.dataset.speakId ? PROJECTS[ui.wing] : BONUS.find((x) => x.id === btn.dataset.speakId);
      if (pr) speak(`${pr.title}. Safety: ${pr.saf}. Steps: ${pr.steps.join(' ')}`);
      return;
    }

    const act = btn.dataset.action;
    if (act === 'toggle-local' && CCL.IS_LOCAL) { state.license.unlocked = !state.license.unlocked; state.license.tier = 'all_access'; saveState(); render(); }
    else if (act === 'toggle-mute') { state.muted = !state.muted; saveState(); btn.textContent = state.muted ? '🔇' : '🔊'; }
    else if (act === 'toggle-voice') { state.voice = !state.voice; saveState(); render(ui.view === 'category' && ui.tab === 'game'); }
    else if (act === 'toggle-edu' && hasAccess(ui.wing)) {
      if (!state.eduBypass && !ui.eduConfirm) { ui.eduConfirm = true; render(); return; }
      state.eduBypass = !state.eduBypass; ui.eduConfirm = false; saveState(); render();
    }
    else if (act === 'drive-eng') CCL.driveEngBridge();
    else if (act === 'auto-deck') CCL.autoDeckBridge();
    else if (act === 'undo-eng') CCL.undoEngBridge();
    else if (act === 'restart-game') mountActiveGame();
    else if (act === 'grade-quiz') {
      const qw = ui.quizWing || 'science', list = QUIZZES[qw] || QUIZZES.science;
      let sc = 0, nc = 0; list.forEach((q, i) => { const k = `${qw}_${i}`; if (ui.quizAns[k] === q.ans) { sc += 1; if (!p.quizAwarded[k]) { p.quizAwarded[k] = true; nc += 10; } } });
      p.quizBest = p.quizBest || {}; p.quizBest[qw] = Math.max(p.quizBest[qw] || 0, sc);
      ui.quizGraded = ui.quizGraded || {}; ui.quizGraded[qw] = true;
      p.chaosCoins += nc; saveState(); playTone(sc >= 2 ? 'win' : 'coin');
      ui.quizMsg = `Score: ${sc}/${list.length}! ${nc ? `+${nc} Chaos Coins!` : ''}`; render();
    }
    else if (act === 'print-cert') printSingle('cert');
    else if (act === 'print') window.print();
    else if (act === 'export-save') { ui.saveCode = CCL.exportSave(); try { navigator.clipboard.writeText(ui.saveCode); } catch {} render(ui.view === 'category' && ui.tab === 'game'); }
    else if (act === 'close-modal') { ui.modal = null; render(ui.view === 'category' && ui.tab === 'game'); }
    else if (act === 'reset-profile') { const idx = state.profiles.findIndex((x) => x.id === p.id); if (idx >= 0) { state.profiles[idx] = CCL.makeProfile(p.id, p.nickname); saveState(); } ui.modal = null; render(); }
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && CCL.ui.modal) { CCL.ui.modal = null; render(CCL.ui.view === 'category' && CCL.ui.tab === 'game'); } });
  appEl.addEventListener('change', (e) => { if (e.target.dataset.qkey) CCL.ui.quizAns[e.target.dataset.qkey] = Number(e.target.value); });
  appEl.addEventListener('input', (e) => {
    if (e.target.id === 'cert-name-input') { const p = CCL.activeProfile(); p.certName = e.target.value; CCL.saveState(); const el = document.getElementById('cert-student-name'); if (el) el.textContent = e.target.value || p.nickname; }
  });
  appEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (e.target.id === 'efa-invoice-form') {
      const res = CCL.downloadEfaInvoice(document.getElementById('inv-student').value, document.getElementById('inv-parent').value, document.getElementById('inv-email').value, document.getElementById('inv-sku').value, document.getElementById('inv-wing').value, document.getElementById('inv-term').value);
      CCL.ui.invoiceErr = res.ok ? '' : res.err; CCL.ui.invoiceMsg = res.ok ? res.note : ''; render();
    } else if (e.target.id === 'add-profile-form') {
      const n = document.getElementById('new-profile-name').value.trim();
      if (n) { const id = 'p_' + Date.now().toString(36); CCL.state.profiles.push(CCL.makeProfile(id, n)); CCL.state.activeProfileId = id; CCL.saveState(); CCL.ui.modal = null; render(); }
    } else if (e.target.id === 'import-save-form') {
      const ok = CCL.importSave(document.getElementById('import-code-input').value);
      if (ok) { CCL.ui.modal = null; render(); } else { CCL.ui.save