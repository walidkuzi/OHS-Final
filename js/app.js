/* ============================================================
   OHS Exam Prep — App logic
   Views: home · study · quiz-config · runner · results
   ============================================================ */
(function () {
  "use strict";

  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  const STORE_KEY = "ohsPrep.v1";
  const PASS_MARK = 70; // %

  /* ---------- persistent state ---------- */
  const store = loadStore();
  function loadStore() {
    try {
      return Object.assign(
        { reviewed: {}, best: null, taken: 0, lastConfig: null },
        JSON.parse(localStorage.getItem(STORE_KEY) || "{}")
      );
    } catch (e) {
      return { reviewed: {}, best: null, taken: 0, lastConfig: null };
    }
  }
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  /* ---------- helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const catList = () => Object.values(window.CATEGORIES);
  const countIn = (cat) => window.QUESTIONS.filter((q) => q.category === cat).length;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function fmtTime(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  /* ---------- view router ---------- */
  function go(view) {
    $$(".view").forEach((v) => v.classList.remove("is-active"));
    const el = $("#view-" + view);
    if (el) el.classList.add("is-active");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (view === "home") renderHome();
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go]");
    if (t) go(t.getAttribute("data-go"));
  });
  $("#brandHome").addEventListener("click", () => go("home"));

  /* ---------- motion toggle ---------- */
  $("#motionToggle").addEventListener("click", () => {
    document.body.classList.toggle("no-motion");
  });

  /* =========================================================
     HOME
     ========================================================= */
  function renderHome() {
    $("#bankBadge").textContent = `${window.QUESTIONS.length} questions`;

    const ov = $("#catOverview");
    ov.innerHTML = catList()
      .map(
        (c) => `<div class="cat-tile" style="border-color:${hexA(c.accent, .35)}">
          <div class="cat-ic">${c.icon}</div>
          <h4>${c.name}</h4>
          <p>${c.blurb}</p>
          <div class="cat-count" style="color:${c.accent}">${countIn(c.id)} questions</div>
        </div>`
      )
      .join("");

    $("#bestStat .stat-num").textContent = store.best != null ? store.best + "%" : "—";
    const total = window.QUESTIONS.length;
    const reviewed = Object.keys(store.reviewed).filter((k) => store.reviewed[k]).length;
    $("#reviewedStat .stat-num").textContent = Math.round((reviewed / total) * 100) + "%";
    $("#takenStat .stat-num").textContent = store.taken;
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* =========================================================
     STUDY MODE
     ========================================================= */
  let studyCat = "all";
  let studyTerm = "";

  function buildStudyTabs() {
    const tabs = [{ id: "all", short: "All topics", icon: "✨" }].concat(
      catList().map((c) => ({ id: c.id, short: c.short, icon: c.icon }))
    );
    $("#studyTabs").innerHTML = tabs
      .map(
        (t) =>
          `<button class="tab ${t.id === studyCat ? "active" : ""}" data-cat="${t.id}">${t.icon} ${t.short}</button>`
      )
      .join("");
  }

  function studyFiltered() {
    const term = studyTerm.trim().toLowerCase();
    return window.QUESTIONS.filter((q) => {
      if (studyCat !== "all" && q.category !== studyCat) return false;
      if (!term) return true;
      const hay = (q.question + " " + q.options.join(" ") + " " + (q.explanation || "")).toLowerCase();
      return hay.includes(term);
    });
  }

  function renderStudy() {
    const list = studyFiltered();
    const wrap = $("#studyList");
    $("#studyEmpty").hidden = list.length !== 0;

    wrap.innerHTML = list
      .map((q) => {
        const cat = window.CATEGORIES[q.category];
        const reviewed = !!store.reviewed[q.id];
        const opts = q.options
          .map(
            (o, i) =>
              `<div class="sc-opt ${i === q.answerIndex ? "correct" : ""}"><span class="opt-key">${LETTERS[i]}</span><span>${escapeHtml(o)}</span></div>`
          )
          .join("");
        return `<article class="study-card ${reviewed ? "reviewed" : ""}" data-id="${q.id}">
          <div class="sc-head js-toggle">
            <span class="sc-tag" style="color:${cat.accent}">${cat.icon} ${q.source}</span>
            <span class="sc-q">${escapeHtml(q.question)}</span>
            <span class="sc-chevron">▾</span>
          </div>
          <div class="sc-body">
            ${opts}
            <div class="sc-expl"><b>Why:</b> ${escapeHtml(q.explanation || "")}</div>
            <div class="sc-foot">
              <button class="review-toggle js-review ${reviewed ? "on" : ""}">${reviewed ? "✓ Reviewed" : "Mark as reviewed"}</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    updateStudyProgress();
  }

  function updateStudyProgress() {
    const list = studyFiltered();
    const done = list.filter((q) => store.reviewed[q.id]).length;
    const pct = list.length ? (done / list.length) * 100 : 0;
    $("#studyProgressFill").style.width = pct + "%";
    $("#studyProgressLabel").textContent = `${done} / ${list.length} reviewed`;
  }

  // study interactions (delegated)
  $("#view-study").addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (tab) {
      studyCat = tab.getAttribute("data-cat");
      buildStudyTabs();
      renderStudy();
      return;
    }
    const reviewBtn = e.target.closest(".js-review");
    if (reviewBtn) {
      const card = reviewBtn.closest(".study-card");
      const id = card.getAttribute("data-id");
      store.reviewed[id] = !store.reviewed[id];
      saveStore();
      card.classList.toggle("reviewed", store.reviewed[id]);
      reviewBtn.classList.toggle("on", store.reviewed[id]);
      reviewBtn.textContent = store.reviewed[id] ? "✓ Reviewed" : "Mark as reviewed";
      updateStudyProgress();
      return;
    }
    const head = e.target.closest(".js-toggle");
    if (head) head.closest(".study-card").classList.toggle("open");
  });

  $("#studySearch").addEventListener("input", (e) => {
    studyTerm = e.target.value;
    renderStudy();
  });
  $("#resetStudy").addEventListener("click", () => {
    if (!confirm("Reset all 'reviewed' marks?")) return;
    store.reviewed = {};
    saveStore();
    renderStudy();
  });

  /* =========================================================
     QUIZ CONFIG
     ========================================================= */
  let cfgCats = new Set(catList().map((c) => c.id)); // all selected by default
  let cfgCount = "all";

  function buildConfig() {
    const last = store.lastConfig;
    if (last) {
      cfgCats = new Set(last.cats.filter((c) => window.CATEGORIES[c]));
      if (!cfgCats.size) cfgCats = new Set(catList().map((c) => c.id));
      cfgCount = last.count;
      $("#optExam").checked = !!last.exam;
      $("#optShuffle").checked = last.shuffle !== false;
      $("#optTimer").checked = last.timer !== false;
    }

    $("#configCats").innerHTML = catList()
      .map(
        (c) =>
          `<button class="chip ${cfgCats.has(c.id) ? "active" : ""}" data-cat="${c.id}">${c.icon} ${c.short} <span class="chip-n">(${countIn(c.id)})</span></button>`
      )
      .join("");

    renderCountChips();
  }

  function selectedPool() {
    return window.QUESTIONS.filter((q) => cfgCats.has(q.category));
  }

  function renderCountChips() {
    const pool = selectedPool().length;
    const opts = [10, 20, 30].filter((n) => n < pool);
    opts.push("all");
    if (!opts.includes(cfgCount)) cfgCount = "all";
    $("#configCount").innerHTML = opts
      .map((n) => {
        const label = n === "all" ? `All (${pool})` : n;
        return `<button class="chip ${String(cfgCount) === String(n) ? "active" : ""}" data-count="${n}">${label}</button>`;
      })
      .join("");
    $("#configNote").textContent = `${pool} question${pool === 1 ? "" : "s"} available in the selected topic${cfgCats.size === 1 ? "" : "s"}.`;
    $("#startQuizBtn").disabled = pool === 0;
  }

  $("#configCats").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    const cat = chip.getAttribute("data-cat");
    if (cfgCats.has(cat)) {
      if (cfgCats.size === 1) return; // keep at least one
      cfgCats.delete(cat);
    } else cfgCats.add(cat);
    chip.classList.toggle("active");
    renderCountChips();
  });
  $("#configCount").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    cfgCount = chip.getAttribute("data-count");
    $$("#configCount .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
  });

  $("#startQuizBtn").addEventListener("click", () => {
    const cfg = {
      cats: Array.from(cfgCats),
      count: cfgCount,
      exam: $("#optExam").checked,
      shuffle: $("#optShuffle").checked,
      timer: $("#optTimer").checked,
    };
    store.lastConfig = cfg;
    saveStore();
    startQuiz(cfg);
  });

  /* =========================================================
     QUIZ RUNNER
     ========================================================= */
  let quiz = null;

  function buildQuestionSet(cfg, sourceQuestions) {
    let pool = sourceQuestions || window.QUESTIONS.filter((q) => cfg.cats.includes(q.category));
    if (cfg.shuffle) pool = shuffle(pool);
    if (cfg.count !== "all") pool = pool.slice(0, Number(cfg.count));
    return pool.map((q) => {
      let order = q.options.map((_, i) => i);
      if (cfg.shuffle) order = shuffle(order);
      return {
        ref: q,
        order, // display order -> original index
        answer: null, // display index the user picked
      };
    });
  }

  function startQuiz(cfg, sourceQuestions) {
    const items = buildQuestionSet(cfg, sourceQuestions);
    if (!items.length) return;
    quiz = { cfg, items, idx: 0, seconds: 0, timerId: null };
    go("runner");

    $("#qTimer").hidden = !cfg.timer;
    stopTimer();
    if (cfg.timer) {
      $("#qTimer").textContent = "00:00";
      quiz.timerId = setInterval(() => {
        quiz.seconds++;
        $("#qTimer").textContent = fmtTime(quiz.seconds);
      }, 1000);
    }
    renderQuestion();
  }

  function stopTimer() {
    if (quiz && quiz.timerId) { clearInterval(quiz.timerId); quiz.timerId = null; }
  }

  function curItem() { return quiz.items[quiz.idx]; }
  function scoreSoFar() { return quiz.items.filter(isCorrect).length; }
  function isCorrect(it) {
    return it.answer != null && it.order[it.answer] === it.ref.answerIndex;
  }

  function renderQuestion() {
    const it = curItem();
    const q = it.ref;
    const cat = window.CATEGORIES[q.category];
    const total = quiz.items.length;
    const exam = quiz.cfg.exam;

    $("#qCounter").textContent = `${quiz.idx + 1} / ${total}`;
    $("#qScore").hidden = exam;
    $("#qScore").textContent = `${scoreSoFar()} ✓`;
    $("#runnerProgress").style.width = ((quiz.idx) / total) * 100 + "%";

    const answered = it.answer != null;
    const optsHtml = it.order
      .map((origIdx, displayIdx) => {
        let cls = "opt";
        if (answered) {
          if (!exam) {
            if (origIdx === q.answerIndex) cls += " correct pop";
            else if (displayIdx === it.answer) cls += " wrong";
          } else if (displayIdx === it.answer) cls += " selected";
        }
        const mark =
          answered && !exam
            ? origIdx === q.answerIndex
              ? '<span class="mark" style="color:var(--good)">✓</span>'
              : displayIdx === it.answer
              ? '<span class="mark" style="color:var(--bad)">✕</span>'
              : ""
            : "";
        return `<button class="${cls}" data-disp="${displayIdx}" ${answered && !exam ? "disabled" : ""}>
            <span class="key">${LETTERS[displayIdx]}</span>
            <span class="opt-txt">${escapeHtml(q.options[origIdx])}</span>${mark}
          </button>`;
      })
      .join("");

    const fbHtml = (() => {
      if (exam || !answered) return "";
      const right = it.order[it.answer] === q.answerIndex;
      return `<div class="q-feedback ${right ? "right" : "wrong"} show">
        <span class="fb-title">${right ? "Correct! 🎉" : "Not quite"}</span>
        ${escapeHtml(q.explanation || "")}
      </div>`;
    })();

    $("#qStage").innerHTML = `<div class="q-card">
      <div class="q-source" style="color:${cat.accent}">${cat.icon} ${cat.name} · ${q.source}</div>
      <h3 class="q-text">${escapeHtml(q.question)}</h3>
      <div class="opt-list">${optsHtml}</div>
      ${fbHtml}
    </div>`;

    // nav buttons
    $("#prevBtn").hidden = !exam || quiz.idx === 0;
    const nextBtn = $("#nextBtn");
    const last = quiz.idx === total - 1;
    nextBtn.textContent = last ? (exam ? "Submit ✓" : "See results ✓") : "Next →";
    nextBtn.disabled = exam ? false : !answered;
  }

  // answer selection
  $("#qStage").addEventListener("click", (e) => {
    const opt = e.target.closest(".opt");
    if (!opt || !quiz) return;
    const it = curItem();
    const exam = quiz.cfg.exam;
    if (!exam && it.answer != null) return; // locked after answer in instant mode
    const disp = Number(opt.getAttribute("data-disp"));
    it.answer = disp;

    if (!exam) {
      const correct = it.order[disp] === it.ref.answerIndex;
      renderQuestion();
      if (correct) confettiBurst(0.55);
    } else {
      // just mark selection
      $$("#qStage .opt").forEach((o) => o.classList.remove("selected"));
      opt.classList.add("selected");
    }
  });

  $("#nextBtn").addEventListener("click", () => {
    if (!quiz) return;
    if (quiz.idx === quiz.items.length - 1) return finishQuiz();
    const card = $("#qStage .q-card");
    if (card) card.classList.add("out");
    quiz.idx++;
    setTimeout(renderQuestion, document.body.classList.contains("no-motion") ? 0 : 180);
  });
  $("#prevBtn").addEventListener("click", () => {
    if (!quiz || quiz.idx === 0) return;
    quiz.idx--;
    renderQuestion();
  });
  $("#quitQuiz").addEventListener("click", () => {
    if (confirm("Quit this quiz? Progress will be lost.")) {
      stopTimer();
      quiz = null;
      go("home");
    }
  });

  /* =========================================================
     RESULTS
     ========================================================= */
  function finishQuiz() {
    stopTimer();
    $("#runnerProgress").style.width = "100%";
    const items = quiz.items;
    const total = items.length;
    const correct = items.filter(isCorrect).length;
    const pct = Math.round((correct / total) * 100);

    store.taken++;
    if (store.best == null || pct > store.best) store.best = pct;
    saveStore();

    go("results");
    renderResults(items, correct, total, pct);
  }

  function renderResults(items, correct, total, pct) {
    // ring
    const ring = $("#ringFg");
    const C = 327;
    ring.style.strokeDashoffset = C;
    ring.style.stroke = pct >= PASS_MARK ? "var(--good)" : pct >= 50 ? "var(--warn)" : "var(--bad)";
    requestAnimationFrame(() =>
      requestAnimationFrame(() => { ring.style.strokeDashoffset = C - (C * pct) / 100; })
    );
    animateNumber($("#ringPct"), pct, "%");
    $("#ringFrac").textContent = `${correct}/${total}`;

    const passed = pct >= PASS_MARK;
    $("#resultsTitle").textContent = pct === 100 ? "Perfect score! 🏆" : passed ? "You passed! 🎉" : "Keep going 💪";
    const time = quiz.cfg.timer ? ` · ${fmtTime(quiz.seconds)}` : "";
    $("#resultsSub").textContent = `${correct} of ${total} correct${time}${store.best === pct ? " · new best!" : ""}`;

    if (passed) confettiBurst(1, true);

    // category breakdown
    const byCat = {};
    items.forEach((it) => {
      const c = it.ref.category;
      byCat[c] = byCat[c] || { correct: 0, total: 0 };
      byCat[c].total++;
      if (isCorrect(it)) byCat[c].correct++;
    });
    $("#catBreakdown").innerHTML = Object.keys(byCat)
      .map((cid) => {
        const cat = window.CATEGORIES[cid];
        const d = byCat[cid];
        const p = Math.round((d.correct / d.total) * 100);
        return `<div class="cb-row">
          <div class="cb-top"><span>${cat.icon} <b>${cat.short}</b></span><span>${d.correct}/${d.total} · ${p}%</span></div>
          <div class="progress-track slim"><div class="progress-fill" style="width:${p}%;background:linear-gradient(90deg,${cat.accent},${cat.accent})"></div></div>
        </div>`;
      })
      .join("");

    // review list
    $("#reviewList").innerHTML = items
      .map((it, i) => {
        const q = it.ref;
        const ok = isCorrect(it);
        const yourTxt = it.answer != null ? `${LETTERS[it.answer]}. ${escapeHtml(q.options[it.order[it.answer]])}` : "<i>No answer</i>";
        const corrTxt = `${escapeHtml(q.options[q.answerIndex])}`;
        return `<div class="rv-card ${ok ? "ok" : "no"}">
          <p class="rv-q">${i + 1}. ${escapeHtml(q.question)}</p>
          <div class="rv-line"><span class="lbl">Your answer:</span><span class="your ${ok ? "" : "no"}">${yourTxt}</span></div>
          ${ok ? "" : `<div class="rv-line"><span class="lbl">Correct:</span><span class="corr">${corrTxt}</span></div>`}
          <div class="rv-expl"><b>Why:</b> ${escapeHtml(q.explanation || "")}</div>
        </div>`;
      })
      .join("");

    // retry-wrong availability
    const wrongRefs = items.filter((it) => !isCorrect(it)).map((it) => it.ref);
    $("#retryWrongBtn").style.display = wrongRefs.length ? "" : "none";
    $("#retryWrongBtn").onclick = () => startQuiz(quiz.cfg, wrongRefs);
    $("#retrySameBtn").onclick = () => startQuiz(quiz.cfg, items.map((it) => it.ref));
    $("#newQuizBtn").onclick = () => { buildConfig(); go("quiz-config"); };
  }

  function animateNumber(el, to, suffix) {
    if (document.body.classList.contains("no-motion")) { el.textContent = to + (suffix || ""); return; }
    const dur = 900, start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(to * eased) + (suffix || "");
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* =========================================================
     CONFETTI (no dependency)
     ========================================================= */
  const cvs = $("#confetti");
  const ctx = cvs.getContext("2d");
  let confParticles = [];
  let confRaf = null;
  function resizeCanvas() { cvs.width = innerWidth; cvs.height = innerHeight; }
  resizeCanvas();
  addEventListener("resize", resizeCanvas);

  function confettiBurst(scale = 1, big = false) {
    if (document.body.classList.contains("no-motion")) return;
    const colors = ["#7c83ff", "#4dd4ac", "#ff6bd6", "#ffcc66", "#34d399"];
    const n = Math.round((big ? 140 : 36) * scale);
    const ox = big ? innerWidth / 2 : innerWidth / 2;
    const oy = big ? innerHeight * 0.32 : innerHeight * 0.45;
    for (let i = 0; i < n; i++) {
      const ang = big ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const sp = (big ? 6 : 5) + Math.random() * (big ? 9 : 6);
      confParticles.push({
        x: ox, y: oy,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (big ? 2 : 4),
        g: 0.18 + Math.random() * 0.1,
        s: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        color: colors[(Math.random() * colors.length) | 0],
        life: 0, max: 90 + Math.random() * 40,
      });
    }
    if (!confRaf) confRaf = requestAnimationFrame(confStep);
  }
  function confStep() {
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    confParticles = confParticles.filter((p) => p.life < p.max);
    confParticles.forEach((p) => {
      p.life++; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vx *= 0.99;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      ctx.restore();
    });
    if (confParticles.length) confRaf = requestAnimationFrame(confStep);
    else { ctx.clearRect(0, 0, cvs.width, cvs.height); confRaf = null; }
  }

  /* =========================================================
     KEYBOARD SHORTCUTS (runner)
     ========================================================= */
  document.addEventListener("keydown", (e) => {
    if (!$("#view-runner").classList.contains("is-active") || !quiz) return;
    const it = curItem();
    const total = it.order.length;
    let pick = -1;
    if (e.key >= "1" && e.key <= "6") pick = +e.key - 1;
    else { const u = e.key.toUpperCase(); if (LETTERS.includes(u)) pick = LETTERS.indexOf(u); }
    if (pick >= 0 && pick < total) {
      const btn = $(`#qStage .opt[data-disp="${pick}"]`);
      if (btn && !btn.disabled) btn.click();
      e.preventDefault();
    } else if (e.key === "Enter" || e.key === "ArrowRight") {
      if (!$("#nextBtn").disabled) $("#nextBtn").click();
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && !$("#prevBtn").hidden) {
      $("#prevBtn").click();
      e.preventDefault();
    }
  });

  /* ---------- escaping ---------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* =========================================================
     INIT — wire up entry points
     ========================================================= */
  // Lazily build study/config when navigating to them
  const origGo = go;
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go]");
    if (!t) return;
    const dest = t.getAttribute("data-go");
    if (dest === "study") { buildStudyTabs(); renderStudy(); }
    if (dest === "quiz-config") buildConfig();
  });

  renderHome();
})();
