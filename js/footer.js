(function() {
  const footerEl = document.getElementById('footerLine');
  if (!footerEl) return;

  // Базовые фразы (всегда доступны)
  const BASE_PHRASES = [
    'Машина работает. Свеча помнит.',
    'Сошедшая ждёт 2 октября.',
    'Всё, что ты делаешь, записано в тишине.',
    'Храм дышит. Ты — часть его механизма.'
  ];

  // Условные фразы: возвращают текст или null
  function getConditionalPhrase() {
    // 1. Житие: сколько собрано
    if (window.Life) {
      const collected = window.Life._collected().length;
      const total = window.Life._total;
      if (total > 0 && collected > 0) {
        return `Житие собрано на ${collected} из ${total} строк.`;
      }
    }

    // 2. Есть ли хоть одно достижение
    if (window.Achievements && window.Achievements.ACHIEVEMENTS) {
      const list = window.Achievements.ACHIEVEMENTS;
      const unlocked = list.filter(a => window.Achievements.isUnlocked(a.id)).length;
      if (unlocked > 0) {
        return 'Один из семи уже снят.';
      }
    }

    // 3. Реестр имён пуст (проверяем ключ из будущего, если он появится)
    try {
      const names = JSON.parse(localStorage.getItem('divine_names_registry') || '[]');
      if (Array.isArray(names) && names.length === 0) {
        return 'Имя ещё не названо.';
      }
    } catch (e) {}

    return null;
  }

  function pickPhrase() {
    const cond = getConditionalPhrase();
    if (cond && Math.random() < 0.7) return cond;
    return BASE_PHRASES[Math.floor(Math.random() * BASE_PHRASES.length)];
  }

  function show() {
    footerEl.textContent = pickPhrase();
  }

  // При загрузке — показать фразу
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', show);
  } else {
    show();
  }

  // Периодически обновлять (каждые 30 секунд) — на случай, если условия изменились
  setInterval(show, 30000);

  // Публично — чтобы можно было обновить фразу из других модулей
  window.FooterLine = {
    refresh: show
  };
})();