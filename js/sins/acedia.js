(function() {
  window.SinGames = window.SinGames || {};

  window.SinGames.acedia = function(container, sinData) {
    let cleanupFns = [];
    let currentTab = 'alarm';

    container.innerHTML = '';

    const tabs = document.createElement('div');
    tabs.className = 'game-tabs';
    tabs.innerHTML = `
      <button class="game-tab active" data-tab="alarm">Ещё пять минуточек</button>
      <button class="game-tab" data-tab="couch">Вечный диван</button>
    `;
    container.appendChild(tabs);

    const stage = document.createElement('div');
    stage.className = 'game-stage';
    container.appendChild(stage);

    // ============================================================
    // ВАРИАНТ 1: КЛИКЕР БУДИЛЬНИКА
    // ============================================================
    function buildAlarmStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'ace-alarm';
      stage.appendChild(wrap);

      const info = document.createElement('div');
      info.className = 'ace-alarm-info';
      wrap.appendChild(info);

      const clockBox = document.createElement('div');
      clockBox.className = 'ace-clock';
      wrap.appendChild(clockBox);

      const clockFace = document.createElement('div');
      clockFace.className = 'ace-clock-face';
      clockBox.appendChild(clockFace);

      const alarmBtn = document.createElement('button');
      alarmBtn.className = 'ace-alarm-btn';
      alarmBtn.innerHTML = '⏰<span>НАЖМИ</span>';
      clockBox.appendChild(alarmBtn);

      const ringBar = document.createElement('div');
      ringBar.className = 'ace-ring-bar';
      ringBar.innerHTML = '<div class="ace-ring-fill" id="aceRingFill"></div>';
      wrap.appendChild(ringBar);

      const ringFill = wrap.querySelector('#aceRingFill');

      const restartBtn = document.createElement('button');
      restartBtn.className = 'lux-restart';
      restartBtn.textContent = 'Начать заново';
      restartBtn.style.display = 'none';
      wrap.appendChild(restartBtn);

      // ---- Состояние ----
      const INTERVAL = 5000;     // 5 секунд между нажатиями
      const RING_DURATION = 5000; // длительность тревоги, если не нажали
      let lastPressTime = 0;
      let alarmActive = false;
      let gameOver = false;
      let ringStart = 0;
      let rafId = null;
      let pressCount = 0;
      let totalTime = 0;
      let startTime = 0;

      function updateInfo() {
        totalTime = (performance.now() - startTime) / 1000;
        info.innerHTML = `
          <span>Нажатий: <b>${pressCount}</b></span>
          <span>Время: <b>${totalTime.toFixed(1)}с</b></span>
        `;
      }

      function resetAlarm() {
        alarmActive = false;
        ringStart = 0;
        ringFill.style.width = '0%';
        clockBox.classList.remove('ringing');
        alarmBtn.classList.remove('ringing');
      }

      function pressAlarm() {
        if (gameOver) return;

        if (alarmActive) {
          // Успели нажать во время тревоги — сбрасываем
          resetAlarm();
        } else {
          // Обычное нажатие — сбрасываем таймер
          lastPressTime = performance.now();
        }

        pressCount++;
                if (window.Achievements && pressCount >= 20) window.Achievements.unlock('ace_alarm_20');
        alarmBtn.classList.add('pressed');
        setTimeout(() => alarmBtn.classList.remove('pressed'), 120);
        updateInfo();
      }

      alarmBtn.addEventListener('click', pressAlarm);
      alarmBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        pressAlarm();
      }, { passive: false });

      function startGame() {
        gameOver = false;
        alarmActive = false;
        pressCount = 0;
        startTime = performance.now();
        lastPressTime = performance.now();
        resetAlarm();
        restartBtn.style.display = 'none';
        updateInfo();

        if (rafId) cancelAnimationFrame(rafId);
        loop();
      }

      function loop() {
        if (gameOver) return;
        const now = performance.now();

        if (!alarmActive) {
          const sincePress = now - lastPressTime;
          if (sincePress >= INTERVAL) {
            // Тревога!
            alarmActive = true;
            ringStart = now;
            clockBox.classList.add('ringing');
            alarmBtn.classList.add('ringing');
          }
        } else {
          const ringElapsed = now - ringStart;
          const pct = Math.min(100, (ringElapsed / RING_DURATION) * 100);
          ringFill.style.width = pct + '%';

          if (ringElapsed >= RING_DURATION) {
            // Проигрыш
            endGame();
                    if (window.Achievements) window.Achievements.unlock('ace_alarm');
            return;
          }
        }

        updateInfo();
        rafId = requestAnimationFrame(loop);
      }

      function endGame() {
        gameOver = true;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        alarmActive = false;
        clockBox.classList.remove('ringing');
        alarmBtn.classList.remove('ringing');

        info.innerHTML = `
          <span style="color:#ff9a9a;font-family:'Cinzel',serif;letter-spacing:2px;">
            Ты проспал. Ещё пять минуточек обернулись вечностью.
          </span>
          <span style="color:#8a7a7a;">Нажатий: <b>${pressCount}</b> · Время: <b>${totalTime.toFixed(1)}с</b></span>
        `;
        restartBtn.style.display = 'block';
      }

      restartBtn.addEventListener('click', startGame);

      startGame();

      cleanupFns.push(() => {
        if (rafId) cancelAnimationFrame(rafId);
      });
    }

    // ============================================================
    // ВАРИАНТ 2: ВЕЧНЫЙ ДИВАН
    // ============================================================
    function buildCouchStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'ace-couch';
      stage.appendChild(wrap);

      const canvas = document.createElement('canvas');
      canvas.className = 'ace-canvas';
      canvas.width = 520;
      canvas.height = 320;
      wrap.appendChild(canvas);

      const ctx = canvas.getContext('2d');

      // HUD
      const hud = document.createElement('div');
      hud.className = 'ace-couch-hud';
      hud.innerHTML = `
        <div class="ace-hud-item">⏱ <span id="aceIdleVal">0.0</span>с</div>
        <div class="ace-hud-item">🏆 <span id="aceBestVal">0.0</span>с</div>
      `;
      wrap.appendChild(hud);

      const idleVal = hud.querySelector('#aceIdleVal');
      const bestVal = hud.querySelector('#aceBestVal');

      const message = document.createElement('div');
      message.className = 'ace-couch-message';
      message.style.display = 'none';
      wrap.appendChild(message);

      const restartBtn = document.createElement('button');
      restartBtn.className = 'lux-restart';
      restartBtn.textContent = 'Заново';
      restartBtn.style.display = 'none';
      wrap.appendChild(restartBtn);

      // ---- Состояние ----
      let idleStart = 0;
      let idleTime = 0;
      let bestTime = 0;
      let running = true;
      let rafId = null;
      let lastMoveTime = 0;
      let birdTimer = 0;
      let birds = [];
      let clouds = [];
      let stars = [];
      let gameOver = false;

      // Загружаем лучший результат
      try {
        const saved = localStorage.getItem('ace_couch_best');
        if (saved) bestTime = parseFloat(saved) || 0;
      } catch (e) {}
      bestVal.textContent = bestTime.toFixed(1);

      // Генерация фона
      function initBackground() {
        // Звёзды
        stars = [];
        for (let i = 0; i < 60; i++) {
          stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height * 0.6,
            r: 0.5 + Math.random() * 1.5,
            phase: Math.random() * Math.PI * 2,
            speed: 0.5 + Math.random() * 1.5
          });
        }
        // Облака
        clouds = [];
        for (let i = 0; i < 4; i++) {
          clouds.push({
            x: Math.random() * canvas.width,
            y: 40 + Math.random() * 120,
            w: 60 + Math.random() * 90,
            h: 20 + Math.random() * 20,
            speed: 4 + Math.random() * 8
          });
        }
      }

      function spawnBird() {
        const fromLeft = Math.random() < 0.5;
        birds.push({
          x: fromLeft ? -20 : canvas.width + 20,
          y: 40 + Math.random() * 120,
          vx: (fromLeft ? 1 : -1) * (30 + Math.random() * 25),
          size: 6 + Math.random() * 4,
          wing: 0
        });
      }

      // ---- Игровой цикл ----
      function loop(now) {
        if (!running) return;

        const dt = Math.min(0.05, (now - (loop.last || now)) / 1000);
        loop.last = now;

        // Таймер бездействия
        if (!gameOver) {
          idleTime = (now - idleStart) / 1000;
                  if (window.Achievements) {
          if (idleTime >= 10) window.Achievements.unlock('ace_couch_10');
          if (idleTime >= 60) window.Achievements.unlock('ace_couch_60');
        }
          idleVal.textContent = idleTime.toFixed(1);
          if (idleTime > bestTime) {
            bestTime = idleTime;
            bestVal.textContent = bestTime.toFixed(1);
            try { localStorage.setItem('ace_couch_best', String(bestTime)); } catch (e) {}
          }
        }

        // ---- Отрисовка ----
        drawBackground(now);
        drawChurch();
        drawCouch();
        drawBirds(dt);
        drawStars(now);

        rafId = requestAnimationFrame(loop);
      }

      function drawBackground(now) {
        // Фиолетовое небо — градиент
        const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        grad.addColorStop(0, '#2a1a3a');
        grad.addColorStop(0.4, '#4a2a5a');
        grad.addColorStop(0.7, '#6a3a6a');
        grad.addColorStop(1, '#8a4a7a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Облака — мягкие, без резких краёв
        clouds.forEach(c => {
          c.x += c.speed * 0.016;
          if (c.x > canvas.width + c.w) c.x = -c.w;

          const cg = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.w);
          cg.addColorStop(0, 'rgba(200, 170, 220, 0.35)');
          cg.addColorStop(0.5, 'rgba(180, 150, 210, 0.2)');
          cg.addColorStop(1, 'rgba(160, 130, 200, 0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.ellipse(c.x, c.y, c.w, c.h, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      function drawStars(now) {
        stars.forEach(s => {
          const tw = 0.5 + 0.5 * Math.sin(now * 0.002 * s.speed + s.phase);
          ctx.globalAlpha = 0.3 + tw * 0.6;
          ctx.fillStyle = '#ffe8ff';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      function drawChurch() {
        // Церковь на приглушённом фоне — полупрозрачная, размытая
        ctx.save();
        ctx.globalAlpha = 0.18;
        ctx.filter = 'blur(2px)';

        const baseX = canvas.width * 0.72;
        const baseY = canvas.height * 0.78;
        const w = 70;
        const h = 90;

        // Тело церкви
        ctx.fillStyle = '#2a1a2a';
        ctx.fillRect(baseX - w / 2, baseY - h, w, h);

        // Крыша
        ctx.beginPath();
        ctx.moveTo(baseX - w / 2 - 6, baseY - h);
        ctx.lineTo(baseX, baseY - h - 40);
        ctx.lineTo(baseX + w / 2 + 6, baseY - h);
        ctx.closePath();
        ctx.fill();

        // Купол
        ctx.beginPath();
        ctx.arc(baseX, baseY - h - 40, 8, Math.PI, 0);
        ctx.fill();

        // Крест
        ctx.strokeStyle = '#2a1a2a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(baseX, baseY - h - 50);
        ctx.lineTo(baseX, baseY - h - 68);
        ctx.moveTo(baseX - 6, baseY - h - 60);
        ctx.lineTo(baseX + 6, baseY - h - 60);
        ctx.stroke();

        // Окно с мягким свечением
        ctx.globalAlpha = 0.3;
        const wg = ctx.createRadialGradient(baseX, baseY - h * 0.55, 2, baseX, baseY - h * 0.55, 18);
        wg.addColorStop(0, 'rgba(255, 220, 150, 0.9)');
        wg.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(baseX, baseY - h * 0.55, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      function drawCouch() {
        // Диван — мягкие формы, без резких обводок
        const cx = canvas.width * 0.35;
        const cy = canvas.height * 0.82;
        const w = 150;
        const h = 50;

        // Тень под диваном
        const sg = ctx.createRadialGradient(cx, cy + h * 0.4, 10, cx, cy + h * 0.4, w * 0.7);
        sg.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
        sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(cx, cy + h * 0.4, w * 0.6, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // Спинка
        const backGrad = ctx.createLinearGradient(cx - w / 2, cy - h, cx + w / 2, cy);
        backGrad.addColorStop(0, '#6a3a5a');
        backGrad.addColorStop(0.5, '#8a4a6a');
        backGrad.addColorStop(1, '#5a2a4a');
        ctx.fillStyle = backGrad;
        ctx.beginPath();
        ctx.moveTo(cx - w / 2, cy);
        ctx.quadraticCurveTo(cx - w / 2 - 10, cy - h * 0.9, cx - w / 2 + 10, cy - h);
        ctx.lineTo(cx + w / 2 - 10, cy - h);
        ctx.quadraticCurveTo(cx + w / 2 + 10, cy - h * 0.9, cx + w / 2, cy);
        ctx.closePath();
        ctx.fill();

        // Сиденье
        const seatGrad = ctx.createLinearGradient(cx - w / 2, cy, cx + w / 2, cy + h * 0.6);
        seatGrad.addColorStop(0, '#7a4a6a');
        seatGrad.addColorStop(1, '#4a2a3a');
        ctx.fillStyle = seatGrad;
        ctx.beginPath();
        ctx.moveTo(cx - w / 2, cy);
        ctx.quadraticCurveTo(cx - w / 2 - 8, cy + h * 0.5, cx - w / 2 + 6, cy + h * 0.55);
        ctx.lineTo(cx + w / 2 - 6, cy + h * 0.55);
        ctx.quadraticCurveTo(cx + w / 2 + 8, cy + h * 0.5, cx + w / 2, cy);
        ctx.closePath();
        ctx.fill();

        // Подушки
        ctx.fillStyle = '#9a5a7a';
        for (let i = -1; i <= 1; i++) {
          const px = cx + i * 38;
          const py = cy - h * 0.45;
          ctx.beginPath();
          ctx.ellipse(px, py, 18, 12, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Мягкое свечение вокруг дивана
        const glow = ctx.createRadialGradient(cx, cy - h * 0.3, 10, cx, cy - h * 0.3, w);
        glow.addColorStop(0, 'rgba(255, 150, 200, 0.12)');
        glow.addColorStop(1, 'rgba(255, 150, 200, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy - h * 0.3, w, 0, Math.PI * 2);
        ctx.fill();
      }

      function drawBirds(dt) {
        // Спавн птиц
        birdTimer += dt;
        if (birdTimer > 3 + Math.random() * 4) {
          birdTimer = 0;
          spawnBird();
        }

        birds.forEach((b, i) => {
          b.x += b.vx * dt;
          b.wing += dt * 8;

          // Рисуем птицу — две дуги-крыла
          const flap = Math.sin(b.wing) * 0.5 + 0.5;
          ctx.strokeStyle = 'rgba(40, 20, 50, 0.75)';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';

          const wingSpan = b.size * (0.7 + flap * 0.6);
          ctx.beginPath();
          ctx.moveTo(b.x - wingSpan, b.y - wingSpan * 0.4);
          ctx.quadraticCurveTo(b.x, b.y - wingSpan * 0.1, b.x + wingSpan, b.y - wingSpan * 0.4);
          ctx.stroke();

          // Удаляем улетевших
          if ((b.vx > 0 && b.x > canvas.width + 30) || (b.vx < 0 && b.x < -30)) {
            birds.splice(i, 1);
          }
        });
      }

      // ---- Сброс таймера при любом действии ----
      function resetIdle() {
        if (gameOver) return;
        idleStart = performance.now();
        idleTime = 0;
        idleVal.textContent = '0.0';
        // Небольшой визуальный отклик — вспышка HUD
        hud.classList.add('flash');
        setTimeout(() => hud.classList.remove('flash'), 200);
      }

      // Движение мышью (без клика) считается действием
      const moveHandler = (e) => {
        resetIdle();
      };
      canvas.addEventListener('mousemove', moveHandler);
      canvas.addEventListener('mouseenter', moveHandler);

      // Клик, касание, клавиши — тоже
      const clickHandler = () => resetIdle();
      canvas.addEventListener('click', clickHandler);
      canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        resetIdle();
      }, { passive: false });

      const keyHandler = () => resetIdle();
      window.addEventListener('keydown', keyHandler);

      // ---- Запуск ----
      function startGame() {
        gameOver = false;
        running = true;
        idleStart = performance.now();
        idleTime = 0;
        idleVal.textContent = '0.0';
        message.style.display = 'none';
        restartBtn.style.display = 'none';

        initBackground();
        birds = [];
        birdTimer = 0;

        if (rafId) cancelAnimationFrame(rafId);
        loop.last = performance.now();
        rafId = requestAnimationFrame(loop);
      }

      restartBtn.addEventListener('click', startGame);

      startGame();

      // Очистка
      cleanupFns.push(() => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        canvas.removeEventListener('mousemove', moveHandler);
        canvas.removeEventListener('mouseenter', moveHandler);
        canvas.removeEventListener('click', clickHandler);
        canvas.removeEventListener('touchstart', clickHandler);
        window.removeEventListener('keydown', keyHandler);
      });
    }

    // Переключение вкладок
    function showTab(tab) {
      currentTab = tab;
      tabs.querySelectorAll('.game-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
      });
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
      if (tab === 'alarm') buildAlarmStage();
      else buildCouchStage();
    }

    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.game-tab');
      if (!btn) return;
      showTab(btn.dataset.tab);
    });

    showTab('alarm');

    return function cleanup() {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
    };
  };
})();
