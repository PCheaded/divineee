(function() {
  const footerEl = document.getElementById('footerLine');
  if (!footerEl) return;

  const BASE_PHRASES = [
    'Машина работает. Свеча помнит.',
    'Сошедшая ждёт 2 октября.',
    'Всё, что ты делаешь, записано в тишине.',
    'Храм дышит. Ты — часть его механизма.'
  ];

  function getConditionalPhrase() {
    // Финальное имя
    try {
      const fn = localStorage.getItem('divine_final_name');
      if (fn) return `Машина собрана. Имя названо: ${fn}.`;
    } catch (e) {}

    // Житие
    if (window.Life) {
      const collected = window.Life._collected().length;
      const total = window.Life._total;
      if (total > 0 && collected > 0) {
        return `Житие собрано на ${collected} из ${total} строк.`;
      }
    }

    // Достижения
    if (window.Achievements && window.Achievements.ACHIEVEMENTS) {
      const list = window.Achievements.ACHIEVEMENTS;
      const unlocked = list.filter(a => window.Achievements.isUnlocked(a.id)).length;
      if (unlocked > 0) return 'Один из семи уже снят.';
    }

    // Реестр пуст
    try {
      const names = JSON.parse(localStorage.getItem('divine_names_registry') || '[]');
      if (Array.isArray(names) && names.length === 0) {
        return 'Имя ещё не названо.';
      }
    } catch (e) {}

    return null;
  }

  function pickPhrase() {
    // Если финал открыт и имя не названо — не перебиваем зацепку
    try {
      if (localStorage.getItem('divine_finale_open') === '1' && !localStorage.getItem('divine_final_name')) {
        return null;
      }
    } catch (e) {}

    const cond = getConditionalPhrase();
    if (cond && Math.random() < 0.7) return cond;
    return BASE_PHRASES[Math.floor(Math.random() * BASE_PHRASES.length)];
  }

  function show() {
    const phrase = pickPhrase();
    if (phrase === null) {
      // Зацепка управляет подвалом сама
      return;
    }
    footerEl.textContent = phrase;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', show);
  } else {
    show();
  }

  setInterval(show, 30000);

  window.FooterLine = {
    refresh: show
  };
})();