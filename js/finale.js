(function() {
  const STORAGE_OPEN = 'divine_finale_open';
  const STORAGE_FINAL_NAME = 'divine_final_name';

  let finaleOpen = false;
  let finalName = '';

  try {
    finaleOpen = localStorage.getItem(STORAGE_OPEN) === '1';
    finalName = localStorage.getItem(STORAGE_FINAL_NAME) || '';
  } catch (e) {}

  function save() {
    try {
      localStorage.setItem(STORAGE_OPEN, finaleOpen ? '1' : '0');
      if (finalName) localStorage.setItem(STORAGE_FINAL_NAME, finalName);
    } catch (e) {}
  }

  function checkCondition() {
    if (finaleOpen) return true;

    let ok = false;

    if (window.Life) {
      const collected = window.Life._collected().length;
      const total = window.Life._total;
      if (total > 0 && collected >= total) ok = true;
    }

    if (!ok && window.Achievements && window.Achievements.ACHIEVEMENTS) {
      const list = window.Achievements.ACHIEVEMENTS;
      const unlocked = list.filter(a => window.Achievements.isUnlocked(a.id)).length;
      if (unlocked >= 12) ok = true;
    }

    if (!ok) {
      try {
        if (localStorage.getItem('divine_confessed_once') === '1') ok = true;
      } catch (e) {}
    }

    if (ok) {
      finaleOpen = true;
      save();
      showHook();
      if (window.FooterLine) window.FooterLine.refresh();
    }
    return ok;
  }

  function showHook() {
    const footer = document.getElementById('footerLine');
    if (!footer) return;
    if (!finaleOpen) return;
    if (finalName) return;

    footer.innerHTML = '';
    const btn = document.createElement('button');
    btn.className = 'finale-hook';
    btn.type = 'button';
    btn.textContent = 'Машина собрана. Осталось назвать имя.';
    btn.addEventListener('click', openRegistry);
    footer.appendChild(btn);
    footer.style.pointerEvents = 'auto';
  }

  function openRegistry() {
    const modal = document.getElementById('finaleModal');
    if (!modal) return;
    renderRegistry();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeRegistry() {
    const modal = document.getElementById('finaleModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function renderRegistry() {
    const listEl = document.getElementById('finaleList');
    const emptyEl = document.getElementById('finaleEmpty');
    const input = document.getElementById('finaleNameInput');
    if (!listEl) return;

    const names = window.NamesRegistry ? window.NamesRegistry.getAll() : [];
    listEl.innerHTML = '';
    if (emptyEl) emptyEl.style.display = names.length === 0 ? 'block' : 'none';

    names.forEach(n => {
      const li = document.createElement('li');
      li.className = 'finale-name';
      li.textContent = n;
      listEl.appendChild(li);
    });

    if (input) input.value = '';
  }

  function submitFinalName() {
    const input = document.getElementById('finaleNameInput');
    const err = document.getElementById('finaleError');
    if (!input) return;

    const name = input.value.trim();
    if (!name) {
      if (err) err.textContent = 'Назови имя.';
      if (window.SFX) window.SFX.error();
      return;
    }
    if (err) err.textContent = '';

    if (window.NamesRegistry) window.NamesRegistry.add(name);

    finalName = name;
    save();

    applyFinalName(name);
    renderRegistry();
    if (window.SFX) window.SFX.success();

    setTimeout(() => {
      closeRegistry();
      const footer = document.getElementById('footerLine');
      if (footer) {
        footer.innerHTML = '';
        footer.style.pointerEvents = 'none';
      }
    }, 600);
  }

  function applyFinalName(name) {
    // Подпись под свечой
    const candleStatus = document.getElementById('candleStatus');
    if (candleStatus) {
      // Убираем предыдущее имя, если было
      const raw = candleStatus.textContent || '';
      const base = raw.replace(/\s*·\s*[^·]+$/, '');
      candleStatus.textContent = `${base} · ${name}`;
    }

    // Бегущие строки — дописываем имя через MutationObserver
    function patchMarquee(el) {
      if (!el) return;
      if (el.dataset.finalPatched === '1') return;
      el.dataset.finalPatched = '1';
      const obs = new MutationObserver(() => {
        if (el.textContent && !el.textContent.endsWith(name)) {
          el.textContent = el.textContent + ` … ${name}`;
        }
      });
      obs.observe(el, { childList: true, characterData: true, subtree: true });
    }

    const marqueeText = document.getElementById('marqueeText');
    if (marqueeText) patchMarquee(marqueeText);

    const confMarqueeText = document.getElementById('confMarqueeText');
    if (confMarqueeText) patchMarquee(confMarqueeText);

    if (window.FooterLine && window.FooterLine.refresh) {
      window.FooterLine.refresh();
    }
  }

  function init() {
    if (finalName) {
      applyFinalName(finalName);
    }

    checkCondition();

    const modal = document.getElementById('finaleModal');
    const close = document.getElementById('finaleClose');
    const backdrop = document.getElementById('finaleBackdrop');
    const submit = document.getElementById('finaleSubmit');
    const input = document.getElementById('finaleNameInput');

    if (close) close.addEventListener('click', closeRegistry);
    if (backdrop) backdrop.addEventListener('click', closeRegistry);
    if (submit) submit.addEventListener('click', submitFinalName);
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); submitFinalName(); }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeRegistry();
    });

    setInterval(() => {
      if (!finaleOpen) checkCondition();
      else if (!finalName) showHook();
    }, 5000);
  }

  window.Finale = {
    check: checkCondition,
    openRegistry,
    closeRegistry,
    _check: checkCondition,
    _applyName: applyFinalName,
    _isOpen: () => finaleOpen,
    _finalName: () => finalName
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();