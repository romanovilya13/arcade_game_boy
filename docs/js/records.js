// топ-5 по каждой игре: [значение, дата]
const UNITS = {g2048: 'очки', tetris: 'очки', reversi: 'фишки', arkanoid: 'секунды', sudoku: 'секунды', fifteen: 'ходы', solitaire: 'ходы', chess: 'ходы', checkers: 'ходы'};
const LOW = ['arkanoid', 'sudoku', 'fifteen', 'solitaire', 'chess', 'checkers'];   // меньше = лучше
const load = () => { try { return JSON.parse(localStorage.getItem('rec')) || {}; } catch { return {}; } };
function record(id, v, note) {
  if (!v) return;
  const all = load();
  all[id] = [...(all[id] || []), [v, new Date().toLocaleDateString('ru') + (note ? ' · ' + note : '')]]
    .sort((a, b) => LOW.includes(id) ? a[0] - b[0] : b[0] - a[0]).slice(0, 5);
  try { localStorage.setItem('rec', JSON.stringify(all)); } catch {}
}
function showRecords() {
  screen('Рекорды', true);
  const all = load();
  $('root').innerHTML = Object.entries(GAMES).map(([id, g]) =>
    `<h2>${g.title} <small>${UNITS[id]}</small></h2>` +
    (all[id] ? `<table>${all[id].map((r, i) => `<tr><td>${i + 1}</td><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>` : '<p class="status">Пока пусто</p>')).join('');
}
