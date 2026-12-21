/**
 * Sorath Dining — Core UI Interactions
 * - Sticky Warm Acrylic navbar scroll state
 * - Section-wise IntersectionObserver reveals (respects prefers-reduced-motion)
 * - 3D Heritage Flip Cards (click, tap & keyboard accessible)
 * - Interactive Rustic-to-Renovated Before/After slider
 * - Live Split-Shift Open/Closed status badge (IST)
 * - Smooth anchor focus handling
 */
(function (window, document) {
  'use strict';

  function initNavbarScroll() {
    var nav = document.querySelector('.navbar-acrylic');
    if (!nav) return;

    function onScroll() {
      if (window.scrollY > 18) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initScrollReveals() {
    var nodes = document.querySelectorAll('.reveal');
    if (!nodes.length) return;

    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].classList.add('is-visible');
      }
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    nodes.forEach(function (el) {
      observer.observe(el);
    });
  }

  function observeNewReveals(container) {
    if (!container) return;
    var nodes = container.querySelectorAll('.reveal:not(.is-visible)');
    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      nodes.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var obs = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    nodes.forEach(function (el) { obs.observe(el); });
  }

  function initFlipCards() {
    var cards = document.querySelectorAll('.flip-card');
    cards.forEach(function (card) {
      if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
      if (!card.hasAttribute('role')) card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', 'false');

      function toggleFlip() {
        var flipped = card.classList.toggle('is-flipped');
        card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      }

      card.addEventListener('click', toggleFlip);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFlip();
        }
      });
    });
  }

  function initBeforeAfterSlider() {
    var sliders = document.querySelectorAll('.ba-slider');
    sliders.forEach(function (slider) {
      var afterWrap = slider.querySelector('.ba-after-wrap');
      var divider = slider.querySelector('.ba-divider');
      var handle = slider.querySelector('.ba-handle');
      var range = slider.querySelector('.ba-range');

      if (!afterWrap || !divider || !handle || !range) return;

      function updatePosition(percent) {
        var clamped = Math.max(2, Math.min(98, Number(percent) || 50));
        afterWrap.style.clipPath = 'inset(0 0 0 ' + clamped + '%)';
        divider.style.left = clamped + '%';
        handle.style.left = clamped + '%';
        if (range.value !== String(clamped)) {
          range.value = String(clamped);
        }
      }

      updatePosition(range.value || 50);

      range.addEventListener('input', function () {
        updatePosition(range.value);
      });
      range.addEventListener('change', function () {
        updatePosition(range.value);
      });
    });
  }

  /**
   * Computes Sorath Dining's live split-shift status in IST (Asia/Kolkata):
   * Lunch:  11:00 – 15:00
   * Dinner: 19:00 – 23:00
   */
  function getSplitShiftStatus() {
    var now = new Date();
    var istMinutes;
    try {
      var formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      var parts = formatter.format(now).split(':');
      istMinutes = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    } catch (e) {
      istMinutes = now.getHours() * 60 + now.getMinutes();
    }

    var lunchStart = 11 * 60;
    var lunchEnd = 15 * 60;
    var dinnerStart = 19 * 60;
    var dinnerEnd = 23 * 60;

    if (istMinutes >= lunchStart && istMinutes < lunchEnd) {
      return { open: true, label: 'Open Now · Lunch until 3 PM', short: 'Open · Lunch' };
    }
    if (istMinutes >= dinnerStart && istMinutes < dinnerEnd) {
      return { open: true, label: 'Open Now · Dinner until 11 PM', short: 'Open · Dinner' };
    }
    if (istMinutes < lunchStart) {
      return { open: false, label: 'Opens for Lunch at 11:00 AM', short: 'Lunch 11 AM' };
    }
    if (istMinutes >= lunchEnd && istMinutes < dinnerStart) {
      return { open: false, label: 'Between Shifts · Dinner at 7 PM', short: 'Dinner 7 PM' };
    }
    return { open: false, label: 'Closed · Opens 11:00 AM Tomorrow', short: 'Opens 11 AM' };
  }

  function initLiveShiftBadges() {
    var badges = document.querySelectorAll('[data-live-status]');
    if (!badges.length) return;
    var status = getSplitShiftStatus();
    badges.forEach(function (el) {
      var mode = el.getAttribute('data-live-status');
      var dot = el.querySelector('.status-dot');
      var text = el.querySelector('.status-text');
      if (dot) {
        dot.classList.toggle('open', status.open);
        dot.classList.toggle('closed', !status.open);
      }
      if (text) {
        text.textContent = mode === 'short' ? status.short : status.label;
      }
    });
  }

  function initYearStamp() {
    var nodes = document.querySelectorAll('[data-current-year]');
    var y = new Date().getFullYear();
    nodes.forEach(function (n) { n.textContent = String(y); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavbarScroll();
    initScrollReveals();
    initFlipCards();
    initBeforeAfterSlider();
    initLiveShiftBadges();
    initYearStamp();
  });

  window.SorathApp = {
    observeNewReveals: observeNewReveals,
    getSplitShiftStatus: getSplitShiftStatus,
    initBeforeAfterSlider: initBeforeAfterSlider,
    initScrollReveals: initScrollReveals,
    initFlipCards: initFlipCards,
    initLiveStatus: initLiveShiftBadges,
    initNavbarScroll: initNavbarScroll
  };
})(window, document);
