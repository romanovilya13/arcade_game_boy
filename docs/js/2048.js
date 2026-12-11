GAMES.g2048 = {title: '2048', about: 'Складывай плитки', color: '--a', start(root, signal) {
  root.innerHTML = '<div class="b2048"></div><p class="status"></p><button class="wide">Новая игра</button>';
  const [box, status, again] = root.children;
  let tiles, score, busy, saved;
  const place = t => t.el.style.transform = `translate(${t.i % 4 * 100}%,${(t.i >> 2) * 100}%)`;
  const paint = t => {
    const d = t.el.firstChild;
    d.textContent = t.v;
    d.style.background = `hsl(${50 - Math.log2(t.v) * 22} 85% 60%)`;
    d.style.fontSize = t.v > 999 ? '18px' : '24px';
  };
  const add = () => {
    const free = [...Array(16).keys()].filter(i => !tiles.some(t => t.i === i));
    const t = {i: free[Math.random() * free.length | 0], v: Math.random() < .9 ? 2 : 4, el: document.createElement('section')};
    t.el.innerHTML = '<div class="new"></div>';
    paint(t); place(t); box.append(t.el); tiles.push(t);
  };
  const save = () => { if (!saved && score) { record('g2048', score); saved = true; } };
  const move = dir => {
    if (busy) return;
    const merged = []; let moved = false;
    for (let n = 0; n < 4; n++) {
      const idx = [0, 1, 2, 3].map(k => dir === 'left' || dir === 'right' ? n * 4 + k : k * 4 + n);
      if (dir === 'right' || dir === 'down') idx.reverse();
      let pos = 0, prev;
      for (const t of idx.map(i => tiles.find(t => t.i === i)).filter(Boolean)) {
        const join = prev && prev.v === t.v;
        const to = idx[join ? pos - 1 : pos++];
        if (to !== t.i) moved = true;
        t.i = to;
        if (join) { merged.push([prev, t]); prev = null; } else prev = t;
      }
    }
    if (!moved) return;
    busy = true; haptic(); tiles.forEach(place);
    setTimeout(() => {
      for (const [a, b] of merged) {
        b.el.remove(); tiles.splice(tiles.indexOf(b), 1);
        a.v *= 2; score += a.v; paint(a);
        a.el.firstChild.className = ''; void a.el.offsetWidth; a.el.firstChild.className = 'pop';
      }
      add(); setScore('g2048', score); busy = false;
      const at = i => tiles.find(t => t.i === i)?.v;
      if (tiles.length === 16 && tiles.every(t => (t.i % 4 === 3 || at(t.i + 1) !== t.v) && at(t.i + 4) !== t.v)) { status.textContent = 'Ходов нет'; save(); }
    }, 180);
  };
  const reset = () => {
    if (tiles) save();
    box.innerHTML = ''; tiles = []; score = 0; saved = busy = false; status.textContent = '';
    add(); add(); setScore('g2048', 0);
  };
  again.onclick = () => !busy && reset();
  controls(box, signal, d => d !== 'tap' && move(d));
  signal.addEventListener('abort', save);
  reset();
}};
