GAMES.tetris = {title: 'Тетрис', about: 'Тап поворачивает, свайп двигает', color: '--b', start(root, signal) {
  root.innerHTML = '<canvas width="200" height="400"></canvas><div class="pad"><button>◀</button><button>⟳</button><button>▶</button><button>⤓</button></div><p class="status"></p><button class="wide">Новая игра</button>';
  const [cv, pad, status, again] = root.children, c = cv.getContext('2d');
  const SHAPES = [[[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]], [[1,0,0],[1,1,1]], [[0,0,1],[1,1,1]], [[1,1,0],[0,1,1]], [[0,1,1],[1,1,0]]];
  const COLORS = ['#3de0c5', '#ffc53d', '#b78cff', '#5b8cff', '#ff9a4d', '#ff6b8b', '#7ee06b'];
  let field, p, score, lines, over, timer;
  const hit = (m, x, y) => m.some((r, j) => r.some((v, i) => v && (x + i < 0 || x + i > 9 || y + j > 19 || field[y + j][x + i])));
  const spawn = () => {
    const k = Math.random() * 7 | 0;
    p = {m: SHAPES[k], col: COLORS[k], x: 3, y: 0};
    if (hit(p.m, p.x, p.y)) { over = true; record('tetris', score); status.textContent = 'Игра окончена'; }
  };
  const cell = (x, y, col) => { c.fillStyle = col; c.fillRect(x * 20 + 1, y * 20 + 1, 18, 18); };
  const draw = () => {
    c.clearRect(0, 0, 200, 400);
    field.forEach((r, y) => r.forEach((v, x) => v && cell(x, y, v)));
    if (!over) p.m.forEach((r, j) => r.forEach((v, i) => v && cell(p.x + i, p.y + j, p.col)));
    setScore('tetris', score);
  };
  const lock = () => {
    p.m.forEach((r, j) => r.forEach((v, i) => v && (field[p.y + j][p.x + i] = p.col)));
    const rest = field.filter(r => r.some(v => !v)), n = 20 - rest.length;
    field = [...Array.from({length: n}, () => Array(10).fill(0)), ...rest];
    lines += n; score += [0, 100, 300, 500, 800][n];
    haptic(); spawn(); schedule();
  };
  const down = () => { if (hit(p.m, p.x, p.y + 1)) { lock(); return false; } p.y++; return true; };
  const schedule = () => {
    clearTimeout(timer);
    if (!over) timer = setTimeout(() => { if (down()) schedule(); draw(); }, Math.max(100, 600 - Math.floor(lines / 10) * 60));
  };
  const act = a => {
    if (over) return;
    if (a === 'left' || a === 'right') { const x = p.x + (a === 'left' ? -1 : 1); if (!hit(p.m, x, p.y)) p.x = x; }
    else if (a === 'tap' || a === 'up') {
      const m = p.m[0].map((_, i) => p.m.map(r => r[i]).reverse());
      const dx = [0, -1, 1, -2, 2].find(d => !hit(m, p.x + d, p.y));
      if (dx !== undefined) { p.m = m; p.x += dx; }
    } else if (a === 'down') while (down());
    draw();
  };
  const reset = () => {
    field = Array.from({length: 20}, () => Array(10).fill(0));
    score = lines = 0; over = false; status.textContent = '';
    spawn(); draw(); schedule();
  };
  [...pad.children].forEach((b, i) => b.onclick = () => act(['left', 'tap', 'right', 'down'][i]));
  again.onclick = reset;
  controls(cv, signal, act);
  signal.addEventListener('abort', () => { clearTimeout(timer); if (!over) record('tetris', score); });
  reset();
}};
