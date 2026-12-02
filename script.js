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
    sm: '<svg viewBox="0 0 24 24" fill="#FFFFFF"><path d="M2.5 11.3 21.5 3.5l-3.5 17-5.8-4.4-3.2 3 .5-5.1 7.9-7.2-10 6.3z"/></svg>'
  };
  var ORBIT = [
    { id: 'pc', ring: 0, a: 62, glow: 'rgba(255,170,50,.55)', tags: ['Python', 'Aiogram', 'Crypto Bot'],
      uk: { name: 'PlanetCash Shop', type: 'Telegram-бот', date: 'січень 2025', d: 'Маркетплейс цифрових товарів. Гроші покупця чекають у холді, поки він не підтвердить, що отримав товар.' },
      en: { name: 'PlanetCash Shop', type: 'Telegram bot', date: 'January 2025', d: 'A marketplace for digital goods. The buyer’s money is held until they confirm they received the item.' } },
    { id: 'sp', ring: 0, a: 192, glow: 'rgba(59,227,122,.5)', tags: ['Python', 'Django', 'React'], link: 'https://sprotrade.mudev.agency',
      uk: { name: 'SproTrade', type: 'Telegram Mini App + бот', date: 'травень 2025', d: 'Навчальна платформа з трейдингу всередині Telegram: курси модуль за модулем, AI-помічник і автоматичний доступ до закритої спільноти після оплати.' },
      en: { name: 'SproTrade', type: 'Telegram Mini App + bot', date: 'May 2025', d: 'A trading education platform inside Telegram: step-by-step courses, an AI assistant and automatic access to the private community after payment.' } },
    { id: 'next', ring: 0, a: 292, next: true,
      uk: { name: 'Ваш проєкт', type: 'Наступний запуск', date: 'наступний запуск', d: 'Наступний запуск може бути вашим. Напишіть, що потрібно зробити, і ми назвемо ціну й строк.' },
      en: { name: 'Your project', type: 'Next launch', date: 'next launch', d: 'The next launch could be yours. Tell us what you need and we’ll name the price and timeline.' } },
    { id: 's1', ring: 1, a: 100, glow: 'rgba(255,255,255,.45)', tags: ['TradingView', 'Python', 'Aiogram'],
      uk: { name: 'SOCAROVSKIY 1%', type: 'Telegram-бот', date: 'листопад 2025', d: 'Миттєвий теханаліз: бот бере дані TradingView для пари й таймфрейму і надсилає сигнал разом із графіком.' },
      en: { name: 'SOCAROVSKIY 1%', type: 'Telegram bot', date: 'November 2025', d: 'Instant technical analysis: the bot takes TradingView data for a pair and timeframe and sends a signal with a chart.' } },
    { id: 'sm', ring: 1, a: 325, glow: 'rgba(139,124,246,.55)', tags: ['Python', 'Telethon', 'PostgreSQL'],
      uk: { name: 'Smart Messenger Automator', type: 'Telegram-бот', date: 'березень 2025', d: 'Розсилки тексту, медіа, кружечків і голосових у вибрані групи чатів від імені користувача.' },
      en: { name: 'Smart Messenger Automator', type: 'Telegram bot', date: 'March 2025', d: 'Sends text, media, video notes and voice messages to chosen group chats on the user’s behalf.' } }
  ];
  var OL = { uk: { launch: 'запуск', open: 'Відкрити', write: 'Написати в Telegram' },
             en: { launch: 'launched', open: 'Open', write: 'Message us on Telegram' } };
  var orbitEl = $('#orbit'), ocard = $('#ocard'), sats = [], sel = 0, hover = false;

  function renderOrbitCard(swap) {
    if (!ocard || !sats.length) return;
    var p = ORBIT[sel], t = p[lang], L = OL[lang], html;
    if (p.next) {
      html = '<p class="kicker">' + t.type + '</p><h3>' + t.name + '</h3><p class="d">' + t.d + '</p>' +
        '<a class="btn btn--sm" href="' + TG + '" target="_blank" rel="noopener">' + L.write + '</a>';
    } else {
      html = '<p class="kicker">' + t.type + ', ' + L.launch + ': ' + t.date + '</p><h3>' + t.name + '</h3><p class="d">' + t.d + '</p>' +
        '<ul class="tags">' + p.tags.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
        (p.link ? '<a class="btn btn--ghost btn--sm" href="' + p.link + '" target="_blank" rel="noopener">' + L.open + ' ' + t.name + '</a>' : '');
    }
    sats.forEach(function (s, i) {
      var q = ORBIT[i], tt = q[lang];
      s.querySelector('b').textContent = tt.name;
      s.querySelector('small').textContent = tt.date;
      s.setAttribute('aria-label', q.next ? tt.name : tt.name + ', ' + L.launch + ': ' + tt.date);
    });
    if (swap) {
      ocard.classList.add('swap');
      setTimeout(function () { ocard.innerHTML = html; ocard.classList.remove('swap'); }, 150);
    } else ocard.innerHTML = html;
  }

  if (orbitEl) {
    var rings = $('#rings'), ells = rings.querySelectorAll('ellipse'), planetEl = orbitEl.querySelector('.planet');
    var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
        var sp = Math.min(Math.max((spawn - i * 0.1) / 0.6, 0), 1), e = 1 - Math.pow(1 - sp, 3);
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
