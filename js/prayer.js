(function() {
  const prayerBtns = document.querySelectorAll('.prayer-btn');
  const prayerTimer = document.getElementById('prayerTimer');
  const timerDisplay = document.getElementById('timerDisplay');
  const timerLabel = document.getElementById('timerLabel');
  const stopPrayerBtn = document.getElementById('stopPrayerBtn');
  const prayerGears = document.getElementById('prayerGears');
  const choirAudio = document.getElementById('choirAudio');
  const prayerMarquee = document.getElementById('prayerMarquee');
  const marqueeText = document.getElementById('marqueeText');

  let prayerActive = false;
  let prayerIntervalId = null;
  let prayerStartTime = 0;

  const PRAYER_LABELS = {
    luck: 'Молитва на удачу · тишина',
    death: 'Молитва на смерть · тишина',
    self: 'Молитва на себя · тишина'
  };

  // Латинские тексты для бегущей строки
  const PRAYER_LATIN = {
    luck: 'Fortuna favet audaci · Deus vult · In nomine Patris et Filii et Spiritus Sancti · Amen · ',
    death: 'Memento mori · Requiem aeternam dona eis Domine · Et lux perpetua luceat eis · Amen · ',
    self: 'Nosce te ipsum · Ora et labora · Pax vobiscum · Spiritus Sanctus · Amen · '
  };

  // ---- Аудио ----
  function startChoir() {
    if (!choirAudio) return;
    try {
      choirAudio.currentTime = 0;
      choirAudio.volume = 0.7;
      const p = choirAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => { startSynthChoir(); });
      }
    } catch (e) {
      startSynthChoir();
    }
  }

  function stopChoir() {
    if (choirAudio) {
      try { choirAudio.pause(); } catch (e) {}
    }
    stopSynthChoir();
  }

  if (choirAudio) {
    choirAudio.addEventListener('error', () => {
      if (prayerActive) startSynthChoir();
    });
  }

  // ---- Синтезированный хор (фолбэк) ----
  let audioCtx = null;
  let synthNodes = [];
  let synthGain = null;
  let synthRunning = false;

  function initAudio() {
    if (audioCtx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch (e) { audioCtx = null; }
  }

  function startSynthChoir() {
    if (synthRunning) return;
    initAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    synthGain = audioCtx.createGain();
    synthGain.gain.setValueAtTime(0, now);
    synthGain.gain.linearRampToValueAtTime(0.18, now + 2.5);
    synthGain.connect(audioCtx.destination);

    const freqs = [130.81, 155.56, 196.00, 261.63];
    const detunes = [-4, 3, -2, 5];
    synthNodes = [];

    freqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      osc.detune.value = detunes[i];

      const lfo = audioCtx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 4.5 + i * 0.3;
      const lfoGain = audioCtx.createGain();
      lfoGain.gain.value = 3;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.detune);
      lfo.start(now);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 800 + i * 200;
      filter.Q.value = 0.7;

      const voiceGain = audioCtx.createGain();
      voiceGain.gain.setValueAtTime(0, now);
      voiceGain.gain.linearRampToValueAtTime(0.25, now + 3 + i * 0.4);

      osc.connect(filter);
      filter.connect(voiceGain);
      voiceGain.connect(synthGain);
      osc.start(now);

      synthNodes.push({ osc, lfo, filter, voiceGain });
    });

    synthRunning = true;
  }

  function stopSynthChoir() {
    if (!audioCtx || !synthRunning) return;
    const now = audioCtx.currentTime;
    if (synthGain) {
      synthGain.gain.cancelScheduledValues(now);
      synthGain.gain.setValueAtTime(synthGain.gain.value, now);
      synthGain.gain.linearRampToValueAtTime(0, now + 1.2);
    }
    const toStop = synthNodes.slice();
    synthNodes = [];
    synthRunning = false;
    setTimeout(() => {
      toStop.forEach(({ osc, lfo }) => {
        try { osc.stop(); } catch (e) {}
        try { lfo.stop(); } catch (e) {}
      });
      if (synthGain) { try { synthGain.disconnect(); } catch (e) {} synthGain = null; }
    }, 1300);
  }

  // ---- Бегущая строка ----
  function startMarquee(type) {
    if (!prayerMarquee || !marqueeText) return;
    const text = PRAYER_LATIN[type] || PRAYER_LATIN.luck;
    marqueeText.textContent = text;

    // Перезапуск анимации с начала
    marqueeText.style.animation = 'none';
    // Принудительный reflow, чтобы анимация началась заново
    void marqueeText.offsetWidth;
    marqueeText.style.animation = '';

    prayerMarquee.classList.add('active');
  }

  function stopMarquee() {
    if (!prayerMarquee) return;
    prayerMarquee.classList.remove('active');
    if (marqueeText) marqueeText.textContent = '';
  }

  // ---- Секундомер ----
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
    timerLabel.textContent = PRAYER_LABELS[type] || 'Тишина · спокойствие';
    updateStopwatch();

    prayerBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.type === type);
      btn.disabled = true;
    });

    startChoir();
    startMarquee(type);
    prayerIntervalId = setInterval(updateStopwatch, 250);
  }

  function finishPrayer() {
    if (!prayerActive) return;
    if (prayerIntervalId) { clearInterval(prayerIntervalId); prayerIntervalId = null; }

    prayerActive = false;
    prayerTimer.classList.remove('active');
    prayerGears.classList.remove('active');

    prayerBtns.forEach(btn => {
      btn.classList.remove('active');
      btn.disabled = false;
    });

    stopChoir();
    stopMarquee();
    updateStopwatch();
  }

  prayerBtns.forEach(btn => {
    btn.addEventListener('click', () => startPrayer(btn.dataset.type));
  });

  stopPrayerBtn.addEventListener('click', finishPrayer);

  window.addEventListener('beforeunload', () => {
    if (prayerActive) finishPrayer();
    stopChoir();
  });
})();
