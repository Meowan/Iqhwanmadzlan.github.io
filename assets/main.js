/* Iqhwan portfolio: interactions & animations */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = n => `img/${n}.webp`;

  /* ---------- hero entrance ---------- */
  const hero = $('.hero');
  requestAnimationFrame(() => setTimeout(() => hero.classList.add('in'), 60));

  /* ---------- typed role rotator ---------- */
  const roles = [
    'Service Engineer at LS Smart Machinery',
    'Formula SAE electrical & control lead',
    'Autonomous robotics team captain',
    'Commissioned Navy reserve officer',
    'Maker: PCBs, 3D printing, repairs'
  ];
  const typed = $('#typed');
  if (!reduce) {
    let r = 0, i = roles[0].length, del = true;
    const tick = () => {
      const word = roles[r];
      i += del ? -1 : 1;
      typed.textContent = word.slice(0, i);
      let wait = del ? 28 : 55;
      if (!del && i === word.length) { del = true; wait = 2200; }
      else if (del && i === 0) { del = false; r = (r + 1) % roles.length; wait = 300; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 2600);
  }

  /* ---------- floating sparks in the hero ---------- */
  const cv = $('#sparks');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d');
    let W, H, dots = [];
    const size = () => {
      const d = devicePixelRatio || 1;
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      dots = Array.from({ length: Math.round(W / 22) }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.8 + .4, s: Math.random() * .4 + .1, a: Math.random() * Math.PI * 2,
        c: Math.random() < .2 ? '255,217,74' : '168,171,255'
      }));
    };
    size(); addEventListener('resize', size);
    let heroOn = true;
    new IntersectionObserver(e => heroOn = e[0].isIntersecting).observe(hero);
    const draw = () => {
      if (heroOn) {
        ctx.clearRect(0, 0, W, H);
        for (const p of dots) {
          p.y -= p.s; p.a += .02; p.x += Math.sin(p.a) * .3;
          if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
          ctx.fillStyle = `rgba(${p.c},${.35 + Math.sin(p.a) * .25})`; ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    draw();
  }

  /* ---------- hero parallax ---------- */
  const art = $('#heroArt');
  if (art && !reduce && matchMedia('(pointer:fine)').matches) {
    const layers = $$('[data-depth]', art);
    hero.addEventListener('mousemove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      for (const l of layers) {
        const d = +l.dataset.depth;
        l.style.transform = `translate(${-x * d}px, ${-y * d}px)`;
      }
    });
    hero.addEventListener('mouseleave', () => layers.forEach(l => l.style.transform = ''));
  }

  /* ---------- nav: solid on scroll, progress bar, active link ---------- */
  const nav = $('#nav'), bar = $('#progress');
  const onScroll = () => {
    nav.classList.toggle('solid', scrollY > 40);
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
    timelineFill();
  };
  addEventListener('scroll', onScroll, { passive: true });

  const links = $$('#menu a');
  const secIO = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id], footer[id]').forEach(s => secIO.observe(s));

  const burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open);
  });
  links.forEach(a => a.addEventListener('click', () => { burger.setAttribute('aria-expanded', false); menu.classList.remove('open'); }));

  /* ---------- scroll reveal ---------- */
  const revealEls = $$('.sec .reveal, .stats .reveal, .contact .reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else revealEls.forEach(el => el.classList.add('seen'));

  /* ---------- counters ---------- */
  const counters = $$('[data-count]');
  const runCount = el => {
    const end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end.toFixed(dec) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (end * e).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const cIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCount(e.target); cIO.unobserve(e.target); } }), { threshold: .6 });
  counters.forEach(c => cIO.observe(c));

  /* ---------- timeline progress line ---------- */
  const tl = $('#timeline'), tlFill = $('#tlFill');
  function timelineFill() {
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    const k = Math.max(0, Math.min(1, (innerHeight * .7 - r.top) / r.height));
    tlFill.style.height = (k * 100) + '%';
  }
  onScroll();

  /* ---------- telemetry demo ---------- */
  const tr = $('#trace');
  if (tr) {
    const ctx = tr.getContext('2d');
    const gauges = [
      { el: $('#gRpm'), v: $('#vRpm'), max: 13000, val: 4000 },
      { el: $('#gSpd'), v: $('#vSpd'), max: 140, val: 40 },
      { el: $('#gTmp'), v: $('#vTmp'), max: 120, val: 82 }
    ];
    const pts = [];
    let t = 0, on = false, last = 0;
    new IntersectionObserver(e => on = e[0].isIntersecting).observe(tr);
    let TH = 140;
    const size = () => { const d = devicePixelRatio || 1; TH = tr.clientHeight || 140; tr.width = tr.clientWidth * d; tr.height = TH * d; ctx.setTransform(d, 0, 0, d, 0, 0); drawTrace(); };
    addEventListener('resize', () => size());
    const update = () => {
      t += .05;
      const throttle = (Math.sin(t * .9) + Math.sin(t * 2.3) * .4 + 1.4) / 2.8;
      gauges[0].val = 2500 + throttle * 9500 + Math.random() * 300;
      gauges[1].val += (throttle * 120 - gauges[1].val) * .08;
      gauges[2].val += ((78 + throttle * 18) - gauges[2].val) * .02;
      for (const g of gauges) {
        g.el.style.strokeDashoffset = 157 * (1 - Math.min(1, g.val / g.max));
        g.v.textContent = Math.round(g.val);
      }
      pts.push(throttle); if (pts.length > 160) pts.shift();
    };
    const drawTrace = () => {
      const W = tr.clientWidth, H = TH;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = '#1c1c5c'; ctx.lineWidth = 1;
      for (let y = 20; y < H; y += 25) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#a8abff00'); g.addColorStop(1, '#ffd94a');
      ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.beginPath();
      pts.forEach((p, i) => { const x = W - (pts.length - 1 - i) * (W / 159), y = H - 10 - p * (H - 20); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
      ctx.fillStyle = '#a9abd6'; ctx.font = '12px Montserrat, sans-serif'; ctx.fillText('Throttle position', 6, 14);
    };
    const loop = now => {
      if (on && now - last > 60) { update(); drawTrace(); last = now; }
      requestAnimationFrame(loop);
    };
    for (let i = 0; i < 160; i++) update();
    size();
    if (!reduce) requestAnimationFrame(loop);
  }

  /* ---------- design / assemble / analyse tabs ---------- */
  const steps = [
    { g: ['fsae-schematic', 'fsae-pcb-design'], c: 'Telemetry PCB schematic in KiCad|Enclosure and PCB assembly design', t: 'Custom telemetry PCB', p: 'Designed a PCB to collect sensor data from the car, plus its enclosure, so data could be sent live to the pit crew.' },
    { g: ['fsae-ecu', 'fsae-laptop', 'fsae-drawings'], c: 'Electronics enclosure installed on the car|Tuning trackside|Vehicle drawings', t: 'Harness & electronics on the car', p: 'Rebuilt the wire harness for reliability and 50% less weight, then installed and integrated ECU, sensors and electronics on the chassis.' },
    { g: ['fsae-telemetry', 'fsae-japan-team'], c: 'Live telemetry web dashboard|Putra Motorsport at Formula SAE Japan', t: 'Live data for the pit crew', p: 'A localhost web interface plots racing data in real time so the team can analyse runs and tune the car.' }
  ];
  const tabs = $$('.tabs button'), stepImg = $('#stepImg'), stepPic = $('#stepPic');
  tabs.forEach(b => b.addEventListener('click', () => {
    const s = steps[+b.dataset.step];
    tabs.forEach(x => x.setAttribute('aria-selected', x === b));
    stepPic.style.opacity = 0;
    setTimeout(() => {
      stepPic.src = IMG(s.g[0]); stepPic.alt = s.t;
      stepImg.dataset.gallery = s.g.join(','); stepImg.dataset.caption = s.c;
      $('#stepTitle').textContent = s.t; $('#stepText').textContent = s.p;
      stepPic.onload = () => stepPic.style.opacity = 1;
    }, 200);
  }));
  stepPic.alt = steps[0].t;

  /* ---------- project filters ---------- */
  const fbtns = $$('.filters button'), projs = $$('.proj');
  fbtns.forEach(b => b.addEventListener('click', () => {
    fbtns.forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.filter;
    projs.forEach((p, i) => {
      const show = f === 'all' || p.dataset.cat.split(' ').includes(f);
      p.classList.toggle('hide', !show);
      p.classList.remove('fade');
      if (show && !reduce) { void p.offsetWidth; p.style.animationDelay = (i % 6) * 50 + 'ms'; p.classList.add('fade'); }
    });
    // the wide card only spans 2 columns when "All" is shown
    $('.proj.big').style.gridColumn = f === 'all' ? '' : 'auto';
  }));

  /* ---------- Fix-it Lab ---------- */
  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const faults = [
    { n: 'PS4', i: icon('<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 12h2M8 11v2M15 12h.01M17 12h.01"/>'), s: 'Turns on for a few seconds, then shuts off (blue light of death).', f: 'Faulty power supply. Replaced the PSU unit.' },
    { n: 'Water cooler', i: icon('<path d="M8 3h8v5H8z"/><path d="M6 8h12v13H6z"/><path d="M10 13h4"/>'), s: 'Water is not cooling.', f: 'Control PCB was burnt. Bypassed the PCB and ran the compressor directly.' },
    { n: 'Washing machine', i: icon('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4.5"/><path d="M8 6h.01M11 6h3"/>'), s: 'Will not turn on.', f: 'Water caused a short on the PCB. Replaced the PCB unit.' },
    { n: 'Air conditioner', i: icon('<rect x="3" y="5" width="18" height="8" rx="2"/><path d="M7 17v2M12 17v3M17 17v2M6 10h12"/>'), s: 'Leaking water indoors.', f: 'Blocked drain. Cleaned the pipe outlet.' },
    { n: 'iPhone', i: icon('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'), s: 'Cracked screen and battery draining quickly.', f: 'Replaced the screen and the battery.' },
    { n: 'Motorcycle', i: icon('<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 9h5l4.5 7.5M12 9l2-4h3"/>'), s: 'Struggles to climb hills.', f: 'Worn clutch slipping under load. Changed the clutch plates.' },
    { n: 'Car power window', i: icon('<path d="M3 17h18l-2-7H8L5 13H3z"/><path d="M9 10V6h8l2 4"/>'), s: 'Window cannot move up or down.', f: 'Dead window motor. Replaced the power window motor.' }
  ];
  const list = $('#fixList'), out = $('#fxOut'), scan = $('#scan'), run = $('#fxRun');
  let cur = 0, busy = false;
  list.innerHTML = faults.map((x, i) => `<button type="button" aria-pressed="${i === 0}" data-i="${i}">${x.i}<span>${x.n}</span></button>`).join('');
  const pick = i => {
    cur = i; busy = false;
    $$('button', list).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
    $('#fxName').textContent = faults[i].n; $('#fxSym').textContent = faults[i].s; $('#fxFix').textContent = faults[i].f;
    out.classList.remove('show'); run.textContent = 'Run diagnosis'; run.disabled = false;
  };
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
  run.addEventListener('click', () => {
    if (busy) return;
    if (out.classList.contains('show')) { pick((cur + 1) % faults.length); return; }
    busy = true; run.textContent = 'Diagnosing…'; run.disabled = true;
    scan.classList.remove('go'); void scan.offsetWidth; scan.classList.add('go');
    setTimeout(() => { out.classList.add('show'); run.textContent = 'Next machine →'; run.disabled = false; busy = false; }, reduce ? 0 : 1200);
  });
  pick(0);

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let gal = [], caps = [], gi = 0, opener = null;
  const show = i => {
    gi = (i + gal.length) % gal.length;
    lbImg.src = IMG(gal[gi]); lbImg.alt = caps[gi] || '';
    lbCap.textContent = (caps[gi] || '') + (gal.length > 1 ? `  (${gi + 1}/${gal.length})` : '');
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
    $$('.lb-nav', lb).forEach(b => b.hidden = gal.length < 2);
  };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; opener && opener.focus(); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-gallery]'); if (!b) return;
    opener = b; gal = b.dataset.gallery.split(','); caps = (b.dataset.caption || '').split('|');
    lb.hidden = false; document.body.style.overflow = 'hidden'; show(0); $('#lbX').focus();
  });
  $('#lbX').addEventListener('click', close);
  $('#lbPrev').addEventListener('click', () => show(gi - 1));
  $('#lbNext').addEventListener('click', () => show(gi + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(gi - 1);
    if (e.key === 'ArrowRight') show(gi + 1);
  });
  let sx = null;
  lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50 && gal.length > 1) show(gi + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------- contact ---------- */
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); };
  $('#copyEmail').addEventListener('click', async () => {
    const email = 'iqhwanmadzlan98@gmail.com';
    try { await navigator.clipboard.writeText(email); toast('Email copied!'); }
    catch { toast(email); }
  });
  $('#yr').textContent = new Date().getFullYear();

  /* marquee: duplicate text for a seamless loop */
  const mq = $('#marq'); if (mq) mq.textContent = mq.textContent.repeat(4);
})();
