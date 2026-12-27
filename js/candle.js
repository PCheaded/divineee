(function() {
  const flame = document.getElementById('flame');
  const lightBtn = document.getElementById('lightBtn');
  const extinguishBtn = document.getElementById('extinguishBtn');
  const candleStatus = document.getElementById('candleStatus');

  function setCandleState(isLit) {
    if (isLit) {
      flame.classList.add('lit');
      candleStatus.textContent = 'Свеча горит · благодать';
    } else {
      flame.classList.remove('lit');
      candleStatus.textContent = 'Свеча не горит';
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