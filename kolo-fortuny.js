/* ==========================================================================
   MECEPY — Narzędzia: Koło Fortuny
   Tryby: Koło Canvas, Skrzynka CS, Bęben, Siatka
   Plik: kolo-fortuny.js
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const Core = window.MecepyCore;
  if (!Core) return;

  const section = document.getElementById('tool-wheel');
  if (!section) return;

  const STORAGE_KEY = 'mecepy_tools_wheel_v1';

  // --- ELEMENTY DOM ---
  const wheelStage = document.getElementById('wheelStage');
  const fxCanvas = document.getElementById('wheelFxCanvas');
  const wheelCanvas = document.getElementById('wheelCanvas');
  const wheelPointer = document.getElementById('wheelPointer');
  const wheelCenterBtn = document.getElementById('wheelCenterBtn');
  const wheelThemeBadge = document.getElementById('wheelThemeBadge');

  const modeViewWheel = document.getElementById('wheelModeWheel');
  const modeViewCs = document.getElementById('wheelModeCs');
  const modeViewSlot = document.getElementById('wheelModeSlot');
  const modeViewGrid = document.getElementById('wheelModeGrid');

  const csTrack = document.getElementById('wheelCsTrack');
  const slotTrack = document.getElementById('wheelSlotTrack');
  const gridArena = document.getElementById('wheelGridArena');

  const resultBanner = document.getElementById('wheelResultBanner');
  const resultValue = document.getElementById('wheelResultValue');
  const resultMeta = document.getElementById('wheelResultMeta');

  const btnSpin = document.getElementById('btnWheelSpin');
  const btnShuffle = document.getElementById('btnWheelShuffle');
  const btnRestore = document.getElementById('btnWheelRestore');
  const btnImportPeople = document.getElementById('btnWheelImportPeople');
  const btnCopyWinner = document.getElementById('btnWheelCopyWinner');

  const modeBtns = document.querySelectorAll('[data-wheel-mode]');
  const presetSelect = document.getElementById('wheelPresetSelect');
  const btnLoadPreset = document.getElementById('btnWheelLoadPreset');

  const chkRemove = document.getElementById('wheelRemovePicked');
  const chkThemeSync = document.getElementById('wheelThemeSync');
  const chkSound = document.getElementById('wheelSound');
  const chkAdvWeights = document.getElementById('wheelAdvWeights');
  const chkPropSlices = document.getElementById('wheelPropSlices');
  const advWeightsBox = document.getElementById('wheelAdvOptions');

  const inpNewText = document.getElementById('wheelNewText');
  const inpNewColor = document.getElementById('wheelNewColor');
  const inpNewWeight = document.getElementById('wheelNewWeight');
  const btnAddItem = document.getElementById('btnWheelAddItem');
  const btnToggleBulk = document.getElementById('btnWheelToggleBulk');
  const bulkBox = document.getElementById('wheelBulkBox');
  const bulkText = document.getElementById('wheelBulkText');
  const btnBulkAdd = document.getElementById('btnWheelBulkAdd');
  const btnClearItems = document.getElementById('btnWheelClearItems');
  const btnRandomColors = document.getElementById('btnWheelRandomColors');
  const itemsListEl = document.getElementById('wheelItemsList');
  const itemsCountEl = document.getElementById('wheelItemsCount');

  const btnExportTxt = document.getElementById('btnWheelExportTxt');
  const btnImportTxt = document.getElementById('btnWheelImportTxt');
  const inpFileTxt = document.getElementById('wheelFileInput');
  const btnCopyCode = document.getElementById('btnWheelCopyCode');
  const txtCodeArea = document.getElementById('wheelCodeArea');
  const btnApplyCode = document.getElementById('btnWheelApplyCode');

  const historyListEl = document.getElementById('wheelHistory');
  const btnClearHistory = document.getElementById('btnWheelClearHistory');

  // --- PALETA BAZOWA I SZABLONY ---
  const BASE_PALETTE = [
    '#ef4444', '#f97316', '#f59e0b', '#10b981',
    '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
    '#84cc16', '#14b8a6', '#6366f1', '#f43f5e'
  ];

  const PRESETS = {
    food: {
      pl: 'Wybór jedzenia',
      en: 'Food choice',
      items: [
        { pl: 'Pizza', en: 'Pizza', color: '#ef4444', weight: 1 },
        { pl: 'Kebab', en: 'Kebab', color: '#f97316', weight: 1 },
        { pl: 'Burgery', en: 'Burgers', color: '#f59e0b', weight: 1 },
        { pl: 'Sushi', en: 'Sushi', color: '#06b6d4', weight: 1 },
        { pl: 'Makaron', en: 'Pasta', color: '#10b981', weight: 1 },
        { pl: 'Kurczak', en: 'Chicken', color: '#ec4899', weight: 1 }
      ]
    },
    party: {
      pl: 'Zadania grupowe',
      en: 'Group challenges',
      items: [
        { pl: 'Prawda czy wyzwanie', en: 'Truth or dare', color: '#ec4899', weight: 1 },
        { pl: 'Krótka runda specjalna', en: 'Bonus round', color: '#ef4444', weight: 1 },
        { pl: '10 pompek', en: '10 push-ups', color: '#f97316', weight: 1 },
        { pl: 'Wybór następnego utworu', en: 'Pick next song', color: '#3b82f6', weight: 1 },
        { pl: 'Krótka historia lub żart', en: 'Tell a story or joke', color: '#10b981', weight: 1 },
        { pl: 'Immunitet na turę', en: 'Skip turn immunity', color: '#fbbf24', weight: 1 },
        { pl: 'Wskazanie kolejnej osoby', en: 'Pick next player', color: '#8b5cf6', weight: 1 }
      ]
    },
    cs_case: {
      pl: 'Skrzynka CS (wagi rzadkości)',
      en: 'CS Case (rarity weights)',
      mode: 'cs',
      advWeights: true,
      items: [
        { pl: 'Mil-Spec (Niebieski)', en: 'Mil-Spec (Blue)', color: '#3b82f6', weight: 79.92 },
        { pl: 'Restricted (Fioletowy)', en: 'Restricted (Purple)', color: '#8b5cf6', weight: 15.98 },
        { pl: 'Classified (Różowy)', en: 'Classified (Pink)', color: '#ec4899', weight: 3.2 },
        { pl: 'Covert (Czerwony)', en: 'Covert (Red)', color: '#ef4444', weight: 0.64 },
        { pl: '★ Przedmiot Specjalny', en: '★ Rare Special Item', color: '#fbbf24', weight: 0.26 }
      ]
    },
    evening: {
      pl: 'Plan na wieczór',
      en: 'Evening plans',
      items: [
        { pl: 'Film lub serial', en: 'Movie or series', color: '#3b82f6', weight: 1 },
        { pl: 'Gry wideo', en: 'Video games', color: '#06b6d4', weight: 1 },
        { pl: 'Planszówki / Karcianka', en: 'Board or card games', color: '#10b981', weight: 1 },
        { pl: 'Wyjście na miasto', en: 'Night out', color: '#f97316', weight: 1 },
        { pl: 'Muzyka i rozmowy', en: 'Music & hangout', color: '#8b5cf6', weight: 1 }
      ]
    },
    yesno: {
      pl: 'Tak / Nie / Może',
      en: 'Yes / No / Maybe',
      items: [
        { pl: 'Tak', en: 'Yes', color: '#10b981', weight: 2 },
        { pl: 'Nie', en: 'No', color: '#ef4444', weight: 2 },
        { pl: 'Może później', en: 'Maybe later', color: '#f59e0b', weight: 1 },
        { pl: 'Losuj ponownie', en: 'Spin again', color: '#6366f1', weight: 1 }
      ]
    },
    whopays: {
      pl: 'Wybór osoby do zadania',
      en: 'Task assignment',
      items: [
        { pl: 'Osoba po lewej', en: 'Person on the left', color: '#3b82f6', weight: 1 },
        { pl: 'Osoba po prawej', en: 'Person on the right', color: '#8b5cf6', weight: 1 },
        { pl: 'Najmłodszy uczestnik', en: 'Youngest participant', color: '#10b981', weight: 1 },
        { pl: 'Najstarszy uczestnik', en: 'Oldest participant', color: '#f59e0b', weight: 1 },
        { pl: 'Podział po równo', en: 'Split equally', color: '#ec4899', weight: 1 },
        { pl: 'Osoba losująca', en: 'Current spinner', color: '#ef4444', weight: 1 }
      ]
    },
    numbers10: {
      pl: 'Liczby 1–10',
      en: 'Numbers 1–10',
      items: Array.from({ length: 10 }, (_, i) => ({
        pl: String(i + 1),
        en: String(i + 1),
        color: BASE_PALETTE[i % BASE_PALETTE.length],
        weight: 1
      }))
    }
  };

  // --- MOTYWY SEZONOWE (INTEGRACJA Z /motywy.js) ---
  const SEASON_PROFILES = {
    swieta: {
      labelPL: 'Motyw świąteczny',
      labelEN: 'Christmas Theme',
      palette: ['#dc2626', '#15803d', '#eab308', '#b91c1c', '#166534', '#d97706'],
      rimLights: ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#ffffff'],
      hubBg: '#991b1b',
      hubBorder: '#fde047',
      hubIcon: '❄',
      pointer: '#fde047',
      winFx: 'snowConfetti'
    },
    sylwester: {
      labelPL: 'Sylwester',
      labelEN: 'New Year',
      palette: ['#fbbf24', '#1e293b', '#eab308', '#312e81', '#d97706', '#4c1d95'],
      rimLights: ['#fde047', '#ffffff', '#fbbf24', '#c084fc'],
      hubBg: '#0f172a',
      hubBorder: '#fbbf24',
      hubIcon: '★',
      pointer: '#fde047',
      winFx: 'fireworks'
    },
    halloween: {
      labelPL: 'Halloween',
      labelEN: 'Halloween',
      palette: ['#ea580c', '#581c87', '#f97316', '#1f2937', '#7e22ce', '#c2410c'],
      rimLights: ['#f97316', '#a855f7', '#fde047'],
      hubBg: '#1c1026',
      hubBorder: '#f97316',
      hubIcon: '✦',
      pointer: '#f97316',
      winFx: 'spooky'
    },
    walentynki: {
      labelPL: 'Walentynki',
      labelEN: "Valentine's Day",
      palette: ['#e11d48', '#fb7185', '#be123c', '#f472b6', '#9f1239', '#ec4899'],
      rimLights: ['#fb7185', '#fbcfe8', '#ffffff'],
      hubBg: '#881337',
      hubBorder: '#fbcfe8',
      hubIcon: '♥',
      pointer: '#fb7185',
      winFx: 'hearts'
    },
    'dzien-matrixa': {
      labelPL: 'Matrix',
      labelEN: 'Matrix',
      palette: ['#052e16', '#14532d', '#166534', '#064e3b', '#15803d', '#022c22'],
      rimLights: ['#00ff41', '#4ade80'],
      hubBg: '#020804',
      hubBorder: '#00ff41',
      hubIcon: '01',
      pointer: '#00ff41',
      winFx: 'matrix',
      textColor: '#d1fae5'
    },
    programista: {
      labelPL: 'Dzień Programisty',
      labelEN: "Programmers' Day",
      palette: ['#064e3b', '#14532d', '#0f172a', '#166534', '#1e293b', '#15803d'],
      rimLights: ['#22c55e', '#86efac'],
      hubBg: '#09150d',
      hubBorder: '#22c55e',
      hubIcon: '</>',
      pointer: '#22c55e',
      winFx: 'matrix'
    },
    'dzien-bieli': {
      labelPL: 'Motyw jasny',
      labelEN: 'White Theme',
      palette: ['#ffffff', '#e2e8f0', '#f1f5f9', '#cbd5e1', '#f8fafc', '#dbeafe'],
      rimLights: ['#0f172a', '#64748b'],
      hubBg: '#0f172a',
      hubBorder: '#94a3b8',
      hubIcon: '◈',
      pointer: '#0f172a',
      winFx: 'confetti',
      textColor: '#0f172a'
    },
    'dzien-google': {
      labelPL: 'Retro 1998',
      labelEN: 'Retro 1998',
      palette: ['#2563eb', '#dc2626', '#eab308', '#16a34a'],
      rimLights: ['#2563eb', '#dc2626', '#eab308', '#16a34a'],
      hubBg: '#ffffff',
      hubBorder: '#2563eb',
      hubIcon: '98',
      pointer: '#dc2626',
      winFx: 'confetti',
      hubText: '#000000'
    },
    'prima-aprilis': {
      labelPL: 'Prima Aprilis',
      labelEN: "April Fools'",
      palette: ['#a3e635', '#f43f5e', '#facc15', '#8b5cf6', '#22d3ee', '#fb923c'],
      rimLights: ['#a3e635', '#f43f5e', '#facc15'],
      hubBg: '#1e1b4b',
      hubBorder: '#a3e635',
      hubIcon: '?!',
      pointer: '#a3e635',
      winFx: 'fireworks'
    },
    wielkanoc: {
      labelPL: 'Wielkanoc',
      labelEN: 'Easter',
      palette: ['#fde047', '#86efac', '#f9a8d4', '#93c5fd', '#fcd34d', '#c4b5fd'],
      rimLights: ['#fde047', '#86efac', '#f9a8d4'],
      hubBg: '#fef9c3',
      hubBorder: '#16a34a',
      hubIcon: '✦',
      pointer: '#16a34a',
      winFx: 'confetti',
      textColor: '#1e293b',
      hubText: '#14532d'
    },
    'star-wars': {
      labelPL: 'May the 4th',
      labelEN: 'May the 4th',
      palette: ['#0284c7', '#1e293b', '#dc2626', '#0f172a', '#2563eb', '#991b1b'],
      rimLights: ['#38bdf8', '#ef4444'],
      hubBg: '#090d16',
      hubBorder: '#38bdf8',
      hubIcon: '⚔',
      pointer: '#38bdf8',
      winFx: 'fireworks'
    },
    'styl-gameboy': {
      labelPL: 'GameBoy 1989',
      labelEN: 'GameBoy 1989',
      palette: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
      rimLights: ['#9bbc0f', '#8bac0f'],
      hubBg: '#0f380f',
      hubBorder: '#9bbc0f',
      hubIcon: '8B',
      pointer: '#9bbc0f',
      winFx: 'matrix',
      textColor: '#0f380f'
    },
    'styl-cyberpunk': {
      labelPL: 'Cyberpunk',
      labelEN: 'Cyberpunk',
      palette: ['#0891b2', '#be185d', '#4338ca', '#db2777', '#0e7490', '#7c3aed'],
      rimLights: ['#22d3ee', '#ec4899', '#facc15'],
      hubBg: '#09071a',
      hubBorder: '#22d3ee',
      hubIcon: '⚡',
      pointer: '#facc15',
      winFx: 'fireworks'
    },
    'styl-sakura': {
      labelPL: 'Sakura',
      labelEN: 'Sakura',
      palette: ['#f472b6', '#fbcfe8', '#db2777', '#fda4af', '#be185d', '#f9a8d4'],
      rimLights: ['#fbcfe8', '#f472b6', '#ffffff'],
      hubBg: '#500724',
      hubBorder: '#fbcfe8',
      hubIcon: '❀',
      pointer: '#fbcfe8',
      winFx: 'hearts'
    },
    urodziny: {
      labelPL: 'Urodziny Mecepy',
      labelEN: "Mecepy's Birthday",
      palette: ['#fbbf24', '#a855f7', '#38bdf8', '#ec4899', '#34d399', '#f97316'],
      rimLights: ['#fbbf24', '#c084fc', '#38bdf8'],
      hubBg: '#2e1065',
      hubBorder: '#fbbf24',
      hubIcon: '★',
      pointer: '#fbbf24',
      winFx: 'fireworks'
    },
    'urodziny-wojciecha': {
      labelPL: 'Urodziny Wojciecha',
      labelEN: "Wojciech's Birthday",
      palette: ['#fbbf24', '#9333ea', '#eab308', '#6b21a8', '#f59e0b', '#c084fc'],
      rimLights: ['#fbbf24', '#c084fc', '#fde68a'],
      hubBg: '#2e1065',
      hubBorder: '#fbbf24',
      hubIcon: '★',
      pointer: '#fbbf24',
      winFx: 'fireworks'
    }
  };

  function buildPresetItems(preset) {
    const lang = Core.getLang();
    return preset.items.map((it, idx) => ({
      id: 'wi_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
      text: lang === 'en' ? (it.en || it.pl) : it.pl,
      color: it.color,
      weight: it.weight || 1,
      removed: false
    }));
  }

  // --- STAN APLIKACJI I ZARZĄDZANIE ANIMACJAMI ---
  let state = {
    mode: 'wheel',
    removePicked: false,
    themeSync: true,
    sound: true,
    advWeights: false,
    propSlices: true,
    items: buildPresetItems(PRESETS.food),
    history: []
  };

  let isSpinning = false;
  let spinSessionId = 0;
  let activeSpinRaf = null;
  let activeSpinTimer = null;
  let postWinTimer = null;
  let pendingThemeRefresh = false;

  let currentRotation = 0;
  let lastWinnerText = '';
  let lastThemeKey = '';
  let rimLightPhase = 0;

  // --- BLOKADA KONTROLEK NA CZAS LOSOWANIA ---
  function setSpinningLock(locked) {
    isSpinning = locked;
    section.classList.toggle('wheel-spinning', locked);

    const disableList = [
      btnSpin, wheelCenterBtn, btnShuffle, btnRestore, btnImportPeople,
      presetSelect, btnLoadPreset,
      chkRemove, chkThemeSync, chkAdvWeights, chkPropSlices,
      inpNewText, inpNewColor, inpNewWeight, btnAddItem, btnToggleBulk,
      btnBulkAdd, btnClearItems, btnRandomColors,
      btnExportTxt, btnImportTxt, btnCopyCode, btnApplyCode
    ];
    disableList.forEach((el) => {
      if (el) el.disabled = locked;
    });

    modeBtns.forEach((b) => { b.disabled = locked; });

    if (itemsListEl) {
      itemsListEl.querySelectorAll('input, button').forEach((el) => {
        el.disabled = locked;
      });
    }
  }

  function clearPendingSpinJobs() {
    if (activeSpinRaf !== null) {
      cancelAnimationFrame(activeSpinRaf);
      activeSpinRaf = null;
    }
    if (activeSpinTimer !== null) {
      clearTimeout(activeSpinTimer);
      activeSpinTimer = null;
    }
    if (postWinTimer !== null) {
      clearTimeout(postWinTimer);
      postWinTimer = null;
    }
  }

  function abortSpin() {
    if (!isSpinning && postWinTimer === null) return;
    spinSessionId++;
    clearPendingSpinJobs();
    wheelStage.classList.remove('rolling');
    setSpinningLock(false);
    if (pendingThemeRefresh) {
      pendingThemeRefresh = false;
      renderAllVisuals(true);
    }
  }

  // --- AUDIO (WEB AUDIO API) ---
  let audioCtx = null;
  function getAudio() {
    if (!state.sound) return null;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playTick(pitch = 680, dur = 0.032, wave = 'triangle', vol = 0.055) {
    const ac = getAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch (e) {}
  }

  function playWinFanfare(seasonKey) {
    const ac = getAudio();
    if (!ac) return;
    const notes = seasonKey === 'halloween'
      ? [[293.7, 0, 0.14], [311.1, 0.13, 0.14], [293.7, 0.26, 0.18], [220, 0.42, 0.28]]
      : (seasonKey === 'dzien-matrixa' || seasonKey === 'styl-gameboy')
      ? [[440, 0, 0.08], [554.4, 0.08, 0.08], [659.3, 0.16, 0.08], [880, 0.24, 0.22]]
      : [[523.2, 0, 0.1], [659.3, 0.09, 0.1], [784, 0.18, 0.12], [1046.5, 0.3, 0.28]];
    const wave = (seasonKey === 'styl-gameboy' || seasonKey === 'dzien-matrixa') ? 'square' : 'triangle';
    try {
      const now = ac.currentTime;
      notes.forEach(([freq, off, dur]) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + off);
        gain.gain.setValueAtTime(0.07, now + off);
        gain.gain.exponentialRampToValueAtTime(0.001, now + off + dur);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now + off);
        osc.stop(now + off + dur);
      });
    } catch (e) {}
  }

  // --- POMOCNIKI KOLORÓW I MOTYWÓW ---
  function hexToRgb(hex) {
    const clean = String(hex || '#38bdf8').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
    return {
      r: parseInt(full.slice(0, 2), 16) || 56,
      g: parseInt(full.slice(2, 4), 16) || 189,
      b: parseInt(full.slice(4, 6), 16) || 248
    };
  }

  function shadeHex(hex, percent) {
    const { r, g, b } = hexToRgb(hex);
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const f = percent / 100;
    const nr = clamp(f >= 0 ? r + (255 - r) * f : r * (1 + f));
    const ng = clamp(f >= 0 ? g + (255 - g) * f : g * (1 + f));
    const nb = clamp(f >= 0 ? b + (255 - b) * f : b * (1 + f));
    return '#' + [nr, ng, nb].map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  function getContrastText(hex) {
    const { r, g, b } = hexToRgb(hex);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 158 ? '#0f172a' : '#f8fafc';
  }

  function getActiveSeasonKey() {
    return document.documentElement.getAttribute('data-season') || '';
  }

  function getActiveSeasonProfile() {
    const key = getActiveSeasonKey();
    if (!key || !state.themeSync) return null;
    if (SEASON_PROFILES[key]) return { key, ...SEASON_PROFILES[key] };

    const cs = getComputedStyle(document.documentElement);
    const accent = (cs.getPropertyValue('--season-accent') || '').trim() || '#38bdf8';
    const base = /^#[0-9a-fA-F]{3,6}$/.test(accent) ? accent : '#38bdf8';
    const themeObj = window.MECEPY_THEMES && window.MECEPY_THEMES.THEMES && window.MECEPY_THEMES.THEMES[key];

    return {
      key,
      labelPL: themeObj ? (themeObj.menuPL || themeObj.pl.split(' • ')[0]) : Core.t('Motyw sezonowy', 'Seasonal Theme'),
      labelEN: themeObj ? (themeObj.menuEN || themeObj.en.split(' • ')[0]) : 'Seasonal Theme',
      palette: [base, shadeHex(base, -35), shadeHex(base, 22), shadeHex(base, -55), shadeHex(base, -18), shadeHex(base, 36)],
      rimLights: [base, '#ffffff'],
      hubBg: shadeHex(base, -72),
      hubBorder: base,
      hubIcon: '✦',
      pointer: base,
      winFx: (key.includes('fajerwerk') || key.includes('sylwester') || key.includes('urodziny')) ? 'fireworks' : 'confetti'
    };
  }

  function getItemRenderColor(item, idx) {
    const prof = getActiveSeasonProfile();
    if (prof && prof.palette && prof.palette.length) {
      return prof.palette[idx % prof.palette.length];
    }
    return item.color || BASE_PALETTE[idx % BASE_PALETTE.length];
  }

  function getActiveItems() {
    return state.items.filter((it) => !it.removed);
  }

  function getTotalWeight(list) {
    return list.reduce((sum, it) => sum + (state.advWeights ? Math.max(0.01, Number(it.weight) || 1) : 1), 0);
  }

  function getItemChancePct(item, list) {
    const tot = getTotalWeight(list);
    if (!tot) return 0;
    const w = state.advWeights ? Math.max(0.01, Number(item.weight) || 1) : 1;
    return (w / tot) * 100;
  }

  function secureRandomFloat() {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] / 0x100000000;
  }

  function pickWeightedIndex(list) {
    const tot = getTotalWeight(list);
    let r = secureRandomFloat() * tot;
    for (let i = 0; i < list.length; i++) {
      const w = state.advWeights ? Math.max(0.01, Number(list[i].weight) || 1) : 1;
      r -= w;
      if (r <= 0) return i;
    }
    return list.length - 1;
  }

  // --- ZAPIS I ODCZYT LOCALSTORAGE ---
  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      if (['wheel', 'cs', 'slot', 'grid'].includes(parsed.mode)) state.mode = parsed.mode;
      if (typeof parsed.removePicked === 'boolean') state.removePicked = parsed.removePicked;
      if (typeof parsed.themeSync === 'boolean') state.themeSync = parsed.themeSync;
      if (typeof parsed.sound === 'boolean') state.sound = parsed.sound;
      if (typeof parsed.advWeights === 'boolean') state.advWeights = parsed.advWeights;
      if (typeof parsed.propSlices === 'boolean') state.propSlices = parsed.propSlices;
      if (Array.isArray(parsed.items) && parsed.items.length) {
        state.items = parsed.items.map((it, i) => ({
          id: it.id || ('wi_' + i + '_' + Date.now()),
          text: String(it.text || '').trim() || `#${i + 1}`,
          color: /^#[0-9a-fA-F]{6}$/.test(it.color || '') ? it.color : BASE_PALETTE[i % BASE_PALETTE.length],
          weight: Math.max(0.01, Number(it.weight) || 1),
          removed: Boolean(it.removed)
        }));
      }
      if (Array.isArray(parsed.history)) state.history = parsed.history.slice(0, 20);
    } catch (e) {}
  }

  // --- EFEKTY WYGRANEJ NA CANVAS ---
  let fxParticles = [];
  let fxRaf = null;
  let fxTimeouts = [];

  function stopFxEffects() {
    fxTimeouts.forEach((id) => clearTimeout(id));
    fxTimeouts = [];
    fxParticles = [];
    if (fxRaf !== null) {
      cancelAnimationFrame(fxRaf);
      fxRaf = null;
    }
    if (fxCanvas) {
      const ctx = fxCanvas.getContext('2d');
      ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
  }

  function resizeFxCanvas() {
    if (!fxCanvas || !wheelStage) return;
    const rect = wheelStage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const tw = Math.round(rect.width * dpr);
    const th = Math.round(rect.height * dpr);
    if (fxCanvas.width !== tw || fxCanvas.height !== th) {
      fxCanvas.width = tw;
      fxCanvas.height = th;
    }
  }

  function triggerWinEffects(winnerColor) {
    if (!fxCanvas || !wheelStage) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    resizeFxCanvas();
    const rect = wheelStage.getBoundingClientRect();
    const w = rect.width || 420;
    const h = rect.height || 360;
    const prof = getActiveSeasonProfile();
    const fxKind = prof ? prof.winFx : 'confetti';
    const colors = prof ? prof.palette : [winnerColor, '#fbbf24', '#38bdf8', '#f472b6', '#34d399', '#ffffff'];

    if (fxKind === 'fireworks') {
      const spawns = [[w * 0.25, h * 0.3], [w * 0.75, h * 0.28], [w * 0.5, h * 0.22]];
      spawns.forEach(([bx, by], sIdx) => {
        const tid = setTimeout(() => {
          const col = colors[sIdx % colors.length];
          for (let i = 0; i < 38; i++) {
            const ang = (Math.PI * 2 * i) / 38 + (Math.random() - 0.5) * 0.15;
            const spd = 1.6 + Math.random() * 4.4;
            fxParticles.push({
              x: bx, y: by,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
              life: 1, decay: 0.015 + Math.random() * 0.008,
              size: 2.6 + Math.random() * 2,
              color: Math.random() > 0.35 ? col : '#fde047',
              kind: 'spark', rot: 0
            });
          }
          startFxLoop();
        }, sIdx * 230);
        fxTimeouts.push(tid);
      });
    } else {
      const count = fxKind === 'hearts' ? 42 : 68;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.2 + Math.random() * 5.8;
        fxParticles.push({
          x: w / 2, y: h * 0.42,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2.6,
          life: 1, decay: 0.012 + Math.random() * 0.008,
          size: fxKind === 'hearts' ? (5 + Math.random() * 4) : (4 + Math.random() * 4),
          color: colors[Math.floor(Math.random() * colors.length)],
          kind: fxKind === 'hearts' ? 'heart' : (fxKind === 'snowConfetti' && i % 3 === 0 ? 'snow' : 'rect'),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.22
        });
      }
      startFxLoop();
    }
  }

  function startFxLoop() {
    if (fxRaf !== null) return;
    const ctx = fxCanvas.getContext('2d');
    function loop() {
      if (!fxParticles.length) {
        ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        fxRaf = null;
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = fxCanvas.width / dpr;
      const h = fxCanvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (let i = fxParticles.length - 1; i >= 0; i--) {
        const p = fxParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.98;
        p.vy = p.vy * 0.98 + (p.kind === 'snow' ? 0.04 : 0.11);
        p.rot += (p.vrot || 0);
        p.life -= p.decay;
        if (p.life <= 0) {
          fxParticles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.kind === 'heart') {
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.3);
          ctx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.2, 0, -s * 0.45);
          ctx.bezierCurveTo(s * 0.5, -s * 1.2, s, -s * 0.4, 0, s * 0.3);
          ctx.fill();
        } else if (p.kind === 'snow' || p.kind === 'spark') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
        }
        ctx.restore();
      }
      fxRaf = requestAnimationFrame(loop);
    }
    fxRaf = requestAnimationFrame(loop);
  }

  // --- RYSOWANIE KLASYCZNEGO KOŁA NA CANVAS ---
  function getWheelAngles(list) {
    const totalW = getTotalWeight(list);
    const useProp = state.advWeights && state.propSlices;
    let cursor = 0;
    return list.map((it) => {
      const w = useProp ? Math.max(0.01, Number(it.weight) || 1) : 1;
      const denom = useProp ? totalW : list.length;
      const span = (w / denom) * Math.PI * 2;
      const start = cursor;
      const end = cursor + span;
      cursor = end;
      return { item: it, start, end, span };
    });
  }

  function drawWheelCanvas() {
    if (!wheelCanvas) return;
    const rect = wheelCanvas.getBoundingClientRect();
    const measured = Math.round(rect.width);
    const size = measured >= 120 ? Math.min(365, measured) : 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (wheelCanvas.width !== Math.round(size * dpr) || wheelCanvas.height !== Math.round(size * dpr)) {
      wheelCanvas.width = Math.round(size * dpr);
      wheelCanvas.height = Math.round(size * dpr);
    }

    const ctx = wheelCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const outerR = size / 2 - 10;
    const radius = outerR - 10;

    const list = getActiveItems();
    const prof = getActiveSeasonProfile();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fillStyle = prof ? prof.hubBg : '#141722';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = prof ? prof.hubBorder : 'rgba(255,255,255,0.22)';
    ctx.stroke();
    ctx.restore();

    if (!list.length) {
      ctx.fillStyle = '#181c28';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9ca3af';
      ctx.font = '600 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Core.t('Brak pozycji', 'No entries'), cx, cy);
      return;
    }

    const slices = getWheelAngles(list);
    const offsetBase = -Math.PI / 2 + currentRotation;

    slices.forEach((sl, idx) => {
      const col = getItemRenderColor(sl.item, idx);
      const a0 = offsetBase + sl.start;
      const a1 = offsetBase + sl.end;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, a0, a1);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();

      const grad = ctx.createRadialGradient(cx, cy, radius * 0.14, cx, cy, radius);
      grad.addColorStop(0, 'rgba(255,255,255,0.14)');
      grad.addColorStop(0.75, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.26)');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(8, 9, 12, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (sl.span > 0.11) {
        const mid = (a0 + a1) / 2;
        ctx.translate(cx, cy);
        ctx.rotate(mid);
        const txtCol = (prof && prof.textColor) ? prof.textColor : getContrastText(col);
        ctx.fillStyle = txtCol;
        const fontSize = list.length > 14 ? 10 : list.length > 9 ? 11.5 : 13;
        ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        const maxChars = list.length > 12 ? 12 : 16;
        let label = sl.item.text;
        if (label.length > maxChars) label = label.slice(0, maxChars - 1) + '…';

        if (txtCol === '#f8fafc' || txtCol === '#d1fae5') {
          ctx.shadowColor = 'rgba(0,0,0,0.65)';
          ctx.shadowBlur = 4;
        }
        ctx.fillText(label, radius - 14, 0);
      }
      ctx.restore();
    });

    const pinCount = Math.max(12, Math.min(24, list.length * 2));
    for (let i = 0; i < pinCount; i++) {
      const ang = (i / pinCount) * Math.PI * 2 + currentRotation * 0.15;
      const px = cx + Math.cos(ang) * (outerR - 5);
      const py = cy + Math.sin(ang) * (outerR - 5);
      const bulbColors = (prof && prof.rimLights) ? prof.rimLights : ['#f3f4f6', '#9ca3af'];
      const bCol = bulbColors[(i + rimLightPhase) % bulbColors.length];
      const isLit = prof && (prof.key === 'swieta' || prof.key === 'sylwester' || prof.key === 'styl-cyberpunk');

      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, isLit ? 3.2 : 2.3, 0, Math.PI * 2);
      ctx.fillStyle = bCol;
      if (isLit) {
        ctx.shadowColor = bCol;
        ctx.shadowBlur = 8;
      }
      ctx.fill();
      ctx.restore();
    }

    if (wheelPointer) {
      wheelPointer.style.borderTopColor = prof ? prof.pointer : '#f3f4f6';
    }
    if (wheelCenterBtn) {
      wheelCenterBtn.style.background = prof ? prof.hubBg : '#11131a';
      wheelCenterBtn.style.borderColor = prof ? prof.hubBorder : 'rgba(255,255,255,0.38)';
      wheelCenterBtn.style.color = (prof && prof.hubText) ? prof.hubText : '#ffffff';
      wheelCenterBtn.textContent = prof ? prof.hubIcon : 'GO';
    }
  }

  // --- WIDOKI IDLE DLA CS / SLOT / GRID ---
  function renderCsIdle() {
    if (!csTrack) return;
    const list = getActiveItems();
    csTrack.style.transform = 'translate3d(0px, 0, 0)';
    if (!list.length) {
      csTrack.innerHTML = `<div class="wheel-empty-msg">${Core.t('Brak pozycji do wylosowania.', 'No entries available.')}</div>`;
      return;
    }
    const previewCount = Math.max(10, list.length * 2);
    const cards = [];
    for (let i = 0; i < previewCount; i++) {
      const idx = i % list.length;
      const it = list[idx];
      const col = getItemRenderColor(it, idx);
      const pct = getItemChancePct(it, list);
      cards.push(`
        <div class="wheel-cs-card" style="--card-col:${col};">
          <div class="wheel-cs-card-name">${Core.escapeHtml(it.text)}</div>
          ${state.advWeights ? `<div class="wheel-cs-card-odds">${pct.toFixed(1)}%</div>` : ''}
          <div class="wheel-cs-card-bar"></div>
        </div>
      `);
    }
    csTrack.innerHTML = cards.join('');
  }

  function renderSlotIdle() {
    if (!slotTrack) return;
    const list = getActiveItems();
    slotTrack.style.transform = 'translate3d(0, 0px, 0)';
    if (!list.length) {
      slotTrack.innerHTML = `<div class="wheel-slot-row">${Core.t('Brak pozycji', 'No entries')}</div>`;
      return;
    }
    const rows = [];
    for (let i = 0; i < Math.max(7, list.length); i++) {
      const idx = i % list.length;
      const it = list[idx];
      const col = getItemRenderColor(it, idx);
      rows.push(`
        <div class="wheel-slot-row" style="--row-col:${col};">
          <span class="wheel-slot-dot"></span>
          <span>${Core.escapeHtml(it.text)}</span>
        </div>
      `);
    }
    slotTrack.innerHTML = rows.join('');
  }

  function renderGridArena(activeIndex = -1, winnerIndex = -1) {
    if (!gridArena) return;
    const list = getActiveItems();
    if (!list.length) {
      gridArena.innerHTML = `<div class="wheel-empty-msg">${Core.t('Brak pozycji do wylosowania.', 'No entries available.')}</div>`;
      return;
    }
    gridArena.innerHTML = list.map((it, idx) => {
      const col = getItemRenderColor(it, idx);
      const pct = getItemChancePct(it, list);
      const cls = idx === winnerIndex ? 'is-winner' : (idx === activeIndex ? 'is-lit' : '');
      return `
        <div class="wheel-grid-tile ${cls}" style="--tile-col:${col};" data-grid-idx="${idx}">
          <span class="wheel-grid-dot"></span>
          <span class="wheel-grid-name">${Core.escapeHtml(it.text)}</span>
          ${state.advWeights ? `<span class="wheel-grid-pct">${pct.toFixed(1)}%</span>` : ''}
        </div>
      `;
    }).join('');
  }

  // --- URUCHAMIANIE LOSOWANIA (4 TRYBY ANIMACJI) ---
  function spin() {
    if (isSpinning) return;
    const list = getActiveItems();
    if (list.length < 2) {
      Core.showToast(Core.t('Dodaj minimum 2 aktywne pozycje.', 'Add at least 2 active entries.'));
      return;
    }

    clearPendingSpinJobs();
    stopFxEffects();

    const mySession = ++spinSessionId;
    setSpinningLock(true);
    wheelStage.classList.remove('landed');
    wheelStage.classList.add('rolling');
    resultBanner.classList.remove('show');

    const winnerIdx = pickWeightedIndex(list);
    const winner = list[winnerIdx];
    const winnerColor = getItemRenderColor(winner, winnerIdx);
    const winnerPct = getItemChancePct(winner, list);

    if (state.mode === 'wheel') runWheelSpin(mySession, list, winnerIdx, winner, winnerColor, winnerPct);
    else if (state.mode === 'cs') runCsSpin(mySession, list, winnerIdx, winner, winnerColor, winnerPct);
    else if (state.mode === 'slot') runSlotSpin(mySession, list, winnerIdx, winner, winnerColor, winnerPct);
    else runGridSpin(mySession, list, winnerIdx, winner, winnerColor, winnerPct);
  }

  // Tryb 1: Klasyczne Koło Fortuny
  function runWheelSpin(session, list, winnerIdx, winner, winnerColor, winnerPct) {
    const slices = getWheelAngles(list);
    const targetSlice = slices[winnerIdx];
    const margin = Math.min(0.15, targetSlice.span * 0.18);
    const landAngleInWheel = targetSlice.start + margin + Math.random() * Math.max(0.01, targetSlice.span - margin * 2);

    const twoPi = Math.PI * 2;
    const desiredMod = (twoPi - (landAngleInWheel % twoPi) + twoPi) % twoPi;
    const curMod = ((currentRotation % twoPi) + twoPi) % twoPi;
    let delta = desiredMod - curMod;
    if (delta <= 0) delta += twoPi;

    const extraSpins = (5 + Math.floor(Math.random() * 3)) * twoPi;
    const startRot = currentRotation;
    const totalDelta = extraSpins + delta;
    const duration = 4600;
    const startTime = performance.now();
    let lastSliceIdx = -1;

    function findSliceUnderPointer(rot) {
      const pAngle = (twoPi - (((rot % twoPi) + twoPi) % twoPi)) % twoPi;
      for (let i = 0; i < slices.length; i++) {
        if (pAngle >= slices[i].start && pAngle < slices[i].end) return i;
      }
      return 0;
    }

    function animate(now) {
      if (session !== spinSessionId) return;
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 4.3);
      currentRotation = startRot + totalDelta * ease;

      const underIdx = findSliceUnderPointer(currentRotation);
      if (underIdx !== lastSliceIdx) {
        lastSliceIdx = underIdx;
        playTick(620 + (1 - t) * 260, 0.028, 'triangle', 0.055);
        if (wheelPointer) {
          wheelPointer.classList.remove('kick');
          void wheelPointer.offsetWidth;
          wheelPointer.classList.add('kick');
        }
      }

      drawWheelCanvas();
      if (t < 1) {
        activeSpinRaf = requestAnimationFrame(animate);
      } else {
        activeSpinRaf = null;
        currentRotation = ((currentRotation % twoPi) + twoPi) % twoPi;
        drawWheelCanvas();
        finishSpin(session, winner, winnerColor, winnerPct);
      }
    }
    activeSpinRaf = requestAnimationFrame(animate);
  }

  // Tryb 2: Skrzynka CS
  function runCsSpin(session, list, winnerIdx, winner, winnerColor, winnerPct) {
    const TOTAL_CARDS = 56;
    const WIN_POS = 45;

    const strip = [];
    for (let i = 0; i < TOTAL_CARDS; i++) {
      if (i === WIN_POS) {
        strip.push({ item: winner, idx: winnerIdx });
      } else {
        const rIdx = pickWeightedIndex(list);
        strip.push({ item: list[rIdx], idx: rIdx });
      }
    }

    csTrack.style.transform = 'translate3d(0px, 0, 0)';
    csTrack.innerHTML = strip.map((entry, i) => {
      const col = getItemRenderColor(entry.item, entry.idx);
      const pct = getItemChancePct(entry.item, list);
      return `
        <div class="wheel-cs-card" data-cs-pos="${i}" style="--card-col:${col};">
          <div class="wheel-cs-card-name">${Core.escapeHtml(entry.item.text)}</div>
          ${state.advWeights ? `<div class="wheel-cs-card-odds">${pct.toFixed(1)}%</div>` : ''}
          <div class="wheel-cs-card-bar"></div>
        </div>
      `;
    }).join('');

    const viewportW = modeViewCs.clientWidth || 480;
    const winCard = csTrack.querySelector(`[data-cs-pos="${WIN_POS}"]`);
    const cardW = winCard ? winCard.offsetWidth : 136;
    const winCenter = winCard ? (winCard.offsetLeft + cardW / 2) : (WIN_POS * 144 + 76);
    const jitter = (Math.random() - 0.5) * (cardW * 0.58);
    const targetX = Math.max(0, winCenter - viewportW / 2 + jitter);
    const stepSize = cardW + 8;

    const duration = 5000;
    const startTime = performance.now();
    let lastCardPassed = -1;

    function animate(now) {
      if (session !== spinSessionId) return;
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 4.4);
      const x = targetX * ease;
      csTrack.style.transform = `translate3d(${-x.toFixed(2)}px, 0, 0)`;

      const centerCard = Math.floor((x + viewportW / 2) / stepSize);
      if (centerCard !== lastCardPassed) {
        lastCardPassed = centerCard;
        playTick(820 - t * 180, 0.024, 'square', 0.036);
      }

      if (t < 1) {
        activeSpinRaf = requestAnimationFrame(animate);
      } else {
        activeSpinRaf = null;
        if (winCard) winCard.classList.add('is-winner');
        finishSpin(session, winner, winnerColor, winnerPct);
      }
    }
    activeSpinRaf = requestAnimationFrame(animate);
  }

  // Tryb 3: Bęben
  function runSlotSpin(session, list, winnerIdx, winner, winnerColor, winnerPct) {
    const TOTAL_ROWS = 48;
    const WIN_ROW = 40;

    const strip = [];
    for (let i = 0; i < TOTAL_ROWS; i++) {
      if (i === WIN_ROW) strip.push({ item: winner, idx: winnerIdx });
      else {
        const rIdx = Math.floor(Math.random() * list.length);
        strip.push({ item: list[rIdx], idx: rIdx });
      }
    }

    slotTrack.style.transform = 'translate3d(0, 0px, 0)';
    slotTrack.innerHTML = strip.map((entry, i) => {
      const col = getItemRenderColor(entry.item, entry.idx);
      return `
        <div class="wheel-slot-row" data-slot-pos="${i}" style="--row-col:${col};">
          <span class="wheel-slot-dot"></span>
          <span>${Core.escapeHtml(entry.item.text)}</span>
        </div>
      `;
    }).join('');

    const viewportH = modeViewSlot.clientHeight || 270;
    const winRow = slotTrack.querySelector(`[data-slot-pos="${WIN_ROW}"]`);
    const rowH = winRow ? winRow.offsetHeight : 54;
    const winCenterY = winRow ? (winRow.offsetTop + rowH / 2) : (WIN_ROW * 54 + 27);
    const targetY = Math.max(0, winCenterY - viewportH / 2);

    const duration = 4200;
    const startTime = performance.now();
    let lastRow = -1;

    function animate(now) {
      if (session !== spinSessionId) return;
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 4.1);
      const y = targetY * ease;
      slotTrack.style.transform = `translate3d(0, ${-y.toFixed(2)}px, 0)`;

      const curRow = Math.floor((y + viewportH / 2) / rowH);
      if (curRow !== lastRow) {
        lastRow = curRow;
        playTick(500 + (1 - t) * 200, 0.025, 'triangle', 0.045);
      }

      if (t < 1) {
        activeSpinRaf = requestAnimationFrame(animate);
      } else {
        activeSpinRaf = null;
        if (winRow) winRow.classList.add('is-winner');
        finishSpin(session, winner, winnerColor, winnerPct);
      }
    }
    activeSpinRaf = requestAnimationFrame(animate);
  }

  // Tryb 4: Siatka
  function runGridSpin(session, list, winnerIdx, winner, winnerColor, winnerPct) {
    renderGridArena(-1, -1);
    const tiles = gridArena.querySelectorAll('.wheel-grid-tile');
    const len = list.length;
    const totalHops = Math.max(22, len * 3 + Math.floor(Math.random() * len));
    const startIdx = (winnerIdx - (totalHops % len) + len) % len;
    let step = 0;

    function nextHop() {
      if (session !== spinSessionId) return;
      tiles.forEach((el) => el.classList.remove('is-lit', 'is-winner'));

      const curIdx = (startIdx + step) % len;
      if (step >= totalHops) {
        activeSpinTimer = null;
        if (tiles[winnerIdx]) tiles[winnerIdx].classList.add('is-winner');
        finishSpin(session, winner, winnerColor, winnerPct);
        return;
      }

      if (tiles[curIdx]) tiles[curIdx].classList.add('is-lit');
      const progress = step / totalHops;
      playTick(520 + (1 - progress) * 320, 0.028, 'sine', 0.05);

      step++;
      const delay = 42 + Math.pow(progress, 2.65) * 320;
      activeSpinTimer = setTimeout(nextHop, delay);
    }

    nextHop();
  }

  function finishSpin(session, winner, winnerColor, winnerPct) {
    if (session !== spinSessionId) return;

    wheelStage.classList.remove('rolling');
    wheelStage.classList.add('landed');

    lastWinnerText = winner.text;
    resultValue.textContent = winner.text;
    resultValue.style.borderColor = winnerColor;
    resultValue.style.boxShadow = `0 0 28px -10px ${winnerColor}`;
    resultMeta.textContent = state.advWeights
      ? `${Core.t('Szansa', 'Odds')}: ${winnerPct.toFixed(1)}%`
      : '';
    resultBanner.classList.add('show');

    const seasonKey = getActiveSeasonKey();
    playWinFanfare(state.themeSync ? seasonKey : '');
    triggerWinEffects(winnerColor);

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    state.history.unshift({ text: winner.text, color: winnerColor, time: timeStr });
    if (state.history.length > 20) state.history.pop();

    if (state.removePicked) {
      winner.removed = true;
    }

    persist();
    renderHistory();
    renderItemsList();
    setSpinningLock(false);

    if (pendingThemeRefresh) {
      pendingThemeRefresh = false;
      updateSeasonBadge();
      if (state.mode === 'wheel') drawWheelCanvas();
    }

    if (state.removePicked && (state.mode === 'wheel' || state.mode === 'grid')) {
      postWinTimer = setTimeout(() => {
        postWinTimer = null;
        if (!isSpinning && session === spinSessionId) {
          if (state.mode === 'wheel') drawWheelCanvas();
          else if (state.mode === 'grid') renderGridArena();
        }
      }, 950);
    }
  }

  // --- ZARZĄDZANIE POZYCJAMI ---
  function addItem(text, color, weight) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    state.items.push({
      id: 'wi_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      text: clean,
      color: /^#[0-9a-fA-F]{6}$/.test(color || '') ? color : BASE_PALETTE[state.items.length % BASE_PALETTE.length],
      weight: Math.max(0.01, Number(weight) || 1),
      removed: false
    });
    return true;
  }

  function updateRestoreBtn() {
    const removedCnt = state.items.filter((i) => i.removed).length;
    btnRestore.style.display = removedCnt > 0 ? 'inline-flex' : 'none';
    btnRestore.textContent = `${Core.t('Przywróć usunięte', 'Restore removed')} (${removedCnt})`;
  }

  function renderItemsList() {
    const activeList = getActiveItems();
    const total = state.items.length;
    itemsCountEl.textContent = `${activeList.length}/${total}`;
    updateRestoreBtn();

    if (!state.items.length) {
      itemsListEl.innerHTML = `<div class="empty-state">${Core.t('Brak pozycji. Dodaj wpisy powyżej lub zastosuj szablon.', 'No entries yet. Add items above or apply a template.')}</div>`;
      return;
    }

    itemsListEl.innerHTML = state.items.map((it) => {
      const pct = it.removed ? 0 : getItemChancePct(it, activeList);
      return `
        <div class="wheel-item-row ${it.removed ? 'is-removed' : ''}" data-item-id="${it.id}">
          <input type="color" class="wheel-color-inp" value="${it.color}" data-w-color="${it.id}" aria-label="${Core.t('Kolor', 'Color')}" ${isSpinning ? 'disabled' : ''} />
          <input type="text" class="input wheel-text-inp" value="${Core.escapeHtml(it.text)}" data-w-text="${it.id}" ${isSpinning ? 'disabled' : ''} />
          <div class="wheel-weight-wrap" style="display:${state.advWeights ? 'flex' : 'none'};">
            <input type="number" class="input wheel-weight-inp" min="0.01" max="9999" step="0.5" value="${it.weight}" data-w-weight="${it.id}" aria-label="${Core.t('Waga', 'Weight')}" ${isSpinning ? 'disabled' : ''} />
            <span class="wheel-pct-badge">${pct.toFixed(1)}%</span>
          </div>
          ${it.removed
            ? `<button type="button" class="btn btn-secondary btn-sm" data-w-revive="${it.id}" title="${Core.t('Przywróć', 'Restore')}" ${isSpinning ? 'disabled' : ''}>↺</button>`
            : ''}
          <button type="button" class="icon-x" data-w-del="${it.id}" title="${Core.t('Usuń', 'Delete')}" ${isSpinning ? 'disabled' : ''}>×</button>
        </div>
      `;
    }).join('');

    itemsListEl.querySelectorAll('[data-w-color]').forEach((el) => {
      el.addEventListener('input', () => {
        if (isSpinning) return;
        const it = state.items.find((x) => x.id === el.dataset.wColor);
        if (!it) return;
        it.color = el.value;
        if (state.themeSync) {
          state.themeSync = false;
          chkThemeSync.checked = false;
          updateSeasonBadge();
          Core.showToast(Core.t('Włączono własne kolory pozycji.', 'Custom entry colors enabled.'));
        }
        persist();
        renderAllVisuals(true);
      });
    });

    itemsListEl.querySelectorAll('[data-w-text]').forEach((el) => {
      el.addEventListener('input', () => {
        if (isSpinning) return;
        const it = state.items.find((x) => x.id === el.dataset.wText);
        if (!it) return;
        it.text = el.value;
        persist();
        renderAllVisuals(true);
      });
    });

    itemsListEl.querySelectorAll('[data-w-weight]').forEach((el) => {
      el.addEventListener('input', () => {
        if (isSpinning) return;
        const it = state.items.find((x) => x.id === el.dataset.wWeight);
        if (!it) return;
        it.weight = Math.max(0.01, parseFloat(String(el.value).replace(',', '.')) || 1);
        persist();
        const act = getActiveItems();
        itemsListEl.querySelectorAll('.wheel-item-row').forEach((row) => {
          const itemObj = state.items.find((x) => x.id === row.dataset.itemId);
          const badge = row.querySelector('.wheel-pct-badge');
          if (itemObj && badge) {
            badge.textContent = (itemObj.removed ? 0 : getItemChancePct(itemObj, act)).toFixed(1) + '%';
          }
        });
        renderAllVisuals(true);
      });
    });

    itemsListEl.querySelectorAll('[data-w-revive]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isSpinning) return;
        const it = state.items.find((x) => x.id === btn.dataset.wRevive);
        if (!it) return;
        it.removed = false;
        persist();
        renderItemsList();
        renderAllVisuals(true);
      });
    });

    itemsListEl.querySelectorAll('[data-w-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isSpinning) return;
        state.items = state.items.filter((x) => x.id !== btn.dataset.wDel);
        persist();
        renderItemsList();
        renderAllVisuals(true);
      });
    });
  }

  function renderHistory() {
    if (!state.history.length) {
      historyListEl.innerHTML = `<div class="empty-state">${Core.t('Brak zapisanych wyników.', 'No results recorded yet.')}</div>`;
      return;
    }
    historyListEl.innerHTML = state.history.map((h) => `
      <div class="history-item">
        <span style="display:inline-flex;align-items:center;gap:8px;min-width:0;">
          <span style="width:9px;height:9px;border-radius:50%;background:${h.color};display:inline-block;flex-shrink:0;"></span>
          <b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${Core.escapeHtml(h.text)}</b>
        </span>
        <span style="font-size:0.74rem;color:var(--text-muted);flex-shrink:0;">${Core.escapeHtml(h.time)}</span>
      </div>
    `).join('');
  }

  // --- EKSPORT / IMPORT (.TXT I KOD TEKSTOWY) ---
  function serializeWheelCode() {
    const lines = [
      'MECEPY-WHEEL-V1',
      `MODE: ${state.mode}`,
      `REMOVE: ${state.removePicked ? 1 : 0}`,
      `THEME_SYNC: ${state.themeSync ? 1 : 0}`,
      `WEIGHTS: ${state.advWeights ? 1 : 0}`,
      `PROP_SLICES: ${state.propSlices ? 1 : 0}`,
      '---'
    ];
    state.items.forEach((it) => {
      const safeName = String(it.text || '').replace(/\|/g, '/').replace(/\r?\n/g, ' ').trim();
      if (!safeName) return;
      lines.push(`${safeName} | ${it.color} | ${it.weight}${it.removed ? ' | REMOVED' : ''}`);
    });
    return lines.join('\n');
  }

  function importWheelCode(rawText) {
    if (isSpinning) return false;
    const text = String(rawText || '').trim();
    if (!text) {
      Core.showToast(Core.t('Wklej kod konfiguracji lub listę pozycji.', 'Paste configuration code or an entry list.'));
      return false;
    }

    if (text.startsWith('{') || text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text);
        const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.items) ? parsed.items : null);
        if (arr && arr.length) {
          state.items = arr.map((it, idx) => ({
            id: 'wi_' + Date.now() + '_' + idx,
            text: typeof it === 'string' ? it : String(it.text || it.name || `#${idx + 1}`),
            color: (it && /^#[0-9a-fA-F]{6}$/.test(it.color || '')) ? it.color : BASE_PALETTE[idx % BASE_PALETTE.length],
            weight: (it && Number(it.weight) > 0) ? Number(it.weight) : 1,
            removed: Boolean(it && it.removed)
          }));
          if (parsed.mode && ['wheel', 'cs', 'slot', 'grid'].includes(parsed.mode)) state.mode = parsed.mode;
          syncControlsFromState();
          persist();
          renderItemsList();
          renderAllVisuals(true);
          Core.showToast(Core.t(`Wczytano konfigurację (${state.items.length}).`, `Configuration loaded (${state.items.length}).`));
          return true;
        }
      } catch (e) {}
    }

    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const hasHeader = lines[0] === 'MECEPY-WHEEL-V1';
    let itemLines = lines;

    if (hasHeader) {
      const sepIdx = lines.indexOf('---');
      const metaLines = sepIdx !== -1 ? lines.slice(1, sepIdx) : [];
      itemLines = sepIdx !== -1 ? lines.slice(sepIdx + 1) : lines.slice(1);

      metaLines.forEach((ml) => {
        const [k, v] = ml.split(':').map((s) => s.trim());
        if (k === 'MODE' && ['wheel', 'cs', 'slot', 'grid'].includes(v)) state.mode = v;
        if (k === 'REMOVE') state.removePicked = v === '1';
        if (k === 'THEME_SYNC') state.themeSync = v === '1';
        if (k === 'WEIGHTS') state.advWeights = v === '1';
        if (k === 'PROP_SLICES') state.propSlices = v === '1';
      });
    }

    const loaded = [];
    itemLines.forEach((line, idx) => {
      if (line.startsWith('#') || line === '---') return;
      const parts = line.split('|').map((s) => s.trim());
      const name = parts[0];
      if (!name) return;
      const col = parts[1] && /^#[0-9a-fA-F]{6}$/.test(parts[1]) ? parts[1] : BASE_PALETTE[idx % BASE_PALETTE.length];
      const w = parts[2] && !isNaN(parseFloat(parts[2])) ? Math.max(0.01, parseFloat(parts[2])) : 1;
      const rem = parts[3] === 'REMOVED';
      loaded.push({
        id: 'wi_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
        text: name,
        color: col,
        weight: w,
        removed: rem
      });
    });

    if (!loaded.length) {
      Core.showToast(Core.t('Nie znaleziono pozycji w podanym tekście.', 'No valid entries found.'));
      return false;
    }

    state.items = loaded;
    syncControlsFromState();
    persist();
    renderItemsList();
    renderAllVisuals(true);
    Core.showToast(Core.t(`Wczytano konfigurację (${loaded.length}).`, `Configuration loaded (${loaded.length}).`));
    return true;
  }

  // --- SYNCHRONIZACJA UI I MOTYWÓW ---
  function updateSeasonBadge() {
    const prof = getActiveSeasonProfile();
    const key = getActiveSeasonKey();
    wheelStage.dataset.wheelTheme = (prof && key) ? key : '';

    if (prof) {
      wheelThemeBadge.style.display = 'inline-flex';
      wheelThemeBadge.textContent = Core.getLang() === 'en' ? prof.labelEN : prof.labelPL;
      wheelThemeBadge.style.borderColor = prof.hubBorder;
      wheelThemeBadge.style.color = prof.pointer;
    } else {
      wheelThemeBadge.style.display = 'none';
    }
  }

  function renderAllVisuals(resetIdleTracks) {
    if (isSpinning) return;
    updateSeasonBadge();
    modeViewWheel.style.display = state.mode === 'wheel' ? 'flex' : 'none';
    modeViewCs.style.display = state.mode === 'cs' ? 'block' : 'none';
    modeViewSlot.style.display = state.mode === 'slot' ? 'block' : 'none';
    modeViewGrid.style.display = state.mode === 'grid' ? 'block' : 'none';

    if (state.mode === 'wheel') drawWheelCanvas();
    else if (state.mode === 'cs' && resetIdleTracks) renderCsIdle();
    else if (state.mode === 'slot' && resetIdleTracks) renderSlotIdle();
    else if (state.mode === 'grid') renderGridArena();
  }

  function syncControlsFromState() {
    chkRemove.checked = state.removePicked;
    chkThemeSync.checked = state.themeSync;
    chkSound.checked = state.sound;
    chkAdvWeights.checked = state.advWeights;
    chkPropSlices.checked = state.propSlices;
    advWeightsBox.style.display = state.advWeights ? 'flex' : 'none';
    inpNewWeight.style.display = state.advWeights ? 'block' : 'none';

    modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.wheelMode === state.mode));
    renderPresetOptions();
  }

  function renderPresetOptions() {
    const prev = presetSelect.value || 'food';
    presetSelect.innerHTML = Object.entries(PRESETS).map(([k, pr]) =>
      `<option value="${k}">${Core.escapeHtml(Core.getLang() === 'en' ? pr.en : pr.pl)}</option>`
    ).join('');
    if (PRESETS[prev]) presetSelect.value = prev;
  }

  // --- ZDARZENIA ---
  btnSpin.addEventListener('click', spin);
  if (wheelCenterBtn) wheelCenterBtn.addEventListener('click', spin);

  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (!section.classList.contains('active') || isSpinning) return;
    if (e.target && e.target.closest('input, textarea, select, button, a, summary, [contenteditable]')) return;
    e.preventDefault();
    spin();
  });

  btnShuffle.addEventListener('click', () => {
    if (isSpinning) return;
    clearPendingSpinJobs();
    for (let i = state.items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.items[i], state.items[j]] = [state.items[j], state.items[i]];
    }
    persist();
    renderItemsList();
    renderAllVisuals(true);
    Core.showToast(Core.t('Przetasowano pozycje.', 'Entries shuffled.'));
  });

  btnRestore.addEventListener('click', () => {
    if (isSpinning) return;
    clearPendingSpinJobs();
    state.items.forEach((it) => { it.removed = false; });
    persist();
    renderItemsList();
    renderAllVisuals(true);
    Core.showToast(Core.t('Przywrócono usunięte pozycje.', 'Removed entries restored.'));
  });

  btnImportPeople.addEventListener('click', () => {
    if (isSpinning) return;
    const people = Core.getPeople();
    if (!people.length) {
      Core.showToast(Core.t('Lista uczestników jest pusta.', 'Participant list is empty.'));
      return;
    }
    clearPendingSpinJobs();
    state.items = people.map((p, idx) => ({
      id: 'wi_' + Date.now() + '_' + idx,
      text: p.name,
      color: BASE_PALETTE[idx % BASE_PALETTE.length],
      weight: 1,
      removed: false
    }));
    resultBanner.classList.remove('show');
    persist();
    renderItemsList();
    renderAllVisuals(true);
    Core.showToast(Core.t(`Zaimportowano uczestników: ${people.length}.`, `Imported participants: ${people.length}.`));
  });

  btnCopyWinner.addEventListener('click', () => {
    if (lastWinnerText) Core.copyText(lastWinnerText);
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isSpinning) return;
      clearPendingSpinJobs();
      stopFxEffects();
      state.mode = btn.dataset.wheelMode;
      modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      wheelStage.classList.remove('landed', 'rolling');
      resultBanner.classList.remove('show');
      persist();
      renderAllVisuals(true);
    });
  });

  btnLoadPreset.addEventListener('click', () => {
    if (isSpinning) return;
    clearPendingSpinJobs();
    stopFxEffects();
    const key = presetSelect.value;
    const pr = PRESETS[key];
    if (!pr) return;
    state.items = buildPresetItems(pr);
    if (pr.mode) state.mode = pr.mode;
    if (typeof pr.advWeights === 'boolean') state.advWeights = pr.advWeights;
    wheelStage.classList.remove('landed', 'rolling');
    resultBanner.classList.remove('show');
    syncControlsFromState();
    persist();
    renderItemsList();
    renderAllVisuals(true);
    Core.showToast(Core.t(`Zastosowano szablon: ${pr.pl}.`, `Applied template: ${pr.en}.`));
  });

  chkRemove.addEventListener('change', () => {
    if (isSpinning) { chkRemove.checked = state.removePicked; return; }
    state.removePicked = chkRemove.checked;
    persist();
  });
  chkSound.addEventListener('change', () => { state.sound = chkSound.checked; persist(); });
  chkThemeSync.addEventListener('change', () => {
    if (isSpinning) { chkThemeSync.checked = state.themeSync; return; }
    state.themeSync = chkThemeSync.checked;
    persist();
    renderAllVisuals(true);
  });
  chkAdvWeights.addEventListener('change', () => {
    if (isSpinning) { chkAdvWeights.checked = state.advWeights; return; }
    state.advWeights = chkAdvWeights.checked;
    advWeightsBox.style.display = state.advWeights ? 'flex' : 'none';
    inpNewWeight.style.display = state.advWeights ? 'block' : 'none';
    persist();
    renderItemsList();
    renderAllVisuals(true);
  });
  chkPropSlices.addEventListener('change', () => {
    if (isSpinning) { chkPropSlices.checked = state.propSlices; return; }
    state.propSlices = chkPropSlices.checked;
    persist();
    renderAllVisuals(false);
  });

  function handleAddSingle() {
    if (isSpinning) return;
    if (addItem(inpNewText.value, inpNewColor.value, inpNewWeight.value)) {
      inpNewText.value = '';
      inpNewWeight.value = '1';
      inpNewColor.value = BASE_PALETTE[state.items.length % BASE_PALETTE.length];
      inpNewText.focus();
      persist();
      renderItemsList();
      renderAllVisuals(true);
    }
  }

  btnAddItem.addEventListener('click', handleAddSingle);
  inpNewText.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleAddSingle(); });

  btnToggleBulk.addEventListener('click', () => {
    if (isSpinning) return;
    bulkBox.style.display = bulkBox.style.display === 'none' ? 'flex' : 'none';
  });

  btnBulkAdd.addEventListener('click', () => {
    if (isSpinning) return;
    const lines = bulkText.value.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
    let added = 0;
    lines.forEach((line) => { if (addItem(line)) added++; });
    if (added > 0) {
      bulkText.value = '';
      bulkBox.style.display = 'none';
      persist();
      renderItemsList();
      renderAllVisuals(true);
      Core.showToast(Core.t(`Dodano pozycji: ${added}.`, `Added entries: ${added}.`));
    }
  });

  btnClearItems.addEventListener('click', () => {
    if (isSpinning || !state.items.length) return;
    clearPendingSpinJobs();
    state.items = [];
    resultBanner.classList.remove('show');
    persist();
    renderItemsList();
    renderAllVisuals(true);
    Core.showToast(Core.t('Wyczyszczono listę pozycji.', 'Entries cleared.'));
  });

  btnRandomColors.addEventListener('click', () => {
    if (isSpinning) return;
    state.items.forEach((it) => {
      it.color = BASE_PALETTE[Math.floor(Math.random() * BASE_PALETTE.length)];
    });
    if (state.themeSync) {
      state.themeSync = false;
      chkThemeSync.checked = false;
    }
    persist();
    renderItemsList();
    renderAllVisuals(true);
    Core.showToast(Core.t('Zaktualizowano kolory pozycji.', 'Entry colors randomized.'));
  });

  // Eksport i import .txt / kod
  btnExportTxt.addEventListener('click', () => {
    if (isSpinning) return;
    const code = serializeWheelCode();
    txtCodeArea.value = code;
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kolo-fortuny-mecepy.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    Core.showToast(Core.t('Zapisano plik konfiguracyjny.', 'Configuration file downloaded.'));
  });

  btnImportTxt.addEventListener('click', () => { if (!isSpinning) inpFileTxt.click(); });
  inpFileTxt.addEventListener('change', () => {
    if (isSpinning) return;
    const file = inpFileTxt.files && inpFileTxt.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      txtCodeArea.value = String(reader.result || '');
      importWheelCode(txtCodeArea.value);
      inpFileTxt.value = '';
    };
    reader.readAsText(file, 'UTF-8');
  });

  btnCopyCode.addEventListener('click', () => {
    const code = serializeWheelCode();
    txtCodeArea.value = code;
    Core.copyText(code);
  });

  btnApplyCode.addEventListener('click', () => {
    importWheelCode(txtCodeArea.value);
  });

  btnClearHistory.addEventListener('click', () => {
    state.history = [];
    persist();
    renderHistory();
  });

  // Migotanie lampek na obręczy
  setInterval(() => {
    if (!section.classList.contains('active') || state.mode !== 'wheel' || isSpinning) return;
    const prof = getActiveSeasonProfile();
    if (prof && (prof.key === 'swieta' || prof.key === 'sylwester' || prof.key === 'styl-cyberpunk')) {
      rimLightPhase = (rimLightPhase + 1) % 6;
      drawWheelCanvas();
    }
  }, 650);

  // Bezpieczne obserwowanie zmian motywu (odkładane na koniec losowania)
  const themeObserver = new MutationObserver(() => {
    const nowKey = getActiveSeasonKey() + '|' + document.documentElement.style.getPropertyValue('--season-accent');
    if (nowKey !== lastThemeKey) {
      lastThemeKey = nowKey;
      if (isSpinning) {
        pendingThemeRefresh = true;
      } else {
        renderAllVisuals(true);
      }
    }
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-season', 'data-season-fx', 'style']
  });

  // Obsługa przełączania zakładek w lewym menu
  document.querySelectorAll('.tool-nav-btn[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tool === 'wheel') {
        setTimeout(() => {
          resizeFxCanvas();
          if (!isSpinning) renderAllVisuals(true);
        }, 30);
      } else {
        abortSpin();
        stopFxEffects();
      }
    });
  });

  if (window.ResizeObserver && wheelStage) {
    new ResizeObserver(() => {
      if (!section.classList.contains('active')) return;
      resizeFxCanvas();
      if (state.mode === 'wheel' && !isSpinning) drawWheelCanvas();
    }).observe(wheelStage);
  }

  Core.onLangChange(() => {
    renderPresetOptions();
    renderItemsList();
    renderHistory();
    updateSeasonBadge();
  });

  // --- INICJALIZACJA ---
  loadPersisted();
  syncControlsFromState();
  inpNewColor.value = BASE_PALETTE[state.items.length % BASE_PALETTE.length];
  renderItemsList();
  renderHistory();
  setTimeout(() => renderAllVisuals(true), 80);
});
