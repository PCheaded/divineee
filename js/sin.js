(function() {
  const sinBtn = document.getElementById('sinBtn');
  const sinModal = document.getElementById('sinModal');
  const sinBackdrop = document.getElementById('sinBackdrop');
  const sinClose = document.getElementById('sinClose');
  const sinWheel = document.getElementById('sinWheel');
  const sinResultLatin = document.getElementById('sinResultLatin');
  const sinResultRu = document.getElementById('sinResultRu');
  const sinGame = document.getElementById('sinGame');

  if (!sinBtn || !sinModal || !sinWheel) return;

  const SINS = [
    { latin: 'Superbia',  ru: 'Гордыня',     color: '#7a2e3a', game: 'superbia' },
    { latin: 'Avaritia',  ru: 'Алчность',    color: '#7a5a2e', game: 'avaritia' },
    { latin: 'Luxuria',   ru: 'Похоть',      color: '#6a2e5a', game: 'luxuria' },
    { latin: 'Invidia',   ru: 'Зависть',     color: '#2e5a3a', game: 'invidia' },
    { latin: 'Gula',      ru: 'Чревоугодие', color: '#7a4a2e', game: 'gula' },
    { latin: 'Ira',       ru: 'Гнев',        color: '#8a2a2a', game: 'ira' },
    { latin: 'Acedia',    ru: 'Уныние',      color: '#2e3a5a', game: 'acedia' }
  ];

  const GAME_REGISTRY = window.SinGames = window.SinGames || {};

  const N = SINS.length;
  const SEG = 360 / N;
  const SIZE = 400;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const R = SIZE / 2 - 4;

  function degToRad(deg) { return (deg - 90) * Math.PI / 180; }
  function polar(cx, cy, r, deg) {
    const rad = degToRad(deg);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  function sectorPath(startDeg, endDeg) {
    const p1 = polar(CX, CY, R, startDeg);
    const p2 = polar(CX, CY, R, endDeg);
    const largeArc = (endDeg - startDeg) > 180 ? 1 : 0;
    return [
      `M ${CX} ${CY}`,
      `L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${R} ${R} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      'Z'
    ].join(' ');
  }

  let rotation = 0;
  let spinning = false;
  let activeGameCleanup = null;

  function buildWheel() {
    sinWheel.innerHTML = '';
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.display = 'block';
    svg.style.overflow = 'visible';

    const g = document.createElementNS(svgNS, 'g');
    g.setAttribute('id', 'sinWheelGroup');
    g.style.transformOrigin = `${CX}px ${CY}px`;
    g.style.transition = 'transform 0.7s cubic-bezier(0.15, 0.9, 0.25, 1.05)';
    svg.appendChild(g);

    SINS.forEach((sin, i) => {
      const startDeg = i * SEG;
      const endDeg = (i + 1) * SEG;

      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', sectorPath(startDeg, endDeg));
      path.setAttribute('fill', sin.color);
      path.setAttribute('stroke', '#0e1114');
      path.setAttribute('stroke-width', '2');
      path.style.cursor = 'pointer';
      path.style.transition = 'filter 0.2s';

      path.addEventListener('mouseenter', () => { path.style.filter = 'brightness(1.35)'; });
      path.addEventListener('mouseleave', () => { path.style.filter = ''; });
      path.addEventListener('click', () => onSegmentClick(i));

      g.appendChild(path);

      const midDeg = startDeg + SEG / 2;
      const rot = midDeg - 90;

      const pLatin = polar(CX, CY, R * 0.66, midDeg);
      const tLatin = document.createElementNS(svgNS, 'text');
      tLatin.setAttribute('x', pLatin.x);
      tLatin.setAttribute('y', pLatin.y);
      tLatin.setAttribute('text-anchor', 'middle');
      tLatin.setAttribute('dominant-baseline', 'middle');
      tLatin.setAttribute('fill', '#f3e1c2');
      tLatin.setAttribute('font-family', 'Cinzel, Times New Roman, serif');
      tLatin.setAttribute('font-size', '15');
      tLatin.setAttribute('font-weight', '500');
      tLatin.textContent = sin.latin;
      tLatin.setAttribute('transform', `rotate(${rot} ${pLatin.x} ${pLatin.y})`);
      tLatin.style.pointerEvents = 'none';
      g.appendChild(tLatin);

      const pRu = polar(CX, CY, R * 0.42, midDeg);
      const tRu = document.createElementNS(svgNS, 'text');
      tRu.setAttribute('x', pRu.x);
      tRu.setAttribute('y', pRu.y);
      tRu.setAttribute('text-anchor', 'middle');
      tRu.setAttribute('dominant-baseline', 'middle');
      tRu.setAttribute('fill', '#bfb09a');
      tRu.setAttribute('font-family', 'Inter, Segoe UI, sans-serif');
      tRu.setAttribute('font-size', '9');
      tRu.setAttribute('letter-spacing', '1');
      tRu.textContent = sin.ru.toUpperCase();
      tRu.setAttribute('transform', `rotate(${rot} ${pRu.x} ${pRu.y})`);
      tRu.style.pointerEvents = 'none';
      g.appendChild(tRu);
    });

    const hub = document.createElementNS(svgNS, 'circle');
    hub.setAttribute('cx', CX);
    hub.setAttribute('cy', CY);
    hub.setAttribute('r', R * 0.13);
    hub.setAttribute('fill', '#0e0d0b');
    hub.setAttribute('stroke', '#4a3a3a');
    hub.setAttribute('stroke-width', '2');
    g.appendChild(hub);

    const hubText = document.createElementNS(svgNS, 'text');
    hubText.setAttribute('x', CX);
    hubText.setAttribute('y', CY);
    hubText.setAttribute('text-anchor', 'middle');
    hubText.setAttribute('dominant-baseline', 'central');
    hubText.setAttribute('fill', '#6a4a4a');
    hubText.setAttribute('font-size', '22');
    hubText.textContent = '✠';
    hubText.style.pointerEvents = 'none';
    g.appendChild(hubText);

    sinWheel.appendChild(svg);
  }

  function clearGame() {
    if (typeof activeGameCleanup === 'function') {
      try { activeGameCleanup(); } catch (e) {}
      activeGameCleanup = null;
    }
    if (sinGame) sinGame.innerHTML = '';
  }

  function onSegmentClick(index) {
    if (spinning) return;
    spinning = true;

    const sin = SINS[index];
    sinResultLatin.textContent = sin.latin;
    sinResultRu.textContent = sin.ru;

    if (window.Achievements) {
      window.Achievements.unlock('sin_first');
      try {
        let used = JSON.parse(localStorage.getItem('divine_sins_used') || '[]');
        if (!used.includes(sin.latin)) used.push(sin.latin);
        localStorage.setItem('divine_sins_used', JSON.stringify(used));
        if (used.length >= 7) window.Achievements.unlock('sin_all');
      } catch (e) {}
    }

    const segCenter = index * SEG + SEG / 2;
    const currentMod = ((rotation % 360) + 360) % 360;
    const targetMod = ((360 - segCenter) % 360 + 360) % 360;
    let delta = targetMod - currentMod;
    if (delta < 0) delta += 360;
    rotation += delta + 360 * 2;

    const g = document.getElementById('sinWheelGroup');
    if (g) g.style.transform = `rotate(${rotation}deg)`;

    if (window.AudioManager) window.AudioManager.playSpin();

    setTimeout(() => {
      spinning = false;
      if (window.AudioManager) window.AudioManager.stopSpin();
      clearGame();
      const gameKey = sin.game;
      const initGame = GAME_REGISTRY[gameKey];
      if (typeof initGame === 'function' && sinGame) {
        const cleanup = initGame(sinGame, sin);
        if (typeof cleanup === 'function') activeGameCleanup = cleanup;
      } else if (sinGame) {
        sinGame.innerHTML = '<div style="text-align:center;color:#6a5a5a;font-size:0.78rem;letter-spacing:1px;font-style:italic;">Мини-игра для этого греха ещё не готова</div>';
      }
    }, 750);
  }

  function openModal() {
    sinModal.classList.add('open');
    sinModal.setAttribute('aria-hidden', 'false');
    sinResultLatin.textContent = '';
    sinResultRu.textContent = '';
    clearGame();
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    sinModal.classList.remove('open');
    sinModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    clearGame();
    if (window.AudioManager) window.AudioManager.stopSpin();
  }

  sinBtn.addEventListener('click', openModal);
  sinClose.addEventListener('click', closeModal);
  sinBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sinModal.classList.contains('open')) closeModal();
  });

  buildWheel();
})();