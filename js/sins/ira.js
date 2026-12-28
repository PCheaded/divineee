(function() {
  // Регистрируем игру для греха "ira" (гнев)
  window.SinGames = window.SinGames || {};

  window.SinGames.ira = function(container, sinData) {
    // Состояние
    let currentTab = 'tear'; // 'tear' | 'words'
    let cleanupFns = [];

    // ---- Построение UI ----
    container.innerHTML = '';

    // Вкладки
    const tabs = document.createElement('div');
    tabs.className = 'game-tabs';
    tabs.innerHTML = `
      <button class="game-tab active" data-tab="tear">Рвать бумагу</button>
      <button class="game-tab" data-tab="words">Выплеснуть слова</button>
    `;
    container.appendChild(tabs);

    const stage = document.createElement('div');
    stage.className = 'game-stage';
    container.appendChild(stage);

    // ---- Вариант 1: рвать бумагу ----
    function buildTearStage() {
      stage.innerHTML = '';

      const paper = document.createElement('div');
      paper.className = 'tear-paper hint';
      stage.appendChild(paper);

      const counter = document.createElement('div');
      counter.className = 'tear-count';
      counter.textContent = '0 разрывов';
      paper.appendChild(counter);

      let tearCount = 0;
      let drawing = false;
      let lastX = 0, lastY = 0;
      let currentLine = null;

      function getPos(e) {
        const rect = paper.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return { x: clientX - rect.left, y: clientY - rect.top };
      }

      function startDraw(e) {
        drawing = true;
        paper.classList.add('touched');
        const pos = getPos(e);
        lastX = pos.x; lastY = pos.y;

        // Создаём линию разрыва
        currentLine = document.createElement('div');
        currentLine.className = 'tear-line';
        paper.appendChild(currentLine);

        tearCount++;
        counter.textContent = tearCount + (tearCount === 1 ? ' разрыв' : ' разрыва');
      }

      function moveDraw(e) {
        if (!drawing) return;
        e.preventDefault();
        const pos = getPos(e);
        const dx = pos.x - lastX;
        const dy = pos.y - lastY;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len < 2) return;

        // Линия
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;
        const line = document.createElement('div');
        line.className = 'tear-line';
        line.style.left = lastX + 'px';
        line.style.top = lastY + 'px';
        line.style.width = len + 'px';
        line.style.transform = `rotate(${angle}deg)`;
        paper.appendChild(line);

        // Периодически — царапина (вертикальная)
        if (Math.random() < 0.08) {
          const scratch = document.createElement('div');
          scratch.className = 'tear-scratch';
          scratch.style.left = pos.x + 'px';
          scratch.style.top = '0';
          scratch.style.height = paper.clientHeight + 'px';
          paper.appendChild(scratch);
        }

        lastX = pos.x; lastY = pos.y;
      }

      function endDraw() {
        drawing = false;
        currentLine = null;
      }

      paper.addEventListener('mousedown', startDraw);
      paper.addEventListener('mousemove', moveDraw);
      paper.addEventListener('mouseup', endDraw);
      paper.addEventListener('mouseleave', endDraw);
      paper.addEventListener('touchstart', startDraw, { passive: true });
      paper.addEventListener('touchmove', moveDraw, { passive: false });
      paper.addEventListener('touchend', endDraw);

      // Кнопка очистки
      const clearBtn = document.createElement('button');
      clearBtn.className = 'tear-clear-btn';
      clearBtn.textContent = 'Новый лист';
      stage.appendChild(clearBtn);
      clearBtn.addEventListener('click', () => {
        buildTearStage();
      });

      // Сохранение слушателей для очистки
      cleanupFns.push(() => {
        paper.removeEventListener('mousedown', startDraw);
        paper.removeEventListener('mousemove', moveDraw);
        paper.removeEventListener('mouseup', endDraw);
        paper.removeEventListener('mouseleave', endDraw);
        paper.removeEventListener('touchstart', startDraw);
        paper.removeEventListener('touchmove', moveDraw);
        paper.removeEventListener('touchend', endDraw);
      });
    }

    // ---- Вариант 2: выплеснуть слова ----
    function buildWordsStage() {
      stage.innerHTML = '';

      const wrap = document.createElement('div');
      wrap.className = 'rage-input-wrap';
      stage.appendChild(wrap);

      const textarea = document.createElement('textarea');
      textarea.className = 'rage-textarea';
      textarea.placeholder = 'Напишите всё, что чувствуете. Никто не осудит...';
      wrap.appendChild(textarea);

      const sendBtn = document.createElement('button');
      sendBtn.className = 'rage-send-btn';
      sendBtn.textContent = 'Отправить в пламя';
      wrap.appendChild(sendBtn);

      // Блок ответа
      const response = document.createElement('div');
      response.className = 'rage-response';
      response.innerHTML = `
        <div class="rage-candle"></div>
        <div class="rage-response-text" id="rageResponseText"></div>
        <div class="rage-response-sub">Пламя приняло твой гнев</div>
      `;
      stage.appendChild(response);

      const responseText = response.querySelector('#rageResponseText');

      // Случайные ответы
      const RESPONSES = [
        'Я тебя услышал.',
        'Ты имеешь на это право.',
        'Гнев — это тоже чувство. Оно пройдёт.',
        'Твоя боль реальна. И она не вечна.',
        'Пламя приняло всё. Отпусти.',
        'Ты не один. Даже в ярости.',
        'Дыши. Огонь утихнет.',
        'Слова ушли. Остался ты.',
        'Это честно. Это по-человечески.',
        'Тьма не вечна. Свет вернётся.'
      ];

      sendBtn.addEventListener('click', () => {
        const text = textarea.value.trim();
        if (!text) return;

        sendBtn.disabled = true;
        textarea.disabled = true;

        // Случайный ответ
        const reply = RESPONSES[Math.floor(Math.random() * RESPONSES.length)];
        responseText.textContent = reply;

        response.classList.add('active');

        // Через 6 секунд — сброс
        setTimeout(() => {
          response.classList.remove('active');
          textarea.value = '';
          textarea.disabled = false;
          sendBtn.disabled = false;
          textarea.focus();
        }, 6000);
      });

      // Enter + Ctrl для отправки
      textarea.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          sendBtn.click();
        }
      });

      cleanupFns.push(() => {
        // Ничего специального, DOM удаляется при смене вкладки
      });
    }

    function showTab(tab) {
      currentTab = tab;
      tabs.querySelectorAll('.game-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
      });
      if (tab === 'tear') buildTearStage();
      else buildWordsStage();
    }

    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.game-tab');
      if (!btn) return;
      showTab(btn.dataset.tab);
    });

    // Стартуем с первой вкладки
    showTab('tear');

    // Возвращаем функцию очистки
    return function cleanup() {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
      cleanupFns = [];
    };
  };
})();