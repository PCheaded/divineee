(function() {
  window.SinGames = window.SinGames || {};

  window.SinGames.superbia = function(container, sinData) {
    let currentTab = 'mirror';
    let cleanupFns = [];

    container.innerHTML = '';

    const tabs = document.createElement('div');
    tabs.className = 'game-tabs';
    tabs.innerHTML = `
      <button class="game-tab active" data-tab="mirror">Зеркало</button>
      <button class="game-tab" data-tab="pedestal">Пьедестал</button>
    `;
    container.appendChild(tabs);

    const stage = document.createElement('div');
    stage.className = 'game-stage';
    container.appendChild(stage);

    // ---- Вариант 1: Зеркало ----
    function buildMirrorStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'sup-mirror';
      stage.appendChild(wrap);

      const mirror = document.createElement('div');
      mirror.className = 'sup-mirror-glass';
      wrap.appendChild(mirror);

      const crown = document.createElement('div');
      crown.className = 'sup-crown';
      crown.textContent = '👑';
      wrap.appendChild(crown);

      const meter = document.createElement('div');
      meter.className = 'sup-meter';
      meter.innerHTML = '<div class="sup-meter-fill" id="supFill"></div>';
      wrap.appendChild(meter);

      const hint = document.createElement('div');
      hint.className = 'sup-hint';
      hint.textContent = 'Смотри в зеркало. Не отводи взгляд.';
      wrap.appendChild(hint);

      const fill = wrap.querySelector('#supFill');

      let hold = 0;          // 0..1
      let looking = false;
      let rafId = null;
      let lastTime = 0;

      function getCenter(e) {
        const rect = mirror.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return Math.hypot(clientX - cx, clientY - cy);
      }

      function onMove(e) {
        const d = getCenter(e);
        looking = d < mirror.clientWidth * 0.45;
      }

      function onLeave() { looking = false; }

      mirror.addEventListener('mousemove', onMove);
      mirror.addEventListener('mouseleave', onLeave);
      mirror.addEventListener('touchmove', onMove, { passive: true });
      mirror.addEventListener('touchend', onLeave);

      function loop(now) {
        if (!lastTime) lastTime = now;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (looking) hold = Math.min(1, hold + dt * 0.25);
        else hold = Math.max(0, hold - dt * 0.4);

        fill.style.width = (hold * 100) + '%';
        crown.style.opacity = 0.25 + hold * 0.75;
        crown.style.transform = `scale(${0.7 + hold * 0.6})`;

        if (hold >= 1) {
          hint.textContent = 'Ты смотришь на себя — и не можешь отвести взгляд.';
          hint.style.color = '#ffe8b0';
          if (window.Achievements) window.Achievements.unlock('sup_mirror');
          if (window.SFX) window.SFX.success();
        }

        rafId = requestAnimationFrame(loop);
      }

      rafId = requestAnimationFrame(loop);

      cleanupFns.push(() => {
        if (rafId) cancelAnimationFrame(rafId);
        mirror.removeEventListener('mousemove', onMove);
        mirror.removeEventListener('mouseleave', onLeave);
        mirror.removeEventListener('touchmove', onMove);
        mirror.removeEventListener('touchend', onLeave);
      });
    }

    // ---- Вариант 2: Пьедестал ----
    function buildPedestalStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'sup-pedestal';
      stage.appendChild(wrap);

      const arena = document.createElement('div');
      arena.className = 'sup-arena';
      wrap.appendChild(arena);

      const you = document.createElement('div');
      you.className = 'sup-rider you';
      you.textContent = '🧍';
      arena.appendChild(you);

      const rival = document.createElement('div');
      rival.className = 'sup-rider rival';
      rival.textContent = '🧍';
      arena.appendChild(rival);

      const youLabel = document.createElement('div');
      youLabel.className = 'sup-label';
      youLabel.textContent = 'Ты: 0';
      wrap.appendChild(youLabel);

      const rivalLabel = document.createElement('div');
      rivalLabel.className = 'sup-label rival';
      rivalLabel.textContent = 'Соперник: 0';
      wrap.appendChild(rivalLabel);

      const btn = document.createElement('button');
      btn.className = 'sup-btn';
      btn.textContent = 'Выше!';
      wrap.appendChild(btn);

      const timerEl = document.createElement('div');
      timerEl.className = 'sup-timer';
      timerEl.textContent = '20.0';
      wrap.appendChild(timerEl);

      const result = document.createElement('div');
      result.className = 'sup-result';
      wrap.appendChild(result);

      let youHeight = 0;
      let rivalHeight = 0;
      let timeLeft = 20;
      let running = true;
      let rafId = null;
      let last = 0;

      btn.addEventListener('click', () => {
        if (!running) return;
        youHeight += 1;
        if (window.SFX) window.SFX.click();
      });

      function loop(now) {
        if (!running) return;
        if (!last) last = now;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        timeLeft -= dt;
        if (timeLeft <= 0) {
          timeLeft = 0;
          running = false;
          if (youHeight > rivalHeight) {
            result.textContent = 'Ты выше. Но ты всё ещё смотришь вниз.';
            result.style.color = '#ffe8b0';
            if (window.Achievements) window.Achievements.unlock('sup_pedestal');
            if (window.SFX) window.SFX.success();
          } else {
            result.textContent = 'Соперник выше. Гордыня не прощает.';
            result.style.color = '#c97a6a';
            if (window.SFX) window.SFX.error();
          }
        }

        // Соперник растёт
        rivalHeight += dt * 0.9;
        // Ты растёшь только от кликов
        youLabel.textContent = `Ты: ${Math.floor(youHeight)}`;
        rivalLabel.textContent = `Соперник: ${Math.floor(rivalHeight)}`;
        timerEl.textContent = timeLeft.toFixed(1);

        const max = Math.max(youHeight, rivalHeight, 1);
        you.style.bottom = (youHeight / max * 60) + '%';
        rival.style.bottom = (rivalHeight / max * 60) + '%';

        rafId = requestAnimationFrame(loop);
      }

      rafId = requestAnimationFrame(loop);

      cleanupFns.push(() => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      });
    }

    function showTab(tab) {
      currentTab = tab;
      tabs.querySelectorAll('.game-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
      });
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
      if (tab === 'mirror') buildMirrorStage();
      else buildPedestalStage();
    }

    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.game-tab');
      if (!btn) return;
      if (window.SFX) window.SFX.tab();
      showTab(btn.dataset.tab);
    });

    showTab('mirror');

    return function cleanup() {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
    };
  };
})();