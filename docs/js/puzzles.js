const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// число решений (до limit): перебор с выбором самой «тесной» клетки
function countSolutions(g, limit = 2) {
  let best = -1, opts;
  for (let i = 0; i < 81; i++) {
    if (g[i]) continue;
    const free = [1,2,3,4,5,6,7,8,9].filter(d => !peers(i).some(j => g[j] === d));
    if (best < 0 || free.length < opts.length) { best = i; opts = free; if (free.length < 2) break; }
  }
  if (best < 0) return 1;
  let found = 0;
  for (const d of opts) {
    g[best] = d; found += countSolutions(g, limit - found); g[best] = 0;
    if (found >= limit) break;
  }
  return found;
}
const PEERS = [...Array(81).keys()].map(i => [...Array(81).keys()].filter(j => j !== i && (j % 9 === i % 9 || (j / 9 | 0) === (i / 9 | 0) || ((j / 27 | 0) === (i / 27 | 0) && (j % 9 / 3 | 0) === (i % 9 / 3 | 0)))));
const peers = i => PEERS[i];

GAMES.sudoku = {title: 'Судоку', about: 'Три уровня сложности', color: '--b', start(root, signal) {
  root.innerHTML = '<div class="pad p3"><button data-l="40">Легко</button><button data-l="32">Средне</button><button data-l="26">Сложно</button></div><div class="grid sud"></div><div class="nums"></div><p class="status"></p><button class="wide">Заметки: выкл</button>';
  const [levels, grid, nums, status, pencil] = root.children;
  let a, fixed, notes, sel, sec, done, level = 40, noting = false;
  const bad = i => a[i] && peers(i).some(j => a[j] === a[i]);
  const draw = () => grid.innerHTML = a.map((v, i) => `<button data-i="${i}" class="${[fixed[i] && 'fix', ((i / 27 | 0) + (i % 9 / 3 | 0)) % 2 && 'alt', sel >= 0 && peers(sel).includes(i) && 'near', v && v === a[sel] && 'same', i === sel && 'sel', bad(i) && 'bad'].filter(Boolean).join(' ')}">${v || `<small>${[...notes[i]].sort().join('')}</small>`}</button>`).join('');
  const reset = l => {
    level = l;
    const order = () => shuffle([0, 1, 2]).flatMap(b => shuffle([0, 1, 2]).map(x => b * 3 + x));
    const rows = order(), cols = order(), d = shuffle([1,2,3,4,5,6,7,8,9]);
    a = rows.flatMap(r => cols.map(c => d[(r % 3 * 3 + (r / 3 | 0) + c) % 9]));
    let clues = 81;
    for (const i of shuffle([...Array(81).keys()])) {
      if (clues <= level) break;
      const v = a[i]; a[i] = 0;
      if (countSolutions(a) === 1) clues--; else a[i] = v;
    }
    fixed = a.map(Boolean); notes = a.map(() => new Set()); sel = -1; sec = 0; done = false;
    status.textContent = ''; $('score').textContent = '0 с'; draw();
    [...levels.children].forEach(b => b.classList.toggle('on', +b.dataset.l === level));
  };
  const put = n => {
    if (done || sel < 0 || fixed[sel]) return;
    if (noting && n) { if (!a[sel]) notes[sel].has(n) ? notes[sel].delete(n) : notes[sel].add(n); }
    else {
      a[sel] = n;
      if (!n) notes[sel].clear();
      else peers(sel).forEach(j => notes[j].delete(n));
    }
    draw();
    if (a.every((v, i) => v && !bad(i))) {
      done = true; record('sudoku', sec, {40: 'легко', 32: 'средне', 26: 'сложно'}[level]);
      status.textContent = `Решено за ${sec} с`;
    }
  };
  levels.onclick = e => e.target.dataset.l && reset(+e.target.dataset.l);
  grid.onclick = e => { const b = e.target.closest('button'); if (b) { sel = +b.dataset.i; draw(); } };
  for (const n of [1,2,3,4,5,6,7,8,9,0]) {
    const b = document.createElement('button'); b.textContent = n || '⌫'; b.onclick = () => put(n); nums.append(b);
  }
  pencil.onclick = () => { noting = !noting; pencil.textContent = 'Заметки: ' + (noting ? 'вкл' : 'выкл'); };
  document.addEventListener('keydown', e => {
    if (/^[1-9]$/.test(e.key)) put(+e.key);
    if (e.key === 'Backspace' || e.key === 'Delete') put(0);
  }, {signal});
  const timer = setInterval(() => { if (!done) $('score').textContent = ++sec + ' с'; }, 1000);
  signal.addEventListener('abort', () => clearInterval(timer));
  reset(level);
}};

GAMES.fifteen = {title: 'Пятнашки', about: 'Расставь по порядку', color: '--c', start(root) {
  root.innerHTML = '<div class="grid g2048"></div><p class="status"></p><button class="wide">Перемешать</button>';
  const [grid, status, again] = root.children;
  let a, n, done;
  const near = (i, j) => Math.abs((i >> 2) - (j >> 2)) + Math.abs(i % 4 - j % 4) === 1;
  const swap = i => { const e = a.indexOf(0); if (!near(i, e)) return false; a[e] = a[i]; a[i] = 0; return true; };
  const draw = () => { grid.innerHTML = a.map((v, i) => `<div data-i="${i}" style="${v ? 'background:#ffc53d;color:#1b1650' : ''}">${v || ''}</div>`).join(''); $('score').textContent = 'Ходы: ' + n; };
  const reset = () => {
    a = [...Array(15).keys()].map(i => i + 1).concat(0);
    for (let k = 0; k < 600; k++) swap(Math.random() * 16 | 0);
    n = 0; done = false; status.textContent = ''; draw();
  };
  grid.onclick = e => {
    const i = e.target.dataset.i;
    if (done || !i || !swap(+i)) return;
    n++; haptic(); draw();
    if (a.every((v, k) => v === (k + 1) % 16)) { done = true; record('fifteen', n); status.textContent = 'Собрано!'; }
  };
  again.onclick = reset; reset();
}};

GAMES.solitaire = {title: 'Косынка', about: 'Классический пасьянс', color: '--b', start(root) {
  root.innerHTML = '<div class="sol"></div><p class="status"></p><button class="wide">Новая раздача</button>';
  const [box, status, again] = root.children;
  let P, sel, n;   // стопки: 0 колода, 1 сброс, 2-5 дома, 6-12 столбцы
  const red = c => c.s % 2, SUIT = '♠♥♣♦', RANK = ['A',2,3,4,5,6,7,8,9,10,'J','Q','K'];
  const fits = (c, k, count) => {
    const t = P[k].at(-1);
    if (k >= 6) return t ? t.up && red(t) !== red(c) && t.r === c.r + 1 : c.r === 12;
    return k >= 2 && count === 1 && (t ? t.s === c.s && c.r === t.r + 1 : c.r === 0);
  };
  const html = (k, j) => {
    const c = P[k][j];
    if (!c) return `<div class="card0" data-k="${k}" data-j="0">${k === 0 ? '↻' : ''}</div>`;
    const on = sel && sel[0] === k && j >= sel[1];
    return `<div class="card0 ${c.up ? 'up' : 'down'} ${c.up && red(c) ? 'red' : ''} ${on ? 'sel' : ''}" data-k="${k}" data-j="${j}">${c.up ? RANK[c.r] + SUIT[c.s] + '\uFE0E' : ''}</div>`;
  };
  const draw = () => {
    const top = k => html(k, Math.max(0, P[k].length - 1));
    box.innerHTML = `<div class="row">${top(0)}${top(1)}<i></i>${[2,3,4,5].map(top).join('')}</div><div class="row">${[6,7,8,9,10,11,12].map(k => `<div>${(P[k].length ? P[k] : [0]).map((_, j) => html(k, j)).join('')}</div>`).join('')}</div>`;
    $('score').textContent = 'Ходы: ' + n;
  };
  const move = k => {
    const [from, j] = sel, cards = P[from].slice(j);
    if (!fits(cards[0], k, cards.length)) return false;
    P[k].push(...P[from].splice(j));
    if (from >= 6 && P[from].length) P[from].at(-1).up = true;
    n++; sel = null; haptic();
    if ([2,3,4,5].every(i => P[i].length === 13)) { record('solitaire', n); status.textContent = 'Пасьянс сошёлся!'; }
    return true;
  };
  box.onclick = e => {
    const el = e.target.closest('[data-k]'); if (!el) return;
    const k = +el.dataset.k, j = +el.dataset.j, c = P[k][j];
    if (k === 0) {
      if (P[0].length) P[1].push({...P[0].pop(), up: true});
      else P[0] = P[1].splice(0).reverse().map(c => ({...c, up: false}));
      sel = null; n++;
    } else if (sel && sel[0] === k && sel[1] === j) { [2,3,4,5].some(move); sel = null; }
    else if (!sel || !move(k)) sel = c?.up ? [k, j] : null;
    draw();
  };
  const reset = () => {
    const d = shuffle([...Array(52).keys()].map(i => ({s: i % 4, r: i / 4 | 0, up: false})));
    P = Array.from({length: 13}, () => []);
    for (let i = 0; i < 7; i++) { P[6 + i] = d.splice(0, i + 1); P[6 + i][i].up = true; }
    P[0] = d; sel = null; n = 0; status.textContent = ''; draw();
  };
  again.onclick = reset; reset();
}};
