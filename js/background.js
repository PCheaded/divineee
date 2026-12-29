(function() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0;
  let dpr = 1;

  // Время суток: фазы
  // 0:00–5:59 ночь, 6:00–8:59 рассвет, 9:00–12:59 утро,
  // 13:00–16:59 день, 17:00–19:59 закат, 20:00–23:59 вечер
  function getPhase(date) {
    const h = date.getHours();
    if (h >= 0 && h < 6) return 'night';
    if (h >= 6 && h < 9) return 'dawn';
    if (h >= 9 && h < 13) return 'morning';
    if (h >= 13 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'sunset';
    return 'evening';
  }

  // Палитры
  const PALETTES = {
    night: {
      skyTop: '#0a0a1a',
      skyBottom: '#1a1a3a',
      sun: null,
      sunGlow: null,
      stars: true,
      clouds: false,
      birds: false,
      churchAlpha: 0.25,
      ground: '#0a0a14'
    },
    dawn: {
      skyTop: '#1a1a3a',
      skyBottom: '#ff9a5a',
      sun: { x: 0.5, y: 0.95, r: 0.06, color: '#ffd28a', glow: '#ff8a4a' },
      stars: true,
      clouds: true,
      birds: false,
      churchAlpha: 0.35,
      ground: '#1a1020'
    },
    morning: {
      skyTop: '#4a8ac8',
      skyBottom: '#b8e0f8',
      sun: { x: 0.7, y: 0.25, r: 0.07, color: '#fff4c0', glow: '#ffe08a' },
      stars: false,
      clouds: true,
      birds: true,
      churchAlpha: 0.3,
      ground: '#2a3a4a'
    },
    day: {
      skyTop: '#7ab8e8',
      skyBottom: '#d8eef8',
      sun: null,
      stars: false,
      clouds: true,
      birds: true,
      churchAlpha: 0.28,
      ground: '#3a4a5a'
    },
    sunset: {
      skyTop: '#4a2a5a',
      skyBottom: '#ff7a3a',
      sun: { x: 0.5, y: 0.85, r: 0.08, color: '#ffb060', glow: '#ff5a2a' },
      stars: false,
      clouds: true,
      birds: true,
      churchAlpha: 0.35,
      ground: '#2a1a2a'
    },
    evening: {
      skyTop: '#1a1a3a',
      skyBottom: '#4a3a5a',
      sun: null,
      stars: true,
      clouds: true,
      birds: false,
      churchAlpha: 0.3,
      ground: '#1a141e'
    }
  };

  // Звёзды (генерируются один раз)
  let stars = [];
  function initStars() {
    stars = [];
    const count = 120;
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random() * 0.6,
        r: 0.4 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.5
      });
    }
  }

  // Облака
  let clouds = [];
  function initClouds() {
    clouds = [];
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: Math.random() * 1.2 - 0.1,
        y: 0.1 + Math.random() * 0.35,
        w: 0.15 + Math.random() * 0.25,
        h: 0.04 + Math.random() * 0.06,
        speed: 0.004 + Math.random() * 0.008
      });
    }
  }

  // Птицы
  let birds = [];
  let lastBirdSpawn = 0;
  function spawnBird() {
    const fromLeft = Math.random() < 0.5;
    birds.push({
      x: fromLeft ? -0.05 : 1.05,
      y: 0.15 + Math.random() * 0.3,
      vx: (fromLeft ? 1 : -1) * (0.05 + Math.random() * 0.05),
      size: 0.006 + Math.random() * 0.008,
      wing: 0
    });
  }

  // Сцена
  function draw(now) {
    if (!W || !H) return;
    const phase = getPhase(new Date());
    const pal = PALETTES[phase];

    // Небо
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, pal.skyTop);
    skyGrad.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Звёзды
    if (pal.stars) {
      stars.forEach(s => {
        const tw = 0.5 + 0.5 * Math.sin(now * 0.002 * s.speed + s.phase);
        ctx.globalAlpha = 0.3 + tw * 0.6;
        ctx.fillStyle = '#ffe8ff';
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r * dpr * 0.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    // Солнце
    if (pal.sun) {
      const sx = pal.sun.x * W;
      const sy = pal.sun.y * H;
      const sr = pal.sun.r * Math.min(W, H);

      // Свечение
      const glowGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 6);
      glowGrad.addColorStop(0, hexToRgba(pal.sun.glow, 0.5));
      glowGrad.addColorStop(0.5, hexToRgba(pal.sun.glow, 0.15));
      glowGrad.addColorStop(1, hexToRgba(pal.sun.glow, 0));
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, sr * 6, 0, Math.PI * 2);
      ctx.fill();

      // Диск
      ctx.fillStyle = pal.sun.color;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Облака
    if (pal.clouds) {
      clouds.forEach(c => {
        c.x += c.speed * 0.016;
        if (c.x > 1.2) c.x = -0.2;
        const cx = c.x * W;
        const cy = c.y * H;
        const cw = c.w * W;
        const ch = c.h * H;
        const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cw);
        cg.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
        cg.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
        cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Земля / холм
    ctx.fillStyle = pal.ground;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.85);
    ctx.quadraticCurveTo(W * 0.5, H * 0.78, W, H * 0.85);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Церковь
    drawChurch(pal.churchAlpha);

    // Птицы
    if (pal.birds) {
      if (now - lastBirdSpawn > 4000 + Math.random() * 4000) {
        lastBirdSpawn = now;
        spawnBird();
      }
      birds.forEach((b, i) => {
        b.x += b.vx * 0.016;
        b.wing += 0.016 * 8;
        const bx = b.x * W;
        const by = b.y * H;
        const bs = b.size * Math.min(W, H);
        const flap = Math.sin(b.wing) * 0.5 + 0.5;

        ctx.strokeStyle = 'rgba(30, 20, 40, 0.75)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        const wingSpan = bs * (0.7 + flap * 0.6);
        ctx.beginPath();
        ctx.moveTo(bx - wingSpan, by - wingSpan * 0.4);
        ctx.quadraticCurveTo(bx, by - wingSpan * 0.1, bx + wingSpan, by - wingSpan * 0.4);
        ctx.stroke();

        if ((b.vx > 0 && b.x > 1.1) || (b.vx < 0 && b.x < -0.1)) {
          birds.splice(i, 1);
        }
      });
    } else {
      birds = [];
    }
  }

  function drawChurch(alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.filter = 'blur(2px)';

    const baseX = W * 0.72;
    const baseY = H * 0.88;
    const w = Math.max(60, W * 0.07);
    const h = w * 1.3;

    // Тело
    ctx.fillStyle = '#1a1020';
    ctx.fillRect(baseX - w / 2, baseY - h, w, h);

    // Крыша
    ctx.beginPath();
    ctx.moveTo(baseX - w / 2 - 6, baseY - h);
    ctx.lineTo(baseX, baseY - h - h * 0.45);
    ctx.lineTo(baseX + w / 2 + 6, baseY - h);
    ctx.closePath();
    ctx.fill();

    // Купол
    ctx.beginPath();
    ctx.arc(baseX, baseY - h - h * 0.45, w * 0.09, Math.PI, 0);
    ctx.fill();

    // Крест
    ctx.strokeStyle = '#1a1020';
    ctx.lineWidth = Math.max(2, w * 0.04);
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - h - h * 0.55);
    ctx.lineTo(baseX, baseY - h - h * 0.75);
    ctx.moveTo(baseX - w * 0.07, baseY - h - h * 0.65);
    ctx.lineTo(baseX + w * 0.07, baseY - h - h * 0.65);
    ctx.stroke();

    // Свечение окна
    ctx.globalAlpha = alpha * 1.5;
    const wg = ctx.createRadialGradient(
      baseX, baseY - h * 0.55, 2,
      baseX, baseY - h * 0.55, w * 0.35
    );
    wg.addColorStop(0, 'rgba(255, 220, 150, 0.9)');
    wg.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(baseX, baseY - h * 0.55, w * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function hexToRgba(hex, alpha) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function loop(now) {
    draw(now);
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();
  initStars();
  initClouds();
  requestAnimationFrame(loop);

  // Обновление фазы раз в минуту (на случай смены времени)
  setInterval(() => { /* фаза пересчитывается в draw() */ }, 60000);
})();