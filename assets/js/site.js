/* Weekend · Better burger */
(() => {
  const WA = '573155724150';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (n) => '$' + Math.round(n).toLocaleString('es-CO').replace(/,/g, '.');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  /* ---------- open now (Bogotá time, UTC-5, no DST) ---------- */
  const HOLIDAYS = ['2026-01-01','2026-01-12','2026-03-23','2026-04-02','2026-04-03','2026-05-01','2026-05-18','2026-06-08','2026-06-15','2026-06-29','2026-07-20','2026-08-07','2026-08-17','2026-10-12','2026-11-02','2026-11-16','2026-12-08','2026-12-25',
    '2027-01-01','2027-01-11','2027-03-22','2027-03-25','2027-03-26','2027-05-01','2027-05-10','2027-05-31','2027-06-07','2027-07-05','2027-07-20','2027-08-07','2027-08-16','2027-10-18','2027-11-01','2027-11-15','2027-12-08','2027-12-25'];
  const bogota = () => new Date(Date.now() - 5 * 3600e3);
  const key = (d) => d.toISOString().slice(0, 10);
  function hoursFor(d) {
    const day = d.getUTCDay();
    if (HOLIDAYS.includes(key(d))) return [17 * 60, 21 * 60, 'festivo'];
    if (day === 0) return null;
    return [16 * 60 + 30, 21 * 60 + 30, ''];
  }
  const hhmm = (m) => { const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1; return `${h12}:${String(mm).padStart(2, '0')} p. m.`; };
  const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function status() {
    const now = bogota();
    const mins = now.getUTCHours() * 60 + now.getUTCMinutes();
    const today = hoursFor(now);
    if (today && mins >= today[0] && mins < today[1]) {
      const left = today[1] - mins;
      return { open: true, tiny: 'Abierto ahora', short: `Abierto · hasta las ${hhmm(today[1])}`, long: left <= 45 ? `Abierto ahora: cerramos en ${left} min, pide ya.` : `Abierto ahora, hasta las ${hhmm(today[1])}.` };
    }
    if (today && mins < today[0]) {
      const wait = today[0] - mins;
      const w = wait < 60 ? `${wait} min` : `${Math.floor(wait / 60)} h ${wait % 60} min`;
      return { open: false, tiny: `Abre ${hhmm(today[0]).replace(' p. m.', ' p. m.')}`, short: `Abrimos hoy a las ${hhmm(today[0])}`, long: `Cerrado ahora. Abrimos hoy a las ${hhmm(today[0])} (faltan ${w}).` };
    }
    for (let i = 1; i <= 7; i++) {
      const d = new Date(now.getTime() + i * 864e5);
      const h = hoursFor(d);
      if (h) {
        const when = i === 1 ? 'mañana' : `el ${DAYS[d.getUTCDay()]}`;
        return { open: false, tiny: 'Cerrado ahora', short: `Abrimos ${when}, ${hhmm(h[0])}`, long: `Cerrado ahora. Abrimos ${when} a las ${hhmm(h[0])}${h[2] ? ' (horario de festivo)' : ''}.` };
      }
    }
    return { open: false, short: 'Lun a sáb · 4:30 a 9:30 p. m.', long: '' };
  }
  function paintStatus() {
    const s = status();
    $$('[data-status]').forEach((el) => el.classList.toggle('is-open', s.open));
    const tiny = innerWidth < 600;
    $$('[data-status-text]').forEach((el) => { el.textContent = tiny ? (s.tiny || s.short) : s.short; });
    $$('[data-status-long]').forEach((el) => { el.textContent = s.long; });
  }
  paintStatus();
  setInterval(paintStatus, 60e3);
  addEventListener('resize', paintStatus);

  /* ---------- top bar ---------- */
  const bar = $('.bar');
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    bar.classList.toggle('is-solid', y > 40);
    bar.classList.toggle('is-hidden', y > 600 && y > lastY + 4);
    if (y < lastY - 4 || y < 600) bar.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });

  /* ---------- menu: modes, preview, first-time picker ---------- */
  const MODES = ['sola', 'con papas', 'combo'];
  let mode = 0;
  const items = $$('.item');
  function paintPrices() {
    items.forEach((it) => {
      const p = it.dataset.prices.split(',').map(Number);
      const el = $('[data-price]', it);
      if (el) el.textContent = fmt(p[mode]);
    });
    const act = $('.item.is-active') || items[0];
    if (act) setPreview(act.dataset.id, false);
  }
  $$('.mode input').forEach((r) => r.addEventListener('change', () => { mode = +r.value; paintPrices(); }));

  const pv = $('[data-preview]');
  const pvName = $('[data-preview-name]');
  const pvPrice = $('[data-preview-price]');
  function setPreview(id, mark = true) {
    const it = items.find((i) => i.dataset.id === id);
    if (!it || !pv) return;
    $$('img', pv).forEach((im) => im.classList.toggle('is-on', im.dataset.for === id));
    pvName.textContent = it.dataset.name;
    const p = it.dataset.prices.split(',').map(Number);
    pvPrice.textContent = `${fmt(p[mode])} ${MODES[mode]}`;
    if (mark) items.forEach((i) => i.classList.toggle('is-active', i === it));
  }
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  $$('[data-items] .item').forEach((it) => {
    if (fine) it.addEventListener('pointerenter', () => setPreview(it.dataset.id));
    it.addEventListener('focusin', () => setPreview(it.dataset.id));
  });

  const pickLine = $('[data-pickline]');
  $$('[data-pick]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-pick]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const id = b.dataset.pick;
    pickLine.textContent = b.dataset.line;
    items.forEach((i) => i.classList.toggle('is-pick', i.dataset.id === id));
    setPreview(id);
    const it = items.find((i) => i.dataset.id === id);
    if (it && !fine) it.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }));
  $$('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  paintPrices();

  /* ---------- order ---------- */
  const order = new Map();
  const tray = $('[data-tray]');
  function addLine(id, name, price) {
    const cur = order.get(id) || { name, price, qty: 0 };
    cur.qty += 1; cur.price = price; cur.name = name;
    order.set(id, cur);
    paintTray();
  }
  function paintTray() {
    let n = 0, total = 0;
    const list = $('[data-traylist]');
    list.textContent = '';
    order.forEach((v, k) => {
      n += v.qty; total += v.qty * v.price;
      const li = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = `${v.qty} × ${v.name} · ${fmt(v.qty * v.price)}`;
      const rm = document.createElement('button');
      rm.type = 'button'; rm.textContent = 'quitar'; rm.setAttribute('aria-label', `Quitar ${v.name}`);
      rm.addEventListener('click', () => { v.qty -= 1; if (v.qty <= 0) order.delete(k); paintTray(); });
      li.append(label, rm);
      list.append(li);
    });
    tray.hidden = n === 0;
    $('[data-traycount]').textContent = `${n} ${n === 1 ? 'producto' : 'productos'}`;
    $('[data-traytotal]').textContent = fmt(total);
    const lines = [...order.values()].map((v) => `• ${v.qty} × ${v.name}: ${fmt(v.qty * v.price)}`);
    const hi = '¡Hola Weekend! ✌️ Quiero pedir:'; // taste-skill-ignore: the peace sign goes inside the WhatsApp message (their sign-off), not the page
    const msg = `${hi}\n${lines.join('\n')}\nTotal: ${fmt(total)}\n\nNombre:\n¿Recojo en el local o domicilio?`;
    $('[data-traysend]').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  }
  $$('.item .add').forEach((b) => b.addEventListener('click', () => {
    const it = b.closest('.item');
    const p = it.dataset.prices.split(',').map(Number);
    const isFries = it.dataset.id === 'fries';
    const m = isFries ? (mode === 2 ? 2 : 0) : mode;
    const label = isFries ? (m === 2 ? 'Cheese fries (combo con bebida)' : 'Cheese fries') : `${it.dataset.name} (${MODES[m]})`;
    addLine(`${it.dataset.id}-${m}`, label, p[m]);
    pop(b);
  }));
  $$('[data-lines] .add').forEach((b) => b.addEventListener('click', () => {
    const li = b.closest('li');
    addLine(li.dataset.id, li.dataset.name, +li.dataset.price);
    pop(b);
  }));
  $('[data-trayclear]').addEventListener('click', () => { order.clear(); paintTray(); });
  function pop(b) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }

  /* ---------- drops ---------- */
  const DROPS = [
    { tag: 'Vol. 1 · 20 unidades', text: 'Sándwich de pulled pork de cocción lenta bañado en salsa BBQ, coleslaw y pan brioche de papa. Solo se vivía en el local.' },
    { tag: 'Vol. 2.0 · ahora en la carta', text: 'Las carnes se aplastan con cebolla finamente picada encima hasta que se carameliza. Salió como drop y hoy está en la carta.' },
    { tag: 'Edición de abril · 20 al 25', text: 'Queso gouda, salsa de ajo confitado y mermelada de tocino sobre doble carne smash. Estuvo solo esa semana, a $21.000.' },
  ];
  const dDisc = $('[data-dropdisc]');
  const dFact = $('[data-dropfact]');
  $$('[data-dropbtn]').forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.dropbtn;
    $$('[data-dropbtn]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-drop]').forEach((im) => im.classList.toggle('is-on', +im.dataset.drop === i));
    dDisc.dataset.c = String(i);
    dFact.innerHTML = '';
    const t = document.createElement('p'); t.className = 'fact__tag'; t.textContent = DROPS[i].tag;
    const p = document.createElement('p'); p.textContent = DROPS[i].text;
    dFact.append(t, p);
    if (window.gsap && !reduce) gsap.fromTo(dDisc, { rotate: -25, scale: .94 }, { rotate: 0, scale: 1, duration: .8, ease: 'elastic.out(1, .6)' });
  }));

  /* ---------- week card stamps ---------- */
  const stampsEl = $('[data-stamps]');
  const countEl = $('[data-stampcount]');
  let have = Math.min(10, +(store.get('wk-stamps') || 0));
  const stamps = [];
  for (let i = 1; i <= 10; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'stamp';
    b.setAttribute('aria-label', i === 10 ? 'Sello 10: burger gratis' : `Sello ${i}`);
    b.innerHTML = `<svg viewBox="0 0 150 225" aria-hidden="true"><use href="#peace"/></svg><span class="stamp__n" aria-hidden="true">${i === 10 ? 'GRATIS' : i}</span>`;
    b.addEventListener('click', () => { have = have === i ? i - 1 : i; paintStamps(true, b); });
    stamps.push(b); stampsEl.append(b);
  }
  function paintStamps(save, from) {
    stamps.forEach((b, i) => b.setAttribute('aria-pressed', String(i < have)));
    const left = 10 - have;
    countEl.textContent = have === 0 ? 'Toca los sellos que ya tienes.' : have >= 10 ? '¡Tarjeta llena! La próxima burger va por la casa.' : `Llevas ${have} ${have === 1 ? 'sello' : 'sellos'}. Te ${left === 1 ? 'falta 1' : `faltan ${left}`} para la burger gratis.`;
    if (save) store.set('wk-stamps', String(have));
    if (from && window.gsap && !reduce) gsap.fromTo(from, { scaleX: 1.25, scaleY: .7 }, { scaleX: 1, scaleY: 1, duration: .6, ease: 'elastic.out(1, .45)' });
  }
  paintStamps(false);

  /* ---------- videos: play only when on screen ---------- */
  const vids = $$('video');
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) {
      if (v.preload === 'none') v.preload = 'auto';
      if (!reduce) v.play().catch(() => {});
    } else v.pause();
  }), { rootMargin: '200px 0px' });
  vids.forEach((v) => { v.muted = true; vio.observe(v); });
  if (reduce) vids.forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });

  /* ---------- the dots: carne suelta → bolita aplastada → burgers en fila ---------- */
  const svg = $('[data-dots]');
  const NS = 'http://www.w3.org/2000/svg';
  const N = 150;
  const tall = innerWidth < 600;
  const VW = tall ? 400 : 1200, VH = tall ? 700 : 270;
  svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
  let seed = 7;
  const srnd = (a, b) => { seed = (seed * 9301 + 49297) % 233280; return a + (seed / 233280) * (b - a); };
  const dots = [];
  for (let i = 0; i < N; i++) {
    const zone = i < 50 ? 0 : i < 100 ? 1 : 2;
    let x, y, s, fill;
    if (zone === 0) {
      x = tall ? srnd(20, 380) : srnd(18, 380); y = tall ? srnd(20, 200) : srnd(20, 250);
      s = tall ? srnd(14, 20) : srnd(10, 15); fill = i % 2 ? '#F3B3B3' : '#F9D9D9';
    } else if (zone === 1) {
      const k = i - 50;
      if (tall) { const col = Math.floor(k / 3), row = k % 3; x = 30 + col * 20.6; y = 318 + row * 20; s = 18; }
      else { const col = Math.floor(k / 3), row = k % 3; x = 418 + col * 21.4; y = 112 + row * 21; s = 14; }
      fill = '#FFFFFF';
    } else {
      const k = i - 100, col = k % 10, row = Math.floor(k / 10);
      if (tall) { x = 38 + col * 36; y = 470 + row * 50; s = 20; }
      else { x = 830 + col * 36; y = 42 + row * 46; s = 15; }
      fill = '#E94646';
    }
    const u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#disc-sm');
    u.setAttribute('width', s); u.setAttribute('height', s);
    u.setAttribute('x', (x - s / 2).toFixed(1)); u.setAttribute('y', (y - s / 2).toFixed(1));
    u.setAttribute('fill', fill);
    svg.append(u);
    dots.push({ el: u, zone, sx: srnd(0, VW) - x, sy: srnd(0, VH) - y });
  }
  // the press, coming down on the middle third
  const press = document.createElementNS(NS, 'g');
  press.innerHTML = tall
    ? '<rect x="14" y="160" width="372" height="34" rx="6" fill="#2E6CF0"/><rect x="185" y="102" width="30" height="62" rx="6" fill="#2E6CF0"/>'
    : '<rect x="402" y="-60" width="396" height="34" rx="6" fill="#2E6CF0"/><rect x="585" y="-118" width="30" height="62" rx="6" fill="#2E6CF0"/>';
  svg.append(press);

  /* ---------- GSAP layer ---------- */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // hero title: letters drop and get smashed
  const lines = $$('.hero__title .line');
  lines.forEach((ln) => {
    const txt = ln.textContent;
    ln.textContent = '';
    [...txt].forEach((c) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c === ' ' ? ' ' : c;
      ln.append(s);
    });
  });
  if (!reduce) {
    const chars = $$('.hero__title .ch');
    const tl = gsap.timeline({ delay: .15 });
    tl.from(chars, { yPercent: -160, opacity: 0, duration: .5, ease: 'power3.in', stagger: .035 })
      .to(chars, { scaleY: .62, scaleX: 1.18, duration: .1, ease: 'power1.out', stagger: .035 }, '-=.42')
      .to(chars, { scaleY: 1, scaleX: 1, duration: .7, ease: 'elastic.out(1, .38)', stagger: .035 }, '-=.36')
      .from('.hero__lead, .hero__actions, .hero__facts', { y: 26, opacity: 0, duration: .7, ease: 'power3.out', stagger: .09 }, .5)
      .from('.hero__disc', { scale: .6, rotate: -40, opacity: 0, duration: 1.1, ease: 'expo.out' }, 0)
      .from('.hero__red', { scale: .5, opacity: 0, duration: 1.2, ease: 'expo.out' }, .1)
      .from('.hero__ring', { scale: 0, rotate: -90, duration: .9, ease: 'back.out(1.6)' }, .7);

    // scrolling smashes the headline flat, like the press on the plancha
    gsap.to('.hero__title', { scaleY: .55, scaleX: 1.06, transformOrigin: '0% 100%', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true } });
    gsap.to('.hero__shape', { scale: 1.08, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // dots: from loose to the three states
    dots.forEach((d) => gsap.set(d.el, { x: d.sx, y: d.sy, opacity: .5 }));
    const dt = gsap.timeline({ scrollTrigger: { trigger: '.smash__diagram', start: 'top 85%', end: 'center 45%', scrub: .6 } });
    dt.to(dots.map((d) => d.el), { x: 0, y: 0, opacity: 1, ease: 'power2.inOut', stagger: { each: .004, from: 'random' }, duration: 1 }, 0)
      .fromTo(press, { y: tall ? -60 : -40 }, { y: tall ? 110 : 150, ease: 'power3.in', duration: .45 }, .45)
      .to(press, { y: tall ? 40 : 60, ease: 'power2.out', duration: .3 }, .92);
  }

  // entrance for the parts of every section
  const groups = [
    ['.smash__head', '.smash__head > *'], ['.smash__steps', '.step'], ['.menu__head', '.menu__head > *'], ['.first', '.first > *'],
    ['.menu__more', '.more'], ['.drops__list', '.drops__list > *'], ['.reviews__quote', '.reviews__quote > *'],
    ['.tiles', '.tile'], ['.quotes', '.q'], ['.coupon', '.coupon__left > *, .coupon__right > *'], ['.visit', '.visit > *'], ['.foot__cols', '.foot__cols > *'],
  ];
  if (!reduce) {
    groups.forEach(([trig, kids]) => {
      const els = $$(kids);
      if (!els.length) return;
      gsap.fromTo(els, { y: 28, opacity: .25 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', stagger: .075, scrollTrigger: { trigger: trig, start: 'top 86%', once: true } });
    });
    gsap.from('.items .item', { x: -22, opacity: .25, duration: .6, ease: 'power3.out', stagger: .06, scrollTrigger: { trigger: '.items', start: 'top 85%', once: true } });
    gsap.from('.drops__disc', { scale: .5, rotate: -60, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.drops', start: 'top 70%', once: true } });
    gsap.from('.drops__objs', { yPercent: -30, opacity: .25, duration: 1, ease: 'bounce.out', scrollTrigger: { trigger: '.drops', start: 'top 60%', once: true } });
    gsap.fromTo('.reviews__portrait img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.reviews__portrait', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.cta__word', { scaleY: 1.3 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.from('.foot__mark g', { scaleY: .25, duration: 1.1, ease: 'elastic.out(1, .5)', stagger: .06, scrollTrigger: { trigger: '.foot__mark', start: 'top 92%', once: true } });
    // the band words take turns getting smashed
    const bw = $$('.paper__track span');
    gsap.timeline({ repeat: -1, repeatDelay: .6 }).to(bw, { scaleY: .6, scaleX: 1.12, duration: .14, ease: 'power2.in', stagger: .5 }).to(bw, { scaleY: 1, scaleX: 1, duration: .6, ease: 'elastic.out(1, .4)', stagger: .5 }, .14);
  }
})();
