(() => {
  /* FAQ dropdowns: one open at a time */
  const qs = [...document.querySelectorAll('.q')];
  qs.forEach((q) => {
    const btn = q.querySelector('.q__btn');
    btn.addEventListener('click', () => {
      const open = !q.classList.contains('open');
      qs.forEach((o) => { o.classList.remove('open'); o.querySelector('.q__btn').setAttribute('aria-expanded', 'false'); });
      if (open) { q.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* Made with love: random filler emoji, each with its own colour */
  const pool = [
    ['🍓', '#ff9fb0'], ['🍋', '#ffe680'], ['🥑', '#b7e4a1'], ['🍉', '#ff9a9e'], ['🫐', '#a9b8ff'],
    ['🍊', '#ffbd7a'], ['🍑', '#ffc4a8'], ['🍇', '#c9a7f5'], ['⚽', '#e9edf2'], ['🏀', '#ffb48a'],
    ['🎾', '#e4f78f'], ['🏓', '#ff9c9c'], ['🐼', '#f2f2f2'], ['🦊', '#ffc09a'], ['🐸', '#b9eea0'],
    ['🐙', '#f7a8d0'], ['🐳', '#9fd8ff'], ['🐝', '#ffe27a'], ['🎧', '#c8b8ff'], ['🚀', '#bfd8ff'],
    ['🎸', '#ffc2c2'], ['📷', '#d6dbe2'], ['🌵', '#bdf2c7'], ['🍩', '#f8c5df'],
    ['🧑‍💻', '#fde58a'], ['👩‍🎨', '#fbcde6'], ['🧑‍🚀', '#c9d7ff'], ['🙋', '#ffd6a8']
  ];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  document.querySelectorAll('[data-made] span').forEach((s, i) => {
    s.textContent = pool[i][0];
    s.style.setProperty('--c', pool[i][1]);
  });

  /* mobile menu */
  const menu = document.querySelector('[data-menu]');
  const btn = document.querySelector('[data-menu-btn]');
  const setMenu = (open) => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); document.body.style.overflow = open ? 'hidden' : ''; };
  btn.addEventListener('click', () => setMenu(true));
  document.querySelector('[data-menu-close]').addEventListener('click', () => setMenu(false));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
})();
