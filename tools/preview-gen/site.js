/* Neuronetwrks preview site: progressive enhancement. Everything works as plain HTML without this file. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---- Navigation ---- */
  var burger = $('.burger'), nav = $('#nav');
  function closeNav(focus) { if (!nav || !nav.classList.contains('open')) return; nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); if (focus) burger.focus(); }
  if (burger && nav) {
    burger.addEventListener('click', function () { var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(true); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target) && !burger.contains(e.target)) closeNav(); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
    matchMedia('(min-width: 901px)').addEventListener('change', function () { closeNav(); });
  }

  /* ---- Reveal on scroll ---- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(function (el) { if (!rm && el.getBoundingClientRect().top > innerHeight) { el.classList.add('pend'); io.observe(el); } });
  }


  /* ---- Feature card: scroll-linked art and count-up numbers ---- */
  (function () {
    var cards = $$('.prog-feature, .pcard--lead'); if (!cards.length) return;
    var tick = false;
    function run() {
      tick = false;
      cards.forEach(function (c) { var r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; c.style.setProperty('--pf', ((innerHeight - r.top) / (innerHeight + r.height) * 2 - 1).toFixed(3)); });
    }
    if (!rm) { addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true }); run(); }
    $$('.prog-feature .meta b').forEach(function (b) {
      var n = parseInt(b.textContent, 10); if (rm || isNaN(n) || String(n) !== b.textContent.trim() || !('IntersectionObserver' in window)) return;
      var o = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; o.disconnect(); var t0 = performance.now(); (function step(t) { var k = Math.min(1, (t - t0) / 900); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0); }, { threshold: 0.6 });
      o.observe(b);
    });
  })();


  /* ---- Programs section: reveals, scroll-linked banner art, live loops, 3D tilt ---- */
  (function () {
    var sec = $$('.pp'); if (!sec.length) return;
    var parts = $$('.pp-head, .pp-banner, .pp-filters, .pp-grid'), loopers = $$('.pt, .pp-banner'), banners = $$('.pp-banner');
    if ('IntersectionObserver' in window && !rm) {
      var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { threshold: 0.15 });
      parts.forEach(function (el) { ro.observe(el); });
      var lo = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); }); }, { threshold: 0.2 });
      loopers.forEach(function (el) { lo.observe(el); });
      /* safety net: anything already scrolled past is revealed */
      addEventListener('scroll', function () { parts.forEach(function (el) { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * 0.9) el.classList.add('in'); }); }, { passive: true });
    } else { parts.forEach(function (el) { el.classList.add('in'); }); }
    if (!rm) {
      var tick = false;
      var run = function () { tick = false; banners.forEach(function (b) { var r = b.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; b.style.setProperty('--bp', ((innerHeight - r.top) / (innerHeight + r.height) * 2 - 1).toFixed(3)); }); };
      addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true }); run();
      $$('[data-count-to]').forEach(function (el) {
        var n = +el.getAttribute('data-count-to'); if (!('IntersectionObserver' in window)) return;
        var o = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; o.disconnect(); var t0 = performance.now(); (function step(t) { var k = Math.min(1, (t - t0) / 1000); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0); }, { threshold: 0.6 });
        o.observe(el);
      });
      if (matchMedia('(hover: hover)').matches) {
        $$('.pt').forEach(function (t) {
          t.addEventListener('pointermove', function (e) { var r = t.getBoundingClientRect(); t.classList.add('tilting'); t.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(2)); t.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(2)); });
          t.addEventListener('pointerleave', function () { t.classList.remove('tilting'); t.style.setProperty('--mx', 0); t.style.setProperty('--my', 0); });
        });
      }
    }
  })();

  /* ---- Learning Experience: reveals and scroll-linked progress ---- */
  (function () {
    var secs = $$('[data-le-hero],[data-le-steps],[data-le-beats],[data-le-lab],[data-le-need],[data-le-cta]'); if (!secs.length) return;
    if (rm || !('IntersectionObserver' in window)) { secs.forEach(function (s) { s.classList.add('in'); }); }
    else {
      var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }); }, { threshold: 0.2 });
      secs.forEach(function (s) { o.observe(s); });
      addEventListener('scroll', function () { secs.forEach(function (s) { if (!s.classList.contains('in') && s.getBoundingClientRect().top < innerHeight * 0.75) s.classList.add('in'); }); }, { passive: true });
    }
    var track = $('.le-track'), steps = $$('.le-step'), hero = $('[data-le-hero]'), cta = $('[data-le-cta]'), tick = false;
    function clamp(v) { return Math.max(0, Math.min(1, v)); }
    function run() {
      tick = false;
      if (track) {
        var r = track.getBoundingClientRect(), p = rm ? 1 : clamp((innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.35));
        track.style.setProperty('--lp', p.toFixed(3));
        steps.forEach(function (s, i) { s.classList.toggle('on', p >= i / (steps.length - 1) - 0.02); });
      }
      if (rm) return;
      if (hero) { var h = hero.getBoundingClientRect(); if (h.bottom > 0) hero.style.setProperty('--hy', clamp(-h.top / h.height).toFixed(3)); }
      if (cta) { var c = cta.getBoundingClientRect(); if (c.bottom > 0 && c.top < innerHeight) cta.style.setProperty('--cy', ((innerHeight - c.top) / (innerHeight + c.height) * 2 - 1).toFixed(3)); }
    }
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
    addEventListener('resize', run); run();
  })();

  /* ---- AI/ML card: live 3D model, loaded only near the viewport on capable desktops; the poster stays otherwise ---- */
  (function () {
    var box = $('.pt-3d[data-glb]'); if (!box || rm || !('IntersectionObserver' in window)) return;
    var c = navigator.connection, weak = (c && c.saveData) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    if (weak || innerWidth < 760) return;
    try { var t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) return; } catch (e) { return; }
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var idle = window.requestIdleCallback || function (f) { setTimeout(f, 1200); };
      idle(function () { import('/assets/aiml3d.js?v=' + (document.documentElement.dataset.v || '1')).then(function (m) { return m.mount(box); }).catch(function () { /* poster remains */ }); }, { timeout: 3000 });
    }, { rootMargin: '300px 0px' });
    io.observe(box);
  })();
  /* ---- NN-Bot: walking robot along the bottom of the screen (owner-approved second WebGL object) ---- */
  (function () {
    if (document.documentElement.dataset.nnbot !== 'on') return; /* robot switched off at build (NNBOT_ON in build.py) */
    var show = document.querySelector('[data-nnbot-show]');
    var off = false; try { off = localStorage.getItem('nnbot') === 'off'; } catch (e) { /* storage blocked */ }
    if (show) { show.hidden = !off; show.addEventListener('click', function () { try { localStorage.removeItem('nnbot'); } catch (e) { /* ignore */ } location.reload(); }); }
    document.addEventListener('nnbot:hidden', function () { if (show) show.hidden = false; });
    if (off || rm || innerWidth < 768) return;
    var c = navigator.connection; if ((c && c.saveData) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4) return;
    try { var t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) return; } catch (e) { return; }
    var v = document.documentElement.dataset.v || '1';
    var go = function () { import('/assets/nnbot.js?v=' + v).then(function (m) { return m.mount({ glb: '/assets/nn-bot.glb?v=' + v, links: { programs: '/programs', talk: '/contact' } }); }).catch(function () { /* no robot */ }); };
    var idle = window.requestIdleCallback || function (f) { setTimeout(f, 1500); };
    if (document.readyState === 'complete') idle(go, { timeout: 4000 }); else addEventListener('load', function () { idle(go, { timeout: 4000 }); });
  })();
  /* ---- Laptop: lid opens with scroll (prerendered frames) ---- */
  (function () {
    var box = $('.le-laptop[data-frames]'); if (!box || rm) return;
    var img = $('img', box), n = +box.getAttribute('data-frames'), frames = [], loaded = false, cur = n - 1, tick = false;
    function src(k) { return '/assets/lap-' + (k < 10 ? '0' : '') + k + '.webp'; }
    function load() { if (loaded) return; loaded = true; var done = 0; for (var k = 0; k < n; k++) { var im = new Image(); im.onload = function () { if (++done === n) { box.classList.add('ready'); run(); } }; im.src = src(k); frames.push(im); } }
    function run() {
      tick = false; if (!box.classList.contains('ready')) return;
      var r = box.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * 0.92 - r.top) / (innerHeight * 0.55)));
      var k = Math.round(p * (n - 1)); if (k !== cur) { cur = k; img.src = frames[k].src; }
    }
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '600px 0px' }); io.observe(box); } else load();
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  })();

  /* ---- Project pages + featured carousel ---- */
  (function () {
    var secs = $$('[data-pd]'); if (!secs.length) return;
    if (rm || !('IntersectionObserver' in window)) secs.forEach(function (s) { s.classList.add('in'); });
    else {
      var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }); }, { threshold: 0.15 });
      secs.forEach(function (s) { o.observe(s); });
      addEventListener('scroll', function () { secs.forEach(function (s) { if (!s.classList.contains('in') && s.getBoundingClientRect().top < innerHeight * 0.8) s.classList.add('in'); }); }, { passive: true });
    }
    var glass = $$('.pd-glass'), tick = false;
    if (glass.length && !rm) addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; glass.forEach(function (g) { var r = g.parentNode.getBoundingClientRect(); g.style.setProperty('--py', Math.max(-1, Math.min(1, (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight)).toFixed(3)); }); }); }, { passive: true });
    var fp = $('.fp'); if (!fp) return;
    var slides = $$('.fp-slide', fp), ths = $$('.fp-th', fp), dots = $$('.fp-dots', fp), count = $('.fp-count', fp), cur = 0, auto = !rm;
    function show(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { var on = k === cur; s.hidden = !on; s.classList.toggle('on', on); });
      ths.forEach(function (t) { t.setAttribute('aria-current', +t.getAttribute('data-slide') === cur ? 'true' : 'false'); });
      dots.forEach(function (d) { $$('i', d).forEach(function (x, k) { x.classList.remove('on'); void x.offsetWidth; x.classList.toggle('on', k === cur); }); });
      if (count) count.textContent = '0' + (cur + 1) + ' / 0' + slides.length;
    }
    function user(i) { show(i); }
    $('.fp-prev', fp).addEventListener('click', function () { user(cur - 1); });
    $('.fp-next', fp).addEventListener('click', function () { user(cur + 1); });
    ths.forEach(function (t) { t.addEventListener('click', function () { user(+t.getAttribute('data-slide')); }); });
    if (auto) {
      fp.classList.add('auto');
      $$('.fp-prog .fp-dots i b', fp).forEach(function (b) { b.addEventListener('animationend', function () { show(cur + 1); }); });
      ['mouseenter', 'focusin'].forEach(function (ev) { fp.addEventListener(ev, function () { fp.classList.add('paused'); }); });
      ['mouseleave', 'focusout'].forEach(function (ev) { fp.addEventListener(ev, function () { if (!fp.contains(document.activeElement) || ev === 'mouseleave') fp.classList.remove('paused'); }); });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { fp.classList.toggle('offscreen', !es[0].isIntersecting); if (!es[0].isIntersecting) fp.classList.add('paused'); else if (!fp.matches(':hover')) fp.classList.remove('paused'); }).observe(fp);
    }
    show(0);
  })();

  /* ---- Admissions: step line fills with scroll ---- */
  (function () {
    var sec = $('[data-ad-track]'); if (!sec) return;
    var wrap = $('.ad-steps-wrap', sec), items = $$('.ad-steps > li', sec), t = false;
    function run() { t = false; var r = wrap.getBoundingClientRect(), p = rm ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height * 0.9))); wrap.style.setProperty('--lp', p.toFixed(3)); items.forEach(function (li, i) { li.classList.toggle('on', p >= i / Math.max(1, items.length - 1) - 0.02); }); }
    addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(run); } }, { passive: true }); addEventListener('resize', run); run();
    var art = $('.ad-steps-img'); if (art && !rm) addEventListener('scroll', function () { var r = art.parentNode.getBoundingClientRect(); art.style.setProperty('--py', Math.max(-1, Math.min(1, (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight)).toFixed(3)); }, { passive: true });
  })();

  /* ---- About manifesto: words light up with scroll ---- */
  (function () {
    var m = $('[data-ab-mani]'); if (!m) return;
    var ws = $$('.ab-mani-t span', m), t = false;
    function run() { t = false; var r = m.getBoundingClientRect(), p = rm ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (r.height * 0.9))); var k = Math.round(p * ws.length); ws.forEach(function (w, i) { w.classList.toggle('on', i < k); }); }
    addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(run); } }, { passive: true }); run();
  })();

  /* ---- Generic chip filter (programs list) ---- */
  $$('[data-filter-group]').forEach(function (g) {
    var chips = $$('[data-filter]', g), items = $$('[data-cat]', document), out = $('[data-count]');
    function apply(f, push) {
      var n = 0;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-filter') === f ? 'true' : 'false'); });
      items.forEach(function (it) { var show = f === 'all' || it.getAttribute('data-cat') === f; it.hidden = !show; if (show && it.matches('.pcard')) n++; });
      if (out) out.textContent = (out.classList.contains('pp-count') ? '' : 'Showing ') + n + (n === 1 ? ' program' : ' programs');
      if (push && !rm) { var k = 0; items.forEach(function (it) { if (!it.hidden && it.matches('.pt')) { it.classList.remove('pt-enter'); void it.offsetWidth; it.style.setProperty('--k', k++); it.classList.add('pt-enter'); } }); }
      if (push) history.replaceState(null, '', f === 'all' ? location.pathname : '?f=' + f);
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.getAttribute('data-filter'), true); }); });
    var q = new URLSearchParams(location.search).get('f'); if (q && chips.some(function (c) { return c.getAttribute('data-filter') === q; })) apply(q, false);
  });

  /* ---- Tabs (keyboard: arrows, home, end) ---- */
  function tabKeys(list, tabs, select) {
    list.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement); if (i < 0) return; var n = i;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length; else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length; else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = tabs.length - 1; else return;
      e.preventDefault(); tabs[n].focus(); select(tabs[n]);
    });
  }

  /* ---- Curriculum: program selector + year tabs, state kept in the URL hash and storage ---- */
  var cur = $('#cur');
  if (cur) {
    var pbtn = $$('[data-prog-btn]', cur), lists = $$('[data-year-list]', cur), panels = $$('[data-panel]', cur), live = $('#cur-live');
    var st = { p: pbtn[1] ? pbtn[1].getAttribute('data-prog-btn') : pbtn[0].getAttribute('data-prog-btn'), y: 1 };
    function show(push) {
      pbtn.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-prog-btn') === st.p ? 'true' : 'false'); });
      lists.forEach(function (l) { var on = l.getAttribute('data-year-list') === st.p; l.hidden = !on; $$('[role=tab]', l).forEach(function (t) { var s = t.getAttribute('data-year') === String(st.y); t.setAttribute('aria-selected', s); t.tabIndex = s ? 0 : -1; }); });
      panels.forEach(function (p) { p.hidden = !(p.getAttribute('data-panel') === st.p + '-' + st.y); });
      var h = '#' + st.p + '-y' + st.y; if (push) history.replaceState(null, '', h); store.set('nn.cur', st.p + '-' + st.y);
      var lab = $('[data-prog-btn="' + st.p + '"] b', cur); if (live && lab) live.textContent = lab.textContent + ', year ' + st.y + ' shown';
    }
    var m = (location.hash || '').match(/^#([a-z]+)-y(\d)$/) || (store.get('nn.cur') || '').match(/^([a-z]+)-(\d)$/);
    if (m && $('[data-prog-btn="' + m[1] + '"]', cur) && $('[data-panel="' + m[1] + '-' + m[2] + '"]', cur)) { st.p = m[1]; st.y = +m[2]; }
    pbtn.forEach(function (b) { b.addEventListener('click', function () { st.p = b.getAttribute('data-prog-btn'); st.y = 1; show(true); }); });
    lists.forEach(function (l) { var tabs = $$('[role=tab]', l); tabs.forEach(function (t) { t.addEventListener('click', function () { st.y = +t.getAttribute('data-year'); show(true); }); }); tabKeys(l, tabs, function (t) { st.y = +t.getAttribute('data-year'); show(true); }); });
    show(false);
  }

  /* ---- Projects: program and year filters, show more ---- */
  var pj = $('#pj');
  if (pj) {
    var items = $$('.pj', pj), pb = $$('[data-pj-prog]', pj), yb = $$('[data-pj-year]', pj), more = $('#pj-more'), cnt = $('#pj-count'), PAGE = 12;
    var s = { p: 'aiml', y: 'all', n: PAGE };
    function render() {
      pb.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pj-prog') === s.p ? 'true' : 'false'); });
      var multi = (pb.filter(function (b) { return b.getAttribute('data-pj-prog') === s.p; })[0] || {}).getAttribute ? pb.filter(function (b) { return b.getAttribute('data-pj-prog') === s.p; })[0].getAttribute('data-years') === '3' : true;
      $('#pj-years').hidden = !multi; if (!multi) s.y = 'all';
      yb.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pj-year') === s.y ? 'true' : 'false'); });
      var match = items.filter(function (it) { return it.getAttribute('data-p') === s.p && (s.y === 'all' || it.getAttribute('data-y') === s.y); });
      items.forEach(function (it) { it.hidden = true; });
      match.slice(0, s.n).forEach(function (it) { it.hidden = false; });
      if (more) more.hidden = match.length <= s.n;
      if (cnt) cnt.textContent = 'Showing ' + Math.min(s.n, match.length) + ' of ' + match.length + ' projects';
    }
    pb.forEach(function (b) { b.addEventListener('click', function () { s.p = b.getAttribute('data-pj-prog'); s.y = 'all'; s.n = PAGE; render(); history.replaceState(null, '', '#' + s.p); }); });
    yb.forEach(function (b) { b.addEventListener('click', function () { s.y = b.getAttribute('data-pj-year'); s.n = PAGE; render(); }); });
    if (more) more.addEventListener('click', function () { s.n += PAGE; render(); });
    var hh = (location.hash || '').slice(1); if (pb.some(function (b) { return b.getAttribute('data-pj-prog') === hh; })) s.p = hh;
    render();
  }

  /* ---- FAQ categories ---- */
  var fq = $('#faq');
  if (fq) {
    var fb = $$('[data-faq-cat]', fq), fi = $$('details[data-cat]', fq), fc = $('#faq-count');
    function fshow(c, push) {
      var n = 0; fb.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-faq-cat') === c ? 'true' : 'false'); });
      var qv = ((document.getElementById('faq-q') || {}).value || '').trim().toLowerCase(); fq.dataset.cat = c;
      fi.forEach(function (d) { var on = (c === 'all' || d.getAttribute('data-cat') === c) && (!qv || d.textContent.toLowerCase().indexOf(qv) > -1); d.hidden = !on; if (on) n++; });
      var em = $('.fq-empty', fq); if (em) em.hidden = n > 0;
      if (fc) fc.textContent = n + (n === 1 ? ' question' : ' questions');
      if (push) history.replaceState(null, '', c === 'all' ? location.pathname : '#' + c);
    }
    fb.forEach(function (b) { b.addEventListener('click', function () { fshow(b.getAttribute('data-faq-cat'), true); }); });
    var fqi = document.getElementById('faq-q'); if (fqi) fqi.addEventListener('input', function () { fshow(fq.dataset.cat || 'all', false); });
    var fh = (location.hash || '').slice(1); fshow(fb.some(function (b) { return b.getAttribute('data-faq-cat') === fh; }) ? fh : 'all', false);
  }

  /* ---- Contact form: validation with associated errors ---- */
  var form = $('#enq');
  if (form) {
    var f = { name: $('#f-name'), email: $('#f-email'), prog: $('#f-prog'), consent: $('#f-consent') };
    var labels = { name: 'Your name', email: 'Email', prog: 'Program', consent: 'Consent' };
    var sum = $('#err-sum'), send = $('#send'), under = $('#under');
    function set(k, msg) { var el = f[k], m = $('#m-' + k); m.textContent = msg; m.className = 'msg' + (msg ? ' e' : ''); if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
    function check() {
      var errs = [];
      if (!f.name.value.trim()) errs.push(['name', 'Enter your name.']);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.value.trim())) errs.push(['email', 'Enter a full email address, for example name@example.com.']);
      if (!f.prog.value) errs.push(['prog', 'Choose the program you are asking about.']);
      if (!f.consent.checked) errs.push(['consent', 'Tick the box so we can reply to your enquiry.']);
      Object.keys(f).forEach(function (k) { set(k, ''); }); errs.forEach(function (e) { set(e[0], e[1]); });
      return errs;
    }
    function summary(errs) {
      if (!errs.length) { sum.hidden = true; sum.innerHTML = ''; return; }
      sum.hidden = false; sum.innerHTML = '<h2 class="h4" style="font-size:1.05rem">Please fix ' + errs.length + (errs.length === 1 ? ' thing' : ' things') + ' to send your enquiry</h2><ul>' + errs.map(function (e) { return '<li><a href="#f-' + e[0] + '">' + labels[e[0]] + ': ' + e[1] + '</a></li>'; }).join('') + '</ul>';
    }
    ['name', 'email', 'prog'].forEach(function (k) { f[k].addEventListener('blur', function () { if (f[k].value || f[k].getAttribute('aria-invalid')) check(); }); });
    $$('input[name=role]', form).forEach(function (r) { r.addEventListener('change', function () { var u = r.checked && r.value === 'under'; if (r.checked) { under.hidden = !u; send.disabled = u; send.setAttribute('aria-disabled', u); } }); });
    form.addEventListener('submit', function (e) { e.preventDefault(); var errs = check(); summary(errs); if (errs.length) { sum.setAttribute('tabindex', '-1'); sum.focus(); return; } var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var role = (form.querySelector('input[name=role]:checked') || {}).value || '';
      var body = 'Name: ' + v('f-name') + '\nEmail: ' + v('f-email') + '\nPhone: ' + v('f-phone') + '\nProgram: ' + v('f-prog') + '\nI am: ' + role + '\n\n' + v('f-msg');
      window.location.href = 'mailto:jair@neuronetwrks.com?subject=' + encodeURIComponent('Website enquiry') + '&body=' + encodeURIComponent(body);
      form.hidden = true; var ok = $('#ok'); ok.classList.add('show'); ok.setAttribute('tabindex', '-1'); ok.focus(); });
    var qs = new URLSearchParams(location.search); if (qs.get('topic') === 'fees' && $('#f-msg') && !$('#f-msg').value) { $('#f-msg').value = 'I would like to know the fees for: '; }
    $('#again').addEventListener('click', function () { form.reset(); form.hidden = false; $('#ok').classList.remove('show'); under.hidden = true; send.disabled = false; f.name.focus(); });
  }

  /* ---- Student survey (/survey): steps, Q5 branch, pick-3 limit, sends to the Google Form ---- */
  var sv = $('#survey');
  if (sv) {
    var card = sv.closest('.sv-card'), steps = $$('.sv-step', sv), cur = 0, svErr = $('#sv-err');
    var bNext = $('[data-sv-next]', sv), bBack = $('[data-sv-back]', sv), bSend = $('#sv-send'), ph = sv.querySelector('input[name=pageHistory]');
    sv.classList.add('sv-js');
    var q5yes = function () { var r = sv.querySelector('[data-q=q5] input:checked'); return !!r && r.value === 'Yes'; };
    var otherOn = function (inp) { var o = sv.querySelector('[data-other="' + inp.id + '"]'); return !!o && o.checked && !o.disabled; };
    var others = function () { $$('.sv-other-inp', sv).forEach(function (inp) { var on = otherOn(inp); inp.hidden = !on; inp.disabled = !on; }); };
    var branch = function () {
      var on = q5yes();
      $$('[data-branch=yes]', sv).forEach(function (q) { q.hidden = !on; $$('input,textarea', q).forEach(function (el) { if (!el.classList.contains('sv-other-inp')) el.disabled = !on; }); });
      others();
      ph.value = on ? ph.dataset.yes : ph.dataset.no;
    };
    var cap = function () { $$('[data-max]', sv).forEach(function (q) { var bx = $$('input[type=checkbox]', q), n = bx.filter(function (b) { return b.checked; }).length, max = +q.dataset.max; bx.forEach(function (b) { b.disabled = !b.checked && n >= max; b.closest('.radio').classList.toggle('is-off', b.disabled); }); }); };
    var qLabel = function (q) { var l = q.querySelector('legend,label'); return l ? l.textContent.replace(/^\d+/, '').replace('(optional)', '').trim() : ''; };
    var checkStep = function (i) {
      var errs = [];
      $$('.sv-q', steps[i]).forEach(function (q) {
        var m = q.querySelector('.msg'), msg = '';
        if (!q.hidden && q.dataset.req) {
          var ch = $$('input[type=radio],input[type=checkbox]', q), tx = q.querySelector('input.inp:not(.sv-other-inp),textarea');
          if (ch.length && !ch.some(function (c) { return c.checked; })) msg = 'Pick an answer.';
          else if (!ch.length && tx && !tx.value.trim()) msg = 'Type your answer.';
          var oi = q.querySelector('.sv-other-inp'); if (!msg && oi && otherOn(oi) && !oi.value.trim()) msg = 'Type your answer for Other.';
        }
        m.textContent = msg; m.className = 'msg' + (msg ? ' e' : ''); q.classList.toggle('sv-bad', !!msg);
        if (msg) errs.push([q, msg]);
      });
      return errs;
    };
    var showErr = function (errs) {
      if (!errs.length) { svErr.hidden = true; svErr.innerHTML = ''; return; }
      svErr.hidden = false;
      svErr.innerHTML = '<h2 class="h4" style="font-size:1.05rem">Please answer ' + errs.length + (errs.length === 1 ? ' question' : ' questions') + ' to continue</h2><ul>' + errs.map(function (e) { return '<li><a href="#' + e[0].id + '">' + qLabel(e[0]) + '</a></li>'; }).join('') + '</ul>';
      var f = errs[0][0].querySelector('input:not([disabled]),textarea'); if (f) f.focus();
    };
    var msgBox = function (h, p) { svErr.hidden = false; svErr.innerHTML = '<h2 class="h4" style="font-size:1.05rem">' + h + '</h2><p>' + p + '</p>'; svErr.setAttribute('tabindex', '-1'); svErr.focus(); };
    var go = function (i, focus) {
      cur = i; steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      bBack.hidden = i === 0; bNext.hidden = i === steps.length - 1; bSend.hidden = i !== steps.length - 1;
      var nEl = $('[data-sv-n]', card), bar = $('[data-sv-bar]', card); if (nEl) nEl.textContent = i + 1; if (bar) bar.style.width = ((i + 1) / steps.length * 100) + '%';
      showErr([]);
      if (focus) {
        var h = steps[i].querySelector('.sv-step-h'); h.setAttribute('tabindex', '-1');
        var top = card.getBoundingClientRect().top; if (top < 0 || top > innerHeight * 0.4) card.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
        h.focus({ preventScroll: true });
      }
    };
    sv.addEventListener('change', function (e) {
      var t = e.target; cap(); branch();
      var q = t.closest('.sv-q'); if (q && q.classList.contains('sv-bad') && (t.type === 'radio' || t.type === 'checkbox')) checkStep(cur);
      if (t.dataset.other && t.checked) { var oi = document.getElementById(t.dataset.other); if (oi) oi.focus(); }
    });
    sv.addEventListener('input', function (e) { var q = e.target.closest('.sv-q'); if (q && q.classList.contains('sv-bad') && e.target.value.trim()) checkStep(cur); });
    bNext.addEventListener('click', function () { var errs = checkStep(cur); if (errs.length) { showErr(errs); return; } go(cur + 1, true); });
    bBack.addEventListener('click', function () { go(cur - 1, true); });
    sv.addEventListener('submit', function (e) {
      e.preventDefault();
      var errs = checkStep(cur); if (errs.length) { showErr(errs); return; }
      var done = function () { sv.hidden = true; $('.sv-prog', card).hidden = true; svErr.hidden = true; var ok = $('#sv-ok'); ok.classList.add('show'); ok.setAttribute('tabindex', '-1'); card.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' }); ok.focus({ preventScroll: true }); };
      if ($('#sv-web').value) { done(); return; }
      if (!sv.getAttribute('action')) { msgBox('The survey is not open yet', 'Please try again soon.'); return; }
      bSend.disabled = true; bSend.setAttribute('aria-busy', 'true');
      var body = new URLSearchParams(); new FormData(sv).forEach(function (v, k) { if (typeof v === 'string') body.append(k, v); });
      fetch(sv.getAttribute('action'), { method: 'POST', mode: 'no-cors', body: body }).then(function () {
        if (window.nnEv) window.nnEv('survey_submit', { took_course: q5yes() ? 'yes' : 'no' });
        done();
      }).catch(function () {
        bSend.disabled = false; bSend.removeAttribute('aria-busy');
        msgBox('Your answers did not send', 'Check your internet connection and press Send again. Nothing is lost.');
      });
    });
    cap(); branch(); go(0, false);
  }

  /* ---- Staircase (3D, lazy) with still fallback ---- */
  var run = !rm && !(navigator.connection && navigator.connection.saveData) && (navigator.hardwareConcurrency || 8) > 4 && (navigator.deviceMemory || 8) > 4;
  var cans = $$('canvas[data-stack]');
  if (run && cans.length) {
    var go = function () {
      var sc = document.createElement('script'); sc.src = '/assets/module-stack.js';
      sc.onload = function () {
        var MS = window.ModuleStack; var H = {};
        cans.forEach(function (c, i) { try { var h = MS.mount(c, JSON.parse(c.getAttribute('data-stack'))); H[c.id || 'c' + i] = h; c.style.opacity = 1; var p = c.previousElementSibling; if (p && p.tagName === 'IMG') setTimeout(function () { p.style.opacity = 0; }, 400); } catch (e) {} });
        var hero = H.heroStair, tags = $$('.lab-tag');
        if (hero && tags.length) { var n = 0; setInterval(function () { n = (n + 1) % tags.length; hero.setProgress((n + 1) / tags.length); tags.forEach(function (t, k) { t.classList.toggle('on', k === n); }); }, 2200); }
        var sp = H.heroStair; if (sp) addEventListener('scroll', function () { sp.setProgress(0.2 + Math.min(1, (scrollY || 0) / 900) * 0.6); }, { passive: true });
      };
      document.head.appendChild(sc);
    };
    ('requestIdleCallback' in window) ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200);
  }
  /* Path diagram: highlight steps in turn when visible */
  var path = $('.path');
  if (path && !rm && 'IntersectionObserver' in window) {
    var li = $$('li', path), k = 0, t;
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) { if (!t) t = setInterval(function () { li.forEach(function (x, j) { x.classList.toggle('on', j === k); }); k = (k + 1) % li.length; }, 1600); } else { clearInterval(t); t = null; } }).observe(path);
  }
})();

/* Analytics: Google Analytics 4 loads only after the visitor allows it. Off when no ID is set at build. */
(function () {
  'use strict';
  var id = document.documentElement.dataset.ga;
  if (!id) return;
  var KEY = 'nn-consent', bar = null, loaded = false;
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function ev(name, p) { if (loaded) gtag('event', name, p || {}); }
  window.nnEv = ev;
  function load() {
    if (loaded) return; loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var m = location.pathname.match(/^\/programs\/([\w-]+)/); if (m) ev('program_view', { program: m[1] });
  }
  function close() { if (bar) { bar.remove(); bar = null; } }
  function open() {
    if (bar) return;
    bar = document.createElement('div'); bar.className = 'consent'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Cookie choice');
    bar.innerHTML = '<p>We would like to use Google Analytics to see which pages help visitors. No ads, and we do not sell data. You can change this any time under Cookie settings.</p>' +
      '<div class="consent-b"><button type="button" class="btn btn-primary" data-c="yes">Allow analytics</button><button type="button" class="btn btn-ghost-ink" data-c="no">No thanks</button></div>';
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return;
      if (b.dataset.c === 'yes') { set('granted'); load(); }
      else { set('denied'); if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' }); }
      close();
    });
    document.body.appendChild(bar);
  }
  var c = get();
  if (c === 'granted') load(); else if (c !== 'denied') open();
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-consent-open]')) { open(); var f = bar && bar.querySelector('button'); if (f) f.focus(); return; }
    var a = e.target.closest('a[href]'); if (!a) return;
    if (a.host && a.host !== location.host) ev('outbound_click', { link_url: a.href });
    else if (/^\/(contact|admissions)/.test(a.pathname)) ev('talk_click', { link_url: a.pathname + a.search, page: location.pathname });
  });
  document.addEventListener('submit', function (e) { var f = e.target; if (f && f.id === 'enq' && f.querySelector('#f-name').value.trim() && /@/.test(f.querySelector('#f-email').value) && f.querySelector('#f-consent').checked) ev('generate_lead', { form: 'enquiry' }); }, true);
  var sent = false;
  addEventListener('scroll', function () {
    if (sent || !loaded) return;
    var h = document.documentElement; if ((h.scrollTop + innerHeight) / h.scrollHeight >= 0.75) { sent = true; ev('scroll_75'); }
  }, { passive: true });
})();

/* Home AI Challenge Lab: five challenges with instant rubric feedback (runs in the browser; no AI call, nothing stored or sent).
   Content and rubrics come from #ail-data (tools/preview-gen/ai_lab.py). GA4 events go through nnEv, which only sends after consent. */
(function () {
  var root = document.querySelector('[data-ail]'); if (!root) return;
  var dataEl = document.getElementById('ail-data'); if (!dataEl) return;
  root.classList.add('ail-on');
  var D = JSON.parse(dataEl.textContent).c;
  var dev = innerWidth < 768 ? 'mobile' : innerWidth < 1024 ? 'tablet' : 'desktop';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ev(n, p) { try { p = p || {}; p.device_category = dev; p.evaluation_method = 'rubric'; if (window.nnEv) window.nnEv(n, p); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var tabs = [].slice.call(root.querySelectorAll('[data-ail-tab]')), panels = {}, st = {}, tried = {};
  tabs.forEach(function (t) { var id = t.dataset.ailTab; panels[id] = root.querySelector('[data-ail-panel="' + id + '"]'); st[id] = { attempt: 0, started: false, busy: false }; });
  var active = tabs[0].dataset.ailTab;
  function show(id, focus) {
    tabs.forEach(function (t) { var on = t.dataset.ailTab === id; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; panels[t.dataset.ailTab].hidden = !on; if (on && focus) t.focus(); });
    if (!reduce) { var p = panels[id]; p.classList.remove('ail-in'); void p.offsetWidth; p.classList.add('ail-in'); }
    active = id;
  }
  show(active);
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { var id = t.dataset.ailTab; if (id !== active) { show(id); ev('ai_lab_field_selected', { challenge_id: id }); } });
    t.addEventListener('keydown', function (e) {
      var k = e.key, j = null;
      if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % tabs.length; else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') j = 0; else if (k === 'End') j = tabs.length - 1;
      if (j === null) return; e.preventDefault(); var id = tabs[j].dataset.ailTab; show(id, true); ev('ai_lab_field_selected', { challenge_id: id });
    });
  });
  if ('IntersectionObserver' in window) {
    var seen = false, timer = null, io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (seen) return;
        if (e.intersectionRatio >= 0.3) timer = setTimeout(function () { seen = true; io.disconnect(); ev('ai_lab_challenge_section_view', { placement: 'home_ai_lab', page_path: location.pathname }); }, 1000);
        else if (timer) { clearTimeout(timer); timer = null; }
      });
    }, { threshold: [0, 0.3] });
    io.observe(root.querySelector('.ail-lab'));
  }
  function markTried(id) {
    if (tried[id]) return; tried[id] = true;
    var n = Object.keys(tried).length; root.querySelector('[data-ail-tried]').textContent = n;
    var d = root.querySelector('[data-ail-dot="' + id + '"]'); d.classList.add('is-done'); d.querySelector('[data-ail-dot-s]').textContent = 'tried';
    root.querySelector('[data-ail-tab="' + id + '"]').classList.add('is-done');
  }
  function checked(p, name) { return [].slice.call(p.querySelectorAll('input[name="' + name + '"]:checked')).map(function (x) { return x.value; }); }
  function rubric(cfg, text) { var f = [], m = []; cfg.criteria.forEach(function (c) { (text && new RegExp(c.re, 'i').test(text) ? f : m).push(c); }); return { f: f, m: m }; }
  // Python: flag a row when an earlier row matches on every chosen field
  function dupFlags(cfg, chosen) {
    var idx = { txn: 0, cust: 1, amt: 2, time: 3 }, seenK = {};
    return cfg.rows.map(function (r) { var k = chosen.map(function (c) { return r[idx[c]]; }).join('|'); var dup = !!seenK[k]; seenK[k] = 1; return dup; });
  }
  function liveRule(p, cfg) {
    var chosen = checked(p, 'fields'), flags = chosen.length ? dupFlags(cfg, chosen) : cfg.rows.map(function () { return false; });
    var names = [];
    p.querySelectorAll('tr[data-row]').forEach(function (tr) { var i = +tr.dataset.row, on = flags[i]; tr.classList.toggle('is-flag', on); tr.querySelector('.ail-flag').textContent = on ? 'Flagged' : ''; if (on) names.push(cfg.rows[i][0] + ' (row ' + (i + 1) + ')'); });
    p.querySelector('[data-ail-live]').textContent = !chosen.length ? 'Choose fields to see which rows your rule flags.' : names.length ? 'Your rule flags ' + names.length + ' row' + (names.length > 1 ? 's' : '') + ': ' + names.join(', ') + '.' : 'Your rule flags no rows.';
    return flags;
  }
  function drawPipe(p) {
    var ol = p.querySelector('[data-ail-pipe]'), items = [].slice.call(p.querySelectorAll('input[name="comps"]:checked'));
    ol.innerHTML = items.length ? items.map(function (x) { var bad = x.value === 'memory' || x.value === 'finetune'; return '<li' + (bad ? ' class="is-warn"' : '') + '>' + esc(x.dataset.label) + (bad ? '<span class="sr"> (risky choice)</span>' : '') + '</li>'; }).join('') : '<li class="ail-pipe-empty">Pick components to draw your pipeline.</li>';
  }
  function evaluate(id, cfg, p, text) {
    var r = rubric(cfg, text), good = r.f.map(function (c) { return c.good; }), gaps = [], warn = [], tests = null, checks = cfg.criteria.map(function (c) { return { label: c.label, ok: r.f.indexOf(c) > -1 }; });
    var tip = r.m.length ? r.m[0].tip : null;
    if (id === 'python') {
      var chosen = checked(p, 'fields'), flags = liveRule(p, cfg), pass = 0;
      tests = cfg.tests.map(function (t) { var ok = flags[t[0]] === t[1]; if (ok) pass++; return { label: t[2], ok: ok }; });
      var all = pass === tests.length;
      checks.unshift({ label: 'Rule passes the tests', ok: all });
      if (all) {
        good.unshift('Your rule passes all four tests: it catches both duplicate imports and keeps both real repeat purchases.');
        if (chosen.indexOf('txn') < 0) warn.push('It passes these eight rows without using the transaction ID, but on real data two different purchases can share a customer, amount or timestamp. The transaction ID is the field that identifies a single purchase.');
      } else {
        var keepFail = tests.filter(function (t, i) { return !t.ok && !cfg.tests[i][1]; }), catchFail = tests.filter(function (t, i) { return !t.ok && cfg.tests[i][1]; });
        if (keepFail.length) warn.push('Your rule would delete real purchases: it fails "' + keepFail.map(function (t) { return t.label; }).join('" and "') + '". Customer and amount alone can\'t tell a repeat purchase from a duplicate.');
        if (!catchFail.length) good.unshift('Your rule catches both duplicate imports.');
        if (catchFail.length) warn.push('Your rule misses duplicate imports: it fails "' + catchFail.map(function (t) { return t.label; }).join('" and "') + '".');
        tip = 'Try a rule built on the transaction ID, then run the tests again.';
      }
    } else if (id === 'ml') {
      var ms = checked(p, 'metrics'), useful = ms.filter(function (m) { return m !== 'accuracy'; });
      var mname = { recall: 'recall', precision: 'precision', f1: 'F1-score' };
      checks.unshift({ label: 'Better metrics chosen', ok: useful.length > 0 });
      if (useful.length) good.unshift('You chose ' + useful.map(function (m) { return mname[m]; }).join(' and ') + ', which measure' + (useful.length > 1 ? '' : 's') + ' what accuracy hides.');
      else warn.push(ms.length ? 'Accuracy alone can\'t reveal this failure. Add recall and precision.' : 'You didn\'t choose any measure to report. Recall and precision show what accuracy hides.');
      if (useful.indexOf('recall') < 0) warn.push('From the table, recall is 40 / 200 = 20%: the model catches only one fraud in five. That number is the headline here.');
    } else if (id === 'rag') {
      var comps = checked(p, 'comps'), need = cfg.components.filter(function (c) { return c[2] && comps.indexOf(c[0]) < 0; }), risky = cfg.components.filter(function (c) { return !c[2] && comps.indexOf(c[0]) > -1; });
      checks.unshift({ label: 'Pipeline complete', ok: !need.length && !risky.length });
      var have = cfg.components.filter(function (c) { return c[2] && comps.indexOf(c[0]) > -1; });
      if (!need.length) good.unshift('Your pipeline includes all eight essential components.');
      else if (have.length) good.unshift('You included ' + have.slice(0, 3).map(function (c) { return c[1].toLowerCase(); }).join(', ') + (have.length > 3 ? ' and ' + (have.length - 3) + ' more' : '') + ', which ' + (have.length > 1 ? 'are' : 'is') + ' part of a solid retrieval pipeline.');
      else if (comps.length) gaps.push('Your pipeline is missing: ' + need.map(function (c) { return c[1]; }).join(', ') + '.');
      else gaps.push('You haven\'t chosen any components yet.');
      risky.forEach(function (c) { warn.push(c[0] === 'memory' ? 'Answering from the model\'s memory when search finds nothing is exactly how assistants make things up. Use a "not found" rule instead.' : 'Fine-tuning instead of retrieval can\'t cite sources, can\'t respect per-user permissions, and goes stale when documents change.'); });
      if (need.some(function (c) { return c[0] === 'acl'; })) tip = 'Add the permission filter: it must run before the language model sees any passage.';
      else if (need.some(function (c) { return c[0] === 'abstain'; })) tip = 'Add a "not found" rule so the assistant admits when evidence is weak.';
    }
    r.m.forEach(function (c) { gaps.push(c.gap); });
    var level = (!warn.length && gaps.length <= 1) ? 'strong' : (good.length ? 'partial' : 'starting');
    return { good: good, gaps: warn.concat(gaps), checks: checks, tests: tests, insight: cfg.insight, tip: tip || ('Stretch: ' + cfg.stretch), level: level };
  }
  function render(fb, r, attempt) {
    var good = r.good.length ? r.good.slice(0, 2).map(esc).join(' ') : 'You\'ve made a start, but your answer doesn\'t yet include any of the key ideas on our checklist. The hint above is a good place to begin.';
    var gaps = r.gaps.length ? r.gaps.slice(0, 2).map(esc).join(' ') : 'Nothing major from our checklist. Well done.';
    var tests = r.tests ? '<div class="ail-testres"><p class="ail-fb-k">Test results</p><ul>' + r.tests.map(function (t) { return '<li class="' + (t.ok ? 'is-pass' : 'is-fail') + '"><span class="ail-tr">' + (t.ok ? 'Pass' : 'Fail') + '</span>' + esc(t.label) + '</li>'; }).join('') + '</ul></div>' : '';
    var checks = '<ul class="ail-checks" aria-label="Checklist">' + r.checks.map(function (c) { return '<li class="' + (c.ok ? 'is-ok' : '') + '"><span aria-hidden="true">' + (c.ok ? '&#10003;' : '&#9675;') + '</span>' + esc(c.label) + '<span class="sr">' + (c.ok ? ': covered' : ': not yet') + '</span></li>'; }).join('') + '</ul>';
    fb.innerHTML = '<div class="ail-fb-in"><p class="ail-fb-tag">Instant checklist feedback · attempt ' + attempt + '</p>' + tests + checks +
      '<div class="ail-fb-grid"><div class="ail-fb-b ail-fb-b--good"><h5>What you did well</h5><p>' + good + '</p></div>' +
      '<div class="ail-fb-b ail-fb-b--gap"><h5>What is missing</h5><p>' + gaps + '</p></div>' +
      '<div class="ail-fb-b ail-fb-b--ins"><h5>Expert insight</h5><p>' + esc(r.insight) + '</p></div>' +
      '<div class="ail-fb-b ail-fb-b--next"><h5>Improve your approach</h5><p>' + esc(r.tip) + '</p></div></div>' +
      '<button type="button" class="ail-btn ail-btn--ghost" data-ail-retry>Edit and try again</button></div>';
  }
  Object.keys(panels).forEach(function (id) {
    var p = panels[id], f = p.querySelector('[data-ail-form]'), ta = p.querySelector('textarea'), cnt = p.querySelector('[data-ail-count]');
    var hb = p.querySelector('[data-ail-hintbtn]'), hint = p.querySelector('[data-ail-hint]'), err = p.querySelector('[data-ail-err]'), fb = p.querySelector('[data-ail-fb]'), sub = p.querySelector('[data-ail-submit]'), s = st[id], cfg = D[id];
    function onEdit() {
      if (!s.started) { s.started = true; ev('ai_lab_challenge_started', { challenge_id: id }); }
      if (ta) cnt.textContent = ta.value.length; err.textContent = '';
      if (id === 'python') liveRule(p, cfg); if (id === 'rag') drawPipe(p);
    }
    f.addEventListener('input', onEdit); f.addEventListener('change', onEdit);
    hb.addEventListener('click', function () { var open = hint.hidden; hint.hidden = !open; hb.setAttribute('aria-expanded', open ? 'true' : 'false'); hb.textContent = open ? 'Hide hint' : 'Show a hint'; if (open) ev('ai_lab_hint_requested', { challenge_id: id }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (s.busy) return;
      var text = ta ? ta.value.trim() : '', msg = '';
      if (id === 'python' && !checked(p, 'fields').length) msg = 'Choose at least one field for your rule.';
      else if ((id === 'prompt' || id === 'safety') && text.length < 20) msg = 'Write at least a sentence or two (20 or more characters) so the feedback can be useful.';
      else if (id === 'ml' && text.length < 20 && !checked(p, 'metrics').length) msg = 'Choose a measure or write a sentence or two about why the model is failing.';
      else if (id === 'rag' && text.length < 20 && !checked(p, 'comps').length) msg = 'Pick some components or write how you would test the assistant.';
      if (msg) { err.textContent = msg; (ta && id !== 'python' ? ta : f.querySelector('input')).focus(); return; }
      s.busy = true; sub.disabled = true; sub.textContent = 'Analysing...'; fb.setAttribute('aria-busy', 'true');
      s.attempt += 1; ev('ai_lab_answer_submitted', { challenge_id: id, attempt_number: s.attempt });
      setTimeout(function () {
        try {
          var r = evaluate(id, cfg, p, text); render(fb, r, s.attempt);
          ev('ai_lab_feedback_shown', { challenge_id: id, attempt_number: s.attempt, completion_state: r.level }); markTried(id);
        } catch (x) {
          fb.innerHTML = '<p class="ail-fb-err">Something went wrong while checking your answer. Your work is still here, so please try again.</p>';
          ev('ai_lab_evaluation_error', { challenge_id: id, error_code: String(x && x.name || 'error') });
        }
        fb.removeAttribute('aria-busy'); s.busy = false; sub.disabled = false; sub.textContent = 'Analyse again';
        var rect = fb.getBoundingClientRect(); if (rect.top > innerHeight - 80 || rect.top < 0) fb.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }, reduce ? 0 : 350);
    });
    fb.addEventListener('click', function (e) {
      if (!e.target.closest('[data-ail-retry]')) return;
      ev('ai_lab_retry', { challenge_id: id, attempt_number: s.attempt });
      var tgt = ta || f.querySelector('input'); tgt.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); tgt.focus({ preventScroll: true });
    });
  });
  root.querySelectorAll('[data-ail-cta]').forEach(function (a) {
    a.addEventListener('click', function () { ev('ai_lab_cta_clicked', { cta_id: a.dataset.ailCta, destination_path: a.getAttribute('href'), completion_state: Object.keys(tried).length + '_of_5' }); });
  });
})();
