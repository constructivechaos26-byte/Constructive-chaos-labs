window.CCL = window.CCL || {};

(() => {
  const CCL = window.CCL;
  const STORAGE_KEY = 'cclabs_v41_state';
  const LOGOS = ['./logo.png', './logo.jpeg', './logo.jpg'];

  CCL.IS_LOCAL = ['file:', ''].includes(location.protocol) || ['localhost', '127.0.0.1'].includes(location.hostname);
  CCL.IS_FB = /FBAN|FBAV|Instagram/i.test(navigator.userAgent || '');
  CCL.esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  CCL.logoImg = (cls) => {
    const err = `var a=${JSON.stringify(LOGOS).replace(/"/g, '&quot;')},i=Number(this.dataset.i||0)+1;if(i<a.length){this.dataset.i=i;this.src=a[i];}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-block';}`;
    return `
      <span class="relative inline-flex shrink-0 items-center justify-center">
        <img src="${LOGOS[0]}" alt="Constructive Chaos Labs" class="${cls}" onerror="${err}" />
        <svg viewBox="0 0 64 64" style="display:none" class="${cls}" aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="12" fill="#12151A" stroke="#00E5FF" stroke-width="2.5"/>
          <path d="M14 18H30V46H14Z" fill="none" stroke="#00E5FF" stroke-width="2.5"/>
          <path d="M34 18H50V46H34Z" fill="none" stroke="#FF6B00" stroke-width="2.5"/>
          <circle cx="16" cy="14" r="3.5" fill="#00E5FF"/><circle cx="48" cy="50" r="4" fill="#FF6B00"/>
        </svg>
      </span>`;
  };

  CCL.makeProfile = (id, nickname) => ({
    id, nickname, chaosCoins: 50, bestStars: {},
    firstWin: {}, bountyClaimed: {}, mergeAwarded: {},
    bonusUnlocked: {}, logs: {}, quizBest: {}, quizAwarded: {},
  });

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '');
      if (p && Array.isArray(p.profiles) && p.profiles.length) return p;
    } catch {}
    return {
      activeProfileId: 'p1', profiles: [CCL.makeProfile('p1', 'Builder 1')],
      muted: false, voice: false, eduBypass: false,
      license: { unlocked: false, tier: 'free', key: '' },
    };
  }

  CCL.state = loadState();
  CCL.saveState = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(CCL.state)); } catch {} };
  CCL.activeProfile = () => CCL.state.profiles.find((p) => p.id === CCL.state.activeProfileId) || CCL.state.profiles[0];
  CCL.hasAccess = (wing) => {
    const l = CCL.state.license;
    return !!l.unlocked && (l.tier === 'all_access' || l.tier === 'coop' || l.tier === wing);
  };

  CCL.exportSave = () => {
    try { return 'CCL1-' + btoa(unescape(encodeURIComponent(JSON.stringify(CCL.state)))); } catch { return ''; }
  };
  CCL.importSave = (raw) => {
    try {
      const clean = String(raw || '').trim().replace(/^CCL1-/, '');
      const parsed = JSON.parse(decodeURIComponent(escape(atob(clean))));
      if (!parsed || !Array.isArray(parsed.profiles) || !parsed.profiles.length) return false;
      CCL.state = parsed; CCL.saveState(); return true;
    } catch { return false; }
  };

  CCL.ui = {
    view: 'home', wing: 'eng', tab: 'game', gameLvl: 1, quizWing: 'science',
    modal: null, certName: '', toast: '', printId: null,
    quizAns: {}, quizMsg: '', invoiceMsg: '', invoiceErr: '', invoiceHtml: '',
    unlockMsg: '', verifying: false,
  };

  let audioCtx = null;
  CCL.playTone = (type) => {
    if (CCL.state.muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator(), g = audioCtx.createGain(), now = audioCtx.currentTime;
      osc.connect(g); g.connect(audioCtx.destination);
      if (type === 'tap') { osc.type = 'triangle'; osc.frequency.setValueAtTime(460, now); osc.frequency.exponentialRampToValueAtTime(680, now + 0.05); g.gain.setValueAtTime(0.06, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.07); osc.start(now); osc.stop(now + 0.07); }
      else if (type === 'coin') { osc.type = 'sine'; osc.frequency.setValueAtTime(700, now); osc.frequency.setValueAtTime(980, now + 0.06); g.gain.setValueAtTime(0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.2); osc.start(now); osc.stop(now + 0.2); }
      else if (type === 'win') { osc.type = 'triangle'; osc.frequency.setValueAtTime(523, now); osc.frequency.setValueAtTime(659, now + 0.08); osc.frequency.setValueAtTime(784, now + 0.16); g.gain.setValueAtTime(0.1, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.34); osc.start(now); osc.stop(now + 0.34); }
      else { osc.type = 'sawtooth'; osc.frequency.setValueAtTime(180, now); osc.frequency.exponentialRampToValueAtTime(70, now + 0.22); g.gain.setValueAtTime(0.09, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.24); osc.start(now); osc.stop(now + 0.24); }
    } catch {}
  };

  CCL.speak = (text) => {
    if (!CCL.state.voice) return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text); u.rate = 1.0;
        window.speechSynthesis.speak(u);
      }
    } catch {}
  };

  function deviceId() {
    try {
      let id = localStorage.getItem('ccl_did');
      if (!id) { id = 'd_' + Math.random().toString(36).slice(2, 10); localStorage.setItem('ccl_did', id); }
      return id;
    } catch { return 'd_local'; }
  }

  CCL.verifyLicenseKey = async (raw) => {
    const key = String(raw || '').trim().toUpperCase();
    if (!key) return { ok: false, msg: 'Enter your 12-month License Key.' };
    if (!CCL.CONFIG.verifyWorkerUrl) return { ok: false, msg: 'Key server not connected yet. Set verifyWorkerUrl in data.js.' };
    const ctrl = new AbortController(), tid = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res = await fetch(CCL.CONFIG.verifyWorkerUrl, {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, deviceId: deviceId() }),
      });
      clearTimeout(tid);
      const data = await res.json();
      if (!res.ok || !data.valid) return { ok: false, msg: data.error || 'Invalid, expired, or device-limit reached.' };
      CCL.state.license = { unlocked: true, tier: data.tier || 'all_access', key }; CCL.saveState();
      return { ok: true, msg: 'Unlocked! Full access activated.' };
    } catch {
      clearTimeout(tid);
      return { ok: false, msg: 'Connection timed out or network error. Retry on stable Wi-Fi/4G.' };
    }
  };

  CCL.claimStripeSession = async () => {
    try {
      const sid = new URLSearchParams(location.search).get('session_id');
      if (!sid || !CCL.CONFIG.verifyWorkerUrl) return null;
      const base = CCL.CONFIG.verifyWorkerUrl.replace(/\/verify\/?$/, '');
      const res = await fetch(`${base}/claim?session_id=${encodeURIComponent(sid)}&deviceId=${encodeURIComponent(deviceId())}`);
      const data = await res.json();
      if (res.ok && data.valid && data.key) {
        CCL.state.license = { unlocked: true, tier: data.tier || 'all_access', key: data.key };
        CCL.saveState();
        history.replaceState({}, '', location.pathname);
        return data.key;
      }
    } catch {}
    return null;
  };

  CCL.downloadEfaInvoice = (studentName, parentName, parentEmail, skuId, wingChoice, termType) => {
    const cfg = CCL.CONFIG, st = String(studentName || '').trim(), pr = String(parentName || '').trim(), em = String(parentEmail || '').trim();
    if (!st || !pr || !em) return { ok: false, err: 'Please fill in Student Name, Parent Name, and Email (no blank spaces).' };
    if (!CCL.IS_LOCAL && (cfg.vendorAddress.includes('INSERT') || cfg.vendorEin.includes('INSERT'))) {
      return { ok: false, err: 'Owner Setup Required: Update vendorAddress & vendorEin in data.js before generating live EFA invoices.' };
    }
    const now = new Date(), yr = now.getFullYear();
    const invId = `INV-${yr}-${Date.now().toString(36).toUpperCase().slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
    const fmt = (d) => `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
    const start = fmt(now);
    const end = termType === 'june_30' ? `06/30/${now.getMonth() >= 6 ? yr + 1 : yr}` : fmt(new Date(yr + 1, now.getMonth(), now.getDate() - 1));
    const wingTitle = (CCL.WINGS[wingChoice] && CCL.WINGS[wingChoice].label) || 'Science';
    const map = {
      single: [29, `Single STEM Category (${wingTitle}) Digital Curriculum (1 Student, 12-Mo)`],
      all_access: [79, 'Complete S-T-E-M All-Access Digital Curriculum (4 Games + 16 Builds, 1 Student)'],
      coop: [249, 'Complete S-T-E-M Co-Op / Microschool License (15 Seats, 12-Mo)'],
    };
    const [price, title] = map[skuId] || map.all_access;

    CCL.ui.invoiceHtml = `
      <div class="print-sheet bg-white text-slate-900 rounded-xl p-4 text-xs space-y-2 border-2 border-slate-300">
        <div class="flex justify-between font-bold border-b pb-2"><span>${CCL.esc(cfg.vendorName)}</span><span>${invId}</span></div>
        <div><strong>Student:</strong> ${CCL.esc(st)} | <strong>Parent:</strong> ${CCL.esc(pr)} (${CCL.esc(em)})</div>
        <div><strong>Service Period:</strong> ${start} – ${end} | <strong>Category:</strong> Curriculum & Educational Software</div>
        <div><strong>Item:</strong> ${CCL.esc(title)} — <strong>$${price.toFixed(2)} USD</strong></div>
        <div class="text-[11px] text-slate-600">${CCL.esc(cfg.vendorAddress)} | EIN: ${CCL.esc(cfg.vendorEin)} | Equal Pricing Parity & EFA-Only Refunds</div>
      </div>`;

    if (CCL.IS_FB || !window.jspdf || !window.jspdf.jsPDF) {
      return { ok: true, id: invId, note: CCL.IS_FB ? 'Facebook browser may block PDF downloads—open in Chrome/Safari or print the invoice card below!' : 'PDF engine offline—print the invoice card below!' };
    }
    const { jsPDF } = window.jspdf, doc = new jsPDF({ format: 'letter', unit: 'pt' }), m = 48, pw = 612, cw = pw - m * 2;
    doc.setFillColor(13, 17, 23); doc.rect(0, 0, pw, 108, 'F');
    doc.setTextColor(0, 229, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(19); doc.text(cfg.vendorName, m, 42);
    doc.setTextColor(255, 107, 0); doc.setFontSize(10); doc.text('ORGANIZED MAYHEM • K-12 INTERACTIVE STEM CURRICULUM', m, 62);
    doc.setTextColor(226, 232, 240); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
    doc.text(`https://constructivechaoslabs.com  |  ${cfg.vendorEmail}`, m, 80);
    doc.text(`${cfg.vendorAddress}  |  EIN: ${cfg.vendorEin}`, m, 95);
    doc.setTextColor(15, 23, 42); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text('ITEMIZED EDUCATIONAL CURRICULUM INVOICE', m, 144);
    doc.setFontSize(10); doc.setFont('helvetica', 'normal');
    doc.text(`Invoice #: ${invId}   |   Issue Date: ${start}   |   Service Period: ${start} – ${end}`, m, 168);
    doc.text('Vendor Category: Product Vendor - Curriculum (Self-Paced Educational Software)', m, 184);
    doc.setFillColor(248, 250, 252); doc.setDrawColor(203, 213, 225); doc.roundedRect(m, 202, cw, 64, 4, 4, 'FD');
    doc.setFont('helvetica', 'bold'); doc.text('STUDENT / PURCHASER RECORD (ONE INVOICE PER STUDENT):', m + 12, 222);
    doc.setFont('helvetica', 'normal'); doc.text(`Student: ${st}   |   Parent/Educator: ${pr} (${em})`, m + 12, 242);
    doc.setFillColor(15, 23, 42); doc.rect(m, 286, cw, 24, 'F'); doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    doc.text('ITEM (SINGLE CATEGORY: CURRICULUM & EDUCATIONAL SOFTWARE)', m + 10, 302); doc.text('AMOUNT', pw - m - 56, 302);
    doc.setTextColor(15, 23, 42); doc.setFontSize(10); const tL = doc.splitTextToSize(title, cw - 85); doc.text(tL, m + 10, 330);
    doc.setFont('helvetica', 'bold'); doc.text(`$${price.toFixed(2)}`, pw - m - 56, 330);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    const dL = doc.splitTextToSize('Cloud-hosted K-12 STEM curriculum: interactive physics/logic simulations, step-by-step hands-on household experiment guides, Arkansas Academic Standards alignment, per-subject Mastery Quizzes, and Lab Certificates. Self-paced software only — no live tutoring or physical toys.', cw - 85);
    doc.text(dL, m + 10, 332 + tL.length * 13);
    const bY = 348 + tL.length * 13 + dL.length * 11; doc.line(m, bY, pw - m, bY);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(`TOTAL DUE: $${price.toFixed(2)} USD`, pw - m - 150, bY + 26);
    doc.setFillColor(241, 245, 249); doc.roundedRect(m, bY + 46, cw, 92, 4, 4, 'F');
    doc.setFontSize(8.5); doc.setFont('helvetica', 'normal');
    doc.text(['1. Upload inside ClassWallet -> Pay Vendor (Direct Pay) under Curriculum / Educational Software.', `2. Reference ${invId}. Access activates upon ADE / program approval.`, '3. Equal Pricing Parity ($0 extra surcharge) & EFA-Only Refunds (returned strictly to ClassWallet EFA).'], m + 12, bY + 66, { maxWidth: cw - 24, lineHeightFactor: 1.4 });
    doc.save(`Constructive-Chaos-EFA-${invId}.pdf`);
    return { ok: true, id: invId, note: `Invoice ${invId} downloaded! Upload inside ClassWallet → Pay Vendor.` };
  };
})();