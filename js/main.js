/* ============================================
   SAMBO INTERNATIONAL - Main JavaScript
   Navigation, Mobile Menu, Scroll Effects
   ============================================ */

(function () {
  'use strict';

  // --- Header Scroll Effect ---
  const header = document.getElementById('header');
  let lastScroll = 0;

  function handleHeaderScroll() {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = currentScroll;
  }

  // --- Mobile Navigation Toggle ---
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');

  function isMobileNav() {
    return window.matchMedia('(max-width: 768px)').matches;
  }

  function closeMobileNav() {
    if (!navToggle || !nav) return;
    navToggle.classList.remove('active');
    nav.classList.remove('open');
    document.body.style.overflow = '';
    nav.querySelectorAll('.nav-item.open').forEach(function (item) {
      item.classList.remove('open');
    });
  }

  const groupwareLink = document.querySelector('.nav-link--groupware');
  const groupwareItem = groupwareLink ? groupwareLink.closest('.nav-item') : null;
  const headerBrand = document.querySelector('.header-brand');

  function placeGroupwareLink() {
    if (!groupwareLink || !groupwareItem || !headerBrand) return;

    if (isMobileNav()) {
      if (groupwareLink.parentElement !== headerBrand) {
        headerBrand.appendChild(groupwareLink);
      }
      groupwareItem.hidden = true;
    } else {
      if (groupwareLink.parentElement !== groupwareItem) {
        groupwareItem.appendChild(groupwareLink);
      }
      groupwareItem.hidden = false;
    }
  }

  function initMobileNav() {
    if (!navToggle || !nav) return;

    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      navToggle.classList.toggle('active');
      nav.classList.toggle('open');
      // Prevent body scroll when menu is open
      document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
      if (!nav.classList.contains('open')) {
        nav.querySelectorAll('.nav-item.open').forEach(function (item) {
          item.classList.remove('open');
        });
      }
    });

    // Close mobile menu when a destination link is clicked.
    // Parent items with a dropdown only expand/collapse on mobile.
    nav.querySelectorAll('.nav-link, .nav-dropdown a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (!isMobileNav()) return;
        if (link.classList.contains('nav-link') && link.parentElement.querySelector('.nav-dropdown')) {
          return;
        }
        closeMobileNav();
      });
    });

    // Toggle dropdown on mobile (tap to open/close)
    const navItems = nav.querySelectorAll('.nav-item');
    navItems.forEach(function (item) {
      const link = item.querySelector('.nav-link');
      if (link && item.querySelector('.nav-dropdown')) {
        link.addEventListener('click', function (e) {
          // On mobile, prevent default and toggle dropdown
          if (isMobileNav()) {
            e.preventDefault();
            // Close other open dropdowns
            navItems.forEach(function (other) {
              if (other !== item) other.classList.remove('open');
            });
            item.classList.toggle('open');
          }
        });
      }
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', function (e) {
      if (
        nav.classList.contains('open') &&
        !nav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        closeMobileNav();
      }
    });
  }

  // --- Scroll to Top Button ---
  const scrollTopBtn = document.getElementById('scrollTop');

  function initScrollTop() {
    if (!scrollTopBtn) return;

    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function handleScrollTop() {
    if (!scrollTopBtn) return;
    if (window.pageYOffset > 400) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }

  // --- Fade-in on Scroll (Intersection Observer) ---
  function initFadeIn() {
    const fadeElements = document.querySelectorAll('.fade-in');
    if (!fadeElements.length) return;

    // Fallback: if IntersectionObserver is not supported, show all
    if (!('IntersectionObserver' in window)) {
      fadeElements.forEach(function (el) {
        el.classList.add('visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    fadeElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  // --- Contact Form Handler ---
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();

      if (!name || !email || !message) {
        alert('필수 항목(이름, 이메일, 문의 내용)을 입력해 주세요.');
        return;
      }

      // Build mailto link
      const company = document.getElementById('company').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const subject = document.getElementById('subject').value.trim();

      const mailtoBody =
        '이름: ' + name + '\n' +
        (company ? '회사명: ' + company + '\n' : '') +
        '이메일: ' + email + '\n' +
        (phone ? '전화번호: ' + phone + '\n' : '') +
        (subject ? '문의 유형: ' + subject + '\n' : '') +
        '\n' +
        '문의 내용:\n' + message;

      const mailtoLink =
        'mailto:sales@sambointnl.com?subject=' +
        encodeURIComponent('[SAMBO INTERNATIONAL] ' + (subject || '문의') + ' - ' + name) +
        '&body=' + encodeURIComponent(mailtoBody);

      window.location.href = mailtoLink;
    });
  }

  // Phrase edges must match the visible SAMBO CI.
  // ci-logo.png is 912px wide; opaque content runs from x=14 through x=865.
  const CI_CONTENT_LEFT = 14 / 912;
  const CI_CONTENT_RIGHT = 866 / 912;

  function measurePhraseWidth(text) {
    const range = document.createRange();
    range.selectNodeContents(text);
    return range.getBoundingClientRect().width;
  }

  function fitDistributorPhrase(phrase, ci) {
    if (!phrase || !ci) return;

    const text = phrase.querySelector('strong') || phrase;
    const parent = phrase.parentElement;
    if (!parent) return;

    const ciRect = ci.getBoundingClientRect();
    if (ciRect.width < 1) return;

    const parentRect = parent.getBoundingClientRect();
    const contentLeft = ciRect.left + ciRect.width * CI_CONTENT_LEFT;
    const contentRight = ciRect.left + ciRect.width * CI_CONTENT_RIGHT;
    const targetWidth = contentRight - contentLeft;
    if (targetWidth < 1) return;

    phrase.style.marginLeft = (contentLeft - parentRect.left) + 'px';
    phrase.style.width = targetWidth + 'px';
    phrase.style.maxWidth = targetWidth + 'px';
    phrase.style.textAlign = 'left';
    phrase.style.paddingRight = '0px';
    phrase.style.fontSize = '';
    phrase.style.letterSpacing = '';

    const baseSize = parseFloat(window.getComputedStyle(phrase).fontSize);
    const baseSpacing = parseFloat(window.getComputedStyle(phrase).letterSpacing) || 0;
    let size = baseSize;
    phrase.style.fontSize = size + 'px';
    let width = measurePhraseWidth(text);

    if (width > 0) {
      size = baseSize * (targetWidth / width);
      phrase.style.fontSize = size + 'px';
      width = measurePhraseWidth(text);
    }

    // Keep the original tracking. Nudge font size until the phrase
    // width matches the CI, including after browser zoom.
    let guard = 0;
    while (Math.abs(width - targetWidth) > 0.25 && size > 6 && guard < 40) {
      size += (targetWidth - width) / Math.max(width, 1) * size;
      phrase.style.fontSize = size + 'px';
      width = measurePhraseWidth(text);
      guard += 1;
    }

    // Close a leftover subpixel gap without collapsing the letters.
    const gaps = Math.max(1, (text.textContent || '').trim().length - 1);
    let spacing = baseSpacing;
    guard = 0;
    while (Math.abs(width - targetWidth) > 0.2 && guard < 8) {
      spacing += (targetWidth - width) / gaps;
      phrase.style.letterSpacing = spacing + 'px';
      width = measurePhraseWidth(text);
      guard += 1;
    }

    const range = document.createRange();
    range.selectNodeContents(text);
    const textLeft = range.getBoundingClientRect().left;
    const shift = contentLeft - textLeft;
    if (Math.abs(shift) > 0.05) {
      const currentLeft = parseFloat(phrase.style.marginLeft) || 0;
      phrase.style.marginLeft = (currentLeft + shift) + 'px';
    }
  }

  function layoutLeft(el) {
    let x = 0;
    let node = el;
    while (node) {
      x += node.offsetLeft;
      node = node.offsetParent;
    }
    return x;
  }

  function alignHeaderGroupCi() {
    const logo = document.querySelector('.header-group-logo');
    const link = document.querySelector('.header-group-link');
    const inner = document.querySelector('.header-inner');
    const button = document.querySelector('.nav-link--groupware');
    if (!logo || !link || !inner || !logo.naturalWidth) return;

    const logoWidth = logo.offsetWidth;
    if (logoWidth < 1) return;

    // offsetLeft ignores the alignment transform, so repeated runs stay stable.
    // The last solid CI column ends at 414/417 of the image width.
    const paintedRight = layoutLeft(logo) + logoWidth * (414 / logo.naturalWidth);
    let targetRight;

    if (window.matchMedia('(max-width: 768px)').matches || !button) {
      const padRight = parseFloat(window.getComputedStyle(inner).paddingRight) || 0;
      targetRight = layoutLeft(inner) + inner.offsetWidth - padRight;
    } else {
      targetRight = layoutLeft(button) + button.offsetWidth;
    }

    const shift = targetRight - paintedRight;
    const current = new DOMMatrix(window.getComputedStyle(link).transform).m41;
    if (Math.abs(shift - current) < 0.05) return;
    link.style.transform = 'translateX(' + shift + 'px)';
  }

  function initHeaderGroupCiAlign() {
    const logo = document.querySelector('.header-group-logo');
    const button = document.querySelector('.nav-link--groupware');
    const run = function () {
      alignHeaderGroupCi();
    };

    const schedule = function () {
      run();
      requestAnimationFrame(function () {
        run();
        requestAnimationFrame(run);
      });
    };

    schedule();
    window.addEventListener('load', schedule);
    if (logo && !logo.complete) {
      logo.addEventListener('load', schedule);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule);
    }
    if (window.ResizeObserver) {
      if (logo) new ResizeObserver(schedule).observe(logo);
      if (button) new ResizeObserver(schedule).observe(button);
    }
    window.addEventListener('resize', schedule);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', schedule);
    }
  }

  function initDistributorFit() {
    const pairs = [
      [document.querySelector('.header .logo-sub'), document.querySelector('.header .logo img')],
      [document.querySelector('.logo-sub--footer'), document.querySelector('.footer-brand .logo img:not(.logo-group)')]
    ];

    const run = function () {
      pairs.forEach(function (pair) {
        fitDistributorPhrase(pair[0], pair[1]);
      });
    };

    run();
    pairs.forEach(function (pair) {
      const ci = pair[1];
      if (ci && !ci.complete) {
        ci.addEventListener('load', run);
      }
      if (window.ResizeObserver && ci) {
        new ResizeObserver(run).observe(ci);
      }
    });
    window.addEventListener('resize', run);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', run);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(run);
    }
  }

  // --- Initialize ---
  function init() {
    // Header scroll
    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll();

    // Scroll to top
    window.addEventListener('scroll', handleScrollTop, { passive: true });
    handleScrollTop();
    initScrollTop();

    // Mobile nav
    initMobileNav();
    placeGroupwareLink();
    window.addEventListener('resize', placeGroupwareLink);

    // Fade-in animations
    initFadeIn();

    // Contact form
    initContactForm();

    // Fit the header and footer distributor phrases to the CI width
    initDistributorFit();

    // Line the group CI visible right edge up with the groupware button
    initHeaderGroupCiAlign();

    // Set current year in footer
    const yearSpans = document.querySelectorAll('.footer-bottom span:first-child');
    const currentYear = new Date().getFullYear();
    yearSpans.forEach(function (span) {
      span.textContent = '© ' + currentYear + ' SAMBO INTERNATIONAL. All rights reserved.';
    });
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
