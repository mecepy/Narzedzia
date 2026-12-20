(function () {
  const PEOPLE_KEY = 'mecepy_tools_people';
  const KARCIANKA_KEY = 'karcianka_players';
  const LANG_KEY = 'mecepy_lang';

  let currentLang = safeGetItem(LANG_KEY) || 'pl';
  let activeToolId = 'numbers';
  const langListeners = [];
  const peopleListeners = [];
  let toastTimer = null;

  function safeGetItem(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function safeSetItem(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }

  function t(pl, en) {
    return currentLang === 'en' ? en : pl;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }

  function showToast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  async function copyText(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    try {
      await navigator.clipboard.writeText(clean);
      showToast(t('Skopiowano do schowka.', 'Copied to clipboard.'));
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = clean;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast(t('Skopiowano do schowka.', 'Copied to clipboard.'));
      } catch (err) {
        showToast(t('Nie udało się skopiować.', 'Copy failed.'));
      }
    }
  }

  // === WSPÓLNA BAZA OSÓB ===
  function loadPeople() {
    try {
      const raw = JSON.parse(safeGetItem(PEOPLE_KEY) || '[]');
      if (Array.isArray(raw)) return raw;
    } catch (e) {}
    return [];
  }

  let people = loadPeople();

  function updatePeopleBadge() {
    const badge = document.getElementById('navPeopleBadge');
    if (!badge) return;
    if (people.length > 0) {
      badge.textContent = String(people.length);
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  }

  function savePeople() {
    safeSetItem(PEOPLE_KEY, JSON.stringify(people));
    updatePeopleBadge();
    peopleListeners.forEach((cb) => {
      try { cb(people); } catch (e) {}
    });
  }

  function addPerson({ name, tag = '', note = '' }) {
    const cleanName = String(name || '').trim();
    if (!cleanName) return false;
    if (people.some((p) => p.name.toLowerCase() === cleanName.toLowerCase())) {
      showToast(t('Ta osoba znajduje się już na liście.', 'This person is already on the list.'));
      return false;
    }
    people.push({
      id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      name: cleanName,
      tag: String(tag || '').trim(),
      note: String(note || '').trim()
    });
    savePeople();
    return true;
  }

  function removePerson(id) {
    people = people.filter((p) => p.id !== id);
    savePeople();
  }

  function clearPeople() {
    people = [];
    savePeople();
  }

  function importFromKarcianka() {
    try {
      const raw = JSON.parse(safeGetItem(KARCIANKA_KEY) || '[]');
      if (!Array.isArray(raw) || raw.length === 0) {
        showToast(t('Brak zapisanych graczy w Karciance.', 'No saved players in Card Game.'));
        return 0;
      }
      let added = 0;
      raw.forEach((n) => {
        const clean = String(n || '').trim();
        if (clean && !people.some((p) => p.name.toLowerCase() === clean.toLowerCase())) {
          people.push({
            id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            name: clean,
            tag: '',
            note: ''
          });
          added++;
        }
      });
      if (added > 0) {
        savePeople();
        showToast(t(`Zaimportowano uczestników: ${added}.`, `Imported participants: ${added}.`));
      } else {
        showToast(t('Wszyscy gracze z Karcianki są już na liście.', 'All Card Game players are already listed.'));
      }
      return added;
    } catch (e) {
      showToast(t('Nie udało się odczytać listy z Karcianki.', 'Failed to read Card Game list.'));
      return 0;
    }
  }

  function exportToKarcianka() {
    if (people.length === 0) {
      showToast(t('Lista uczestników jest pusta.', 'Participant list is empty.'));
      return;
    }
    safeSetItem(KARCIANKA_KEY, JSON.stringify(people.map((p) => p.name)));
    showToast(t('Zapisano uczestników do Karcianki.', 'Participants saved to Card Game.'));
  }

  // === TYTUŁ STRONY ===
  function updateDocumentTitle() {
    const activeSec = document.getElementById('tool-' + activeToolId);
    const titleEl = activeSec ? activeSec.querySelector('.tool-title') : null;
    const toolName = titleEl ? titleEl.textContent.trim() : '';
    const brand = document.documentElement.getAttribute('data-season') === 'urodziny-wojciecha'
      ? 'WOJCIECH'
      : 'MECEPY';
    const sectionLabel = t('Narzędzia', 'Tools');
    document.title = toolName
      ? `${toolName} — ${sectionLabel} | ${brand}`
      : `${sectionLabel} — ${brand}`;
  }

  // === JĘZYK (PL / EN) ===
  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'pl';
    safeSetItem(LANG_KEY, currentLang);
    document.documentElement.lang = currentLang;

    document.querySelectorAll('[data-pl][data-en]').forEach((el) => {
      el.textContent = currentLang === 'en' ? el.dataset.en : el.dataset.pl;
    });

    document.querySelectorAll('[data-ph-pl][data-ph-en]').forEach((el) => {
      el.placeholder = currentLang === 'en' ? el.dataset.phEn : el.dataset.phPl;
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const isAct = btn.dataset.lang === currentLang;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });

    updateDocumentTitle();

    langListeners.forEach((cb) => {
      try { cb(currentLang); } catch (e) {}
    });
  }

  // === NAWIGACJA MIĘDZY NARZĘDZIAMI ===
  function switchTool(toolId, scrollOnMobile = false, pushHash = true) {
    const targetSection = document.getElementById('tool-' + toolId);
    if (!targetSection) return;

    activeToolId = toolId;

    document.querySelectorAll('.tool-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'tool-' + toolId);
    });
    document.querySelectorAll('.tool-nav-btn[data-tool]').forEach((btn) => {
      const isAct = btn.dataset.tool === toolId;
      btn.classList.toggle('active', isAct);
      if (isAct) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (pushHash && location.hash !== '#' + toolId) {
      history.replaceState(null, '', '#' + toolId);
    }

    updateDocumentTitle();

    if (scrollOnMobile && window.innerWidth <= 920) {
      const ws = document.getElementById('workspacePanel');
      if (ws) ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // === TŁO KOSMOSU ===
  function initSpace() {
    const canvas = document.getElementById('spaceCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0, height = 0, stars = [];
    let mx = 0, my = 0, tx = 0, ty = 0;
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(170, Math.max(65, Math.floor((width * height) / 10000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.15 + 0.35,
        depth: Math.random() * 0.8 + 0.2,
        baseAlpha: Math.random() * 0.52 + 0.14,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.008 + 0.003,
        driftY: -(Math.random() * 0.07 + 0.02)
      }));
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 16;
      ty = (e.clientY / window.innerHeight - 0.5) * 16;
    });

    function draw() {
      rafId = null;
      ctx.clearRect(0, 0, width, height);
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;

      for (const s of stars) {
        if (!reduced) {
          s.phase += s.speed;
          s.y += s.driftY;
          if (s.y < -5) {
            s.y = height + 5;
            s.x = Math.random() * width;
          }
        }
        const a = Math.max(0.08, Math.min(0.84, s.baseAlpha + Math.sin(s.phase) * 0.2));
        ctx.fillStyle = `rgba(226, 232, 245, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x - mx * s.depth, s.y - my * s.depth, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!reduced && rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    });

    resize();
    draw();
  }

  // Publiczne API dla modułów
  window.MecepyCore = {
    t,
    getLang: () => currentLang,
    escapeHtml,
    showToast,
    copyText,
    getPeople: () => people,
    addPerson,
    removePerson,
    clearPeople,
    importFromKarcianka,
    exportToKarcianka,
    onPeopleChange: (cb) => peopleListeners.push(cb),
    onLangChange: (cb) => langListeners.push(cb),
    switchTool
  };

  document.addEventListener('DOMContentLoaded', () => {
    initSpace();
    updatePeopleBadge();

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    document.querySelectorAll('.tool-nav-btn[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => switchTool(btn.dataset.tool, true));
    });

    window.addEventListener('hashchange', () => {
      const hashTool = location.hash.replace('#', '');
      if (hashTool && document.getElementById('tool-' + hashTool)) {
        switchTool(hashTool, false, false);
      }
    });

    const hashTool = location.hash.replace('#', '');
    if (hashTool && document.getElementById('tool-' + hashTool)) {
      switchTool(hashTool, false, false);
    } else {
      switchTool('numbers', false, false);
    }

    applyLanguage(currentLang);
  });
})();
