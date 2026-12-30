(function() {
  const audios = [
    document.getElementById('choirAudio1'),
    document.getElementById('choirAudio2')
  ].filter(Boolean);

  let currentAudio = null;
  let currentIndex = 0;
  let holders = new Set();
  let volume = 0.7;

  try {
    const saved = localStorage.getItem('divine_volume');
    if (saved !== null) {
      const v = parseFloat(saved);
      if (!isNaN(v) && v >= 0 && v <= 1) volume = v;
    }
  } catch (e) {}

  function applyVolume() {
    audios.forEach(a => { try { a.volume = volume; } catch (e) {} });
  }

  function pickNextAudio() {
    if (audios.length === 0) return null;
    currentIndex = (currentIndex + 1) % audios.length;
    return audios[currentIndex];
  }

  function startActual() {
    if (audios.length === 0) return;
    if (currentAudio && !currentAudio.paused) {
      applyVolume();
      return;
    }
    audios.forEach(a => { try { a.pause(); } catch (e) {} });
    currentAudio = pickNextAudio();
    if (!currentAudio) return;
    try {
      currentAudio.currentTime = 0;
      currentAudio.volume = volume;
      const p = currentAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
  }

  function stopActual() {
    audios.forEach(a => { try { a.pause(); } catch (e) {} });
    currentAudio = null;
  }

  function request(owner) {
    if (!owner) owner = 'default';
    const wasEmpty = holders.size === 0;
    holders.add(owner);
    if (wasEmpty || !currentAudio || currentAudio.paused) {
      startActual();
    }
    applyVolume();
  }

  function release(owner) {
    if (!owner) owner = 'default';
    holders.delete(owner);
    if (holders.size === 0) {
      stopActual();
    }
  }

  function releaseAll() {
    holders.clear();
    stopActual();
  }

  function setVolume(v) {
    const clamped = Math.max(0, Math.min(1, v));
    volume = clamped;
    applyVolume();
    try { localStorage.setItem('divine_volume', String(volume)); } catch (e) {}
  }

  function getVolume() { return volume; }

  function isPlaying() {
    return !!(currentAudio && !currentAudio.paused);
  }

  window.AudioManager = {
    request,
    release,
    releaseAll,
    setVolume,
    getVolume,
    isPlaying
  };
})();