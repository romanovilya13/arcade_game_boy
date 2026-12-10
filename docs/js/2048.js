GAMES.g2048 = {title: '2048', about: 'Складывай плитки свайпами', color: '--a', start(root, signal) {
  root.innerHTML = '<div class="grid g2048"></div><p class="status"></p><button class="wide">Новая игра</button>';
  const [grid, status, again] = root.children;
  let a, score;
  const add = () => {
    const free = a.flatMap((v, i) => v ? [] : [i]);
    a[free[Math.random() * free.length | 0]] = Math.random() < .9 ? 2 : 4;
  };
  const draw = () => {
    grid.innerHTML = a.map(v => `<div style="${v ? `background:hsl(${50 - Math.log2(v) * 22} 85% 60%);color:#1b1650;font-size:${v > 999 ? 17 : 22}px` : ''}">${v || ''}</div>`).join('');
    setScore('g2048', score);
  };
  const stuck = () => a.every((v, i) => v && (i % 4 === 3 || v !== a[i + 1]) && v !== a[i + 4]);
  const move = dir => {
    let moved = false;
    for (let n = 0; n < 4; n++) {
      const idx = [0, 1, 2, 3].map(k => dir === 'left' || dir === 'right' ? n * 4 + k : k * 4 + n);
      if (dir === 'right' || dir === 'down') idx.reverse();
      const line = idx.map(i => a[i]).filter(Boolean);
      for (let k = 0; k < line.length - 1; k++)
        if (line[k] === line[k + 1]) { line[k] *= 2; score += line[k]; line.splice(k + 1, 1); }
      idx.forEach((i, k) => { const v = line[k] || 0; if (a[i] !== v) moved = true; a[i] = v; });
    }
    if (!moved) return;
    haptic(); add(); draw();
    if (stuck()) status.textContent = 'Ходов нет. Начни заново';
    else if (a.includes(2048)) status.textContent = '2048 собрано! Можно играть дальше';
  };
  const reset = () => { a = Array(16).fill(0); score = 0; status.textContent = ''; add(); add(); draw(); };
  again.onclick = reset;
  controls(grid, signal, d => d !== 'tap' && move(d));
  reset();
}};
