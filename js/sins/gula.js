(function() {
  window.SinGames = window.SinGames || {};

  window.SinGames.gula = function(container, sinData) {
    let currentTab = 'bites';
    let cleanupFns = [];

    container.innerHTML = '';

    const tabs = document.createElement('div');
    tabs.className = 'game-tabs';
    tabs.innerHTML = `
      <button class="game-tab active" data-tab="bites">Ещё кусочек</button>
      <button class="game-tab" data-tab="table">Накрой стол</button>
    `;
    container.appendChild(tabs);

    const stage = document.createElement('div');
    stage.className = 'game-stage';
    container.appendChild(stage);

    // ---- Вариант 1: Ещё кусочек ----
    function buildBitesStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'gula-bites';
      stage.appendChild(wrap);

      const hud = document.createElement('div');
      hud.className = 'gula-hud';
      hud.innerHTML = `<span>🍰 <span id="gulaCount">0</span> / 15</span><span>⏱ <span id="gulaTime">20.0</span></span>`;
      wrap.appendChild(hud);

      const countEl = hud.querySelector('#gulaCount');
      const timeEl = hud.querySelector('#gulaTime');

      const field = document.createElement('div');
      field.className = 'gula-field';
      wrap.appendChild(field);

      const result = document.createElement('div');
      result.className = 'gula-result';
      wrap.appendChild(result);

      let count = 0;
      let timeLeft = 20;
      let running = true;
      let rafId = null;
      let last = 0;
      let spawnTimer = 0;
      let items = [];

      function spawn() {
        const el = document.createElement('div');
        el.className = 'gula-item';
        el.textContent = Math.random() < 0.5 ? '🍰' : '🍩';
        el.style.left = (10 + Math.random() * 75) + '%';
        el.style.top = (10 + Math.random() * 70) + '%';
        field.appendChild(el);
        const item = { node: el, alive: true };
        el.addEventListener('click', () => {
          if (!item.alive) return;
          item.alive = false;
          count += 1;
          countEl.textContent = count;
          el.remove();
          if (window.SFX) window.SFX.click();
        });
        items.push(item);
        setTimeout(() => {
          if (item.alive) {
            item.alive = false;
            el.remove();
          }
        }, 1400);
      }

      function loop(now) {
        if (!running) return;
        if (!last) last = now;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        timeLeft -= dt;
        timeEl.textContent = Math.max(0, timeLeft).toFixed(1);

        spawnTimer += dt;
        const interval = Math.max(0.35, 0.9 - count * 0.03);
        if (spawnTimer > interval) { spawnTimer = 0; spawn(); }

        if (count >= 15 || timeLeft <= 0) {
          running = false;
          if (count >= 15) {
            result.textContent = 'Ты съел всё. И всё равно голоден.';
            result.style.color = '#ffe8b0';
            if (window.Achievements) window.Achievements.unlock('gula_bites');
            if (window.SFX) window.SFX.success();
          } else {
            result.textContent = `Ты съел ${count}. Мало. Чревоугодие требует большего.`;
            result.style.color = '#c97a6a';
            if (window.SFX) window.SFX.error();
          }
        }

        rafId = requestAnimationFrame(loop);
      }

      rafId = requestAnimationFrame(loop);

      cleanupFns.push(() => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      });
    }

    // ---- Вариант 2: Накрой стол ----
    function buildTableStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'gula-table';
      stage.appendChild(wrap);

      const hud = document.createElement('div');
      hud.className = 'gula-hud';
      hud.innerHTML = `<span>🍽 <span id="gulaServed">0</span> / 10</span><span>⏱ <span id="gulaTime2">15.0</span></span>`;
      wrap.appendChild(hud);

      const servedEl = hud.querySelector('#gulaServed');
      const timeEl = hud.querySelector('#gulaTime2');

      const field = document.createElement('div');
      field.className = 'gula-field gula-field-table';
      wrap.appendChild(field);

      const result = document.createElement('div');
      result.className = 'gula-result';
      wrap.appendChild(result);

      let served = 0;
      let timeLeft = 15;
      let running = true;
      let rafId = null;
      let last = 0;
      let spawnTimer = 0;

      function spawnPlate() {
        const plate = document.createElement('div');
        plate.className = 'gula-plate';
        plate.textContent = '🍽️';
        plate.style.left = (8 + Math.random() * 72) + '%';
        plate.style.top = (10 + Math.random() * 65) + '%';
        field.appendChild(plate);
        const alive = { ok: true };
        plate.addEventListener('click', () => {
          if (!alive.ok) return;
          alive.ok = false;
          served += 1;
          servedEl.textContent = served;
          plate.style.filter = 'brightness(1.5)';
          if (window.SFX) window.SFX.success();
          setTimeout(() => plate.remove(), 200);
        });
        setTimeout(() => {
          if (alive.ok) plate.remove();
        }, 1500);
      }

      function loop(now) {
        if (!running) return;
        if (!last) last = now;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        timeLeft -= dt;
        timeEl.textContent = Math.max(0, timeLeft).toFixed(1);

        spawnTimer += dt;
        if (spawnTimer > 0.9) { spawnTimer = 0; spawnPlate(); }

        if (served >= 10 || timeLeft <= 0) {
          running = false;
          if (served >= 10) {
            result.textContent = 'Стол накрыт. Но место за ним — пустое.';
            result.style.color = '#ffe8b0';
            if (window.Achievements) window.Achievements.unlock('gula_table');
          } else {
            result.textContent = `Накрыто ${served}. Мало. Гости ждут.`;
            result.style.color = '#c97a6a';
            if (window.SFX) window.SFX.error();
          }
        }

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
      if (tab === 'bites') buildBitesStage();
      else buildTableStage();
    }

    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.game-tab');
      if (!btn) return;
      if (window.SFX) window.SFX.tab();
      showTab(btn.dataset.tab);
    });

    showTab('bites');

    return function cleanup() {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
    };
  };
})();