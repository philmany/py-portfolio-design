(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;

  /* ---------- Animation #1: loader ---------- */
  const heroImg = $('.hero__art img');
  const start = performance.now();
  let ready = false;
  const finish = () => {
    if (ready) return; ready = true;
    const wait = Math.max(0, (reduce ? 0 : 1400) - (performance.now() - start));
    setTimeout(() => { body.classList.add('is-ready'); body.classList.remove('is-loading'); }, wait);
  };
  if (heroImg.complete) finish(); else { heroImg.addEventListener('load', finish); heroImg.addEventListener('error', finish); }
  setTimeout(finish, 4500);

  /* ---------- nav ---------- */
  const nav = $('[data-nav]');
  let lastY = scrollY;
  const onNav = () => {
    const y = scrollY;
    nav.classList.toggle('is-solid', y > 60);
    nav.classList.toggle('is-hidden', y > 500 && y > lastY + 4 && !body.classList.contains('menu-open'));
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    lastY = y;
  };
  addEventListener('scroll', onNav, { passive: true }); onNav();

  const links = $$('.nav__links a[href^="#"]');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['about', 'faq', 'sponsors', 'mentors'].forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  /* mobile drawer */
  const burger = $('[data-burger]'), drawer = $('[data-drawer]');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', open); drawer.hidden = !open; body.classList.toggle('menu-open', open);
    body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', drawer).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.matches('.screen')) typeScreen(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18 });
  $$('[data-reveal]').forEach((el) => io.observe(el));

  /* stagger logo cards */
  $$('.logos').forEach((g) => $$('.logo-card', g).forEach((c, i) => {
    c.style.transitionDelay = '0s'; c.dataset.i = i;
  }));

  /* ---------- About screen: words fade in like a display booting ---------- */
  const typeTargets = $$('[data-type]');
  typeTargets.forEach((p) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    if (!reduce) walk(p);
  });
  function typeScreen(screen) {
    if (reduce) return;
    const words = $$('.w', screen);
    words.forEach((w, i) => { w.style.transitionDelay = (0.5 + i * 0.022).toFixed(3) + 's'; });
    requestAnimationFrame(() => $$('[data-type]', screen).forEach((p) => p.classList.add('typed')));
  }

  /* ---------- parallax (scroll + pointer) ---------- */
  const layers = $$('[data-depth]');
  const hero = $('.hero');
  let mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
  if (!reduce) {
    addEventListener('pointermove', (e) => {
      mx = (e.clientX / innerWidth - 0.5); my = (e.clientY / innerHeight - 0.5);
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  }
  function tick() {
    raf = 0;
    tx += (mx - tx) * 0.12; ty += (my - ty) * 0.12;
    const h = hero.offsetHeight, y = Math.min(scrollY, h);
    layers.forEach((l) => {
      const d = parseFloat(l.dataset.depth);
      l.style.transform = `translate3d(${(-tx * 26 * d).toFixed(2)}px, ${(y * d * 0.6 - ty * 18 * d).toFixed(2)}px, 0)`;
    });
    if (Math.abs(mx - tx) > 0.001 || Math.abs(my - ty) > 0.001) raf = requestAnimationFrame(tick);
  }

  /* ---------- Animation #2: ad panel, ~3s per flip, stops on hover ---------- */
  const panel = $('[data-adpanel]');
  if (panel) {
    const ads = $$('.ad', panel), dots = $$('.adpanel__dots i', panel);
    let i = 0, paused = false;
    const show = (n) => {
      const prev = ads[i];
      prev.classList.remove('is-active'); prev.classList.add('is-leaving');
      setTimeout(() => prev.classList.remove('is-leaving'), 700);
      i = (n + ads.length) % ads.length;
      ads[i].classList.add('is-active');
      ads.forEach((a, k) => a.tabIndex = k === i ? 0 : -1);
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
    };
    dots[0].classList.add('on'); ads.forEach((a, k) => a.tabIndex = k === 0 ? 0 : -1);
    ['mouseenter', 'focusin'].forEach((ev) => panel.addEventListener(ev, () => paused = true));
    ['mouseleave', 'focusout'].forEach((ev) => panel.addEventListener(ev, () => paused = false));
    if (!reduce) setInterval(() => { if (!paused && !document.hidden) show(i + 1); }, 3000);
  }

  /* ---------- third panel: rotating nwLogs messages ---------- */
  const log = $('[data-log]');
  if (log && !reduce) {
    const msgs = [
      log.innerHTML,
      'nwLog 01: Opening ceremonies stream at <strong>9:00 AM PST</strong>. Grab a coffee, join Discord, and say hi in #introductions.',
      'nwLog 02: Need a teammate? Type <strong>!team</strong> to the nwPlus Bot and we\'ll match you with hackers who complement your skills.',
      'nwLog 03: Submissions close at <strong>9:00 AM PST Sunday</strong>. Remember to push your code and record a short demo.'
    ];
    let k = 0, timer;
    const type = (html) => {
      const tmp = document.createElement('div'); tmp.innerHTML = html;
      const full = tmp.textContent; let n = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        n += 2;
        if (n >= full.length) { log.innerHTML = html; clearInterval(timer); return; }
        log.textContent = full.slice(0, n);
      }, 24);
    };
    let started = false;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started) {
        started = true;
        setInterval(() => { if (!document.hidden) { k = (k + 1) % msgs.length; type(msgs[k]); } }, 7000);
      }
    }, { threshold: 0.4 }).observe(log);
  }

  /* ---------- Animation #3: ticker, duplicate content for a seamless loop ---------- */
  const ticker = $('[data-ticker]');
  if (ticker) ticker.innerHTML += ticker.innerHTML;

  /* ---------- bot ---------- */
  const bot = $('[data-bot]'), bubble = $('[data-bot-bubble]');
  const lines = ['beep boop! need a team?', 'apply by jan 2!', 'i run on ramen', 'mentors are in #help', '24 hours. you got this.'];
  let li = 0;
  bot?.addEventListener('click', () => {
    li = (li + 1) % lines.length; bubble.textContent = lines[li];
    bot.classList.add('talk'); clearTimeout(bot._t); bot._t = setTimeout(() => bot.classList.remove('talk'), 2200);
  });

  /* ---------- FAQ: smooth accordion ---------- */
  $$('.q').forEach((d) => {
    const s = $('summary', d), p = $('p', d);
    const wrap = document.createElement('div'); wrap.className = 'q__body'; p.before(wrap); wrap.append(p);
    s.addEventListener('click', (e) => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        const h = wrap.offsetHeight;
        wrap.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.65,0,.35,1)' })
          .onfinish = () => d.open = false;
        d.classList.add('closing'); setTimeout(() => d.classList.remove('closing'), 380);
      } else {
        d.open = true;
        const h = wrap.offsetHeight;
        wrap.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    });
  });

  /* ---------- sponsor card spotlight ---------- */
  $$('.logo-card').forEach((c) => c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- apply modal ---------- */
  const modal = $('[data-modal]');
  $$('[data-apply]').forEach((a) => a.addEventListener('click', (e) => {
    if (!modal?.showModal) return;
    e.preventDefault(); setMenu(false); modal.showModal();
  }));
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

  /* ---------- subscribe (mock) ---------- */
  const form = $('[data-subscribe]'), msg = $('[data-subscribe-msg]');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    msg.textContent = 'You\'re on the list. See you in January!';
    form.reset();
  });
})();
