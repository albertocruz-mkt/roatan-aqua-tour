/* ============================================================
   Roatan Aqua Tours — script.js
   Vanilla JS: EN/ES i18n (localStorage), WhatsApp deep links,
   mobile menu, FAQ accordion, scroll fade-in animations.
   ============================================================ */

(function () {
  'use strict';

  /* ---------- WhatsApp pre-filled messages per language ----------
     Every element with data-wa="<key>" gets its href rebuilt when
     the language changes, so the message always matches the UI. */
  var WA_NUMBER = '50499912257';

  var WA_MESSAGES = {
    'generic': {
      en: "Hi! I'd like to book with Roatan Aqua Tours.",
      es: '¡Hola! Quiero reservar con Roatan Aqua Tours.'
    },
    'watersports': {
      en: "Hi! I'd like to ask about water sports availability (jet ski, kayak, paddleboard).",
      es: '¡Hola! Quiero consultar la disponibilidad de deportes acuáticos (jet ski, kayak, paddleboard).'
    },
    'car-economy': {
      en: "Hi! I'd like a quote for an economy car rental.",
      es: '¡Hola! Quiero cotizar la renta de un carro económico.'
    },
    'car-suv': {
      en: "Hi! I'd like a quote for an SUV rental.",
      es: '¡Hola! Quiero cotizar la renta de un SUV.'
    },
    'car-van': {
      en: "Hi! I'd like a quote for a group van rental.",
      es: '¡Hola! Quiero cotizar la renta de una van para grupos.'
    }
  };

  function waUrl(key, lang) {
    var msg = (WA_MESSAGES[key] && WA_MESSAGES[key][lang]) || WA_MESSAGES.generic[lang];
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
  }

  /* ---------- i18n ----------
     Text:     data-en / data-es        -> textContent
     alt:      data-en-alt / data-es-alt
     title:    data-en-title / data-es-title
     aria:     data-en-aria / data-es-aria  -> aria-label
     content:  data-en-content / data-es-content -> content attribute (meta tags) */
  var LANG_KEY = 'rat-lang';

  function setLanguage(lang) {
    if (lang !== 'es') { lang = 'en'; }

    document.documentElement.setAttribute('lang', lang);
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }

    // Plain text nodes (also covers <title>)
    document.querySelectorAll('[data-en]').forEach(function (el) {
      var value = el.getAttribute('data-' + lang);
      if (value !== null) { el.textContent = value; }
    });

    // Attribute swaps
    document.querySelectorAll('[data-en-alt]').forEach(function (el) {
      var value = el.getAttribute('data-' + lang + '-alt');
      if (value !== null) { el.setAttribute('alt', value); }
    });
    document.querySelectorAll('[data-en-title]').forEach(function (el) {
      var value = el.getAttribute('data-' + lang + '-title');
      if (value !== null) { el.setAttribute('title', value); }
    });
    document.querySelectorAll('[data-en-aria]').forEach(function (el) {
      var value = el.getAttribute('data-' + lang + '-aria');
      if (value !== null) { el.setAttribute('aria-label', value); }
    });
    document.querySelectorAll('[data-en-content]').forEach(function (el) {
      var value = el.getAttribute('data-' + lang + '-content');
      if (value !== null) { el.setAttribute('content', value); }
    });

    // WhatsApp links with pre-filled message in the active language
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      el.setAttribute('href', waUrl(el.getAttribute('data-wa'), lang));
    });

    // Toggle button state
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  }

  // Language toggle buttons
  document.querySelectorAll('.lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLanguage(btn.getAttribute('data-lang'));
    });
  });

  // Initial language: saved choice, default English
  var saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (e) { /* ignore */ }
  setLanguage(saved === 'es' ? 'es' : 'en');

  /* ---------- Mobile menu (hamburger) ---------- */
  var header = document.querySelector('.site-header');
  var menuToggle = document.getElementById('menu-toggle');

  function closeMenu() {
    header.classList.remove('nav-open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', function () {
    var isOpen = header.classList.toggle('nav-open');
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu after tapping a nav link
  document.querySelectorAll('.main-nav .nav-link').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var question = item.querySelector('.faq-question');
    var answer = item.querySelector('.faq-answer');

    question.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');

      // Close all items (accordion behavior)
      document.querySelectorAll('.faq-item.open').forEach(function (other) {
        other.classList.remove('open');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-answer').style.maxHeight = null;
      });

      // Open the tapped one
      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ---------- Tour group sliders (center-mode, infinite) ----------
     One generic initializer. Each group shows ONE centered card with
     peeking neighbors; a clone of the last card prepended and a clone
     of the first appended make the loop infinite. No autoplay. */
  var REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SLIDE_MS = 450; // matches the CSS transition duration

  document.querySelectorAll('.group-slider').forEach(function (slider) {
    var viewport = slider.querySelector('.group-slider-viewport');
    var track = slider.querySelector('.group-slider-track');
    var prevBtn = slider.querySelector('.group-prev');
    var nextBtn = slider.querySelector('.group-next');
    var dotsWrap = slider.querySelector('.group-dots');
    if (!viewport || !track || !dotsWrap || track.children.length === 0) { return; }

    // Clones for the infinite loop: last card to the front, first to the end
    var total = track.children.length;
    var firstClone = track.children[0].cloneNode(true);
    var lastClone = track.children[total - 1].cloneNode(true);
    [firstClone, lastClone].forEach(function (clone) {
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('a[href], button').forEach(function (el) {
        el.setAttribute('tabindex', '-1');
      });
    });
    track.insertBefore(lastClone, track.firstChild);
    track.appendChild(firstClone);

    var index = 0; // 0-based REAL card index (track position = index + 1)
    var step = 0;
    var cardWidth = 0;
    var viewportWidth = 0;
    var jumpTimer = null;

    function realIndex() { return ((index % total) + total) % total; }

    function updateActive() {
      var kids = track.children;
      for (var i = 0; i < kids.length; i++) {
        kids[i].classList.toggle('is-active', i === index + 1);
      }
    }

    function updateDots() {
      var active = realIndex();
      dotsWrap.querySelectorAll('.group-dot').forEach(function (dot, i) {
        dot.classList.toggle('active', i === active);
      });
    }

    function render(animate) {
      if (!animate) { track.classList.add('no-transition'); }
      // Centering math: -(trackIndex * step) + (viewport - card) / 2
      var offset = -((index + 1) * step) + (viewportWidth - cardWidth) / 2;
      track.style.transform = 'translateX(' + offset + 'px)';
      if (!animate) {
        void track.offsetWidth; // force reflow so the jump is instant
        track.classList.remove('no-transition');
      }
      updateActive();
      updateDots();
    }

    function goTo(newIndex) {
      if (jumpTimer !== null) { return; } // ignore input while sliding onto a clone
      index = newIndex;
      render(true);
      if (index < 0 || index >= total) {
        // Landed on a clone: jump to the real card when the transition ends
        if (REDUCE_MOTION) {
          index = realIndex();
          render(false);
        } else {
          jumpTimer = setTimeout(function () {
            jumpTimer = null;
            index = realIndex();
            render(false);
          }, SLIDE_MS);
        }
      }
    }

    function measure() {
      var gap = parseFloat(window.getComputedStyle(track).gap) || 0;
      viewportWidth = viewport.offsetWidth;
      cardWidth = track.children[1].offsetWidth; // offsetWidth ignores the scale transform
      step = cardWidth + gap;
      render(false); // keep the active card centered on resize
    }

    if (prevBtn) { prevBtn.addEventListener('click', function () { goTo(index - 1); }); }
    if (nextBtn) { nextBtn.addEventListener('click', function () { goTo(index + 1); }); }

    // One dot per REAL card (clones not counted)
    (function renderDots() {
      var es = document.documentElement.lang === 'es';
      dotsWrap.innerHTML = '';
      for (var i = 0; i < total; i++) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'group-dot';
        dot.setAttribute('data-en-aria', 'Go to tour ' + (i + 1));
        dot.setAttribute('data-es-aria', 'Ir al tour ' + (i + 1));
        dot.setAttribute('aria-label', (es ? 'Ir al tour ' : 'Go to tour ') + (i + 1));
        (function (n) {
          dot.addEventListener('click', function () { goTo(n); });
        })(i);
        dotsWrap.appendChild(dot);
      }
    })();

    // Clicking a peeking side card centers it (acts as prev/next by side)
    Array.prototype.forEach.call(track.children, function (card, trackPos) {
      card.addEventListener('click', function (e) {
        if (card.classList.contains('is-active')) { return; } // active card: CTAs work normally
        e.preventDefault();
        goTo(trackPos - 1);
      });
    });

    // Touch swipe: one card per gesture, threshold ~40px
    var touchStartX = 0;
    viewport.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    viewport.addEventListener('touchend', function (e) {
      var deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) >= 40) { goTo(index + (deltaX < 0 ? 1 : -1)); }
    }, { passive: true });

    window.addEventListener('resize', measure);
    measure();
  });

  /* ---------- Scroll fade-in (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    // Fallback: show everything
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Scroll-driven page background ----------
     One observer with a center band (rootMargin -45% top/bottom): the
     section crossing the middle of the viewport wins and tints <body>
     via the --page-bg custom property. Sections without data-bg (dark
     or photo-covered) are never observed. */
  var bgSections = document.querySelectorAll('[data-bg]');

  if ('IntersectionObserver' in window && bgSections.length > 0) {
    var bgObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          document.body.style.setProperty('--page-bg', entry.target.getAttribute('data-bg'));
        }
      });
    }, { threshold: 0, rootMargin: '-45% 0px -45% 0px' });

    // Observe in DOM order: if two sections share the center band, the
    // lower one is delivered last and wins. The observer fires on load,
    // so the initial color always matches the visible section (default:
    // --page-bg sand from the CSS).
    bgSections.forEach(function (section) { bgObserver.observe(section); });
  }

  /* ---------- Hero video ----------
     The video loops in the hero background. Near the end it fades out
     softly and fades back in after the loop restarts, hiding the seam. */
  var heroVideo = document.getElementById('hero-video');
  var HERO_FADE = 1; // seconds of fade out (and fade in) around the loop point
  var fadeRaf = null;

  function startVideoFade() {
    if (fadeRaf !== null) { return; }
    (function tick() {
      if (heroVideo.paused) {
        heroVideo.style.opacity = '1';
        fadeRaf = null;
        return;
      }
      var d = heroVideo.duration;
      if (d > 0) {
        var t = heroVideo.currentTime;
        var op = 1;
        var out = d - t; // seconds left before the loop restarts
        if (out < HERO_FADE) { op = Math.min(op, Math.max(0, out / HERO_FADE)); }
        if (t < HERO_FADE) { op = Math.min(op, t / HERO_FADE); }
        heroVideo.style.opacity = op.toFixed(3);
      }
      fadeRaf = requestAnimationFrame(tick);
    })();
  }

  if (heroVideo) {
    heroVideo.addEventListener('play', startVideoFade);
    heroVideo.addEventListener('pause', function () {
      heroVideo.style.opacity = '1';
      if (fadeRaf !== null) { cancelAnimationFrame(fadeRaf); fadeRaf = null; }
    });
    // If autoplay is blocked the poster stays visible at full opacity
    heroVideo.style.opacity = '1';
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }
})();
