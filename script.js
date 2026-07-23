/**
 * Dashboard Detective — Case 001: The Vanishing Revenue
 * Vanilla JS game systems: state, save/load, screens, investigation, scoring
 */

(function () {
  "use strict";

  /* ========================================================================
     CONSTANTS & DATA
     ======================================================================== */

  const STORAGE_KEY = "dashboardDetective_case001";
  const IMPORTANT_EVIDENCE_IDS = [
    "revenue_stable",
    "sales_mismatch",
    "marketing_stable",
    "inventory_ok",
    "overnight_spike",
    "barcode_error",
  ];

  const EVIDENCE = {
    revenue_stable: {
      id: "revenue_stable",
      title: "Revenue Did Not Collapse",
      source: "Executive Report",
      description:
        "June revenue remained close to May levels, contradicting claims of mass customer abandonment.",
      weakens: ["demand"],
      supports: ["shipping_error"],
    },
    sales_mismatch: {
      id: "sales_mismatch",
      title: "Sales Do Not Explain the Loss",
      source: "Sales Records",
      description:
        "Orders fell by only 15 and revenue by ~1.1%, yet profit dropped 32%. The sales decline cannot explain the loss.",
      weakens: ["demand"],
      supports: ["shipping_error"],
    },
    marketing_stable: {
      id: "marketing_stable",
      title: "Marketing Performance Was Stable",
      source: "Marketing Report",
      description:
        "Ad spend, visits, and conversion changed only slightly—far too little to cause a 32% profit drop.",
      weakens: ["marketing"],
      supports: ["shipping_error"],
    },
    inventory_ok: {
      id: "inventory_ok",
      title: "Inventory Loss Was Minimal",
      source: "Inventory Report",
      description:
        "Damaged units were minimal across all product lines. No pattern of large-scale inventory disappearance.",
      weakens: ["theft"],
      supports: ["shipping_error"],
    },
    overnight_spike: {
      id: "overnight_spike",
      title: "Overnight Shipping Spike",
      source: "Shipping Report",
      description:
        "June extra shipping fees jumped to $8,740. 312 orders used overnight delivery versus a normal 18–25.",
      supports: ["shipping_error"],
      weakens: ["demand", "marketing", "theft"],
    },
    barcode_error: {
      id: "barcode_error",
      title: "Barcode Classification Error",
      source: "Employee Interview — Maya Torres",
      description:
        "A barcode-system update incorrectly marked hundreds of regular orders as urgent medical supplies, forcing overnight upgrades.",
      supports: ["shipping_error"],
      weakens: ["demand", "marketing", "theft"],
    },
  };

  const THEORIES = {
    demand: {
      id: "demand",
      title: "Customer demand collapsed",
    },
    marketing: {
      id: "marketing",
      title: "Marketing campaign failed",
    },
    theft: {
      id: "theft",
      title: "Inventory theft occurred",
    },
    shipping_error: {
      id: "shipping_error",
      title: "Shipping costs increased because of a barcode-system error",
    },
  };

  const INTERVIEW = {
    volume: {
      id: "volume",
      question: "Did order volume change?",
      answer:
        "Not really. June felt about as busy as May. We were packing roughly the same number of boxes every day. If customers were leaving, I would have noticed empty carts in the staging area.",
    },
    inventory: {
      id: "inventory",
      question: "Were there inventory problems?",
      answer:
        "Nothing unusual. Counts matched the system within normal shrinkage. Damaged gear was the usual handful of scuffed boots and torn tent bags. No missing pallets.",
    },
    overnight: {
      id: "overnight",
      question: "Why were so many orders shipped overnight?",
      answer:
        "That is the strange part. Overnight labels started printing on ordinary hiking-gear orders—hundreds of them. The shipping console treated them like priority medical freight. We followed the labels because the system said urgent.",
    },
    system: {
      id: "system",
      question: "Did any system change recently?",
      answer:
        "Yes. IT pushed a barcode-system update at the end of May. After that, the scanner started tagging regular customer orders as “urgent medical supplies.” Shipping auto-upgraded those to overnight. Nobody caught it until the fee report landed.",
      unlocksEvidence: "barcode_error",
    },
  };

  const DEDUCTION_QUESTIONS = [
    {
      id: "q1",
      text: "What caused the profit decline?",
      options: [
        { id: "a", label: "Falling customer demand" },
        { id: "b", label: "Failed marketing campaign" },
        { id: "c", label: "Inventory theft" },
        {
          id: "d",
          label: "Excess overnight shipping fees caused by a system error",
        },
      ],
      correct: "d",
    },
    {
      id: "q2",
      text: "Which department should investigate the root cause?",
      options: [
        { id: "a", label: "Marketing" },
        {
          id: "b",
          label: "Information Technology and Warehouse Operations",
        },
        { id: "c", label: "Human Resources" },
        { id: "d", label: "Store Design" },
      ],
      correct: "b",
    },
    {
      id: "q3",
      text: "What should the company do first?",
      options: [
        { id: "a", label: "Increase advertising" },
        { id: "b", label: "Raise product prices" },
        {
          id: "c",
          label: "Correct the barcode classification and audit affected shipments",
        },
        { id: "d", label: "Close the lowest-performing store" },
      ],
      correct: "c",
    },
  ];

  const BRIEFING_PARAGRAPHS = [
    "Northstar Outfitters operates four regional stores.",
    "For several months, sales and profits increased steadily. In June, company profit suddenly dropped by 32%.",
    "The Chief Executive Officer believes customers are abandoning the company.",
    "The Operations Director believes the new marketing campaign failed.",
    "The Warehouse Manager believes the accounting system contains an error.",
    "You have been assigned to uncover the real cause.",
  ];

  const INTRO_LINES = [
    { text: "DASHBOARD DETECTIVE AGENCY", accent: true },
    { text: "SECURE ANALYTICS TERMINAL", accent: false },
    { text: "IDENTITY VERIFIED", accent: false },
    { text: "NEW CASE RECEIVED", accent: true },
  ];

  const SECTION_TITLES = {
    executive: "Executive Report",
    sales: "Sales Records",
    marketing: "Marketing Report",
    inventory: "Inventory Report",
    shipping: "Shipping Report",
    interview: "Employee Interview",
    evidence: "Evidence Board",
    deduction: "Final Deduction",
  };

  /* ========================================================================
     GAME STATE
     ======================================================================== */

  function createDefaultState() {
    return {
      version: 1,
      screen: "intro",
      section: null,
      evidence: [],
      interviewAsked: [],
      theoryConnections: {},
      notes: "",
      caseComplete: false,
      bestScore: 0,
      soundEnabled: true,
      startTime: null,
      elapsedMs: 0,
      visitedSections: [],
      observationsViewed: {},
      salesConclusionSeen: false,
      shippingSecondaryOpened: false,
      deductionAnswers: {},
      lastOutcome: null,
      hasSave: false,
      introDone: false,
    };
  }

  let state = createDefaultState();
  let typewriterToken = 0;
  let notesSaveTimer = null;
  let audioCtx = null;
  let dialogResolve = null;
  let reducedMotion = false;

  /* ========================================================================
     DOM REFS
     ======================================================================== */

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const els = {
    intro: $("#screen-intro"),
    title: $("#screen-title"),
    briefing: $("#screen-briefing"),
    desk: $("#screen-desk"),
    outcome: $("#screen-outcome"),
    introLines: $("#intro-lines"),
    btnSkipIntro: $("#btn-skip-intro"),
    btnNewGame: $("#btn-new-game"),
    btnContinue: $("#btn-continue"),
    btnReset: $("#btn-reset"),
    btnSoundToggle: $("#btn-sound-toggle"),
    briefingText: $("#briefing-text"),
    btnBriefingSkip: $("#btn-briefing-skip"),
    btnEnterDesk: $("#btn-enter-desk"),
    deskHub: $("#desk-hub"),
    deskReport: $("#desk-report"),
    reportTitle: $("#report-title"),
    reportContent: $("#report-content"),
    btnBackDesk: $("#btn-back-desk"),
    btnDeskMenu: $("#btn-desk-menu"),
    btnDeskSound: $("#btn-desk-sound"),
    caseStatus: $("#case-status-text"),
    objective: $("#objective-text"),
    evidenceCount: $("#evidence-count-text"),
    progressBar: $("#progress-bar"),
    progressFill: $("#progress-fill"),
    progressLabel: $("#progress-label"),
    notes: $("#detective-notes"),
    notesStatus: $("#notes-status"),
    outcomeStamp: $("#outcome-stamp"),
    outcomeTitle: $("#outcome-title"),
    outcomeRank: $("#outcome-rank"),
    outcomeBody: $("#outcome-body"),
    debrief: $("#debrief"),
    btnReturnInv: $("#btn-return-investigation"),
    btnReplay: $("#btn-replay"),
    btnOutcomeMenu: $("#btn-outcome-menu"),
    dialogOverlay: $("#dialog-overlay"),
    dialogTitle: $("#dialog-title"),
    dialogMessage: $("#dialog-message"),
    dialogCancel: $("#dialog-cancel"),
    dialogConfirm: $("#dialog-confirm"),
    toast: $("#toast"),
  };

  /* ========================================================================
     STORAGE
     ======================================================================== */

  function safeParse(raw) {
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      return data;
    } catch {
      return null;
    }
  }

  function sanitizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== "object") return base;

    const evidence = Array.isArray(raw.evidence)
      ? raw.evidence.filter((id) => EVIDENCE[id])
      : [];
    const interviewAsked = Array.isArray(raw.interviewAsked)
      ? raw.interviewAsked.filter((id) => INTERVIEW[id])
      : [];
    const visitedSections = Array.isArray(raw.visitedSections)
      ? raw.visitedSections.filter((s) => SECTION_TITLES[s])
      : [];

    const theoryConnections = {};
    if (raw.theoryConnections && typeof raw.theoryConnections === "object") {
      Object.keys(EVIDENCE).forEach((eid) => {
        const tid = raw.theoryConnections[eid];
        if (tid && THEORIES[tid]) theoryConnections[eid] = tid;
      });
    }

    const observationsViewed = {};
    if (raw.observationsViewed && typeof raw.observationsViewed === "object") {
      ["orders", "revenue", "profit"].forEach((k) => {
        if (raw.observationsViewed[k]) observationsViewed[k] = true;
      });
    }

    const deductionAnswers = {};
    if (raw.deductionAnswers && typeof raw.deductionAnswers === "object") {
      DEDUCTION_QUESTIONS.forEach((q) => {
        if (typeof raw.deductionAnswers[q.id] === "string") {
          deductionAnswers[q.id] = raw.deductionAnswers[q.id];
        }
      });
    }

    return {
      ...base,
      version: 1,
      screen: typeof raw.screen === "string" ? raw.screen : "title",
      section: SECTION_TITLES[raw.section] ? raw.section : null,
      evidence,
      interviewAsked,
      theoryConnections,
      notes: typeof raw.notes === "string" ? raw.notes.slice(0, 4000) : "",
      caseComplete: Boolean(raw.caseComplete),
      bestScore:
        typeof raw.bestScore === "number" && raw.bestScore >= 0
          ? Math.min(100, Math.round(raw.bestScore))
          : 0,
      soundEnabled: raw.soundEnabled !== false,
      startTime: typeof raw.startTime === "number" ? raw.startTime : null,
      elapsedMs: typeof raw.elapsedMs === "number" ? raw.elapsedMs : 0,
      visitedSections,
      observationsViewed,
      salesConclusionSeen: Boolean(raw.salesConclusionSeen),
      shippingSecondaryOpened: Boolean(raw.shippingSecondaryOpened),
      deductionAnswers,
      lastOutcome: raw.lastOutcome && typeof raw.lastOutcome === "object" ? raw.lastOutcome : null,
      hasSave: Boolean(raw.hasSave),
      introDone: Boolean(raw.introDone),
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = safeParse(raw);
      if (!parsed) {
        localStorage.removeItem(STORAGE_KEY);
        return createDefaultState();
      }
      return sanitizeState(parsed);
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      const hasProgress =
        state.caseComplete ||
        (state.evidence && state.evidence.length > 0) ||
        (state.visitedSections && state.visitedSections.length > 0) ||
        (state.interviewAsked && state.interviewAsked.length > 0) ||
        (state.notes && state.notes.trim().length > 0) ||
        state.screen === "desk" ||
        state.screen === "briefing" ||
        state.screen === "outcome" ||
        Boolean(state.startTime);

      const payload = {
        ...state,
        hasSave: hasProgress,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      state.hasSave = hasProgress;
    } catch (err) {
      console.warn("Could not save progress:", err);
    }
  }

  function clearSave() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    const sound = state.soundEnabled;
    const best = state.bestScore;
    state = createDefaultState();
    state.soundEnabled = sound;
    state.bestScore = best;
    state.introDone = true;
    state.screen = "title";
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...state,
          hasSave: false,
          soundEnabled: sound,
          bestScore: best,
          introDone: true,
        })
      );
    } catch {
      /* ignore */
    }
  }

  /* ========================================================================
     AUDIO (Web Audio API)
     ======================================================================== */

  function ensureAudio() {
    if (!audioCtx) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      } catch {
        audioCtx = null;
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration, type, gain) {
    if (!state.soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type || "square";
      osc.frequency.value = freq;
      g.gain.value = gain || 0.03;
      osc.connect(g);
      g.connect(audioCtx.destination);
      const now = audioCtx.currentTime;
      g.gain.setValueAtTime(gain || 0.03, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      /* ignore audio errors */
    }
  }

  function sfxClick() {
    playTone(420, 0.06, "square", 0.025);
  }

  function sfxConfirm() {
    playTone(520, 0.07, "square", 0.03);
    setTimeout(() => playTone(680, 0.08, "square", 0.025), 60);
  }

  function sfxEvidence() {
    playTone(440, 0.08, "triangle", 0.04);
    setTimeout(() => playTone(660, 0.1, "triangle", 0.035), 80);
    setTimeout(() => playTone(880, 0.12, "triangle", 0.03), 160);
  }

  function sfxAlert() {
    playTone(220, 0.1, "sawtooth", 0.02);
  }

  /* ========================================================================
     UI HELPERS
     ======================================================================== */

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function showToast(message, kind) {
    els.toast.hidden = false;
    els.toast.textContent = message;
    els.toast.className = "toast" + (kind ? " " + kind : "");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      els.toast.hidden = true;
    }, 2800);
  }

  function showDialog(title, message, confirmLabel, cancelLabel) {
    return new Promise((resolve) => {
      dialogResolve = resolve;
      els.dialogTitle.textContent = title;
      els.dialogMessage.textContent = message;
      els.dialogConfirm.textContent = confirmLabel || "Confirm";
      if (cancelLabel === null) {
        els.dialogCancel.hidden = true;
      } else {
        els.dialogCancel.hidden = false;
        els.dialogCancel.textContent = cancelLabel || "Cancel";
      }
      els.dialogOverlay.hidden = false;
      els.dialogConfirm.focus();
    });
  }

  function closeDialog(result) {
    els.dialogOverlay.hidden = true;
    if (dialogResolve) {
      const r = dialogResolve;
      dialogResolve = null;
      r(result);
    }
  }

  function hideAllScreens() {
    [els.intro, els.title, els.briefing, els.desk, els.outcome].forEach((el) => {
      el.hidden = true;
    });
  }

  function updateSoundButtons() {
    const label = state.soundEnabled ? "Sound: On" : "Sound: Off";
    els.btnSoundToggle.textContent = label;
    els.btnSoundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
    els.btnDeskSound.textContent = state.soundEnabled ? "🔊" : "🔇";
    els.btnDeskSound.setAttribute("aria-pressed", String(state.soundEnabled));
    els.btnDeskSound.setAttribute(
      "aria-label",
      state.soundEnabled ? "Mute sound" : "Unmute sound"
    );
  }

  function hasContinuableSave() {
    if (!state.hasSave) return false;
    if (state.caseComplete) return false;
    return (
      state.screen === "desk" ||
      state.screen === "briefing" ||
      Boolean(state.startTime) ||
      (state.evidence && state.evidence.length > 0) ||
      (state.visitedSections && state.visitedSections.length > 0) ||
      (state.notes && state.notes.trim().length > 0)
    );
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return m + "m " + String(s).padStart(2, "0") + "s";
  }

  function markPressed(btn) {
    btn.classList.add("is-pressed");
    setTimeout(() => btn.classList.remove("is-pressed"), 120);
  }

  /* ========================================================================
     TYPEWRITER
     ======================================================================== */

  function typewriter(container, paragraphs, options) {
    const opts = options || {};
    const token = ++typewriterToken;
    container.innerHTML = "";

    if (reducedMotion || opts.instant) {
      paragraphs.forEach((p, i) => {
        const el = document.createElement("p");
        if (opts.missionIndex === i) el.className = "mission";
        el.textContent = opts.missionIndex === i ? "Mission: " + p : p;
        container.appendChild(el);
      });
      if (opts.onComplete) opts.onComplete();
      return;
    }

    let pIndex = 0;
    let charIndex = 0;

    function nextParagraph() {
      if (token !== typewriterToken) return;
      if (pIndex >= paragraphs.length) {
        if (opts.onComplete) opts.onComplete();
        return;
      }
      const el = document.createElement("p");
      if (opts.missionIndex === pIndex) el.className = "mission";
      const prefix = opts.missionIndex === pIndex ? "Mission: " : "";
      el.textContent = prefix;
      container.appendChild(el);
      charIndex = 0;
      typeChars(el, paragraphs[pIndex], prefix);
    }

    function typeChars(el, text, prefix) {
      if (token !== typewriterToken) return;
      if (charIndex >= text.length) {
        pIndex++;
        setTimeout(nextParagraph, opts.paragraphDelay || 280);
        return;
      }
      el.textContent = prefix + text.slice(0, charIndex + 1);
      charIndex++;
      const delay = opts.charDelay || 16;
      setTimeout(() => typeChars(el, text, prefix), delay);
    }

    nextParagraph();
  }

  function cancelTypewriter() {
    typewriterToken++;
  }

  /* ========================================================================
     PROGRESS & SCORING
     ======================================================================== */

  function calcProgress() {
    let score = 0;
    const sectionWeight = 8;
    const evidenceWeight = 8;
    const interviewWeight = 4;
    const connectWeight = 4;

    score += Math.min(state.visitedSections.length, 8) * sectionWeight;
    score += Math.min(state.evidence.length, 6) * evidenceWeight;
    score += Math.min(state.interviewAsked.length, 4) * interviewWeight;

    const connections = Object.keys(state.theoryConnections).length;
    score += Math.min(connections, 4) * connectWeight;

    return Math.min(100, Math.round(score));
  }

  function calcTheoryConfidence() {
    const conf = {
      demand: 15,
      marketing: 15,
      theft: 15,
      shipping_error: 10,
    };

    Object.entries(state.theoryConnections).forEach(([eid, tid]) => {
      const ev = EVIDENCE[eid];
      if (!ev || !conf[tid]) return;
      if (ev.supports && ev.supports.includes(tid)) {
        conf[tid] += tid === "shipping_error" ? 18 : 8;
      }
      if (ev.weakens && ev.weakens.includes(tid)) {
        conf[tid] = Math.max(0, conf[tid] - 12);
      }
      // Wrong connection still adds a little noise but less
      if (
        (!ev.supports || !ev.supports.includes(tid)) &&
        (!ev.weakens || !ev.weakens.includes(tid))
      ) {
        conf[tid] += 3;
      }
    });

    // Automatic boosts from collected evidence toward truth
    if (state.evidence.includes("overnight_spike")) conf.shipping_error += 8;
    if (state.evidence.includes("barcode_error")) conf.shipping_error += 15;
    if (state.evidence.includes("revenue_stable")) {
      conf.demand = Math.max(0, conf.demand - 8);
      conf.shipping_error += 4;
    }
    if (state.evidence.includes("sales_mismatch")) {
      conf.demand = Math.max(0, conf.demand - 8);
      conf.shipping_error += 4;
    }
    if (state.evidence.includes("marketing_stable")) {
      conf.marketing = Math.max(0, conf.marketing - 10);
    }
    if (state.evidence.includes("inventory_ok")) {
      conf.theft = Math.max(0, conf.theft - 10);
    }

    Object.keys(conf).forEach((k) => {
      conf[k] = Math.max(0, Math.min(98, Math.round(conf[k])));
    });
    return conf;
  }

  function countCorrectConnections() {
    let n = 0;
    Object.entries(state.theoryConnections).forEach(([eid, tid]) => {
      const ev = EVIDENCE[eid];
      if (ev && ev.supports && ev.supports.includes(tid)) n++;
    });
    return n;
  }

  function calcFinalScore(correctAnswers) {
    // 45 for answers (15 each), 30 evidence, 15 connections, 10 efficiency
    const answerPts = Math.round((correctAnswers / 3) * 45);

    const importantCollected = state.evidence.filter((id) =>
      IMPORTANT_EVIDENCE_IDS.includes(id)
    ).length;
    const evidencePts = Math.round(
      (importantCollected / IMPORTANT_EVIDENCE_IDS.length) * 30
    );

    const goodConnections = countCorrectConnections();
    const connectPts = Math.round(
      (Math.min(goodConnections, 5) / 5) * 15
    );

    // Efficiency: reward focused play but do not punish exploring all reports
    const elapsed =
      state.elapsedMs ||
      (state.startTime ? Date.now() - state.startTime : 0);
    const minutes = elapsed / 60000;
    let efficiencyPts = 10;
    if (minutes > 25) efficiencyPts = 7;
    if (minutes > 40) efficiencyPts = 5;
    // Visiting all sections is encouraged — small bonus if they did
    if (state.visitedSections.length >= 6) {
      efficiencyPts = Math.min(10, efficiencyPts + 1);
    }

    return Math.min(
      100,
      Math.round(answerPts + evidencePts + connectPts + efficiencyPts)
    );
  }

  function getMissedEvidence() {
    return IMPORTANT_EVIDENCE_IDS.filter((id) => !state.evidence.includes(id)).map(
      (id) => EVIDENCE[id]
    );
  }

  /* ========================================================================
     SCREEN FLOW
     ======================================================================== */

  function showScreen(name) {
    hideAllScreens();
    state.screen = name;
    if (name === "intro") els.intro.hidden = false;
    if (name === "title") {
      els.title.hidden = false;
      refreshTitleScreen();
    }
    if (name === "briefing") els.briefing.hidden = false;
    if (name === "desk") {
      els.desk.hidden = false;
      showDeskHub();
    }
    if (name === "outcome") els.outcome.hidden = false;
    saveState();
  }

  function refreshTitleScreen() {
    updateSoundButtons();
    els.btnContinue.hidden = !hasContinuableSave();
  }

  async function runIntro() {
    showScreen("intro");
    els.introLines.innerHTML = "";
    cancelTypewriter();

    if (reducedMotion) {
      INTRO_LINES.forEach((line) => {
        const p = document.createElement("p");
        p.className = "intro-line" + (line.accent ? " accent" : "");
        p.textContent = line.text;
        els.introLines.appendChild(p);
      });
      setTimeout(() => finishIntro(), 600);
      return;
    }

    let i = 0;
    const token = ++typewriterToken;

    function next() {
      if (token !== typewriterToken) return;
      if (i >= INTRO_LINES.length) {
        setTimeout(() => {
          if (token === typewriterToken) finishIntro();
        }, 700);
        return;
      }
      const line = INTRO_LINES[i];
      const p = document.createElement("p");
      p.className = "intro-line" + (line.accent ? " accent" : "");
      p.textContent = line.text;
      els.introLines.appendChild(p);
      playTone(380 + i * 60, 0.05, "square", 0.02);
      i++;
      setTimeout(next, 750);
    }
    next();
  }

  function finishIntro() {
    cancelTypewriter();
    state.introDone = true;
    showScreen("title");
  }

  function startBriefing(instant) {
    showScreen("briefing");
    els.btnEnterDesk.hidden = true;
    els.btnBriefingSkip.hidden = false;
    const mission = "Determine why profit fell and identify the department responsible for the problem.";
    const paras = BRIEFING_PARAGRAPHS.concat([mission]);
    typewriter(els.briefingText, paras, {
      instant: instant || reducedMotion,
      missionIndex: paras.length - 1,
      onComplete: () => {
        els.btnEnterDesk.hidden = false;
        els.btnBriefingSkip.hidden = true;
      },
    });
  }

  function enterDesk() {
    if (!state.startTime) state.startTime = Date.now();
    state.section = null;
    showScreen("desk");
    sfxConfirm();
  }

  function showDeskHub() {
    state.section = null;
    els.deskHub.hidden = false;
    els.deskReport.hidden = true;
    updateDeskStatus();
    updateNavVisited();
    els.notes.value = state.notes || "";
    saveState();
  }

  function updateDeskStatus() {
    const progress = calcProgress();
    els.caseStatus.textContent = state.caseComplete
      ? "Closed"
      : "Open — Investigation Active";
    els.objective.textContent =
      "Determine why profit fell and identify the department responsible for the problem.";
    els.evidenceCount.textContent = state.evidence.length + " / 6";
    els.progressFill.style.width = progress + "%";
    els.progressBar.setAttribute("aria-valuenow", String(progress));
    els.progressLabel.textContent = progress + "%";
  }

  function updateNavVisited() {
    $$(".btn-nav").forEach((btn) => {
      const sec = btn.getAttribute("data-section");
      btn.classList.toggle("visited", state.visitedSections.includes(sec));
    });
  }

  function openSection(sectionId) {
    if (!SECTION_TITLES[sectionId]) return;
    if (!state.visitedSections.includes(sectionId)) {
      state.visitedSections.push(sectionId);
    }
    state.section = sectionId;
    els.deskHub.hidden = true;
    els.deskReport.hidden = false;
    els.reportTitle.textContent = SECTION_TITLES[sectionId];
    els.reportContent.innerHTML = "";
    const renderers = {
      executive: renderExecutive,
      sales: renderSales,
      marketing: renderMarketing,
      inventory: renderInventory,
      shipping: renderShipping,
      interview: renderInterview,
      evidence: renderEvidenceBoard,
      deduction: renderDeduction,
    };
    renderers[sectionId](els.reportContent);
    updateDeskStatus();
    saveState();
    sfxClick();
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }

  /* ========================================================================
     EVIDENCE COLLECTION
     ======================================================================== */

  function hasEvidence(id) {
    return state.evidence.includes(id);
  }

  function collectEvidence(id) {
    if (!EVIDENCE[id] || hasEvidence(id)) return false;
    state.evidence.push(id);
    saveState();
    sfxEvidence();
    showToast("Evidence secured: " + EVIDENCE[id].title, "evidence");
    updateDeskStatus();
    return true;
  }

  function makeCollectButton(id, parent) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-primary btn-collect";
    btn.dataset.evidenceId = id;
    if (hasEvidence(id)) {
      btn.textContent = "✓ Evidence Collected";
      btn.classList.add("collected");
      btn.disabled = true;
    } else {
      btn.textContent = "Collect Evidence: " + EVIDENCE[id].title;
      btn.addEventListener("click", () => {
        markPressed(btn);
        if (collectEvidence(id)) {
          btn.textContent = "✓ Evidence Collected";
          btn.classList.add("collected");
          btn.disabled = true;
        }
      });
    }
    parent.appendChild(btn);
    return btn;
  }

  /* ========================================================================
     REPORT RENDERERS
     ======================================================================== */

  function renderExecutive(root) {
    root.innerHTML = `
      <div class="report-panel">
        <h3>Confidential Executive Summary</h3>
        <p>June profit declined by <strong>32%</strong>.</p>
        <p>Executives believe declining customer demand is responsible.</p>
        <p>No department has accepted responsibility.</p>
        <div class="clue-box">
          <p class="clue-label">ANALYTICAL NOTE</p>
          <p>Revenue remained close to May levels.</p>
        </div>
        <div id="exec-collect"></div>
      </div>
    `;
    makeCollectButton("revenue_stable", root.querySelector("#exec-collect"));
  }

  function renderSales(root) {
    root.innerHTML = `
      <div class="report-panel">
        <h3>Monthly Sales Ledger</h3>
        <div class="table-wrap">
          <table class="data-table stackable" aria-label="Sales records by month">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Orders</th>
                <th scope="col">Revenue</th>
                <th scope="col">Profit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-label="Month">March</td>
                <td data-label="Orders">1,180</td>
                <td data-label="Revenue">$94,400</td>
                <td data-label="Profit">$22,800</td>
              </tr>
              <tr>
                <td data-label="Month">April</td>
                <td data-label="Orders">1,240</td>
                <td data-label="Revenue">$99,200</td>
                <td data-label="Profit">$24,600</td>
              </tr>
              <tr>
                <td data-label="Month">May</td>
                <td data-label="Orders">1,310</td>
                <td data-label="Revenue">$104,800</td>
                <td data-label="Profit">$26,200</td>
              </tr>
              <tr class="highlight-row">
                <td data-label="Month">June</td>
                <td data-label="Orders">1,295</td>
                <td data-label="Revenue">$103,600</td>
                <td data-label="Profit">$17,816</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3 style="margin-top:1rem;border:none;padding:0;color:var(--amber);font-size:0.85rem;">Inspect Observations</h3>
        <div class="observation-list" id="obs-list"></div>
        <div id="sales-conclusion"></div>
        <div id="sales-collect"></div>
      </div>
    `;

    const observations = [
      { id: "orders", label: "Orders decreased by only 15." },
      { id: "revenue", label: "Revenue decreased by approximately 1.1%." },
      { id: "profit", label: "Profit decreased by 32%." },
    ];

    const list = root.querySelector("#obs-list");
    observations.forEach((obs) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-secondary obs-btn";
      btn.textContent = (state.observationsViewed[obs.id] ? "✓ " : "◇ ") + obs.label;
      if (state.observationsViewed[obs.id]) btn.classList.add("revealed");
      btn.addEventListener("click", () => {
        markPressed(btn);
        sfxClick();
        state.observationsViewed[obs.id] = true;
        btn.textContent = "✓ " + obs.label;
        btn.classList.add("revealed");
        maybeShowSalesConclusion(root);
        saveState();
      });
      list.appendChild(btn);
    });

    maybeShowSalesConclusion(root);
  }

  function maybeShowSalesConclusion(root) {
    const viewed = state.observationsViewed;
    if (!(viewed.orders && viewed.revenue && viewed.profit)) return;
    const box = root.querySelector("#sales-conclusion");
    const collect = root.querySelector("#sales-collect");
    if (!box || box.dataset.ready) {
      if (collect && !collect.dataset.ready) {
        makeCollectButton("sales_mismatch", collect);
        collect.dataset.ready = "1";
      }
      return;
    }
    box.dataset.ready = "1";
    box.innerHTML = `
      <div class="conclusion-box">
        <strong>Analytical Conclusion</strong><br>
        The profit decline is too large to be explained by the small sales decline.
      </div>
    `;
    state.salesConclusionSeen = true;
    if (collect && !collect.dataset.ready) {
      makeCollectButton("sales_mismatch", collect);
      collect.dataset.ready = "1";
    }
    saveState();
  }

  function renderMarketing(root) {
    root.innerHTML = `
      <div class="report-panel">
        <h3>Campaign Performance</h3>
        <div class="table-wrap">
          <table class="data-table stackable" aria-label="Marketing metrics">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Ad Spend</th>
                <th scope="col">Website Visits</th>
                <th scope="col">Conversion Rate</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-label="Month">May</td>
                <td data-label="Ad Spend">$12,000</td>
                <td data-label="Website Visits">48,500</td>
                <td data-label="Conversion Rate">2.70%</td>
              </tr>
              <tr>
                <td data-label="Month">June</td>
                <td data-label="Ad Spend">$12,400</td>
                <td data-label="Website Visits">49,200</td>
                <td data-label="Conversion Rate">2.63%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>The marketing campaign performed slightly worse but not enough to explain the profit decline.</p>
        <h3 style="margin-top:1rem;border:none;padding:0;color:var(--amber);font-size:0.85rem;">Marketing Director — Statement</h3>
        <blockquote class="quote-block">
          “We held spend nearly flat. Visits actually rose. Conversion dipped a fraction of a percent—normal weekly noise.”
          <cite>— Jordan Hale, Marketing Director</cite>
        </blockquote>
        <blockquote class="quote-block">
          “If demand had collapsed, our inbound inquiry queue would be empty. It is not.”
          <cite>— Jordan Hale, Marketing Director</cite>
        </blockquote>
        <blockquote class="quote-block">
          “I will not accept blame for a profit crash when the funnel metrics are essentially stable.”
          <cite>— Jordan Hale, Marketing Director</cite>
        </blockquote>
        <div id="mkt-collect"></div>
      </div>
    `;
    makeCollectButton("marketing_stable", root.querySelector("#mkt-collect"));
  }

  function renderInventory(root) {
    root.innerHTML = `
      <div class="report-panel">
        <h3>Warehouse Inventory Audit</h3>
        <div class="table-wrap">
          <table class="data-table stackable" aria-label="Inventory report">
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Units Received</th>
                <th scope="col">Units Sold</th>
                <th scope="col">Damaged Units</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-label="Product">Hiking Boots</td>
                <td data-label="Units Received">420</td>
                <td data-label="Units Sold">398</td>
                <td data-label="Damaged Units">4</td>
              </tr>
              <tr>
                <td data-label="Product">Tents</td>
                <td data-label="Units Received">215</td>
                <td data-label="Units Sold">207</td>
                <td data-label="Damaged Units">2</td>
              </tr>
              <tr>
                <td data-label="Product">Backpacks</td>
                <td data-label="Units Received">510</td>
                <td data-label="Units Sold">486</td>
                <td data-label="Damaged Units">5</td>
              </tr>
              <tr>
                <td data-label="Product">Jackets</td>
                <td data-label="Units Received">375</td>
                <td data-label="Units Sold">361</td>
                <td data-label="Damaged Units">3</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>The inventory data appears normal. Shrinkage and damage remain within expected ranges.</p>
        <div id="inv-collect"></div>
      </div>
    `;
    makeCollectButton("inventory_ok", root.querySelector("#inv-collect"));
  }

  function renderShipping(root) {
    root.innerHTML = `
      <div class="report-panel">
        <h3>Shipping Cost Register</h3>
        <div class="table-wrap">
          <table class="data-table stackable" aria-label="Shipping costs">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Shipments</th>
                <th scope="col">Standard Shipping Cost</th>
                <th scope="col">Extra Shipping Fees</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-label="Month">April</td>
                <td data-label="Shipments">1,240</td>
                <td data-label="Standard Shipping Cost">$8,680</td>
                <td data-label="Extra Shipping Fees">$420</td>
              </tr>
              <tr>
                <td data-label="Month">May</td>
                <td data-label="Shipments">1,310</td>
                <td data-label="Standard Shipping Cost">$9,170</td>
                <td data-label="Extra Shipping Fees">$510</td>
              </tr>
              <tr class="highlight-row">
                <td data-label="Month">June</td>
                <td data-label="Shipments">1,295</td>
                <td data-label="Standard Shipping Cost">$9,065</td>
                <td data-label="Extra Shipping Fees">$8,740</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="alert-box">
          <strong>Alert:</strong> June’s extra shipping fees increased dramatically—from hundreds of dollars to <strong>$8,740</strong>.
        </div>
        <button type="button" class="btn btn-secondary" id="btn-shipping-secondary">
          Open Secondary Report: June Shipping Exceptions
        </button>
        <div id="shipping-secondary" hidden></div>
        <div id="ship-collect"></div>
      </div>
    `;

    const btn = root.querySelector("#btn-shipping-secondary");
    const secondary = root.querySelector("#shipping-secondary");
    const collect = root.querySelector("#ship-collect");

    function showSecondary() {
      state.shippingSecondaryOpened = true;
      secondary.hidden = false;
      secondary.innerHTML = `
        <div class="clue-box" style="margin-top:1rem;">
          <p class="clue-label">JUNE SHIPPING EXCEPTIONS</p>
          <p><strong>312</strong> orders were sent using overnight delivery.</p>
          <p>Normal overnight orders per month: <strong>18–25</strong>.</p>
        </div>
      `;
      if (!collect.dataset.ready) {
        makeCollectButton("overnight_spike", collect);
        collect.dataset.ready = "1";
      }
      saveState();
      sfxAlert();
    }

    btn.addEventListener("click", () => {
      markPressed(btn);
      showSecondary();
    });

    if (state.shippingSecondaryOpened) showSecondary();
  }

  function renderInterview(root) {
    root.innerHTML = `
      <div class="report-panel">
        <h3>Interview Subject: Maya Torres</h3>
        <p style="font-size:0.8rem;color:var(--cream-muted);">Warehouse Associate · Night Shift · 4 years tenure</p>
        <div class="interview-log" id="interview-log" aria-live="polite"></div>
        <h3 style="margin-top:0.5rem;border:none;padding:0;color:var(--amber);font-size:0.85rem;">Select a question</h3>
        <div class="question-list" id="question-list"></div>
        <div id="interview-collect"></div>
      </div>
    `;

    const log = root.querySelector("#interview-log");
    const qList = root.querySelector("#question-list");
    const collect = root.querySelector("#interview-collect");

    function addBubble(speaker, text, cls) {
      const div = document.createElement("div");
      div.className = "chat-bubble " + cls;
      div.innerHTML =
        '<span class="speaker">' +
        speaker +
        "</span>" +
        escapeHtml(text);
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
    }

    // Replay prior Q&A
    if (state.interviewAsked.length === 0) {
      addBubble(
        "Maya Torres",
        "You’re the data detective? Fine—I’ll answer what I can. Just don’t make me fill out another form.",
        "maya"
      );
    } else {
      addBubble(
        "Maya Torres",
        "You’re the data detective? Fine—I’ll answer what I can. Just don’t make me fill out another form.",
        "maya"
      );
      state.interviewAsked.forEach((qid) => {
        const item = INTERVIEW[qid];
        if (!item) return;
        addBubble("Detective", item.question, "detective");
        addBubble("Maya Torres", item.answer, "maya");
      });
    }

    Object.values(INTERVIEW).forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-secondary";
      btn.textContent = item.question;
      if (state.interviewAsked.includes(item.id)) {
        btn.classList.add("asked");
        btn.disabled = true;
      }
      btn.addEventListener("click", () => {
        if (state.interviewAsked.includes(item.id)) return;
        markPressed(btn);
        sfxClick();
        state.interviewAsked.push(item.id);
        addBubble("Detective", item.question, "detective");
        btn.classList.add("asked");
        btn.disabled = true;

        // Unlock evidence collection as soon as the critical question is asked
        if (item.unlocksEvidence && !collect.dataset.ready) {
          makeCollectButton(item.unlocksEvidence, collect);
          collect.dataset.ready = "1";
        }

        setTimeout(() => {
          addBubble("Maya Torres", item.answer, "maya");
          if (item.unlocksEvidence) {
            showToast("New clue available from interview", "evidence");
          }
          saveState();
        }, reducedMotion ? 0 : 350);
        saveState();
      });
      qList.appendChild(btn);
    });

    // Barcode evidence only after the system-change question is asked
    if (state.interviewAsked.includes("system")) {
      makeCollectButton("barcode_error", collect);
      collect.dataset.ready = "1";
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderEvidenceBoard(root) {
    const conf = calcTheoryConfidence();
    const sortedTheories = Object.values(THEORIES).slice().sort((a, b) => {
      return (conf[b.id] || 0) - (conf[a.id] || 0);
    });
    const strongestId = sortedTheories[0] ? sortedTheories[0].id : null;

    let theoryHtml = '<div class="theory-grid">';
    sortedTheories.forEach((t) => {
      const pct = conf[t.id] || 0;
      const connected = Object.entries(state.theoryConnections)
        .filter(([, tid]) => tid === t.id)
        .map(([eid]) => EVIDENCE[eid].title);
      theoryHtml += `
        <div class="theory-card${t.id === strongestId && pct >= 40 ? " strongest" : ""}">
          <h4>${escapeHtml(t.title)}</h4>
          <div class="confidence-row">
            <div class="confidence-bar" role="presentation">
              <div class="confidence-fill" style="width:${pct}%"></div>
            </div>
            <span class="confidence-pct">${pct}%</span>
          </div>
          <p class="connected-evidence">${
            connected.length
              ? "Linked: " + escapeHtml(connected.join("; "))
              : "No evidence linked yet."
          }</p>
        </div>
      `;
    });
    theoryHtml += "</div>";

    root.innerHTML = `
      <div class="report-panel">
        <h3>Working Theories</h3>
        <p style="font-size:0.82rem;color:var(--cream-dim);">Connect evidence to theories. Confidence updates as you link findings.</p>
        ${theoryHtml}
      </div>
      <div class="report-panel">
        <h3>Evidence Dossier</h3>
        <div id="evidence-cards" class="evidence-cards"></div>
      </div>
    `;

    const cards = root.querySelector("#evidence-cards");
    if (state.evidence.length === 0) {
      cards.innerHTML =
        '<p class="empty-state">No evidence collected yet. Inspect reports and interview witnesses.</p>';
      return;
    }

    state.evidence.forEach((eid) => {
      const ev = EVIDENCE[eid];
      const card = document.createElement("article");
      card.className = "evidence-card";
      card.setAttribute("aria-label", ev.title);

      const supportText = (ev.supports || [])
        .map((id) => THEORIES[id].title)
        .join("; ");
      const weakenText = (ev.weakens || [])
        .map((id) => THEORIES[id].title)
        .join("; ");

      let stance = "";
      if (supportText) stance += "Supports: " + supportText + ". ";
      if (weakenText) stance += "Weakens: " + weakenText + ".";

      card.innerHTML = `
        <h4>${escapeHtml(ev.title)}</h4>
        <p class="evidence-meta">SOURCE: ${escapeHtml(ev.source)}</p>
        <p class="evidence-desc">${escapeHtml(ev.description)}</p>
        <p class="evidence-stance">${escapeHtml(stance.trim())}</p>
        <div class="connect-controls">
          <label for="connect-${eid}">Connect to theory</label>
          <select id="connect-${eid}" data-evidence="${eid}" aria-label="Connect ${escapeHtml(ev.title)} to a theory">
            <option value="">— Select theory —</option>
            ${Object.values(THEORIES)
              .map(
                (t) =>
                  `<option value="${t.id}"${
                    state.theoryConnections[eid] === t.id ? " selected" : ""
                  }>${escapeHtml(t.title)}</option>`
              )
              .join("")}
          </select>
          <button type="button" class="btn btn-small btn-secondary btn-clear-link" data-evidence="${eid}">Clear Link</button>
        </div>
      `;
      cards.appendChild(card);
    });

    cards.querySelectorAll("select").forEach((sel) => {
      sel.addEventListener("change", () => {
        const eid = sel.getAttribute("data-evidence");
        const tid = sel.value;
        if (tid) {
          state.theoryConnections[eid] = tid;
          sfxConfirm();
          showToast("Evidence linked to theory");
        } else {
          delete state.theoryConnections[eid];
        }
        saveState();
        renderEvidenceBoard(root);
      });
    });

    cards.querySelectorAll(".btn-clear-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        const eid = btn.getAttribute("data-evidence");
        delete state.theoryConnections[eid];
        saveState();
        sfxClick();
        renderEvidenceBoard(root);
      });
    });
  }

  function renderDeduction(root) {
    root.innerHTML = `
      <div class="report-panel">
        <h3>Final Deduction Form</h3>
        <p style="font-size:0.85rem;color:var(--cream-dim);">Answer all three questions, then submit your accusation.</p>
        <form class="deduction-form" id="deduction-form">
          ${DEDUCTION_QUESTIONS.map(
            (q, idx) => `
            <div class="question-block" data-qid="${q.id}">
              <h3>Question ${idx + 1}</h3>
              <p class="q-text">${escapeHtml(q.text)}</p>
              <div class="option-list" role="group" aria-label="${escapeHtml(q.text)}">
                ${q.options
                  .map(
                    (opt) => `
                  <button type="button" class="btn btn-secondary option-btn${
                    state.deductionAnswers[q.id] === opt.id ? " selected" : ""
                  }" data-qid="${q.id}" data-oid="${opt.id}">
                    ${escapeHtml(opt.label)}
                  </button>`
                  )
                  .join("")}
              </div>
            </div>`
          ).join("")}
          <div class="submit-deduction-wrap">
            <button type="submit" class="btn btn-primary" id="btn-submit-deduction">Submit Final Deduction</button>
          </div>
        </form>
      </div>
    `;

    root.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qid");
        const oid = btn.getAttribute("data-oid");
        state.deductionAnswers[qid] = oid;
        root.querySelectorAll(`.option-btn[data-qid="${qid}"]`).forEach((b) => {
          b.classList.toggle("selected", b === btn);
        });
        sfxClick();
        saveState();
      });
    });

    root.querySelector("#deduction-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const missing = DEDUCTION_QUESTIONS.filter(
        (q) => !state.deductionAnswers[q.id]
      );
      if (missing.length) {
        await showDialog(
          "Incomplete Form",
          "Answer all three questions before submitting your deduction.",
          "OK",
          null
        );
        return;
      }
      const confirmed = await showDialog(
        "Confirm Deduction",
        "Submit your final accusation? This will close the active investigation and generate a case outcome.",
        "Submit Accusation",
        "Keep Investigating"
      );
      if (!confirmed) return;
      finalizeCase();
    });
  }

  /* ========================================================================
     OUTCOMES
     ======================================================================== */

  function countCorrectAnswers() {
    return DEDUCTION_QUESTIONS.filter(
      (q) => state.deductionAnswers[q.id] === q.correct
    ).length;
  }

  function finalizeCase() {
    if (state.startTime) {
      state.elapsedMs = Date.now() - state.startTime;
    }
    const correct = countCorrectAnswers();
    const importantCount = state.evidence.filter((id) =>
      IMPORTANT_EVIDENCE_IDS.includes(id)
    ).length;
    const score = calcFinalScore(correct);

    let ending;
    if (correct === 3 && importantCount >= 5) {
      ending = "exceptional";
    } else if (correct >= 2) {
      ending = "solved";
    } else {
      ending = "incorrect";
    }

    if (score > state.bestScore) state.bestScore = score;

    state.caseComplete = true;
    state.lastOutcome = {
      ending,
      correct,
      score,
      importantCount,
      elapsedMs: state.elapsedMs,
    };
    saveState();
    sfxConfirm();
    showOutcome();
  }

  function showOutcome() {
    const o = state.lastOutcome;
    if (!o) return;
    hideAllScreens();
    els.outcome.hidden = false;
    state.screen = "outcome";

    els.btnReturnInv.hidden = o.ending !== "incorrect";

    if (o.ending === "exceptional") {
      els.outcomeStamp.textContent = "CASE SOLVED";
      els.outcomeStamp.style.color = "var(--green-bright)";
      els.outcomeTitle.textContent = "Exceptional Analysis";
      els.outcomeRank.textContent = "Rank: Senior Data Detective";
      els.outcomeRank.className = "outcome-rank";
      els.outcomeBody.innerHTML = `
        <p><strong>CASE SOLVED</strong></p>
        <p>The profit decline was caused by an automated shipping error.</p>
        <p>A barcode-system update incorrectly classified hundreds of normal customer orders as urgent shipments. The company paid thousands of dollars in unnecessary overnight-delivery fees.</p>
        <p>Your evidence-based conclusion prevented executives from cutting marketing staff or closing a profitable store.</p>
      `;
    } else if (o.ending === "solved") {
      els.outcomeStamp.textContent = "CASE SOLVED";
      els.outcomeStamp.style.color = "var(--amber)";
      els.outcomeTitle.textContent = "Case Solved";
      els.outcomeRank.textContent = "Rank: Data Investigator";
      els.outcomeRank.className = "outcome-rank";
      els.outcomeBody.innerHTML = `
        <p>You identified most of the problem, but missed part of the recommended response.</p>
        <p>The core issue was excess overnight shipping driven by a barcode classification error. A complete recommendation would also name IT and Warehouse Operations and call for correcting the classification and auditing affected shipments.</p>
      `;
    } else {
      els.outcomeStamp.textContent = "INVESTIGATION INCOMPLETE";
      els.outcomeStamp.style.color = "var(--red)";
      els.outcomeTitle.textContent = "Incorrect Conclusion";
      els.outcomeRank.textContent = "Rank: Investigation Incomplete";
      els.outcomeRank.className = "outcome-rank incomplete";
      els.outcomeBody.innerHTML = buildIncorrectExplanation(o.correct);
    }

    renderDebrief(o);
    saveState();
  }

  function buildIncorrectExplanation(correctCount) {
    const answers = state.deductionAnswers;
    let parts = [
      "<p>Your selected theory was not fully supported by the evidence on file.</p>",
    ];

    if (answers.q1 !== "d") {
      parts.push(
        "<p>Sales, marketing, and inventory data remained largely stable. The ledger that changed dramatically was <strong>extra shipping fees</strong>—especially overnight deliveries.</p>"
      );
    }
    if (answers.q2 !== "b") {
      parts.push(
        "<p>Root-cause ownership sits with <strong>Information Technology and Warehouse Operations</strong>, where the barcode update and shipping automation intersect.</p>"
      );
    }
    if (answers.q3 !== "c") {
      parts.push(
        "<p>Raising prices, cutting stores, or boosting ads would not fix a misclassification that auto-upgrades ordinary orders to overnight shipping.</p>"
      );
    }
    if (correctCount === 0) {
      parts.push(
        "<p>Return to the Shipping Report and Employee Interview. Look for the overnight spike and the barcode-system update.</p>"
      );
    }
    parts.push(
      "<p>You may return to the investigation to gather more evidence, or replay the case from the beginning.</p>"
    );
    return parts.join("");
  }

  function renderDebrief(o) {
    const missed = getMissedEvidence();
    const theories = Object.values(THEORIES)
      .map((t) => t.title)
      .join("; ");
    const collected = state.evidence
      .map((id) => EVIDENCE[id].title)
      .join("; ");

    els.debrief.innerHTML = `
      <h3>Case Debrief</h3>
      <p class="score-display">${o.score} / 100</p>
      <div class="debrief-row">
        <span class="debrief-label">Evidence collected</span>
        <span class="debrief-value">${state.evidence.length}/6</span>
      </div>
      <div class="debrief-row">
        <span class="debrief-label">Theories considered</span>
        <span class="debrief-value">${Object.keys(THEORIES).length}</span>
      </div>
      <div class="debrief-row">
        <span class="debrief-label">Correct answers</span>
        <span class="debrief-value">${o.correct}/3</span>
      </div>
      <div class="debrief-row">
        <span class="debrief-label">Final rank</span>
        <span class="debrief-value">${
          o.ending === "exceptional"
            ? "Senior Data Detective"
            : o.ending === "solved"
            ? "Data Investigator"
            : "Investigation Incomplete"
        }</span>
      </div>
      <div class="debrief-row">
        <span class="debrief-label">Investigation time</span>
        <span class="debrief-value">${formatDuration(o.elapsedMs || 0)}</span>
      </div>
      <div class="debrief-row">
        <span class="debrief-label">Best score</span>
        <span class="debrief-value">${state.bestScore}/100</span>
      </div>
      <p style="margin-top:0.85rem;color:var(--cream-muted);font-size:0.75rem;">Collected: ${
        collected || "None"
      }</p>
      <p style="color:var(--cream-muted);font-size:0.75rem;">Theories: ${escapeHtml(
        theories
      )}</p>
      <p style="margin-top:0.65rem;"><strong style="color:var(--amber);">Correct conclusion:</strong> Excess overnight shipping fees caused by a barcode-system error.</p>
      ${
        missed.length
          ? `<p style="margin-top:0.65rem;color:var(--cream-dim);">Missed evidence:</p><ul class="missed-list">${missed
              .map((e) => `<li>${escapeHtml(e.title)}</li>`)
              .join("")}</ul>`
          : `<p style="margin-top:0.65rem;color:var(--green-bright);">All important evidence collected.</p>`
      }
    `;
  }

  function resetCaseKeepPrefs() {
    const sound = state.soundEnabled;
    const best = state.bestScore;
    state = createDefaultState();
    state.soundEnabled = sound;
    state.bestScore = best;
    state.introDone = true;
    state.hasSave = true;
    state.screen = "briefing";
    state.startTime = Date.now();
    saveState();
  }

  /* ========================================================================
     EVENT BINDINGS
     ======================================================================== */

  function bindEvents() {
    els.btnSkipIntro.addEventListener("click", () => {
      sfxClick();
      finishIntro();
    });

    els.btnNewGame.addEventListener("click", async () => {
      ensureAudio();
      sfxClick();
      if (hasContinuableSave()) {
        const ok = await showDialog(
          "Start New Investigation?",
          "Starting a new investigation will overwrite your current case progress. Notes and evidence will be cleared.",
          "Start New",
          "Cancel"
        );
        if (!ok) return;
      }
      resetCaseKeepPrefs();
      startBriefing(false);
    });

    els.btnContinue.addEventListener("click", () => {
      ensureAudio();
      sfxConfirm();
      if (state.caseComplete && state.lastOutcome) {
        showOutcome();
        return;
      }
      if (state.screen === "briefing") {
        startBriefing(true);
        return;
      }
      showScreen("desk");
      if (state.section) openSection(state.section);
    });

    els.btnReset.addEventListener("click", async () => {
      sfxClick();
      const ok = await showDialog(
        "Reset All Progress?",
        "This clears saved investigation data, notes, evidence, and best score for Case 001.",
        "Reset Everything",
        "Cancel"
      );
      if (!ok) return;
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      state = createDefaultState();
      state.introDone = true;
      state.screen = "title";
      updateSoundButtons();
      refreshTitleScreen();
      showToast("Progress reset");
      sfxAlert();
    });

    els.btnSoundToggle.addEventListener("click", () => {
      ensureAudio();
      state.soundEnabled = !state.soundEnabled;
      updateSoundButtons();
      saveState();
      if (state.soundEnabled) sfxClick();
    });

    els.btnDeskSound.addEventListener("click", () => {
      ensureAudio();
      state.soundEnabled = !state.soundEnabled;
      updateSoundButtons();
      saveState();
      if (state.soundEnabled) sfxClick();
    });

    els.btnBriefingSkip.addEventListener("click", () => {
      cancelTypewriter();
      const mission =
        "Determine why profit fell and identify the department responsible for the problem.";
      typewriter(els.briefingText, BRIEFING_PARAGRAPHS.concat([mission]), {
        instant: true,
        missionIndex: BRIEFING_PARAGRAPHS.length,
        onComplete: () => {
          els.btnEnterDesk.hidden = false;
          els.btnBriefingSkip.hidden = true;
        },
      });
      sfxClick();
    });

    els.btnEnterDesk.addEventListener("click", () => {
      enterDesk();
    });

    els.btnBackDesk.addEventListener("click", () => {
      sfxClick();
      showDeskHub();
    });

    els.btnDeskMenu.addEventListener("click", async () => {
      sfxClick();
      const ok = await showDialog(
        "Return to Title?",
        "Your progress is saved. You can continue this investigation later.",
        "Title Screen",
        "Stay"
      );
      if (ok) showScreen("title");
    });

    $$(".btn-nav").forEach((btn) => {
      btn.addEventListener("click", () => {
        openSection(btn.getAttribute("data-section"));
      });
    });

    els.notes.addEventListener("input", () => {
      state.notes = els.notes.value;
      els.notesStatus.classList.remove("visible");
      clearTimeout(notesSaveTimer);
      notesSaveTimer = setTimeout(() => {
        saveState();
        els.notesStatus.textContent = "Notes saved.";
        els.notesStatus.classList.add("visible");
        setTimeout(() => els.notesStatus.classList.remove("visible"), 1500);
      }, 400);
    });

    els.dialogCancel.addEventListener("click", () => {
      sfxClick();
      closeDialog(false);
    });

    els.dialogConfirm.addEventListener("click", () => {
      sfxConfirm();
      closeDialog(true);
    });

    els.dialogOverlay.addEventListener("click", (e) => {
      if (e.target === els.dialogOverlay) closeDialog(false);
    });

    els.btnReturnInv.addEventListener("click", () => {
      sfxClick();
      state.caseComplete = false;
      state.lastOutcome = null;
      state.deductionAnswers = {};
      showScreen("desk");
    });

    els.btnReplay.addEventListener("click", async () => {
      sfxClick();
      const ok = await showDialog(
        "Replay Case?",
        "Start Case 001 from the briefing with a clean evidence file?",
        "Replay",
        "Cancel"
      );
      if (!ok) return;
      resetCaseKeepPrefs();
      startBriefing(false);
    });

    els.btnOutcomeMenu.addEventListener("click", () => {
      sfxClick();
      showScreen("title");
    });

    // Keyboard support
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.dialogOverlay.hidden) {
        closeDialog(false);
        return;
      }
      if (
        e.key === "Enter" &&
        !els.dialogOverlay.hidden &&
        document.activeElement === els.dialogConfirm
      ) {
        // native button activation handles this
      }
    });

    // Pressed-state feedback for all buttons
    document.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".btn");
      if (btn && !btn.disabled) btn.classList.add("is-pressed");
    });
    document.addEventListener("pointerup", () => {
      $$(".btn.is-pressed").forEach((b) => b.classList.remove("is-pressed"));
    });
    document.addEventListener("pointercancel", () => {
      $$(".btn.is-pressed").forEach((b) => b.classList.remove("is-pressed"));
    });
  }

  /* ========================================================================
     INIT
     ======================================================================== */

  function init() {
    reducedMotion = prefersReducedMotion();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.addEventListener) {
      mq.addEventListener("change", (e) => {
        reducedMotion = e.matches;
      });
    }

    state = loadState();
    // Prefer prefs from storage even on fresh boot
    updateSoundButtons();
    bindEvents();

    if (!state.introDone) {
      runIntro();
    } else {
      showScreen("title");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
