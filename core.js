(function () {
  const PEOPLE_KEY = 'mecepy_tools_people';
  const KARCIANKA_KEY = 'karcianka_players';
  const LANG_KEY = 'mecepy_lang';

  let currentLang = localStorage.getItem(LANG_KEY) || 'pl';
  const langListeners = [];
  const peopleListeners = [];
  let toastTimer = null;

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
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  async function copyText(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    try {
      await navigator.clipboard.writeText(clean);
      showToast(t('Skopiowano tekst do schowka.', 'Copied text to clipboard.'));
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = clean;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(t('Skopiowano tekst do schowka.', 'Copied text to clipboard.'));
    }
  }

  // === WSPÓLNA BAZA OSÓB ===
  function loadPeople() {
    try {
      const raw = JSON.parse(localStorage.getItem(PEOPLE_KEY) || '[]');
      if (Array.isArray(raw)) return raw;
    } catch (e) {}
    return [];
  }

  let people = loadPeople();

  function savePeople() {
    localStorage.setItem(PEOPLE_KEY, JSON.stringify(people));
    peopleListeners.forEach((cb) => cb(people));
  }

  function addPerson({ name, tag = '', note = '' }) {
    const cleanName = String(name || '').trim();
    if (!cleanName) return false;
    if (people.some((p) => p.name.toLowerCase() === cleanName.toLowerCase())) {
      showToast(t('Taka osoba jest już na liście.', 'This person is already on the list.'));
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
      const raw = JSON.parse(localStorage.getItem(KARCIANKA_KEY) || '[]');
      if (!Array.isArray(raw) || raw.length === 0) {
        showToast(t('Brak zapisanych graczy w Karciance.', 'No saved players found in Card Game.'));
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
        showToast(t(`Wczytano ${added} os. z Karcianki.`, `Imported ${added} player(s) from Card Game.`));
      } else {
        showToast(t('Wszyscy gracze z Karcianki są już na liście.', 'All Card Game players are already on the list.'));
      }
      return added;
    } catch (e) {
      showToast(t('Nie udało się odczytać listy z Karcianki.', 'Could not read Card Game list.'));
      return 0;
    }
  }

  function exportToKarcianka() {
    if (people.length === 0) {
      showToast(t('Lista osób jest pusta.', 'People list is empty.'));
      return;
    }
    localStorage.setItem(KARCIANKA_KEY, JSON.stringify(people.map((p) => p.name)));
    showToast(t('Zapisano listę osób do Karcianki.', 'Saved people list to Card Game.'));
  }

  // === JĘZYK (PL / EN) ===
  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'pl';
    localStorage.setItem(LANG_KEY, currentLang);
    document.documentElement.lang = currentLang;

    document.querySelectorAll('[data-pl][data-en]').forEach((el) => {
      el.textContent = currentLang === 'en' ? el.dataset.en : el.dataset.pl;
    });

    document.querySelectorAll('[data-ph-pl][data-ph-en]').forEach((el) => {
      el.placeholder = currentLang === 'en' ? el.dataset.phEn : el.dataset.phPl;
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });

    langListeners.forEach((cb) => cb(currentLang));
  }

  // === NAWIGACJA MIĘDZY NARZĘDZIAMI ===
  function switchTool(toolId, scrollOnMobile = false) {
    const targetSection = document.getElementById('tool-' + toolId);
    if (!targetSection) return;

    document.querySelectorAll('.tool-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'tool-' + toolId);
    });
    document.querySelectorAll('.tool-nav-btn[data-tool]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tool === toolId);
    });

    history.replaceState(null, '', '#' + toolId);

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
      if (!reduced) requestAnimationFrame(draw);
    }

    resize();
    draw();
  }

  // Udostępnienie API dla modułów narzędzi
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

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    document.querySelectorAll('.tool-nav-btn[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => switchTool(btn.dataset.tool, true));
    });

    const hashTool = location.hash.replace('#', '');
    if (hashTool && document.getElementById('tool-' + hashTool)) {
      switchTool(hashTool, false);
    }

    applyLanguage(currentLang);
  });
})();
