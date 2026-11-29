(function () {
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var TG = 'https://t.me/mudev_agency';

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
    bot: { std: ['$50', 'std', true], fast: ['$70', 'fast', true] },
    landing: { std: ['$70–100', 'std', false], fast: ['$100–140', 'fast', false] },
    app: { std: ['$200', 'appStd', true], fast: ['$280', 'appFast', true] }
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
