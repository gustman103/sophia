/* ════════════════════════════════════════════════════════════
   general.js — Book Haven Bookstore
   Runs on: ALL pages (index, gallery, about, events)
   Responsibilities:
     - Newsletter subscribe alert (footer — every page)
     - Shared utility functions exposed on window.BH
   ════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── SHARED UTILITIES ──────────────────────────────────────
     Exposed on window.BH so cart.js and forms.js can reuse
     them without duplication.
  ─────────────────────────────────────────────────────────── */

  function sanitize(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(String(str || '')));
    return div.innerHTML;
  }

  function isValidEmail(email) {
    var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(String(email || '').trim());
  }

  window.BH = window.BH || {};
  window.BH.sanitize     = sanitize;
  window.BH.isValidEmail = isValidEmail;


  /* ── NEWSLETTER HANDLER ────────────────────────────────────
     Called by both the form submit event AND the button click
     event so the alert fires regardless of which interaction
     the browser processes.
     Required alert: "Thank you for subscribing."
  ─────────────────────────────────────────────────────────── */

  function handleNewsletterSubmit(e) {
    /* Hard-stop any page navigation */
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }

    var form       = document.getElementById('newsletter-form');
    var emailInput = document.getElementById('footer-email');
    var emailValue = emailInput ? sanitize(emailInput.value.trim()) : '';

    /* ── Validation ── */
    if (!emailValue) {
      alert('Please enter your email address.');
      if (emailInput) { emailInput.focus(); }
      return false;
    }

    if (!isValidEmail(emailValue)) {
      alert('Please enter a valid email address (e.g. you@example.com).');
      if (emailInput) { emailInput.focus(); }
      return false;
    }

    /* ── Required alert ── */
    alert('Thank you for subscribing.');

    /* Reset form fields */
    if (form) { form.reset(); }

    return false; /* extra safety — suppresses any residual submit */
  }


  /* ── WIRE UP EVENTS ────────────────────────────────────────
     Attach as early as possible; also re-attach on
     DOMContentLoaded in case the form is not yet in the DOM
     when this script first runs.
  ─────────────────────────────────────────────────────────── */

  function wireNewsletter() {
    var form      = document.getElementById('newsletter-form');
    var submitBtn = form ? form.querySelector('button[type="submit"]') : null;

    if (form) {
      /* Remove any previously attached listener to avoid doubles */
      form.removeEventListener('submit', handleNewsletterSubmit);
      form.addEventListener('submit', handleNewsletterSubmit);
    }

    if (submitBtn) {
      /* Belt-and-suspenders: also catch a direct button click */
      submitBtn.removeEventListener('click', handleNewsletterSubmit);
      submitBtn.addEventListener('click', handleNewsletterSubmit);
    }
  }

  /* Wire immediately (script is deferred, DOM is ready) */
  wireNewsletter();

  /* Also wire on DOMContentLoaded as a guaranteed fallback */
  document.addEventListener('DOMContentLoaded', wireNewsletter);

}());
