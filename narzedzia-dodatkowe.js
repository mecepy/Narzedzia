document.addEventListener('DOMContentLoaded', () => {
  const Core = window.MecepyCore;

  // =========================================================================
  // 8. GENERATOR HASEŁ
  // =========================================================================
  (function initPasswordTool() {
    const lenRange = document.getElementById('passLength');
    const lenVal = document.getElementById('passLengthVal');
    const upperChk = document.getElementById('passUpper');
    const lowerChk = document.getElementById('passLower');
    const digitsChk = document.getElementById('passDigits');
    const symbolsChk = document.getElementById('passSymbols');
    const noAmbigChk = document.getElementById('passNoAmbig');
    const genBtn = document.getElementById('btnGenPass');
    const gen5Btn = document.getElementById('btnGenPass5');
    const copyBtn = document.getElementById('btnCopyPass');
    const outEl = document.getElementById('passOutput');
    const multiEl = document.getElementById('passMultiList');
    const strengthFill = document.getElementById('passStrengthFill');
    const strengthLabel = document.getElementById('passStrengthLabel');

    let currentPassword = '';

    function randIdx(max) {
      const arr = new Uint32Array(1);
      const limit = Math.floor(0xFFFFFFFF / max) * max;
      let v;
      do {
        crypto.getRandomValues(arr);
        v = arr[0];
      } while (v >= limit);
      return v % max;
    }

    function buildPassword() {
      let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      let lower = 'abcdefghijklmnopqrstuvwxyz';
      let digits = '0123456789';
      const symbols = '!@#$%^&*()-_=+[]{}?';

      if (noAmbigChk.checked) {
        upper = upper.replace(/[OI]/g, '');
        lower = lower.replace(/[l]/g, '');
        digits = digits.replace(/[01]/g, '');
      }

      const pools = [];
      if (upperChk.checked) pools.push(upper);
      if (lowerChk.checked) pools.push(lower);
      if (digitsChk.checked) pools.push(digits);
      if (symbolsChk.checked) pools.push(symbols);

      if (!pools.length) {
        lowerChk.checked = true;
        pools.push(lower);
      }

      const length = parseInt(lenRange.value, 10) || 16;
      const allChars = pools.join('');
      const chars = [];

      // Gwarancja min. 1 znaku z każdej zaznaczonej grupy
      pools.forEach((pool) => {
        if (chars.length < length) chars.push(pool[randIdx(pool.length)]);
      });
      while (chars.length < length) {
        chars.push(allChars[randIdx(allChars.length)]);
      }

      // Tasowanie Fisher-Yates
      for (let i = chars.length - 1; i > 0; i--) {
        const j = randIdx(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }

      const entropy = Math.round(length * Math.log2(allChars.length));
      return { pwd: chars.join(''), entropy };
    }

    function updateStrength(entropy) {
      let pct = Math.min(100, Math.round((entropy / 110) * 100));
      let color = '#f87171';
      let txt = Core.t('Słabe', 'Weak');

      if (entropy >= 85) {
        color = '#34d399';
        txt = Core.t('Bardzo mocne', 'Very strong');
      } else if (entropy >= 62) {
        color = '#60a5fa';
        txt = Core.t('Mocne', 'Strong');
      } else if (entropy >= 45) {
        color = '#fbbf24';
        txt = Core.t('Średnie', 'Fair');
      }

      strengthFill.style.width = pct + '%';
      strengthFill.style.background = color;
      strengthLabel.textContent = `${txt} (~${entropy} bit)`;
    }

    function generateSingle() {
      const { pwd, entropy } = buildPassword();
      currentPassword = pwd;
      outEl.textContent = pwd;
      multiEl.innerHTML = '';
      updateStrength(entropy);
    }

    function generateFive() {
      const items = Array.from({ length: 5 }, () => buildPassword());
      currentPassword = items[0].pwd;
      outEl.textContent = items[0].pwd;
      updateStrength(items[0].entropy);

      multiEl.innerHTML = items.map((it) => `
        <div class="history-item">
          <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all;">${Core.escapeHtml(it.pwd)}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-pwd="${Core.escapeHtml(it.pwd)}">${Core.t('Kopiuj', 'Copy')}</button>
        </div>
      `).join('');

      multiEl.querySelectorAll('[data-copy-pwd]').forEach((btn) => {
        btn.addEventListener('click', () => Core.copyText(btn.dataset.copyPwd));
      });
    }

    lenRange.addEventListener('input', () => {
      lenVal.textContent = lenRange.value;
      generateSingle();
    });
    [upperChk, lowerChk, digitsChk, symbolsChk, noAmbigChk].forEach((c) => c.addEventListener('change', generateSingle));
    genBtn.addEventListener('click', generateSingle);
    gen5Btn.addEventListener('click', generateFive);
    copyBtn.addEventListener('click', () => Core.copyText(currentPassword));

    Core.onLangChange(generateSingle);
    generateSingle();
  })();

  // =========================================================================
  // 9. SZYBKI DECYDENT (Tak / Nie + Wybór z listy)
  // =========================================================================
  (function initDeciderTool() {
    const tabBtns = document.querySelectorAll('[data-dec-tab]');
    const ynPane = document.getElementById('decYnPane');
    const listPane = document.getElementById('decListPane');

    // Tryb Tak / Nie
    const ynQuestion = document.getElementById('decQuestion');
    const ynBtn = document.getElementById('btnDecYn');
    const ynStage = document.getElementById('decYnStage');
    const ynResult = document.getElementById('decYnResult');
    const ynSub = document.getElementById('decYnSub');

    ynBtn.addEventListener('click', () => {
      ynStage.classList.remove('landed');
      ynStage.classList.add('rolling');
      ynBtn.disabled = true;

      let ticks = 0;
      const iv = setInterval(() => {
        ynResult.textContent = ticks % 2 === 0 ? Core.t('TAK', 'YES') : Core.t('NIE', 'NO');
        ticks++;
        if (ticks >= 10) {
          clearInterval(iv);
          const yes = Math.random() < 0.5;
          ynStage.classList.remove('rolling');
          ynStage.classList.add('landed');
          ynResult.innerHTML = `<span class="num-pill pop" style="border-color:${yes ? 'var(--ok)' : 'var(--danger)'};color:${yes ? 'var(--ok)' : 'var(--danger)'};">${yes ? Core.t('TAK', 'YES') : Core.t('NIE', 'NO')}</span>`;
          ynSub.textContent = ynQuestion.value.trim() ? `„${ynQuestion.value.trim()}”` : '';
          ynBtn.disabled = false;
        }
      }, 65);
    });

    // Tryb Wybór z listy
    const optInp = document.getElementById('decOptionInput');
    const optAddBtn = document.getElementById('btnDecAddOpt');
    const optListEl = document.getElementById('decOptionsList');
    const optRemoveChk = document.getElementById('decRemovePicked');
    const optPickBtn = document.getElementById('btnDecPickOpt');
    const optClearBtn = document.getElementById('btnDecClearOpt');
    const optStage = document.getElementById('decListStage');
    const optResult = document.getElementById('decListResult');
    const presetBtns = document.querySelectorAll('[data-dec-preset]');

    let options = [Core.t('Pizza', 'Pizza'), Core.t('Kebab', 'Kebab'), Core.t('Burger', 'Burger')];

    function renderOptions() {
      if (!options.length) {
        optListEl.innerHTML = `<div style="font-size:0.82rem;color:var(--text-muted);">${Core.t('Dodaj przynajmniej 2 opcje powyżej.', 'Add at least 2 options above.')}</div>`;
        return;
      }
      optListEl.innerHTML = options.map((o, idx) => `
        <span class="check-chip" style="cursor:default;">
          <span>${Core.escapeHtml(o)}</span>
          <button type="button" class="icon-x" data-del-opt="${idx}">×</button>
        </span>
      `).join('');

      optListEl.querySelectorAll('[data-del-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          options.splice(Number(btn.dataset.delOpt), 1);
          renderOptions();
        });
      });
    }

    function addOption() {
      const val = optInp.value.trim();
      if (!val) return;
      options.push(val);
      optInp.value = '';
      optInp.focus();
      renderOptions();
    }

    optAddBtn.addEventListener('click', addOption);
    optInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') addOption(); });

    optClearBtn.addEventListener('click', () => {
      options = [];
      optResult.textContent = '—';
      renderOptions();
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.decPreset;
        if (key === 'food') options = Core.getLang() === 'en' ? ['Pizza', 'Kebab', 'Burgers', 'Sushi', 'Pasta'] : ['Pizza', 'Kebab', 'Burgery', 'Sushi', 'Makaron'];
        if (key === 'night') options = Core.getLang() === 'en' ? ['Card Game', 'Movie', 'Board Games', 'Music & Chill', 'Walk'] : ['Karcianka', 'Film', 'Planszówki', 'Muzyka i luz', 'Wyjście na miasto'];
        renderOptions();
      });
    });

    optPickBtn.addEventListener('click', () => {
      if (options.length < 2) {
        Core.showToast(Core.t('Dodaj przynajmniej 2 opcje do wyboru.', 'Add at least 2 options to choose from.'));
        return;
      }

      optStage.classList.remove('landed');
      optStage.classList.add('rolling');
      optPickBtn.disabled = true;

      const winnerIdx = Math.floor(Math.random() * options.length);
      const winnerText = options[winnerIdx];
      let ticks = 0;

      const iv = setInterval(() => {
        optResult.innerHTML = `<span class="num-pill rolling" style="font-size:1.2rem;">${Core.escapeHtml(options[Math.floor(Math.random() * options.length)])}</span>`;
        ticks++;
        if (ticks >= 12) {
          clearInterval(iv);
          optStage.classList.remove('rolling');
          optStage.classList.add('landed');
          optResult.innerHTML = `<span class="num-pill pop" style="font-size:1.3rem;">${Core.escapeHtml(winnerText)}</span>`;
          if (optRemoveChk.checked) {
            options.splice(winnerIdx, 1);
            renderOptions();
          }
          optPickBtn.disabled = false;
        }
      }, 75);
    });

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.decTab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        ynPane.style.display = mode === 'yn' ? 'flex' : 'none';
        listPane.style.display = mode === 'list' ? 'flex' : 'none';
      });
    });

    renderOptions();
  })();
});
