/**
 * Sorath Dining — Inline Fluent Form Validation & Demo PIN Auth (PIN: 2026)
 */
(function (window) {
  'use strict';

  var DEMO_PIN = '2026';
  var AUTH_KEY = 'sorath_admin_unlocked_v1';

  var RULES = {
    required: function (value) {
      return String(value || '').trim().length > 0;
    },
    name: function (value) {
      return String(value || '').trim().length >= 2;
    },
    phone: function (value) {
      var digits = String(value || '').replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 13;
    },
    email: function (value) {
      var v = String(value || '').trim();
      if (!v) return true; // optional unless required
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    },
    urlOptional: function (value) {
      var v = String(value || '').trim();
      if (!v) return true;
      return /^(https?:\/\/|assets\/|data:image\/)/i.test(v);
    },
    price: function (value) {
      var n = Number(value);
      return !isNaN(n) && n >= 10 && n <= 10000;
    }
  };

  function setFieldState(field, valid, message) {
    if (!field) return valid;
    field.classList.toggle('is-invalid', !valid);
    field.classList.toggle('is-valid', valid && String(field.value || '').trim().length > 0);
    field.setAttribute('aria-invalid', valid ? 'false' : 'true');

    var container = field.closest('.form-group, .mb-3, .col-md-6, .col-md-4, .col-12') || field.parentElement;
    if (!container) return valid;
    var fb = container.querySelector('.invalid-feedback');
    if (fb && message && !valid) {
      fb.textContent = message;
    }
    return valid;
  }

  function validateField(field) {
    var val = field.value;
    var isReq = field.hasAttribute('required');
    var rule = field.getAttribute('data-rule') || '';

    if (isReq && !RULES.required(val)) {
      return setFieldState(field, false, field.getAttribute('data-error') || 'This field is required.');
    }
    if (rule && RULES[rule]) {
      var ok = RULES[rule](val);
      return setFieldState(field, ok, field.getAttribute('data-error') || 'Please enter a valid value.');
    }
    return setFieldState(field, true);
  }

  function attachInlineValidation(form, onValidSubmit) {
    if (!form) return;
    var fields = form.querySelectorAll('input, select, textarea');

    fields.forEach(function (field) {
      field.addEventListener('blur', function () {
        if (String(field.value || '').length > 0 || field.classList.contains('is-invalid')) {
          validateField(field);
        }
      });
      field.addEventListener('input', function () {
        if (field.classList.contains('is-invalid')) {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var allValid = true;
      var firstInvalid = null;

      fields.forEach(function (field) {
        if (field.type === 'hidden' || field.disabled) return;
        var ok = validateField(field);
        if (!ok) {
          allValid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        if (window.SorathError) {
          window.SorathError.showToast('Please check the highlighted fields before continuing.', 'warning');
        }
        return;
      }

      if (typeof onValidSubmit === 'function') {
        onValidSubmit(form);
      }
    });
  }

  function resetFormValidation(form) {
    if (!form) return;
    form.reset();
    form.querySelectorAll('.is-valid, .is-invalid').forEach(function (el) {
      el.classList.remove('is-valid', 'is-invalid');
      el.removeAttribute('aria-invalid');
    });
  }

  /* Demo PIN Authentication (PIN: 2026) */
  function isAdminAuthenticated() {
    try {
      return window.sessionStorage.getItem(AUTH_KEY) === 'true';
    } catch (e) {
      return false;
    }
  }

  function verifyPin(pinInput) {
    var clean = String(pinInput || '').trim();
    if (clean === DEMO_PIN) {
      try {
        window.sessionStorage.setItem(AUTH_KEY, 'true');
      } catch (e) {
        // ignore
      }
      return true;
    }
    return false;
  }

  function lockAdmin() {
    try {
      window.sessionStorage.removeItem(AUTH_KEY);
    } catch (e) {
      // ignore
    }
  }

  window.SorathValidation = {
    attachInlineValidation: attachInlineValidation,
    resetFormValidation: resetFormValidation,
    isAdminAuthenticated: isAdminAuthenticated,
    verifyPin: verifyPin,
    lockAdmin: lockAdmin,
    DEMO_PIN: DEMO_PIN
  };
})(window);
