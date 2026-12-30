(function() {
  const confBtn = document.getElementById('confBtn');
  const confModal = document.getElementById('confModal');
  const confBackdrop = document.getElementById('confBackdrop');
  const confClose = document.getElementById('confClose');

  const confScene = document.getElementById('confScene');
  const confPentagram = document.getElementById('confPentagram');
  const confTheoIcon = document.getElementById('confTheoIcon');
  const confMarquee = document.getElementById('confMarquee');
  const confMarqueeText = document.getElementById('confMarqueeText');

  const stepName = document.getElementById('confStepName');
  const stepReason = document.getElementById('confStepReason');
  const stepWheel = document.getElementById('confStepWheel');
  const stepPrayer = document.getElementById('confStepPrayer');

  const confNameInput = document.getElementById('confNameInput');
  const confNameNext = document.getElementById('confNameNext');
  const confNameError = document.getElementById('confNameError');

  const confReasonInput = document.getElementById('confReasonInput');
  const confReasonNext = document.getElementById('confReasonNext');
  const confReasonError = document.getElementById('confReasonError');
  const confReasonLabel = document.getElementById('confReasonLabel');

  const confWheel = document.getElementById('confWheel');
  const confWheelResult = document.getElementById('confWheelResult');
  const confWheelLabel = document.getElementById('confWheelLabel');

  const confPrayerTimer = document.getElementById('confPrayerTimer');
  const confPrayerLabel = document.getElementById('confPrayerLabel');
  const confPrayerText = document.getElementById('confPrayerText');
  const confStopBtn = document.getElementById('confStopBtn');

  const confDialog = document.getElementById('confDialog');
  const confDialogSpeaker = document.getElementById('confDialogSpeaker');
  const confDialogLine = document.getElementById('confDialogLine');
  const confDialogChoices = document.getElementById('confDialogChoices');

  if (!confBtn || !confModal) return;

  // Икона Теодора (локальный файл)
  if (confTheoIcon) {
    confTheoIcon.style.backgroundImage = "url('img/TheoIcon.jpg')";
  }

  const SINS = [
    { latin: 'Superbia',  ru: 'Гордыня',     color: '#7a2e3a' },
    { latin: 'Avaritia',  ru: 'Алчность',    color: '#7a5a2e' },
    { latin: 'Luxuria',   ru: 'Похоть',      color: '#6a2e5a' },
    { latin: 'Invidia',   ru: 'Зависть',     color: '#2e5a3a' },
    { latin: 'Gula',      ru: 'Чревоугодие', color: '#7a4a2e' },
    { latin: 'Ira',       ru: 'Гнев',        color: '#8a2a2a' },
    { latin: 'Acedia',    ru: 'Уныние',      color: '#2e3a5a' }
  ];

  const LATIN_LINES = {
    default: 'Confiteor Deo omnipotenti · Quia peccavi nimis · Mea culpa · Mea maxima culpa · Kyrie eleison · Christe eleison · Amen · ',
    god: 'Domine Deus · Pater caelestis · Peccavi tibi · Miserere mei · Secundum magnam misericordiam tuam · Amen · ',
    iris: 'In nomine Patris et Filii et Spiritus Sancti · Spiritus Sanctus · Mater dolorosa · Via tenebrosa · Lux in tenebris · Amen · ',
    theodore: 'Filius Descendentis · Theodorus · Miserere mei · Peccavi · In tenebris lux · Amen · '
  };

  let stage = 'name';
  let targetName = '';
  let reasonText = '';
  let mode = 'default'; // default | god | iris | theodore
  let chosenSin = null;

  let prayerInterval = null;
  let prayerTimeout = null;
  let prayerStartTime = 0;
  let prayerDuration = 60;

  let audio = null;

  // ---- Регулярки ----
  const IRIS_REGEX = /(?:^|[^а-яёa-z])(ир(?:а|ина|инка|ишка|очка|очк|уля|уль|ка|ы|е|у|ой|ин|ам|ами|ах)?|сошедш(?:ая|ей|ую|ею|аяся|ейся))(?=$|[^а-яёa-z])/giu;
  const THEODORE_REGEX = /(?:^|[^а-яёa-z])(теодор|феодор|теодора|теодору|теодором|феодора|феодору|феодором|сын\s+сошедшей|сына\s+сошедшей|сыну\s+сошедшей|сыном\s+сошедшей)(?=$|[^а-яёa-z])/giu;

  function isIrisName(name) {
    IRIS_REGEX.lastIndex = 0;
    return !!name.match(IRIS_REGEX);
  }

  function isTheodoreName(name) {
    THEODORE_REGEX.lastIndex = 0;
    return !!name.match(THEODORE_REGEX);
  }

  function isGodName(name) {
    const n = name.trim().toLowerCase();
    return n === 'бог' || n === 'богъ' || n === 'господь' || n === 'боже';
  }

  function pad2(n) { return String(n).padStart(2, '0'); }
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${pad2(m)}:${pad2(s)}`;
  }

  function hideAllSteps() {
    if (stepName) stepName.style.display = 'none';
    if (stepReason) stepReason.style.display = 'none';
    if (stepWheel) stepWheel.style.display = 'none';
    if (stepPrayer) stepPrayer.style.display = 'none';
    if (confDialog) confDialog.style.display = 'none';
  }

  function scrollDialogIntoView() {
    if (confDialog && confDialog.scrollIntoView) {
      try { confDialog.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
    }
  }

  function startChoir() {
    const audios = [
      document.getElementById('choirAudio1'),
      document.getElementById('choirAudio2')
    ].filter(Boolean);
    if (audios.length === 0) return;

    const idx = Math.floor(Math.random() * audios.length);
    audio = audios[idx];

    let vol = 0.7;
    try {
      const saved = localStorage.getItem('divine_volume');
      if (saved !== null) {
        const v = parseFloat(saved);
        if (!isNaN(v) && v >= 0 && v <= 1) vol = v;
      }
    } catch (e) {}

    audios.forEach(a => { try { a.pause(); } catch (e) {} });
    try {
      audio.currentTime = 0;
      audio.volume = vol;
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
  }

  function stopChoir() {
    if (audio) {
      try { audio.pause(); } catch (e) {}
      audio = null;
    }
  }

  function startMarquee(text) {
    if (!confMarquee || !confMarqueeText) return;
    confMarqueeText.textContent = text;
    confMarqueeText.style.animation = 'none';
    void confMarqueeText.offsetWidth;
    confMarqueeText.style.animation = '';
    confMarquee.classList.add('active');
  }

  function stopMarquee() {
    if (!confMarquee) return;
    confMarquee.classList.remove('active');
    if (confMarqueeText) confMarqueeText.textContent = '';
  }

  function buildPentagram() {
    if (!confPentagram) return;
    confPentagram.innerHTML = '';
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');

    const circle = document.createElementNS(NS, 'circle');
    circle.setAttribute('cx', '100');
    circle.setAttribute('cy', '100');
    circle.setAttribute('r', '90');
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', '#b05ad8');
    circle.setAttribute('stroke-width', '2');
    circle.setAttribute('opacity', '0.8');
    svg.appendChild(circle);

    const pts = [];
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      pts.push({ x: 100 + 88 * Math.cos(angle), y: 100 + 88 * Math.sin(angle) });
    }
    const order = [0, 2, 4, 1, 3, 0];
    const path = document.createElementNS(NS, 'path');
    let d = '';
    order.forEach((idx, i) => {
      const p = pts[idx];
      d += (i === 0 ? 'M ' : 'L ') + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' ';
    });
    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#d85af0');
    path.setAttribute('stroke-width', '2.5');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('opacity', '0.9');
    svg.appendChild(path);

    confPentagram.appendChild(svg);
  }

  function resetUI() {
    if (prayerInterval) { clearInterval(prayerInterval); prayerInterval = null; }
    if (prayerTimeout) { clearTimeout(prayerTimeout); prayerTimeout = null; }
    stopChoir();
    stopMarquee();

    stage = 'name';
    targetName = '';
    reasonText = '';
    mode = 'default';
    chosenSin = null;

    confNameInput.value = '';
    confReasonInput.value = '';
    confNameError.textContent = '';
    confReasonError.textContent = '';
    confWheelResult.textContent = '';

    hideAllSteps();
    if (stepName) stepName.style.display = 'block';

    confScene.classList.remove('iris-mode', 'theodore-mode');
    confPentagram.classList.remove('active');
    confPentagram.innerHTML = '';

    confPrayerTimer.textContent = '01:00';
    confStopBtn.textContent = 'Прервать';
    confStopBtn.onclick = null;
  }

  confNameNext.addEventListener('click', () => {
    const name = confNameInput.value.trim();
    if (!name) {
      confNameError.textContent = 'Впиши имя.';
      return;
    }
    confNameError.textContent = '';
    targetName = name;

    // Сначала Теодор, чтобы «сын Сошедшей» не ловился как Сошедшая
    if (isTheodoreName(name)) {
      mode = 'theodore';
      startTheodoreDialog();
      return;
    }

    if (isIrisName(name)) {
      mode = 'iris';
      startIrisDialog();
      return;
    }

    if (isGodName(name)) {
      mode = 'god';
      hideAllSteps();
      stepWheel.style.display = 'block';
      confWheelLabel.textContent = 'Какой грех ты хочешь закрыть?';
      buildWheel();
      return;
    }

    mode = 'default';
    hideAllSteps();
    stepReason.style.display = 'block';
    confReasonLabel.textContent = `За что ты извиняешься перед «${name}»?`;
    confReasonInput.focus();
  });

  confReasonNext.addEventListener('click', () => {
    const text = confReasonInput.value.trim();
    if (!text) {
      confReasonError.textContent = 'Опиши, за что извиняешься.';
      return;
    }
    confReasonError.textContent = '';
    reasonText = text;
    hideAllSteps();
    stepWheel.style.display = 'block';
    confWheelLabel.textContent = 'Какой грех ты хочешь закрыть?';
    buildWheel();
  });

  function buildWheel() {
    confWheel.innerHTML = '';
    confWheelResult.textContent = '';

    const N = SINS.length;
    const SEG = 360 / N;
    const SIZE = 320;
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

    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.display = 'block';
    svg.style.overflow = 'visible';

    const g = document.createElementNS(NS, 'g');
    g.style.transformOrigin = `${CX}px ${CY}px`;
    g.style.transition = 'transform 0.7s cubic-bezier(0.15, 0.9, 0.25, 1.05)';
    svg.appendChild(g);

    let rotation = 0;
    let spinning = false;

    SINS.forEach((sin, i) => {
      const startDeg = i * SEG;
      const endDeg = (i + 1) * SEG;

      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', sectorPath(startDeg, endDeg));
      path.setAttribute('fill', sin.color);
      path.setAttribute('stroke', '#0e1114');
      path.setAttribute('stroke-width', '2');
      path.style.cursor = 'pointer';
      path.style.transition = 'filter 0.2s';

      path.addEventListener('mouseenter', () => { path.style.filter = 'brightness(1.35)'; });
      path.addEventListener('mouseleave', () => { path.style.filter = ''; });

      const midDeg = startDeg + SEG / 2;
      const rot = midDeg - 90;

      const pLatin = polar(CX, CY, R * 0.66, midDeg);
      const tLatin = document.createElementNS(NS, 'text');
      tLatin.setAttribute('x', pLatin.x);
      tLatin.setAttribute('y', pLatin.y);
      tLatin.setAttribute('text-anchor', 'middle');
      tLatin.setAttribute('dominant-baseline', 'middle');
      tLatin.setAttribute('fill', '#f3e1c2');
      tLatin.setAttribute('font-family', 'Cinzel, Times New Roman, serif');
      tLatin.setAttribute('font-size', '13');
      tLatin.setAttribute('font-weight', '500');
      tLatin.textContent = sin.latin;
      tLatin.setAttribute('transform', `rotate(${rot} ${pLatin.x} ${pLatin.y})`);
      tLatin.style.pointerEvents = 'none';
      g.appendChild(tLatin);

      const pRu = polar(CX, CY, R * 0.42, midDeg);
      const tRu = document.createElementNS(NS, 'text');
      tRu.setAttribute('x', pRu.x);
      tRu.setAttribute('y', pRu.y);
      tRu.setAttribute('text-anchor', 'middle');
      tRu.setAttribute('dominant-baseline', 'middle');
      tRu.setAttribute('fill', '#bfb09a');
      tRu.setAttribute('font-family', 'Inter, Segoe UI, sans-serif');
      tRu.setAttribute('font-size', '8');
      tRu.setAttribute('letter-spacing', '1');
      tRu.textContent = sin.ru.toUpperCase();
      tRu.setAttribute('transform', `rotate(${rot} ${pRu.x} ${pRu.y})`);
      tRu.style.pointerEvents = 'none';
      g.appendChild(tRu);

      path.addEventListener('click', () => {
        if (spinning) return;
        spinning = true;
        chosenSin = sin;

        const segCenter = i * SEG + SEG / 2;
        const currentMod = ((rotation % 360) + 360) % 360;
        const targetMod = ((360 - segCenter) % 360 + 360) % 360;
        let delta = targetMod - currentMod;
        if (delta < 0) delta += 360;
        rotation += delta + 360 * 2;
        g.style.transform = `rotate(${rotation}deg)`;

        confWheelResult.textContent = `${sin.latin} · ${sin.ru}`;

        setTimeout(() => {
          spinning = false;
          startPrayer();
        }, 900);
      });

      g.appendChild(path);
    });

    const hub = document.createElementNS(NS, 'circle');
    hub.setAttribute('cx', CX);
    hub.setAttribute('cy', CY);
    hub.setAttribute('r', R * 0.13);
    hub.setAttribute('fill', '#0e0d0b');
    hub.setAttribute('stroke', '#4a3a3a');
    hub.setAttribute('stroke-width', '2');
    g.appendChild(hub);

    const hubText = document.createElementNS(NS, 'text');
    hubText.setAttribute('x', CX);
    hubText.setAttribute('y', CY);
    hubText.setAttribute('text-anchor', 'middle');
    hubText.setAttribute('dominant-baseline', 'central');
    hubText.setAttribute('fill', '#6a4a4a');
    hubText.setAttribute('font-size', '20');
    hubText.textContent = '✠';
    hubText.style.pointerEvents = 'none';
    g.appendChild(hubText);

    confWheel.appendChild(svg);
  }

  // ============================================================
  // ДИАЛОГ СОШЕДШЕЙ
  // ============================================================
  function startIrisDialog() {
    stage = 'dialog';
    hideAllSteps();
    confDialog.style.display = 'block';

    confDialogSpeaker.textContent = 'Сошедшая';
    confDialogLine.textContent = 'Ты пришёл ко мне. Назови своё имя ещё раз — я хочу услышать его.';
    confDialogChoices.innerHTML = '';

    const choices = [
      { text: '«Прости меня»' },
      { text: '«Я хочу вымолить свой грех»' },
      { text: '«Я не знаю, зачем пришёл»' }
    ];

    choices.forEach(c => {
      const btn = document.createElement('button');
      btn.className = 'conf-dialog-choice';
      btn.textContent = c.text;
      btn.addEventListener('click', () => showIrisDialog2());
      confDialogChoices.appendChild(btn);
    });

    scrollDialogIntoView();
  }

  function showIrisDialog2() {
    confDialogLine.textContent = 'Хорошо. Я слышу тебя. Выбери, что ты хочешь закрыть — и я приму твою молитву.';
    confDialogChoices.innerHTML = '';

    const btn = document.createElement('button');
    btn.className = 'conf-dialog-choice';
    btn.textContent = 'Выбрать грех →';
    btn.addEventListener('click', () => {
      confDialog.style.display = 'none';
      stepWheel.style.display = 'block';
      confWheelLabel.textContent = 'Какой грех ты хочешь закрыть?';
      buildWheel();
    });
    confDialogChoices.appendChild(btn);
  }

  // ============================================================
  // ДИАЛОГ ТЕОДОРА (стоический)
  // ============================================================
  function startTheodoreDialog() {
    stage = 'dialog';
    hideAllSteps();
    confDialog.style.display = 'block';

    confDialogSpeaker.textContent = 'Теодор';
    confDialogLine.textContent = 'Говори. Я не сужу и не утешаю — я слушаю.';
    confDialogChoices.innerHTML = '';

    const choices = [
      { text: '«Я пришёл вымолить свой грех»' },
      { text: '«Я не знаю, с чего начать»' },
      { text: '«Я просто хочу, чтобы кто-то услышал»' }
    ];

    choices.forEach(c => {
      const btn = document.createElement('button');
      btn.className = 'conf-dialog-choice';
      btn.textContent = c.text;
      btn.addEventListener('click', () => showTheodoreDialog2());
      confDialogChoices.appendChild(btn);
    });

    scrollDialogIntoView();
  }

  function showTheodoreDialog2() {
    confDialogLine.textContent = 'Выбор за тобой. Назови грех, который хочешь закрыть, — и я приму твою молитву. Без лишних слов.';
    confDialogChoices.innerHTML = '';

    const btn = document.createElement('button');
    btn.className = 'conf-dialog-choice';
    btn.textContent = 'Назвать грех →';
    btn.addEventListener('click', () => {
      confDialog.style.display = 'none';
      stepWheel.style.display = 'block';
      confWheelLabel.textContent = 'Какой грех ты хочешь закрыть перед Теодором?';
      buildWheel();
    });
    confDialogChoices.appendChild(btn);
  }

  // ============================================================
  // МОЛИТВА
  // ============================================================
  function startPrayer() {
    stage = 'prayer';
    hideAllSteps();
    stepPrayer.style.display = 'block';

    const isIris = mode === 'iris';
    const isGod = mode === 'god';
    const isTheodore = mode === 'theodore';

    confScene.classList.remove('iris-mode', 'theodore-mode');

    if (isTheodore) {
      confScene.classList.add('iris-mode', 'theodore-mode');
      if (confPentagram) {
        buildPentagram();
        confPentagram.classList.add('active');
      }
      startMarquee(LATIN_LINES.theodore);
      confPrayerLabel.textContent = 'Молитва Теодору · хор · тишина';
    } else if (isIris) {
      confScene.classList.add('iris-mode');
      if (confPentagram) {
        buildPentagram();
        confPentagram.classList.add('active');
      }
      startMarquee(LATIN_LINES.iris);
      confPrayerLabel.textContent = 'Молитва Сошедшей · хор · тишина';
    } else if (isGod) {
      if (confPentagram) {
        confPentagram.classList.remove('active');
        confPentagram.innerHTML = '';
      }
      startMarquee(LATIN_LINES.god);
      confPrayerLabel.textContent = 'Молитва Господу · хор · тишина';
    } else {
      if (confPentagram) {
        confPentagram.classList.remove('active');
        confPentagram.innerHTML = '';
      }
      startMarquee(LATIN_LINES.default);
      confPrayerLabel.textContent = `Молитва · ${targetName} · хор · тишина`;
    }

    let textParts = [];
    if (isTheodore) {
      textParts.push('О Теодор, сын Сошедшей, услышь меня.');
      textParts.push(`Я пришёл к тебе с именем «${targetName}».`);
    } else if (isIris) {
      textParts.push('О Сошедшая, услышь меня.');
      textParts.push(`Я пришёл к тебе с именем «${targetName}».`);
    } else if (isGod) {
      textParts.push('Господи, услышь меня.');
    } else {
      textParts.push(`Я извиняюсь перед «${targetName}».`);
    }
    if (reasonText) textParts.push(`За: ${reasonText}`);
    if (chosenSin) textParts.push(`Грех: ${chosenSin.latin} (${chosenSin.ru}).`);
    textParts.push('Да будет воля Твоя. Аминь.');
    confPrayerText.textContent = textParts.join(' ');

    prayerStartTime = Date.now();
    prayerDuration = 60;
    confPrayerTimer.textContent = formatTime(prayerDuration);

    startChoir();

    if (prayerInterval) clearInterval(prayerInterval);
    prayerInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - prayerStartTime) / 1000);
      const remaining = Math.max(0, prayerDuration - elapsed);
      confPrayerTimer.textContent = formatTime(remaining);
      if (remaining <= 0) finishPrayer();
    }, 200);

    if (prayerTimeout) clearTimeout(prayerTimeout);
    prayerTimeout = setTimeout(finishPrayer, prayerDuration * 1000);
  }

  function finishPrayer() {
    if (prayerInterval) { clearInterval(prayerInterval); prayerInterval = null; }
    if (prayerTimeout) { clearTimeout(prayerTimeout); prayerTimeout = null; }
    stopChoir();
    stopMarquee();

    confPrayerTimer.textContent = '00:00';
    confPrayerLabel.textContent = 'Молитва завершена';
    confPrayerText.innerHTML = `<span style="color:#ffe0a0;">Грех вымолен. Пламя приняло молитву.</span>`;

    confStopBtn.textContent = 'Закрыть';
    confStopBtn.onclick = () => closeModal();
  }

  confStopBtn.addEventListener('click', () => {
    if (stage === 'prayer') {
      if (confStopBtn.textContent === 'Закрыть') {
        closeModal();
      } else {
        finishPrayer();
      }
    } else {
      closeModal();
    }
  });

  function openModal() {
    resetUI();
    buildPentagram();
    confModal.classList.add('open');
    confModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => confNameInput.focus(), 100);
  }

  function closeModal() {
    resetUI();
    confModal.classList.remove('open');
    confModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  confBtn.addEventListener('click', openModal);
  confClose.addEventListener('click', closeModal);
  confBackdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && confModal.classList.contains('open')) closeModal();
  });

  confNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); confNameNext.click(); }
  });

  buildPentagram();
})();