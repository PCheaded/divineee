(function() {
  window.SinGames = window.SinGames || {};

  window.SinGames.invidia = function(container, sinData) {
    container.innerHTML = '';

    // ---- Данные ----
    const TRAITS = [
      { id: 'beauty',   name: 'Красота',        icon: '💫' },
      { id: 'mind',     name: 'Ум',             icon: '🧠' },
      { id: 'wealth',   name: 'Богатство',      icon: '💰' },
      { id: 'fame',     name: 'Слава',          icon: '🌟' },
      { id: 'freedom',  name: 'Свобода',        icon: '🕊️' },
      { id: 'will',     name: 'Сила воли',      icon: '⚡' },
      { id: 'charm',    name: 'Обаяние',        icon: '🎭' },
      { id: 'talent',   name: 'Талант',         icon: '🎨' },
      { id: 'health',   name: 'Здоровье',       icon: '💪' },
      { id: 'calm',     name: 'Спокойствие',    icon: '🧘' },
      { id: 'luck',     name: 'Удача',          icon: '🍀' },
      { id: 'courage',  name: 'Смелость',       icon: '🦁' }
    ];

    const TAUNTS = [
      'Представил? Представляй, он всё равно будет лучше, чем ты.',
      'Красиво вышло. Жаль, что это не про тебя.',
      'Идеальный портрет. Слишком идеальный для тебя.',
      'Ты собрал его из лучших черт. Себе ты такого не соберёшь.',
      'Завидовать — не грех. Грех — ничего не делать.',
      'Он уже такой. А ты всё ещё выбираешь.',
      'Смотри-ка, целый человек. А ты — набор зависти.',
      'Хороший портрет. В зеркале ты увидишь другое.',
      'Ты дал ему всё. Себе не оставил ничего.',
      'Он — твой идеал. Он — не ты. И никогда не будет.'
    ];

    const CHOSEN_COUNT = 3;

    // ---- Состояние игры ----
    const state = {
      step: 'names',
      enemies: [],
      currentEnemyIndex: 0,
      chosenTraits: [],
      chosenTraitIds: new Set(),
      wheelRotation: 0,
      spinning: false
    };

    // ---- Корневой контейнер ----
    const wrap = document.createElement('div');
    wrap.className = 'inv-game';
    container.appendChild(wrap);

    const stage = document.createElement('div');
    stage.className = 'game-stage inv-stage';
    wrap.appendChild(stage);

    // ============================================================
    // ШАГ 1: ИМЕНА
    // ============================================================
    function renderNamesStage() {
      state.step = 'names';
      stage.innerHTML = '';

      const title = document.createElement('div');
      title.className = 'inv-title';
      title.textContent = 'Кого ты хочешь возненавидеть?';
      stage.appendChild(title);

      const hint = document.createElement('div');
      hint.className = 'inv-hint';
      hint.textContent = `Введи ${CHOSEN_COUNT} имени — по одному на строку.`;
      stage.appendChild(hint);

      const inputs = document.createElement('div');
      inputs.className = 'inv-inputs';
      stage.appendChild(inputs);

      for (let i = 0; i < CHOSEN_COUNT; i++) {
               const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'inv-input';
        inp.id = `invEnemyName${i + 1}`;
        inp.name = `enemy${i + 1}`;
        inp.placeholder = `Имя врага №${i + 1}`;
        inp.maxLength = 30;
        inputs.appendChild(inp);
      }

      const btn = document.createElement('button');
      btn.className = 'inv-btn';
      btn.textContent = 'Дальше →';
      stage.appendChild(btn);

      const err = document.createElement('div');
      err.className = 'inv-error';
      stage.appendChild(err);

      btn.addEventListener('click', () => {
        const names = Array.from(inputs.querySelectorAll('.inv-input'))
          .map(i => i.value.trim())
          .filter(Boolean);

        if (names.length < CHOSEN_COUNT) {
          err.textContent = `Нужно ${CHOSEN_COUNT} имени. Не хватает ${CHOSEN_COUNT - names.length}.`;
          return;
        }

        state.enemies = names;
        state.currentEnemyIndex = 0;
        state.chosenTraits = [];
        state.chosenTraitIds = new Set();
        state.wheelRotation = 0;
        state.spinning = false;

        renderWheelStage();
      });

      inputs.querySelectorAll('.inv-input').forEach((inp, i, arr) => {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (i < arr.length - 1) arr[i + 1].focus();
            else btn.click();
          }
        });
      });

      inputs.querySelector('.inv-input')?.focus();
    }

    // ============================================================
    // ШАГ 2: КОЛЕСО ЧЕРТ
    // ============================================================
    function renderWheelStage() {
      state.step = 'wheel';
      state.spinning = false;
      stage.innerHTML = '';

      const enemyName = state.enemies[state.currentEnemyIndex];

      const header = document.createElement('div');
      header.className = 'inv-wheel-header';
      header.innerHTML = `
        <div class="inv-enemy-label">Враг:</div>
        <div class="inv-enemy-name">${escapeHtml(enemyName)}</div>
        <div class="inv-step">Черта ${state.currentEnemyIndex + 1} из ${CHOSEN_COUNT}</div>
      `;
      stage.appendChild(header);

      const prompt = document.createElement('div');
      prompt.className = 'inv-prompt';
      prompt.textContent = 'Что ты хочешь у него забрать?';
      stage.appendChild(prompt);

      const wheelWrap = document.createElement('div');
      wheelWrap.className = 'inv-wheel-wrap';
      stage.appendChild(wheelWrap);

      const pointer = document.createElement('div');
      pointer.className = 'inv-pointer';
      wheelWrap.appendChild(pointer);

      const wheel = document.createElement('div');
      wheel.className = 'inv-wheel';
      wheelWrap.appendChild(wheel);

      const center = document.createElement('div');
      center.className = 'inv-wheel-center';
      center.innerHTML = '<span>Выбери черту</span>';
      wheelWrap.appendChild(center);

      const N = TRAITS.length;
      const SEG = 360 / N;
      const SIZE = 360;
      const CX = SIZE / 2;
      const CY = SIZE / 2;
      const R = SIZE / 2 - 4;

      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      svg.style.display = 'block';
      svg.style.overflow = 'visible';

      const g = document.createElementNS(svgNS, 'g');
      g.style.transformOrigin = `${CX}px ${CY}px`;
      g.style.transition = 'transform 0.6s cubic-bezier(0.15, 0.9, 0.25, 1.05)';
      // Применяем текущий поворот сразу — чтобы колесо не «прыгало»
      g.style.transform = `rotate(${state.wheelRotation}deg)`;
      svg.appendChild(g);

      const palette = [
        '#3a4a5a', '#4a5a6a', '#5a6a7a', '#6a7a8a',
        '#7a8a9a', '#5a5a6a', '#4a4a5a', '#3a3a4a',
        '#5a6a5a', '#6a7a6a', '#4a5a5a', '#3a4a4a'
      ];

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

      // Обработчик клика — всегда использует текущие g, center и state
      function handleTraitClick(index) {
        if (state.spinning) return;

        const trait = TRAITS[index];
        if (!trait) return;
        if (state.chosenTraitIds.has(trait.id)) return;

        state.spinning = true;

        // Целевой поворот
        const segCenter = index * SEG + SEG / 2;
        const currentMod = ((state.wheelRotation % 360) + 360) % 360;
        const targetMod = ((360 - segCenter) % 360 + 360) % 360;
        let delta = targetMod - currentMod;
        if (delta < 0) delta += 360;
        state.wheelRotation += delta + 360 * 2;

        g.style.transform = `rotate(${state.wheelRotation}deg)`;

        // Подсветка
        g.querySelectorAll('path').forEach((p, i) => {
          p.style.filter = i === index ? 'brightness(1.6) drop-shadow(0 0 10px #ffd080)' : '';
        });

        center.innerHTML = `<span style="color:#ffe0a0;">${trait.icon} ${escapeHtml(trait.name)}</span>`;

        // Фиксация выбора через 750 мс
        setTimeout(() => {
          state.chosenTraits.push({ enemy: state.enemies[state.currentEnemyIndex], trait });
          state.chosenTraitIds.add(trait.id);
          state.currentEnemyIndex++;

          if (state.currentEnemyIndex < CHOSEN_COUNT) {
            renderWheelStage();
          } else {
            renderResultStage();
          }
        }, 750);
      }

      // Строим сегменты
      TRAITS.forEach((trait, i) => {
        const startDeg = i * SEG;
        const endDeg = (i + 1) * SEG;
        const isUsed = state.chosenTraitIds.has(trait.id);

        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', sectorPath(startDeg, endDeg));
        path.setAttribute('fill', isUsed ? '#1a1e23' : palette[i % palette.length]);
        path.setAttribute('stroke', '#0e1114');
        path.setAttribute('stroke-width', '1.5');
        path.style.opacity = isUsed ? '0.35' : '1';
        path.style.cursor = isUsed ? 'not-allowed' : 'pointer';
        path.style.transition = 'filter 0.2s';

        if (!isUsed) {
          path.addEventListener('mouseenter', () => { path.style.filter = 'brightness(1.4)'; });
          path.addEventListener('mouseleave', () => { path.style.filter = ''; });
          path.addEventListener('click', () => handleTraitClick(i));
        }

        g.appendChild(path);

        const midDeg = startDeg + SEG / 2;
        const rot = midDeg - 90;

        const pIcon = polar(CX, CY, R * 0.72, midDeg);
        const tIcon = document.createElementNS(svgNS, 'text');
        tIcon.setAttribute('x', pIcon.x);
        tIcon.setAttribute('y', pIcon.y);
        tIcon.setAttribute('text-anchor', 'middle');
        tIcon.setAttribute('dominant-baseline', 'middle');
        tIcon.setAttribute('font-size', '18');
        tIcon.textContent = trait.icon;
        tIcon.setAttribute('transform', `rotate(${rot} ${pIcon.x} ${pIcon.y})`);
        tIcon.style.pointerEvents = 'none';
        tIcon.style.opacity = isUsed ? '0.35' : '1';
        g.appendChild(tIcon);

        const pName = polar(CX, CY, R * 0.45, midDeg);
        const tName = document.createElementNS(svgNS, 'text');
        tName.setAttribute('x', pName.x);
        tName.setAttribute('y', pName.y);
        tName.setAttribute('text-anchor', 'middle');
        tName.setAttribute('dominant-baseline', 'middle');
        tName.setAttribute('fill', isUsed ? '#5a5a5a' : '#e8e0d0');
        tName.setAttribute('font-family', 'Inter, Segoe UI, sans-serif');
        tName.setAttribute('font-size', '9');
        tName.setAttribute('font-weight', '600');
        tName.setAttribute('letter-spacing', '0.5');
        tName.textContent = isUsed ? '— — —' : trait.name.toUpperCase();
        tName.setAttribute('transform', `rotate(${rot} ${pName.x} ${pName.y})`);
        tName.style.pointerEvents = 'none';
        g.appendChild(tName);
      });

      const hub = document.createElementNS(svgNS, 'circle');
      hub.setAttribute('cx', CX);
      hub.setAttribute('cy', CY);
      hub.setAttribute('r', R * 0.14);
      hub.setAttribute('fill', '#0e0d0b');
      hub.setAttribute('stroke', '#5a6a7a');
      hub.setAttribute('stroke-width', '2');
      g.appendChild(hub);

      wheel.appendChild(svg);
    }

    // ============================================================
    // ШАГ 3: РЕЗУЛЬТАТ
    // ============================================================
    function renderResultStage() {
      state.step = 'result';
      state.spinning = false;
      stage.innerHTML = '';

      const title = document.createElement('div');
      title.className = 'inv-title';
      title.textContent = 'Идеальный портрет';
      stage.appendChild(title);

      const portrait = document.createElement('div');
      portrait.className = 'inv-portrait';
      stage.appendChild(portrait);

      state.chosenTraits.forEach((ct, i) => {
        const card = document.createElement('div');
        card.className = 'inv-trait-card';
        card.style.animationDelay = (i * 0.15) + 's';
        card.innerHTML = `
          <div class="inv-trait-icon">${ct.trait.icon}</div>
          <div class="inv-trait-body">
            <div class="inv-trait-name">${escapeHtml(ct.trait.name)}</div>
            <div class="inv-trait-from">взято у <b>${escapeHtml(ct.enemy)}</b></div>
          </div>
        `;
        portrait.appendChild(card);
      });

      const taunt = document.createElement('div');
      taunt.className = 'inv-taunt';
      stage.appendChild(taunt);
      taunt.textContent = TAUNTS[Math.floor(Math.random() * TAUNTS.length)];

      const actions = document.createElement('div');
      actions.className = 'inv-actions';
      stage.appendChild(actions);

      const againBtn = document.createElement('button');
      againBtn.className = 'inv-btn inv-btn-again';
      againBtn.textContent = 'Заново';
      actions.appendChild(againBtn);

      const nextTauntBtn = document.createElement('button');
      nextTauntBtn.className = 'inv-btn inv-btn-next';
      nextTauntBtn.textContent = 'Ещё фразу';
      actions.appendChild(nextTauntBtn);

      againBtn.addEventListener('click', () => {
        state.enemies = [];
        state.chosenTraits = [];
        state.chosenTraitIds = new Set();
        state.currentEnemyIndex = 0;
        state.wheelRotation = 0;
        state.spinning = false;
        renderNamesStage();
      });

      nextTauntBtn.addEventListener('click', () => {
        let next;
        do {
          next = TAUNTS[Math.floor(Math.random() * TAUNTS.length)];
        } while (next === taunt.textContent && TAUNTS.length > 1);
        taunt.textContent = next;
      });
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    renderNamesStage();
  };
})();
