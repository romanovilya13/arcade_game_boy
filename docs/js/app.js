const tg = window.Telegram?.WebApp;
tg?.ready(); tg?.expand();
tg?.disableVerticalSwipes?.();
tg?.setHeaderColor?.('#1b1650'); tg?.setBackgroundColor?.('#1b1650');

const GAMES = {};   // id: {title, about, color, start(root, signal)}
const $ = id => document.getElementById(id);
let ctrl;

const best = (id, v) => {
  let old = 0;
  try { old = +localStorage.getItem(id) || 0; if (v > old) localStorage.setItem(id, v); } catch {}
  return Math.max(old, v || 0);
};
const setScore = (id, s) => $('score').textContent = `${s} / рекорд ${best(id, s)}`;
const haptic = () => tg?.HapticFeedback?.impactOccurred('light');

function screen(title, game) {
  ctrl?.abort(); ctrl = new AbortController();
  $('title').textContent = title;
  $('score').textContent = '';
  $('root').innerHTML = '';
  $('root').className = '';
  $('back').hidden = !game;
  tg?.BackButton?.[game ? 'show' : 'hide']();
}
function menu() {
  screen('Аркада');
  $('root').className = 'menu';
  for (const [id, g] of Object.entries(GAMES)) {
    const b = document.createElement('button');
    b.className = 'card';
    b.style.background = `var(${g.color})`;
    b.innerHTML = `${g.title}<small>${g.about}</small>`;
    b.onclick = () => { screen(g.title, true); g.start($('root'), ctrl.signal); };
    $('root').append(b);
  }
  const r = document.createElement('button');
  r.className = 'card'; r.textContent = '🏆 Рекорды'; r.onclick = showRecords;
  $('root').append(r);
}
$('back').onclick = menu;
tg?.BackButton?.onClick(menu);

// cb получает 'left' | 'right' | 'up' | 'down' | 'tap'
function controls(el, signal, cb) {
  let x, y;
  el.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; el.setPointerCapture(e.pointerId); }, {signal});
  el.addEventListener('pointerup', e => {
    const dx = e.clientX - x, dy = e.clientY - y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return cb('tap');
    cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  }, {signal});
  document.addEventListener('keydown', e => {
    if (e.key.startsWith('Arrow')) { e.preventDefault(); cb(e.key.slice(5).toLowerCase()); }
  }, {signal});
}
