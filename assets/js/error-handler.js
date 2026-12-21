/**
 * Sorath Dining — Global Error Handler & Image 404 Fallback
 * Loaded on EVERY page before store.js and app.js.
 *
 * Guarantees:
 * 1. Capture-phase `error` listener catches ANY failing <img> (static or dynamic).
 *    Swaps src to an offline inline SVG Data URI featuring Sorath's geometric
 *    diamond-grid emblem in terracotta/parchment palette, marks
 *    `data-fallback-applied="true"`, and injects a subtle "Switched to default" badge.
 * 2. Global JS error & unhandled promise rejection listeners render a clean
 *    Warm Fluent toast banner without breaking the UI.
 * 3. Safe fetch helper with graceful try/catch fallback support.
 */
(function (window, document) {
  'use strict';

  /**
   * Builds a guaranteed-offline inline SVG Data URI styled in Sorath's
   * warm parchment/terracotta/brass palette with the diamond-grid emblem.
   */
  function createFallbackSvgDataUri(label) {
    var safeLabel = String(label || 'Sorath Dining · Airport Circle')
      .replace(/[<>&"']/g, '')
      .slice(0, 38);

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520">' +
        '<defs>' +
          '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#FAF6F0"/>' +
            '<stop offset="55%" stop-color="#F1E5D2"/>' +
            '<stop offset="100%" stop-color="#E4CEB2"/>' +
          '</linearGradient>' +
          '<linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#C69B4B"/>' +
            '<stop offset="100%" stop-color="#B84A27"/>' +
          '</linearGradient>' +
          '<pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">' +
            '<path d="M24 2 L46 24 L24 46 L2 24 Z" fill="none" stroke="#B84A27" stroke-opacity="0.10" stroke-width="1"/>' +
          '</pattern>' +
        '</defs>' +
        '<rect width="800" height="520" fill="url(#bg)"/>' +
        '<rect width="800" height="520" fill="url(#grid)"/>' +
        '<rect x="26" y="26" width="748" height="468" rx="18" fill="none" stroke="#C69B4B" stroke-opacity="0.45" stroke-width="2"/>' +
        '<g transform="translate(400, 215)">' +
          '<polygon points="0,-78 78,0 0,78 -78,0" fill="#2B211B" fill-opacity="0.06" stroke="url(#accent)" stroke-width="3"/>' +
          '<polygon points="0,-52 52,0 0,52 -52,0" fill="none" stroke="#B84A27" stroke-width="2.5"/>' +
          '<line x1="-52" y1="0" x2="52" y2="0" stroke="#C69B4B" stroke-width="1.8" stroke-opacity="0.8"/>' +
          '<line x1="0" y1="-52" x2="0" y2="52" stroke="#C69B4B" stroke-width="1.8" stroke-opacity="0.8"/>' +
          '<polygon points="0,-24 24,0 0,24 -24,0" fill="url(#accent)"/>' +
          '<circle cx="0" cy="0" r="6" fill="#FAF6F0"/>' +
        '</g>' +
        '<text x="400" y="346" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="30" font-weight="800" letter-spacing="8" fill="#2B211B">SORATH</text>' +
        '<text x="400" y="378" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="16" fill="#B84A27">Tradition, served better.</text>' +
        '<text x="400" y="420" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="13" font-weight="600" fill="#625247">' + safeLabel + '</text>' +
      '</svg>';

    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  /**
   * Injects the visible "Switched to default" corner pill without breaking layout.
   */
  function attachFallbackBadge(img) {
    if (!img || !img.parentElement) return;
    var host = img.parentElement;

    // Avoid duplicating badges inside the same host for the same image
    if (host.querySelector('.badge-fallback')) {
      return;
    }

    var computedPos = window.getComputedStyle(host).position;
    if (computedPos === 'static') {
      host.classList.add('img-fallback-host');
    }

    var badge = document.createElement('span');
    badge.className = 'badge-fallback';
    badge.textContent = 'Switched to default';
    badge.setAttribute('title', 'Original image could not be loaded — displaying offline Sorath default.');
    badge.setAttribute('aria-label', 'Image switched to default placeholder');
    host.appendChild(badge);
  }

  /**
   * Applies the safe inline SVG Data URI fallback to an <img> element once.
   */
  function applyImageFallback(img) {
    if (!img || img.tagName !== 'IMG') return;
    if (img.dataset.fallbackApplied === 'true') return;

    var originalSrc = img.getAttribute('src') || 'image';
    img.dataset.fallbackApplied = 'true';
    img.dataset.originalSrc = originalSrc;
    img.setAttribute('title', 'Switched to default');
    img.src = createFallbackSvgDataUri(img.getAttribute('alt') || 'Sorath Dining · Airport Circle');
    attachFallbackBadge(img);

    if (window.console && console.warn) {
      console.warn('[SorathError] Image failed, switched to default:', originalSrc);
    }
  }

  // Global CAPTURE-phase error listener (catches image load errors which do not bubble)
  document.addEventListener(
    'error',
    function (event) {
      var target = event.target;
      if (target && target.tagName === 'IMG') {
        applyImageFallback(target);
      }
    },
    true
  );

  // Sweep images that may have already failed before script attached
  document.addEventListener('DOMContentLoaded', function () {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.complete && img.naturalWidth === 0 && img.dataset.fallbackApplied !== 'true') {
        applyImageFallback(img);
      }
    }
  });

  /**
   * Non-intrusive Warm Fluent toast stack
   */
  function ensureToastContainer() {
    var container = document.getElementById('sorath-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'sorath-toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'false');
      document.body.appendChild(container);
    }
    return container;
  }

  var recentToasts = {};

  function showToast(message, type, durationMs) {
    if (!message) return;
    var variant = type || 'info';
    var key = variant + ':' + message;
    var now = Date.now();
    // Deduplicate identical toasts within 3.5 seconds
    if (recentToasts[key] && now - recentToasts[key] < 3500) {
      return;
    }
    recentToasts[key] = now;

    if (!document.body) {
      document.addEventListener('DOMContentLoaded', function () {
        showToast(message, variant, durationMs);
      });
      return;
    }

    var container = ensureToastContainer();
    var toast = document.createElement('div');
    toast.className = 'sorath-toast toast-' + variant;
    toast.setAttribute('role', 'status');

    var iconClass = 'bi-info-circle-fill text-terracotta';
    if (variant === 'success') iconClass = 'bi-check-circle-fill text-success';
    if (variant === 'warning') iconClass = 'bi-exclamation-triangle-fill text-warning';
    if (variant === 'error') iconClass = 'bi-shield-exclamation text-danger';

    var icon = document.createElement('i');
    icon.className = 'bi ' + iconClass + ' fs-5 flex-shrink-0 mt-1';

    var body = document.createElement('div');
    body.className = 'small fw-medium lh-sm flex-grow-1';
    body.textContent = message;

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-close btn-sm ms-1 flex-shrink-0';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.addEventListener('click', function () {
      if (toast.parentElement) toast.parentElement.removeChild(toast);
    });

    toast.appendChild(icon);
    toast.appendChild(body);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    window.setTimeout(function () {
      if (toast.parentElement) {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'all 220ms ease';
        window.setTimeout(function () {
          if (toast.parentElement) toast.parentElement.removeChild(toast);
        }, 240);
      }
    }, durationMs || 4200);
  }

  /**
   * Global JS error & unhandled rejection listeners
   */
  window.addEventListener('error', function (event) {
    // Ignore resource errors already handled by capture listener
    if (event.target && event.target !== window && event.target.tagName) {
      return;
    }
    if (window.console && console.error) {
      console.error('[SorathError] Runtime error:', event.message || event.error);
    }
    showToast('Something minor interrupted that action, but your page is safe to use.', 'warning', 4600);
  });

  window.addEventListener('unhandledrejection', function (event) {
    if (window.console && console.error) {
      console.error('[SorathError] Unhandled rejection:', event.reason);
    }
    showToast('Loaded local fallback data to keep your experience uninterrupted.', 'warning', 4400);
  });

  /**
   * Safe JSON fetch wrapper with embedded fallback support (handles file:// cleanly)
   */
  async function safeFetchJson(url, fallbackData) {
    try {
      var response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('HTTP ' + response.status + ' while fetching ' + url);
      }
      return await response.json();
    } catch (err) {
      if (window.console && console.warn) {
        console.warn('[SorathError] Falling back to embedded seed for ' + url + ':', err.message);
      }
      return fallbackData;
    }
  }

  // Export clean namespace
  window.SorathError = {
    createFallbackSvgDataUri: createFallbackSvgDataUri,
    applyImageFallback: applyImageFallback,
    showToast: showToast,
    safeFetchJson: safeFetchJson
  };
})(window, document);
