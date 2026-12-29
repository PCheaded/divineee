(function() {
  window.SinGames = window.SinGames || {};

  window.SinGames.luxuria = function(container, sinData) {
    let cleanupFns = [];
    let currentTab = 'novel';

    container.innerHTML = '';

    const tabs = document.createElement('div');
    tabs.className = 'game-tabs';
    tabs.innerHTML = `
      <button class="game-tab active" data-tab="novel">Розовая свеча</button>
      <button class="game-tab" data-tab="shooter">Увернись от сердец</button>
    `;
    container.appendChild(tabs);

    const stage = document.createElement('div');
    stage.className = 'game-stage';
    container.appendChild(stage);

    // ============================================================
    // ВАРИАНТ 1: ВИЗУАЛЬНАЯ НОВЕЛЛА С РОЗОВОЙ СВЕЧОЙ
    // ============================================================
    function buildNovelStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'lux-novel';
      stage.appendChild(wrap);

      // Свеча
      const candleBox = document.createElement('div');
      candleBox.className = 'lux-candle-box';
      candleBox.innerHTML = `
        <div class="lux-candle">
          <div class="lux-flame" id="luxFlame"></div>
          <div class="lux-wick"></div>
          <div class="lux-wax"></div>
          <div class="lux-stand"></div>
        </div>
      `;
      wrap.appendChild(candleBox);

      const flame = wrap.querySelector('#luxFlame');

      // Текст новеллы
      const dialog = document.createElement('div');
      dialog.className = 'lux-dialog';
      wrap.appendChild(dialog);

      const speaker = document.createElement('div');
      speaker.className = 'lux-speaker';
      dialog.appendChild(speaker);

      const line = document.createElement('div');
      line.className = 'lux-line';
      dialog.appendChild(line);

      const choicesBox = document.createElement('div');
      choicesBox.className = 'lux-choices';
      dialog.appendChild(choicesBox);

      const restartBtn = document.createElement('button');
      restartBtn.className = 'lux-restart';
      restartBtn.textContent = 'Начать заново';
      restartBtn.style.display = 'none';
      wrap.appendChild(restartBtn);

      // ---- Сценарий ----
      // intensity: 0..1 — яркость пламени
      // choices: массив { text, intensity, next }
      const SCENES = {
        start: {
          speaker: 'Она',
          text: 'Ты пришёл. Я знала, что ты не устоишь. Скажи, что ты хочешь услышать?',
          intensity: 0.25,
          choices: [
            { text: '«Ты прекрасна»', intensity: 0.45, next: 'compliment' },
            { text: 'Молчать и смотреть', intensity: 0.15, next: 'silent' },
            { text: '«Я хочу большего»', intensity: 0.7, next: 'bold' },
            { text: 'Уйти', intensity: 0.0, next: 'leave' }
          ]
        },
        compliment: {
          speaker: 'Она',
          text: 'Прекрасна? Ты льстишь. Но мне нравится, как звучит твой голос.',
          intensity: 0.5,
          choices: [
            { text: '«Ты — моё искушение»', intensity: 0.75, next: 'tempt' },
            { text: '«Прости, я не должен был»', intensity: 0.2, next: 'retreat' },
            { text: '«Расскажи мне о себе»', intensity: 0.55, next: 'deeper' }
          ]
        },
        silent: {
          speaker: 'Она',
          text: 'Молчишь? Это скучно. Пламя не любит тишины.',
          intensity: 0.1,
          choices: [
            { text: '«Ты мне интересна»', intensity: 0.4, next: 'compliment' },
            { text: '«Я просто смотрю»', intensity: 0.05, next: 'extinguish' },
            { text: '«Хорошо, я скажу»', intensity: 0.35, next: 'start' }
          ]
        },
        bold: {
          speaker: 'Она',
          text: 'Большего? Ты смел. Или глуп. Пламя уже танцует от твоих слов.',
          intensity: 0.85,
          choices: [
            { text: '«Я не остановлюсь»', intensity: 0.95, next: 'burn' },
            { text: '«Нет, я пошутил»', intensity: 0.3, next: 'retreat' },
            { text: '«Дай мне шанс»', intensity: 0.8, next: 'tempt' }
          ]
        },
        tempt: {
          speaker: 'Она',
          text: 'Искушение... Ты знаешь, что будет, если подойдёшь ближе?',
          intensity: 0.9,
          choices: [
            { text: '«Я готов»', intensity: 1.0, next: 'burn' },
            { text: '«Я боюсь»', intensity: 0.35, next: 'retreat' },
            { text: '«А если я останусь?»', intensity: 0.85, next: 'burn' }
          ]
        },
        deeper: {
          speaker: 'Она',
          text: 'О себе? Я — то, что ты видишь в темноте. Я — твоё отражение.',
          intensity: 0.6,
          choices: [
            { text: '«Тогда я хочу увидеть больше»', intensity: 0.85, next: 'tempt' },
            { text: '«Я не хочу смотреть»', intensity: 0.15, next: 'extinguish' },
            { text: '«Ты пугаешь меня»', intensity: 0.25, next: 'retreat' }
          ]
        },
        retreat: {
          speaker: 'Она',
          text: 'Ты отступаешь. Умно. Но пламя уже запомнило тебя.',
          intensity: 0.3,
          choices: [
            { text: '«Я вернусь»', intensity: 0.55, next: 'tempt' },
            { text: '«Прощай»', intensity: 0.1, next: 'leave' }
          ]
        },
        extinguish: {
          speaker: 'Она',
          text: 'Пламя гаснет... Неинтересно. Ты даже не попробовал.',
          intensity: 0.0,
          choices: [],
          end: true,
          endText: 'Пламя потухло. Неинтересно.'
        },
        leave: {
          speaker: 'Она',
          text: 'Уходишь? Что ж. Но помни: я буду ждать. Всегда.',
          intensity: 0.15,
          choices: [],
          end: true,
          endText: 'Ты ушёл. Пламя осталось ждать.'
        },
        burn: {
          speaker: 'Она',
          text: 'Ты подошёл слишком близко. Пламя уже не просто танцует — оно пожирает.',
          intensity: 1.0,
          choices: [],
          end: true,
          endText: 'Пламя сожгло твой курсор. Ты поддался похоти.'
        }
      };

      let currentScene = 'start';
      let burnTimeout = null;

      function setIntensity(v) {
        const clamped = Math.max(0, Math.min(1, v));
        // Яркость пламени: масштаб, яркость, прозрачность
        flame.style.opacity = clamped === 0 ? '0' : '1';
        const scale = 0.5 + clamped * 1.1;
        flame.style.transform = `scale(${scale})`;
        flame.style.filter = `blur(${1.5 + clamped * 1.5}px) drop-shadow(0 0 ${10 + clamped * 30}px rgba(255, 90, 170, ${0.5 + clamped * 0.5}))`;
        flame.style.background = `radial-gradient(circle at 50% 30%, 
          rgba(255, 220, 240, ${0.7 + clamped * 0.3}), 
          rgba(255, 120, 180, ${0.8 + clamped * 0.2}), 
          rgba(200, 40, 120, ${0.6 + clamped * 0.4}))`;

        // Свечение вокруг
        candleBox.style.setProperty('--glow', 0.2 + clamped * 0.8);
      }

      function showScene(key) {
        const scene = SCENES[key];
        if (!scene) return;
        currentScene = key;

        speaker.textContent = scene.speaker || '';
        line.textContent = scene.text || '';

        setIntensity(scene.intensity || 0);

        // Очистка выбора
        choicesBox.innerHTML = '';

        if (scene.end) {
          restartBtn.style.display = 'block';
          if (scene.endText) {
            const endNote = document.createElement('div');
            endNote.className = 'lux-end-note';
            endNote.textContent = scene.endText;
            choicesBox.appendChild(endNote);
          }
          // Если burn — сжигаем курсор
          if (key === 'burn') {
                        if (window.Achievements) window.Achievements.unlock('lux_burn');
            document.body.style.cursor = 'none';
            // Создаём «сгорающий» курсор-уголёк
            const ember = document.createElement('div');
            ember.className = 'lux-burn-cursor';
            ember.textContent = '🔥';
            ember.style.position = 'fixed';
            ember.style.pointerEvents = 'none';
            ember.style.zIndex = '9999';
            ember.style.fontSize = '1.4rem';
            ember.style.transition = 'transform 0.1s';
            document.body.appendChild(ember);

            const moveHandler = (e) => {
              ember.style.left = (e.clientX + 4) + 'px';
              ember.style.top = (e.clientY + 4) + 'px';
            };
            window.addEventListener('mousemove', moveHandler);
            cleanupFns.push(() => {
              window.removeEventListener('mousemove', moveHandler);
              if (ember.parentNode) ember.parentNode.removeChild(ember);
              document.body.style.cursor = '';
            });

            // Через 4 секунды возвращаем курсор и сбрасываем
            burnTimeout = setTimeout(() => {
              if (ember.parentNode) ember.parentNode.removeChild(ember);
              document.body.style.cursor = '';
            }, 4000);
          }
          return;
        }

        (scene.choices || []).forEach(ch => {
          const btn = document.createElement('button');
          btn.className = 'lux-choice';
          btn.textContent = ch.text;
          btn.addEventListener('click', () => {
            // Плавно меняем интенсивность при переходе
            setIntensity(ch.intensity);
            setTimeout(() => showScene(ch.next), 250);
          });
          choicesBox.appendChild(btn);
        });
      }

      restartBtn.addEventListener('click', () => {
        if (burnTimeout) clearTimeout(burnTimeout);
        document.body.style.cursor = '';
        restartBtn.style.display = 'none';
        showScene('start');
      });

      showScene('start');

      cleanupFns.push(() => {
        if (burnTimeout) clearTimeout(burnTimeout);
        document.body.style.cursor = '';
      });
    }

    // ============================================================
    // ВАРИАНТ 2: TOUHOU-ШУТЕР (уворачивайся от сердечек)
    // ============================================================
    function buildShooterStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'lux-shooter';
      stage.appendChild(wrap);

      const canvas = document.createElement('canvas');
      canvas.className = 'lux-canvas';
      canvas.width = 480;
      canvas.height = 320;
      wrap.appendChild(canvas);

      const ctx = canvas.getContext('2d');

      // HUD
      const hud = document.createElement('div');
      hud.className = 'lux-hud';
      hud.innerHTML = `
        <div class="lux-hp">❤️ <span id="luxHpVal">100</span>%</div>
        <div class="lux-time">⏱ <span id="luxTimeVal">0.0</span>с</div>
      `;
      wrap.appendChild(hud);

      const hpVal = hud.querySelector('#luxHpVal');
      const timeVal = hud.querySelector('#luxTimeVal');

      const message = document.createElement('div');
      message.className = 'lux-shooter-message';
      message.style.display = 'none';
      wrap.appendChild(message);

      const restartBtn = document.createElement('button');
      restartBtn.className = 'lux-restart';
      restartBtn.textContent = 'Попробовать снова';
      restartBtn.style.display = 'none';
      wrap.appendChild(restartBtn);

      // ---- Игровое состояние ----
      let player = { x: canvas.width / 2, y: canvas.height - 40, r: 10 };
      let hearts = [];       // { x, y, r, vx, vy }
      let hp = 100;
      let startTime = 0;
      let elapsed = 0;
      let running = false;
      let rafId = null;
      let lastSpawn = 0;
      let gameOver = false;

      const keys = {};
      const keyHandlers = {
        down: (e) => {
          keys[e.key.toLowerCase()] = true;
          if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())) {
            e.preventDefault();
          }
        },
        up: (e) => { keys[e.key.toLowerCase()] = false; }
      };

      // Мышь
      let mouseX = player.x;
      const mouseHandler = (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        mouseX = (e.clientX - rect.left) * scaleX;
      };

      function startGame() {
        player = { x: canvas.width / 2, y: canvas.height - 40, r: 10 };
        hearts = [];
        hp = 100;
        elapsed = 0;
        gameOver = false;
        running = true;
        lastSpawn = 0;
        startTime = performance.now();

        hpVal.textContent = '100';
        timeVal.textContent = '0.0';
        message.style.display = 'none';
        restartBtn.style.display = 'none';
        canvas.style.cursor = 'crosshair';

        window.addEventListener('keydown', keyHandlers.down);
        window.addEventListener('keyup', keyHandlers.up);
        canvas.addEventListener('mousemove', mouseHandler);

        cleanupFns.push(() => {
          window.removeEventListener('keydown', keyHandlers.down);
          window.removeEventListener('keyup', keyHandlers.up);
          canvas.removeEventListener('mousemove', mouseHandler);
        });

        loop();
      }

      function spawnHeart(now) {
        // Спавн каждые 350–550 мс
        if (now - lastSpawn < 350 + Math.random() * 200) return;
        lastSpawn = now;

        const r = 9 + Math.random() * 5;
        const x = r + Math.random() * (canvas.width - r * 2);
        const y = -r;
        const speed = 90 + Math.random() * 80 + elapsed * 2; // ускоряется со временем
        const vx = (Math.random() - 0.5) * 40;
        hearts.push({ x, y, r, vx, vy: speed });
      }

      function update(dt, now) {
        // Таймер
        elapsed = (now - startTime) / 1000;
        timeVal.textContent = elapsed.toFixed(1);

        // Управление игроком
        const speed = 220;
        let dx = 0, dy = 0;
        if (keys['a'] || keys['arrowleft'] || keys['ф']) dx -= 1;
        if (keys['d'] || keys['arrowright'] || keys['в']) dx += 1;
        if (keys['w'] || keys['arrowup'] || keys['ц']) dy -= 1;
        if (keys['s'] || keys['arrowdown'] || keys['ы']) dy += 1;

        if (dx || dy) {
          const len = Math.hypot(dx, dy);
          player.x += (dx / len) * speed * dt;
          player.y += (dy / len) * speed * dt;
        } else {
          // Плавное следование за мышью, если мышь двигалась
          const diff = mouseX - player.x;
          if (Math.abs(diff) > 2) {
            player.x += Math.max(-speed * dt, Math.min(speed * dt, diff * 4 * dt));
          }
        }

        // Ограничения
        player.x = Math.max(player.r, Math.min(canvas.width - player.r, player.x));
        player.y = Math.max(player.r, Math.min(canvas.height - player.r, player.y));

        // Спавн
        spawnHeart(now);

        // Обновление сердец
        for (let i = hearts.length - 1; i >= 0; i--) {
          const h = hearts[i];
          h.x += h.vx * dt;
          h.y += h.vy * dt;

          // Проверка столкновения
          const dist = Math.hypot(h.x - player.x, h.y - player.y);
          if (dist < h.r + player.r) {
            hearts.splice(i, 1);
            hp -= 12;
            hpVal.textContent = Math.max(0, hp);
            if (hp <= 0) {
              hp = 0;
              endGame('death');
              return;
            }
            continue;
          }

          // Удаление за пределами
          if (h.y > canvas.height + h.r || h.x < -h.r || h.x > canvas.width + h.r) {
            hearts.splice(i, 1);
          }
        }

        // Победа через минуту
        if (elapsed >= 60 && running) {
          endGame('win');
          return;
        }
      }

      function draw() {
        // Фон
        ctx.fillStyle = '#140a10';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Лёгкое свечение снизу
        const grad = ctx.createRadialGradient(
          canvas.width / 2, canvas.height, 20,
          canvas.width / 2, canvas.height, canvas.height
        );
        grad.addColorStop(0, 'rgba(255, 90, 170, 0.15)');
        grad.addColorStop(1, 'rgba(255, 90, 170, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Сердца
        hearts.forEach(h => {
          ctx.save();
          ctx.translate(h.x, h.y);
          ctx.shadowColor = '#ff5aa0';
          ctx.shadowBlur = 14;
          ctx.fillStyle = '#ff7ab8';
          ctx.font = `${h.r * 2.2}px serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('❤', 0, 0);
          ctx.restore();
        });

        // Игрок — маленькая звёздочка/кружок
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.shadowColor = '#ffd0e8';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffe0f0';
        ctx.beginPath();
        ctx.arc(0, 0, player.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff5aa0';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      function loop() {
        if (!running) return;
        const now = performance.now();
        const dt = Math.min(0.05, (now - (loop.last || now)) / 1000);
        loop.last = now;

        update(dt, now);
        if (!running) return;
        draw();

        rafId = requestAnimationFrame(loop);
      }

      function endGame(reason) {
                if (window.Achievements) {
          if (reason === 'death') window.Achievements.unlock('lux_death');
          if (reason === 'win') window.Achievements.unlock('lux_strong');
        }
        running = false;
        gameOver = true;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;

        if (reason === 'death') {
          message.innerHTML = '<span style="color:#ff9ab8;">Вы поддались похоти,<br>не надо быть таким пошлым.</span>';
        } else if (reason === 'win') {
          message.innerHTML = '<span style="color:#c9a860;">Ты сильнее, но скучнее.</span>';
        }
        message.style.display = 'block';
        restartBtn.style.display = 'block';
      }

      restartBtn.addEventListener('click', () => {
        if (rafId) cancelAnimationFrame(rafId);
        startGame();
      });

      // Запуск
      startGame();

      cleanupFns.push(() => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        canvas.removeEventListener('mousemove', mouseHandler);
      });
    }

    // Переключение вкладок
    function showTab(tab) {
      currentTab = tab;
      tabs.querySelectorAll('.game-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
      });
      // Очистка предыдущей игры
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
      if (tab === 'novel') buildNovelStage();
      else buildShooterStage();
    }

    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.game-tab');
      if (!btn) return;
      showTab(btn.dataset.tab);
    });

    showTab('novel');

    return function cleanup() {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
    };
  };
})();
