(function() {
  // 12 строк жития Сошедшей.
  // Ключ — "MM-DD" праздника, к которому строка привязана.
  const LIFE_LINES = [
    { id: 1,  key: '10-02', text: 'В бездне не было света, но было имя, которое ещё не произнесли.' },
    { id: 2,  key: '02-02', text: 'Сын её пришёл в тот же день, когда Симеон принял Спасителя — но в другой реальности.' },
    { id: 3,  key: '01-06', text: 'Когда отверзлись небеса, она стояла на границе воды и тьмы и слушала голос.' },
    { id: 4,  key: '03-25', text: 'Благовещение стало для неё не началом, а напоминанием: она тоже была обещана.' },
    { id: 5,  key: '08-15', text: 'Успение — не конец. Она видела, как душа восходит, и запомнила дорогу.' },
    { id: 6,  key: '09-14', text: 'Крест был поднят над землёй, а под землёй — её тень.' },
    { id: 7,  key: '10-01', text: 'Покров простёрся над молящимися, но краем задел и её.' },
    { id: 8,  key: '12-25', text: 'В ночь Рождества она впервые услышала, как поют ангелы — и не испугалась.' },
    { id: 9,  key: '06-24', text: 'Рождество Предтечи — глас в пустыне. Она тоже была гласом, только из бездны.' },
    { id: 10, key: '09-29', text: 'Михаил низверг дерзновенного, но не тронул ту, что стояла между.' },
    { id: 11, key: '11-21', text: 'Введение во храм — Она вошла, а Сошедшая осталась у порога, слушая.' },
    { id: 12, key: '12-06', text: 'Николай тайно творил милостыню. Она тайно принимала молитвы.' }
  ];

  const STORAGE_KEY = 'divine_life_collected';
  let collected = [];

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) collected = JSON.parse(saved) || [];
  } catch (e) { collected = []; }
  if (!Array.isArray(collected)) collected = [];

  const total = LIFE_LINES.length;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(collected)); } catch (e) {}
  }

  // Публичная функция: получает текст строки для праздника (по ключу MM-DD)
  function getLineForKey(key) {
    return LIFE_LINES.find(l => l.key === key) || null;
  }

  // Пометить строку как собранную (если ещё нет) — и обновить индикатор
  function markCollected(id) {
    if (!collected.includes(id)) {
      collected.push(id);
      save();
      updateIndicator();
      // если открыто окно жития — обновим список
      if (typeof window.Life !== 'undefined' && window.Life._render) {
        window.Life._render();
      }
    }
  }

  function updateIndicator() {
    const countEl = document.getElementById('lifeCount');
    const totalEl = document.getElementById('lifeTotal');
    if (countEl) countEl.textContent = collected.length;
    if (totalEl) totalEl.textContent = total;
  }

  // ---- Окно «Житие Сошедшей» ----
  function openModal() {
    const modal = document.getElementById('lifeModal');
    if (!modal) return;
    renderModal();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = document.getElementById('lifeModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function renderModal() {
    const listEl = document.getElementById('lifeList');
    const emptyEl = document.getElementById('lifeEmpty');
    if (!listEl) return;

    // Показываем только собранные строки, в порядке id
    const shown = LIFE_LINES
      .filter(l => collected.includes(l.id))
      .sort((a, b) => a.id - b.id);

    listEl.innerHTML = '';
    if (emptyEl) emptyEl.style.display = shown.length === 0 ? 'block' : 'none';

    shown.forEach((l, i) => {
      const div = document.createElement('div');
      div.className = 'life-line';
      div.style.animationDelay = (i * 0.06) + 's';
      div.textContent = l.text;
      listEl.appendChild(div);
    });
  }

  function init() {
    updateIndicator();

    const indicator = document.getElementById('lifeIndicator');
    if (indicator) indicator.addEventListener('click', openModal);

    const modal = document.getElementById('lifeModal');
    const close = document.getElementById('lifeClose');
    const backdrop = document.getElementById('lifeBackdrop');

    if (close) close.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeModal();
    });
  }

  // Публичный API
  window.Life = {
    getLineForKey,
    markCollected,
    openModal,
    closeModal,
    _render: renderModal,
    _collected: () => collected,
    _total: total
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();