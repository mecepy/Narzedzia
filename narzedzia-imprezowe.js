document.addEventListener('DOMContentLoaded', () => {
  const Core = window.MecepyCore;
  if (!Core) return;

  function safeSetStorage(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  function safeGetStorage(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function secureInt(min, max) {
    const range = max - min + 1;
    if (range <= 1) return min;
    const arr = new Uint32Array(1);
    const maxValid = Math.floor(0xFFFFFFFF / range) * range;
    let v;
    do {
      crypto.getRandomValues(arr);
      v = arr[0];
    } while (v >= maxValid);
    return min + (v % range);
  }

  // =========================================================================
  // 1. LOSOWANIE LICZB
  // =========================================================================
  (function initNumbersTool() {
    const minInp = document.getElementById('numMin');
    const maxInp = document.getElementById('numMax');
    const countInp = document.getElementById('numCount');
    const noRepeatChk = document.getElementById('numNoRepeat');
    const sortChk = document.getElementById('numSort');
    const animChk = document.getElementById('numAnimate');
    const drawBtn = document.getElementById('btnDrawNumbers');
    const stage = document.getElementById('numStage');
    const display = document.getElementById('numDisplay');
    const plainBox = document.getElementById('numPlainBox');
    const plainTextEl = document.getElementById('numPlainText');
    const copyBtn = document.getElementById('btnCopyNumbers');
    const historyEl = document.getElementById('numHistory');
    const clearHistBtn = document.getElementById('btnClearNumHist');

    let isRolling = false;
    let lastPlainText = '';
    const history = [];

    function generateNumbers(min, max, count, noRepeat, shouldSort) {
      const res = [];
      if (noRepeat) {
        const range = max - min + 1;
        if (range <= 50000) {
          const pool = [];
          for (let i = min; i <= max; i++) pool.push(i);
          for (let i = 0; i < count; i++) {
            const j = secureInt(i, pool.length - 1);
            [pool[i], pool[j]] = [pool[j], pool[i]];
            res.push(pool[i]);
          }
        } else {
          const used = new Set();
          while (res.length < count) {
            const n = secureInt(min, max);
            if (!used.has(n)) {
              used.add(n);
              res.push(n);
            }
          }
        }
      } else {
        for (let i = 0; i < count; i++) res.push(secureInt(min, max));
      }
      if (shouldSort) res.sort((a, b) => a - b);
      return res;
    }

    function renderHistory() {
      if (!history.length) {
        historyEl.innerHTML = `<div class="empty-state">${Core.t('Brak zapisanych losowań.', 'No draw history yet.')}</div>`;
        return;
      }
      historyEl.innerHTML = history.map((item, idx) => `
        <div class="history-item">
          <span>${Core.escapeHtml(item.text)} <small style="color:var(--text-muted);">(${item.range})</small></span>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-hist="${idx}">${Core.t('Kopiuj', 'Copy')}</button>
        </div>
      `).join('');

      historyEl.querySelectorAll('[data-copy-hist]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const entry = history[Number(btn.dataset.copyHist)];
          if (entry) Core.copyText(entry.text);
        });
      });
    }

    function finalizeDraw(results, min, max) {
      stage.classList.remove('rolling');
      stage.classList.add('landed');
      display.innerHTML = results.map((n) => `<span class="num-pill pop">${n}</span>`).join('');
      lastPlainText = results.join(', ');
      plainTextEl.textContent = lastPlainText;
      plainBox.style.display = 'flex';

      history.unshift({ text: lastPlainText, range: `${min}–${max}` });
      if (history.length > 15) history.pop();
      renderHistory();
      isRolling = false;
      drawBtn.disabled = false;
    }

    function runDraw() {
      if (isRolling) return;
      let min = parseInt(minInp.value, 10);
      let max = parseInt(maxInp.value, 10);
      let count = parseInt(countInp.value, 10);

      if (isNaN(min) || isNaN(max)) {
        Core.showToast(Core.t('Podaj poprawny zakres liczbowy.', 'Enter a valid number range.'));
        return;
      }
      if (min > max) {
        [min, max] = [max, min];
        minInp.value = min;
        maxInp.value = max;
      }
      if (isNaN(count) || count < 1) count = 1;
      if (count > 200) {
        count = 200;
        countInp.value = 200;
      }

      const noRepeat = noRepeatChk.checked;
      const rangeSize = max - min + 1;
      if (noRepeat && count > rangeSize) {
        Core.showToast(Core.t(`Maksymalna liczba unikalnych wyników w tym zakresie: ${rangeSize}.`, `Maximum unique results for this range: ${rangeSize}.`));
        return;
      }

      const finalResults = generateNumbers(min, max, count, noRepeat, sortChk.checked);
      stage.classList.remove('landed');

      if (!animChk.checked) {
        finalizeDraw(finalResults, min, max);
        return;
      }

      isRolling = true;
      drawBtn.disabled = true;
      stage.classList.add('rolling');
      const pillsCount = Math.min(count, 24);
      display.innerHTML = Array.from({ length: pillsCount }, () => `<span class="num-pill rolling">0</span>`).join('');
      const pills = display.querySelectorAll('.num-pill');

      const startTime = performance.now();
      const duration = 1250;
      let lastTick = 0;

      function animate(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const interval = 32 + progress * progress * 130;

        if (now - lastTick >= interval) {
          lastTick = now;
          pills.forEach((p) => {
            p.textContent = secureInt(min, max);
          });
        }

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          finalizeDraw(finalResults, min, max);
        }
      }
      requestAnimationFrame(animate);
    }

    drawBtn.addEventListener('click', runDraw);
    [minInp, maxInp, countInp].forEach((inp) => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') runDraw();
      });
    });

    copyBtn.addEventListener('click', () => Core.copyText(lastPlainText));
    clearHistBtn.addEventListener('click', () => {
      history.length = 0;
      renderHistory();
    });

    Core.onLangChange(renderHistory);
    renderHistory();
  })();

  // =========================================================================
  // 2. LOSOWANIE OSÓB
  // =========================================================================
  (function initPeopleTool() {
    const nameInp = document.getElementById('personName');
    const tagInp = document.getElementById('personTag');
    const noteInp = document.getElementById('personNote');
    const extraToggleBtn = document.getElementById('btnTogglePersonExtra');
    const extraFields = document.getElementById('personExtraFields');
    const addBtn = document.getElementById('btnAddPerson');
    const bulkToggleBtn = document.getElementById('btnToggleBulkPeople');
    const bulkBox = document.getElementById('bulkPeopleBox');
    const bulkArea = document.getElementById('bulkPeopleText');
    const bulkAddBtn = document.getElementById('btnBulkAddPeople');
    const importBtn = document.getElementById('btnImportKarcianka');
    const exportBtn = document.getElementById('btnExportKarcianka');
    const clearPeopleBtn = document.getElementById('btnClearPeople');
    const listEl = document.getElementById('peopleListEl');
    const countLabel = document.getElementById('peopleCountLabel');

    const drawCountInp = document.getElementById('peopleDrawCount');
    const noRepeatChk = document.getElementById('peopleNoRepeat');
    const animChk = document.getElementById('peopleAnimate');
    const drawBtn = document.getElementById('btnDrawPeople');
    const resetPoolBtn = document.getElementById('btnResetPeoplePool');
    const stage = document.getElementById('peopleStage');
    const display = document.getElementById('peopleDisplay');
    const plainBox = document.getElementById('peoplePlainBox');
    const plainTextEl = document.getElementById('peoplePlainText');
    const copyBtn = document.getElementById('btnCopyPeople');

    const usedIds = new Set();
    let lastWinners = new Set();
    let lastPlainText = '';
    let isRolling = false;

    extraToggleBtn.addEventListener('click', () => {
      const open = extraFields.style.display === 'none';
      extraFields.style.display = open ? 'grid' : 'none';
    });

    bulkToggleBtn.addEventListener('click', () => {
      const open = bulkBox.style.display === 'none';
      bulkBox.style.display = open ? 'flex' : 'none';
    });

    function handleAdd() {
      if (Core.addPerson({ name: nameInp.value, tag: tagInp.value, note: noteInp.value })) {
        nameInp.value = '';
        tagInp.value = '';
        noteInp.value = '';
        nameInp.focus();
      }
    }

    addBtn.addEventListener('click', handleAdd);
    nameInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleAdd();
    });

    bulkAddBtn.addEventListener('click', () => {
      const entries = bulkArea.value.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
      let added = 0;
      entries.forEach((n) => {
        if (Core.addPerson({ name: n })) added++;
      });
      if (added > 0) {
        bulkArea.value = '';
        bulkBox.style.display = 'none';
        Core.showToast(Core.t(`Dodano uczestników: ${added}.`, `Added participants: ${added}.`));
      }
    });

    importBtn.addEventListener('click', () => Core.importFromKarcianka());
    exportBtn.addEventListener('click', () => Core.exportToKarcianka());
    clearPeopleBtn.addEventListener('click', () => {
      if (!Core.getPeople().length) return;
      usedIds.clear();
      lastWinners.clear();
      Core.clearPeople();
      Core.showToast(Core.t('Wyczyszczono listę uczestników.', 'Participant list cleared.'));
    });

    function renderPeopleList() {
      const list = Core.getPeople();
      countLabel.textContent = String(list.length);
      if (!list.length) {
        listEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">${Core.t('Lista uczestników jest pusta. Dodaj imiona powyżej lub zaimportuj je z Karcianki.', 'Participant list is empty. Add names above or import from Card Game.')}</div>`;
        return;
      }

      listEl.innerHTML = list.map((p) => {
        const isUsed = noRepeatChk.checked && usedIds.has(p.id);
        const isWin = lastWinners.has(p.id);
        return `
          <div class="person-card ${isUsed ? 'used' : ''} ${isWin ? 'winner' : ''}">
            <div>
              <div class="person-name">
                ${Core.escapeHtml(p.name)}
                ${p.tag ? `<span class="badge">${Core.escapeHtml(p.tag)}</span>` : ''}
              </div>
              ${p.note ? `<div class="person-meta">${Core.escapeHtml(p.note)}</div>` : ''}
            </div>
            <button type="button" class="icon-x" data-del-person="${p.id}" title="${Core.t('Usuń', 'Delete')}">×</button>
          </div>
        `;
      }).join('');

      listEl.querySelectorAll('[data-del-person]').forEach((btn) => {
        btn.addEventListener('click', () => {
          usedIds.delete(btn.dataset.delPerson);
          Core.removePerson(btn.dataset.delPerson);
        });
      });
    }

    function finishPeopleDraw(picked) {
      stage.classList.remove('rolling');
      stage.classList.add('landed');
      lastWinners = new Set(picked.map((p) => p.id));
      if (noRepeatChk.checked) picked.forEach((p) => usedIds.add(p.id));

      display.innerHTML = picked.map((p) => `
        <span class="num-pill pop" style="font-size:1.25rem;">
          ${Core.escapeHtml(p.name)}
          ${p.tag ? `<small style="display:block;font-size:0.72rem;font-weight:500;color:var(--text-secondary);">${Core.escapeHtml(p.tag)}</small>` : ''}
        </span>
      `).join('');

      lastPlainText = picked.map((p) => p.name).join(', ');
      plainTextEl.textContent = lastPlainText;
      plainBox.style.display = 'flex';
      renderPeopleList();
      isRolling = false;
      drawBtn.disabled = false;
    }

    drawBtn.addEventListener('click', () => {
      if (isRolling) return;
      const all = Core.getPeople();
      if (!all.length) {
        Core.showToast(Core.t('Dodaj przynajmniej jednego uczestnika.', 'Add at least one participant.'));
        return;
      }

      const pool = noRepeatChk.checked ? all.filter((p) => !usedIds.has(p.id)) : [...all];
      if (!pool.length) {
        Core.showToast(Core.t('Wszystkie osoby zostały już wylosowane. Zresetuj pulę.', 'All participants have been drawn. Reset the pool.'));
        return;
      }

      let count = parseInt(drawCountInp.value, 10) || 1;
      if (count > pool.length) count = pool.length;

      const shuffled = [...pool];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = secureInt(0, i);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const picked = shuffled.slice(0, count);
      stage.classList.remove('landed');

      if (!animChk.checked || pool.length === 1) {
        finishPeopleDraw(picked);
        return;
      }

      isRolling = true;
      drawBtn.disabled = true;
      stage.classList.add('rolling');
      const startTime = performance.now();
      const duration = 1200;
      let lastTick = 0;

      function anim(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const interval = 45 + progress * progress * 140;
        if (now - lastTick >= interval) {
          lastTick = now;
          const randomPreview = Array.from({ length: count }, () => pool[secureInt(0, pool.length - 1)]);
          display.innerHTML = randomPreview.map((p) => `<span class="num-pill rolling" style="font-size:1.25rem;">${Core.escapeHtml(p.name)}</span>`).join('');
        }
        if (progress < 1) requestAnimationFrame(anim);
        else finishPeopleDraw(picked);
      }
      requestAnimationFrame(anim);
    });

    resetPoolBtn.addEventListener('click', () => {
      usedIds.clear();
      lastWinners.clear();
      renderPeopleList();
      Core.showToast(Core.t('Zresetowano pulę losowania.', 'Draw pool reset.'));
    });

    copyBtn.addEventListener('click', () => Core.copyText(lastPlainText));
    noRepeatChk.addEventListener('change', renderPeopleList);
    Core.onPeopleChange(renderPeopleList);
    Core.onLangChange(renderPeopleList);
    renderPeopleList();
  })();

  // =========================================================================
  // 3. PODZIAŁ NA DRUŻYNY
  // =========================================================================
  let lastGeneratedTeams = [];

  (function initTeamsTool() {
    const modeBtns = document.querySelectorAll('[data-team-mode]');
    const valLabel = document.getElementById('teamValueLabel');
    const valInp = document.getElementById('teamValueInput');
    const namesInp = document.getElementById('teamCustomNames');
    const captainChk = document.getElementById('teamPickCaptain');
    const checkListEl = document.getElementById('teamPeopleChecks');
    const genBtn = document.getElementById('btnGenerateTeams');
    const copyBtn = document.getElementById('btnCopyTeams');
    const sendScoreBtn = document.getElementById('btnSendTeamsToScore');
    const outputEl = document.getElementById('teamsOutput');

    let mode = 'byCount';
    const excludedIds = new Set();

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.teamMode;
        modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        updateModeLabel();
      });
    });

    function updateModeLabel() {
      valLabel.textContent = mode === 'byCount'
        ? Core.t('Liczba drużyn', 'Number of teams')
        : Core.t('Osób w drużynie', 'People per team');
    }

    function renderCheckboxes() {
      const list = Core.getPeople();
      if (!list.length) {
        checkListEl.innerHTML = `<div class="empty-state">${Core.t('Dodaj uczestników w zakładce „Losowanie osób”.', 'Add participants in the "Name Picker" tab.')}</div>`;
        return;
      }
      checkListEl.innerHTML = list.map((p) => `
        <label class="check-chip">
          <input type="checkbox" data-team-chk="${p.id}" ${!excludedIds.has(p.id) ? 'checked' : ''} />
          <span>${Core.escapeHtml(p.name)}</span>
        </label>
      `).join('');

      checkListEl.querySelectorAll('[data-team-chk]').forEach((chk) => {
        chk.addEventListener('change', () => {
          if (chk.checked) excludedIds.delete(chk.dataset.teamChk);
          else excludedIds.add(chk.dataset.teamChk);
        });
      });
    }

    function generateTeams() {
      const active = Core.getPeople().filter((p) => !excludedIds.has(p.id));
      if (active.length < 2) {
        Core.showToast(Core.t('Zaznacz minimum 2 uczestników.', 'Select at least 2 participants.'));
        return;
      }

      const val = Math.max(1, parseInt(valInp.value, 10) || 2);
      const teamCount = mode === 'byCount'
        ? Math.min(active.length, Math.max(2, val))
        : Math.max(1, Math.ceil(active.length / val));

      const shuffled = [...active];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = secureInt(0, i);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      const customNames = namesInp.value.split(',').map((s) => s.trim()).filter(Boolean);
      const teams = Array.from({ length: teamCount }, (_, idx) => ({
        name: customNames[idx] || `${Core.t('Drużyna', 'Team')} ${idx + 1}`,
        members: [],
        captainId: null
      }));

      shuffled.forEach((person, i) => {
        teams[i % teamCount].members.push(person);
      });

      if (captainChk.checked) {
        teams.forEach((team) => {
          if (team.members.length > 0) {
            team.captainId = team.members[secureInt(0, team.members.length - 1)].id;
          }
        });
      }

      lastGeneratedTeams = teams;
      renderTeamsOutput();
    }

    function renderTeamsOutput() {
      if (!lastGeneratedTeams.length) {
        outputEl.innerHTML = '';
        copyBtn.style.display = 'none';
        sendScoreBtn.style.display = 'none';
        return;
      }

      outputEl.innerHTML = lastGeneratedTeams.map((team) => `
        <div class="team-card">
          <div class="team-header">
            <span class="team-title">${Core.escapeHtml(team.name)}</span>
            <span class="badge">${team.members.length}</span>
          </div>
          <ul class="team-members">
            ${team.members.map((m) => `
              <li>
                <span>${Core.escapeHtml(m.name)}</span>
                ${team.captainId === m.id ? `<span class="badge">${Core.t('Kapitan', 'Captain')}</span>` : ''}
              </li>
            `).join('')}
          </ul>
        </div>
      `).join('');

      copyBtn.style.display = 'inline-flex';
      sendScoreBtn.style.display = 'inline-flex';
    }

    genBtn.addEventListener('click', generateTeams);

    copyBtn.addEventListener('click', () => {
      const txt = lastGeneratedTeams.map((t) => {
        const list = t.members.map((m) => m.name + (t.captainId === m.id ? ' (C)' : '')).join(', ');
        return `${t.name}: ${list}`;
      }).join('\n');
      Core.copyText(txt);
    });

    sendScoreBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('mecepy:loadScoreboardEntries', {
        detail: lastGeneratedTeams.map((t) => t.name)
      }));
      Core.switchTool('scoreboard', true);
      Core.showToast(Core.t('Przesłano drużyny do tablicy wyników.', 'Teams sent to Scoreboard.'));
    });

    Core.onPeopleChange(renderCheckboxes);
    Core.onLangChange(() => {
      updateModeLabel();
      renderCheckboxes();
      renderTeamsOutput();
    });
    updateModeLabel();
    renderCheckboxes();
  })();

  // =========================================================================
  // 4. TABLICA WYNIKÓW
  // =========================================================================
  (function initScoreboardTool() {
    const STORAGE_KEY = 'mecepy_tools_scoreboard';
    const addInp = document.getElementById('scoreAddName');
    const addBtn = document.getElementById('btnScoreAdd');
    const importPeopleBtn = document.getElementById('btnScoreImportPeople');
    const targetInp = document.getElementById('scoreTarget');
    const stepInp = document.getElementById('scoreCustomStep');
    const autoSortChk = document.getElementById('scoreAutoSort');
    const lowWinsChk = document.getElementById('scoreLowWins');
    const roundBadge = document.getElementById('scoreRoundBadge');
    const saveRoundBtn = document.getElementById('btnScoreSaveRound');
    const resetPtsBtn = document.getElementById('btnScoreResetPts');
    const clearAllBtn = document.getElementById('btnScoreClearAll');
    const copyRankBtn = document.getElementById('btnScoreCopy');
    const listEl = document.getElementById('scoreBoardList');
    const roundsHistEl = document.getElementById('scoreRoundsHistory');

    const timerSecInp = document.getElementById('scoreTimerSec');
    const timerDisplay = document.getElementById('scoreTimerDisplay');
    const timerStartBtn = document.getElementById('btnScoreTimerStart');
    const timerResetBtn = document.getElementById('btnScoreTimerReset');
    let timerInt = null;
    let timerLeft = 30;

    let sbState = {
      entries: [],
      round: 1,
      roundsLog: [],
      target: 0,
      autoSort: true,
      lowWins: false
    };

    try {
      const saved = JSON.parse(safeGetStorage(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.entries)) sbState = { ...sbState, ...saved };
    } catch (e) {}

    targetInp.value = sbState.target || '';
    autoSortChk.checked = sbState.autoSort;
    lowWinsChk.checked = sbState.lowWins;

    function persist() {
      safeSetStorage(STORAGE_KEY, JSON.stringify(sbState));
    }

    function beepEnd() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 780;
        g.gain.value = 0.06;
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } catch (e) {}
    }

    function updateTimerUi() {
      const m = Math.floor(timerLeft / 60);
      const s = String(timerLeft % 60).padStart(2, '0');
      timerDisplay.textContent = `${m}:${s}`;
    }

    timerStartBtn.addEventListener('click', () => {
      if (timerInt) {
        clearInterval(timerInt);
        timerInt = null;
        timerStartBtn.textContent = Core.t('Start', 'Start');
        return;
      }
      if (timerLeft <= 0) timerLeft = Math.max(5, parseInt(timerSecInp.value, 10) || 30);
      timerStartBtn.textContent = Core.t('Pauza', 'Pause');
      timerInt = setInterval(() => {
        timerLeft--;
        updateTimerUi();
        if (timerLeft <= 0) {
          clearInterval(timerInt);
          timerInt = null;
          timerStartBtn.textContent = Core.t('Start', 'Start');
          beepEnd();
          if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
          Core.showToast(Core.t('Czas rundy minął.', 'Round time is up.'));
        }
      }, 1000);
    });

    timerResetBtn.addEventListener('click', () => {
      if (timerInt) {
        clearInterval(timerInt);
        timerInt = null;
      }
      timerLeft = Math.max(5, parseInt(timerSecInp.value, 10) || 30);
      timerStartBtn.textContent = Core.t('Start', 'Start');
      updateTimerUi();
    });

    timerSecInp.addEventListener('change', () => {
      if (!timerInt) {
        timerLeft = Math.max(5, parseInt(timerSecInp.value, 10) || 30);
        updateTimerUi();
      }
    });
    updateTimerUi();

    function getSortedEntries() {
      const arr = [...sbState.entries];
      arr.sort((a, b) => sbState.lowWins ? a.score - b.score : b.score - a.score);
      return arr;
    }

    function renderScoreboard() {
      roundBadge.textContent = `${Core.t('Runda', 'Round')} ${sbState.round}`;
      const list = sbState.autoSort ? getSortedEntries() : sbState.entries;
      const ranked = getSortedEntries();
      const bestScore = ranked.length ? ranked[0].score : null;
      const target = Number(sbState.target) || 0;
      const customStep = Math.max(1, parseInt(stepInp.value, 10) || 10);

      if (!list.length) {
        listEl.innerHTML = `<div class="empty-state">${Core.t('Dodaj graczy lub drużyny powyżej, aby rozpocząć zliczanie punktów.', 'Add players or teams above to start tracking scores.')}</div>`;
      } else {
        listEl.innerHTML = list.map((entry) => {
          const rankIdx = ranked.findIndex((r) => r.id === entry.id) + 1;
          const isLeader = bestScore !== null && entry.score === bestScore && (sbState.lowWins || bestScore !== 0);
          const reachedTarget = target > 0 && (sbState.lowWins ? entry.score <= target : entry.score >= target);
          const pct = target > 0 ? Math.min(100, Math.max(0, Math.round((entry.score / target) * 100))) : 0;

          return `
            <div class="score-item ${isLeader ? 'leader' : ''}">
              <div class="score-top">
                <div class="score-id">
                  <span class="score-rank">${rankIdx}</span>
                  <div>
                    <div class="person-name">
                      ${Core.escapeHtml(entry.name)}
                      ${reachedTarget ? `<span class="badge" style="color:var(--ok);border-color:rgba(52,211,153,0.4);">${Core.t('CEL', 'GOAL')}</span>` : ''}
                    </div>
                  </div>
                </div>

                <div class="score-controls">
                  <button type="button" class="score-btn" data-sd="${entry.id}" data-delta="${-customStep}">-${customStep}</button>
                  <button type="button" class="score-btn" data-sd="${entry.id}" data-delta="-5">-5</button>
                  <button type="button" class="score-btn" data-sd="${entry.id}" data-delta="-1">-1</button>
                  <span class="score-val">${entry.score}</span>
                  <button type="button" class="score-btn" data-sd="${entry.id}" data-delta="1">+1</button>
                  <button type="button" class="score-btn" data-sd="${entry.id}" data-delta="5">+5</button>
                  <button type="button" class="score-btn" data-sd="${entry.id}" data-delta="${customStep}">+${customStep}</button>
                  <button type="button" class="icon-x" data-sdel="${entry.id}" title="${Core.t('Usuń', 'Delete')}">×</button>
                </div>
              </div>
              ${target > 0 ? `<div class="score-progress-bar"><div class="score-progress-fill" style="width:${pct}%;"></div></div>` : ''}
            </div>
          `;
        }).join('');

        listEl.querySelectorAll('[data-sd]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const targetEntry = sbState.entries.find((e) => e.id === btn.dataset.sd);
            if (!targetEntry) return;
            targetEntry.score += Number(btn.dataset.delta);
            persist();
            renderScoreboard();
          });
        });

        listEl.querySelectorAll('[data-sdel]').forEach((btn) => {
          btn.addEventListener('click', () => {
            sbState.entries = sbState.entries.filter((e) => e.id !== btn.dataset.sdel);
            persist();
            renderScoreboard();
          });
        });
      }

      if (!sbState.roundsLog.length) {
        roundsHistEl.innerHTML = `<div class="empty-state">${Core.t('Brak zapisanych rund.', 'No rounds recorded yet.')}</div>`;
      } else {
        roundsHistEl.innerHTML = sbState.roundsLog.map((log) => `
          <div class="history-item">
            <span><b>R${log.round}:</b> ${Core.escapeHtml(log.summary)}</span>
          </div>
        `).join('');
      }
    }

    function addEntry(name) {
      const clean = String(name || '').trim();
      if (!clean) return;
      sbState.entries.push({
        id: 'sb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        name: clean,
        score: 0
      });
      persist();
      renderScoreboard();
    }

    addBtn.addEventListener('click', () => {
      addEntry(addInp.value);
      addInp.value = '';
      addInp.focus();
    });
    addInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        addEntry(addInp.value);
        addInp.value = '';
      }
    });

    importPeopleBtn.addEventListener('click', () => {
      const people = Core.getPeople();
      if (!people.length) {
        Core.showToast(Core.t('Lista uczestników jest pusta.', 'Participant list is empty.'));
        return;
      }
      let added = 0;
      people.forEach((p) => {
        if (!sbState.entries.some((e) => e.name.toLowerCase() === p.name.toLowerCase())) {
          sbState.entries.push({ id: 'sb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), name: p.name, score: 0 });
          added++;
        }
      });
      persist();
      renderScoreboard();
      Core.showToast(Core.t(`Dodano do tablicy: ${added}.`, `Added to scoreboard: ${added}.`));
    });

    window.addEventListener('mecepy:loadScoreboardEntries', (e) => {
      const names = e.detail || [];
      if (!names.length) return;
      sbState.entries = names.map((n) => ({
        id: 'sb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        name: n,
        score: 0
      }));
      sbState.round = 1;
      sbState.roundsLog = [];
      persist();
      renderScoreboard();
    });

    targetInp.addEventListener('input', () => {
      sbState.target = Math.max(0, parseInt(targetInp.value, 10) || 0);
      persist();
      renderScoreboard();
    });
    stepInp.addEventListener('input', renderScoreboard);
    autoSortChk.addEventListener('change', () => { sbState.autoSort = autoSortChk.checked; persist(); renderScoreboard(); });
    lowWinsChk.addEventListener('change', () => { sbState.lowWins = lowWinsChk.checked; persist(); renderScoreboard(); });

    saveRoundBtn.addEventListener('click', () => {
      if (!sbState.entries.length) return;
      const summary = getSortedEntries().map((e) => `${e.name}: ${e.score}`).join(' | ');
      sbState.roundsLog.unshift({ round: sbState.round, summary });
      if (sbState.roundsLog.length > 20) sbState.roundsLog.pop();
      sbState.round++;
      persist();
      renderScoreboard();
      Core.showToast(Core.t('Zapisano rundę.', 'Round saved.'));
    });

    resetPtsBtn.addEventListener('click', () => {
      sbState.entries.forEach((e) => { e.score = 0; });
      sbState.round = 1;
      sbState.roundsLog = [];
      persist();
      renderScoreboard();
      Core.showToast(Core.t('Wyzerowano punkty.', 'Scores reset.'));
    });

    clearAllBtn.addEventListener('click', () => {
      sbState.entries = [];
      sbState.round = 1;
      sbState.roundsLog = [];
      persist();
      renderScoreboard();
      Core.showToast(Core.t('Wyczyszczono tablicę wyników.', 'Scoreboard cleared.'));
    });

    copyRankBtn.addEventListener('click', () => {
      if (!sbState.entries.length) return;
      const text = getSortedEntries().map((e, i) => `${i + 1}. ${e.name} — ${e.score} ${Core.t('pkt', 'pts')}`).join('\n');
      Core.copyText(text);
    });

    Core.onLangChange(() => {
      timerStartBtn.textContent = timerInt ? Core.t('Pauza', 'Pause') : Core.t('Start', 'Start');
      renderScoreboard();
    });
    renderScoreboard();
  })();

  // =========================================================================
  // 5. KOSTKA I MONETA
  // =========================================================================
  (function initDiceCoinTool() {
    const coinEl = document.getElementById('coinVisual');
    const coinBtn = document.getElementById('btnFlipCoin');
    const coinStats = document.getElementById('coinStats');
    const coinResetBtn = document.getElementById('btnResetCoin');
    let heads = 0, tails = 0;
    let isFlipping = false;

    function updateCoinStats() {
      coinStats.textContent = `${Core.t('Orzeł', 'Heads')}: ${heads}  •  ${Core.t('Reszka', 'Tails')}: ${tails}`;
    }

    coinBtn.addEventListener('click', () => {
      if (isFlipping) return;
      isFlipping = true;
      coinBtn.disabled = true;
      coinEl.classList.remove('flipping');
      void coinEl.offsetWidth;
      coinEl.classList.add('flipping');
      const isHeads = secureInt(0, 1) === 0;
      setTimeout(() => {
        if (isHeads) heads++; else tails++;
        coinEl.textContent = isHeads ? Core.t('Orzeł', 'Heads') : Core.t('Reszka', 'Tails');
        updateCoinStats();
      }, 310);
      setTimeout(() => {
        isFlipping = false;
        coinBtn.disabled = false;
      }, 650);
    });

    coinResetBtn.addEventListener('click', () => {
      if (isFlipping) return;
      heads = 0;
      tails = 0;
      coinEl.textContent = '?';
      updateCoinStats();
    });

    const diceSidesSel = document.getElementById('diceSides');
    const diceCountInp = document.getElementById('diceCount');
    const diceModInp = document.getElementById('diceMod');
    const rollBtn = document.getElementById('btnRollDice');
    const diceOut = document.getElementById('diceResults');
    const diceSum = document.getElementById('diceTotal');
    const diceHist = document.getElementById('diceHistory');
    const rolls = [];

    function renderDiceHistory() {
      if (!rolls.length) {
        diceHist.innerHTML = `<div class="empty-state">${Core.t('Brak zapisanych rzutów.', 'No rolls recorded yet.')}</div>`;
        return;
      }
      diceHist.innerHTML = rolls.map((r) => `<div class="history-item"><span>${Core.escapeHtml(r)}</span></div>`).join('');
    }

    rollBtn.addEventListener('click', () => {
      const sides = parseInt(diceSidesSel.value, 10) || 6;
      const count = Math.min(12, Math.max(1, parseInt(diceCountInp.value, 10) || 1));
      const mod = parseInt(diceModInp.value, 10) || 0;

      const vals = Array.from({ length: count }, () => secureInt(1, sides));
      const sum = vals.reduce((a, b) => a + b, 0) + mod;

      diceOut.innerHTML = vals.map((v) => `<span class="die-chip pop">${v}</span>`).join('');
      const modTxt = mod !== 0 ? (mod > 0 ? ` + ${mod}` : ` - ${Math.abs(mod)}`) : '';
      diceSum.textContent = `${Core.t('Suma', 'Total')}: ${sum}${modTxt ? ` (${vals.join(' + ')}${modTxt})` : ''}`;

      rolls.unshift(`${count}×K${sides}${modTxt} → ${sum} [${vals.join(', ')}]`);
      if (rolls.length > 10) rolls.pop();
      renderDiceHistory();
    });

    Core.onLangChange(() => {
      updateCoinStats();
      renderDiceHistory();
    });
    updateCoinStats();
    renderDiceHistory();
  })();

  // =========================================================================
  // 6. PODZIAŁ RACHUNKU
  // =========================================================================
  (function initBillTool() {
    const STORAGE_KEY = 'mecepy_tools_bill';
    const tabBtns = document.querySelectorAll('[data-bill-tab]');
    const equalPane = document.getElementById('billEqualPane');
    const splitPane = document.getElementById('billSplitPane');

    // Tryb 1: Po równo
    const eqTotalInp = document.getElementById('eqTotal');
    const eqTipSel = document.getElementById('eqTipPercent');
    const eqPeopleInp = document.getElementById('eqPeopleCount');
    const eqRoundChk = document.getElementById('eqRoundUp');
    const eqUseListBtn = document.getElementById('btnEqUsePeopleList');
    const eqResultEl = document.getElementById('eqResult');
    const eqCopyBtn = document.getElementById('btnEqCopy');

    function calcEqual() {
      const base = Math.max(0, parseFloat(String(eqTotalInp.value).replace(',', '.')) || 0);
      const tipPct = Math.max(0, parseFloat(eqTipSel.value) || 0);
      const peopleCnt = Math.max(1, parseInt(eqPeopleInp.value, 10) || 1);
      const total = base * (1 + tipPct / 100);
      let perPerson = total / peopleCnt;
      if (eqRoundChk.checked) perPerson = Math.ceil(perPerson);

      eqResultEl.innerHTML = `
        <div style="font-size:0.84rem;color:var(--text-secondary);">${Core.t('Łącznie z napiwkiem', 'Total with tip')}: <b style="color:var(--text);">${total.toFixed(2)} zł</b></div>
        <div style="font-size:2rem;font-weight:700;margin-top:4px;">${perPerson.toFixed(2)} zł <span style="font-size:0.88rem;font-weight:500;color:var(--text-muted);">/ ${Core.t('osobę', 'person')}</span></div>
      `;
      return { base, tipPct, peopleCnt, total, perPerson };
    }

    [eqTotalInp, eqTipSel, eqPeopleInp, eqRoundChk].forEach((el) => el.addEventListener('input', calcEqual));
    eqRoundChk.addEventListener('change', calcEqual);

    eqUseListBtn.addEventListener('click', () => {
      const cnt = Core.getPeople().length;
      if (!cnt) {
        Core.showToast(Core.t('Lista uczestników jest pusta.', 'Participant list is empty.'));
        return;
      }
      eqPeopleInp.value = cnt;
      calcEqual();
    });

    eqCopyBtn.addEventListener('click', () => {
      const r = calcEqual();
      const txt = `${Core.t('Podział rachunku', 'Bill split')}: ${r.total.toFixed(2)} zł (${r.peopleCnt} ${Core.t('os.', 'ppl')}) → ${r.perPerson.toFixed(2)} zł / ${Core.t('os.', 'person')}`;
      Core.copyText(txt);
    });

    // Tryb 2: Rozliczenie grupowe
    const expTitleInp = document.getElementById('expTitle');
    const expAmountInp = document.getElementById('expAmount');
    const expPayerSel = document.getElementById('expPayer');
    const expParticipantsEl = document.getElementById('expParticipants');
    const expAddBtn = document.getElementById('btnExpAdd');
    const expListEl = document.getElementById('expList');
    const expBlikInp = document.getElementById('expBlikNote');
    const expSummaryEl = document.getElementById('expSettlements');
    const expCopyBtn = document.getElementById('btnExpCopy');
    const expClearBtn = document.getElementById('btnExpClear');

    let expenses = [];
    try {
      const saved = JSON.parse(safeGetStorage(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) expenses = saved;
    } catch (e) {}

    function persistExp() {
      safeSetStorage(STORAGE_KEY, JSON.stringify(expenses));
    }

    function renderExpPeopleInputs() {
      const people = Core.getPeople();
      if (!people.length) {
        expPayerSel.innerHTML = `<option value="">${Core.t('Brak uczestników', 'No participants')}</option>`;
        expParticipantsEl.innerHTML = `<div class="empty-state">${Core.t('Dodaj uczestników w zakładce „Losowanie osób”.', 'Add participants in the "Name Picker" tab.')}</div>`;
        return;
      }

      const prevPayer = expPayerSel.value;
      expPayerSel.innerHTML = people.map((p) => `<option value="${Core.escapeHtml(p.name)}">${Core.escapeHtml(p.name)}</option>`).join('');
      if (people.some((p) => p.name === prevPayer)) expPayerSel.value = prevPayer;

      expParticipantsEl.innerHTML = people.map((p) => `
        <label class="check-chip">
          <input type="checkbox" name="expPart" value="${Core.escapeHtml(p.name)}" checked />
          <span>${Core.escapeHtml(p.name)}</span>
        </label>
      `).join('');
    }

    function computeSettlements() {
      const balances = {};
      let grandTotal = 0;

      expenses.forEach((ex) => {
        grandTotal += ex.amount;
        const cents = Math.round(ex.amount * 100);
        balances[ex.payer] = (balances[ex.payer] || 0) + cents;
        const share = cents / ex.participants.length;
        ex.participants.forEach((name) => {
          balances[name] = (balances[name] || 0) - share;
        });
      });

      const debtors = [];
      const creditors = [];
      Object.entries(balances).forEach(([name, val]) => {
        const rounded = Math.round(val);
        if (rounded < -1) debtors.push({ name, amount: -rounded });
        else if (rounded > 1) creditors.push({ name, amount: rounded });
      });

      debtors.sort((a, b) => b.amount - a.amount);
      creditors.sort((a, b) => b.amount - a.amount);

      const transfers = [];
      let i = 0, j = 0;
      while (i < debtors.length && j < creditors.length) {
        const pay = Math.min(debtors[i].amount, creditors[j].amount);
        if (pay > 1) {
          transfers.push({
            from: debtors[i].name,
            to: creditors[j].name,
            amount: (pay / 100).toFixed(2)
          });
        }
        debtors[i].amount -= pay;
        creditors[j].amount -= pay;
        if (debtors[i].amount <= 1) i++;
        if (creditors[j].amount <= 1) j++;
      }

      return { grandTotal, transfers };
    }

    function renderExpenses() {
      if (!expenses.length) {
        expListEl.innerHTML = `<div class="empty-state">${Core.t('Brak zapisanych wydatków.', 'No expenses added yet.')}</div>`;
        expSummaryEl.innerHTML = `<div class="empty-state">${Core.t('Rozliczenie pojawi się po dodaniu wydatków.', 'Settlement will appear once expenses are added.')}</div>`;
        return;
      }

      expListEl.innerHTML = expenses.map((ex) => `
        <div class="expense-row">
          <div>
            <b>${Core.escapeHtml(ex.title)}</b>
            <div style="font-size:0.75rem;color:var(--text-muted);">
              ${Core.t('Płatnik', 'Paid by')}: ${Core.escapeHtml(ex.payer)} • ${Core.t('Podział', 'Split')}: ${Core.escapeHtml(ex.participants.join(', '))}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="amount-strong">${ex.amount.toFixed(2)} zł</span>
            <button type="button" class="icon-x" data-del-exp="${ex.id}" title="${Core.t('Usuń', 'Delete')}">×</button>
          </div>
        </div>
      `).join('');

      expListEl.querySelectorAll('[data-del-exp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          expenses = expenses.filter((e) => e.id !== btn.dataset.delExp);
          persistExp();
          renderExpenses();
        });
      });

      const { grandTotal, transfers } = computeSettlements();
      if (!transfers.length) {
        expSummaryEl.innerHTML = `<div class="settlement-row"><span>${Core.t('Wszyscy uczestnicy są rozliczeni.', 'All participants are settled.')}</span><span class="amount-strong">${Core.t('Suma', 'Total')}: ${grandTotal.toFixed(2)} zł</span></div>`;
      } else {
        expSummaryEl.innerHTML = `
          <div style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:4px;">${Core.t('Łączne wydatki', 'Total expenses')}: <b style="color:var(--text);">${grandTotal.toFixed(2)} zł</b></div>
          ${transfers.map((tr) => `
            <div class="settlement-row">
              <span><b>${Core.escapeHtml(tr.from)}</b> → <b>${Core.escapeHtml(tr.to)}</b></span>
              <span class="amount-strong">${tr.amount} zł</span>
            </div>
          `).join('')}
        `;
      }
    }

    expAddBtn.addEventListener('click', () => {
      const title = expTitleInp.value.trim() || Core.t('Wydatek', 'Expense');
      const amount = parseFloat(String(expAmountInp.value).replace(',', '.'));
      const payer = expPayerSel.value;
      const participants = Array.from(expParticipantsEl.querySelectorAll('input[name="expPart"]:checked')).map((c) => c.value);

      if (!payer) {
        Core.showToast(Core.t('Dodaj uczestników w zakładce „Losowanie osób”.', 'Add participants in the "Name Picker" tab.'));
        return;
      }
      if (isNaN(amount) || amount <= 0) {
        Core.showToast(Core.t('Podaj kwotę większą od 0.', 'Enter an amount greater than 0.'));
        return;
      }
      if (!participants.length) {
        Core.showToast(Core.t('Zaznacz przynajmniej jednego uczestnika.', 'Select at least one participant.'));
        return;
      }

      expenses.push({
        id: 'ex_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        title,
        amount,
        payer,
        participants
      });
      expTitleInp.value = '';
      expAmountInp.value = '';
      persistExp();
      renderExpenses();
    });

    expCopyBtn.addEventListener('click', () => {
      if (!expenses.length) return;
      const { grandTotal, transfers } = computeSettlements();
      const lines = [
        `${Core.t('Rozliczenie', 'Settlement')} (${Core.t('suma', 'total')}: ${grandTotal.toFixed(2)} zł):`
      ];
      if (!transfers.length) lines.push(Core.t('Wszyscy uczestnicy są rozliczeni.', 'Everyone is settled.'));
      else transfers.forEach((tr) => lines.push(`- ${tr.from} -> ${tr.to}: ${tr.amount} zł`));
      if (expBlikInp.value.trim()) lines.push(`${Core.t('Dane do przelewu', 'Transfer info')}: ${expBlikInp.value.trim()}`);
      Core.copyText(lines.join('\n'));
    });

    expClearBtn.addEventListener('click', () => {
      expenses = [];
      persistExp();
      renderExpenses();
      Core.showToast(Core.t('Wyczyszczono wydatki.', 'Expenses cleared.'));
    });

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tMode = btn.dataset.billTab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        equalPane.style.display = tMode === 'equal' ? 'flex' : 'none';
        splitPane.style.display = tMode === 'split' ? 'flex' : 'none';
      });
    });

    Core.onPeopleChange(renderExpPeopleInputs);
    Core.onLangChange(() => {
      calcEqual();
      renderExpPeopleInputs();
      renderExpenses();
    });

    calcEqual();
    renderExpPeopleInputs();
    renderExpenses();
  })();

  // =========================================================================
  // 7. PLAYLISTY
  // =========================================================================
  (function initPlaylistsTool() {
    const cfg = window.PLAYLISTY_CONFIG || {};
    const gridEl = document.getElementById('playlistsGrid');
    const filterEl = document.getElementById('playlistFilters');
    const refreshBtn = document.getElementById('btnRefreshPlaylists');
    const suggestPlBtn = document.getElementById('btnSuggestPlaylist');
    const suggestTrBtn = document.getElementById('btnSuggestTrack');
    const modal = document.getElementById('formModal');
    const modalTitle = document.getElementById('formModalTitle');
    const modalBody = document.getElementById('formModalBody');
    const modalClose = document.getElementById('btnCloseFormModal');

    let allPlaylists = [];
    let activeFilter = 'all';

    function parseCSV(text) {
      const rows = [];
      let row = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const next = text[i + 1];
        if (inQuotes) {
          if (ch === '"' && next === '"') { cur += '"'; i++; }
          else if (ch === '"') inQuotes = false;
          else cur += ch;
        } else {
          if (ch === '"') inQuotes = true;
          else if (ch === ',') { row.push(cur.trim()); cur = ''; }
          else if (ch === '\n' || ch === '\r') {
            if (ch === '\r' && next === '\n') i++;
            row.push(cur.trim());
            if (row.some((cell) => cell !== '')) rows.push(row);
            row = [];
            cur = '';
          } else cur += ch;
        }
      }
      if (cur || row.length) {
        row.push(cur.trim());
        if (row.some((cell) => cell !== '')) rows.push(row);
      }
      return rows;
    }

    function buildEmbed(url) {
      const clean = String(url || '').trim();
      const spMatch = clean.match(/open\.spotify\.com\/(playlist|album|track)\/([a-zA-Z0-9]+)/);
      if (spMatch) {
        const type = spMatch[1];
        const id = spMatch[2];
        const height = type === 'track' ? 152 : 352;
        return `<iframe src="https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0" height="${height}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
      }

      const ytList = clean.match(/[?&]list=([a-zA-Z0-9_-]+)/);
      if (ytList && (clean.includes('youtube.com') || clean.includes('youtu.be'))) {
        return `<iframe src="https://www.youtube.com/embed/videoseries?list=${ytList[1]}" height="315" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
      }

      return `<div style="padding:18px;font-size:0.84rem;color:var(--text-secondary);text-align:center;">
        <a href="${Core.escapeHtml(clean)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${Core.t('Otwórz playlistę ↗', 'Open playlist ↗')}</a>
      </div>`;
    }

    function renderFilters() {
      const moods = Array.from(new Set(allPlaylists.map((p) => p.klimat).filter(Boolean)));
      filterEl.innerHTML = `
        <button type="button" class="filter-btn ${activeFilter === 'all' ? 'active' : ''}" data-pl-filter="all">${Core.t('Wszystkie', 'All')}</button>
        ${moods.map((m) => `<button type="button" class="filter-btn ${activeFilter === m ? 'active' : ''}" data-pl-filter="${Core.escapeHtml(m)}">${Core.escapeHtml(m)}</button>`).join('')}
      `;
      filterEl.querySelectorAll('[data-pl-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.plFilter;
          renderFilters();
          renderPlaylists();
        });
      });
    }

    function renderPlaylists() {
      const filtered = activeFilter === 'all'
        ? allPlaylists
        : allPlaylists.filter((p) => p.klimat === activeFilter);

      if (!filtered.length) {
        gridEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">${Core.t('Brak playlist w wybranej kategorii.', 'No playlists in this category.')}</div>`;
        return;
      }

      gridEl.innerHTML = filtered.map((p) => `
        <article class="playlist-card">
          <div class="playlist-meta">
            <div>
              <h3 class="playlist-title">${Core.escapeHtml(p.nazwa)}</h3>
              <div class="playlist-author">${Core.t('Autor', 'By')}: ${Core.escapeHtml(p.autor || 'Mecepy')}</div>
            </div>
            ${p.klimat ? `<span class="badge">${Core.escapeHtml(p.klimat)}</span>` : ''}
          </div>
          ${p.opis ? `<p class="playlist-desc">${Core.escapeHtml(p.opis)}</p>` : ''}
          <div class="playlist-embed">${buildEmbed(p.link)}</div>
          <div class="btn-row" style="justify-content:flex-end;">
            <a href="${Core.escapeHtml(p.link)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${Core.t('Otwórz w aplikacji ↗', 'Open in app ↗')}</a>
          </div>
        </article>
      `).join('');
    }

    async function loadPlaylists() {
      const base = Array.isArray(cfg.glownePlaylisty) ? [...cfg.glownePlaylisty] : [];
      const csvUrl = (cfg.googleSheetCsvUrl || '').trim();

      if (!csvUrl) {
        allPlaylists = base;
        renderFilters();
        renderPlaylists();
        return;
      }

      gridEl.innerHTML = `<div class="empty-state">${Core.t('Ładowanie playlist...', 'Loading playlists...')}</div>`;
      try {
        const sep = csvUrl.includes('?') ? '&' : '?';
        const res = await fetch(csvUrl + sep + 't=' + Date.now());
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const text = await res.text();
        const rows = parseCSV(text);
        if (rows.length > 1) {
          const headers = rows[0].map((h) => h.toLowerCase());
          const idx = (keys, fallback) => {
            const found = headers.findIndex((h) => keys.some((k) => h.includes(k)));
            return found !== -1 ? found : fallback;
          };
          const iStatus = idx(['status', 'akcept'], 0);
          const iName = idx(['nazwa', 'tytuł', 'name'], 1);
          const iMood = idx(['klimat', 'kategoria', 'gatunek', 'mood'], 2);
          const iAuthor = idx(['autor', 'nick', 'kto'], 3);
          const iDesc = idx(['opis', 'desc'], 4);
          const iLink = idx(['link', 'url', 'spotify'], 5);

          const approved = [];
          for (let r = 1; r < rows.length; r++) {
            const cols = rows[r];
            const status = (cols[iStatus] || '').trim().toUpperCase();
            const link = (cols[iLink] || '').trim();
            if ((status === 'TAK' || status === 'OK' || status === 'YES') && link) {
              approved.push({
                nazwa: cols[iName] || Core.t('Playlista społeczności', 'Community Playlist'),
                klimat: cols[iMood] || Core.t('Inne', 'Other'),
                autor: cols[iAuthor] || Core.t('Anonim', 'Anonymous'),
                opis: cols[iDesc] || '',
                link
              });
            }
          }
          allPlaylists = [...base, ...approved];
        } else {
          allPlaylists = base;
        }
      } catch (e) {
        allPlaylists = base;
        Core.showToast(Core.t('Nie udało się odświeżyć listy — wyświetlono główne playlisty.', 'Refresh failed — showing default playlists.'));
      }
      renderFilters();
      renderPlaylists();
    }

    function openFormModal(title, url) {
      modalTitle.textContent = title;
      const clean = (url || '').trim();
      if (!clean) {
        modalBody.innerHTML = `
          <div class="sub-box" style="font-size:0.86rem;color:var(--text-secondary);">
            ${Core.t('Formularz zgłoszeń jest obecnie tymczasowo niedostępny.', 'The submission form is currently unavailable.')}
          </div>
        `;
      } else {
        const embedUrl = clean.includes('embedded=true')
          ? clean
          : (clean.includes('?') ? clean + '&embedded=true' : clean + '?embedded=true');
        modalBody.innerHTML = `
          <p style="font-size:0.84rem;color:var(--text-secondary);">
            ${Core.t('Zgłoszenie zostanie zweryfikowane przed publikacją na liście.', 'Your submission will be reviewed before publishing.')}
          </p>
          <iframe class="modal-iframe" src="${Core.escapeHtml(embedUrl)}" title="${Core.escapeHtml(title)}"></iframe>
          <div class="btn-row" style="justify-content:flex-end;">
            <a href="${Core.escapeHtml(clean)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${Core.t('Otwórz w nowej karcie ↗', 'Open in new tab ↗')}</a>
          </div>
        `;
      }
      modal.classList.add('open');
    }

    suggestPlBtn.addEventListener('click', () => openFormModal(Core.t('Zgłoś playlistę', 'Submit playlist'), cfg.formPlaylistUrl));
    suggestTrBtn.addEventListener('click', () => openFormModal(Core.t('Zgłoś utwór', 'Suggest track'), cfg.formTrackUrl));
    refreshBtn.addEventListener('click', loadPlaylists);

    const closeModal = () => modal.classList.remove('open');
    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    Core.onLangChange(() => {
      renderFilters();
      renderPlaylists();
    });
    loadPlaylists();
  })();
});
