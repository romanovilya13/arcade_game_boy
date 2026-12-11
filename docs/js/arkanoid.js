GAMES.arkanoid = {title: 'Арканоид', about: 'Разбей всю фигуру мячиком', color: '--a', start(root, signal) {
  root.innerHTML = '<canvas width="300" height="420"></canvas><p class="status"></p><button class="wide">Старт</button>';
  const [cv, status, btn] = root.children, c = cv.getContext('2d');
  cv.style.cssText = 'height:auto;width:min(100%,calc((var(--tg-viewport-stable-height,100vh) - 200px) * 300 / 420))';
  const SHAPES = {
    'сердце': ['.##...##.', '####.####', '#########', '.#######.', '..#####..', '...###...', '....#....'],
    'ромб': ['....#....', '...###...', '..#####..', '.#######.', '..#####..', '...###...', '....#....'],
    'пирамида': ['....#....', '...###...', '..#####..', '.#######.', '#########'],
    'крест': ['...###...', '...###...', '#########', '#########', '...###...', '...###...'],
    'кольцо': ['..#####..', '.##...##.', '##.....##', '##.....##', '.##...##.', '..#####..'],
    'шахматы': ['#.#.#.#.#', '.#.#.#.#.', '#.#.#.#.#', '.#.#.#.#.', '#.#.#.#.#']
  };
  const R = 6, PY = 395, PW = 70, SPEED = 300;
  let bricks, ball, px = 150, lives, state, last, frame, name = '', t0;

  const newLevel = () => {
    const names = Object.keys(SHAPES).filter(n => n !== name);
    name = names[Math.random() * names.length | 0];
    bricks = SHAPES[name].flatMap((row, j) => [...row].flatMap((v, i) =>
      v === '#' ? [{x: 6 + i * 32, y: 40 + j * 20, w: 30, h: 18, col: `hsl(${j * 45} 80% 65%)`}] : []));
    lives = 3; t0 = 0; wait('Фигура: ' + name);
  };
  const wait = text => { state = 'ready'; status.textContent = `${text}. Жизни: ${lives}`; btn.textContent = 'Старт'; };
  const launch = () => {
    if (state === 'play') return newLevel();
    if (state === 'end') return newLevel();
    const a = (Math.random() - .5) * 1.2;
    ball.vx = Math.sin(a) * SPEED; ball.vy = -Math.cos(a) * SPEED;
    state = 'play'; t0 ||= Date.now(); btn.textContent = 'Новая фигура';
    status.textContent = `Жизни: ${lives}`;
  };
  const move = x => px = Math.max(PW / 2, Math.min(300 - PW / 2, x));

  const step = dt => {
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    if (ball.x < R) ball.vx = Math.abs(ball.vx);
    if (ball.x > 300 - R) ball.vx = -Math.abs(ball.vx);
    if (ball.y < R) ball.vy = Math.abs(ball.vy);
    if (ball.vy > 0 && ball.y + R >= PY && ball.y < PY + 10 && Math.abs(ball.x - px) < PW / 2 + R) {
      const a = Math.max(-1, Math.min(1, (ball.x - px) / (PW / 2))) * 1.1;
      ball.vx = Math.sin(a) * SPEED; ball.vy = -Math.cos(a) * SPEED;
      haptic();
    }
    const i = bricks.findIndex(b => ball.x + R > b.x && ball.x - R < b.x + b.w && ball.y + R > b.y && ball.y - R < b.y + b.h);
    if (i >= 0) {
      const b = bricks[i];
      const ox = b.w / 2 + R - Math.abs(ball.x - b.x - b.w / 2);
      const oy = b.h / 2 + R - Math.abs(ball.y - b.y - b.h / 2);
      if (ox < oy) ball.vx = Math.abs(ball.vx) * Math.sign(ball.x - b.x - b.w / 2);
      else ball.vy = Math.abs(ball.vy) * Math.sign(ball.y - b.y - b.h / 2);
      bricks.splice(i, 1); haptic();
      if (!bricks.length) { record('arkanoid', Math.round((Date.now() - t0) / 1000)); state = 'end'; status.textContent = 'Победа! Фигура разбита'; btn.textContent = 'Следующая фигура'; }
    }
    if (ball.y > 420) {
      if (--lives) wait('Мяч упущен');
      else { state = 'end'; status.textContent = 'Игра окончена'; btn.textContent = 'Заново'; }
    }
  };
  const loop = t => {
    const dt = Math.min((t - (last ?? t)) / 1000, .03); last = t;
    for (let k = 0; k < 3 && state === 'play'; k++) step(dt / 3);
    if (state === 'ready') ball = {x: px, y: PY - R};
    c.clearRect(0, 0, 300, 420);
    bricks.forEach(b => { c.fillStyle = b.col; c.fillRect(b.x, b.y, b.w, b.h); });
    c.fillStyle = '#3de0c5'; c.fillRect(px - PW / 2, PY, PW, 10);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ball.x, ball.y, R, 0, 7); c.fill();
    $('score').textContent = `Блоков: ${bricks.length}`;
    frame = requestAnimationFrame(loop);
  };
  const point = e => { const r = cv.getBoundingClientRect(); move((e.clientX - r.left) * 300 / r.width); };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); point(e); }, {signal});
  cv.addEventListener('pointermove', point, {signal});
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') move(px - 25);
    if (e.key === 'ArrowRight') move(px + 25);
  }, {signal});
  btn.onclick = launch;
  signal.addEventListener('abort', () => cancelAnimationFrame(frame));
  ball = {x: px, y: PY - R};
  newLevel();
  frame = requestAnimationFrame(loop);
}};
