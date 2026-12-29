(function () {
  "use strict";

  const STORAGE_KEY = "dream_gate_tracker_v1";
  const AUTH_SESSION_KEY = "dream_gate_auth_v1";
  const ACCESS_PASSWORD = "12345";

  const TOKENS_PER_VIDEO = 15;
  const TOKENS_PER_STREAK_DAY = 10;
  const TOKENS_PER_QUESTION = 10;
  const TOKENS_PER_PYQ_SET = 25;

  const SUBJECTS = window.DREAM_SUBJECTS || [];
  const GUIDE = window.DREAM_GUIDE || {};
  const WEIGHTAGE = window.DREAM_WEIGHTAGE || { years: [], rows: [], grandTotal: 0, totalAvg: 0 };
  const QUESTIONS = window.DREAM_QUESTIONS || [];

  const SUBJECT_BY_ID = new Map(SUBJECTS.map((s) => [s.id, s]));
  const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

  const MILESTONES = [
    // Streak milestones
    { id: "streak-3", type: "streak", target: 3, title: "3-Day Spark", desc: "Maintain a 3-day study streak", bonus: 30, badge: "Spark" },
    { id: "streak-7", type: "streak", target: 7, title: "1-Week Warrior", desc: "Maintain a 7-day study streak", bonus: 75, badge: "7D Warrior" },
    { id: "streak-14", type: "streak", target: 14, title: "2-Week Momentum", desc: "Maintain a 14-day study streak", bonus: 160, badge: "14D Focus" },
    { id: "streak-21", type: "streak", target: 21, title: "3-Week Grinder", desc: "Maintain a 21-day study streak", bonus: 250, badge: "Habit Forged" },
    { id: "streak-30", type: "streak", target: 30, title: "1-Month Legend", desc: "Maintain a 30-day study streak", bonus: 400, badge: "30D Legend" },
    { id: "streak-60", type: "streak", target: 60, title: "2-Month Titan", desc: "Maintain a 60-day study streak", bonus: 800, badge: "GATE Titan" },
    // Token accumulation milestones
    { id: "tokens-100", type: "tokens", target: 100, title: "Century Earner", desc: "Earn 100 lifetime tokens", bonus: 25, badge: "100 🪙" },
    { id: "tokens-250", type: "tokens", target: 250, title: "Quarter Master", desc: "Earn 250 lifetime tokens", bonus: 50, badge: "250 🪙" },
    { id: "tokens-500", type: "tokens", target: 500, title: "Half-K Scholar", desc: "Earn 500 lifetime tokens", bonus: 100, badge: "500 🪙" },
    { id: "tokens-1000", type: "tokens", target: 1000, title: "1K AIR Contender", desc: "Earn 1,000 lifetime tokens", bonus: 200, badge: "1K AIR" },
    { id: "tokens-2000", type: "tokens", target: 2000, title: "2K Topper Mode", desc: "Earn 2,000 lifetime tokens", bonus: 400, badge: "2K Topper" },
    // Course milestones
    { id: "first-subject-100", type: "subject_complete", target: 1, title: "Subject Finisher", desc: "Complete 100% of any subject track", bonus: 120, badge: "100% Subject" },
    { id: "unlock-all", type: "unlock_all", target: SUBJECTS.length, title: "Full Arsenal Unlocked", desc: "Unlock all 12 GATE subjects", bonus: 300, badge: "All Unlocked" }
  ];

  // ---------- Subject SVG Graphics ----------
  function getSubjectIconSvg(iconName) {
    const paths = {
      network: `<circle cx="7" cy="12" r="2.2"/><circle cx="17" cy="7" r="2.2"/><circle cx="17" cy="17" r="2.2"/><path d="M9.2 11.1L14.8 8M9.2 12.9L14.8 16M17 9.2v5.6"/>`,
      signals: `<path d="M2 12h3l2.2-6 3.1 12 3.2-10 2.5 7 2-3h4"/>`,
      maths: `<path d="M18 4H8l5 8-5 8h10"/>`,
      aptitude: `<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.3 1.5 1.5 2.4h4.6c.2-.9.8-1.8 1.5-2.4A6 6 0 0 0 12 3z"/>`,
      digital: `<path d="M3 8h4M3 16h4M7 5h5a7 7 0 0 1 0 14H7V5zM19 12h3"/>`,
      control: `<path d="M3 19h18M4 17c2-9 5-12 8-8 2.5 3.3 4.5-1 8-2"/>`,
      edc: `<path d="M3 12h6M15 12h6M9 7v10l6-5-6-5zM15 7v10"/>`,
      measurements: `<circle cx="12" cy="12" r="8.5"/><path d="M12 12l4-4M8 15h8"/>`,
      analog: `<path d="M6 5v14l12-7-12-7zM3 9h3M3 15h3M18 12h3"/>`,
      interview: `<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>`,
      comm: `<path d="M12 12v8M8 20h8M7.5 10.5a6.5 6.5 0 0 1 9 0M4.5 7.5a10.5 10.5 0 0 1 15 0"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>`,
      emft: `<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>`
    };
    const inner = paths[iconName] || paths.signals;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  }

  // ---------- Date & Format Utilities ----------
  function toLocalDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseLocalDateKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }

  function addDays(dateKey, delta) {
    const dt = parseLocalDateKey(dateKey);
    dt.setDate(dt.getDate() + delta);
    return toLocalDateKey(dt);
  }

  function formatDisplayDate(dateKey) {
    return parseLocalDateKey(dateKey).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function formatShortDate(dateKey) {
    return parseLocalDateKey(dateKey).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric"
    });
  }

  function formatHoursMinutes(totalSeconds) {
    const safe = Math.max(0, Math.round(totalSeconds));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    return h === 0 ? `${m}m` : `${h}h ${String(m).padStart(2, "0")}m`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function videoKey(subjectId, trackId, index) {
    return `${subjectId}:${trackId}:${index}`;
  }

  function getTrackVideo(subjectId, trackId, index) {
    const sub = SUBJECT_BY_ID.get(subjectId);
    if (!sub) return null;
    const track = sub.tracks.find((t) => t.id === trackId);
    if (!track) return null;
    return track.videos.find((v) => v.index === index) || null;
  }

  function buildVideoExternalUrl(track, video) {
    if (video.externalUrl) return video.externalUrl;
    return `https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId)}&list=${encodeURIComponent(track.playlistId)}&index=${video.index}`;
  }

  // ---------- State Management ----------
  function createDefaultState() {
    const unlockedSubjects = SUBJECTS.filter((s) => s.free).map((s) => s.id);
    const activeTrackBySubject = {};
    for (const s of SUBJECTS) {
      if (s.tracks.length > 0) activeTrackBySubject[s.id] = s.tracks[0].id;
    }
    return {
      version: 1,
      theme: "dark",
      speed: 1.5,
      dailyGoal: "any",
      walletTokens: 0,
      lifetimeTokens: 0,
      unlockedSubjects,
      activeTrackBySubject,
      lectures: {},     // { [videoKey]: { status, watchedMinutes, completedAt, revision, note } }
      activityDays: {}, // { [YYYY-MM-DD]: { lecturesCompleted: string[], partialByLecture: { [videoKey]: number }, quizzesSolved: number, pyqsDone: number, manualMinutes: number, manualCheckIn: boolean, note: string } }
      quizAnswers: {},  // { [qId]: { selectedIndex, correct } }
      pyqCompleted: {}, // { [pyqId]: true }
      mockLogs: [],     // [{ id, title, series, score, date }]
      awarded: {
        videos: {},
        streakDays: {},
        questions: {},
        pyqSets: {},
        milestones: {}
      },
      ledger: []        // [{ time, title, delta }]
    };
  }

  function sanitizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== "object") return base;

    if (raw.theme === "light" || raw.theme === "dark") base.theme = raw.theme;
    const spd = Number(raw.speed);
    if ([1, 1.25, 1.5, 1.75, 2].includes(spd)) base.speed = spd;
    if (["any", "30", "60", "lecture"].includes(raw.dailyGoal)) base.dailyGoal = raw.dailyGoal;

    base.walletTokens = Math.max(0, Math.round(Number(raw.walletTokens) || 0));
    base.lifetimeTokens = Math.max(base.walletTokens, Math.round(Number(raw.lifetimeTokens) || 0));

    if (Array.isArray(raw.unlockedSubjects)) {
      const merged = new Set(base.unlockedSubjects);
      for (const id of raw.unlockedSubjects) {
        if (SUBJECT_BY_ID.has(id)) merged.add(id);
      }
      base.unlockedSubjects = [...merged];
    }

    if (raw.activeTrackBySubject && typeof raw.activeTrackBySubject === "object") {
      for (const [sid, tid] of Object.entries(raw.activeTrackBySubject)) {
        const sub = SUBJECT_BY_ID.get(sid);
        if (sub && sub.tracks.some((t) => t.id === tid)) {
          base.activeTrackBySubject[sid] = tid;
        }
      }
    }

    if (raw.lectures && typeof raw.lectures === "object") {
      for (const [k, val] of Object.entries(raw.lectures)) {
        if (!val || typeof val !== "object") continue;
        const [sid, tid, idxStr] = k.split(":");
        const vid = getTrackVideo(sid, tid, Number(idxStr));
        if (!vid) continue;
        const maxMin = Math.max(1, Math.round(vid.durationSeconds / 60));
        base.lectures[k] = {
          status: ["not_started", "in_progress", "completed"].includes(val.status) ? val.status : "not_started",
          watchedMinutes: Math.max(0, Math.min(maxMin, Number(val.watchedMinutes) || 0)),
          completedAt: typeof val.completedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val.completedAt) ? val.completedAt : null,
          revision: Boolean(val.revision),
          note: typeof val.note === "string" ? val.note.slice(0, 4000) : ""
        };
      }
    }

    if (raw.activityDays && typeof raw.activityDays === "object") {
      for (const [dk, day] of Object.entries(raw.activityDays)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dk) || !day || typeof day !== "object") continue;
        const partialByLecture = {};
        if (day.partialByLecture && typeof day.partialByLecture === "object") {
          for (const [pk, pv] of Object.entries(day.partialByLecture)) {
            const mins = Math.max(0, Math.round(Number(pv) || 0));
            if (mins > 0) partialByLecture[pk] = mins;
          }
        }
        base.activityDays[dk] = {
          lecturesCompleted: Array.isArray(day.lecturesCompleted) ? [...new Set(day.lecturesCompleted.filter((x) => typeof x === "string"))] : [],
          partialByLecture,
          quizzesSolved: Math.max(0, Math.round(Number(day.quizzesSolved) || 0)),
          pyqsDone: Math.max(0, Math.round(Number(day.pyqsDone) || 0)),
          manualMinutes: Math.max(0, Math.min(720, Math.round(Number(day.manualMinutes) || 0))),
          manualCheckIn: Boolean(day.manualCheckIn),
          note: typeof day.note === "string" ? day.note.slice(0, 1000) : ""
        };
      }
    }

    if (raw.quizAnswers && typeof raw.quizAnswers === "object") {
      for (const [qid, ans] of Object.entries(raw.quizAnswers)) {
        if (QUESTION_BY_ID.has(qid) && ans && typeof ans === "object") {
          base.quizAnswers[qid] = {
            selectedIndex: Number(ans.selectedIndex),
            correct: Boolean(ans.correct)
          };
        }
      }
    }

    if (raw.pyqCompleted && typeof raw.pyqCompleted === "object") {
      for (const [pid, v] of Object.entries(raw.pyqCompleted)) {
        if (v) base.pyqCompleted[pid] = true;
      }
    }

    if (Array.isArray(raw.mockLogs)) {
      base.mockLogs = raw.mockLogs
        .filter((m) => m && typeof m.title === "string")
        .slice(0, 100)
        .map((m) => ({
          id: String(m.id || Date.now()),
          title: m.title.slice(0, 120),
          series: String(m.series || "Made Easy").slice(0, 40),
          score: String(m.score || "").slice(0, 40),
          date: String(m.date || toLocalDateKey())
        }));
    }

    if (raw.awarded && typeof raw.awarded === "object") {
      for (const bucket of ["videos", "streakDays", "questions", "pyqSets", "milestones"]) {
        if (raw.awarded[bucket] && typeof raw.awarded[bucket] === "object") {
          base.awarded[bucket] = { ...raw.awarded[bucket] };
        }
      }
    }

    if (Array.isArray(raw.ledger)) {
      base.ledger = raw.ledger
        .filter((l) => l && typeof l.title === "string")
        .slice(0, 80)
        .map((l) => ({
          time: String(l.time || ""),
          title: l.title.slice(0, 140),
          delta: Math.round(Number(l.delta) || 0)
        }));
    }

    return base;
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? sanitizeState(JSON.parse(saved)) : createDefaultState();
    } catch {
      return createDefaultState();
    }
  }

  let state = loadState();
  let ui = {
    activeTab: "dashboard",
    selectedSubjectId: "network",
    lectureFilter: "all",
    lectureSearch: "",
    openDrawers: new Set(),
    quizSubjectFilter: "all",
    weightageSort: "table",
    activePlayer: null,
    justTickedKey: null,
    justTickedPyqId: null,
    justAnsweredQId: null,
    lastWallet: state.walletTokens,
    lastStreak: null
  };

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Could not save state:", err);
    }
  }

  function isSubjectUnlocked(subjectId) {
    return state.unlockedSubjects.includes(subjectId);
  }

  function getLectureState(vKey) {
    return state.lectures[vKey] || {
      status: "not_started",
      watchedMinutes: 0,
      completedAt: null,
      revision: false,
      note: ""
    };
  }

  function ensureLectureState(vKey) {
    if (!state.lectures[vKey]) state.lectures[vKey] = getLectureState(vKey);
    return state.lectures[vKey];
  }

  function ensureActivityDay(dateKey) {
    if (!state.activityDays[dateKey]) {
      state.activityDays[dateKey] = {
        lecturesCompleted: [],
        partialByLecture: {},
        quizzesSolved: 0,
        pyqsDone: 0,
        manualMinutes: 0,
        manualCheckIn: false,
        note: ""
      };
    }
    return state.activityDays[dateKey];
  }

  function cleanupActivityDayIfEmpty(dateKey) {
    const day = state.activityDays[dateKey];
    if (!day) return;
    if (
      day.lecturesCompleted.length === 0 &&
      Object.keys(day.partialByLecture).length === 0 &&
      day.quizzesSolved === 0 &&
      day.pyqsDone === 0 &&
      day.manualMinutes === 0 &&
      !day.manualCheckIn &&
      !day.note.trim()
    ) {
      delete state.activityDays[dateKey];
    }
  }

  // ---------- Token & Milestone Engine ----------
  function addTokens(amount, reason) {
    if (amount <= 0) return;
    state.walletTokens += amount;
    state.lifetimeTokens += amount;
    state.ledger.unshift({
      time: formatShortDate(toLocalDateKey()),
      title: reason,
      delta: amount
    });
    state.ledger = state.ledger.slice(0, 80);
  }

  function spendTokens(amount, reason) {
    if (state.walletTokens < amount) return false;
    state.walletTokens -= amount;
    state.ledger.unshift({
      time: formatShortDate(toLocalDateKey()),
      title: reason,
      delta: -amount
    });
    state.ledger = state.ledger.slice(0, 80);
    return true;
  }

  function getCompletedSubjectsCount() {
    let count = 0;
    for (const sub of SUBJECTS) {
      const anyTrackDone = sub.tracks.some((tr) =>
        tr.videos.length > 0 &&
        tr.videos.every((v) => getLectureState(videoKey(sub.id, tr.id, v.index)).status === "completed")
      );
      if (anyTrackDone) count += 1;
    }
    return count;
  }

  function awardDailyStreakTokenIfEligible(streakStats) {
    const todayKey = streakStats.todayKey;
    if (streakStats.todayDone && !state.awarded.streakDays[todayKey]) {
      state.awarded.streakDays[todayKey] = true;
      addTokens(TOKENS_PER_STREAK_DAY, `Daily study streak active (${todayKey})`);
      return true;
    }
    return false;
  }

  function evaluateMilestonesAndTokens() {
    let toastMessages = [];
    let streakStats = computeStreakStats();

    if (awardDailyStreakTokenIfEligible(streakStats)) {
      toastMessages.push(`+${TOKENS_PER_STREAK_DAY} 🪙 Daily streak bonus!`);
    }

    // Re-evaluate milestones iteratively so token milestones triggered by bonuses also unlock cleanly
    for (let pass = 0; pass < 5; pass++) {
      let awardedAny = false;
      streakStats = computeStreakStats();
      const completedSubjects = getCompletedSubjectsCount();

      for (const ms of MILESTONES) {
        if (state.awarded.milestones[ms.id]) continue;
        let met = false;
        if (ms.type === "streak") met = streakStats.bestStreak >= ms.target;
        if (ms.type === "tokens") met = state.lifetimeTokens >= ms.target;
        if (ms.type === "subject_complete") met = completedSubjects >= ms.target;
        if (ms.type === "unlock_all") met = state.unlockedSubjects.length >= ms.target;

        if (met) {
          state.awarded.milestones[ms.id] = true;
          addTokens(ms.bonus, `Milestone: ${ms.title}`);
          toastMessages.push(`🏆 ${ms.title} unlocked (+${ms.bonus} 🪙)`);
          awardedAny = true;
        }
      }
      if (!awardedAny) break;
    }

    return toastMessages;
  }

  function unlockSubject(subjectId) {
    const sub = SUBJECT_BY_ID.get(subjectId);
    if (!sub || isSubjectUnlocked(subjectId)) return;
    if (state.walletTokens < sub.unlockCost) {
      showToast(`Need ${sub.unlockCost - state.walletTokens} more 🪙 to unlock ${sub.name}`);
      return;
    }
    spendTokens(sub.unlockCost, `Unlocked ${sub.name}`);
    state.unlockedSubjects.push(subjectId);
    const milestoneMsgs = evaluateMilestonesAndTokens();
    saveState();
    ui.selectedSubjectId = subjectId;
    render();
    showToast(
      milestoneMsgs.length > 0
        ? `Unlocked ${sub.name}! ${milestoneMsgs[0]}`
        : `Unlocked ${sub.name} for ${sub.unlockCost} 🪙!`
    );
  }

  // ---------- Lecture & Practice Mutations ----------
  function spawnFloatingToken(anchorEl, text) {
    if (!anchorEl || typeof anchorEl.getBoundingClientRect !== "function") return;
    const rect = anchorEl.getBoundingClientRect();
    const pop = document.createElement("div");
    pop.className = "floating-token-pop";
    pop.textContent = text;
    pop.style.left = `${rect.left + rect.width / 2}px`;
    pop.style.top = `${Math.max(18, rect.top - 4)}px`;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 920);
  }

  function markLectureCompleted(subjectId, trackId, index, anchorEl) {
    if (!isSubjectUnlocked(subjectId)) {
      showToast("Unlock this subject first using tokens.");
      return;
    }
    const vid = getTrackVideo(subjectId, trackId, index);
    if (!vid) return;

    const k = videoKey(subjectId, trackId, index);
    const lec = ensureLectureState(k);
    const today = toLocalDateKey();

    if (lec.completedAt && state.activityDays[lec.completedAt]) {
      const prevDay = state.activityDays[lec.completedAt];
      prevDay.lecturesCompleted = prevDay.lecturesCompleted.filter((x) => x !== k);
      cleanupActivityDayIfEmpty(lec.completedAt);
    }

    lec.status = "completed";
    lec.watchedMinutes = Math.max(1, Math.round(vid.durationSeconds / 60));
    lec.completedAt = today;

    const todayEntry = ensureActivityDay(today);
    if (!todayEntry.lecturesCompleted.includes(k)) {
      todayEntry.lecturesCompleted.push(k);
    }
    if (todayEntry.partialByLecture[k]) {
      delete todayEntry.partialByLecture[k];
    }

    let msg = `Completed #${index}`;
    let earnedHere = 0;
    if (!state.awarded.videos[k]) {
      state.awarded.videos[k] = true;
      addTokens(TOKENS_PER_VIDEO, `Completed ${SUBJECT_BY_ID.get(subjectId).shortName} #${index}`);
      earnedHere = TOKENS_PER_VIDEO;
      msg = `Completed #${index} (+${TOKENS_PER_VIDEO} 🪙)`;
    }

    const bonusMsgs = evaluateMilestonesAndTokens();
    ui.justTickedKey = k;
    saveState();
    render();
    if (earnedHere > 0) {
      spawnFloatingToken(anchorEl || document.getElementById("topTokensBtn"), `+${earnedHere} 🪙`);
    }
    showToast(bonusMsgs.length ? `${msg} · ${bonusMsgs[0]}` : msg, earnedHere > 0 || bonusMsgs.length > 0);
  }

  function uncompleteLecture(subjectId, trackId, index) {
    const k = videoKey(subjectId, trackId, index);
    const lec = ensureLectureState(k);
    if (lec.completedAt && state.activityDays[lec.completedAt]) {
      const prevDay = state.activityDays[lec.completedAt];
      prevDay.lecturesCompleted = prevDay.lecturesCompleted.filter((x) => x !== k);
      cleanupActivityDayIfEmpty(lec.completedAt);
    }
    lec.status = "not_started";
    lec.watchedMinutes = 0;
    lec.completedAt = null;
    saveState();
    render();
    showToast(`Marked #${index} as remaining`);
  }

  function toggleLectureCompletion(subjectId, trackId, index, anchorEl) {
    const k = videoKey(subjectId, trackId, index);
    if (getLectureState(k).status === "completed") {
      uncompleteLecture(subjectId, trackId, index);
    } else {
      markLectureCompleted(subjectId, trackId, index, anchorEl);
    }
  }

  function setLectureWatchedMinutes(subjectId, trackId, index, minutesInput) {
    const vid = getTrackVideo(subjectId, trackId, index);
    if (!vid) return;
    const maxMin = Math.max(1, Math.round(vid.durationSeconds / 60));
    const clamped = Math.max(0, Math.min(maxMin, Math.round(Number(minutesInput) || 0)));

    if (clamped >= maxMin) {
      markLectureCompleted(subjectId, trackId, index);
      return;
    }

    const k = videoKey(subjectId, trackId, index);
    const lec = ensureLectureState(k);
    const prevWatched = lec.status === "completed" ? maxMin : lec.watchedMinutes;
    const delta = Math.max(0, clamped - prevWatched);
    const today = toLocalDateKey();

    if (lec.completedAt && state.activityDays[lec.completedAt]) {
      const prevDay = state.activityDays[lec.completedAt];
      prevDay.lecturesCompleted = prevDay.lecturesCompleted.filter((x) => x !== k);
      cleanupActivityDayIfEmpty(lec.completedAt);
    }

    lec.completedAt = null;
    lec.watchedMinutes = clamped;
    lec.status = clamped > 0 ? "in_progress" : "not_started";

    if (clamped === 0) {
      if (state.activityDays[today] && state.activityDays[today].partialByLecture[k]) {
        delete state.activityDays[today].partialByLecture[k];
        cleanupActivityDayIfEmpty(today);
      }
    } else if (delta > 0) {
      const todayEntry = ensureActivityDay(today);
      todayEntry.partialByLecture[k] = (todayEntry.partialByLecture[k] || 0) + delta;
    }

    const bonusMsgs = evaluateMilestonesAndTokens();
    saveState();
    render();
    showToast(bonusMsgs.length ? `Saved ${clamped}m · ${bonusMsgs[0]}` : `Saved ${clamped}m on #${index}`);
  }

  function toggleRevision(vKey) {
    const lec = ensureLectureState(vKey);
    lec.revision = !lec.revision;
    saveState();
    render();
  }

  function updateLectureNote(vKey, text) {
    const lec = ensureLectureState(vKey);
    lec.note = String(text || "").slice(0, 4000);
    saveState();
    const btn = document.querySelector(`[data-note-toggle="${vKey}"]`);
    if (btn) btn.classList.toggle("has-note", lec.note.trim().length > 0);
  }

  function answerPracticeQuestion(qId, optionIdx, anchorEl) {
    const q = QUESTION_BY_ID.get(qId);
    if (!q) return;
    if (!isSubjectUnlocked(q.subjectId)) {
      showToast("Unlock this subject first to earn tokens from its questions.");
      return;
    }

    const isCorrect = optionIdx === q.answerIndex;
    state.quizAnswers[qId] = { selectedIndex: optionIdx, correct: isCorrect };

    const today = toLocalDateKey();
    const todayEntry = ensureActivityDay(today);
    todayEntry.quizzesSolved += 1;

    let msg = isCorrect ? "Correct!" : "Review the step-by-step explanation below.";
    let earnedHere = 0;
    if (isCorrect && !state.awarded.questions[qId]) {
      state.awarded.questions[qId] = true;
      addTokens(TOKENS_PER_QUESTION, `Solved Q: ${q.topic}`);
      earnedHere = TOKENS_PER_QUESTION;
      msg = `Correct! +${TOKENS_PER_QUESTION} 🪙`;
    }

    const bonusMsgs = evaluateMilestonesAndTokens();
    ui.justAnsweredQId = qId;
    saveState();
    render();
    if (earnedHere > 0) {
      spawnFloatingToken(anchorEl || document.getElementById("topTokensBtn"), `+${earnedHere} 🪙`);
    }
    showToast(bonusMsgs.length ? `${msg} · ${bonusMsgs[0]}` : msg, earnedHere > 0 || bonusMsgs.length > 0);
  }

  function togglePyqSet(subjectId, pyqId, title, anchorEl) {
    if (!isSubjectUnlocked(subjectId)) {
      showToast("Unlock this subject first.");
      return;
    }
    const next = !state.pyqCompleted[pyqId];
    if (next) {
      state.pyqCompleted[pyqId] = true;
      const todayEntry = ensureActivityDay(toLocalDateKey());
      todayEntry.pyqsDone += 1;
      let msg = "PYQ set completed";
      let earnedHere = 0;
      if (!state.awarded.pyqSets[pyqId]) {
        state.awarded.pyqSets[pyqId] = true;
        addTokens(TOKENS_PER_PYQ_SET, `PYQ Set: ${title.slice(0, 42)}`);
        earnedHere = TOKENS_PER_PYQ_SET;
        msg = `PYQ Set Done (+${TOKENS_PER_PYQ_SET} 🪙)`;
      }
      const bonusMsgs = evaluateMilestonesAndTokens();
      ui.justTickedPyqId = pyqId;
      saveState();
      render();
      if (earnedHere > 0) {
        spawnFloatingToken(anchorEl || document.getElementById("topTokensBtn"), `+${earnedHere} 🪙`);
      }
      showToast(bonusMsgs.length ? `${msg} · ${bonusMsgs[0]}` : msg, earnedHere > 0 || bonusMsgs.length > 0);
    } else {
      delete state.pyqCompleted[pyqId];
      saveState();
      render();
    }
  }

  // ---------- Streak & Analytics Computation ----------
  function computeDaySummary(dateKey) {
    const entry = state.activityDays[dateKey];
    if (!entry) {
      return {
        dateKey,
        completedKeys: [],
        totalMinutes: 0,
        quizzesSolved: 0,
        pyqsDone: 0,
        manualCheckIn: false,
        note: "",
        hasAnyActivity: false
      };
    }

    let completedMins = 0;
    for (const k of entry.lecturesCompleted) {
      const [sid, tid, idxStr] = k.split(":");
      const v = getTrackVideo(sid, tid, Number(idxStr));
      if (v) completedMins += Math.max(1, Math.round(v.durationSeconds / 60));
    }

    const partialMins = Object.values(entry.partialByLecture).reduce((a, b) => a + b, 0);
    const totalMinutes = completedMins + partialMins + (entry.manualMinutes || 0);
    const hasAnyActivity =
      entry.lecturesCompleted.length > 0 ||
      totalMinutes > 0 ||
      entry.quizzesSolved > 0 ||
      entry.pyqsDone > 0 ||
      entry.manualCheckIn;

    return {
      dateKey,
      completedKeys: entry.lecturesCompleted,
      totalMinutes,
      quizzesSolved: entry.quizzesSolved,
      pyqsDone: entry.pyqsDone,
      manualCheckIn: entry.manualCheckIn,
      note: entry.note || "",
      hasAnyActivity
    };
  }

  function doesDayMeetGoal(summary, goalMode) {
    if (!summary.hasAnyActivity) return false;
    switch (goalMode) {
      case "30": return summary.totalMinutes >= 30;
      case "60": return summary.totalMinutes >= 60;
      case "lecture": return summary.completedKeys.length >= 1;
      case "any":
      default: return true;
    }
  }

  function computeStreakStats() {
    const todayKey = toLocalDateKey();
    const yesterdayKey = addDays(todayKey, -1);
    const goalMode = state.dailyGoal;

    const activeDateKeys = Object.keys(state.activityDays)
      .filter((k) => doesDayMeetGoal(computeDaySummary(k), goalMode))
      .sort();

    const activeSet = new Set(activeDateKeys);
    let bestStreak = 0;
    let run = 0;
    let prev = null;
    for (const k of activeDateKeys) {
      run = prev && k === addDays(prev, 1) ? run + 1 : 1;
      if (run > bestStreak) bestStreak = run;
      prev = k;
    }

    const todayDone = activeSet.has(todayKey);
    const yesterdayDone = activeSet.has(yesterdayKey);
    let currentStreak = 0;
    let cursor = todayDone ? todayKey : yesterdayDone ? yesterdayKey : null;
    while (cursor && activeSet.has(cursor)) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    }

    const todaySummary = computeDaySummary(todayKey);

    return {
      todayKey,
      todayDone,
      yesterdayDone,
      currentStreak,
      bestStreak,
      totalActiveDays: activeDateKeys.length,
      todayMinutes: todaySummary.totalMinutes,
      todayCompletedCount: todaySummary.completedKeys.length,
      activeSet
    };
  }

  function getSubjectTrack(subject) {
    const tid = state.activeTrackBySubject[subject.id] || subject.tracks[0].id;
    return subject.tracks.find((t) => t.id === tid) || subject.tracks[0];
  }

  function computeSubjectStats(subject) {
    const track = getSubjectTrack(subject);
    let doneCount = 0;
    let watchedSec = 0;
    for (const v of track.videos) {
      const lec = getLectureState(videoKey(subject.id, track.id, v.index));
      if (lec.status === "completed") {
        doneCount += 1;
        watchedSec += v.durationSeconds;
      } else if (lec.status === "in_progress") {
        watchedSec += Math.min(v.durationSeconds, lec.watchedMinutes * 60);
      }
    }
    const pct = track.totalSeconds > 0 ? Math.round((watchedSec / track.totalSeconds) * 100) : 0;
    return {
      track,
      doneCount,
      totalCount: track.videos.length,
      watchedSec,
      totalSec: track.totalSeconds,
      pct
    };
  }

  function computeOverallStats() {
    let totalItems = 0;
    let doneItems = 0;
    let totalSec = 0;
    let watchedSec = 0;
    let upNext = null;

    for (const sub of SUBJECTS) {
      const st = computeSubjectStats(sub);
      totalItems += st.totalCount;
      doneItems += st.doneCount;
      totalSec += st.totalSec;
      watchedSec += st.watchedSec;

      if (!upNext && isSubjectUnlocked(sub.id)) {
        for (const v of st.track.videos) {
          const lec = getLectureState(videoKey(sub.id, st.track.id, v.index));
          if (lec.status !== "completed") {
            upNext = { subject: sub, track: st.track, video: v, lec };
            break;
          }
        }
      }
    }

    const overallPct = totalSec > 0 ? Math.round((watchedSec / totalSec) * 100) : 0;
    const solvedQs = Object.values(state.quizAnswers).filter((a) => a.correct).length;

    return {
      totalItems,
      doneItems,
      totalSec,
      watchedSec,
      overallPct,
      solvedQs,
      upNext
    };
  }

  // ---------- Rendering ----------
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const icon = document.getElementById("themeIcon");
    if (icon) icon.textContent = state.theme === "dark" ? "☀️" : "🌙";
  }

  function pulseHudEl(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("hud-bump");
    void el.offsetWidth;
    el.classList.add("hud-bump");
  }

  function renderTopHud(streakStats) {
    const streakBtn = document.getElementById("topStreakBtn");
    document.getElementById("topStreakCount").textContent = `${streakStats.currentStreak}d`;
    document.getElementById("topStreakLabel").textContent = streakStats.todayDone ? "Active ✓" : "Streak";
    streakBtn.classList.toggle("active", streakStats.currentStreak > 0);
    document.getElementById("topTokenCount").textContent = String(state.walletTokens);
    document.getElementById("speedSelect").value = String(state.speed);
    document.getElementById("dailyGoalSelect").value = state.dailyGoal;

    if (ui.lastStreak !== null && streakStats.currentStreak > ui.lastStreak) {
      pulseHudEl("topStreakBtn");
    }
    if (state.walletTokens > ui.lastWallet) {
      pulseHudEl("topTokensBtn");
    }
    ui.lastStreak = streakStats.currentStreak;
    ui.lastWallet = state.walletTokens;
  }

  function renderDashboard(overall, streakStats) {
    // Ring progress (circumference = 2 * pi * 50 = 314.16)
    const offset = 314.16 * (1 - overall.overallPct / 100);
    document.getElementById("heroRingFill").style.strokeDashoffset = offset.toFixed(2);
    document.getElementById("heroOverallPct").textContent = `${overall.overallPct}%`;
    document.getElementById("heroCompletedHeadline").textContent = `${overall.doneItems} of ${overall.totalItems} Active Track Items`;
    document.getElementById("heroTimeSummary").textContent =
      `${formatHoursMinutes(overall.watchedSec)} watched of ${formatHoursMinutes(overall.totalSec)} · Recommended pace: 2–3 videos/day`;

    document.getElementById("kpiUnlocked").textContent = `${state.unlockedSubjects.length} / ${SUBJECTS.length}`;
    document.getElementById("kpiTodayCount").textContent = `${streakStats.todayCompletedCount} done`;
    document.getElementById("kpiQuestions").textContent = `${overall.solvedQs} / ${QUESTIONS.length}`;
    document.getElementById("kpiLifetimeTokens").textContent = `${state.lifetimeTokens} 🪙`;

    // Up Next
    const up = overall.upNext;
    const upTitle = document.getElementById("dashUpNextTitle");
    const upChip = document.getElementById("dashUpNextSubjectChip");
    const upMeta = document.getElementById("dashUpNextMeta");
    const openBtn = document.getElementById("dashUpNextOpenBtn");
    const playerBtn = document.getElementById("dashUpNextPlayerBtn");
    const doneBtn = document.getElementById("dashUpNextCompleteBtn");

    if (up) {
      upTitle.textContent = `#${up.video.index} · ${up.video.title}`;
      upChip.textContent = up.subject.shortName;
      upMeta.textContent = `${up.track.label} · ${up.video.duration} (${formatHoursMinutes(up.video.durationSeconds / state.speed)} at ${state.speed}×)`;
      openBtn.hidden = false;
      playerBtn.hidden = false;
      doneBtn.hidden = false;
      openBtn.onclick = () => {
        ui.selectedSubjectId = up.subject.id;
        switchTab("lectures");
      };
      playerBtn.onclick = () => openPlayerModal(up.subject.id, up.track.id, up.video.index);
      doneBtn.onclick = () => markLectureCompleted(up.subject.id, up.track.id, up.video.index, doneBtn);
    } else {
      upTitle.textContent = "All unlocked tracks completed!";
      upChip.textContent = "Ready";
      upMeta.textContent = "Unlock a new subject below or solve Practice & PYQ sets for more tokens.";
      openBtn.hidden = true;
      playerBtn.hidden = true;
      doneBtn.hidden = true;
    }

    // Milestone Spotlight
    const nextStreakMs = MILESTONES.find((m) => m.type === "streak" && !state.awarded.milestones[m.id]) || MILESTONES[5];
    const progressPct = Math.min(100, Math.round((streakStats.currentStreak / nextStreakMs.target) * 100));
    document.getElementById("spotlightTitle").textContent = `Next Streak Milestone: ${nextStreakMs.title}`;
    document.getElementById("spotlightRewardBadge").textContent = `+${nextStreakMs.bonus} 🪙`;
    document.getElementById("spotlightDesc").textContent =
      streakStats.todayDone
        ? `Today's +10 🪙 daily streak bonus is locked! Keep going toward ${nextStreakMs.target} days.`
        : `Complete a lecture, quiz, or study check-in today to earn +10 🪙 and grow your streak.`;
    document.getElementById("spotlightBarFill").style.width = `${progressPct}%`;
    document.getElementById("spotlightProgressText").textContent = `${streakStats.currentStreak} / ${nextStreakMs.target} days`;

    // Mastery Chart
    const chartEl = document.getElementById("subjectMasteryChart");
    chartEl.innerHTML = SUBJECTS.map((sub) => {
      const st = computeSubjectStats(sub);
      const unlocked = isSubjectUnlocked(sub.id);
      return `
        <div class="chart-bar-col${unlocked ? "" : " is-locked"}" title="${escapeHtml(sub.name)}: ${st.pct}% (${unlocked ? "Unlocked" : `Locked · ${sub.unlockCost} tokens`})">
          <div class="chart-vtrack">
            <div class="chart-vfill" style="height:${st.pct}%"></div>
          </div>
          <span class="chart-bar-pct">${unlocked ? `${st.pct}%` : "🔒"}</span>
          <span class="chart-bar-label">${escapeHtml(sub.shortName)}</span>
        </div>
      `;
    }).join("");

    // Subjects Grid
    const gridEl = document.getElementById("subjectsGrid");
    gridEl.innerHTML = SUBJECTS.map((sub) => {
      const unlocked = isSubjectUnlocked(sub.id);
      const st = computeSubjectStats(sub);
      const badgeClass = sub.free ? "free" : unlocked ? "unlocked" : "locked";
      const badgeText = sub.free ? "FREE" : unlocked ? "UNLOCKED" : `🔒 ${sub.unlockCost} 🪙`;
      const canAfford = state.walletTokens >= sub.unlockCost;
      const needed = Math.max(0, sub.unlockCost - state.walletTokens);

      return `
        <article class="subject-card${unlocked ? "" : " is-locked"}">
          <div class="subject-card-top">
            <div class="subject-title-group">
              <div class="subject-svg-icon">${getSubjectIconSvg(sub.icon)}</div>
              <div>
                <h3 class="subject-name">${escapeHtml(sub.name)}</h3>
                <span class="subject-cat">${escapeHtml(sub.category)} · ${sub.tracks.length} track${sub.tracks.length > 1 ? "s" : ""}</span>
              </div>
            </div>
            <span class="status-badge ${badgeClass}">${badgeText}</span>
          </div>

          <p class="subject-doc-note">${escapeHtml(sub.docNote)}</p>

          <div class="progress-bar-track sm">
            <div class="progress-bar-fill" style="width:${st.pct}%"></div>
          </div>

          <div class="subject-card-foot">
            <span class="mono-sm">${st.doneCount}/${st.totalCount} items · ${formatHoursMinutes(st.totalSec)}</span>
            ${
              unlocked
                ? `<button type="button" class="btn btn-primary btn-sm" data-open-subject="${sub.id}">Open →</button>`
                : `<button type="button" class="btn ${canAfford ? "btn-amber" : "btn-secondary"} btn-sm" data-unlock-subject="${sub.id}">
                    ${canAfford ? `Unlock ${sub.unlockCost} 🪙` : `Need ${needed} 🪙`}
                  </button>`
            }
          </div>
        </article>
      `;
    }).join("");
  }

  function renderLecturesView() {
    const pillsEl = document.getElementById("subjectPillsBar");
    pillsEl.innerHTML = SUBJECTS.map((sub) => {
      const unlocked = isSubjectUnlocked(sub.id);
      const active = ui.selectedSubjectId === sub.id;
      return `
        <button type="button" class="subject-pill${active ? " active" : ""}${unlocked ? "" : " locked"}" data-select-subject="${sub.id}">
          ${unlocked ? "" : "🔒 "}${escapeHtml(sub.shortName)}
        </button>
      `;
    }).join("");

    const workspace = document.getElementById("lectureWorkspace");
    const sub = SUBJECT_BY_ID.get(ui.selectedSubjectId) || SUBJECTS[0];
    const unlocked = isSubjectUnlocked(sub.id);

    if (!unlocked) {
      const canAfford = state.walletTokens >= sub.unlockCost;
      const needed = Math.max(0, sub.unlockCost - state.walletTokens);
      workspace.innerHTML = `
        <div class="card locked-subject-banner">
          <div class="subject-svg-icon" style="margin:0 auto 12px;width:52px;height:52px;">${getSubjectIconSvg(sub.icon)}</div>
          <h2>${escapeHtml(sub.name)} is Locked</h2>
          <p class="section-sub" style="max-width:520px;margin:6px auto 16px;">
            Unlock cost: <strong>${sub.unlockCost} 🪙</strong> · Your balance: <strong>${state.walletTokens} 🪙</strong>.
            ${canAfford ? "You have enough tokens right now!" : `Earn ${needed} more tokens from free subjects, daily streaks, or practice questions.`}
          </p>
          <button type="button" class="btn ${canAfford ? "btn-amber" : "btn-secondary"}" data-unlock-subject="${sub.id}">
            ${canAfford ? `Unlock ${sub.name} for ${sub.unlockCost} 🪙` : `Need ${needed} More Tokens`}
          </button>
        </div>
      `;
      return;
    }

    const st = computeSubjectStats(sub);
    const track = st.track;

    const trackTabsHtml = sub.tracks.length > 1
      ? `<div class="track-tabs">
          ${sub.tracks.map((tr) => `
            <button type="button" class="track-tab${tr.id === track.id ? " active" : ""}" data-select-track="${tr.id}">
              <span>${escapeHtml(tr.label)} (${tr.videos.length})</span>
              ${tr.tag.includes("(p)") ? `<span class="placement-tag">Placement (p)</span>` : ""}
            </button>
          `).join("")}
        </div>`
      : "";

    const q = ui.lectureSearch.trim().toLowerCase();
    const filtered = track.videos.filter((v) => {
      const k = videoKey(sub.id, track.id, v.index);
      const lec = getLectureState(k);
      if (ui.lectureFilter === "remaining" && lec.status === "completed") return false;
      if (ui.lectureFilter === "in_progress" && lec.status !== "in_progress") return false;
      if (ui.lectureFilter === "completed" && lec.status !== "completed") return false;
      if (ui.lectureFilter === "revision" && !lec.revision) return false;
      if (q && !`${v.index} ${v.title} ${lec.note}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const rowsHtml = filtered.length === 0
      ? `<div class="lecture-row"><p class="section-sub">No items match your current filter.</p></div>`
      : filtered.map((v) => {
          const k = videoKey(sub.id, track.id, v.index);
          const lec = getLectureState(k);
          const isDone = lec.status === "completed";
          const isInProg = lec.status === "in_progress";
          const maxMin = Math.max(1, Math.round(v.durationSeconds / 60));
          const drawerOpen = ui.openDrawers.has(k);
          const extUrl = buildVideoExternalUrl(track, v);
          const speedTime = state.speed !== 1 ? ` · ${formatHoursMinutes(v.durationSeconds / state.speed)} at ${state.speed}×` : "";

          const justTicked = ui.justTickedKey === k;
          return `
            <div class="lecture-row${isDone ? " is-completed" : ""}${justTicked ? " just-completed" : ""}">
              <div class="lecture-main">
                <div class="lecture-left">
                  <button
                    type="button"
                    class="check-btn ${isDone ? "completed" : isInProg ? "in-progress" : ""}${justTicked ? " just-ticked" : ""}"
                    data-toggle-lec="${escapeHtml(k)}"
                    title="${isDone ? "Mark remaining" : `Mark completed (+${TOKENS_PER_VIDEO} 🪙 first time)`}"
                  >${isDone ? "✓" : isInProg ? "•" : ""}</button>
                  <span class="lecture-index">#${String(v.index).padStart(2, "0")}</span>
                  <div class="lecture-info">
                    <p class="lecture-title">${escapeHtml(v.title)}</p>
                    <div class="lecture-sub">
                      <span class="mono-tag">${escapeHtml(v.duration)}${escapeHtml(speedTime)}</span>
                      ${isDone ? `<span class="status-tag-done">✓ Done ${lec.completedAt ? formatShortDate(lec.completedAt) : ""}</span>` : ""}
                      ${isInProg ? `<span class="status-tag-progress">In Progress · ${lec.watchedMinutes}/${maxMin} min</span>` : ""}
                    </div>
                  </div>
                </div>
                <div class="lecture-actions">
                  <button type="button" class="action-chip${lec.revision ? " is-starred" : ""}" data-toggle-rev="${escapeHtml(k)}">${lec.revision ? "★ Revision" : "☆ Revise"}</button>
                  <button type="button" class="action-chip${lec.note.trim() ? " has-note" : ""}" data-note-toggle="${escapeHtml(k)}">${drawerOpen ? "Hide" : "Notes / Time"}</button>
                  ${sub.isChecklistSubject ? "" : `<button type="button" class="action-chip" data-open-player="${escapeHtml(k)}">▶ Player</button>`}
                  <a class="action-chip" href="${escapeHtml(extUrl)}" target="_blank" rel="noopener noreferrer">${sub.isChecklistSubject ? "Practice ↗" : "YouTube ↗"}</a>
                </div>
              </div>
              ${
                drawerOpen
                  ? `<div class="lecture-drawer">
                      <div class="drawer-partial-row">
                        <label>Watched min:</label>
                        <input id="partial-${escapeHtml(k)}" type="number" min="0" max="${maxMin}" value="${isDone ? maxMin : lec.watchedMinutes}" />
                        <span>/ ${maxMin} min</span>
                        <button type="button" class="btn btn-secondary btn-sm" data-save-partial="${escapeHtml(k)}">Save Minutes</button>
                      </div>
                      <textarea data-note-input="${escapeHtml(k)}" placeholder="Write formulas, concepts, or PYQ notes for #${v.index}...">${escapeHtml(lec.note)}</textarea>
                    </div>`
                  : ""
              }
            </div>
          `;
        }).join("");

    workspace.innerHTML = `
      <div class="card" style="margin-bottom:14px;">
        <div class="card-header">
          <div>
            <span class="eyebrow">${escapeHtml(sub.category)} · ${escapeHtml(sub.recommendedPace)}</span>
            <h2 style="margin:0;">${escapeHtml(sub.name)} — ${st.doneCount}/${st.totalCount} (${st.pct}%)</h2>
          </div>
          <a href="${escapeHtml(track.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Open Playlist ↗</a>
        </div>
        <p class="section-sub">${escapeHtml(sub.docNote)}</p>
        ${trackTabsHtml}
        <div class="progress-bar-track sm" style="margin-top:10px;">
          <div class="progress-bar-fill" style="width:${st.pct}%"></div>
        </div>
        <p class="mono-sm" style="margin:6px 0 0;">
          ${formatHoursMinutes(st.watchedSec)} watched of ${formatHoursMinutes(st.totalSec)} · ~${formatHoursMinutes(Math.max(0, st.totalSec - st.watchedSec) / state.speed)} left at ${state.speed}× · +${TOKENS_PER_VIDEO} 🪙 per lecture
        </p>
      </div>

      <div class="lectures-toolbar">
        <div class="search-box">
          <input id="lectureSearchInput" type="search" value="${escapeHtml(ui.lectureSearch)}" placeholder="Search lectures or notes in ${escapeHtml(sub.shortName)}..." />
        </div>
        <div class="filter-pills">
          ${[
            ["all", "All"],
            ["remaining", "Remaining"],
            ["in_progress", "In Progress"],
            ["completed", "Completed"],
            ["revision", "Revision ★"]
          ].map(([fk, fl]) => `<button type="button" class="filter-pill${ui.lectureFilter === fk ? " active" : ""}" data-lec-filter="${fk}">${fl}</button>`).join("")}
        </div>
      </div>

      <div class="lecture-list-card">${rowsHtml}</div>
    `;
  }

  function renderPracticeView() {
    const filterSel = document.getElementById("quizSubjectFilter");
    filterSel.innerHTML = `<option value="all">All Subjects</option>` +
      SUBJECTS.map((s) => `<option value="${s.id}" ${ui.quizSubjectFilter === s.id ? "selected" : ""}>${escapeHtml(s.shortName)}${isSubjectUnlocked(s.id) ? "" : " (Locked)"}</option>`).join("");

    const filteredQs = QUESTIONS.filter((q) => ui.quizSubjectFilter === "all" || q.subjectId === ui.quizSubjectFilter);
    const quizEl = document.getElementById("quizContainer");
    quizEl.innerHTML = filteredQs.map((q) => {
      const sub = SUBJECT_BY_ID.get(q.subjectId);
      const unlocked = isSubjectUnlocked(q.subjectId);
      const ans = state.quizAnswers[q.id];
      const awarded = Boolean(state.awarded.questions[q.id]);

      return `
        <article class="quiz-card">
          <div class="quiz-meta">
            <span><strong>${escapeHtml(sub ? sub.shortName : q.subjectId)}</strong> · ${escapeHtml(q.topic)}</span>
            <span class="mono-sm">${awarded ? "✓ +10 🪙 Earned" : unlocked ? "+10 🪙" : "🔒 Unlock Subject"}</span>
          </div>
          <p class="quiz-prompt">${escapeHtml(q.prompt)}</p>
          <div class="quiz-options">
            ${q.options.map((opt, idx) => {
              let cls = "quiz-opt-btn";
              const justAns = ui.justAnsweredQId === q.id;
              if (ans) {
                if (idx === q.answerIndex) cls += justAns && ans.correct ? " correct just-correct" : " correct";
                else if (idx === ans.selectedIndex && !ans.correct) cls += justAns ? " wrong just-wrong" : " wrong";
              }
              return `<button type="button" class="${cls}" data-answer-q="${q.id}" data-opt-idx="${idx}" ${unlocked ? "" : "disabled"}>${String.fromCharCode(65 + idx)}. ${escapeHtml(opt)}</button>`;
            }).join("")}
          </div>
          ${
            ans
              ? `<div class="quiz-explanation"><strong>${ans.correct ? "Correct!" : "Solution:"}</strong> ${escapeHtml(q.explanation)}</div>`
              : ""
          }
        </article>
      `;
    }).join("");

    // PYQ Sets
    const pyqEl = document.getElementById("pyqChecklistContainer");
    const allPyqs = SUBJECTS.flatMap((s) => s.pyqSets.map((p) => ({ ...p, subject: s })));
    pyqEl.innerHTML = allPyqs.map((item) => {
      const unlocked = isSubjectUnlocked(item.subject.id);
      const done = Boolean(state.pyqCompleted[item.id]);
      const justPyq = ui.justTickedPyqId === item.id;
      return `
        <div class="pyq-item${justPyq ? " just-completed" : ""}">
          <div class="pyq-item-left">
            <button
              type="button"
              class="check-btn ${done ? "completed" : ""}${justPyq ? " just-ticked" : ""}"
              data-toggle-pyq="${item.id}"
              data-pyq-sub="${item.subject.id}"
              data-pyq-title="${escapeHtml(item.title)}"
              ${unlocked ? "" : "disabled"}
            >${done ? "✓" : ""}</button>
            <div>
              <div class="pyq-item-title">${escapeHtml(item.title)}</div>
              <div class="pyq-item-sub">${escapeHtml(item.subject.shortName)} · ${escapeHtml(item.source)} · ${unlocked ? (done ? "Completed" : "+25 🪙") : "🔒 Locked"}</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    // Mock Logs
    const mockListEl = document.getElementById("mockLogList");
    mockListEl.innerHTML = state.mockLogs.length === 0
      ? `<p class="section-sub">No mock tests logged yet.</p>`
      : state.mockLogs.map((m) => `
          <div class="mock-row">
            <div>
              <strong>${escapeHtml(m.title)}</strong>
              <span class="mono-sm"> · ${escapeHtml(m.series)} · ${escapeHtml(m.date)}</span>
            </div>
            <span class="status-badge unlocked">${escapeHtml(m.score)}</span>
          </div>
        `).join("");
  }

  function renderRoadmapView() {
    const el = document.getElementById("roadmapContainer");
    const allLinksRows = SUBJECTS.flatMap((s) =>
      s.tracks.map((t) => `
        <tr>
          <td><strong>${escapeHtml(s.name)}</strong></td>
          <td>${escapeHtml(t.label)} ${t.tag.includes("(p)") ? `<span class="placement-tag">Placement (p)</span>` : ""}</td>
          <td class="mono-sm">${t.totalVideos} items</td>
          <td><a href="${escapeHtml(t.url)}" target="_blank" rel="noopener noreferrer">Open Resource ↗</a></td>
        </tr>
      `)
    ).join("");

    el.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="eyebrow">Preparation Guide</span>
            <h2>GATE EC &amp; IN Strategy &amp; Study Checkpoints</h2>
          </div>
          <a href="${escapeHtml(GUIDE.driveMaterialsUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-amber btn-sm">Open GATE Materials Drive ↗</a>
        </div>
        <p class="section-sub">${escapeHtml(GUIDE.howToCrackGateHint)}</p>
        <p class="section-sub" style="margin-top:6px;color:var(--amber);"><strong>Drive Tip:</strong> ${escapeHtml(GUIDE.driveWarning)}</p>
      </div>

      <div class="roadmap-grid">
        <div class="card">
          <span class="eyebrow">1. When to Start</span>
          <h3 style="margin:0 0 10px;">Preparation Checkpoints</h3>
          ${GUIDE.checkpoints.map((c) => `
            <div style="margin-bottom:10px;padding:10px;border-radius:10px;background:var(--bg-subtle);">
              <strong>${escapeHtml(c.title)}</strong>
              <p class="section-sub">${escapeHtml(c.detail)}</p>
            </div>
          `).join("")}
        </div>

        <div class="card">
          <span class="eyebrow">2. Mock Test Series &amp; IN Branch</span>
          <h3 style="margin:0 0 10px;">Test Series (Oct–Nov) &amp; Tools</h3>
          ${GUIDE.mockTestSeries.map((m) => `
            <div style="margin-bottom:8px;padding:8px 10px;border-radius:9px;background:var(--bg-subtle);display:flex;justify-content:space-between;gap:8px;align-items:center;">
              <div>
                <strong>${escapeHtml(m.name)}</strong>
                <div class="section-sub">${escapeHtml(m.note)}</div>
              </div>
              <span class="status-badge unlocked">${escapeHtml(m.badge)}</span>
            </div>
          `).join("")}
          <p class="section-sub" style="margin-top:10px;"><strong>GATE IN Note:</strong> ${escapeHtml(GUIDE.inBranchNote)}</p>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <span class="eyebrow">All Extracted Links</span>
            <h3>Complete Resource Directory</h3>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a href="${escapeHtml(GUIDE.indiaBixUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">IndiaBix Aptitude ↗</a>
            <a href="${escapeHtml(GUIDE.testbookUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Testbook PYQ Solutions ↗</a>
          </div>
        </div>
        <div style="overflow-x:auto;">
          <table class="resource-table">
            <thead>
              <tr><th>Subject</th><th>Playlist / Resource</th><th>Items</th><th>Link</th></tr>
            </thead>
            <tbody>${allLinksRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderRewardsView(streakStats) {
    const el = document.getElementById("rewardsContainer");
    const completedSubs = getCompletedSubjectsCount();
    const achievedCount = Object.keys(state.awarded.milestones).length;

    const msCards = MILESTONES.map((ms) => {
      const achieved = Boolean(state.awarded.milestones[ms.id]);
      let currentVal = 0;
      if (ms.type === "streak") currentVal = streakStats.bestStreak;
      if (ms.type === "tokens") currentVal = state.lifetimeTokens;
      if (ms.type === "subject_complete") currentVal = completedSubs;
      if (ms.type === "unlock_all") currentVal = state.unlockedSubjects.length;
      const pct = Math.min(100, Math.round((currentVal / ms.target) * 100));

      return `
        <article class="milestone-card${achieved ? " achieved" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong>${achieved ? "🏆 " : ""}${escapeHtml(ms.title)}</strong>
            <span class="token-chip">+${ms.bonus} 🪙</span>
          </div>
          <p class="section-sub">${escapeHtml(ms.desc)}</p>
          <div class="progress-bar-track sm">
            <div class="progress-bar-fill${achieved ? "" : " amber"}" style="width:${pct}%"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.74rem;" class="mono-sm">
            <span>${Math.min(currentVal, ms.target)} / ${ms.target}</span>
            <span>${achieved ? `Reward Claimed (${ms.badge})` : `${pct}%`}</span>
          </div>
        </article>
      `;
    }).join("");

    const ledgerHtml = state.ledger.length === 0
      ? `<p class="section-sub">Complete lectures, maintain streaks, or solve practice questions to see your token activity here.</p>`
      : state.ledger.map((item) => `
          <div class="ledger-row">
            <span>${escapeHtml(item.title)} <small style="color:var(--text-faint);">(${escapeHtml(item.time)})</small></span>
            <span class="${item.delta >= 0 ? "delta-pos" : "delta-neg"}">${item.delta >= 0 ? `+${item.delta}` : item.delta} 🪙</span>
          </div>
        `).join("");

    el.innerHTML = `
      <div class="hero-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:4px;">
        <div class="card">
          <span class="eyebrow">Available Balance</span>
          <h2 style="margin:0;font-family:var(--font-mono);">${state.walletTokens} 🪙</h2>
          <p class="section-sub">Spend tokens on Dashboard to unlock Digital, Control, EDC, Analog, EMFT, Comm &amp; IN.</p>
        </div>
        <div class="card">
          <span class="eyebrow">Lifetime Tokens Earned</span>
          <h2 style="margin:0;font-family:var(--font-mono);">${state.lifetimeTokens} 🪙</h2>
          <p class="section-sub">Used for token milestones (spending tokens never reduces milestone progress).</p>
        </div>
        <div class="card">
          <span class="eyebrow">Milestones Achieved</span>
          <h2 style="margin:0;font-family:var(--font-mono);">${achievedCount} / ${MILESTONES.length}</h2>
          <p class="section-sub">How to earn: +${TOKENS_PER_VIDEO} 🪙 video · +${TOKENS_PER_STREAK_DAY} 🪙 streak day · +${TOKENS_PER_QUESTION} 🪙 quiz · +${TOKENS_PER_PYQ_SET} 🪙 PYQ set.</p>
        </div>
      </div>

      <div class="card">
        <div class="section-header">
          <div>
            <h2>Streak, Token &amp; Mastery Milestones</h2>
            <p class="section-sub">Bonuses are awarded automatically as soon as you hit each milestone.</p>
          </div>
        </div>
        <div class="milestones-grid">${msCards}</div>
      </div>

      <div class="card">
        <div class="section-header">
          <h3>Token Activity Ledger</h3>
        </div>
        <div class="ledger-list">${ledgerHtml}</div>
      </div>
    `;
  }

  function renderStreakModal(streakStats) {
    document.getElementById("modalCurrentStreak").textContent = `${streakStats.currentStreak} ${streakStats.currentStreak === 1 ? "day" : "days"}`;
    document.getElementById("modalBestStreak").textContent = `${streakStats.bestStreak} ${streakStats.bestStreak === 1 ? "day" : "days"}`;
    document.getElementById("modalActiveDays").textContent = `${streakStats.totalActiveDays} ${streakStats.totalActiveDays === 1 ? "day" : "days"}`;
    document.getElementById("modalTodayMins").textContent = `${streakStats.todayMinutes} min`;

    const banner = document.getElementById("modalStreakBanner");
    banner.className = "streak-status-banner";
    if (streakStats.todayDone) {
      banner.classList.add("done");
      banner.textContent = `Today's streak is active (+${TOKENS_PER_STREAK_DAY} 🪙 awarded)! Current streak: ${streakStats.currentStreak} day(s).`;
    } else if (streakStats.yesterdayDone && streakStats.currentStreak > 0) {
      banner.classList.add("risk");
      banner.textContent = `Study today to extend your ${streakStats.currentStreak}-day streak to ${streakStats.currentStreak + 1} days and earn +${TOKENS_PER_STREAK_DAY} 🪙!`;
    } else {
      banner.textContent = `Complete a lecture, solve a question, or check in below to earn +${TOKENS_PER_STREAK_DAY} 🪙 and start your streak!`;
    }

    const todayEntry = state.activityDays[streakStats.todayKey];
    document.getElementById("studyMinutesInput").value = todayEntry && todayEntry.manualMinutes > 0 ? String(todayEntry.manualMinutes) : "45";
    document.getElementById("studyNoteInput").value = todayEntry ? todayEntry.note : "";
    document.getElementById("removeTodayCheckinBtn").hidden = !(todayEntry && todayEntry.manualCheckIn);

    const grid = document.getElementById("heatmapGrid");
    const todayDt = parseLocalDateKey(streakStats.todayKey);
    const endKey = addDays(streakStats.todayKey, 6 - todayDt.getDay());
    const startKey = addDays(endKey, -(16 * 7 - 1));

    const frag = document.createDocumentFragment();
    for (let i = 0; i < 16 * 7; i++) {
      const k = addDays(startKey, i);
      const isFuture = k > streakStats.todayKey;
      const summary = computeDaySummary(k);
      const meets = streakStats.activeSet.has(k);

      let lvl = 0;
      if (!isFuture && summary.hasAnyActivity) {
        lvl = summary.totalMinutes >= 90 || summary.completedKeys.length >= 2 ? 3
            : summary.totalMinutes >= 45 || summary.completedKeys.length >= 1 ? 2 : 1;
        if (!meets && lvl > 1) lvl = 1;
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `hm-cell level-${lvl}${k === streakStats.todayKey ? " is-today" : ""}${isFuture ? " is-future" : ""}`;
      btn.disabled = isFuture;
      btn.dataset.dateKey = k;
      btn.title = isFuture ? `${formatDisplayDate(k)} (upcoming)` : `${formatDisplayDate(k)}: ${summary.totalMinutes} min · ${summary.completedKeys.length} lectures`;
      frag.appendChild(btn);
    }
    grid.innerHTML = "";
    grid.appendChild(frag);
  }

  function renderWeightageView() {
    const el = document.getElementById("weightageContainer");
    const years = WEIGHTAGE.years || [];
    const baseRows = WEIGHTAGE.rows || [];

    const sortedRows = [...baseRows];
    if (ui.weightageSort === "avg_desc") {
      sortedRows.sort((a, b) => b.avg - a.avg);
    } else if (ui.weightageSort === "latest_desc") {
      const yrMarks = (r) => r.m1[r.m1.length - 1] + 2 * r.m2[r.m2.length - 1];
      sortedRows.sort((a, b) => yrMarks(b) - yrMarks(a));
    }

    const freeAvgSum = baseRows
      .filter((r) => ["network", "signals", "maths", "aptitude"].includes(r.subjectId))
      .reduce((acc, r) => acc + r.avg, 0);

    const maxAvg = Math.max(15, ...sortedRows.map((r) => r.avg));
    const barsHtml = sortedRows.map((r) => {
      const pct = Math.round((r.avg / maxAvg) * 100);
      const isHigh = r.avg >= 10;
      return `
        <div class="wbar-col" title="${escapeHtml(r.label)}: ${r.avg.toFixed(3)} avg marks/year (${r.total} marks over 7 years)">
          <div class="wbar-track">
            <span class="wbar-val">${r.avg.toFixed(2)}</span>
            <div class="wbar-fill${isHigh ? " high-yield" : ""}" style="height:${pct}%"></div>
          </div>
          <span class="wbar-label">${escapeHtml(r.shortLabel)}</span>
        </div>
      `;
    }).join("");

    const yearHeadersTop = years.map((y) => `<th colspan="2" class="year-group">${y}</th>`).join("");
    const yearHeadersSub = years.map(() => `<th>1M</th><th>2M</th>`).join("");

    const tableRowsHtml = sortedRows.map((r) => {
      const unlocked = isSubjectUnlocked(r.subjectId);
      const yearCells = years.map((_, i) => `<td>${r.m1[i]}</td><td>${r.m2[i]}</td>`).join("");
      const subBadge = unlocked
        ? `<button type="button" class="btn btn-ghost btn-sm" data-weightage-open="${r.subjectId}" style="margin-left:6px;padding:2px 7px;font-size:0.7rem;">Study →</button>`
        : `<span class="mono-sm" style="margin-left:6px;">🔒</span>`;

      return `
        <tr>
          <td class="subject-col">${escapeHtml(r.label)} ${subBadge}</td>
          ${yearCells}
          <td class="total-col">${r.total}</td>
          <td class="avg-col">${r.avg.toFixed(3).replace(/\.?0+$/, "")}</td>
        </tr>
      `;
    }).join("");

    const colTotals = years.map((_, i) => {
      const sum1 = baseRows.reduce((s, r) => s + r.m1[i], 0);
      const sum2 = baseRows.reduce((s, r) => s + r.m2[i], 0);
      return `<td>${sum1}</td><td>${sum2}</td>`;
    }).join("");

    el.innerHTML = `
      <div class="weightage-kpis">
        <div class="card">
          <span class="eyebrow">Highest Overall Weightage</span>
          <h2 style="margin:0;">General Aptitude</h2>
          <p class="section-sub"><strong>15.00</strong> avg marks/yr (105 total across 7 yrs)</p>
        </div>
        <div class="card">
          <span class="eyebrow">Top Technical Subject</span>
          <h2 style="margin:0;">Communication</h2>
          <p class="section-sub"><strong>11.86</strong> avg marks/yr, followed by Eng. Math (<strong>11.29</strong>)</p>
        </div>
        <div class="card">
          <span class="eyebrow">Free Starter Share</span>
          <h2 style="margin:0;">${freeAvgSum.toFixed(2)} Marks</h2>
          <p class="section-sub">Free subjects (Aptitude + Maths + Signals + Network) cover ~42% of the paper!</p>
        </div>
        <div class="card">
          <span class="eyebrow">7-Year Dataset Total</span>
          <h2 style="margin:0;">${WEIGHTAGE.totalAvg} Avg</h2>
          <p class="section-sub">${WEIGHTAGE.grandTotal} total marks analyzed across GATE 2019–2025</p>
        </div>
      </div>

      <div class="card">
        <div class="section-header">
          <div>
            <span class="eyebrow">Average Marks Distribution (2019–2025)</span>
            <h2>Subject Wise Average Weightage Chart</h2>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="chart-legend" style="margin-right:8px;">
              <span><i class="dot" style="background:#f59e0b;"></i> High Yield (≥10 Marks)</span>
              <span><i class="dot" style="background:#38bdf8;"></i> Core Subject</span>
            </span>
            <select id="weightageSortSelect" class="btn btn-secondary btn-sm" aria-label="Sort weightage">
              <option value="table" ${ui.weightageSort === "table" ? "selected" : ""}>Sort: Standard Order</option>
              <option value="avg_desc" ${ui.weightageSort === "avg_desc" ? "selected" : ""}>Sort: Highest Avg Marks</option>
              <option value="latest_desc" ${ui.weightageSort === "latest_desc" ? "selected" : ""}>Sort: Highest 2025 Marks</option>
            </select>
          </div>
        </div>
        <div class="weightage-bars-chart">${barsHtml}</div>
      </div>

      <div class="card">
        <div class="section-header">
          <div>
            <span class="eyebrow">Question Count Breakdown (1M &amp; 2M Questions)</span>
            <h2>GATE EC Subject Wise Weightage (2019 – 2025)</h2>
          </div>
        </div>
        <div class="weightage-table-wrap">
          <table class="weightage-table">
            <thead>
              <tr>
                <th rowspan="2" class="sub-col">Subject</th>
                ${yearHeadersTop}
                <th rowspan="2">Total Marks</th>
                <th rowspan="2">AVG / Yr</th>
              </tr>
              <tr>${yearHeadersSub}</tr>
            </thead>
            <tbody>${tableRowsHtml}</tbody>
            <tfoot>
              <tr>
                <td class="subject-col">Total (Questions / Marks)</td>
                ${colTotals}
                <td class="total-col">${WEIGHTAGE.grandTotal}</td>
                <td class="avg-col">${WEIGHTAGE.totalAvg}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  }

  function render() {
    applyTheme();
    const overall = computeOverallStats();
    const streakStats = computeStreakStats();

    renderTopHud(streakStats);
    if (ui.activeTab === "dashboard") renderDashboard(overall, streakStats);
    if (ui.activeTab === "weightage") renderWeightageView();
    if (ui.activeTab === "lectures") renderLecturesView();
    if (ui.activeTab === "practice") renderPracticeView();
    if (ui.activeTab === "roadmap") renderRoadmapView();
    if (ui.activeTab === "rewards") renderRewardsView(streakStats);
    if (document.getElementById("streakModal").open) renderStreakModal(streakStats);
    ui.justTickedKey = null;
    ui.justTickedPyqId = null;
    ui.justAnsweredQId = null;
  }

  function switchTab(tabName) {
    ui.activeTab = tabName;
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      const isMatch = panel.id === `tab-${tabName}`;
      panel.hidden = !isMatch;
      panel.classList.toggle("active", isMatch);
      panel.classList.remove("tab-animating");
      if (isMatch) {
        void panel.offsetWidth;
        panel.classList.add("tab-animating");
      }
    });
    render();
  }

  function openPlayerModal(subjectId, trackId, index) {
    const sub = SUBJECT_BY_ID.get(subjectId);
    const track = sub && sub.tracks.find((t) => t.id === trackId);
    const vid = getTrackVideo(subjectId, trackId, index);
    if (!vid || !track) return;

    const k = videoKey(subjectId, trackId, index);
    const lec = getLectureState(k);
    const maxMin = Math.max(1, Math.round(vid.durationSeconds / 60));
    ui.activePlayer = { subjectId, trackId, index, key: k };

    document.getElementById("playerModalEyebrow").textContent = `${sub.shortName} · Lecture #${vid.index} · ${vid.duration}`;
    document.getElementById("playerModalTitle").textContent = vid.title;
    document.getElementById("playerWatchedMin").max = String(maxMin);
    document.getElementById("playerWatchedMin").value = lec.status === "completed" ? String(maxMin) : String(lec.watchedMinutes || 0);
    document.getElementById("playerTotalMinLabel").textContent = `/ ${maxMin} min`;
    document.getElementById("playerYoutubeLink").href = buildVideoExternalUrl(track, vid);

    const revBtn = document.getElementById("playerRevisionBtn");
    revBtn.textContent = lec.revision ? "★ Flagged" : "☆ Revise";

    const compBtn = document.getElementById("playerCompleteBtn");
    compBtn.textContent = lec.status === "completed" ? "✓ Completed" : `✓ Mark Done (+${TOKENS_PER_VIDEO} 🪙)`;

    const frameWrap = document.getElementById("playerFrameWrap");
    if ((window.location.protocol === "http:" || window.location.protocol === "https:") && !sub.isChecklistSubject) {
      frameWrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid.videoId)}?rel=0" title="${escapeHtml(vid.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    } else {
      frameWrap.innerHTML = `
        <div class="player-file-notice">
          <p><strong>${sub.isChecklistSubject ? "External Practice Resource" : "Inline embeds require HTTP/HTTPS."}</strong></p>
          <p>Click <strong>Open External ↗</strong> below to open this resource directly.</p>
        </div>
      `;
    }

    document.getElementById("playerModal").showModal();
  }

  let toastTimer = null;
  function showToast(message, isReward = false) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.toggle("is-reward", Boolean(isReward));
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3000);
  }

  // ---------- Login Gate & Event Wiring ----------
  function showApp(animate = false) {
    const gate = document.getElementById("loginGate");
    const appMain = document.getElementById("appMain");
    if (animate) {
      gate.classList.add("unlocking");
      setTimeout(() => {
        gate.hidden = true;
        gate.classList.remove("unlocking");
        appMain.hidden = false;
        appMain.classList.add("app-entering");
        const activePanel = document.querySelector(".tab-panel.active");
        if (activePanel) activePanel.classList.add("tab-animating");
        render();
      }, 240);
    } else {
      gate.hidden = true;
      appMain.hidden = false;
      render();
    }
  }

  function lockApp() {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    const appMain = document.getElementById("appMain");
    appMain.classList.remove("app-entering");
    appMain.hidden = true;
    document.getElementById("loginGate").hidden = false;
    document.getElementById("passwordInput").value = "";
    document.getElementById("loginError").hidden = true;
    document.getElementById("passwordInput").focus();
  }

  function bindEvents() {
    // Login form
    const loginForm = document.getElementById("loginForm");
    const pwInput = document.getElementById("passwordInput");
    const pwErr = document.getElementById("loginError");
    const loginCard = document.querySelector(".login-card");

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (pwInput.value.trim() === ACCESS_PASSWORD) {
        sessionStorage.setItem(AUTH_SESSION_KEY, "1");
        pwErr.hidden = true;
        showApp(true);
      } else {
        pwErr.hidden = false;
        loginCard.classList.remove("shake");
        void loginCard.offsetWidth;
        loginCard.classList.add("shake");
        pwInput.select();
      }
    });

    document.getElementById("togglePasswordBtn").addEventListener("click", () => {
      pwInput.type = pwInput.type === "password" ? "text" : "password";
    });

    document.getElementById("lockSiteBtn").addEventListener("click", lockApp);

    // Navigation
    document.getElementById("mainNav").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab]");
      if (btn) switchTab(btn.dataset.tab);
    });

    document.getElementById("topTokensBtn").addEventListener("click", () => switchTab("rewards"));
    document.getElementById("dashViewRewardsBtn").addEventListener("click", () => switchTab("rewards"));
    document.getElementById("dashOpenWeightageBtn").addEventListener("click", () => switchTab("weightage"));

    const weightageEl = document.getElementById("weightageContainer");
    weightageEl.addEventListener("change", (e) => {
      if (e.target.id === "weightageSortSelect") {
        ui.weightageSort = e.target.value;
        renderWeightageView();
      }
    });
    weightageEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-weightage-open]");
      if (btn) {
        ui.selectedSubjectId = btn.dataset.weightageOpen;
        switchTab("lectures");
      }
    });

    const openStreak = () => {
      renderStreakModal(computeStreakStats());
      document.getElementById("streakModal").showModal();
    };
    document.getElementById("topStreakBtn").addEventListener("click", openStreak);
    document.getElementById("dashLogStudyBtn").addEventListener("click", openStreak);

    // Theme, Speed, Goal
    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
    });

    document.getElementById("speedSelect").addEventListener("change", (e) => {
      state.speed = Number(e.target.value) || 1.5;
      saveState();
      render();
    });

    document.getElementById("dailyGoalSelect").addEventListener("change", (e) => {
      state.dailyGoal = e.target.value;
      saveState();
      render();
      showToast("Updated daily streak goal");
    });

    document.getElementById("openBackupBtn").addEventListener("click", () => {
      document.getElementById("backupModal").showModal();
    });

    // Dashboard subject actions
    document.getElementById("subjectsGrid").addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-subject]");
      if (openBtn) {
        ui.selectedSubjectId = openBtn.dataset.openSubject;
        switchTab("lectures");
        return;
      }
      const unlockBtn = e.target.closest("[data-unlock-subject]");
      if (unlockBtn) unlockSubject(unlockBtn.dataset.unlockSubject);
    });

    // Lectures View delegated events
    document.getElementById("subjectPillsBar").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-select-subject]");
      if (!btn) return;
      ui.selectedSubjectId = btn.dataset.selectSubject;
      ui.lectureFilter = "all";
      ui.lectureSearch = "";
      renderLecturesView();
    });

    const lectureWorkspace = document.getElementById("lectureWorkspace");
    lectureWorkspace.addEventListener("click", (e) => {
      const unlockBtn = e.target.closest("[data-unlock-subject]");
      if (unlockBtn) { unlockSubject(unlockBtn.dataset.unlockSubject); return; }

      const trackBtn = e.target.closest("[data-select-track]");
      if (trackBtn) {
        state.activeTrackBySubject[ui.selectedSubjectId] = trackBtn.dataset.selectTrack;
        saveState();
        render();
        return;
      }

      const filterBtn = e.target.closest("[data-lec-filter]");
      if (filterBtn) {
        ui.lectureFilter = filterBtn.dataset.lecFilter;
        renderLecturesView();
        return;
      }

      const toggleLec = e.target.closest("[data-toggle-lec]");
      if (toggleLec) {
        const [sid, tid, idxStr] = toggleLec.dataset.toggleLec.split(":");
        toggleLectureCompletion(sid, tid, Number(idxStr), toggleLec);
        return;
      }

      const toggleRev = e.target.closest("[data-toggle-rev]");
      if (toggleRev) {
        toggleRevision(toggleRev.dataset.toggleRev);
        return;
      }

      const noteToggle = e.target.closest("[data-note-toggle]");
      if (noteToggle) {
        const k = noteToggle.dataset.noteToggle;
        if (ui.openDrawers.has(k)) ui.openDrawers.delete(k);
        else ui.openDrawers.add(k);
        renderLecturesView();
        return;
      }

      const savePartial = e.target.closest("[data-save-partial]");
      if (savePartial) {
        const k = savePartial.dataset.savePartial;
        const [sid, tid, idxStr] = k.split(":");
        const inp = document.getElementById(`partial-${k}`);
        if (inp) setLectureWatchedMinutes(sid, tid, Number(idxStr), inp.value);
        return;
      }

      const openPl = e.target.closest("[data-open-player]");
      if (openPl) {
        const [sid, tid, idxStr] = openPl.dataset.openPlayer.split(":");
        openPlayerModal(sid, tid, Number(idxStr));
      }
    });

    lectureWorkspace.addEventListener("input", (e) => {
      if (e.target.id === "lectureSearchInput") {
        ui.lectureSearch = e.target.value;
        const cursorPos = e.target.selectionStart;
        renderLecturesView();
        const freshInput = document.getElementById("lectureSearchInput");
        if (freshInput) {
          freshInput.focus();
          freshInput.setSelectionRange(cursorPos, cursorPos);
        }
        return;
      }
      const ta = e.target.closest("[data-note-input]");
      if (ta) updateLectureNote(ta.dataset.noteInput, ta.value);
    });

    // Practice View
    document.getElementById("quizSubjectFilter").addEventListener("change", (e) => {
      ui.quizSubjectFilter = e.target.value;
      renderPracticeView();
    });

    document.getElementById("quizContainer").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-answer-q]");
      if (btn) answerPracticeQuestion(btn.dataset.answerQ, Number(btn.dataset.optIdx), btn);
    });

    document.getElementById("pyqChecklistContainer").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-toggle-pyq]");
      if (btn) togglePyqSet(btn.dataset.pyqSub, btn.dataset.togglePyq, btn.dataset.pyqTitle, btn);
    });

    document.getElementById("mockForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("mockTitleInput").value.trim();
      const series = document.getElementById("mockSeriesSelect").value;
      const score = document.getElementById("mockScoreInput").value.trim();
      if (!title || !score) return;
      state.mockLogs.unshift({ id: String(Date.now()), title, series, score, date: toLocalDateKey() });
      saveState();
      e.target.reset();
      renderPracticeView();
      showToast("Logged mock test result");
    });

    // Streak Check-In Form & Heatmap
    document.getElementById("studyForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const todayKey = toLocalDateKey();
      const mins = Math.max(0, Math.min(720, Math.round(Number(document.getElementById("studyMinutesInput").value) || 0)));
      const note = document.getElementById("studyNoteInput").value.trim();
      const entry = ensureActivityDay(todayKey);
      entry.manualCheckIn = true;
      entry.manualMinutes = mins;
      entry.note = note;

      const bonusMsgs = evaluateMilestonesAndTokens();
      saveState();
      render();
      showToast(bonusMsgs.length ? bonusMsgs[0] : "Saved today's study session!");
    });

    document.getElementById("removeTodayCheckinBtn").addEventListener("click", () => {
      const todayKey = toLocalDateKey();
      const entry = state.activityDays[todayKey];
      if (entry) {
        entry.manualCheckIn = false;
        entry.manualMinutes = 0;
        entry.note = "";
        cleanupActivityDayIfEmpty(todayKey);
        saveState();
        render();
      }
      showToast("Cleared manual log for today");
    });

    const inspectHm = (cell) => {
      if (!cell || !cell.dataset.dateKey || cell.disabled) return;
      const summary = computeDaySummary(cell.dataset.dateKey);
      document.getElementById("heatmapDetails").textContent =
        `${formatDisplayDate(cell.dataset.dateKey)}: ${summary.totalMinutes} min · ${summary.completedKeys.length} lectures · ${summary.quizzesSolved} quiz Qs${summary.note ? ` · "${summary.note}"` : ""}`;
    };
    document.getElementById("heatmapGrid").addEventListener("mouseover", (e) => inspectHm(e.target.closest(".hm-cell")));
    document.getElementById("heatmapGrid").addEventListener("click", (e) => inspectHm(e.target.closest(".hm-cell")));

    // Player Modal
    document.getElementById("playerSaveMinBtn").addEventListener("click", () => {
      if (!ui.activePlayer) return;
      setLectureWatchedMinutes(ui.activePlayer.subjectId, ui.activePlayer.trackId, ui.activePlayer.index, document.getElementById("playerWatchedMin").value);
    });

    document.getElementById("playerRevisionBtn").addEventListener("click", () => {
      if (!ui.activePlayer) return;
      toggleRevision(ui.activePlayer.key);
      const lec = getLectureState(ui.activePlayer.key);
      document.getElementById("playerRevisionBtn").textContent = lec.revision ? "★ Flagged" : "☆ Revise";
    });

    document.getElementById("playerCompleteBtn").addEventListener("click", () => {
      if (!ui.activePlayer) return;
      toggleLectureCompletion(ui.activePlayer.subjectId, ui.activePlayer.trackId, ui.activePlayer.index);
      document.getElementById("playerModal").close();
    });

    document.getElementById("playerModal").addEventListener("close", () => {
      document.getElementById("playerFrameWrap").innerHTML = "";
      ui.activePlayer = null;
    });

    // Modals close
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dlg = document.getElementById(btn.dataset.closeModal);
        if (dlg) dlg.close();
      });
    });

    document.querySelectorAll("dialog.modal").forEach((dlg) => {
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
    });

    // Backup / Export / Import / Reset
    document.getElementById("exportJsonBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), app: "Dream", state }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dream-gate-backup-${toLocalDateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Exported Dream backup JSON");
    });

    document.getElementById("importJsonInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const candidate = parsed && parsed.state ? parsed.state : parsed;
        if (!candidate || typeof candidate !== "object") throw new Error("Invalid backup");
        state = sanitizeState(candidate);
        saveState();
        render();
        document.getElementById("backupModal").close();
        showToast("Imported backup successfully!");
      } catch {
        showToast("Invalid backup JSON file");
      } finally {
        e.target.value = "";
      }
    });

    document.getElementById("resetAllBtn").addEventListener("click", () => {
      if (!window.confirm("Reset all Dream progress, tokens, milestones, and unlocked subjects?")) return;
      state = createDefaultState();
      ui.openDrawers.clear();
      ui.selectedSubjectId = "network";
      saveState();
      render();
      document.getElementById("backupModal").close();
      showToast("Dream tracker reset");
    });
  }

  applyTheme();
  bindEvents();
  if (sessionStorage.getItem(AUTH_SESSION_KEY) === "1") {
    showApp();
  }
})();
