(function() {
  const prayerBtns = document.querySelectorAll('.prayer-btn');
  const prayerTimer = document.getElementById('prayerTimer');
  const timerDisplay = document.getElementById('timerDisplay');
  const timerLabel = document.getElementById('timerLabel');
  const stopPrayerBtn = document.getElementById('stopPrayerBtn');
  const prayerGears = document.getElementById('prayerGears');
  const prayerMarquee = document.getElementById('prayerMarquee');
  const marqueeText = document.getElementById('marqueeText');

  const volumeControl = document.getElementById('volumeControl');
  const volumeSlider = document.getElementById('volumeSlider');
  const volumeValue = document.getElementById('volumeValue');
  const volumeIcon = document.getElementById('volumeIcon');

  let prayerActive = false;
  let prayerIntervalId = null;
  let prayerStartTime = 0;

  const PRAYER_LABELS = {
    luck: 'Молитва на удачу · тишина',
    death: 'Молитва на смерть · тишина',
    self: 'Молитва на себя · тишина'
  };

  const PRAYER_LATIN = {
    luck: 'Fortuna favet audaci · Deus vult · In nomine Patris et Filii et Spiritus Sancti · Amen · ',
    death: 'Memento mori · Requiem aeternam dona eis Domine · Et lux perpetua luceat eis · Amen · ',
    self: 'Nosce te ipsum · Ora et labora · Pax vobiscum · Spiritus Sanctus · Amen · '
  };

  const PRAYER_TRACK = {
    luck: 'floret_silva',
    death: 'dies_nox',
    self: 'ecce_gratum'
  };

  function loadVolume() {
    if (!window.AudioManager) return;
    const v = window.AudioManager.getVolume();
    applyVolumeToUI(v);
  }

  function applyVolumeToUI(v) {
    if (!volumeSlider) return;
    const pct = Math.round(v * 100);
    volumeSlider.value = pct;
    volumeSlider.style.setProperty('--vol', pct + '%');
    if (volumeValue) volumeValue.textContent = pct + '%';
    if (volumeIcon) {
      if (pct === 0) volumeIcon.textContent = '🔇';
      else if (pct < 40) volumeIcon.textContent = '🔉';
      else volumeIcon.textContent = '🔊';
    }
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
      const pct = parseFloat(e.target.value);
      const v = Math.max(0, Math.min(1, pct / 100));
      if (window.AudioManager) window.AudioManager.setVolume(v);
      applyVolumeToUI(v);
    });
  }

  function startChoir(type) {
    if (window.AudioManager) {
      const trackKey = PRAYER_TRACK[type] || 'ecce_gratum';
      window.AudioManager.request('prayer', trackKey);
    }
  }

  function stopChoir() {
    if (window.AudioManager) window.AudioManager.release('prayer');
  }

  function startMarquee(type) {
    if (!prayerMarquee || !marqueeText) return;
    const text = PRAYER_LATIN[type] || PRAYER_LATIN.luck;
    marqueeText.textContent = text;
    marqueeText.style.animation = 'none';
    void marqueeText.offsetWidth;
    marqueeText.style.animation = '';
    prayerMarquee.classList.add('active');
  }

  function stopMarquee() {
    if (!prayerMarquee) return;
    prayerMarquee.classList.remove('active');
    if (marqueeText) marqueeText.textContent = '';
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateStopwatch() {
    const elapsed = Math.floor((Date.now() - prayerStartTime) / 1000);
    timerDisplay.textContent = formatTime(elapsed);
  }

  function startPrayer(type) {
    if (prayerActive) return;
    prayerActive = true;
    prayerStartTime = Date.now();

    prayerTimer.classList.add('active');
    prayerGears.classList.add('active');
    if (volumeControl) volumeControl.classList.add('active');
    timerLabel.textContent = PRAYER_LABELS[type] || 'Тишина · спокойствие';
    updateStopwatch();

    prayerBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.type === type);
      btn.disabled = true;
    });

    startChoir(type);
    startMarquee(type);
    if (window.SFX) window.SFX.prayerStart();
    prayerIntervalId = setInterval(updateStopwatch, 250);
  }

  function finishPrayer() {
    if (!prayerActive) return;
    if (prayerIntervalId) { clearInterval(prayerIntervalId); prayerIntervalId = null; }

    prayerActive = false;
    prayerTimer.classList.remove('active');
    prayerGears.classList.remove('active');
    if (volumeControl) volumeControl.classList.remove('active');

    prayerBtns.forEach(btn => {
      btn.classList.remove('active');
      btn.disabled = false;
    });

    stopChoir();
    stopMarquee();
    if (window.SFX) window.SFX.prayerEnd();
    updateStopwatch();
  }

  prayerBtns.forEach(btn => {
    btn.addEventListener('click', () => startPrayer(btn.dataset.type));
  });

  stopPrayerBtn.addEventListener('click', finishPrayer);

  window.addEventListener('beforeunload', () => {
    if (prayerActive) finishPrayer();
  });

  loadVolume();
})();
