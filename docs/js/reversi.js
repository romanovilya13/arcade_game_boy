GAMES.reversi = {title: 'Реверси', about: 'Ты играешь чёрными против бота', color: '--c', start(root, signal) {
  root.innerHTML = '<div class="grid rev"></div><p class="status"></p><button class="wide">Новая игра</button>';
  const [grid, status, again] = root.children;
  const W = [100,-20,10,5, -20,-50,-2,-2, 10,-2,-1,-1, 5,-2,-1,-1];
  const weight = i => { const r = i >> 3, c = i % 8; return W[Math.min(r, 7 - r) * 4 + Math.min(c, 7 - c)]; };
  let b, turn, timer;
  const flips = (i, p) => {
    if (b[i]) return [];
    const out = [];
    for (const [dr, dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
      const line = [];
      let r = (i >> 3) + dr, c = i % 8 + dc;
      while (r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === 3 - p) { line.push(r * 8 + c); r += dr; c += dc; }
      if (line.length && r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === p) out.push(...line);
    }
    return out;
  };
  const moves = p => b.map((_, i) => [i, flips(i, p)]).filter(m => m[1].length);
  const count = p => b.filter(v => v === p).length;
  const draw = () => {
    const hints = turn === 1 ? moves(1).map(m => m[0]) : [];
    grid.innerHTML = b.map((v, i) => `<button data-i="${i}" aria-label="клетка ${i + 1}" class="${v ? 'p' + v : hints.includes(i) ? 'hint' : ''}"><i></i></button>`).join('');
    $('score').textContent = `⚫ ${count(1)}  ⚪ ${count(2)}`;
  };
  const play = (i, f) => { [i, ...f].forEach(k => b[k] = turn); haptic(); next(3 - turn); };
  const next = p => {
    const skipped = !moves(p).length;
    turn = skipped ? 3 - p : p;
    if (skipped && !moves(turn).length) {
      turn = 0; draw();
      const d = count(1) - count(2);
      if (d > 0) record('reversi', count(1));
      status.textContent = d > 0 ? 'Победа!' : d < 0 ? 'Бот победил' : 'Ничья';
      return;
    }
    draw();
    status.textContent = (skipped ? 'Пропуск хода. ' : '') + (turn === 1 ? 'Твой ход' : 'Бот думает…');
    if (turn === 2) timer = setTimeout(() => {
      const [i, f] = moves(2).sort((x, y) => weight(y[0]) + y[1].length - weight(x[0]) - x[1].length)[0];
      play(i, f);
    }, 600);
  };
  const reset = () => {
    clearTimeout(timer);
    b = Array(64).fill(0); b[27] = b[36] = 2; b[28] = b[35] = 1;
    next(1);
  };
  grid.onclick = e => {
    const cell = e.target.closest('button');
    if (!cell || turn !== 1) return;
    const i = +cell.dataset.i, f = flips(i, 1);
    if (f.length) play(i, f);
  };
  again.onclick = reset;
  signal.addEventListener('abort', () => clearTimeout(timer));
  reset();
}};
