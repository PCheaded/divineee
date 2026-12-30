(function() {
  // Каждому достижению задан цвет диска (CD).
  // Если достижение не получено — диск не показывается (пустое гнездо).
  const ACHIEVEMENTS = [
    { id: 'first_light',    icon: '🕯️', title: 'Первый огонь',          desc: 'Зажечь свечу в храме впервые',                disc: '#c9a860' },
    { id: 'prayer_first',   icon: '🙏', title: 'Первая молитва',         desc: 'Начать любую молитву',                        disc: '#8ac0f0' },
    { id: 'prayer_all',     icon: '✝️', title: 'Триединая молитва',      desc: 'Помолиться всем трём способами',              disc: '#d8a8f0' },
    { id: 'sin_first',      icon: '⚔️', title: 'Первый грех',            desc: 'Выбрать любой грех на колесе',                disc: '#d85a5a' },
    { id: 'sin_all',        icon: '😈', title: 'Семь смертных',          desc: 'Выбрать все семь грехов',                     disc: '#b05ad8' },
    { id: 'ira_tear',       icon: '📄', title: 'Разорванный гнев',       desc: 'Порвать бумагу в мини-игре «Гнев»',           disc: '#e0a060' },
    { id: 'ira_words',      icon: '🔥', title: 'Слова в пламя',          desc: 'Отправить мысли в пламя в мини-игре «Гнев»',  disc: '#ff7a3a' },
    { id: 'ira_creator',    icon: '🎭', title: 'Обида на создательницу', desc: 'Гнев, направленный в правильное русло.',      disc: '#ff5aa0' },
    { id: 'lux_burn',       icon: '💔', title: 'Сожжённый курсор',       desc: 'Дойти до финала «Пламя сожгло твой курсор»',  disc: '#ff7ab8' },
    { id: 'lux_strong',     icon: '🛡️', title: 'Сильнее, но скучнее',    desc: 'Продержаться минуту в шутере с сердцами',     disc: '#c8a8ff' },
    { id: 'lux_death',      icon: '💘', title: 'Поддался похоти',        desc: 'Проиграть в шутере с сердцами',                disc: '#c83c7a' },
    { id: 'ace_alarm',      icon: '⏰', title: 'Проспал',                desc: 'Пропустить тревогу будильника',               disc: '#b8a8c8' },
    { id: 'ace_alarm_20',   icon: '⏱️', title: 'Двадцать нажатий',       desc: 'Нажать будильник 20 раз за игру',             disc: '#8a8ac8' },
    { id: 'ace_couch_10',   icon: '🛋️', title: 'Десять секунд покоя',    desc: 'Продержаться 10 секунд бездействия на диване', disc: '#a07ad8' },
    { id: 'ace_couch_60',   icon: '🌙', title: 'Вечный диван',           desc: 'Продержаться минуту бездействия на диване',    disc: '#5a5ad8' },
    { id: 'tasks_first',    icon: '📜', title: 'Первое дело',            desc: 'Добавить первое дело в список',               disc: '#c9b88f' },
    { id: 'tasks_done',     icon: '✅', title: 'Свершённое дело',        desc: 'Отметить дело выполненным',                   disc: '#7ac8a0' },
    { id: 'candle_off',     icon: '💨', title: 'Потушить',               desc: 'Потушить свечу после того, как она горела',    disc: '#a8a8c8' }
  ];

  const STORAGE_KEY = 'divine_achievements';
  let unlocked = {};

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) unlocked = JSON.parse(saved) || {};
  } catch (e) { unlocked = {}; }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked)); } catch (e) {}
  }

  function getModal() { return document.getElementById('achModal'); }
  function getList() { return document.getElementById('achList'); }
  function getProgressFill() { return document.getElementById('achProgressFill'); }
  function getProgressText() { return document.getElementById('achProgressText'); }
  function getToasts() { return document.getElementById('achToasts'); }

  // Возвращает HTML диска: если открыто — цветной вращающийся, если нет — пустое гнездо
  function renderDisc(ach, isUnlocked) {
    if (!isUnlocked) {
      return `<div class="ach-disc-slot empty" aria-hidden="true"></div>`;
    }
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
    const list = getList();
    if (!list) return;
    list.innerHTML = '';

    ACHIEVEMENTS.forEach(a => {
      const isUnlocked = !!unlocked[a.id];
      const item = document.createElement('div');
      item.className = 'ach-item' + (isUnlocked ? ' unlocked' : '');
      item.innerHTML = `
        ${renderDisc(a, isUnlocked)}
        <div class="ach-item-body">
          <div class="ach-item-title">${a.title}</div>
          <div class="ach-item-desc">${a.desc}</div>
        </div>
        <div class="ach-item-status">${isUnlocked ? 'Открыто' : 'Закрыто'}</div>
      `;
      list.appendChild(item);
    });

    const total = ACHIEVEMENTS.length;
    const done = ACHIEVEMENTS.filter(a => unlocked[a.id]).length;
    const fill = getProgressFill();
    const text = getProgressText();
    if (fill) fill.style.width = (total ? (done / total) * 100 : 0) + '%';
    if (text) text.textContent = `${done} / ${total}`;
  }

  function showToast(ach) {
    const container = getToasts();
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
    const modal = getModal();
    if (!modal) return;
    renderList();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = getModal();
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function init() {
    const btn = document.getElementById('achBtn');
    const modal = getModal();
    const backdrop = document.getElementById('achBackdrop');
    const close = document.getElementById('achClose');

    if (btn) btn.addEventListener('click', openModal);
    if (close) close.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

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
