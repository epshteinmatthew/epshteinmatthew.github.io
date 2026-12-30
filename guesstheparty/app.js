(() => {
  'use strict';

  const ERAS = {
    modern: {
      id: 'modern',
      name: 'Modern Era',
      years: '2013–2026',
      knessets: '19th–25th Knesset',
      parties: [
        { id: 'likud', label: 'Likud', sub: 'הליכוד', desc: 'Likud, New Hope', color: '#1D4ED8', key: '1' },
        { id: 'center', label: 'Yesh Atid / Center', sub: 'יש עתיד · כחול לבן', desc: 'Yesh Atid, Blue & White, National Unity, Kulanu', color: '#0891B2', key: '2' },
        { id: 'left', label: 'Labor / Meretz', sub: 'העבודה · מרצ', desc: 'Labor, Meretz, Zionist Union, The Democrats', color: '#DC2626', key: '3' },
        { id: 'religious_right', label: 'Religious Right', sub: 'ציונות דתית · עוצמה', desc: 'Religious Zionism, Otzma Yehudit, Yamina, Yisrael Beiteinu', color: '#EA580C', key: '4' },
        { id: 'haredi', label: 'Shas / UTJ', sub: 'ש״ס · יהדות התורה', desc: 'Shas & United Torah Judaism (Haredi)', color: '#1F2937', key: '5' },
        { id: 'arab', label: 'Arab List', sub: 'רע״מ · חד״ש-תע״ל', desc: "Ra'am, Hadash–Ta'al, Balad, Joint List", color: '#15803D', key: '6' },
      ],
    },
    post77: {
      id: 'post77',
      name: 'Post-1977 Era',
      years: '1977–2013',
      knessets: '9th–18th Knesset',
      parties: [
        { id: 'likud', label: 'Likud', sub: 'הליכוד', desc: 'Likud', color: '#1D4ED8', key: '1' },
        { id: 'center', label: 'Kadima / Center', sub: 'קדימה · שינוי · ד״ש', desc: 'Kadima, Shinui, Dash, Centre Party, Gil, Yisrael BaAliyah', color: '#0891B2', key: '2' },
        { id: 'left', label: 'Labor / Meretz', sub: 'העבודה · המערך · מרצ', desc: 'Alignment, Labor, One Israel, Meretz, Ratz, Mapam', color: '#DC2626', key: '3' },
        { id: 'nationalist', label: 'NRP / Nationalist', sub: 'מפד״ל · איחוד לאומי', desc: 'NRP (Mafdal), Tehiya, Moledet, Tzomet, National Union, Yisrael Beiteinu', color: '#EA580C', key: '4' },
        { id: 'haredi', label: 'Shas / UTJ', sub: 'ש״ס · יהדות התורה', desc: 'Shas, Agudat Yisrael, Degel HaTorah, UTJ, Tami', color: '#1F2937', key: '5' },
        { id: 'arab', label: 'Arab / Hadash', sub: 'חד״ש · רע״מ · בל״ד', desc: "Hadash, Ra'am, Balad, Ta'al, Arab Democratic Party", color: '#15803D', key: '6' },
      ],
    },
    founding: {
      id: 'founding',
      name: 'Founding Era',
      years: '1949–1977',
      knessets: '1st–8th Knesset',
      parties: [
        { id: 'herut', label: 'Herut / Gahal', sub: 'חרות · גח״ל · הליכוד', desc: 'Herut, Gahal, Likud, Free Centre, State List', color: '#1D4ED8', key: '1' },
        { id: 'liberals', label: 'General Zionists', sub: 'ציונים כלליים · ליברלים', desc: 'General Zionists, Liberal Party, Progressive Party, Ind. Liberals', color: '#0891B2', key: '2' },
        { id: 'mapai', label: 'Mapai / Alignment', sub: 'מפא״י · המערך', desc: 'Mapai, Alignment, Rafi, Ahdut HaAvoda, Labor', color: '#DC2626', key: '3' },
        { id: 'mapam', label: 'Mapam / Left', sub: 'מפ״ם · רץ', desc: 'Mapam, Ratz, Moked, HaOlam HaZeh', color: '#991B1B', key: '4' },
        { id: 'religious', label: 'NRP / Aguda', sub: 'מפד״ל · אגודת ישראל', desc: 'NRP (Mafdal), Mizrachi, Hapoel HaMizrachi, Agudat Yisrael', color: '#EA580C', key: '5' },
        { id: 'arab_comm', label: 'Arab / Maki', sub: 'מק״י · רק״ח · ערבים', desc: 'Maki, Rakah, Arab satellite & democratic lists', color: '#15803D', key: '6' },
      ],
    },
  };

  const ERA_ORDER = ['modern', 'post77', 'founding'];

  function getPartyObj(eraId, partyId) {
    const era = ERAS[eraId];
    if (!era) return null;
    return era.parties.find((p) => p.id === partyId) || null;
  }

  const DAILY_COUNT = 10;
  const UNLOCK_THRESHOLD = 20;
  const ADVANCE_MS = 1800;
  const STORAGE_KEY = 'gtp_israel_v3';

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
  const elPhotoLoaderText = document.getElementById('photo-loader-text');
  const elBtnLoaderSkip = document.getElementById('btn-loader-skip');
  const elReveal = document.getElementById('reveal');
  const elRevealName = document.getElementById('reveal-name');
  const elRevealHe = document.getElementById('reveal-he');
  const elRevealDot = document.getElementById('reveal-dot');
  const elRevealActual = document.getElementById('reveal-actual');
  const elRevealKnesset = document.getElementById('reveal-knesset');
  const elRevealDesc = document.getElementById('reveal-desc');
  const elRevealWiki = document.getElementById('reveal-wiki');
  const elBtnRevealNext = document.getElementById('btn-reveal-next');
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
  let mksByEraParty = {};
  let todayKey = getIsraelDateKey();
  let dailyList = [];
  let currentMK = null;
  let renderedEraId = null;
  let activePhotoIdx = 0;
  let currentLoadToken = 0;
  let loadTimeoutTimer = null;
  let loadSpinnerTimer = null;
  let retryTimer = null;
  const preloadedUrls = new Set();
  const readyUrls = new Set();
  let locked = false;
  let lockedAt = 0;
  let advanceTimer = null;
  let seenEndlessIds = new Set();
  let endlessQueue = [];
  let lastQueuedEra = null;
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
    const rng = mulberry32(hashString(`gtp-il-v3-${dateKey}`));
    // Interleave eras in triplets so every 3 faces span Founding, Post-1977, and Modern
    // Total: 3 Founding, 4 Post-1977, 3 Modern (70% pre-2013, 30% Modern)
    const eraSlots = [];
    let prevEra = null;
    for (let round = 0; round < 3; round++) {
      let triplet = seededShuffle(['founding', 'post77', 'modern'], rng);
      if (triplet[0] === prevEra) {
        [triplet[0], triplet[1]] = [triplet[1], triplet[0]];
      }
      eraSlots.push(...triplet);
      prevEra = triplet[triplet.length - 1];
    }
    // 10th slot: post77 (or founding if prevEra was post77)
    eraSlots.push(prevEra === 'post77' ? 'founding' : 'post77');

    const chosen = [];
    const usedIds = new Set();
    const usedPartiesByEra = { modern: new Set(), post77: new Set(), founding: new Set() };

    for (const eraId of eraSlots) {
      const eraParties = seededShuffle(ERAS[eraId].parties.map((p) => p.id), rng);
      const preferred = eraParties.find((pid) => !usedPartiesByEra[eraId].has(pid)) || eraParties[0];
      usedPartiesByEra[eraId].add(preferred);

      const pool = (mksByEraParty[eraId]?.[preferred] || []).filter((m) => !usedIds.has(m.id));
      if (!pool.length) continue;
      const pick = pool[Math.floor(rng() * pool.length)];
      usedIds.add(pick.id);
      chosen.push(pick);
    }
    return chosen;
  }

  function defaultState() {
    return {
      score: 0,
      total: 0,
      streak: 0,
      best: 0,
      dailyDate: todayKey,
      dailyResults: [],
      dailyDismissed: false,
      endlessRecent: [],
      history: [],
      perEra: {},
      perEraParty: {},
      confusions: {},
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const merged = { ...defaultState(), ...parsed };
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

  function renderHowToPlayLegend() {
    elPartyLegend.innerHTML = ERA_ORDER.map((eraId) => {
      const era = ERAS[eraId];
      const items = era.parties
        .map(
          (p) => `
        <li>
          <span class="legend-swatch" style="background:${p.color}"></span>
          <span class="legend-name">${p.label}</span>
          <span class="legend-desc">— ${p.desc}</span>
        </li>`
        )
        .join('');
      return `
        <div class="era-legend-block">
          <div class="era-legend-head">${era.name} <span>${era.years} · ${era.knessets}</span></div>
          <ul class="party-legend">${items}</ul>
        </div>
      `;
    }).join('');
  }

  function renderButtonsForEra(eraId) {
    const era = ERAS[eraId] || ERAS.modern;
    if (renderedEraId === era.id) return;
    renderedEraId = era.id;

    elButtons.innerHTML = '';
    era.parties.forEach((p) => {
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
  }

  function isDailyActive() {
    return state.dailyResults.length < DAILY_COUNT;
  }

  function pickMKFromEra(eraId) {
    const partyIds = ERAS[eraId].parties.map((p) => p.id);
    const pid = partyIds[Math.floor(Math.random() * partyIds.length)];
    let pool = (mksByEraParty[eraId]?.[pid] || []).filter((m) => !seenEndlessIds.has(m.id));
    if (!pool.length) {
      (mksByEraParty[eraId]?.[pid] || []).forEach((m) => seenEndlessIds.delete(m.id));
      pool = mksByEraParty[eraId]?.[pid] || [];
    }
    if (!pool.length) return null;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    seenEndlessIds.add(pick.id);
    return pick;
  }

  function pickNextEndlessMK() {
    if (endlessQueue.length === 0) {
      // Refill in interleaved triplets across all 3 eras (never 2 of the same era in a row)
      for (let round = 0; round < 6; round++) {
        const triplet = ['founding', 'post77', 'modern'].sort(() => Math.random() - 0.5);
        if (triplet[0] === lastQueuedEra) {
          [triplet[0], triplet[1]] = [triplet[1], triplet[0]];
        }
        for (const eraId of triplet) {
          const mk = pickMKFromEra(eraId);
          if (mk) {
            endlessQueue.push(mk);
            lastQueuedEra = eraId;
          }
        }
      }
    }
    return endlessQueue.shift();
  }

  function preloadImages(mks) {
    mks.forEach((mk) => {
      if (!mk || !mk.img || preloadedUrls.has(mk.img)) return;
      preloadedUrls.add(mk.img);
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => readyUrls.add(mk.img);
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

  function getBestEra() {
    let best = null;
    ERA_ORDER.forEach((eraId) => {
      const s = state.perEra[eraId];
      if (!s || s.total < 2) return;
      const pct = Math.round((s.right / s.total) * 100);
      if (!best || pct > best.pct || (pct === best.pct && s.total > best.total)) {
        best = { era: ERAS[eraId], pct, right: s.right, total: s.total };
      }
    });
    return best;
  }

  function renderWrappedButton() {
    const remaining = Math.max(0, UNLOCK_THRESHOLD - state.total);
    if (remaining > 0) {
      elWrBtn.classList.add('locked');
      elWrBtn.classList.remove('unlocked');
      elWrTitle.textContent = "🔒 What you're best at";
      elWrArrow.textContent = `${remaining} more ${remaining === 1 ? 'face' : 'faces'}`;
      elWrSub.textContent = `Guess ${UNLOCK_THRESHOLD} MKs to unlock your era & party accuracy report`;
      elWrBarFill.style.width = `${Math.min(100, (state.total / UNLOCK_THRESHOLD) * 100)}%`;
    } else {
      elWrBtn.classList.remove('locked');
      elWrBtn.classList.add('unlocked');
      elWrTitle.textContent = "✨ What you're best at";
      elWrArrow.textContent = 'View report →';
      const best = getBestEra();
      elWrSub.textContent = best
        ? `Strongest in ${best.era.name} (${best.pct}%) · Tap for full Knesset breakdown`
        : 'Tap to view your Knesset era & party breakdown';
    }
  }

  function createHistoryLi(item) {
    const guessedParty = getPartyObj(item.era, item.guessed);
    const sub = item.ok
      ? `${item.partyLabel} · ${item.knesset}`
      : `${item.partyLabel} (${item.knesset}) · you guessed ${guessedParty ? guessedParty.label : item.guessed}`;
    const li = document.createElement('li');
    li.className = 'history-item';
    li.innerHTML = `
      <img class="history-thumb" src="${item.img}" alt="${escapeHtml(item.name)}" loading="lazy" referrerpolicy="no-referrer">
      <div class="history-info">
        <div class="history-name-line">
          <a class="history-name" href="${item.wiki}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.name)}</a>
          ${item.he ? `<span class="history-he" dir="rtl" lang="he">${escapeHtml(item.he)}</span>` : ''}
        </div>
        <div class="history-sub">${escapeHtml(sub)}</div>
      </div>
      <span class="history-badge ${item.ok ? 'y' : 'n'}" aria-label="${item.ok ? 'Correct' : 'Wrong'}">${item.ok ? '✓' : '✕'}</span>
    `;
    return li;
  }

  function prependHistoryItem(item) {
    elHistorySection.classList.remove('hidden');
    elHistoryCount.textContent = `${state.history.length} shown`;
    elHistoryList.prepend(createHistoryLi(item));
    while (elHistoryList.children.length > 40) {
      elHistoryList.lastElementChild.remove();
    }
  }

  function renderHistory() {
    if (!state.history.length) {
      elHistorySection.classList.add('hidden');
      elHistoryList.innerHTML = '';
      return;
    }
    elHistorySection.classList.remove('hidden');
    elHistoryCount.textContent = `${state.history.length} shown`;
    elHistoryList.innerHTML = '';
    const frag = document.createDocumentFragment();
    state.history.forEach((item) => frag.appendChild(createHistoryLi(item)));
    elHistoryList.appendChild(frag);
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

    if (hits === DAILY_COUNT) {
      elDrInsight.textContent = '10/10 — True Knesset historian.';
    } else if (hits >= 8) {
      elDrInsight.textContent = 'Impressive — you know Israeli politics across the decades.';
    } else {
      const mistakes = {};
      state.dailyResults.forEach((r) => {
        if (!r.ok) {
          const k = `${r.era}:${r.actual}->${r.guessed}`;
          mistakes[k] = (mistakes[k] || 0) + 1;
        }
      });
      const top = Object.entries(mistakes).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] >= 2) {
        const [eraId, pair] = top[0].split(':');
        const [a, g] = pair.split('->');
        const aObj = getPartyObj(eraId, a);
        const gObj = getPartyObj(eraId, g);
        elDrInsight.textContent = `You mistook ${top[1]} ${aObj ? aObj.label : a} MKs for ${gObj ? gObj.label : g}.`;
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
    clearTimeout(loadTimeoutTimer);
    clearTimeout(loadSpinnerTimer);
    clearTimeout(retryTimer);
    loadTimeoutTimer = null;
    loadSpinnerTimer = null;
    retryTimer = null;

    const token = ++currentLoadToken;
    let settled = false;

    currentMK = mk;
    locked = false;
    lockedAt = 0;
    renderButtonsForEra(mk.era);
    resetButtonsUI();

    const nextIdx = activePhotoIdx === 0 ? 1 : 0;
    const nextImg = nextIdx === 0 ? elPhotoA : elPhotoB;
    const prevImg = activePhotoIdx === 0 ? elPhotoA : elPhotoB;

    elPhotoA.onload = null;
    elPhotoA.onerror = null;
    elPhotoB.onload = null;
    elPhotoB.onerror = null;

    const finishLoad = () => {
      if (settled || token !== currentLoadToken) return;
      settled = true;
      clearTimeout(loadTimeoutTimer);
      clearTimeout(loadSpinnerTimer);
      clearTimeout(retryTimer);
      loadTimeoutTimer = null;
      loadSpinnerTimer = null;
      retryTimer = null;
      readyUrls.add(mk.img);
      elPhotoLoader.classList.add('hidden');
      elBtnLoaderSkip.classList.add('hidden');
      nextImg.classList.add('active');
      prevImg.classList.remove('active');
      activePhotoIdx = nextIdx;
      preloadImages(getUpcomingPreview(1));
    };

    const failLoad = () => {
      if (settled || token !== currentLoadToken) return;
      settled = true;
      clearTimeout(loadTimeoutTimer);
      clearTimeout(loadSpinnerTimer);
      loadTimeoutTimer = null;
      loadSpinnerTimer = null;

      // Exponential backoff (never rapid-fire 429s, never permanently give up!)
      const backoffMs = Math.min(3500, 450 * Math.pow(1.6, Math.min(retries, 5)));
      prevImg.classList.remove('active');
      elPhotoLoaderText.textContent =
        retries >= 1 ? 'Photos are slow right now — retrying…' : 'Loading next MK…';
      elBtnLoaderSkip.classList.remove('hidden');
      elPhotoLoader.classList.remove('hidden');

      retryTimer = setTimeout(() => {
        if (token !== currentLoadToken) return;
        const fallback = pickNextEndlessMK();
        if (fallback) {
          loadMK(fallback, retries + 1);
        }
      }, backoffMs);
    };

    if (!readyUrls.has(mk.img)) {
      loadSpinnerTimer = setTimeout(() => {
        if (!settled && token === currentLoadToken) {
          prevImg.classList.remove('active');
          elPhotoLoaderText.textContent = 'Loading next MK…';
          elBtnLoaderSkip.classList.toggle('hidden', retries === 0);
          elPhotoLoader.classList.remove('hidden');
        }
      }, 220);
    }

    loadTimeoutTimer = setTimeout(() => {
      failLoad();
    }, 4500);

    nextImg.onload = finishLoad;
    nextImg.onerror = failLoad;
    nextImg.alt = 'Israeli Knesset member portrait';
    nextImg.src = mk.img;

    if (nextImg.complete && nextImg.naturalWidth > 0) {
      finishLoad();
    }
  }

  function advanceToNext() {
    clearTimeout(advanceTimer);
    advanceTimer = null;
    locked = false;
    lockedAt = 0;

    try {
      if (state.dailyResults.length === DAILY_COUNT && !state.dailyDismissed) {
        showDailyResult();
        return;
      }

      if (isDailyActive()) {
        const nextDaily = dailyList[state.dailyResults.length] || pickNextEndlessMK();
        renderDailyBar(false);
        loadMK(nextDaily);
      } else {
        renderDailyBar(false);
        renderEndlessBar();
        loadMK(pickNextEndlessMK());
      }
    } catch {
      locked = false;
      lockedAt = 0;
      loadMK(pickNextEndlessMK());
    }
  }

  function handleGuess(guessedPartyId) {
    if (locked || !currentMK) return;
    locked = true;
    lockedAt = Date.now();

    // Always arm advanceTimer immediately so nothing below can prevent auto-advance
    clearTimeout(advanceTimer);
    advanceTimer = setTimeout(advanceToNext, ADVANCE_MS);

    const eraId = currentMK.era;
    const actualPartyId = currentMK.party;
    const ok = guessedPartyId === actualPartyId;

    state.total += 1;
    if (ok) {
      state.score += 1;
      state.streak += 1;
      if (state.streak > state.best) state.best = state.streak;
    } else {
      state.streak = 0;
    }

    if (!state.perEra[eraId]) state.perEra[eraId] = { right: 0, total: 0 };
    state.perEra[eraId].total += 1;
    if (ok) state.perEra[eraId].right += 1;

    const epKey = `${eraId}:${actualPartyId}`;
    if (!state.perEraParty[epKey]) state.perEraParty[epKey] = { right: 0, total: 0 };
    state.perEraParty[epKey].total += 1;
    if (ok) state.perEraParty[epKey].right += 1;

    if (!ok) {
      const cKey = `${eraId}:${actualPartyId}->${guessedPartyId}`;
      state.confusions[cKey] = (state.confusions[cKey] || 0) + 1;
    }

    if (isDailyActive()) {
      state.dailyResults.push({
        id: currentMK.id,
        era: eraId,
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

    const histItem = {
      id: currentMK.id,
      era: eraId,
      name: currentMK.name,
      he: currentMK.he,
      actual: actualPartyId,
      guessed: guessedPartyId,
      partyLabel: currentMK.partyLabel,
      knesset: currentMK.knesset,
      img: currentMK.img,
      wiki: currentMK.wiki,
      ok,
    };
    state.history.unshift(histItem);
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
    const pObj = getPartyObj(eraId, actualPartyId);
    elRevealName.textContent = currentMK.name;
    elRevealHe.textContent = currentMK.he || '';
    elRevealDot.style.background = pObj ? pObj.color : '#fff';
    elRevealActual.textContent = currentMK.partyLabel;
    elRevealKnesset.textContent = currentMK.knesset;
    elRevealDesc.textContent = currentMK.desc || 'Member of Knesset';
    elRevealWiki.href = currentMK.wiki;
    elReveal.classList.add('show');
    elPhotoWrap.classList.add('skippable');

    renderHeader();
    renderDailyBar(true);
    renderEndlessBar();
    renderWrappedButton();
    prependHistoryItem(histItem);

    elCountdown.style.setProperty('--countdown-ms', `${ADVANCE_MS}ms`);
    elCountdown.classList.remove('run');
    void elCountdown.offsetWidth;
    elCountdown.classList.add('run');
  }

  function openStatsModal() {
    if (state.total < UNLOCK_THRESHOLD) {
      showToast(`Guess ${UNLOCK_THRESHOLD - state.total} more faces to unlock!`);
      return;
    }

    const overallPct = state.total ? Math.round((state.score / state.total) * 100) : 0;

    const eraRows = ERA_ORDER.map((eraId) => {
      const s = state.perEra[eraId] || { right: 0, total: 0 };
      const pct = s.total ? Math.round((s.right / s.total) * 100) : 0;
      return { era: ERAS[eraId], right: s.right, total: s.total, pct };
    });

    const partyRows = Object.entries(state.perEraParty)
      .map(([key, s]) => {
        const [eraId, partyId] = key.split(':');
        const pObj = getPartyObj(eraId, partyId);
        if (!pObj) return null;
        return {
          shortLabel: pObj.label,
          eraName: ERAS[eraId].name,
          color: pObj.color,
          right: s.right,
          total: s.total,
          pct: Math.round((s.right / s.total) * 100),
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.pct - a.pct || b.total - a.total)
      .slice(0, 6);

    const topConfusion = Object.entries(state.confusions).sort((a, b) => b[1] - a[1])[0];
    let blindSpotHtml = '';
    if (topConfusion) {
      const [eraId, pair] = topConfusion[0].split(':');
      const [a, g] = pair.split('->');
      const aObj = getPartyObj(eraId, a);
      const gObj = getPartyObj(eraId, g);
      blindSpotHtml = `
        <div class="bd-blindspot">
          <strong>Biggest blind spot:</strong> You've mistaken <strong>${aObj ? aObj.label : a}</strong> for <strong>${gObj ? gObj.label : g}</strong> ${topConfusion[1]} ${topConfusion[1] === 1 ? 'time' : 'times'}.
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

      <div class="bd-section-title">By Knesset Era</div>
      <div class="breakdown-list">
        ${eraRows
          .map(
            (r) => `
          <div class="bd-row">
            <div class="bd-row-head">
              <span>${r.era.name} <small class="bd-years">${r.era.years}</small></span>
              <span class="bd-row-meta">${r.total ? `${r.pct}% (${r.right}/${r.total})` : '—'}</span>
            </div>
            <div class="bd-track">
              <div class="bd-fill" style="width:${r.pct}%; background:#0a0a0a"></div>
            </div>
          </div>`
          )
          .join('')}
      </div>

      <div class="bd-section-title">Top Party Accuracy</div>
      <div class="breakdown-list">
        ${partyRows
          .map(
            (r) => `
          <div class="bd-row">
            <div class="bd-row-head">
              <span>${r.shortLabel} <small class="bd-years">${r.eraName}</small></span>
              <span class="bd-row-meta">${r.pct}% (${r.right}/${r.total})</span>
            </div>
            <div class="bd-track">
              <div class="bd-fill" style="width:${r.pct}%; background:${r.color}"></div>
            </div>
          </div>`
          )
          .join('')}
      </div>
      ${blindSpotHtml}
    `;
    elStatsModal.classList.remove('hidden');
  }

  function buildStatsShareText() {
    const overallPct = state.total ? Math.round((state.score / state.total) * 100) : 0;
    const best = getBestEra();
    const lines = [
      `Guess the Party 🇮🇱 (1st–25th Knesset) — My Profile`,
      `Accuracy: ${overallPct}% (${state.score}/${state.total}) · Best streak: ${state.best}`,
    ];
    if (best) {
      lines.push(`Strongest era: ${best.era.name} (${best.pct}%)`);
    }
    lines.push(window.location.href.split('#')[0]);
    return lines.join('\n');
  }

  function handleReset() {
    clearTimeout(advanceTimer);
    clearTimeout(loadTimeoutTimer);
    clearTimeout(loadSpinnerTimer);
    clearTimeout(retryTimer);
    advanceTimer = null;
    loadTimeoutTimer = null;
    loadSpinnerTimer = null;
    retryTimer = null;
    locked = false;
    lockedAt = 0;
    state = defaultState();
    saveState();
    seenEndlessIds.clear();
    endlessQueue = [];
    lastQueuedEra = null;
    elDailyResult.classList.add('hidden');
    elGameCard.classList.remove('hidden');
    elDailyBar.classList.remove('hidden');
    renderHeader();
    renderDailyBar(false);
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
      renderDailyBar(false);
      renderEndlessBar();
      loadMK(pickNextEndlessMK());
    });

    elBtnRevealNext.addEventListener('click', (e) => {
      e.stopPropagation();
      if (locked) advanceToNext();
    });

    elBtnLoaderSkip.addEventListener('click', (e) => {
      e.stopPropagation();
      loadMK(pickNextEndlessMK(), 0);
    });

    elPhotoWrap.addEventListener('click', (e) => {
      if (e.target.closest('a') || e.target.closest('button')) return;
      if (locked) {
        advanceToNext();
      }
    });

    // Redundant trigger #2: CSS countdown bar completion
    elCountdown.addEventListener('animationend', () => {
      if (locked && lockedAt > 0 && Date.now() - lockedAt >= ADVANCE_MS - 200) {
        advanceToNext();
      }
    });

    // Redundant trigger #3: Tab return after backgrounding (mobile Safari/Chrome timer throttling)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && locked && lockedAt > 0 && Date.now() - lockedAt >= ADVANCE_MS) {
        advanceToNext();
      }
    });

    // Redundant trigger #4: Watchdog guarantees locked state can NEVER get stuck
    setInterval(() => {
      if (locked && lockedAt > 0 && Date.now() - lockedAt > ADVANCE_MS + 350) {
        advanceToNext();
      }
    }, 400);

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
      if (!elGameCard.classList.contains('hidden') && currentMK) {
        const eraParties = ERAS[currentMK.era].parties;
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < eraParties.length && !locked) {
          handleGuess(eraParties[idx].id);
        } else if ((e.key === ' ' || e.key === 'Enter') && locked) {
          e.preventDefault();
          advanceToNext();
        }
      }
    });
  }

  async function init() {
    renderHowToPlayLegend();
    attachEvents();
    renderHeader();

    try {
      const resp = await fetch('data/mks.json?v=4');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      allMKs = await resp.json();
    } catch {
      elPhotoLoader.innerHTML = '<span>Could not load Knesset dataset. Please refresh.</span>';
      return;
    }

    elPoolSize.textContent = allMKs.length.toLocaleString();
    mksByEraParty = {};
    ERA_ORDER.forEach((eraId) => {
      mksByEraParty[eraId] = {};
      ERAS[eraId].parties.forEach((p) => (mksByEraParty[eraId][p.id] = []));
    });
    allMKs.forEach((mk) => {
      if (mksByEraParty[mk.era]?.[mk.party]) {
        mksByEraParty[mk.era][mk.party].push(mk);
      }
    });

    dailyList = buildDailyTen(todayKey);

    renderDailyBar(false);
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
