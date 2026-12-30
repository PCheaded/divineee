(function() {
  const ACHIEVEMENTS = [
    { id: 'first_light',    title: 'Первый огонь',          desc: 'Зажечь свечу в храме впервые',                disc: '#c9a860' },
    { id: 'prayer_first',   title: 'Первая молитва',         desc: 'Начать любую молитву',                        disc: '#8ac0f0' },
    { id: 'prayer_all',     title: 'Триединая молитва',      desc: 'Помолиться всем трём способами',              disc: '#d8a8f0' },
    { id: 'sin_first',      title: 'Первый грех',            desc: 'Выбрать любой грех на колесе',                disc: '#d85a5a' },
    { id: 'sin_all',        title: 'Семь смертных',          desc: 'Выбрать все семь грехов',                     disc: '#b05ad8' },
    { id: 'ira_tear',       title: 'Разорванный гнев',       desc: 'Порвать бумагу в мини-игре «Гнев»',           disc: '#e0a060' },
    { id: 'ira_words',      title: 'Слова в пламя',          desc: 'Отправить мысли в пламя в мини-игре «Гнев»',  disc: '#ff7a3a' },
    { id: 'ira_creator',    title: 'Обида на создательницу', desc: 'Гнев, направленный в правильное русло.',      disc: '#ff5aa0' },
    { id: 'lux_burn',       title: 'Сожжённый курсор',       desc: 'Дойти до финала «Пламя сожгло твой курсор»',  disc: '#ff7ab8' },
    { id: 'lux_strong',     title: 'Сильнее, но скучнее',    desc: 'Продержаться минуту в шутере с сердцами',     disc: '#c8a8ff' },
    { id: 'lux_death',      title: 'Поддался похоти',        desc: 'Проиграть в шутере с сердцами',                disc: '#c83c7a' },
    { id: 'ace_alarm',      title: 'Проспал',                desc: 'Пропустить тревогу будильника',               disc: '#b8a8c8' },
    { id: 'ace_alarm_20',   title: 'Двадцать нажатий',       desc: 'Нажать будильник 20 раз за игру',             disc: '#8a8ac8' },
    { id: 'ace_couch_10',   title: 'Десять секунд покоя',    desc: 'Продержаться 10 секунд бездействия на диване', disc: '#a07ad8' },
    { id: 'ace_couch_60',   title: 'Вечный диван',           desc: 'Продержаться минуту бездействия на диване',    disc: '#5a5ad8' },
    { id: 'tasks_first',    title: 'Первое дело',            desc: 'Добавить первое дело в список',               disc: '#c9b88f' },
    { id: 'tasks_done',     title: 'Свершённое дело',        desc: 'Отметить дело выполненным',                   disc: '#7ac8a0' },
    { id: 'candle_off',     title: 'Потушить',               desc: 'Потушить свечу после того, как она горела',    disc: '#a8a8c8' }
  ];

  const STORAGE_KEY = 'divine_achievements';
  let unlocked = {};
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) unlocked = JSON.parse(saved) || {};
  } catch (e) { unlocked = {}; }

  let selectedId = null; // выбранное достижение в списке
  let isPlaying = false;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked)); } catch (e) {}
  }

  const $ = (id) => document.getElementById(id);

  function renderDisc(ach, isUnlocked) {
    if (!isUnlocked) return `<div class="ach-disc-slot empty" aria-hidden="true"></div>`;
    const color = ach.disc || '#c9a860';
    return `
      <div class="ach-disc-slot">
        <div class="ach-disc" style="--disc-color:${color};">
          <div class="ach-disc-label"></div>
          <div class="ach-disc-center"></div>
        </div>
      </div>
    `;
  }

  function renderList() {
    const list = $('achList');
    if (!list) return;
    list.innerHTML = '';

    ACHIEVEMENTS.forEach(a => {
      const isUnlocked = !!unlocked[a.id];
      const item = document.createElement('div');
      item.className = 'ach-item' + (isUnlocked ? ' unlocked' : '') + (selectedId === a.id ? ' active' : '');
      item.dataset.id = a.id;
      item.innerHTML = `
        ${renderDisc(a, isUnlocked)}
        <div class="ach-item-body">
          <div class="ach-item-title">${a.title}</div>
          <div class="ach-item-desc">${a.desc}</div>
        </div>
        <div class="ach-item-status">${isUnlocked ? 'Открыто' : 'Закрыто'}</div>
      `;
      item.addEventListener('click', () => selectAchievement(a.id));
      list.appendChild(item);
    });

    const total = ACHIEVEMENTS.length;
    const done = ACHIEVEMENTS.filter(a => unlocked[a.id]).length;
    const fill = $('achProgressFill');
    const text = $('achProgressText');
    if (fill) fill.style.width = (total ? (done / total) * 100 : 0) + '%';
    if (text) text.textContent = `${done} / ${total}`;
  }

  // Выбор достижения — обновляет проигрыватель
  function selectAchievement(id) {
    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (!ach) return;
    selectedId = id;
    isPlaying = true;

    const disc = $('achPlayerDisc');
    const caption = $('achPlayerCaption');
    const tonearm = $('achTonearm');

    if (disc) {
      const isUnlocked = !!unlocked[id];
      disc.style.setProperty('--disc-color', ach.disc || '#c9a860');
      disc.classList.toggle('empty', !isUnlocked);
      disc.style.animationDuration = isUnlocked ? '7s' : '0s';
    }
    if (caption) {
      caption.textContent = unlocked[id] ? ach.title : ach.title + ' · закрыто';
    }
    if (tonearm) tonearm.classList.add('playing');

    // обновим подсветку в списке
    document.querySelectorAll('.ach-item').forEach(el => {
      el.classList.toggle('active', el.dataset.id === id);
    });
  }

  function stopPlayer() {
    isPlaying = false;
    const tonearm = $('achTonearm');
    if (tonearm) tonearm.classList.remove('playing');
  }

  function showToast(ach) {
    const container = $('achToasts');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'ach-toast';
    toast.innerHTML = `
      ${renderDisc(ach, true)}
      <div class="ach-toast-body">
        <div class="ach-toast-label">Достижение получено</div>
        <div class="ach-toast-title">${ach.title}</div>
      </div>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('leaving');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 400);
    }, 4000);
  }

  function unlock(id) {
    if (unlocked[id]) return false;
    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (!ach) {
      console.warn('[Achievements] Неизвестное достижение:', id);
      return false;
    }
    unlocked[id] = true;
    save();
    showToast(ach);
    renderList();
    if (window.SFX) window.SFX.achievement();
    return true;
  }

  function isUnlocked(id) { return !!unlocked[id]; }

  function openModal() {
    const modal = $('achModal');
    if (!modal) return;
    renderList();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    // если было выбрано — обновим проигрыватель
    if (selectedId) selectAchievement(selectedId);
  }

  function closeModal() {
    const modal = $('achModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    stopPlayer();
  }

  function init() {
    const btn = $('achBtn');
    const modal = $('achModal');
    const backdrop = $('achBackdrop');
    const close = $('achClose');
    const playBtn = $('achPlayBtn');
    const stopBtn = $('achStopBtn');

    if (btn) btn.addEventListener('click', openModal);
    if (close) close.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (selectedId) {
          isPlaying = true;
          const disc = $('achPlayerDisc');
          const tonearm = $('achTonearm');
          if (disc && !unlocked[selectedId]) return;
          if (disc) disc.style.animationPlayState = 'running';
          if (tonearm) tonearm.classList.add('playing');
        }
      });
    }
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        isPlaying = false;
        const disc = $('achPlayerDisc');
        const tonearm = $('achTonearm');
        if (disc) disc.style.animationPlayState = 'paused';
        if (tonearm) tonearm.classList.remove('playing');
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeModal();
    });

    renderList();
  }

  window.Achievements = {
    unlock,
    isUnlocked,
    openModal,
    closeModal,
    ACHIEVEMENTS
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
