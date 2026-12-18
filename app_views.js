window.CCL = window.CCL || {};

(() => {
  const CCL = window.CCL;

  function renderProjectCard(pr, canUse, logged, isBonus, bUnlocked, hasPass, wingColor) {
    const { ui, esc } = CCL;
    const hidePrint = ui.printId && ui.printId !== pr.id;
    return `
      <article id="card-${pr.id}" class="${hidePrint ? 'no-print ' : ''}print-sheet bg-chaos-panel border border-slate-800 border-l-4 rounded-2xl p-4 space-y-3" style="border-left-color:${wingColor}">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="flex flex-wrap gap-1.5 text-[10px] font-bold mb-1">
              <span class="px-2 py-0.5 rounded bg-slate-800 text-chaos-cyan">${esc(pr.zone)} • ⏱ ${esc(pr.time)}</span>
              ${pr.free ? '<span class="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-black">FREE</span>' : ''}
              ${isBonus && !bUnlocked ? `<span class="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/50">🪙 ${pr.cost} COINS</span>` : ''}
              ${logged ? '<span class="px-2 py-0.5 rounded bg-emerald-900/70 text-emerald-300">✓ LOGGED</span>' : ''}
            </div>
            <h3 class="font-black text-base text-white">${esc(pr.title)}</h3>
          </div>
          ${isBonus && !bUnlocked
            ? (hasPass
              ? `<button type="button" data-unlock-bonus="${pr.id}" class="no-print px-3.5 py-2 rounded-xl bg-chaos-orange text-slate-950 font-black text-xs">🔓 Unlock (🪙 ${pr.cost})</button>`
              : `<button type="button" data-nav="enroll" class="no-print px-3 py-1.5 rounded-lg bg-slate-800 border border-chaos-orange text-chaos-orange font-bold text-xs">🔒 Paid Pass</button>`)
            : ''}
        </div>
        ${!canUse
          ? (!isBonus
            ? `<div class="bg-slate-950 border border-chaos-orange/50 rounded-xl p-3.5 flex flex-wrap justify-between items-center gap-2 text-xs">
                <span class="text-slate-200">Unlock this build + all games ($29 Wing or $79 All-Access).</span>
                <button type="button" data-nav="enroll" class="px-4 py-2 rounded-lg bg-chaos-orange text-slate-950 font-black">Enroll / EFA →</button>
              </div>`
            : '')
          : `<div class="pt-2 border-t border-slate-800 space-y-2.5 text-xs">
              ${pr.pre ? `<div class="bg-cyan-950/30 border border-chaos-cyan/40 rounded-lg p-2.5"><strong class="text-chaos-cyan">Predict First:</strong> ${esc(pr.pre)}</div>` : ''}
              <div class="grid sm:grid-cols-2 gap-2.5">
                <div class="bg-slate-900 rounded-lg p-3"><div class="font-black text-white mb-1">WHAT YOU NEED</div><p class="text-slate-200">${esc(pr.sup)}</p></div>
                <div class="bg-orange-950/30 border border-chaos-orange/40 rounded-lg p-3"><div class="font-black text-chaos-orange mb-1">SAFETY & CLEANUP</div><p class="text-orange-100">${esc(pr.saf)}</p></div>
              </div>
              <div class="bg-slate-900/90 border border-slate-700 rounded-lg p-3 space-y-1">
                <div class="flex justify-between items-center">
                  <span class="font-black text-chaos-cyan">STEP-BY-STEP INSTRUCTIONS</span>
                  <button type="button" data-speak-id="${pr.id}" class="no-print px-2 py-0.5 rounded bg-slate-800 text-[11px] font-bold text-slate-200">🔊 Read</button>
                </div>
                <ol class="list-decimal pl-4 space-y-1 text-slate-200">${pr.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
              </div>
              <div class="grid sm:grid-cols-3 gap-2">${pr.trials.map((t, i) => `<div class="bg-slate-900 border border-slate-800 rounded-lg p-2.5"><div class="font-bold text-chaos-orange">Challenge ${i + 1}</div><p class="text-slate-200 mt-0.5">${esc(t)}</p></div>`).join('')}</div>
              <div class="text-slate-200 bg-slate-900/60 rounded-lg p-2.5"><strong class="text-white">Why It Works:</strong> ${esc(pr.sci)}</div>
              <div class="no-print flex flex-wrap gap-2">
                <input type="text" id="note-${pr.id}" placeholder="What happened in your test?" class="flex-1 min-w-[160px] px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white" />
                <button type="button" data-log-id="${pr.id}" data-log-title="${esc(pr.title)}" class="px-3.5 py-2 rounded-lg bg-chaos-cyan text-slate-950 font-black">Log (+25 🪙)</button>
                <button type="button" data-print-id="${pr.id}" class="px-3 py-2 rounded-lg bg-slate-100 text-slate-950 font-black">🖨️ Print</button>
              </div>
            </div>`}
      </article>`;
  }

  CCL.v4Views = {
    renderHeader() {
      const { ui, activeProfile, state, IS_LOCAL, IS_FB, logoImg, esc } = CCL;
      const p = activeProfile(), stars = Object.values(p.bestStars).reduce((a, b) => a + b, 0);
      return `
        ${IS_FB ? `<div class="no-print bg-chaos-orange text-slate-950 px-3 py-1.5 text-xs font-bold text-center">📱 Inside Facebook's browser? Tap ⋮ or Share → <strong>Open in Chrome / Safari</strong> to download PDFs cleanly!</div>` : ''}
        ${IS_LOCAL ? `<div class="no-print bg-amber-950/80 border-b border-chaos-orange/50 px-3 py-1 text-xs flex justify-between items-center"><span class="text-amber-200">Local Preview:</span><button type="button" data-action="toggle-local" class="px-2 py-0.5 rounded bg-chaos-orange text-slate-950 font-bold">${state.license.unlocked ? 'PAID UNLOCKED' : 'FREE DEMO'}</button></div>` : ''}
        <header class="no-print sticky top-0 z-30 bg-[#0D1117]/95 backdrop-blur border-b border-slate-800">
          <div class="max-w-5xl mx-auto px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <button type="button" data-nav="home" class="flex items-center gap-2.5 text-left">
              ${logoImg('w-10 h-10 rounded-xl object-contain border border-cyan-400/50 bg-slate-950')}
              <div>
                <div class="font-black text-sm sm:text-base leading-none"><span class="text-chaos-cyan">CONSTRUCTIVE</span> <span class="text-chaos-orange">CHAOS</span> <span class="text-slate-200 text-xs">LABS</span></div>
                <div class="text-[10px] text-slate-300 uppercase mt-0.5">4 Physics Games • 16 Messy Projects</div>
              </div>
            </button>
            <div class="flex flex-wrap items-center gap-1.5 text-xs">
              <span class="px-2 py-1 rounded bg-slate-900 border border-slate-700 font-bold text-chaos-cyan">🪙 <span id="hud-coins">${p.chaosCoins}</span></span>
              <span class="px-2 py-1 rounded bg-slate-900 border border-slate-700 font-bold text-chaos-orange">★ <span id="hud-stars">${stars}</span></span>
              <button type="button" data-action="toggle-mute" aria-label="Toggle sound effects" class="px-2 py-1 rounded bg-slate-900 border border-slate-700 font-bold">${state.muted ? '🔇' : '🔊'}</button>
              <button type="button" data-action="toggle-voice" aria-label="Toggle voice read-aloud" class="px-2 py-1 rounded bg-slate-900 border font-bold ${state.voice ? 'border-chaos-cyan text-chaos-cyan' : 'border-slate-700 text-slate-300'}">🗣️</button>
              <button type="button" data-modal="profiles" class="px-2 py-1 rounded bg-slate-800 border border-slate-600 font-semibold">👤 ${esc(p.nickname)}</button>
              <button type="button" data-modal="unlock" class="px-2 py-1 rounded font-bold border ${state.license.unlocked ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' : 'bg-chaos-orange/15 border-chaos-orange text-chaos-orange'}">${state.license.unlocked ? '✓ Paid' : '🔑 Key'}</button>
            </div>
          </div>
          <nav class="max-w-5xl mx-auto px-3 pb-2 flex flex-wrap gap-1.5 text-xs font-bold">
            ${[['home', '🏠 Main Menu'], ['quiz', '🏆 Quiz & Report'], ['enroll', '📋 Enroll / EFA Desk'], ['legal', 'Safety & COPPA']].map(([id, lbl]) => `
              <button type="button" data-nav="${id}" class="px-2.5 py-1.5 rounded-lg border ${ui.view === id ? 'bg-chaos-cyan text-slate-950 border-chaos-cyan' : 'bg-chaos-panel text-slate-200 border-slate-700'}">${lbl}</button>
            `).join('')}
          </nav>
        </header>`;
    },

    renderHome() {
      const { WINGS, PROJECTS, BONUS, hasAccess, logoImg, esc } = CCL;
      return `
        <main class="max-w-5xl mx-auto px-3 sm:px-4 py-5 space-y-5">
          <section class="bg-gradient-to-br from-[#121822] via-[#12151A] to-[#1a1310] border-2 border-chaos-cyan/40 rounded-2xl p-5 sm:p-7 shadow-2xl flex flex-col sm:flex-row items-center gap-5">
            <div class="w-40 sm:w-52 shrink-0 rounded-2xl p-2 bg-[#0b0e14] border border-cyan-500/40">${logoImg('w-full h-auto rounded-xl')}</div>
            <div class="space-y-3 text-center sm:text-left">
              <span class="inline-block px-3 py-1 rounded-full bg-chaos-cyan/10 border border-chaos-cyan/40 text-chaos-cyan text-[11px] font-black">100% DIGITAL • PLAY TO UNLOCK BONUS BUILDS</span>
              <h1 class="text-2xl sm:text-3xl font-black text-white leading-tight">Play Real Physics Games. <span class="text-chaos-cyan">Earn Chaos Coins.</span> <span class="text-chaos-orange">Build Messy Labs.</span></h1>
              <p class="text-xs sm:text-sm text-slate-200">Each category pairs <strong>1 top-played touch arcade game</strong> with <strong>1 signature messy project</strong>—plus <strong>12 bonus projects</strong> kids unlock using earned Chaos Coins!</p>
              <div class="flex flex-wrap justify-center sm:justify-start gap-2.5 pt-1">
                <button type="button" data-wing="science" data-tab="game" class="px-5 py-3 rounded-xl bg-chaos-cyan text-slate-950 font-black text-xs sm:text-sm">▶ Play Free Demo Games →</button>
                <button type="button" data-nav="enroll" class="px-5 py-3 rounded-xl bg-chaos-orange text-slate-950 font-black text-xs sm:text-sm">📋 Full Pass / EFA ($29–$79)</button>
              </div>
            </div>
          </section>
          <section class="grid sm:grid-cols-2 gap-4">
            ${Object.values(WINGS).map((w) => {
              const pr = PROJECTS[w.id], bCount = BONUS.filter((b) => b.w === w.id).length;
              return `
                <div class="rounded-2xl border-2 p-5 flex flex-col justify-between shadow-lg ${w.bg} ${w.ring}">
                  <div class="space-y-2.5">
                    <div class="flex items-center justify-between"><span class="text-2xl">${w.icon}</span><span class="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-slate-950/80 ${hasAccess(w.id) ? 'text-emerald-300' : 'text-chaos-cyan'}">${hasAccess(w.id) ? 'FULL ACCESS' : 'LV 1 FREE DEMO'}</span></div>
                    <h2 class="text-xl font-black ${w.text}">${w.label}</h2>
                    <div class="bg-slate-950/75 border border-slate-700/80 rounded-xl p-2.5 text-xs"><div class="text-[10px] text-slate-300 font-mono">ARCADE (${esc(w.tag)})</div><div class="font-black text-white">${esc(w.game)}</div></div>
                    <div class="bg-slate-950/75 border border-slate-700/80 rounded-xl p-2.5 text-xs"><div class="text-[10px] text-slate-300 font-mono">PROJECT + ${bCount} COIN UNLOCKS</div><div class="font-bold text-slate-200">${esc(pr.title)}</div></div>
                  </div>
                  <div class="mt-4 grid grid-cols-2 gap-2 text-xs font-black">
                    <button type="button" data-wing="${w.id}" data-tab="game" class="py-2.5 rounded-xl text-slate-950" style="background:${w.color}">🎮 Play Game</button>
                    <button type="button" data-wing="${w.id}" data-tab="project" class="py-2.5 rounded-xl bg-slate-900 border border-slate-600 text-white">🧪 Project + Vault</button>
                  </div>
                </div>`;
            }).join('')}
          </section>
        </main>`;
    },

    renderCategory() {
      const { ui, WINGS, PROJECTS, BONUS, activeProfile, state, hasAccess, esc } = CCL;
      const w = WINGS[ui.wing] || WINGS.eng, p = activeProfile(), hasPass = hasAccess(w.id), pr = PROJECTS[w.id];
      const bonusList = BONUS.filter((b) => b.w === w.id), bMap = p.bonusUnlocked || {};
      const isGrid = w.id === 'eng' || w.id === 'tech', h = isGrid ? 240 : 320, lvl = ui.gameLvl || 1, emat = ui.engMat || 'wood';

      return `
        <main class="max-w-5xl mx-auto px-3 sm:px-4 py-5 space-y-4">
          <div class="no-print bg-chaos-panel border-2 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 ${w.ring}">
            <div class="flex items-center gap-2.5">
              <button type="button" data-nav="home" class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold">← Main Menu</button>
              <div><h1 class="text-lg font-black ${w.text}">${w.icon} ${w.label}</h1><div class="text-xs text-slate-300">${ui.tab === 'game' ? esc(w.game) : 'Signature Project & Bonus Vault'}</div></div>
            </div>
            <div class="flex gap-1.5 text-xs font-black">
              <button type="button" data-tab="game" class="px-3 py-2 rounded-xl border ${ui.tab === 'game' ? 'bg-chaos-cyan text-slate-950 border-chaos-cyan' : 'bg-slate-900 border-slate-700 text-slate-200'}">🎮 Game</button>
              <button type="button" data-tab="project" class="px-3 py-2 rounded-xl border ${ui.tab === 'project' ? 'bg-chaos-orange text-slate-950 border-chaos-orange' : 'bg-slate-900 border-slate-700 text-slate-200'}">🧪 Project + Vault</button>
            </div>
          </div>
          ${ui.tab === 'game'
            ? `<section class="bg-chaos-panel border border-slate-800 rounded-2xl p-4 space-y-3">
                ${w.id !== 'science' ? `<div class="flex flex-wrap gap-1.5 text-xs">${[1, 2, 3, 4].map((lv) => `<button type="button" data-glvl="${lv}" class="px-3 py-1.5 rounded-lg font-bold border ${lvl === lv ? 'bg-chaos-cyan text-slate-950 border-chaos-cyan' : 'bg-slate-900 border-slate-700 text-slate-200'}">${!hasPass && lv > 1 ? '🔒 ' : ''}${lv === 4 ? '🎲 Random' : `Lv ${lv}`}</button>`).join('')}</div>` : ''}
                ${w.id === 'eng' ? `<div class="flex flex-wrap gap-1.5 text-xs items-center">
                  <button type="button" data-emat="wood" class="px-2.5 py-1.5 rounded-lg bg-amber-950 border border-amber-500 text-amber-200 font-bold ${emat === 'wood' ? 'ring-2 ring-white' : ''}">🪵 Wood $20</button>
                  <button type="button" data-emat="steel" class="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-400 text-white font-bold ${emat === 'steel' ? 'ring-2 ring-white' : ''}">🛡️ Steel $45</button>
                  <button type="button" data-emat="erase" class="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-600 text-slate-200 font-bold ${emat === 'erase' ? 'ring-2 ring-white' : ''}">🗑 Erase</button>
                  <button type="button" data-action="auto-deck" class="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-cyan-500 text-chaos-cyan font-bold">Auto-Deck</button>
                  <button type="button" data-action="undo-eng" class="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-slate-200 font-bold">↩ Undo</button>
                  <button type="button" data-action="drive-eng" class="ml-auto px-4 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black">🚚 DRIVE!</button>
                </div>` : ''}
                <canvas id="game-canvas" width="340" height="${h}" class="w-full max-w-[360px] mx-auto block rounded-xl bg-[#070b11] border-2 border-slate-700"></canvas>
                <div class="max-w-[360px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span id="game-status" aria-live="polite" class="font-bold text-chaos-cyan flex-1">Ready!</span>
                  <button type="button" data-action="restart-game" class="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-600 font-bold">↺ Restart</button>
                </div>
              </section>`
            : `<div class="space-y-4">
                ${renderProjectCard(pr, hasPass || pr.free, !!(p.logs || {})[pr.id], false, true, hasPass, w.color)}
                <section class="${ui.printId && !ui.printId.startsWith('b_') ? 'no-print ' : ''}bg-chaos-panel border border-chaos-orange/40 rounded-2xl p-4 space-y-3">
                  <div class="no-print flex flex-wrap justify-between items-center gap-2">
                    <div><h2 class="font-black text-base text-chaos-orange">🪙 Coin Bonus Vault</h2><p class="text-xs text-slate-300">${hasPass ? 'Spend earned coins to unlock extra builds!' : 'Included with Paid Pass—earn coins to unlock!'}</p></div>
                    ${hasPass ? `<button type="button" data-action="toggle-edu" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${state.eduBypass ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-slate-900 border-slate-600 text-slate-200'}">${ui.eduConfirm ? 'Tap Again to Confirm' : `🔓 Educator Unlock: ${state.eduBypass ? 'ON' : 'OFF'}`}</button>` : ''}
                  </div>
                  ${ui.toast ? `<div class="no-print rounded-xl p-2.5 bg-orange-950/70 border border-chaos-orange text-xs font-bold text-orange-100">${esc(ui.toast)}</div>` : ''}
                  <div class="space-y-3">${bonusList.map((b) => { const u = hasPass && (!!bMap[b.id] || !!state.eduBypass); return renderProjectCard(b, u, !!(p.logs || {})[b.id], true, u, hasPass, w.color); }).join('')}</div>
                </section>
              </div>`}
        </main>`;
    },

    renderEnroll() {
      const { ui, CONFIG, STANDARDS, WINGS, esc } = CCL, missing = CONFIG.vendorAddress.includes('INSERT') || CONFIG.vendorEin.includes('INSERT');
      return `
        <main class="max-w-4xl mx-auto px-4 py-6 space-y-5">
          ${missing ? `<div class="bg-amber-950/80 border-2 border-chaos-orange rounded-xl p-3 text-xs text-amber-100"><strong>Owner Setup:</strong> Update <code>vendorAddress</code> & <code>vendorEin</code> in <code>data.js</code> once LLC/EIN arrive.</div>` : ''}
          <section class="bg-chaos-panel border border-chaos-cyan/40 rounded-2xl p-5 space-y-4">
            <h1 class="text-2xl font-black text-white">100% Digital STEM Pass • Instant Access</h1>
            <p class="text-xs sm:text-sm text-slate-200">Equal pricing parity for all families. Includes <strong>4 top-played physics/logic games + 4 signature messy builds + 12 coin-unlockable bonus activities</strong>.</p>
            <div class="grid sm:grid-cols-3 gap-3 text-xs">
              ${[['Single STEM Category', '$29', '1 Game + Signature Build + 3 Bonus Unlocks (12 Mo).', CONFIG.stripeSingleUrl], ['Complete S-T-E-M Pass', '$79', 'ALL 4 Games + ALL 16 Projects + Certificates (12 Mo).', CONFIG.stripeAllUrl], ['Co-Op 15-Seat Pack', '$249', 'All-Access S-T-E-M for 15 students (12 Mo).', CONFIG.stripeCoopUrl]].map(([t, pr, d, link]) => `
                <div class="bg-chaos-card border border-slate-700 rounded-xl p-4 flex flex-col justify-between">
                  <div><div class="font-black text-chaos-cyan">${t}</div><div class="text-2xl font-black text-white mt-1">${pr}</div><p class="text-slate-200 mt-1.5">${d}</p></div>
                  ${link ? `<a href="${esc(link)}" target="_blank" rel="noopener" class="mt-3 block text-center py-2 rounded-lg bg-slate-100 text-slate-950 font-black">Pay by Card</a>` : `<div class="mt-3 text-[11px] text-slate-300">Use EFA Direct Pay below ($0 upfront)</div>`}
                </div>`).join('')}
            </div>
            <div class="grid sm:grid-cols-2 gap-2 pt-2">${STANDARDS.map(([c, d]) => `<div class="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs"><div class="font-bold text-chaos-cyan">${esc(c)}</div><div class="text-slate-200">${esc(d)}</div></div>`).join('')}</div>
            <div class="bg-orange-950/35 border border-chaos-orange/60 rounded-xl p-3 text-xs text-orange-100"><strong>Arkansas EFA Notice:</strong> Use Direct Pay below rather than paying out-of-pocket for reimbursement without