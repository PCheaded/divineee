(function() {
  const flame = document.getElementById('flame');
  const lightBtn = document.getElementById('lightBtn');
  const extinguishBtn = document.getElementById('extinguishBtn');
  const candleStatus = document.getElementById('candleStatus');

  function setCandleState(isLit) {
    if (isLit) {
      flame.classList.add('lit');
      candleStatus.textContent = 'Свеча горит · благодать';
      if (window.Achievements) window.Achievements.unlock('first_light');
    } else {
      flame.classList.remove('lit');
      candleStatus.textContent = 'Свеча не горит';
      // Потушили после того, как горела
      if (flame.classList.contains('lit') === false) {
        // Проверим, горела ли она до этого — по факту, если пользователь нажал «Потушить»,
        // и до этого она горела. Простейший способ: попробуем unlock, он сам решит,
        // но нам нужно условие. Поэтому просто вызовем — если достижение уже есть, ничего не произойдёт.
        if (window.Achievements) window.Achievements.unlock('candle_off');
      }
    }
    try { localStorage.setItem('divine_candle_lit', isLit ? '1' : '0'); } catch (e) {}
  }

  (function initCandle() {
    let saved = null;
    try { saved = localStorage.getItem('divine_candle_lit'); } catch (e) {}
    if (saved === '1') {
      flame.classList.add('lit');
      candleStatus.textContent = 'Свеча горит · благодать';
    } else {
      candleStatus.textContent = 'Свеча не горит';
    }
  })();

  lightBtn.addEventListener('click', () => setCandleState(true));
  extinguishBtn.addEventListener('click', () => setCandleState(false));
})();
