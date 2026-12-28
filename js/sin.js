(function() {
  const sinBtn = document.getElementById('sinBtn');
  const sinModal = document.getElementById('sinModal');
  const sinBackdrop = document.getElementById('sinBackdrop');
  const sinClose = document.getElementById('sinClose');
  const sinWheel = document.getElementById('sinWheel');
  const sinResultLatin = document.getElementById('sinResultLatin');
  const sinResultRu = document.getElementById('sinResultRu');

  if (!sinBtn || !sinModal || !sinWheel) return;

  const SINS = [
    { latin: 'Superbia',  ru: 'Гордыня',     color: '#7a2e3a' },
    { latin: 'Avaritia',  ru: 'Алчность',    color: '#7a5a2e' },
    { latin: 'Luxuria',   ru: 'Похоть',      color: '#6a2e5a' },
    { latin: 'Invidia',   ru: 'Зависть',     color: '#2e5a3a' },
    { latin: 'Gula',      ru: 'Чревоугодие', color: '#7a4a2e' },
    { latin: 'Ira',       ru: 'Гнев',        color: '#8a2a2a' },
    { latin: 'Acedia',    ru: 'Уныние',      color: '#2e3a5a' }
  ];

  const N = SINS.length;
  const SEG = 360 / N;

  // Геометрия SVG
  const SIZE = 400;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const R = SIZE / 2 - 4;      // внешний радиус
  const R_TEXT = R * 0.62;     // радиус для текста

  // Угол в градусах → радианы. 0° = сверху (12 часов), по часовой стрелке.
  function degToRad(deg) {
    return (deg - 90) * Math.PI / 180;
  }

  // Точка на окружности
  function polar(cx, cy, r, deg) {
    const rad = degToRad(deg);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  // Путь сектора от startDeg до endDeg (по часовой стрелке)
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

  let rotation = 0;       // текущий угол поворота колеса
  let spinning = false;

  function buildWheel() {
    sinWheel.innerHTML = '';

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.display = 'block';
    svg.style.overflow = 'visible';

    // Группа, которая будет вращаться
    const g = document.createElementNS(svgNS, 'g');
    g.setAttribute('id', 'sinWheelGroup');
    g.style.transformOrigin = `${CX}px ${CY}px`;
    g.style.transition = 'transform 0.7s cubic-bezier(0.15, 0.9, 0.25, 1.05)';
    svg.appendChild(g);

    // Сегменты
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

      path.addEventListener('mouseenter', () => {
        path.style.filter = 'brightness(1.35)';
      });
      path.addEventListener('mouseleave', () => {
        path.style.filter = '';
      });
      path.addEventListener('click', () => onSegmentClick(i));

      g.appendChild(path);

      // Текст: латинское название + русское
      // Центр сектора
      const midDeg = startDeg + SEG / 2;

      // Латинское название — по радиусу ближе к краю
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
      tLatin.setAttribute('letter-spacing', '0.5');
      tLatin.textContent = sin.latin;
      // Поворот текста: чтобы читался по радиусу (перпендикулярно радиусу)
      // Верхние сектора читаем слева направо, нижние — тоже, поэтому поворачиваем на midDeg
      const rot = midDeg - 90;
      tLatin.setAttribute('transform', `rotate(${rot} ${pLatin.x} ${pLatin.y})`);
      tLatin.style.pointerEvents = 'none';
      g.appendChild(tLatin);

      // Русское название — ближе к центру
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

    // Центральная втулка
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

  // Вращение к выбранному сегменту
  function onSegmentClick(index) {
    if (spinning) return;
    spinning = true;

    const sin = SINS[index];

    sinResultLatin.textContent = sin.latin;
    sinResultRu.textContent = sin.ru;

    // Центр сегмента в градусах от «верха» (0° = 12 часов, по часовой)
    const segCenter = index * SEG + SEG / 2;

    // Текущий поворот колеса по модулю 360
    const currentMod = ((rotation % 360) + 360) % 360;

    // Нужно повернуть колесо так, чтобы центр сегмента оказался на 0° (под указателем).
    // Если колесо повёрнуто на R, сегмент с центром segCenter оказывается на (segCenter + R) mod 360.
    // Хотим: (segCenter + R_new) mod 360 = 0  =>  R_new = -segCenter mod 360.
    const targetMod = ((360 - segCenter) % 360 + 360) % 360;

    // Дельта от текущего положения
    let delta = targetMod - currentMod;
    if (delta < 0) delta += 360;

    // Добавляем два полных оборота для эффекта
    rotation += delta + 360 * 2;

    const g = document.getElementById('sinWheelGroup');
    if (g) {
      g.style.transform = `rotate(${rotation}deg)`;
    }

    setTimeout(() => { spinning = false; }, 750);
  }

  function openModal() {
    sinModal.classList.add('open');
    sinModal.setAttribute('aria-hidden', 'false');
    sinResultLatin.textContent = '';
    sinResultRu.textContent = '';
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    sinModal.classList.remove('open');
    sinModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  sinBtn.addEventListener('click', openModal);
  sinClose.addEventListener('click', closeModal);
  sinBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sinModal.classList.contains('open')) closeModal();
  });

  buildWheel();
})();
