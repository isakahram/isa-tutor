/* ==========================================================================
   Исмаил Кахраманов — сайт репетитора
   Чистый JavaScript без зависимостей: работает и с file://, и на любом хостинге
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var config = window.SITE_CONFIG || {};
  var contacts = config.contacts || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('js-ready');

  function $(selector, ctx) {
    return (ctx || doc).querySelector(selector);
  }
  function $$(selector, ctx) {
    return Array.prototype.slice.call((ctx || doc).querySelectorAll(selector));
  }

  /* ------------------------------------------------------------------------
   * 0. Подстановка контактов из js/config.js
   * ------------------------------------------------------------------------ */
  function applyConfigContacts() {
    var profileBase = (contacts.profiProfileUrl || '').replace(/\/+$/, '');
    var reviewsUrl = profileBase ? profileBase + '/reviews/' : '';
    var map = [
      { match: /^https:\/\/t\.me\//, url: contacts.telegramUrl },
      { match: /^tel:/, url: contacts.phoneHref, text: contacts.phoneDisplay },
      { match: /^https:\/\/vk\.com\//, url: contacts.vkUrl },
      { match: /chosenProfileId=/, url: contacts.profiOrderUrl },
      { match: /^https:\/\/profi\.ru\/profile\/[^/]+\/reviews\/?$/, url: reviewsUrl },
      { match: /^https:\/\/profi\.ru\/profile\/[^/]+\/?$/, url: profileBase ? profileBase + '/' : '' }
    ];
    map.forEach(function (entry) {
      if (!entry.url) return;
      $$('a[href]').forEach(function (a) {
        var href = a.getAttribute('href') || '';
        if (!entry.match.test(href)) return;
        a.setAttribute('href', entry.url);
        if (entry.text && entry.match.source === '^tel:') {
          var strong = $('strong', a);
          if (strong) strong.textContent = entry.text;
          else if (a.classList.contains('modal-alt-link')) {
            a.innerHTML = a.innerHTML.replace(/\+7\s*\(\d{3}\)[\d\s-]+/, entry.text);
          }
        }
      });
    });

    // Абсолютный адрес для соцсетей и canonical, когда указан свой домен
    var siteUrl = String(config.siteUrl || '').replace(/\/+$/, '');
    if (/^https?:\/\//i.test(siteUrl)) {
      var ogImage = $('meta[property="og:image"]');
      if (ogImage) ogImage.setAttribute('content', siteUrl + '/assets/img/og-cover.jpg');
      var ogUrl = $('meta[property="og:url"]');
      if (!ogUrl) {
        ogUrl = doc.createElement('meta');
        ogUrl.setAttribute('property', 'og:url');
        doc.head.appendChild(ogUrl);
      }
      ogUrl.setAttribute('content', siteUrl + '/');
      var canonical = $('link[rel="canonical"]');
      if (!canonical) {
        canonical = doc.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        doc.head.appendChild(canonical);
      }
      canonical.setAttribute('href', siteUrl + '/');
    }
  }
  applyConfigContacts();

  var yearEl = $('#current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
   * 1. Toast-уведомления
   * ------------------------------------------------------------------------ */
  var toastEl = $('#toast');
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 3600);
  }

  /* ------------------------------------------------------------------------
   * 2. Шапка, мобильное меню и подсветка активного раздела
   * ------------------------------------------------------------------------ */
  var header = $('#site-header');
  var nav = $('#main-nav');
  var navToggle = $('#nav-toggle');

  function onScrollHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    updateMobileCta();
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  function closeMobileNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Открыть меню');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    $$('a', nav).forEach(function (link) {
      link.addEventListener('click', closeMobileNav);
    });
    doc.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && header && !header.contains(e.target)) {
        closeMobileNav();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1060) closeMobileNav();
    });
  }

  var navLinks = $$('.main-nav a[href^="#"]');
  if ('IntersectionObserver' in window && navLinks.length) {
    var sectionSpy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
    );
    navLinks.forEach(function (link) {
      var sec = $(link.getAttribute('href'));
      if (sec) sectionSpy.observe(sec);
    });
  }

  /* ------------------------------------------------------------------------
   * 3. Плавное появление блоков и анимация цифр
   * ------------------------------------------------------------------------ */
  var revealEls = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  var counters = $$('.counter[data-target]');
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }
    var start = null;
    var duration = 850;
    el.textContent = '0';
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var counterObs = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { counterObs.observe(el); });
  }

  /* ------------------------------------------------------------------------
   * 4. Просмотр страниц PDF-конспекта
   * ------------------------------------------------------------------------ */
  var pdfState = { page: 1, total: 5 };
  var pdfImg = $('#pdf-page-img');
  var pdfPreviewBtn = $('#pdf-preview-btn');
  var pdfPrev = $('#pdf-prev');
  var pdfNext = $('#pdf-next');
  var pdfDots = $$('.pdf-dot');

  function setPdfPage(n) {
    if (!pdfImg) return;
    pdfState.page = Math.max(1, Math.min(pdfState.total, n));
    var src = 'assets/img/konspekt/page-' + pdfState.page + '.webp';
    var caption = 'Конспект «Подобие треугольников» — страница ' + pdfState.page + ' из ' + pdfState.total;
    pdfImg.src = src;
    pdfImg.alt = 'Конспект по занятию «Подобие треугольников», страница ' + pdfState.page + ' из ' + pdfState.total;
    if (pdfPreviewBtn) {
      pdfPreviewBtn.setAttribute('data-lightbox', src);
      pdfPreviewBtn.setAttribute('data-caption', caption);
    }
    if (pdfPrev) pdfPrev.disabled = pdfState.page === 1;
    if (pdfNext) pdfNext.disabled = pdfState.page === pdfState.total;
    pdfDots.forEach(function (dot) {
      var active = parseInt(dot.getAttribute('data-page'), 10) === pdfState.page;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
    if (pdfState.page < pdfState.total) {
      var pre = new Image();
      pre.src = 'assets/img/konspekt/page-' + (pdfState.page + 1) + '.webp';
    }
  }
  if (pdfPrev) pdfPrev.addEventListener('click', function () { setPdfPage(pdfState.page - 1); });
  if (pdfNext) pdfNext.addEventListener('click', function () { setPdfPage(pdfState.page + 1); });
  pdfDots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      setPdfPage(parseInt(dot.getAttribute('data-page'), 10));
    });
  });

  /* ------------------------------------------------------------------------
   * 5. Вкладки отзывов и фильтр скриншотов
   * ------------------------------------------------------------------------ */
  var reviewTabs = $$('.reviews-tab');
  function activateReviewTab(tab) {
    reviewTabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      var panel = $('#' + t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
  }
  reviewTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () { activateReviewTab(tab); });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var nextIdx = e.key === 'ArrowRight'
        ? (idx + 1) % reviewTabs.length
        : (idx - 1 + reviewTabs.length) % reviewTabs.length;
      reviewTabs[nextIdx].focus();
      activateReviewTab(reviewTabs[nextIdx]);
    });
  });

  var filterChips = $$('.filter-chips .chip');
  var screenCards = $$('#screens-grid .screen-card');
  filterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var filter = chip.getAttribute('data-filter');
      filterChips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
      screenCards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.hidden = !show;
      });
    });
  });

  /* ------------------------------------------------------------------------
   * 6. Управление фокусом и блокировкой прокрутки для диалогов
   * ------------------------------------------------------------------------ */
  function syncBodyLock() {
    var anyOpen =
      ($('#booking-modal') && !$('#booking-modal').hidden) ||
      ($('#lightbox') && !$('#lightbox').hidden);
    doc.body.classList.toggle('is-locked', Boolean(anyOpen));
    updateMobileCta();
  }

  function trapFocus(container, e) {
    if (e.key !== 'Tab') return;
    var focusables = $$(
      'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(function (el) {
      return el.offsetParent !== null || el === doc.activeElement;
    });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && doc.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && doc.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
   * 7. Лайтбокс (отчёт, конспект, скриншоты результатов)
   * ------------------------------------------------------------------------ */
  var lightbox = $('#lightbox');
  var lbImg = $('#lightbox-img');
  var lbCaption = $('#lightbox-caption');
  var lbCounter = $('#lightbox-counter');
  var lbPrev = $('#lightbox-prev');
  var lbNext = $('#lightbox-next');
  var lbItems = [];
  var lbIndex = 0;
  var lbReturnFocus = null;
  var touchStartX = 0;

  function renderLightbox() {
    if (!lbItems.length || !lbImg) return;
    var item = lbItems[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = item.caption || 'Увеличенное изображение';
    lbCaption.textContent = item.caption || '';
    var multiple = lbItems.length > 1;
    lbPrev.hidden = !multiple;
    lbNext.hidden = !multiple;
    lbCounter.textContent = multiple ? (lbIndex + 1) + ' / ' + lbItems.length : '';
  }

  function stepLightbox(dir) {
    if (lbItems.length < 2) return;
    lbIndex = (lbIndex + dir + lbItems.length) % lbItems.length;
    renderLightbox();
  }

  function openLightbox(trigger) {
    if (!lightbox) return;
    var gallery = trigger.getAttribute('data-gallery');
    if (gallery) {
      lbItems = $$('[data-gallery="' + gallery + '"]')
        .filter(function (el) { return !el.hidden && el.offsetParent !== null; })
        .map(function (el) {
          return {
            src: el.getAttribute('data-lightbox'),
            caption: el.getAttribute('data-caption') || ''
          };
        });
      lbIndex = Math.max(
        0,
        lbItems.findIndex(function (it) {
          return it.src === trigger.getAttribute('data-lightbox');
        })
      );
    } else {
      lbItems = [{
        src: trigger.getAttribute('data-lightbox'),
        caption: trigger.getAttribute('data-caption') || ''
      }];
      lbIndex = 0;
    }
    lbReturnFocus = trigger;
    renderLightbox();
    lightbox.hidden = false;
    syncBodyLock();
    var closeBtn = $('.lightbox-close', lightbox);
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lbImg) lbImg.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E";
    syncBodyLock();
    if (lbReturnFocus && typeof lbReturnFocus.focus === 'function') {
      lbReturnFocus.focus();
    }
  }

  doc.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-lightbox]');
    if (trigger) {
      e.preventDefault();
      openLightbox(trigger);
      return;
    }
    if (e.target.closest('[data-close-lightbox]')) {
      closeLightbox();
    }
  });

  if (lbPrev) lbPrev.addEventListener('click', function () { stepLightbox(-1); });
  if (lbNext) lbNext.addEventListener('click', function () { stepLightbox(1); });

  if (lightbox) {
    lightbox.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (!touchStartX) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) stepLightbox(dx > 0 ? -1 : 1);
      touchStartX = 0;
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
   * 8. Модальное окно записи
   * ------------------------------------------------------------------------ */
  var modal = $('#booking-modal');
  var modalReturnFocus = null;
  var modalSubjectInput = modal ? $('input[name="subject"]', modal) : null;
  var modalChips = $$('#modal-subject-chips .chip');

  function selectModalSubject(value) {
    if (!modalSubjectInput) return;
    var normalized = value || '';
    var match = modalChips.filter(function (c) { return c.getAttribute('data-value') === normalized; })[0];
    if (!match) {
      if (/матем/i.test(normalized)) match = modalChips[0];
      else if (/информ/i.test(normalized)) match = modalChips[1];
      else if (/python|программ/i.test(normalized)) match = modalChips[2];
      else match = modalChips[modalChips.length - 1];
    }
    modalChips.forEach(function (c) { c.classList.toggle('is-active', c === match); });
    modalSubjectInput.value = match ? match.getAttribute('data-value') : 'Математика';
  }

  function openBookingModal(trigger) {
    if (!modal) return;
    modalReturnFocus = trigger || doc.activeElement;
    selectModalSubject(trigger ? trigger.getAttribute('data-subject') : '');
    var feedback = $('#modal-feedback');
    if (feedback) {
      feedback.textContent = '';
      feedback.classList.remove('is-success', 'is-manual');
    }
    var mForm = $('#modal-lead-form');
    if (mForm) clearManualBox(mForm);
    modal.hidden = false;
    closeMobileNav();
    syncBodyLock();
    var firstInput = $('input[name="name"]', modal);
    if (firstInput && window.innerWidth > 680) firstInput.focus();
    else {
      var closeBtn = $('.modal-close', modal);
      if (closeBtn) closeBtn.focus();
    }
  }

  function closeBookingModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    syncBodyLock();
    if (modalReturnFocus && typeof modalReturnFocus.focus === 'function') {
      modalReturnFocus.focus();
    }
  }

  doc.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open-booking]');
    if (opener) {
      e.preventDefault();
      openBookingModal(opener);
      return;
    }
    if (e.target.closest('[data-close-modal]')) {
      closeBookingModal();
    }
  });

  modalChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      selectModalSubject(chip.getAttribute('data-value'));
    });
  });

  doc.addEventListener('keydown', function (e) {
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else trapFocus(lightbox, e);
      return;
    }
    if (modal && !modal.hidden) {
      if (e.key === 'Escape') closeBookingModal();
      else trapFocus(modal, e);
      return;
    }
    if (e.key === 'Escape') closeMobileNav();
  });

  /* ------------------------------------------------------------------------
   * 9. FAQ-аккордеон
   * ------------------------------------------------------------------------ */
  $$('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ------------------------------------------------------------------------
   * 10. Формы заявки: копирование текста + переход в Telegram
   * ------------------------------------------------------------------------ */
  function buildLeadMessage(form) {
    var data = new FormData(form);
    var name = String(data.get('name') || '').trim();
    var subject = String(data.get('subject') || '').trim();
    var goal = String(data.get('goal') || '').trim();

    var lines = ['Здравствуйте, Исмаил! Хочу записаться на бесплатный пробный урок.'];
    if (name) lines.push('Имя: ' + name);
    if (subject) lines.push('Предмет: ' + subject);
    if (goal) lines.push('Класс / цель: ' + goal);
    return lines.join('\n');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try {
        ok = doc.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      doc.body.removeChild(ta);
      if (ok) resolve();
      else reject(new Error('copy_failed'));
    });
  }

  function setFeedback(el, message, isManual) {
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-success', !isManual);
    el.classList.toggle('is-manual', Boolean(isManual));
  }

  function clearManualBox(form) {
    var old = $('.lead-manual-text', form);
    if (old) old.remove();
  }

  function showManualCopyBox(form, text) {
    clearManualBox(form);
    var ta = doc.createElement('textarea');
    ta.className = 'lead-manual-text';
    ta.readOnly = true;
    ta.value = text;
    ta.setAttribute('aria-label', 'Текст заявки для ручного копирования');
    ta.addEventListener('focus', function () { ta.select(); });
    ta.addEventListener('click', function () { ta.select(); });
    form.appendChild(ta);
    ta.focus();
    ta.select();
  }

  function handleLeadSubmit(form, feedbackEl) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = buildLeadMessage(form);
      var tgUrl = contacts.telegramUrl || 'https://t.me/isatutor';

      // Открываем Telegram синхронно внутри обработчика, чтобы браузер не заблокировал вкладку
      var win = window.open(tgUrl, '_blank');
      if (win) {
        try { win.opener = null; } catch (err) { /* noop */ }
      }

      copyText(text).then(
        function () {
          clearManualBox(form);
          setFeedback(
            feedbackEl,
            'Готово! Текст заявки скопирован. В открывшемся чате @isatutor просто вставьте сообщение и нажмите «Отправить».'
          );
          showToast('Текст заявки скопирован — вставьте его в Telegram');
        },
        function () {
          setFeedback(
            feedbackEl,
            'Telegram @isatutor открыт. Выделите текст ниже и скопируйте его вручную (Ctrl+C или удерживайте палец на тексте):',
            true
          );
          showManualCopyBox(form, text);
        }
      );

      if (!win) {
        window.location.href = tgUrl;
      }
    });
  }

  var leadForm = $('#lead-form');
  if (leadForm) handleLeadSubmit(leadForm, $('#lead-feedback'));
  var modalForm = $('#modal-lead-form');
  if (modalForm) handleLeadSubmit(modalForm, $('#modal-feedback'));

  var copyLeadBtn = $('#copy-lead-btn');
  if (copyLeadBtn && leadForm) {
    copyLeadBtn.addEventListener('click', function () {
      var text = buildLeadMessage(leadForm);
      copyText(text).then(
        function () {
          clearManualBox(leadForm);
          setFeedback($('#lead-feedback'), 'Готово! Заявка скопирована в буфер обмена — отправьте её в Telegram @isatutor, ВКонтакте или продиктуйте по телефону.');
          showToast('Текст заявки скопирован');
        },
        function () {
          setFeedback($('#lead-feedback'), 'Выделите текст ниже и скопируйте его (Ctrl+C):', true);
          showManualCopyBox(leadForm, text);
        }
      );
    });
  }

  /* ------------------------------------------------------------------------
   * 11. Плавающая мобильная панель записи
   * ------------------------------------------------------------------------ */
  var mobileCta = $('#mobile-cta');
  var contactSection = $('#contact');
  var footerEl = $('.site-footer');
  var contactVisible = false;
  var footerVisible = false;

  if ('IntersectionObserver' in window) {
    var bottomObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === contactSection) contactVisible = entry.isIntersecting;
          if (entry.target === footerEl) footerVisible = entry.isIntersecting;
        });
        updateMobileCta();
      },
      { threshold: 0 }
    );
    if (contactSection) bottomObs.observe(contactSection);
    if (footerEl) bottomObs.observe(footerEl);
  }

  function updateMobileCta() {
    if (!mobileCta) return;
    var dialogOpen =
      (modal && !modal.hidden) ||
      (lightbox && !lightbox.hidden);
    var hide = contactVisible || footerVisible || dialogOpen || window.scrollY < 320;
    mobileCta.classList.toggle('is-hidden', hide);
  }
  updateMobileCta();
  onScrollHeader();

  /* ------------------------------------------------------------------------
   * 11б. События для аналитики (работают автоматически, если подключить Метрику)
   * ------------------------------------------------------------------------ */
  var ymId = Number(config.ymCounterId) || 0;

  if (ymId > 0) {
    // Официальный счётчик Яндекс Метрики (загружается только если указан номер)
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      for (var j = 0; j < doc.scripts.length; j++) {
        if (doc.scripts[j].src === r) return;
      }
      k = e.createElement(t);
      a = e.getElementsByTagName(t)[0];
      k.async = 1;
      k.src = r;
      a.parentNode.insertBefore(k, a);
    })(window, doc, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');

    window.ym(ymId, 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
    });
  }

  function trackGoal(goal) {
    try {
      if (ymId > 0 && typeof window.ym === 'function') {
        window.ym(ymId, 'reachGoal', goal);
      }
      if (window.dataLayer && Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: 'lead_action', action: goal });
      }
    } catch (err) { /* аналитика не должна мешать работе сайта */ }
  }

  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^https:\/\/t\.me\//.test(href)) trackGoal('telegram_click');
    else if (/^tel:/.test(href)) trackGoal('phone_click');
    else if (/^https:\/\/vk\.com\//.test(href)) trackGoal('vk_click');
    else if (/chosenProfileId=/.test(href)) trackGoal('profi_order_click');
    else if (/^https:\/\/profi\.ru\//.test(href)) trackGoal('profi_profile_click');
    else if (a.hasAttribute('download') && /\.pdf$/i.test(href)) trackGoal('pdf_download');
    else if (/\.pdf$/i.test(href)) trackGoal('pdf_open');
  });

  doc.addEventListener('submit', function (e) {
    if (e.target && e.target.matches('#lead-form, #modal-lead-form')) {
      trackGoal('lead_telegram_submit');
    }
  });

  /* ------------------------------------------------------------------------
   * 12. Официальные виджеты Профи.ру (210x190 и 300x100)
   * ------------------------------------------------------------------------
   * Поддерживает:
   *  а) profi.widgetId = 'xxxx...' — один ID для обоих размеров;
   *  б) profi.snippets.size210x190 / size300x100 — полный HTML-код из кабинета.
   * Если ID не задан или скрипт заблокирован/недоступен — остаётся аккуратная
   * карточка-заглушка со ссылкой на профиль (без пустых рамок на сайте).
   * ------------------------------------------------------------------------ */
  (function initProfiWidgets() {
    var profi = config.profi || {};
    var slots = $$('[data-profi-widget]');
    if (!slots.length) return;

    var hasSnippet = slots.some(function (slot) {
      var size = slot.getAttribute('data-profi-widget') === '210x190' ? 'size210x190' : 'size300x100';
      return profi.snippets && typeof profi.snippets[size] === 'string' && profi.snippets[size].trim().length > 0;
    });
    var widgetId = typeof profi.widgetId === 'string' ? profi.widgetId.trim() : '';

    if (!widgetId && !hasSnippet) return;

    var mounted = false;

    function createOfficialFrame(id, type, emitEvents) {
      // Точно повторяет официальный https://profi.ru/jqs/widget/widget.js:
      // iframe на /backoffice/widget.php?id=...&type=... с теми же размерами и стилями.
      // Это надёжнее ленивой подгрузки самого widget.js: его объект замкнут внутри IIFE
      // и он инициализируется только по DOMContentLoaded.
      var size = type === '210x190' ? ['210px', '190px'] : ['300px', '100px'];
      var frame = doc.createElement('iframe');
      frame.src =
        'https://profi.ru/backoffice/widget.php?id=' + encodeURIComponent(id) +
        '&type=' + encodeURIComponent(type) +
        (emitEvents ? '&emit_events=1' : '');
      frame.style.boxShadow = '0 2px 8px rgba(8, 13, 74, 0.16)';
      frame.style.borderRadius = '4px';
      frame.style.border = '0';
      frame.style.display = 'block';
      frame.style.maxWidth = '100%';
      frame.width = size[0].replace('px', '');
      frame.height = size[1].replace('px', '');
      frame.style.width = size[0];
      frame.style.height = size[1];
      frame.setAttribute('frameborder', '0');
      frame.setAttribute('scrolling', 'no');
      frame.setAttribute('loading', 'lazy');
      frame.setAttribute('title', 'Официальный виджет профиля Исмаила Кахраманова на Профи.ру');
      return frame;
    }

    function mountWidgets() {
      if (mounted) return;
      mounted = true;

      slots.forEach(function (slot) {
        var type = slot.getAttribute('data-profi-widget') === '210x190' ? '210x190' : '300x100';
        var key = type === '210x190' ? 'size210x190' : 'size300x100';
        var snippet = profi.snippets && profi.snippets[key] ? profi.snippets[key].trim() : '';

        var idFromSnippet = '';
        if (snippet) {
          var m = snippet.match(/data-id=["']([^"']+)["']/i);
          if (m) idFromSnippet = m[1];
        }
        var finalId = idFromSnippet || widgetId;
        if (!finalId) return;

        var emitEvents = /data-emit-events=["']1["']/.test(snippet);
        var node = doc.createElement('div');
        node.className = 'profi-widget';
        node.setAttribute('data-id', finalId);
        node.setAttribute('data-type', type);
        node.appendChild(createOfficialFrame(finalId, type, emitEvents));

        slot.innerHTML = '';
        slot.appendChild(node);
      });
    }

    if ('IntersectionObserver' in window) {
      var widgetObs = new IntersectionObserver(
        function (entries, obs) {
          if (entries.some(function (en) { return en.isIntersecting; })) {
            obs.disconnect();
            mountWidgets();
          }
        },
        { rootMargin: '250px 0px' }
      );
      slots.forEach(function (slot) { widgetObs.observe(slot); });
    } else {
      mountWidgets();
    }
  })();
})();
