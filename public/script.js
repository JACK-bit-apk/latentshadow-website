/* ============================================================
   摄影部 · SHUTTER — 交互与动画（final 版）
   GSAP + ScrollTrigger · 优雅克制 · 尊重 prefers-reduced-motion
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Guards ---------- */
  if (typeof window.gsap === 'undefined') return;
  var gsap = window.gsap;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ScrollTrigger = window.ScrollTrigger;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (reduced) {
    // 尊重系统"减少动态"：跳过全部动画，但仍需收起 preloader
    var pre0 = document.getElementById('preloader');
    var killPre = function () { if (pre0) pre0.style.display = 'none'; };
    window.addEventListener('load', killPre);
    setTimeout(killPre, 1200);
    return;
  }

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return gsap.utils.toArray((ctx || document).querySelectorAll(sel)); };

  /* ============================================================
     初始状态（GSAP 设置，避免 FOUC）
     ============================================================ */
  gsap.set('.hero-kicker, .hero-sub, .hero-actions, .hero-foot', { opacity: 0, y: 26 });
  gsap.set('.title-inner', { yPercent: 112 });
  gsap.set('.title-script', { opacity: 0, y: 18, rotate: -12 });
  gsap.set('.st-inner, .jt-inner', { yPercent: 112 });
  $$('.reveal').forEach(function (el) {
    var cls = el.classList;
    if (cls.contains('m-item') || cls.contains('bento-cell') || cls.contains('team-card')) return;
    gsap.set(el, { opacity: 0, y: 38 });
  });

  /* ============================================================
     Preloader → Hero 入场（暗场：图片由 1.12 缓缓回正 + 轻微提亮）
     ============================================================ */
  var heroImg = $('#hero-img');
  if (heroImg) {
    gsap.set(heroImg, { scale: 1.06, filter: 'brightness(0.72)' });
    heroImg.classList.add('is-entering');
  }

  var heroTl = gsap.timeline({ paused: true });
  heroTl
    .to('.hero-kicker', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, 0.45)
    .to('.title-line-1 .title-inner', { yPercent: 0, duration: 1.25, ease: 'power4.out' }, 0.6)
    .to('.title-line-2 .title-inner', { yPercent: 0, duration: 1.25, ease: 'power4.out' }, 0.74)
    .to('.title-script', { opacity: 0.92, y: 0, rotate: -9, duration: 1.1, ease: 'power3.out' }, 1.0)
    .to('.hero-sub', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, 1.1)
    .to('.hero-actions', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, 1.22)
    .to('.hero-foot', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, 1.34);
  if (heroImg) {
    heroTl.to(heroImg, {
      scale: 1, filter: 'brightness(1)',
      duration: 2.4, ease: 'power2.out'
    }, 0.3);
  }

  function hidePreloader() {
    var pre = $('#preloader');
    if (!pre) { heroTl.play(); return; }
    pre.classList.add('done');
    setTimeout(heroTl.play, 350);
  }

  var loaded = false;
  var boot = function () {
    if (loaded) return;
    loaded = true;
    var fonts = (document.fonts && document.fonts.ready) || Promise.resolve();
    fonts.then(hidePreloader)['catch'](hidePreloader);
  };
  window.addEventListener('load', boot);
  setTimeout(boot, 3000); // 兜底：3 秒后无论如何开始

  /* ============================================================
     Hero 视差：图片缓慢下沉 + 轻微放大（scrub，随滚动可逆）
     ============================================================ */
  if (ScrollTrigger && heroImg) {
    gsap.to(heroImg, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero', start: 'top top', end: 'bottom top',
        scrub: true
      }
    });
    gsap.to('.hero-scrim', {
      opacity: 0.55, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  /* ============================================================
     滚动进度条
     ============================================================ */
  if (ScrollTrigger) {
    gsap.to('#progress-bar', {
      width: '100%',
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 }
    });
  }

  /* ============================================================
     文字遮罩揭示（st / jt 行）
     ============================================================ */
  if (ScrollTrigger) {
    $$('.st-inner, .jt-inner').forEach(function (inner) {
      gsap.to(inner, {
        yPercent: 0,
        duration: 1.3,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: inner.closest('.section-head, .join-copy') || inner,
          start: 'top 86%',
          once: true
        }
      });
    });
  }

  /* ============================================================
     通用 .reveal 揭示（滚动进入，淡入上移）
     ============================================================ */
  if (ScrollTrigger) {
    $$('.reveal').forEach(function (el) {
      var cls = el.classList;
      if (cls.contains('m-item') || cls.contains('bento-cell') || cls.contains('team-card')) return;
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 1.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }

  /* ============================================================
     Masonry 瀑布流（分批 + 模糊揭示）
     ============================================================ */
  if (ScrollTrigger) {
    var mItems = $$('.m-item');
    gsap.set(mItems, { opacity: 0, y: 64, filter: 'blur(8px)' });
    ScrollTrigger.batch(mItems, {
      start: 'top 92%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1, y: 0, filter: 'blur(0px)',
          duration: 1.2, ease: 'power3.out', stagger: 0.12
        });
      }
    });
  }

  /* ============================================================
     Bento 网格（分批 + 模糊揭示）
     ============================================================ */
  if (ScrollTrigger) {
    var bCells = $$('.bento-cell');
    gsap.set(bCells, { opacity: 0, y: 48, filter: 'blur(6px)' });
    ScrollTrigger.batch(bCells, {
      start: 'top 94%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1, y: 0, filter: 'blur(0px)',
          duration: 1.1, ease: 'power3.out', stagger: 0.1
        });
      }
    });
  }

  /* ============================================================
     团队卡片（分批揭示）
     ============================================================ */
  if (ScrollTrigger) {
    var tCards = $$('.team-card');
    gsap.set(tCards, { opacity: 0, y: 46 });
    ScrollTrigger.batch(tCards, {
      start: 'top 92%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 1.05, ease: 'power3.out', stagger: 0.11 });
      }
    });
  }

  /* ============================================================
     数据统计 · 数字滚动
     ============================================================ */
  if (ScrollTrigger) {
    $$('.stat-num').forEach(function (num) {
      if (!num.hasAttribute('data-count')) return; // 非数字维度（如"全流程"）保持静态
      var target = parseInt(num.getAttribute('data-count'), 10);
      if (isNaN(target)) return;
      var obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: 2.2,
        ease: 'power2.out',
        scrollTrigger: { trigger: num, start: 'top 90%', once: true },
        onUpdate: function () {
          num.textContent = Math.round(obj.v).toLocaleString('en-US');
        }
      });
    });
  }

  /* ============================================================
     导航栏：暗场反白 / 滚动背景 / 上滑隐藏
     ============================================================ */
  var nav = $('#nav');
  var heroEl = $('#hero');
  var lastY = window.scrollY;
  var navHidden = false;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    var heroH = heroEl ? heroEl.offsetHeight - 90 : 0;
    nav.classList.toggle('on-hero', y < heroH);
    nav.classList.toggle('scrolled', y > 24);
    var menuOpen = $('#mobile-menu').classList.contains('open');
    if (!menuOpen) {
      if (y > 140 && y > lastY + 6 && !navHidden) { nav.classList.add('hidden'); navHidden = true; }
      else if ((y < lastY - 6 || y < 140) && navHidden) { nav.classList.remove('hidden'); navHidden = false; }
    }
    lastY = y;
  }, { passive: true });
  // 初始即为暗场
  if (heroEl) nav.classList.add('on-hero');

  /* ============================================================
     移动端菜单
     ============================================================ */
  var burger = $('#nav-burger');
  var menu = $('#mobile-menu');
  function setMenu(open) {
    burger.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () {
    setMenu(!menu.classList.contains('open'));
  });
  $$('a[data-scroll]', menu).forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });

  /* ============================================================
     Lightbox 作品预览（真实图片）
     ============================================================ */
  var lb = $('#lightbox');
  var lbMedia = $('#lb-media');
  var lbImg = $('#lb-img');
  var lbCaption = $('#lb-caption');
  var lbCounter = $('#lb-counter');
  var items = $$('.m-item');
  var current = 0;
  var lastFocus = null;

  function setSlide(i, animate) {
    current = (i + items.length) % items.length;
    var fig = items[current];
    var img = $('img', fig);
    var apply = function () {
      lbImg.src = img ? img.currentSrc || img.src : '';
      lbImg.alt = img ? img.alt : '';
      lbCaption.textContent = fig.getAttribute('data-caption') || '';
      lbCounter.textContent =
        String(current + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
    };
    if (animate) {
      gsap.to(lbImg, {
        opacity: 0, scale: 0.97, duration: 0.22, ease: 'power2.in',
        onComplete: function () {
          apply();
          gsap.fromTo(lbImg,
            { opacity: 0, scale: 0.985 },
            { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
        }
      });
    } else {
      apply();
      gsap.fromTo(lbImg,
        { opacity: 0, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
    }
  }

  function openLb(i) {
    lastFocus = document.activeElement;
    setSlide(i, false);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('#lb-close').focus();
  }
  function closeLb() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (fig, i) {
    $('.m-media', fig).addEventListener('click', function () { openLb(i); });
  });
  $('#lb-close').addEventListener('click', closeLb);
  $('#lb-prev').addEventListener('click', function () { setSlide(current - 1, true); });
  $('#lb-next').addEventListener('click', function () { setSlide(current + 1, true); });
  lb.addEventListener('click', function (e) {
    if (e.target === lb) closeLb();
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') setSlide(current - 1, true);
    if (e.key === 'ArrowRight') setSlide(current + 1, true);
    if (e.key === 'Tab') {
      // 简单焦点圈：close → prev → next
      var focusables = [$('#lb-close'), $('#lb-prev'), $('#lb-next')];
      var idx = focusables.indexOf(document.activeElement);
      if (e.shiftKey && (idx === 0 || idx === -1)) { e.preventDefault(); focusables[2].focus(); }
      else if (!e.shiftKey && idx === 2) { e.preventDefault(); focusables[0].focus(); }
    }
  });

  /* ============================================================
     回到顶部
     ============================================================ */
  $('#back-top').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* 滚动后刷新滚动触发计算（布局可能变化） */
  window.addEventListener('load', function () {
    if (ScrollTrigger) ScrollTrigger.refresh();
  });
})();
