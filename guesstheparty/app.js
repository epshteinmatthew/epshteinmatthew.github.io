(() => {
  'use strict';

  const PARTIES = [
    {
      id: 'likud',
      label: 'Likud',
      sub: 'הליכוד',
      desc: 'Likud (Center-right / Right)',
      color: '#1D4ED8',
      key: '1',
    },
    {
      id: 'yesh_atid',
      label: 'Yesh Atid',
      sub: 'יש עתיד',
      desc: 'Yesh Atid (Centrist / Liberal)',
      color: '#0891B2',
      key: '2',
    },
    {
      id: 'left',
      label: 'Labor / Meretz',
      sub: 'העבודה · מרצ',
      desc: 'Labor, Meretz, The Democrats, Zionist Union',
      color: '#DC2626',
      key: '3',
    },
    {
      id: 'religious_right',
      label: 'Religious Right',
      sub: 'ציונות דתית · עוצמה',
      desc: 'Religious Zionism, Otzma Yehudit, Yamina, Jewish Home',
      color: '#EA580C',
      key: '4',
    },
    {
      id: 'haredi',
      label: 'Shas / UTJ',
      sub: 'ש״ס · יהדות התורה',
      desc: 'Shas & United Torah Judaism (Haredi)',
      color: '#1F2937',
      key: '5',
    },
    {
      id: 'arab',
      label: 'Arab List',
      sub: 'רע״מ · חד״ש-תע״ל',
      desc: "Ra'am, Hadash–Ta'al, Balad, Joint List",
      color: '#15803D',
      key: '6',
    },
  ];

  const PARTY_BY_ID = Object.fromEntries(PARTIES.map((p) => [p.id, p]));
  const DAILY_COUNT = 10;
  const UNLOCK_THRESHOLD = 20;
  const ADVANCE_MS = 1800;
  const STORAGE_KEY = 'gtp_israel_v1';

  // DOM references
  const elScore = document.getElementById('stat-score');
  const elStreak = document.getElementById('stat-streak');
  const elBest = document.getElementById('stat-best');
  const elReset = document.getElementById('btn-reset');
  const elDailyBar = document.getElementById('daily-bar');
  const elDailyBarLabel = document.getElementById('daily-bar-label');
  const elDailyCells = document.getElementById('daily-cells');
  const elDailyCount = document.getElementById('daily-count');
  const elDailyBarShare = document.getElementById('btn-daily-bar-share');
  const elGameCard = document.getElementById('game-card');
  const elPhotoWrap = document.getElementById('photo-wrap');
  const elPhotoA = document.getElementById('photo-a');
  const elPhotoB = document.getElementById('photo-b');
  const elPhotoLoader = document.getElementById('photo-loader');
  const elReveal = document.getElementById('reveal');
  const elRevealName = document.getElementById('reveal-name');
  const elRevealHe = document.getElementById('reveal-he');
  const elRevealDot = document.getElementById('reveal-dot');
  const elRevealActual = document.getElementById('reveal-actual');
  const elRevealKnesset = document.getElementById('reveal-knesset');
  const elRevealDesc = document.getElementById('reveal-desc');
  const elRevealWiki = document.getElementById('reveal-wiki');
  const elButtons = document.getElementById('party-buttons');
  const elCountdown = document.getElementById('countdown');
  const elDailyResult = document.getElementById('daily-result');
  const elDrKicker = document.getElementById('dr-kicker');
  const elDrScore = document.getElementById('dr-score');
  const elDrCells = document.getElementById('dr-cells');
  const elDrInsight = document.getElementById('dr-insight');
  const elBtnShareTen = document.getElementById('btn-share-ten');
  const elBtnWhatsapp = document.getElementById('btn-whatsapp');
  const elBtnKeepPlaying = document.getElementById('btn-keep-playing');
  const elShareBar = document.getElementById('share-bar');
  const elSbChips = document.getElementById('sb-chips');
  const elSbScore = document.getElementById('sb-score');
  const elBtnShareEndless = document.getElementById('btn-share-endless');
  const elWrBtn = document.getElementById('wr-btn');
  const elWrTitle = document.getElementById('wr-title');
  const elWrArrow = document.getElementById('wr-arrow');
  const elWrSub = document.getElementById('wr-sub');
  const elWrBarFill = document.getElementById('wr-bar-fill');
  const elHistorySection = document.getElementById('history-section');
  const elHistoryList = document.getElementById('history-list');
  const elHistoryCount = document.getElementById('history-count');
  const elPoolSize = document.getElementById('pool-size');
  const elToast = document.getElementById('toast');
  const elStatsModal = document.getElementById('stats-modal');
  const elStatsModalBody = document.getElementById('stats-modal-body');
  const elBtnCloseStats = document.getElementById('btn-close-stats');
  const elBtnCopyStats = document.getElementById('btn-copy-stats');
  const elHowModal = document.getElementById('how-modal');
  const elBtnHow = document.getElementById('btn-how');
  const elBtnCloseHow = document.getElementById('btn-close-how');
  const elPartyLegend = document.getElementById('party-legend');

  // App state
  let allMKs = [];
  let mksByParty = {};
  let mkById = {};
  let todayKey = getIsraelDateKey();
  let dailyList = [];
  let currentMK = null;
  let activePhotoIdx = 0; // 0 = photoA, 1 = photoB
  let locked = false;
  let advanceTimer = null;
  let seenEndlessIds = new Set();
  let endlessQueue = [];
  let toastTimer = null;
  let state = loadState();

  function getIsraelDateKey() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jerusalem',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(new Date());
      const y = parts.find((p) => p.type === 'year').value;
      const m = parts.find((p) => p.type === 'month').value;
      const d = parts.find((p) => p.type === 'day').value;
      return `${y}-${m}-${d}`;
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function formatDateNice(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).toUpperCase();
  }

  // Deterministic PRNG (Mulberry32) for Today's Ten
  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seededShuffle(arr, rng) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildDailyTen(dateKey) {
    const rng = mulberry32(hashString(`gtp-il-${dateKey}`));
    const partyOrder = seededShuffle(PARTIES.map((p) => p.id), rng);
    const chosen = [];
    const usedIds = new Set();

    // Guarantee at least 1 from every party (6), plus 4 more from distinct shuffled parties
    const slots = [...partyOrder, ...seededShuffle(partyOrder, rng).slice(0, DAILY_COUNT - partyOrder.length)];
    for (const pid of slots) {
      const pool = (mksByParty[pid] || []).filter((m) => !usedIds.has(m.id));
      if (!pool.length) continue;
      const pick = pool[Math.floor(rng() * pool.length)];
      usedIds.add(pick.id);
      chosen.push(pick);
    }
    return seededShuffle(chosen, rng);
  }

  function defaultState() {
    return {
      score: 0,
      total: 0,
      streak: 0,
      best: 0,
      dailyDate: todayKey,
      dailyResults: [], // array of { id, actual, guessed, ok }
      dailyDismissed: false,
      endlessRecent: [], // last 10 booleans
      history: [], // recent 40 guesses
      perParty: {}, // { partyId: { right, total } }
      confusions: {}, // { "actual->guessed": count }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = { ...base, ...parsed };
      if (merged.dailyDate !== todayKey) {
        merged.dailyDate = todayKey;
        merged.dailyResults = [];
        merged.dailyDismissed = false;
      }
      return merged;
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elToast.classList.remove('show'), 2100);
  }

  function buildButtons() {
    elButtons.innerHTML = '';
    PARTIES.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'party-btn';
      btn.id = `btn-party-${p.id}`;
      btn.dataset.party = p.id;
      btn.style.setProperty('--c', p.color);
      btn.innerHTML = `
        <span class="key-hint" aria-hidden="true">${p.key}</span>
        <span>${p.label}</span>
        <span class="party-sub" dir="rtl" lang="he">${p.sub}</span>
      `;
      btn.addEventListener('click', () => handleGuess(p.id));
      elButtons.appendChild(btn);
    });

    // Populate How-to-Play party legend
    elPartyLegend.innerHTML = PARTIES.map(
      (p) => `
      <li>
        <span class="legend-swatch" style="background:${p.color}"></span>
        <span class="legend-name">${p.label}</span>
        <span class="legend-desc">— ${p.desc}</span>
      </li>
    `
    ).join('');
  }

  function isDailyActive() {
    return state.dailyResults.length < DAILY_COUNT;
  }

  function pickNextEndlessMK() {
    if (endlessQueue.length === 0) {
      // Refill balanced across parties so no single party dominates
      const partyIds = PARTIES.map((p) => p.id);
      const batch = [];
      for (let round = 0; round < 3; round++) {
        const shuffledParties = partyIds.slice().sort(() => Math.random() - 0.5);
        for (const pid of shuffledParties) {
          let pool = (mksByParty[pid] || []).filter((m) => !seenEndlessIds.has(m.id));
          if (!pool.length) {
            // Reset seen for this party
            (mksByParty[pid] || []).forEach((m) => seenEndlessIds.delete(m.id));
            pool = mksByParty[pid] || [];
          }
          if (pool.length) {
            const pick = pool[Math.floor(Math.random() * pool.length)];
            seenEndlessIds.add(pick.id);
            batch.push(pick);
          }
        }
      }
      endlessQueue.push(...batch);
    }
    return endlessQueue.shift();
  }

  function preloadImages(mks) {
    mks.forEach((mk) => {
      if (!mk || !mk.img) return;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = mk.img;
    });
  }

  function getUpcomingPreview(count) {
    if (isDailyActive()) {
      const idx = state.dailyResults.length;
      return dailyList.slice(idx + 1, idx + 1 + count);
    }
    while (endlessQueue.length < count) {
      const mk = pickNextEndlessMK();
      if (mk) endlessQueue.push(mk);
      else break;
    }
    return endlessQueue.slice(0, count);
  }

  function renderHeader() {
    elScore.textContent = `${state.score} / ${state.total}`;
    elStreak.textContent = String(state.streak);
    elBest.textContent = String(state.best);
  }

  function renderDailyBar(revealing = false) {
    const done = state.dailyResults.length;
    elDailyCells.innerHTML = '';
    for (let i = 0; i < DAILY_COUNT; i++) {
      const cell = document.createElement('span');
      cell.className = 'dc';
      if (i < done) {
        cell.classList.add(state.dailyResults[i].ok ? 'y' : 'n');
      } else if (i === done && !state.dailyDismissed && !revealing) {
        cell.classList.add('cur');
      }
      elDailyCells.appendChild(cell);
    }

    if (done < DAILY_COUNT || (revealing && done === DAILY_COUNT && !state.dailyDismissed)) {
      elDailyBarLabel.textContent = "Today's ten";
      const displayNum = revealing ? done : done + 1;
      elDailyCount.textContent = `${displayNum} of ${DAILY_COUNT}`;
      elDailyCount.classList.remove('hidden');
      elDailyBarShare.classList.add('hidden');
    } else {
      const dailyScore = state.dailyResults.filter((r) => r.ok).length;
      elDailyBarLabel.textContent = `Today's ten: ${dailyScore}/${DAILY_COUNT}`;
      elDailyCount.classList.add('hidden');
      elDailyBarShare.classList.remove('hidden');
    }
  }

  function renderEndlessBar() {
    if (!state.dailyDismissed || state.endlessRecent.length === 0) {
      elShareBar.classList.add('hidden');
      return;
    }
    elShareBar.classList.remove('hidden');
    const recent = state.endlessRecent.slice(-10);
    const hits = recent.filter(Boolean).length;
    elSbScore.textContent = `${hits}/${recent.length}`;
    elSbChips.innerHTML = recent
      .map((ok) => `<span class="sb-chip ${ok ? 'y' : 'n'}">${ok ? '✓' : '✕'}</span>`)
      .join('');
  }

  function renderWrappedButton() {
    const remaining = Math.max(0, UNLOCK_THRESHOLD - state.total);
    if (remaining > 0) {
      elWrBtn.classList.add('locked');
      elWrBtn.classList.remove('unlocked');
      elWrTitle.textContent = "🔒 What you're best at";
      elWrArrow.textContent = `${remaining} more ${remaining === 1 ? 'face' : 'faces'}`;
      elWrSub.textContent = `Guess ${UNLOCK_THRESHOLD} MKs to unlock your party accuracy & blind-spot report`;
      elWrBarFill.style.width = `${Math.min(100, (state.total / UNLOCK_THRESHOLD) * 100)}%`;
    } else {
      elWrBtn.classList.remove('locked');
      elWrBtn.classList.add('unlocked');
      elWrTitle.textContent = "✨ What you're best at";
      elWrArrow.textContent = 'View report →';
      const best = getBestParty();
      elWrSub.textContent = best
        ? `Best at spotting ${best.party.label} (${best.pct}%) · Tap for full Knesset breakdown`
        : 'Tap to view your Knesset party breakdown';
    }
  }

  function renderHistory() {
    if (!state.history.length) {
      elHistorySection.classList.add('hidden');
      return;
    }
    elHistorySection.classList.remove('hidden');
    elHistoryCount.textContent = `${state.history.length} shown`;
    elHistoryList.innerHTML = state.history
      .map((item) => {
        const actualParty = PARTY_BY_ID[item.actual];
        const guessedParty = PARTY_BY_ID[item.guessed];
        const sub = item.ok
          ? `${item.partyLabel} · ${item.knesset}`
          : `${item.partyLabel} · you guessed ${guessedParty ? guessedParty.label : item.guessed}`;
        return `
        <li class="history-item">
          <img class="history-thumb" src="${item.img}" alt="${escapeHtml(item.name)}" loading="lazy" referrerpolicy="no-referrer">
          <div class="history-info">
            <div class="history-name-line">
              <a class="history-name" href="${item.wiki}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.name)}</a>
              ${item.he ? `<span class="history-he" dir="rtl" lang="he">${escapeHtml(item.he)}</span>` : ''}
            </div>
            <div class="history-sub">${escapeHtml(sub)}</div>
          </div>
          <span class="history-badge ${item.ok ? 'y' : 'n'}" aria-label="${item.ok ? 'Correct' : 'Wrong'}">${item.ok ? '✓' : '✕'}</span>
        </li>
      `;
      })
      .join('');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showDailyResult() {
    elGameCard.classList.add('hidden');
    elDailyBar.classList.add('hidden');
    elDailyResult.classList.remove('hidden');

    const hits = state.dailyResults.filter((r) => r.ok).length;
    elDrKicker.textContent = `TODAY'S TEN · ${formatDateNice(todayKey)}`;
    elDrScore.textContent = `${hits}/${DAILY_COUNT}`;
    elDrCells.innerHTML = state.dailyResults
      .map((r) => `<span class="dc ${r.ok ? 'y' : 'n'}"></span>`)
      .join('');

    // Build personalized insight
    if (hits === DAILY_COUNT) {
      elDrInsight.textContent = '10/10 — Pure Knesset insider status.';
    } else if (hits >= 8) {
      elDrInsight.textContent = 'Impressive — you clearly follow Israeli politics closely.';
    } else {
      const mistakes = {};
      state.dailyResults.forEach((r) => {
        if (!r.ok) {
          const k = `${r.actual}->${r.guessed}`;
          mistakes[k] = (mistakes[k] || 0) + 1;
        }
      });
      const top = Object.entries(mistakes).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] >= 2) {
        const [a, g] = top[0].split('->');
        elDrInsight.textContent = `You mistook ${top[1]} ${PARTY_BY_ID[a].label} MKs for ${PARTY_BY_ID[g].label}.`;
      } else if (hits >= 5) {
        elDrInsight.textContent = 'Solid eye — well above random guessing.';
      } else {
        elDrInsight.textContent = 'Tricky batch today — keep playing to sharpen your radar.';
      }
    }

    const shareText = buildDailyShareText();
    elBtnWhatsapp.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  }

  function buildDailyShareText() {
    const hits = state.dailyResults.filter((r) => r.ok).length;
    const grid = state.dailyResults.map((r) => (r.ok ? '🟩' : '🟥')).join('');
    const url = window.location.href.split('#')[0];
    return `Guess the Party 🇮🇱 (${formatDateNice(todayKey)})\n${hits}/${DAILY_COUNT}\n${grid}\n${url}`;
  }

  function buildEndlessShareText() {
    const recent = state.endlessRecent.slice(-10);
    const hits = recent.filter(Boolean).length;
    const grid = recent.map((ok) => (ok ? '🟩' : '🟥')).join('');
    const url = window.location.href.split('#')[0];
    return `Guess the Party 🇮🇱 — Last ${recent.length}\n${hits}/${recent.length} (Best streak: ${state.best})\n${grid}\n${url}`;
  }

  async function copyShareText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('Copied to clipboard!');
    }
  }

  function resetButtonsUI() {
    elButtons.querySelectorAll('.party-btn').forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove('dim', 'correct', 'wrong');
    });
    elReveal.classList.remove('show');
    elPhotoWrap.classList.remove('skippable');
    elCountdown.classList.remove('run');
    void elCountdown.offsetWidth;
  }

  function loadMK(mk, retries = 0) {
    if (!mk) return;
    currentMK = mk;
    locked = false;
    resetButtonsUI();

    const nextIdx = activePhotoIdx === 0 ? 1 : 0;
    const nextImg = nextIdx === 0 ? elPhotoA : elPhotoB;
    const prevImg = activePhotoIdx === 0 ? elPhotoA : elPhotoB;

    const onLoad = () => {
      elPhotoLoader.classList.add('hidden');
      nextImg.classList.add('active');
      prevImg.classList.remove('active');
      activePhotoIdx = nextIdx;
      preloadImages(getUpcomingPreview(3));
    };

    const onError = () => {
      // Skip broken portrait seamlessly
      if (retries < 5) {
        const fallback = pickNextEndlessMK();
        if (fallback && fallback.id !== mk.id) {
          loadMK(fallback, retries + 1);
          return;
        }
      }
      elPhotoLoader.classList.add('hidden');
    };

    nextImg.onload = onLoad;
    nextImg.onerror = onError;
    nextImg.alt = 'Israeli Knesset member portrait';
    nextImg.src = mk.img;

    if (nextImg.complete && nextImg.naturalWidth > 0) {
      onLoad();
    }
  }

  function advanceToNext() {
    clearTimeout(advanceTimer);
    advanceTimer = null;

    if (state.dailyResults.length === DAILY_COUNT && !state.dailyDismissed) {
      showDailyResult();
      return;
    }

    if (isDailyActive()) {
      const nextDaily = dailyList[state.dailyResults.length];
      renderDailyBar();
      loadMK(nextDaily);
    } else {
      renderDailyBar();
      renderEndlessBar();
      loadMK(pickNextEndlessMK());
    }
  }

  function handleGuess(guessedPartyId) {
    if (locked || !currentMK) return;
    locked = true;

    const actualPartyId = currentMK.party;
    const ok = guessedPartyId === actualPartyId;

    // Update stats
    state.total += 1;
    if (ok) {
      state.score += 1;
      state.streak += 1;
      if (state.streak > state.best) state.best = state.streak;
    } else {
      state.streak = 0;
    }

    if (!state.perParty[actualPartyId]) {
      state.perParty[actualPartyId] = { right: 0, total: 0 };
    }
    state.perParty[actualPartyId].total += 1;
    if (ok) state.perParty[actualPartyId].right += 1;

    if (!ok) {
      const cKey = `${actualPartyId}->${guessedPartyId}`;
      state.confusions[cKey] = (state.confusions[cKey] || 0) + 1;
    }

    if (isDailyActive()) {
      state.dailyResults.push({
        id: currentMK.id,
        actual: actualPartyId,
        guessed: guessedPartyId,
        ok,
      });
    } else {
      state.endlessRecent.push(ok);
      if (state.endlessRecent.length > 20) {
        state.endlessRecent = state.endlessRecent.slice(-20);
      }
    }

    state.history.unshift({
      id: currentMK.id,
      name: currentMK.name,
      he: currentMK.he,
      actual: actualPartyId,
      guessed: guessedPartyId,
      partyLabel: currentMK.partyLabel,
      knesset: currentMK.knesset,
      img: currentMK.img,
      wiki: currentMK.wiki,
      ok,
    });
    if (state.history.length > 40) {
      state.history = state.history.slice(0, 40);
    }

    saveState();

    // Update button visuals
    elButtons.querySelectorAll('.party-btn').forEach((btn) => {
      btn.disabled = true;
      const pid = btn.dataset.party;
      if (pid === actualPartyId) {
        btn.classList.add('correct');
      } else if (pid === guessedPartyId && !ok) {
        btn.classList.add('wrong');
      } else {
        btn.classList.add('dim');
      }
    });

    // Show reveal scrim
    const pObj = PARTY_BY_ID[actualPartyId];
    elRevealName.textContent = currentMK.name;
    elRevealHe.textContent = currentMK.he || '';
    elRevealDot.style.background = pObj ? pObj.color : '#fff';
    elRevealActual.textContent = currentMK.partyLabel;
    elRevealKnesset.textContent = currentMK.knesset;
    elRevealDesc.textContent = currentMK.desc || 'Member of Knesset';
    elRevealWiki.href = currentMK.wiki;
    elReveal.classList.add('show');
    elPhotoWrap.classList.add('skippable');

    // Update live counters & strips
    renderHeader();
    renderDailyBar(true);
    renderEndlessBar();
    renderWrappedButton();
    renderHistory();

    // Start countdown bar & auto-advance
    elCountdown.style.setProperty('--countdown-ms', `${ADVANCE_MS}ms`);
    elCountdown.classList.remove('run');
    void elCountdown.offsetWidth;
    elCountdown.classList.add('run');

    clearTimeout(advanceTimer);
    advanceTimer = setTimeout(advanceToNext, ADVANCE_MS);
  }

  function getBestParty() {
    let best = null;
    PARTIES.forEach((p) => {
      const s = state.perParty[p.id];
      if (!s || s.total < 2) return;
      const pct = Math.round((s.right / s.total) * 100);
      if (!best || pct > best.pct || (pct === best.pct && s.total > best.total)) {
        best = { party: p, pct, right: s.right, total: s.total };
      }
    });
    return best;
  }

  function openStatsModal() {
    if (state.total < UNLOCK_THRESHOLD) {
      showToast(`Guess ${UNLOCK_THRESHOLD - state.total} more faces to unlock!`);
      return;
    }

    const overallPct = state.total ? Math.round((state.score / state.total) * 100) : 0;
    const rows = PARTIES.map((p) => {
      const s = state.perParty[p.id] || { right: 0, total: 0 };
      const pct = s.total ? Math.round((s.right / s.total) * 100) : 0;
      return { party: p, right: s.right, total: s.total, pct };
    }).sort((a, b) => b.pct - a.pct || b.total - a.total);

    const topConfusion = Object.entries(state.confusions).sort((a, b) => b[1] - a[1])[0];
    let blindSpotHtml = '';
    if (topConfusion) {
      const [a, g] = topConfusion[0].split('->');
      blindSpotHtml = `
        <div class="bd-blindspot">
          <strong>Biggest blind spot:</strong> You've mistaken <strong>${PARTY_BY_ID[a].label}</strong> for <strong>${PARTY_BY_ID[g].label}</strong> ${topConfusion[1]} ${topConfusion[1] === 1 ? 'time' : 'times'}.
        </div>
      `;
    }

    elStatsModalBody.innerHTML = `
      <div class="stat-summary-grid">
        <div class="stat-box">
          <div class="stat-box-val">${overallPct}%</div>
          <div class="stat-box-lbl">Accuracy</div>
        </div>
        <div class="stat-box">
          <div class="stat-box-val">${state.total}</div>
          <div class="stat-box-lbl">Faces</div>
        </div>
        <div class="stat-box">
          <div class="stat-box-val">${state.best}</div>
          <div class="stat-box-lbl">Best Streak</div>
        </div>
      </div>
      <div class="breakdown-list">
        ${rows
          .map(
            (r) => `
          <div class="bd-row">
            <div class="bd-row-head">
              <span>${r.party.label}</span>
              <span class="bd-row-meta">${r.total ? `${r.pct}% (${r.right}/${r.total})` : '—'}</span>
            </div>
            <div class="bd-track">
              <div class="bd-fill" style="width:${r.pct}%; background:${r.party.color}"></div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      ${blindSpotHtml}
    `;
    elStatsModal.classList.remove('hidden');
  }

  function buildStatsShareText() {
    const overallPct = state.total ? Math.round((state.score / state.total) * 100) : 0;
    const best = getBestParty();
    const lines = [
      `Guess the Party 🇮🇱 — My Knesset Profile`,
      `Accuracy: ${overallPct}% (${state.score}/${state.total}) · Best streak: ${state.best}`,
    ];
    if (best) {
      lines.push(`Best at spotting: ${best.party.label} (${best.pct}%)`);
    }
    lines.push(window.location.href.split('#')[0]);
    return lines.join('\n');
  }

  function handleReset() {
    clearTimeout(advanceTimer);
    advanceTimer = null;
    state = defaultState();
    saveState();
    seenEndlessIds.clear();
    endlessQueue = [];
    elDailyResult.classList.add('hidden');
    elGameCard.classList.remove('hidden');
    elDailyBar.classList.remove('hidden');
    renderHeader();
    renderDailyBar();
    renderEndlessBar();
    renderWrappedButton();
    renderHistory();
    loadMK(dailyList[0]);
    showToast('Stats reset');
  }

  function attachEvents() {
    elReset.addEventListener('click', handleReset);

    elBtnShareTen.addEventListener('click', () => copyShareText(buildDailyShareText()));
    elDailyBarShare.addEventListener('click', () => copyShareText(buildDailyShareText()));
    elBtnShareEndless.addEventListener('click', () => copyShareText(buildEndlessShareText()));

    elBtnKeepPlaying.addEventListener('click', () => {
      state.dailyDismissed = true;
      saveState();
      elDailyResult.classList.add('hidden');
      elGameCard.classList.remove('hidden');
      elDailyBar.classList.remove('hidden');
      renderDailyBar();
      renderEndlessBar();
      loadMK(pickNextEndlessMK());
    });

    elPhotoWrap.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      if (locked && advanceTimer) {
        advanceToNext();
      }
    });

    elWrBtn.addEventListener('click', openStatsModal);
    elBtnCloseStats.addEventListener('click', () => elStatsModal.classList.add('hidden'));
    elStatsModal.addEventListener('click', (e) => {
      if (e.target === elStatsModal) elStatsModal.classList.add('hidden');
    });
    elBtnCopyStats.addEventListener('click', () => copyShareText(buildStatsShareText()));

    elBtnHow.addEventListener('click', () => elHowModal.classList.remove('hidden'));
    elBtnCloseHow.addEventListener('click', () => elHowModal.classList.add('hidden'));
    elHowModal.addEventListener('click', (e) => {
      if (e.target === elHowModal) elHowModal.classList.add('hidden');
    });

    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        elStatsModal.classList.add('hidden');
        elHowModal.classList.add('hidden');
        return;
      }
      if (!elStatsModal.classList.contains('hidden') || !elHowModal.classList.contains('hidden')) {
        return;
      }
      if (!elGameCard.classList.contains('hidden')) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < PARTIES.length && !locked) {
          handleGuess(PARTIES[idx].id);
        } else if ((e.key === ' ' || e.key === 'Enter') && locked && advanceTimer) {
          e.preventDefault();
          advanceToNext();
        }
      }
    });
  }

  async function init() {
    buildButtons();
    attachEvents();
    renderHeader();

    try {
      const resp = await fetch('data/mks.json');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      allMKs = await resp.json();
    } catch (err) {
      elPhotoLoader.innerHTML = '<span>Could not load Knesset dataset. Please refresh.</span>';
      return;
    }

    elPoolSize.textContent = String(allMKs.length);
    mksByParty = {};
    mkById = {};
    PARTIES.forEach((p) => (mksByParty[p.id] = []));
    allMKs.forEach((mk) => {
      mkById[mk.id] = mk;
      if (mksByParty[mk.party]) mksByParty[mk.party].push(mk);
    });

    dailyList = buildDailyTen(todayKey);

    renderDailyBar();
    renderEndlessBar();
    renderWrappedButton();
    renderHistory();

    if (state.dailyResults.length >= DAILY_COUNT && !state.dailyDismissed) {
      showDailyResult();
    } else if (isDailyActive()) {
      loadMK(dailyList[state.dailyResults.length]);
    } else {
      loadMK(pickNextEndlessMK());
    }
  }

  init();
})();
