/* بحريّة — shared client logic (no backend, no external APIs) */
(function () {
  'use strict';

  var WA = '201205866091';               // restaurant WhatsApp (intl format, no +)
  var USERS_KEY = 'bh_users';
  var SESSION_KEY = 'bh_session';
  var BOOKINGS_KEY = 'bh_bookings';
  var DEMO = { name: 'أحمد', email: 'ahmed@demo.com', pass: 'ahmad' };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  var store = {
    get: function (k, fb) {
      try { var v = localStorage.getItem(k); return v === null ? fb : JSON.parse(v); }
      catch (e) { return fb; }
    },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ------------------------------------------------------------------ */
  /* Menu data                                                           */
  /* ------------------------------------------------------------------ */
  var MENU = [
    {
      id: 'drinks', title: 'مشروبات', note: 'قهوة، عصائر طازة، وشاي بلدي',
      img: 'img-drinks.jpg', alt: 'قهوة تركي وليمون بالنعناع',
      items: [
        { n: 'قهوة تركي', d: 'على الرملة، بمزاج إسكندري', p: 45 },
        { n: 'إسبريسو دوبل', d: 'حبيبات محمّصة عندنا كل أسبوع', p: 60 },
        { n: 'لاتيه بحريّة', d: 'لبن مبخّر بالقرفة وشوية عسل', p: 85, hot: 'الأكثر طلبًا' },
        { n: 'شاي بالنعناع الطازج', d: 'براد صغير يكفي اتنين', p: 35 },
        { n: 'ليمون بالنعناع', d: 'مضروب في الحال، تلج مجروش', p: 55 },
        { n: 'عصير مانجو', d: 'مانجو عويس في موسمها بس', p: 75 },
        { n: 'سموزي فراولة', d: 'زبادي طبيعي وشوية شوفان', p: 80 },
        { n: 'حليب باللوز والتاريخ', d: 'سخن، بحبة لوز مكرملة', p: 90 }
      ]
    },
    {
      id: 'starters', title: 'مقبلات', note: 'بنبدأ بيها على طول مع العيش السخن',
      img: 'img-starters.jpg', alt: 'مقبلات بلدي على ترابيزة سودة',
      items: [
        { n: 'طحينة بالبصل', d: 'طحينة بلدي وبصل مفروم وكمون', p: 50 },
        { n: 'بابا غنوج', d: 'باذنجان مشوي على الفحم', p: 60 },
        { n: 'سلطة بلدي', d: 'خيار وطماطم وبصل وفلفل', p: 45 },
        { n: 'شوربة سيفود', d: 'شوربة سمك بالكريمة والكزبرة', p: 120, hot: 'بتاعة الشتا' },
        { n: 'رنجة مدخنة', d: 'بتتقدم مع عيش بلدي وزبدة', p: 140 },
        { n: 'كاليماري مشوي', d: 'على الفحم بليمون وزيت زيتون', p: 180 },
        { n: 'جمبري مقلي', d: 'دقيق وبهارات خفيفة، مش زيتي', p: 220 },
        { n: 'عيش بلدي طازة', d: 'بيتعمل في الفرن كل ساعتين', p: 20 }
      ]
    },
    {
      id: 'mains', title: 'أطباق رئيسية', note: 'الصيد بيوصل الفجر، والمنيو بيتغيّر معاه',
      img: 'img-mains.jpg', alt: 'طبق سمك دنيس مشوي',
      items: [
        { n: 'دنيس مشوي', d: 'صيد اليوم، على الفحم بليمون مشوي', p: 380, hot: 'توقيع الشيف' },
        { n: 'قشر بياض في الفرن', d: 'بطاطس وطماطم وشبت', p: 320 },
        { n: 'جمبري جرجير', d: 'بالثوم والزيت الحار', p: 420, hot: 'الأكثر طلبًا' },
        { n: 'صيادية', d: 'أرز بني بالبصل المحمّر والسمك', p: 350 },
        { n: 'كفتة سمك بالطحينة', d: 'في الطاجن، بتطلع سخنة على طول', p: 290 },
        { n: 'رز صيادية بالجمبري', d: 'أرز ومكسرات وجمبري مشوي', p: 390 },
        { n: 'بوري مقلي', d: 'مقلي مقرمش، بيتقدم بليمون', p: 340 },
        { n: 'طاجن سيفود بالجبنة', d: 'جمبري وكاليماري وجبنة رومي', p: 410 }
      ]
    },
    {
      id: 'desserts', title: 'حلويات', note: 'كلها بتتعمل في المطبخ، مفيش حلويات جاهزة',
      img: 'img-desserts.jpg', alt: 'أم علي وبسبوسة',
      items: [
        { n: 'أم علي', d: 'بالقشطة والمكسرات، في طاجن', p: 90, hot: 'توقيع الشيف' },
        { n: 'بسبوسة بالقشطة', d: 'سخنة من الفرن', p: 75 },
        { n: 'رز بلبن', d: 'بالقرفة، على الطريقة القديمة', p: 65 },
        { n: 'كنافة بالمانجا', d: 'مانجا طازة وكريمة', p: 110 },
        { n: 'تشيز كيك ليمون', d: 'خفيف وحامض شوية', p: 120 },
        { n: 'قطايف بالمكسرات', d: 'مقلي أو مشوي، وانت تختار', p: 85 }
      ]
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Home page                                                           */
  /* ------------------------------------------------------------------ */
  function initNav() {
    var nav = $('#nav');
    if (!nav) return;
    var onScroll = function () {
      nav.classList.toggle('scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var burger = $('#burger'), links = $('#navLinks');
    if (burger && links) {
      burger.addEventListener('click', function () {
        var open = links.classList.toggle('open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        burger.setAttribute('aria-label', open ? 'اقفل القائمة' : 'افتح القائمة');
      });
      $$('a', links).forEach(function (a) {
        a.addEventListener('click', function () {
          links.classList.remove('open');
          burger.setAttribute('aria-expanded', 'false');
        });
      });
    }

    var session = store.get(SESSION_KEY, null);
    var acct = $('#accountLink');
    if (acct && session) {
      acct.textContent = 'حسابي · ' + String(session.name || '').split(' ')[0];
      acct.setAttribute('href', 'account.html');
    }
  }

  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initMenu() {
    var tabs = $('#menuTabs'), body = $('#menuBody');
    if (!tabs || !body) return;

    MENU.forEach(function (cat, i) {
      var tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'tab';
      tab.setAttribute('role', 'tab');
      tab.id = 'tab-' + cat.id;
      tab.setAttribute('aria-controls', 'cat-' + cat.id);
      tab.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      tab.textContent = cat.title;
      tab.addEventListener('click', function () {
        $$('.tab', tabs).forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
        tab.setAttribute('aria-selected', 'true');
        $$('.cat', body).forEach(function (c) { c.classList.remove('active'); });
        var target = $('#cat-' + cat.id);
        if (target) {
          target.classList.add('active');
          $$('.reveal', target).forEach(function (el) { el.classList.add('in'); });
        }
      });
      tabs.appendChild(tab);

      var wrap = document.createElement('div');
      wrap.className = 'cat' + (i === 0 ? ' active' : '');
      wrap.id = 'cat-' + cat.id;
      wrap.setAttribute('role', 'tabpanel');
      wrap.setAttribute('aria-labelledby', 'tab-' + cat.id);

      var fig = document.createElement('figure');
      fig.className = 'cat-banner';
      fig.innerHTML =
        '<img src="' + cat.img + '" alt="' + cat.alt + '" loading="lazy" width="1200" height="600">' +
        '<figcaption><h3>' + cat.title + '</h3><span>' + cat.note + '</span></figcaption>';

      var list = document.createElement('div');
      list.className = 'items';
      cat.items.forEach(function (it) {
        var row = document.createElement('article');
        row.className = 'item';
        row.innerHTML =
          '<div class="item-main">' +
            '<div class="item-name">' + it.n + (it.hot ? '<span class="hot">' + it.hot + '</span>' : '') + '</div>' +
            '<p class="item-desc">' + it.d + '</p>' +
          '</div>' +
          '<div class="item-price">' + it.p + ' <small>ج.م</small></div>';
        list.appendChild(row);
      });

      wrap.appendChild(fig);
      wrap.appendChild(list);
      body.appendChild(wrap);
    });
  }

  function initGallery() {
    var tiles = $$('.g-tile');
    var lb = $('#lightbox'), img = $('#lbImg'), cap = $('#lbCap'), close = $('#lbClose');
    if (!tiles.length || !lb) return;

    function open(tile) {
      img.src = tile.getAttribute('data-img');
      img.alt = tile.getAttribute('data-cap') || '';
      cap.textContent = tile.getAttribute('data-cap') || '';
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      close.focus();
    }
    function shut() {
      lb.hidden = true;
      document.body.style.overflow = '';
    }
    tiles.forEach(function (t) {
      t.addEventListener('click', function () { open(t); });
    });
    close.addEventListener('click', shut);
    lb.addEventListener('click', function (e) { if (e.target === lb) shut(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) shut(); });
  }

  function fmtDate(value) {
    if (!value) return '';
    var d = new Date(value + 'T12:00:00');
    if (isNaN(d)) return value;
    try {
      return new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) {
      return value;
    }
  }
  function fmtTime(value) {
    if (!value) return '';
    var parts = value.split(':');
    var h = +parts[0], m = parts[1] || '00';
    var suffix = h >= 12 ? 'م' : 'ص';
    var h12 = h % 12 || 12;
    return ar(h12) + ':' + ar(m) + ' ' + suffix;
  }

  function initReserve() {
    var form = $('#resForm');
    if (!form) return;
    var err = $('#resErr'), ok = $('#resOk'), okText = $('#resOkText'), waLink = $('#resWaLink');
    var dateEl = $('#rDate');
    var today = new Date();
    var iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    if (dateEl) dateEl.min = iso;

    function fail(msg, el) {
      err.textContent = msg;
      err.hidden = false;
      if (el) el.focus();
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.hidden = true;

      var name = $('#rName').value.trim();
      var phone = $('#rPhone').value.replace(/[\s-]/g, '');
      var people = $('#rPeople').value;
      var date = $('#rDate').value;
      var time = $('#rTime').value;
      var note = $('#rNote').value.trim();

      if (name.length < 2) return fail('اكتب اسمك الأول.', $('#rName'));
      if (!/^01[0125][0-9]{8}$/.test(phone)) return fail('رقم الموبايل مش مظبوط. اكتبه كده: 01xxxxxxxxx', $('#rPhone'));
      if (!date) return fail('اختار يوم الحجز.', $('#rDate'));
      if (date < iso) return fail('اليوم ده عدّى، اختار يوم جاي.', $('#rDate'));
      if (!time) return fail('اختار ميعاد الحجز.', $('#rTime'));

      var booking = {
        id: 'bk-' + Date.now(),
        name: name, phone: phone, people: people,
        date: date, time: time, note: note,
        created: new Date().toISOString()
      };
      var all = store.get(BOOKINGS_KEY, []);
      all.unshift(booking);
      store.set(BOOKINGS_KEY, all);

      var lines = [
        'السلام عليكم، عايز أحجز ترابيزة في بحريّة 🐟',
        'الاسم: ' + name,
        'الموبايل: ' + phone,
        'عدد الأفراد: ' + people,
        'التاريخ: ' + fmtDate(date),
        'الوقت: ' + fmtTime(time)
      ];
      if (note) lines.push('ملاحظات: ' + note);
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));

      okText.textContent = 'ترابيزة لـ ' + people + ' أفراد يوم ' + fmtDate(date) + ' الساعة ' + fmtTime(time) + '. ابعت الرسالة على واتساب عشان المطعم يأكد الحجز.';
      waLink.setAttribute('href', url);
      ok.hidden = false;
      form.reset();
      if (dateEl) dateEl.min = iso;
      ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
      try { window.open(url, '_blank', 'noopener'); } catch (e2) {}
    });
  }

  /* ------------------------------------------------------------------ */
  /* Auth                                                                */
  /* ------------------------------------------------------------------ */
  function users() { return store.get(USERS_KEY, []); }
  function findUser(email) {
    email = String(email || '').trim().toLowerCase();
    if (email === DEMO.email) return DEMO;
    return users().filter(function (u) { return u.email === email; })[0] || null;
  }
  function setSession(user) {
    store.set(SESSION_KEY, { name: user.name, email: user.email, at: new Date().toISOString() });
  }

  function initAuthPage() {
    var formLogin = $('#formLogin'), formSignup = $('#formSignup');
    if (!formLogin) return;

    var tabLogin = $('#tabLogin'), tabSignup = $('#tabSignup');
    function pick(which) {
      var login = which === 'login';
      tabLogin.setAttribute('aria-selected', login ? 'true' : 'false');
      tabSignup.setAttribute('aria-selected', login ? 'false' : 'true');
      formLogin.hidden = !login;
      formSignup.hidden = login;
      $('#loginErr').hidden = true;
      $('#signupErr').hidden = true;
    }
    tabLogin.addEventListener('click', function () { pick('login'); });
    tabSignup.addEventListener('click', function () { pick('signup'); });

    $$('.eye').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var input = document.getElementById(btn.getAttribute('data-eye'));
        if (!input) return;
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.setAttribute('aria-label', show ? 'إخفاء الباسورد' : 'إظهار الباسورد');
      });
    });

    var forgot = $('#forgotLink');
    if (forgot) {
      forgot.addEventListener('click', function (e) {
        e.preventDefault();
        var err = $('#loginErr');
        err.textContent = 'النموذج ده تجريبي ومفيش استرجاع باسورد. استخدم بيانات الدخول التجريبية: ahmed@demo.com / ahmad';
        err.hidden = false;
      });
    }

    formLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#loginErr');
      err.hidden = true;
      var email = $('#loginEmail').value.trim().toLowerCase();
      var pass = $('#loginPass').value;

      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        err.textContent = 'اكتب إيميل صح، مثال: ahmed@demo.com';
        err.hidden = false; $('#loginEmail').focus(); return;
      }
      var user = findUser(email);
      if (!user || user.pass !== pass) {
        err.textContent = 'الإيميل أو الباسورد غلط. جرّب البيانات التجريبية: ahmed@demo.com / ahmad';
        err.hidden = false; $('#loginPass').focus(); return;
      }
      setSession(user);
      if (user.email === DEMO.email) seedDemoBooking();
      window.location.href = 'account.html';
    });

    formSignup.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#signupErr');
      err.hidden = true;
      var name = $('#suName').value.trim();
      var email = $('#suEmail').value.trim().toLowerCase();
      var pass = $('#suPass').value;

      if (name.length < 2) { err.textContent = 'اكتب اسمك.'; err.hidden = false; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'اكتب إيميل صح.'; err.hidden = false; return; }
      if (pass.length < 6) { err.textContent = 'الباسورد لازم ٦ حروف على الأقل.'; err.hidden = false; return; }
      if (findUser(email)) { err.textContent = 'الإيميل ده معمول بيه حساب قبل كده. سجّل دخول.'; err.hidden = false; return; }

      var all = users();
      var user2 = { name: name, email: email, pass: pass };
      all.push(user2);
      store.set(USERS_KEY, all);
      setSession(user2);
      window.location.href = 'account.html';
    });
  }

  function seedDemoBooking() {
    var all = store.get(BOOKINGS_KEY, []);
    if (all.length) return;
    var d = new Date();
    d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); // next Friday
    var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    store.set(BOOKINGS_KEY, [{
      id: 'bk-demo', name: 'أحمد', phone: '01556503030', people: '٤',
      date: iso, time: '20:30', note: 'تراس لو متاح', demo: true,
      created: new Date().toISOString()
    }]);
  }

  /* ------------------------------------------------------------------ */
  /* Account page                                                        */
  /* ------------------------------------------------------------------ */
  function initAccount() {
    var nameEl = $('#acctName');
    if (!nameEl) return;

    var session = store.get(SESSION_KEY, null);
    if (!session) { window.location.replace('login.html'); return; }

    nameEl.textContent = String(session.name || '').split(' ')[0];
    var emailEl = $('#acctEmail');
    if (emailEl) emailEl.textContent = session.email;

    var logout = $('#logoutBtn');
    if (logout) {
      logout.addEventListener('click', function () {
        store.del(SESSION_KEY);
        window.location.href = 'index.html';
      });
    }

    var all = store.get(BOOKINGS_KEY, []);
    var host = $('#bookings');
    $('#statCount').textContent = ar(all.length);

    var upcoming = all.filter(function (b) {
      return new Date(b.date + 'T' + (b.time || '23:59') + ':00') >= new Date();
    }).sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; });

    $('#statNext').textContent = upcoming.length ? fmtTime(upcoming[0].time) : '—';

    if (!all.length) {
      host.innerHTML = '<div class="bk-empty">مفيش حجوزات محفوظة على الجهاز ده لحد الآن.<br><a href="index.html#reserve">احجز ترابيزة</a> وهتلاقيها هنا.</div>';
      return;
    }

    host.innerHTML = all.map(function (b) {
      var d = new Date(b.date + 'T12:00:00');
      var day = isNaN(d) ? '—' : ar(d.getDate());
      var mon = isNaN(d) ? '' : new Intl.DateTimeFormat('ar-EG', { month: 'short' }).format(d);
      var demoTag = b.demo ? '<span class="bk-tag">حجز تجريبي</span>' : '';
      return '' +
        '<article class="bk">' +
          '<div class="bk-date"><b>' + day + '</b><span>' + mon + '</span></div>' +
          '<div class="bk-body">' +
            '<h3>' + fmtDate(b.date) + ' — ' + fmtTime(b.time) + demoTag + '</h3>' +
            '<p>' + b.people + ' أفراد · ' + b.name + ' · <span dir="ltr">' + b.phone + '</span></p>' +
            (b.note ? '<p>ملاحظات: ' + b.note + '</p>' : '') +
          '</div>' +
        '</article>';
    }).join('');
  }

  /* ------------------------------------------------------------------ */
  function initYear() {
    var y = $('#year');
    if (y) y.textContent = ar(new Date().getFullYear());
  }

  function boot() {
    initNav();
    initReveal();
    initMenu();
    initGallery();
    initReserve();
    initAuthPage();
    initAccount();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
