(function() {
  window.SinGames = window.SinGames || {};

  window.SinGames.avaritia = function(container, sinData) {
    let currentTab = 'jar';
    let cleanupFns = [];

    container.innerHTML = '';

    const tabs = document.createElement('div');
    tabs.className = 'game-tabs';
    tabs.innerHTML = `
      <button class="game-tab active" data-tab="jar">Копилка</button>
      <button class="game-tab" data-tab="balance">Балансир</button>
    `;
    container.appendChild(tabs);

    const stage = document.createElement('div');
    stage.className = 'game-stage';
    container.appendChild(stage);

    // ---- Вариант 1: Копилка ----
    function buildJarStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'ava-jar';
      stage.appendChild(wrap);

      const hud = document.createElement('div');
      hud.className = 'ava-hud';
      hud.innerHTML = `<span>💰 <span id="avaCoins">0</span></span><span>⏱ <span id="avaTime">20.0</span></span>`;
      wrap.appendChild(hud);

      const coinsEl = hud.querySelector('#avaCoins');
      const timeEl = hud.querySelector('#avaTime');

      const field = document.createElement('div');
      field.className = 'ava-field';
      wrap.appendChild(field);

      const result = document.createElement('div');
      result.className = 'ava-result';
      wrap.appendChild(result);

      let coins = 0;
      let timeLeft = 20;
      let running = true;
      let rafId = null;
      let last = 0;
      let spawnTimer = 0;
      let taxTimer = 0;
      let coinEls = [];

      function spawnCoin() {
        const c = document.createElement('div');
        c.className = 'ava-coin';
        c.textContent = '🪙';
        c.style.left = (5 + Math.random() * 85) + '%';
        c.style.top = '-10%';
        field.appendChild(c);
        const el = { node: c, y: -10, speed: 40 + Math.random() * 40, alive: true };
        c.addEventListener('click', () => {
          if (!el.alive) return;
          el.alive = false;
          coins += 1;
          coinsEl.textContent = coins;
          c.remove();
          if (window.SFX) window.SFX.click();
        });
        coinEls.push(el);
      }

      function loop(now) {
        if (!running) return;
        if (!last) last = now;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        timeLeft -= dt;
        timeEl.textContent = Math.max(0, timeLeft).toFixed(1);

        spawnTimer += dt;
        if (spawnTimer > 0.6) { spawnTimer = 0; spawnCoin(); }

        taxTimer += dt;
        if (taxTimer > 5) {
          taxTimer = 0;
          coins = Math.floor(coins * 0.85);
          coinsEl.textContent = coins;
          if (window.SFX) window.SFX.error();
        }

        coinEls.forEach(el => {
          if (!el.alive) return;
          el.y += el.speed * dt;
          el.node.style.top = el.y + '%';
          if (el.y > 100) {
            el.alive = false;
            el.node.remove();
          }
        });
        coinEls = coinEls.filter(el => el.alive);

        if (timeLeft <= 0) {
          running = false;
          result.textContent = coins >= 40
            ? `Ты накопил ${coins} монет. Но они не согреют.`
            : `Ты накопил ${coins} монет. Мало. Жадность требует большего.`;
          result.style.color = coins >= 40 ? '#ffe8b0' : '#c97a6a';
          if (coins >= 40 && window.Achievements) window.Achievements.unlock('ava_jar');
          if (window.SFX) (coins >= 40 ? window.SFX.success() : window.SFX.error());
        }

        rafId = requestAnimationFrame(loop);
      }

      rafId = requestAnimationFrame(loop);

      cleanupFns.push(() => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      });
    }

    // ---- Вариант 2: Балансир ----
    function buildBalanceStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'ava-balance';
      stage.appendChild(wrap);

      const bar = document.createElement('div');
      bar.className = 'ava-balance-bar';
      wrap.appendChild(bar);

      const zone = document.createElement('div');
      zone.className = 'ava-balance-zone';
      bar.appendChild(zone);

      const marker = document.createElement('div');
      marker.className = 'ava-balance-marker';
      bar.appendChild(marker);

      const gold = document.createElement('div');
      gold.className = 'ava-balance-gold';
      gold.textContent = 'Золото: 0';
      wrap.appendChild(gold);

      const timer = document.createElement('div');
      timer.className = 'ava-balance-timer';
      timer.textContent = '15.0';
      wrap.appendChild(timer);

      let pos = 0.5;       // 0..1
      let dir = 1;
      let amount = 0;
      let timeLeft = 15;
      let running = true;
      let rafId = null;
      let last = 0;

      function onMove(e) {
        const rect = bar.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      }

      bar.addEventListener('mousemove', onMove);
      bar.addEventListener('touchmove', onMove, { passive: true });

      function loop(now) {
        if (!running) return;
        if (!last) last = now;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        timeLeft -= dt;
        timer.textContent = Math.max(0, timeLeft).toFixed(1);

        // Дрейф
        pos += dir * dt * 0.15;
        if (pos <= 0 || pos >= 1) { dir *= -1; pos = Math.max(0, Math.min(1, pos)); }

        // Золотая зона — центр 40%
        const inZone = pos > 0.3 && pos < 0.7;
        if (inZone) amount += dt * 3;

        marker.style.left = (pos * 100) + '%';
        gold.textContent = 'Золото: ' + Math.floor(amount);

        if (timeLeft <= 0) {
          running = false;
          gold.textContent = 'Золото: ' + Math.floor(amount);
          if (amount >= 20) {
            if (window.Achievements) window.Achievements.unlock('ava_balance');
            if (window.SFX) window.SFX.success();
          } else {
            if (window.SFX) window.SFX.error();
          }
        }

        rafId = requestAnimationFrame(loop);
      }

      rafId = requestAnimationFrame(loop);

      cleanupFns.push(() => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        bar.removeEventListener('mousemove', onMove);
        bar.removeEventListener('touchmove', onMove);
      });
    }

    function showTab(tab) {
      currentTab = tab;
      tabs.querySelectorAll('.game-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
      });
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
      if (tab === 'jar') buildJarStage();
      else buildBalanceStage();
    }

    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.game-tab');
      if (!btn) return;
      if (window.SFX) window.SFX.tab();
      showTab(btn.dataset.tab);
    });

    showTab('jar');

    return function cleanup() {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
    };
  };
})();