(function() {
  let ctx = null;
  function getCtx() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function beep({ freq = 440, duration = 0.08, type = 'sine', gain = 0.12, slideTo = null }) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noise({ duration = 0.08, gain = 0.08, filterFreq = 1200, type = 'lowpass' }) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    const bufferSize = Math.max(1, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;

    const g = c.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  const SFX = {
    click() {
      beep({ freq: 680, duration: 0.05, type: 'triangle', gain: 0.08 });
    },
    tab() {
      beep({ freq: 520, duration: 0.07, type: 'sine', gain: 0.07, slideTo: 620 });
    },
    success() {
      beep({ freq: 520, duration: 0.09, type: 'sine', gain: 0.09 });
      setTimeout(() => beep({ freq: 780, duration: 0.12, type: 'sine', gain: 0.09 }), 90);
    },
    error() {
      beep({ freq: 220, duration: 0.14, type: 'sawtooth', gain: 0.07, slideTo: 160 });
    },
    candleLit() {
      noise({ duration: 0.18, gain: 0.06, filterFreq: 900 });
      setTimeout(() => beep({ freq: 880, duration: 0.1, type: 'sine', gain: 0.07 }), 60);
    },
    candleOut() {
      noise({ duration: 0.16, gain: 0.05, filterFreq: 500 });
      setTimeout(() => beep({ freq: 260, duration: 0.12, type: 'sine', gain: 0.06, slideTo: 180 }), 40);
    },
    wheelTick() {
      noise({ duration: 0.03, gain: 0.06, filterFreq: 1800 });
    },
    wheelStop() {
      beep({ freq: 660, duration: 0.12, type: 'sine', gain: 0.08 });
      setTimeout(() => beep({ freq: 440, duration: 0.16, type: 'sine', gain: 0.07 }), 100);
    },
    taskDone() {
      beep({ freq: 600, duration: 0.08, type: 'triangle', gain: 0.08 });
      setTimeout(() => beep({ freq: 820, duration: 0.1, type: 'triangle', gain: 0.08 }), 80);
    },
    taskAdd() {
      beep({ freq: 500, duration: 0.06, type: 'sine', gain: 0.07 });
    },
    tear() {
      noise({ duration: 0.12, gain: 0.06, filterFreq: 2400, type: 'highpass' });
    },
    heartHit() {
      beep({ freq: 300, duration: 0.1, type: 'square', gain: 0.07, slideTo: 180 });
    },
    win() {
      beep({ freq: 523, duration: 0.1, type: 'sine', gain: 0.08 });
      setTimeout(() => beep({ freq: 659, duration: 0.1, type: 'sine', gain: 0.08 }), 100);
      setTimeout(() => beep({ freq: 784, duration: 0.16, type: 'sine', gain: 0.09 }), 200);
    },
    lose() {
      beep({ freq: 392, duration: 0.12, type: 'sine', gain: 0.08 });
      setTimeout(() => beep({ freq: 330, duration: 0.12, type: 'sine', gain: 0.08 }), 110);
      setTimeout(() => beep({ freq: 262, duration: 0.18, type: 'sine', gain: 0.08 }), 220);
    },
    achievement() {
      beep({ freq: 784, duration: 0.08, type: 'sine', gain: 0.08 });
      setTimeout(() => beep({ freq: 988, duration: 0.08, type: 'sine', gain: 0.08 }), 80);
      setTimeout(() => beep({ freq: 1319, duration: 0.14, type: 'sine', gain: 0.09 }), 160);
    },
    prayerStart() {
      beep({ freq: 220, duration: 0.25, type: 'sine', gain: 0.06 });
    },
    prayerEnd() {
      beep({ freq: 330, duration: 0.25, type: 'sine', gain: 0.06 });
    }
  };

  window.SFX = SFX;

  function attachClickSounds() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('button, .game-tab, .day-cell, .nav-btn, .prayer-btn, .sin-btn, .ach-btn, .conf-btn, .btn, .tear-clear-btn, .lux-restart, .inv-btn, .inv-choice, .conf-dialog-choice');
      if (!target) return;
      SFX.click();
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachClickSounds);
  } else {
    attachClickSounds();
  }
})();