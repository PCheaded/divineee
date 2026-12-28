(function() {
  const sinBtn = document.getElementById('sinBtn');
  const sinModal = document.getElementById('sinModal');
  const sinBackdrop = document.getElementById('sinBackdrop');
  const sinClose = document.getElementById('sinClose');
  const sinWheel = document.getElementById('sinWheel');
  const sinResultLatin = document.getElementById('sinResultLatin');
  const sinResultRu = document.getElementById('sinResultRu');

  if (!sinBtn || !sinModal || !sinWheel) return;

  // Семь смертных грехов
  const SINS = [
    { latin: 'Superbia',      ru: 'Гордыня',       color: '#7a2e3a' },
    { latin: 'Avaritia',      ru: 'Алчность',      color: '#7a5a2e' },
    { latin: 'Luxuria',       ru: 'Похоть',        color: '#6a2e5a' },
    { latin: 'Invidia',       ru: 'Зависть',       color: '#2e5a3a' },
    { latin: 'Gula',          ru: 'Чревоугодие',   color: '#7a4a2e' },
    { latin: 'Ira',           ru: 'Гнев',          color: '#8a2a2a' },
    { latin: 'Acedia',        ru: 'Уныние',        color: '#2e3a5a' }
  ];

  let rotation = 0; // текущий угол колеса в градусах
  let spinning = false;
  const SEGMENT_ANGLE = 360 / SINS.length;

  // Построение сегментов
  function buildWheel() {
    sinWheel.innerHTML = '';

    SINS.forEach((sin, i) => {
      const seg = document.createElement('div');
      seg.className = 'sin-segment';
      seg.dataset.index = i;

      // Угол начала сегмента
      const angle = i * SEGMENT_ANGLE;

      // Конический градиент для сегмента через clip-path проще:
      // используем rotate + clip-path-треугольник
      seg.style.transform = `rotate(${angle}deg)`;
      seg.style.clipPath = 'polygon(0 0, 100% 0, 100% 100%)';

      const inner = document.createElement('div');
      inner.className = 'sin-segment-inner';
      inner.innerHTML = `<span class="sin-latin">${sin.latin}</span><span class="sin-ru">${sin.ru}</span>`;

      // Текст поворачиваем обратно, чтобы читался по радиусу
      inner.style.transform = `rotate(${SEGMENT_ANGLE / 2 + 90}deg)`;
      inner.style.transformOrigin = '50% 50%';

      // Цвет фона сегмента
      seg.style.background = `radial-gradient(circle at 0% 0%, ${sin.color}dd 0%, ${sin.color}55 60%, #0e1114 100%)`;

      seg.appendChild(inner);

      seg.addEventListener('click', () => onSegmentClick(i));

      sinWheel.appendChild(seg);
    });

    // Центральная втулка
    const hub = document.createElement('div');
    hub.className = 'sin-hub';
    hub.textContent = '✠';
    sinWheel.appendChild(hub);
  }

  // Вращение колеса к выбранному сегменту
  function onSegmentClick(index) {
    if (spinning) return;
    spinning = true;

    const sin = SINS[index];

    // Показываем результат
    sinResultLatin.textContent = sin.latin;
    sinResultRu.textContent = sin.ru;

    // Целевой угол: чтобы сегмент оказался под указателем (сверху, 0°)
    // Сегмент i занимает углы [i*SEG, (i+1)*SEG). Центр — i*SEG + SEG/2.
    // Указатель на 0° сверху. Нужно повернуть колесо так, чтобы центр сегмента встал на 0°
    const segCenter = index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
    const targetRotation = 360 - segCenter + rotation - (rotation % 360);

    // Полные обороты для эффекта
    const currentMod = ((rotation % 360) + 360) % 360;
    let delta = targetRotation - currentMod;
    if (delta < 0) delta += 360;
    rotation += delta + 360 * 2; // два полных оборота

    sinWheel.style.transform = `rotate(${rotation}deg)`;

    setTimeout(() => { spinning = false; }, 700);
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