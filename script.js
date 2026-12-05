(function () {
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var TG = 'https://t.me/mudev_agency';

  /* ---------- reviews marquee (before i18n, so the copies switch language too) ---------- */
  var rlist = $('#rlist');
  if (rlist && window.matchMedia && matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    [].slice.call(rlist.children).forEach(function (c) {
      var k = c.cloneNode(true);
      k.setAttribute('aria-hidden', 'true');
      rlist.appendChild(k);
    });
    rlist.parentNode.classList.add('is-loop');
    rlist.parentNode.removeAttribute('tabindex');
  }

  /* ---------- i18n ---------- */
  var nodes = [].slice.call(document.querySelectorAll('[data-en]:not(meta)'));
  nodes.forEach(function (n) { n.dataset.uk = n.innerHTML; });
  var phs = [].slice.call(document.querySelectorAll('[data-en-ph]'));
  phs.forEach(function (n) { n.dataset.ukPh = n.placeholder; });
  var md = $('meta[name=description]'), mdUk = md ? md.content : '';

  var T = {
    uk: {
      theme: 'Змінити тему', lang: 'Switch to English', menu: 'Меню',
      from: 'від',
      type: { bot: 'Telegram-бот', landing: 'Лендинг', app: 'Сайт або веб-додаток' },
      speed: { std: 'за тиждень', fast: 'за 3 дні' },
      days: { std: '≈ 7 днів', fast: '≈ 3 дні', appStd: 'від 2 тижнів', appFast: 'за домовленістю' },
      note: {
        bot: 'Простий бот: кнопки, готові відповіді й повідомлення вам про нових клієнтів. Точну суму назвемо після короткої розмови.',
        landing: 'Дизайн, зручний вигляд на телефоні, форма заявки й налаштування для Google. Точну суму назвемо після короткої розмови.',
        app: 'Кілька сторінок, онлайн-оплата, кабінет для клієнтів чи панель керування. Точну суму назвемо після короткої розмови.'
      },
      tgMsg: function (t, s, p) { return 'Привіт! Хочу обговорити проєкт: ' + t + ', ' + s + '. Орієнтовно ' + p + '.'; },
      send: 'Надсилаємо…',
      ok: 'Дякуємо! Запит отримали, відповімо найближчим часом.',
      err: 'Не вдалося надіслати запит. Напишіть нам у <a href="' + TG + '" target="_blank" rel="noopener">Telegram</a> або на <a href="mailto:support@mudev.agency">пошту</a>.',
      req: 'Заповніть позначені поля.'
    },
    en: {
      theme: 'Toggle theme', lang: 'Перемкнути на українську', menu: 'Menu',
      from: 'from',
      type: { bot: 'Telegram bot', landing: 'Landing page', app: 'Website or web app' },
      speed: { std: 'in a week', fast: 'in 3 days' },
      days: { std: '≈ 7 days', fast: '≈ 3 days', appStd: 'from 2 weeks', appFast: 'by agreement' },
      note: {
        bot: 'A simple bot: buttons, ready replies and a message to you about every new customer. We’ll name the exact amount after a short call.',
        landing: 'Design, a good look on phones, a lead form and setup for Google. We’ll name the exact amount after a short call.',
        app: 'Several pages, online payments, a customer account area or a control panel. We’ll name the exact amount after a short call.'
      },
      tgMsg: function (t, s, p) { return 'Hi! I’d like to discuss a project: ' + t + ', ' + s + '. Roughly ' + p + '.'; },
      send: 'Sending…',
      ok: 'Thank you! We got your request and will reply soon.',
      err: 'Could not send the request. Please message us on <a href="' + TG + '" target="_blank" rel="noopener">Telegram</a> or by <a href="mailto:support@mudev.agency">email</a>.',
      req: 'Please fill in the highlighted fields.'
    }
  };

  var lang = store.get('lang') === 'en' ? 'en' : 'uk';
  var btnLang = $('#lang'), themeBtn = $('#theme'), burger = $('#burger');

  function setLang(l) {
    lang = l; root.lang = l;
    nodes.forEach(function (n) { n.innerHTML = l === 'en' ? n.dataset.en : n.dataset.uk; });
    phs.forEach(function (n) { n.placeholder = l === 'en' ? n.dataset.enPh : n.dataset.ukPh; });
    if (md && md.dataset.en) md.content = l === 'en' ? md.dataset.en : mdUk;
    if (btnLang) { btnLang.textContent = l === 'en' ? 'UA' : 'EN'; btnLang.setAttribute('aria-label', T[l].lang); }
    if (themeBtn) { themeBtn.setAttribute('aria-label', T[l].theme); themeBtn.title = T[l].theme; }
    if (burger) burger.setAttribute('aria-label', T[l].menu);
    updateCalc(false);
    renderOrbitCard(false);
    store.set('lang', l);
  }

  /* ---------- theme ---------- */
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t; store.set('theme', t);
  });

  /* ---------- mobile menu ---------- */
  var menu = $('#menu');
  if (menu && burger) {
    var closeMenu = function () { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
    burger.addEventListener('click', function () { burger.setAttribute('aria-expanded', menu.classList.toggle('open')); });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- calculator ---------- */
  var calc = $('#calc');
  var PRICES = {
    bot: { std: ['$35', 'std', true], fast: ['$49', 'fast', true] },
    landing: { std: ['$49–70', 'std', false], fast: ['$70–98', 'fast', false] },
    app: { std: ['$140', 'appStd', true], fast: ['$196', 'appFast', true] }
  };
  function updateCalc(animate) {
    if (!calc) return;
    var type = calc.querySelector('input[name=type]:checked').value;
    var speed = calc.querySelector('input[name=speed]:checked').value;
    var p = PRICES[type][speed], L = T[lang];
    $('#price-from').textContent = p[2] ? L.from : '';
    $('#price-val').textContent = p[0];
    $('#days').textContent = L.days[p[1]];
    $('#note').textContent = L.note[type];
    var priceText = (p[2] ? L.from + ' ' : '') + p[0];
    $('#calc-cta').href = TG + '?text=' + encodeURIComponent(L.tgMsg(L.type[type], L.speed[speed], priceText));
    if (animate) {
      var r = calc.querySelector('.result');
      r.classList.remove('bump'); void r.offsetWidth; r.classList.add('bump');
    }
  }
  if (calc) {
    calc.addEventListener('change', function () { updateCalc(true); });
    calc.addEventListener('submit', function (e) { e.preventDefault(); });
  }

  /* ---------- works: products orbiting the μ planet ---------- */
  var ICON = {
    sp: '<svg viewBox="0 0 24 24" fill="none" stroke="#3BE37A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-5 4 4 8-9"/><path d="M15 7h5v5"/></svg>',
    pc: '<svg viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" stroke-width="2"><circle cx="12" cy="12" r="6"/><ellipse cx="12" cy="12" rx="11" ry="3.5" transform="rotate(-20 12 12)"/></svg>',
    s1: '1%',
    crm: '<svg viewBox="0 0 24 24" fill="none" stroke="#FFD23F" stroke-width="2" stroke-linecap="round"><path d="M3 5h18M6 10h12M9 15h6M11 20h2"/></svg>',
    sm: '<svg viewBox="0 0 24 24" fill="#FFFFFF"><path d="M2.5 11.3 21.5 3.5l-3.5 17-5.8-4.4-3.2 3 .5-5.1 7.9-7.2-10 6.3z"/></svg>'
  };
  /* text of every product lives in the HTML (#ocards), so crawlers see it without JS;
     here only the orbit geometry and colours */
  var ORBIT = [
    { id: 'pc', ring: 0, a: 62, glow: 'rgba(255,170,50,.55)' },
    { id: 'sp', ring: 0, a: 192, glow: 'rgba(59,227,122,.5)' },
    { id: 'next', ring: 0, a: 292, next: true },
    { id: 's1', ring: 1, a: 100, glow: 'rgba(255,255,255,.45)' },
    { id: 'sm', ring: 1, a: 325, glow: 'rgba(139,124,246,.55)' },
    { id: 'crm', ring: 1, a: 212, glow: 'rgba(255,210,63,.5)' }
  ];
  var orbitEl = $('#orbit'), ocards = $('#ocards'), sats = [], sel = 0, hover = false;
  var cardOf = function (p) { return ocards.querySelector('[data-id="' + p.id + '"]'); };

  function renderOrbitCard(swap) {
    if (!ocards || !sats.length) return;
    sats.forEach(function (s, i) {
      var c = cardOf(ORBIT[i]), name = c.querySelector('h3').textContent, time = c.querySelector('time');
      s.querySelector('b').textContent = name;
      s.querySelector('small').textContent = time ? time.textContent : c.querySelector('.kicker').textContent;
      s.setAttribute('aria-label', name + ', ' + c.querySelector('.kicker').textContent);
    });
    var show = function () {
      [].forEach.call(ocards.children, function (c) { c.classList.toggle('is-on', c === cardOf(ORBIT[sel])); });
    };
    if (swap) {
      ocards.classList.add('swap');
      setTimeout(function () { show(); ocards.classList.remove('swap'); }, 150);
    } else show();
  }

  if (orbitEl) {
    var rings = $('#rings'), ells = rings.querySelectorAll('ellipse'), planetEl = orbitEl.querySelector('.planet');
    var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* product screens open in a dialog; without <dialog> support the links open the image itself */
    var canShot = !!(window.HTMLDialogElement && HTMLDialogElement.prototype.showModal);
    var openShot = function (id) {
      var d = $('#' + id);
      if (!canShot || !d || d.open) return;
      d.showModal();
      d.querySelector('.shot__view').scrollTo(0, 0);
    };
    if (canShot) {
      [].forEach.call(ocards.querySelectorAll('[data-shot]'), function (a) {
        a.addEventListener('click', function (e) { e.preventDefault(); openShot(a.dataset.shot); });
      });
      [].forEach.call(document.querySelectorAll('.shot'), function (d) {
        d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
        /* focus returns to the satellite on close; don't leave the orbit paused */
        d.addEventListener('close', function () { hover = false; });

        /* slider: native swipe with scroll snap, buttons and arrow keys on top */
        var nav = d.querySelector('.shot__nav');
        if (!nav) return;
        var view = d.querySelector('.shot__view'), count = nav.querySelector('.shot__count');
        var total = view.children.length, prev = nav.querySelector('[data-step="-1"]'), next = nav.querySelector('[data-step="1"]');
        var index = function () { return view.clientWidth ? Math.round(view.scrollLeft / view.clientWidth) : 0; };
        var sync = function () {
          var i = index();
          count.textContent = (i + 1) + ' / ' + total;
          prev.setAttribute('aria-disabled', String(i <= 0));
          next.setAttribute('aria-disabled', String(i >= total - 1));
        };
        var go = function (step) {
          var i = Math.min(Math.max(index() + step, 0), total - 1);
          view.scrollTo({ left: i * view.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
        };
        prev.addEventListener('click', function () { go(-1); });
        next.addEventListener('click', function () { go(1); });
        view.addEventListener('scroll', sync, { passive: true });
        d.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          go(e.key === 'ArrowLeft' ? -1 : 1);
        });
        sync();
      });
    }
    var selectSat = function (i) {
      if (i === sel) return;
      sel = i;
      sats.forEach(function (s, j) { s.classList.toggle('is-sel', j === sel); });
      renderOrbitCard(!reduceMotion);
    };
    ORBIT.forEach(function (p, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sat' + (p.next ? ' sat--next' : '');
      if (p.glow) b.style.setProperty('--glow', p.glow);
      b.innerHTML = '<span class="sat__ic' + (p.next ? '' : ' ic-' + p.id) + '" aria-hidden="true">' + (p.next ? '+' : ICON[p.id]) + '</span>' +
        '<span class="sat__lbl"><b></b><small></small></span>';
      b.addEventListener('mouseenter', function () { hover = true; selectSat(i); });
      b.addEventListener('mouseleave', function () { hover = false; });
      b.addEventListener('focus', function () { hover = true; selectSat(i); });
      b.addEventListener('blur', function () { hover = false; });
      b.addEventListener('click', function () { selectSat(i); });
      orbitEl.appendChild(b);
      sats.push(b);
    });
    sats[sel].classList.add('is-sel');
    renderOrbitCard(false);

    var rot = [0, 0], speed = [0.00009, 0.00014];
    var spawn = reduceMotion ? 1 : 0, spawnAt = 0, last = 0, running = false, visible = false;
    var geo = function () {
      var w = orbitEl.clientWidth, h = orbitEl.clientHeight;
      if (w < 700) {
        /* phones: size both rings from the width, tilted flat (ry = 0.7 rx),
           instead of tall eggs stretched by the section height */
        var ic = sats[0].firstChild.offsetWidth, pr = planetEl.offsetWidth / 2, tilt = 0.7;
        var ro = w / 2 - ic / 2 - 2, ri = Math.max(pr + ic / 2 + 8, ro * 0.6);
        return { w: w, h: h, cx: w / 2, cy: h / 2,
          r: [{ rx: ro, ry: ro * tilt }, { rx: ri, ry: ri * tilt }] };
      }
      return { w: w, h: h, cx: w / 2, cy: h / 2,
        r: [{ rx: w * 0.45, ry: h * 0.32 }, { rx: w * 0.275, ry: h * 0.195 }] };
    };
    var draw = function () {
      var g = geo();
      rings.setAttribute('viewBox', '0 0 ' + g.w + ' ' + g.h);
      for (var k = 0; k < 2; k++) {
        ells[k].setAttribute('cx', g.cx); ells[k].setAttribute('cy', g.cy);
        ells[k].setAttribute('rx', g.r[k].rx); ells[k].setAttribute('ry', g.r[k].ry);
      }
      sats.forEach(function (s, i) {
        var p = ORBIT[i], r = g.r[p.ring], ang = p.a * Math.PI / 180 + rot[p.ring];
        var tx = g.cx + r.rx * Math.cos(ang), ty = g.cy + r.ry * Math.sin(ang);
        var sp = Math.min(Math.max((spawn - i * 0.08) / 0.6, 0), 1), e = 1 - Math.pow(1 - sp, 3);
        var depth = (Math.sin(ang) + 1) / 2, sc = (0.78 + depth * 0.22) * (0.4 + 0.6 * e);
        var half = s.firstChild.offsetWidth / 2;
        s.style.transformOrigin = half + 'px 50%';
        s.style.transform = 'translate(' + (g.cx + (tx - g.cx) * e - half) + 'px,' + (g.cy + (ty - g.cy) * e - half) + 'px) scale(' + sc + ')';
        s.style.opacity = String(e * (0.5 + depth * 0.5));
        s.style.zIndex = depth > 0.5 ? 10 : 2;
      });
    };
    var tick = function (t) {
      if (!visible) { running = false; last = 0; return; }
      var dt = last ? Math.min(t - last, 50) : 0; last = t;
      if (spawn < 1) spawn = Math.min(Math.max((t - spawnAt) / 1600, 0), 1);
      if (!hover && spawn >= 1) { rot[0] += dt * speed[0]; rot[1] += dt * speed[1]; }
      draw();
      requestAnimationFrame(tick);
    };
    draw();
    addEventListener('resize', draw);
    if (reduceMotion || !('IntersectionObserver' in window)) {
      spawn = 1; draw();
    } else {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          visible = e.isIntersecting;
          if (!visible) return;
          if (!orbitEl.classList.contains('in')) { orbitEl.classList.add('in'); spawnAt = performance.now() + 450; }
          if (!running) { running = true; requestAnimationFrame(tick); }
        });
      }, { threshold: 0.25 }).observe(orbitEl);
    }
  }

  if (btnLang) btnLang.addEventListener('click', function () { setLang(lang === 'uk' ? 'en' : 'uk'); });
  if (lang === 'en') setLang('en'); else updateCalc(false);

  /* ---------- hero μ: draw once, after the font is ready ---------- */
  var mu = $('.mu-bg');
  if (mu) {
    var started = false;
    var start = function () { if (!started) { started = true; mu.classList.add('draw'); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
    setTimeout(start, 1500);
  }

  /* ---------- holiday snow (html.xmas): falls in the hero and the orbit section, piles up on the planet ---------- */
  var winter = root.classList.contains('xmas');
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* runs step(seconds) every frame, only while el is on screen */
  function whileSeen(el, step) {
    var prevT = 0, running = false, seen = !('IntersectionObserver' in window);
    var frame = function (t) {
      if (!seen) { running = false; prevT = 0; return; }
      var dt = prevT ? Math.min(t - prevT, 50) / 1000 : 0; prevT = t;
      if (step(dt) !== false) requestAnimationFrame(frame);
    };
    var run = function () { if (!running) { running = true; requestAnimationFrame(frame); } };
    if (seen) run();
    else new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) run(); }).observe(el);
  }

  /* flakes on a canvas placed behind the section content */
  function snowfall(section) {
    var sky = document.createElement('canvas'), ctx = sky.getContext('2d');
    sky.className = 'snow';
    sky.setAttribute('aria-hidden', 'true');
    section.insertBefore(sky, section.querySelector('.wrap'));
    var flakes = [], sw = 0, sh = 0;
    var fit = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      sw = section.clientWidth; sh = section.clientHeight;
      sky.width = sw * dpr; sky.height = sh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(Math.round(sw * sh / 9000), 110);
      flakes = [];
      for (var i = 0; i < count; i++) {
        var near = Math.random();
        flakes.push({ x: Math.random() * sw, y: Math.random() * sh, r: 0.8 + near * 1.9,
          v: 14 + near * 26, a: 0.25 + near * 0.5, p: Math.random() * 6.28 });
      }
    };
    fit();
    /* phones fire resize when the address bar hides: re-seed only if the section really changed */
    addEventListener('resize', function () { if (section.clientWidth !== sw || section.clientHeight !== sh) fit(); });
    whileSeen(section, function (dt) {
      ctx.clearRect(0, 0, sw, sh);
      ctx.fillStyle = '#fff';
      flakes.forEach(function (f) {
        f.y += f.v * dt; f.p += dt;
        f.x += Math.sin(f.p) * 8 * dt;
        if (f.y > sh + 4) { f.y = -4; f.x = Math.random() * sw; }
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
      });
    });
  }

  /* snow layer on the planet, in a 100×100 box. It lies on the surface and thickens:
     k = 0 is bare, k = 1 is the full cap */
  function capPath(k) {
    var side = 66 * Math.PI / 180, half = 50 * Math.sin(side), endY = 50 - 50 * Math.cos(side), midY = 21;
    var top = [], bottom = [], i, u;
    /* moves a point of the full cap towards the spot on the sphere it grew from */
    var grow = function (sx, sy, x, y) { return (sx + (x - sx) * k).toFixed(2) + ' ' + (sy + (y - sy) * k).toFixed(2); };
    for (i = 0; i <= 40; i++) {
      u = i / 20 - 1;
      var sin = Math.sin(u * side), cos = Math.cos(u * side);
      var r = 50 + 7 * Math.cos(u * Math.PI / 2) * (0.75 + 0.35 * Math.abs(Math.sin(u * 7 + 0.6)) + 0.12 * Math.abs(Math.sin(u * 19)));
      top.push(grow(50 + 50 * sin, 50 - 50 * cos, 50 + r * sin, 50 - r * cos));
      var x = 50 + half * u, surface = 50 - Math.sqrt(2500 - (x - 50) * (x - 50));
      var wave = (Math.abs(Math.sin(u * 8 + 1)) * 3.4 + Math.abs(Math.sin(u * 17)) * 1.4 - 2.4) * (1 - u * u);
      bottom.unshift(grow(x, surface, x, midY + (endY - midY) * u * u * u * u + wave));
    }
    return 'M' + top.concat(bottom).join('L') + 'Z';
  }

  if (winter) {
    var planet = $('.planet');
    if (planet) {
      /* the filter builds a height map (rounded rim plus drifts), lights it, tints the shadows blue and adds sparkles */
      planet.insertAdjacentHTML('beforeend', '<svg class="snowcap" viewBox="0 0 100 100" focusable="false"><defs>' +
        '<filter id="snow-grain" x="-20%" y="-30%" width="140%" height="170%" color-interpolation-filters="sRGB">' +
        '<feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="2" seed="8" result="edge"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="edge" scale=".8" xChannelSelector="R" yChannelSelector="G" result="shape"/>' +
        '<feGaussianBlur in="shape" stdDeviation="3.2" result="puff"/>' +
        '<feTurbulence type="fractalNoise" baseFrequency=".085" numOctaves="3" seed="3" result="drift"/>' +
        '<feComposite in="puff" in2="drift" operator="arithmetic" k2=".6" k3=".55" result="height"/>' +
        '<feDiffuseLighting in="height" surfaceScale="9" diffuseConstant="1.12" lighting-color="#fff" result="light"><feDistantLight azimuth="250" elevation="50"/></feDiffuseLighting>' +
        '<feComponentTransfer in="light" result="tint"><feFuncR type="linear" slope=".5" intercept=".55"/><feFuncG type="linear" slope=".46" intercept=".59"/><feFuncB type="linear" slope=".34" intercept=".71"/></feComponentTransfer>' +
        '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="5" result="fine"/>' +
        '<feColorMatrix in="fine" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 4 0 0 0 -2.3" result="sparkle"/>' +
        '<feBlend in="tint" in2="sparkle" mode="screen" result="lit"/>' +
        '<feComposite in="lit" in2="shape" operator="in"/>' +
        '</filter></defs><path filter="url(#snow-grain)"/></svg>');
      var cap = planet.querySelector('.snowcap path'), piled = calm ? 1 : 0;
      var drawn = -1;
      var pile = function () {
        var level = Math.round(piled * 100);
        if (level === drawn) return;
        drawn = level;
        cap.setAttribute('d', capPath(piled));
        cap.style.opacity = Math.min(piled * 12, 1);
      };
      pile();
      /* about 40 seconds of watching to a full cap */
      if (!calm) whileSeen($('#orbit'), function (dt) {
        piled = Math.min(piled + dt / 40, 1);
        pile();
        return piled < 1;
      });
    }
    if (!calm) [].forEach.call(document.querySelectorAll('.hero, .works'), snowfall);
  }

  /* ---------- contact form ---------- */
  var form = $('#form');
  if (form) {
    var status = $('#status'), send = $('#send');
    var API = 'https://script.google.com/macros/s/AKfycbyO05i63UczuLC4UMKZfd6MR_FYcpHN-zFluqAymQGVydMp9VajKUIObcdtFBcXsnCjaw/exec';
    var say = function (html, cls) { status.innerHTML = html; status.className = 'status ' + (cls || ''); };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var L = T[lang], bad = null;
      ['name', 'telegram', 'service'].forEach(function (id) {
        var f = $('#' + id), ok = !!f.value.trim();
        f.setAttribute('aria-invalid', String(!ok));
        if (!ok && !bad) bad = f;
      });
      if (bad) { say(L.req, 'err'); bad.focus(); return; }

      var data = {
        name: $('#name').value.trim(),
        telegram: $('#telegram').value.trim(),
        service: $('#service').value,
        message: $('#message').value.trim()
      };
      var label = send.innerHTML;
      send.disabled = true; send.textContent = L.send; say('');

      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);

      // text/plain keeps this a "simple" CORS request (no preflight), which Apps Script accepts.
      // Success is shown only when the script confirms it; an unreadable or failed response is an error.
      fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data),
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (text) {
          var json = null;
          try { json = JSON.parse(text); } catch (err) {}
          if (json && (json.status === 'error' || json.result === 'error' || json.ok === false)) throw new Error('script error');
          say(T[lang].ok, 'ok'); form.reset();
          (window.dataLayer = window.dataLayer || []).push({ event: 'generate_lead', form_service: data.service || '' });
        })
        .catch(function () { say(T[lang].err, 'err'); })
        .then(function () { clearTimeout(timer); send.disabled = false; send.innerHTML = label; });
    });
    form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
  }
})();
