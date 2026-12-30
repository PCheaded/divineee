(function() {
  const TRACKS = [
    { key: 'dies_nox',     el: document.getElementById('choirAudio1'), name: 'Dies_nox_et_omnia' },
    { key: 'ecce_gratum',  el: document.getElementById('choirAudio2'), name: 'Ecce_gratum' },
    { key: 'floret_silva', el: document.getElementById('choirAudio3'), name: 'Floret_Silva' }
  ].filter(t => t.el);

  const PRAYER_TRACK = {
    luck:     'floret_silva',
    death:    'dies_nox',
    self:     'ecce_gratum',
    god:      'ecce_gratum',
    iris:     'dies_nox',
    theodore: 'floret_silva'
  };

  let currentTrack = null;
  let holders = new Map(); // owner -> key трека
  let volume = 0.7;

  try {
    const saved = localStorage.getItem('divine_volume');
    if (saved !== null) {
      const v = parseFloat(saved);
      if (!isNaN(v) && v >= 0 && v <= 1) volume = v;
    }
  } catch (e) {}

  function applyVolume() {
    TRACKS.forEach(t => { try { t.el.volume = volume; } catch (e) {} });
  }

  function findTrack(key) {
    return TRACKS.find(t => t.key === key) || TRACKS[0] || null;
  }

  function resolveKey() {
    if (holders.size === 0) return null;
    let lastKey = null;
    holders.forEach((k) => { lastKey = k; });
    return lastKey;
  }

  function startTrack(track) {
    if (!track) return;
    TRACKS.forEach(t => {
      if (t !== track) {
        try { t.el.pause(); } catch (e) {}
      }
    });
    if (!track.el.paused) {
      applyVolume();
      currentTrack = track;
      return;
    }
    try {
      track.el.currentTime = 0;
      track.el.volume = volume;
      const p = track.el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      currentTrack = track;
    } catch (e) {}
  }

  function stopAll() {
    TRACKS.forEach(t => { try { t.el.pause(); } catch (e) {} });
    currentTrack = null;
  }

  function request(owner, key) {
    if (!owner) owner = 'default';
    const desired = key || resolveKey() || 'ecce_gratum';
    holders.set(owner, desired);
    const track = findTrack(desired);
    if (track) startTrack(track);
    applyVolume();
  }

  function release(owner) {
    if (!owner) owner = 'default';
    holders.delete(owner);
    if (holders.size === 0) {
      stopAll();
      return;
    }
    const key = resolveKey();
    const track = findTrack(key);
    if (track) startTrack(track);
  }

  function releaseAll() {
    holders.clear();
    stopAll();
  }

  function setVolume(v) {
    const clamped = Math.max(0, Math.min(1, v));
    volume = clamped;
    applyVolume();
    try { localStorage.setItem('divine_volume', String(volume)); } catch (e) {}
  }

  function getVolume() { return volume; }

  function isPlaying() {
    return !!(currentTrack && !currentTrack.el.paused);
  }

  function getTrackKeyForMode(mode) {
    return PRAYER_TRACK[mode] || 'ecce_gratum';
  }

  window.AudioManager = {
    request,
    release,
    releaseAll,
    setVolume,
    getVolume,
    isPlaying,
    getTrackKeyForMode,
    PRAYER_TRACK
  };
})();