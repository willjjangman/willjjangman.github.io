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

  // Footer phrase must end on the visible right edge of the SAMBO CI.
  // ci-logo.png is 912px wide; opaque content runs from x=14 through x=865.
  const FOOTER_CI_CONTENT_LEFT = 14 / 912;
  const FOOTER_CI_CONTENT_RIGHT = 866 / 912;

  function measurePhraseWidth(text) {
    const range = document.createRange();
    range.selectNodeContents(text);
    return range.getBoundingClientRect().width;
  }

  function fitFooterDistributorPhrase() {
    const phrase = document.querySelector('.logo-sub--footer');
    if (!phrase) return;

    const brand = phrase.closest('.footer-brand');
    const ci = brand && brand.querySelector('.logo img:not(.logo-group)');
    const text = phrase.querySelector('strong') || phrase;
    if (!brand || !ci) return;

    const ciRect = ci.getBoundingClientRect();
    if (ciRect.width < 1) return;

    const brandRect = brand.getBoundingClientRect();
    const contentLeft = ciRect.left + ciRect.width * FOOTER_CI_CONTENT_LEFT;
    const contentRight = ciRect.left + ciRect.width * FOOTER_CI_CONTENT_RIGHT;
    const targetWidth = contentRight - contentLeft;
    if (targetWidth < 1) return;

    phrase.style.marginLeft = Math.max(0, contentLeft - brandRect.left) + 'px';
    phrase.style.width = targetWidth + 'px';
    phrase.style.textAlign = 'right';
    phrase.style.fontSize = '';
    phrase.style.letterSpacing = '';

    const baseSize = parseFloat(window.getComputedStyle(phrase).fontSize);
    let size = baseSize;
    phrase.style.fontSize = size + 'px';
    let width = measurePhraseWidth(text);

    if (width > targetWidth && width > 0) {
      size = baseSize * (targetWidth / width);
      phrase.style.fontSize = size + 'px';
      width = measurePhraseWidth(text);
    }

    let guard = 0;
    while (width > targetWidth + 0.15 && size > 6 && guard < 40) {
      size -= 0.05;
      phrase.style.fontSize = size + 'px';
      width = measurePhraseWidth(text);
      guard += 1;
    }

    // Keep the natural letter spacing. Right-align the phrase so its
    // right edge sits on the CI right edge even when the text is shorter.
    const range = document.createRange();
    range.selectNodeContents(text);
    const textRight = range.getBoundingClientRect().right;
    const shift = contentRight - textRight;
    if (Math.abs(shift) > 0.05) {
      const currentLeft = parseFloat(phrase.style.marginLeft) || 0;
      phrase.style.marginLeft = (currentLeft + shift) + 'px';
    }
  }

  function initFooterDistributorFit() {
    const phrase = document.querySelector('.logo-sub--footer');
    if (!phrase) return;

    const ci = document.querySelector('.footer-brand .logo img:not(.logo-group)');
    const run = function () {
      fitFooterDistributorPhrase();
    };

    run();
    if (ci && !ci.complete) {
      ci.addEventListener('load', run);
    }
    window.addEventListener('resize', run);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(run);
    }
    if (window.ResizeObserver && ci) {
      new ResizeObserver(run).observe(ci);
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

    // Fade-in animations
    initFadeIn();

    // Contact form
    initContactForm();

    // Fit the footer distributor phrase to the CI width
    initFooterDistributorFit();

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
