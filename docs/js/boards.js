const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const DIAG = [[1,1],[1,-1],[-1,1],[-1,-1]], LINE = [[1,0],[-1,0],[0,1],[0,-1]];
const JUMP = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];

// ход: {from, to, board}; side: 1 белые, -1 чёрные; me: сторона игрока
function boardGame(id, root, signal, init, gen, value, glyph, check, drawRule) {
  root.innerHTML = '<div class="pad p2"><button data-s="1">Играть белыми</button><button data-s="-1">Играть чёрными</button></div><div class="grid rev"></div><p class="status"></p><button class="wide">Новая партия</button>';
  const [sides, grid, status, again] = root.children;
  let b, turn, sel, n, timer, moves, me = 1, seen;
  const search = (b, side, depth, alpha, beta) => {
    if (!depth) return b.reduce((s, v) => s + value(v), 0) * side;
    const list = gen(b, side);
    if (!list.length) return !check || check(b, side) ? -1000 - depth : 0;
    for (const m of list) {
      alpha = Math.max(alpha, -search(m.board, -side, depth - 1, -beta, -alpha));
      if (alpha >= beta) break;
    }
    return alpha;
  };
  const draw = () => grid.innerHTML = [...b.keys()].map(k => {
    const i = me > 0 ? k : 63 - k, v = b[i];
    const hint = moves.some(m => m.from === sel && m.to === i);
    return `<button data-i="${i}" class="sq ${((i >> 3) + i) % 2 ? 'dk' : ''} ${i === sel ? 'sel' : ''} ${hint ? 'hint' : ''}">${v ? glyph(v) : ''}</button>`;
  }).join('');
  const step = () => {
    status.textContent = turn === me ? (check?.(b, me) ? 'Шах! Твой ход' : 'Твой ход') : 'Бот думает…';
    if (turn !== me) timer = setTimeout(() => {
      const rated = moves.map(m => [-search(m.board, me, 2, -1e4, 1e4) + Math.random() * .1, m]);
      play(rated.sort((x, y) => y[0] - x[0])[0][1]);
    }, 300);
  };
  const play = m => {
    b = m.board; turn = -turn; sel = -1; haptic();
    moves = gen(b, turn); draw();
    if (!moves.length) {
      const draw_ = check && !check(b, turn);
      const won = !draw_ && turn !== me;
      status.textContent = draw_ ? 'Пат, ничья' : won ? 'Победа!' : 'Бот победил';
      if (won) record(id, n);
      turn = 0; return;
    }
    const why = drawRule?.(b, turn, moves, seen);
    if (why) { status.textContent = 'Ничья: ' + why; turn = 0; return; }
    step();
  };
  grid.onclick = e => {
    const el = e.target.closest('button'); if (!el || turn !== me) return;
    const i = +el.dataset.i, ms = moves.filter(m => m.from === sel && m.to === i);
    const go = m => { n++; play(m); };
    if (!ms.length) { sel = i; draw(); status.textContent = check?.(b, me) ? 'Шах! Твой ход' : 'Твой ход'; }
    else if (!ms[0].promo) go(ms[0]);
    else {   // превращение пешки: выбор фигуры
      status.innerHTML = '<div class="pad"></div>';
      for (const m of ms) {
        const x = document.createElement('button');
        x.textContent = {5: 'Ферзь', 4: 'Ладья', 3: 'Слон', 2: 'Конь'}[m.promo];
        x.onclick = () => go(m); status.firstChild.append(x);
      }
    }
  };
  const reset = () => { clearTimeout(timer); b = init(); turn = 1; sel = -1; n = 0; moves = gen(b, 1); seen = []; drawRule?.(b, 1, moves, seen); draw(); step();
    [...sides.children].forEach(x => x.classList.toggle('on', +x.dataset.s === me));
  };
  sides.onclick = e => { if (e.target.dataset.s) { me = +e.target.dataset.s; reset(); } };
  again.onclick = reset;
  signal.addEventListener('abort', () => clearTimeout(timer));
  reset();
}

// шахматы: ±1 пешка, 2 конь, 3 слон, 4 ладья, 5 ферзь, 6 король
// свойства доски: moved (откуда/куда уже ходили), ep (поле взятия на проходе), hm (счётчик 50 ходов)
const CASTLES = side => { const k = side > 0 ? 60 : 4; return [[k, k + 3, 1], [k, k - 4, -1]]; };
const canStill = (b, k, rook, side) => !b.moved?.has(k) && !b.moved?.has(rook) && b[k] === 6 * side && b[rook] === 4 * side;
function pseudo(b, side, attacksOnly) {
  const out = [];
  const make = (from, to, extra = {}) => {
    const board = b.slice(), v = b[from];
    board[to] = extra.promo ? extra.promo * side : v; board[from] = 0;
    if (extra.enp) board[to + 8 * side] = 0;
    if (extra.rook) { board[extra.rook[1]] = board[extra.rook[0]]; board[extra.rook[0]] = 0; }
    board.moved = new Set(b.moved).add(from).add(to);
    board.ep = Math.abs(v) === 1 && Math.abs(to - from) === 16 ? (from + to) / 2 : -1;
    board.hm = Math.abs(v) === 1 || b[to] ? 0 : (b.hm || 0) + 1;
    out.push({from, to, board, ...extra});
  };
  b.forEach((v, i) => {
    if (v * side <= 0) return;
    const t = Math.abs(v), r = i >> 3, c = i % 8;
    if (t === 1) {
      const y = r - side;
      if (!inside(y, c)) return;
      const add = (to, extra) => to < 8 || to > 55 ? [5, 4, 3, 2].forEach(promo => make(i, to, {promo})) : make(i, to, extra);
      if (!b[y * 8 + c]) { add(y * 8 + c); if (r === (side > 0 ? 6 : 1) && !b[(y - side) * 8 + c]) add((y - side) * 8 + c); }
      for (const x of [c - 1, c + 1]) {
        if (!inside(y, x)) continue;
        const to = y * 8 + x;
        if (b[to] * side < 0) add(to);
        else if (to === b.ep && r === (side > 0 ? 3 : 4)) add(to, {enp: true});
      }
      return;
    }
    const dirs = t === 2 ? JUMP : t === 3 ? DIAG : t === 4 ? LINE : [...DIAG, ...LINE];
    for (const [dr, dc] of dirs)
      for (let y = r + dr, x = c + dc; inside(y, x) && b[y * 8 + x] * side <= 0; y += dr, x += dc) {
        make(i, y * 8 + x);
        if (b[y * 8 + x] || t === 2 || t === 6) break;
      }
  });
  if (!attacksOnly) for (const [k, rook, d] of CASTLES(side)) {
    if (!canStill(b, k, rook, side)) continue;
    let free = true;
    for (let s = k + d; s !== rook; s += d) if (b[s]) free = false;
    if (!free || inCheck(b, side)) continue;
    const pass = b.slice(); pass[k + d] = pass[k]; pass[k] = 0;
    if (!inCheck(pass, side)) make(k, k + 2 * d, {rook: [rook, k + d]});
  }
  return out;
}
const inCheck = (b, side) => { const k = b.indexOf(6 * side); return pseudo(b, -side, true).some(m => m.to === k); };
const legal = (b, side) => pseudo(b, side).filter(m => !inCheck(m.board, side));

function chessDraw(b, side, moves, seen) {
  const rights = [1, -1].flatMap(s => CASTLES(s).map(([k, r]) => +canStill(b, k, r, s)));
  const key = [b, side, rights, moves.some(m => m.enp) ? b.ep : -1].join('|');
  seen.push(key);
  if (b.hm >= 100) return 'правило 50 ходов';
  if (seen.filter(k => k === key).length >= 3) return 'троекратное повторение';
  const rest = b.map((v, i) => [Math.abs(v), ((i >> 3) + i) % 2]).filter(p => p[0] && p[0] !== 6);
  if (!rest.length || (rest.length === 1 && (rest[0][0] === 2 || rest[0][0] === 3)) || rest.every(p => p[0] === 3 && p[1] === rest[0][1])) return 'недостаточно материала';
}

GAMES.chess = {title: 'Шахматы', about: 'Против бота', color: '--a', start(root, signal) {
  const back = [4,2,3,5,6,3,2,4];
  boardGame('chess', root, signal,
    () => [...back.map(v => -v), ...Array(8).fill(-1), ...Array(32).fill(0), ...Array(8).fill(1), ...back],
    legal,
    v => Math.sign(v) * [0,1,3,3.2,5,9,0][Math.abs(v)],
    v => `<b class="${v > 0 ? 'w' : 'k'}">${'♟♞♝♜♛♚'[Math.abs(v) - 1]}\uFE0E</b>`, inCheck, chessDraw);
}};

// русские шашки: ±1 простая, ±3 дамка, 9 уже побитая
function checkersMoves(b, side) {
  const jumps = [], quiet = [];
  const walk = (from, i, b, took) => {
    const v = b[i], king = Math.abs(v) === 3;
    let more = false;
    for (const [dr, dc] of DIAG) {
      let y = (i >> 3) + dr, x = i % 8 + dc;
      while (king && inside(y, x) && !b[y * 8 + x]) { y += dr; x += dc; }
      if (!inside(y, x) || b[y * 8 + x] * side >= 0 || b[y * 8 + x] === 9 || b[y * 8 + x] === -9) continue;
      const enemy = y * 8 + x;
      for (y += dr, x += dc; inside(y, x) && !b[y * 8 + x]; y += dr, x += dc) {
        const to = y * 8 + x, next = b.slice();
        next[to] = !king && y === (side > 0 ? 0 : 7) ? 3 * side : v;
        next[i] = 0; next[enemy] = -9 * side; more = true;
        walk(from, to, next, true);
        if (!king) break;
      }
    }
    if (took && !more) jumps.push({from, to: i, board: b.map(v => Math.abs(v) === 9 ? 0 : v)});
  };
  b.forEach((v, i) => {
    if (v * side <= 0) return;
    walk(i, i, b, false);
    const king = Math.abs(v) === 3;
    for (const [dr, dc] of DIAG) {
      if (!king && dr !== -side) continue;
      for (let y = (i >> 3) + dr, x = i % 8 + dc; inside(y, x) && !b[y * 8 + x]; y += dr, x += dc) {
        const board = b.slice(), to = y * 8 + x;
        board[to] = !king && y === (side > 0 ? 0 : 7) ? 3 * side : v; board[i] = 0;
        quiet.push({from: i, to, board});
        if (!king) break;
      }
    }
  });
  return jumps.length ? jumps : quiet;
}
GAMES.checkers = {title: 'Шашки', about: 'Русские, против бота', color: '--c', start(root, signal) {
  boardGame('checkers', root, signal,
    () => [...Array(64).keys()].map(i => ((i >> 3) + i) % 2 === 0 ? 0 : i < 24 ? -1 : i > 39 ? 1 : 0),
    checkersMoves, v => v,
    v => `<b class="man ${v > 0 ? 'w' : 'k'}">${Math.abs(v) === 3 ? '♛\uFE0E' : ''}</b>`);
}};
