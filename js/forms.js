/* ════════════════════════════════════════════════════════════
   forms.js — Book Haven Bookstore
   Runs on: about.html  AND  events.html
   Responsibilities:
     - About Us feedback / custom order form
         → validates all required fields
         → saves submission to localStorage
         → alert "Thank you for your message."
         → displays saved submissions on page
         → "Clear My Submissions" button
     - Events registration form
         → validates all required fields
         → saves registration to localStorage
         → shows inline confirmation message
   ════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', function () {


  /* ── SHARED UTILITIES ────────────────────────────────────
     Reuse from general.js if available, otherwise define
     local fallbacks so forms.js works independently.
  ─────────────────────────────────────────────────────────── */

  var sanitize = (window.BH && window.BH.sanitize) || function (str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(String(str)));
    return div.innerHTML;
  };

  var isValidEmail = (window.BH && window.BH.isValidEmail) || function (email) {
    var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(String(email).trim());
  };

  /* isValidPhone — optional field, accepts blanks */
  function isValidPhone(phone) {
    if (!phone || phone.trim() === '') { return true; } /* optional */
    var pattern = /^[\d\s\(\)\+\-\.]{7,20}$/;
    return pattern.test(phone.trim());
  }

  /* isValidQuantity — must be a whole number between 1–500 */
  function isValidQuantity(val) {
    if (!val || val.trim() === '') { return true; } /* optional */
    var n = parseInt(val, 10);
    return !isNaN(n) && n >= 1 && n <= 500;
  }

  /* isValidAttendees — must be a whole number between 1–10 */
  function isValidAttendees(val) {
    var n = parseInt(val, 10);
    return !isNaN(n) && n >= 1 && n <= 10;
  }

  /* trimAndSanitize — trims whitespace then sanitizes */
  function clean(val) {
    return sanitize(String(val || '').trim());
  }


  /* ════════════════════════════════════════════════════════
     ABOUT US — FEEDBACK & CUSTOM ORDER FORM
     ════════════════════════════════════════════════════════ */

  var feedbackForm = document.getElementById('feedback-form');

  if (feedbackForm) {

    var FEEDBACK_KEY = 'bookhaven_feedback_submissions';

    /* ── Load and render saved submissions ─────────────── */
    function loadFeedbackSubmissions() {
      var data      = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '[]');
      var listEl    = document.getElementById('submissions-list');
      var noMsgEl   = document.getElementById('no-submissions-msg');
      var clearBtn  = document.getElementById('clear-submissions-btn');

      if (!listEl) { return; }

      listEl.innerHTML = '';

      if (data.length === 0) {
        if (noMsgEl)  { noMsgEl.hidden  = false; }
        if (clearBtn) { clearBtn.hidden = true;  }
        return;
      }

      if (noMsgEl)  { noMsgEl.hidden  = true;  }
      if (clearBtn) { clearBtn.hidden = false; }

      data.forEach(function (entry) {
        var li = document.createElement('li');

        /* Header row: name — request type (date) */
        var header = document.createElement('div');
        header.className = 'submission-header';
        header.innerHTML =
          '<strong>' + sanitize(entry.name)          + '</strong>' +
          ' &mdash; ' + sanitize(entry.request_type)  +
          ' <em>(' + sanitize(entry.submitted_at)    + ')</em>';

        /* Message in its own <p> — CSS handles wrapping and overflow */
        var msgP = document.createElement('p');
        msgP.className   = 'submission-message';
        msgP.textContent = entry.message; /* textContent is safe — no HTML injection */

        li.appendChild(header);
        li.appendChild(msgP);
        listEl.appendChild(li);
      });
    }

    /* ── Save one submission to localStorage ───────────── */
    function saveFeedbackSubmission(data) {
      var existing = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '[]');
      existing.push(data);
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(existing));
    }

    /* ── Form submit handler ────────────────────────────── */
    feedbackForm.addEventListener('submit', function (e) {
      e.preventDefault();

      /* Collect & sanitize all field values */
      var name        = clean(document.getElementById('fb-name')       ? document.getElementById('fb-name').value       : '');
      var email       = clean(document.getElementById('fb-email')      ? document.getElementById('fb-email').value      : '');
      var phone       = clean(document.getElementById('fb-phone')      ? document.getElementById('fb-phone').value      : '');
      var type        = clean(document.getElementById('fb-type')       ? document.getElementById('fb-type').value       : '');
      var bookTitle   = clean(document.getElementById('fb-book-title') ? document.getElementById('fb-book-title').value : '');
      var quantity    = clean(document.getElementById('fb-quantity')   ? document.getElementById('fb-quantity').value   : '');
      var message     = clean(document.getElementById('fb-message')    ? document.getElementById('fb-message').value    : '');

      var contactMethodEl = feedbackForm.querySelector('input[name="contact_method"]:checked');
      var contactMethod   = contactMethodEl ? clean(contactMethodEl.value) : '';

      var newsletterEl    = feedbackForm.querySelector('input[name="newsletter_optin"]');
      var newsletter      = newsletterEl && newsletterEl.checked ? 'Yes' : 'No';

      /* ── Validation ── */
      if (!name) {
        alert('Please enter your full name.');
        document.getElementById('fb-name').focus();
        return;
      }

      if (!email) {
        alert('Please enter your email address.');
        document.getElementById('fb-email').focus();
        return;
      }

      if (!isValidEmail(email)) {
        alert('Please enter a valid email address (e.g. you@example.com).');
        document.getElementById('fb-email').focus();
        return;
      }

      if (!isValidPhone(phone)) {
        alert('Please enter a valid phone number, or leave the field blank.');
        document.getElementById('fb-phone').focus();
        return;
      }

      if (!type) {
        alert('Please select a request type.');
        document.getElementById('fb-type').focus();
        return;
      }

      if (!isValidQuantity(quantity)) {
        alert('Please enter a quantity between 1 and 500, or leave the field blank.');
        document.getElementById('fb-quantity').focus();
        return;
      }

      if (!message) {
        alert('Please enter your message before submitting.');
        document.getElementById('fb-message').focus();
        return;
      }

      if (message.length < 10) {
        alert('Your message is too short. Please provide a little more detail.');
        document.getElementById('fb-message').focus();
        return;
      }

      /* ── Save to localStorage ── */
      saveFeedbackSubmission({
        name          : name,
        email         : email,
        phone         : phone,
        request_type  : type,
        book_title    : bookTitle,
        quantity      : quantity,
        message       : message,
        contact_method: contactMethod,
        newsletter    : newsletter,
        submitted_at  : new Date().toLocaleString()
      });

      /* ── Required alert ── */
      alert('Thank you for your message.');

      /* Show inline confirmation */
      var confirmation = document.getElementById('form-confirmation');
      if (confirmation) {
        confirmation.hidden = false;
        confirmation.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      /* Reset & reload submissions list */
      feedbackForm.reset();
      loadFeedbackSubmissions();
    });

    /* ── Clear submissions button ───────────────────────── */
    var clearSubmissionsBtn = document.getElementById('clear-submissions-btn');

    if (clearSubmissionsBtn) {
      clearSubmissionsBtn.addEventListener('click', function () {
        if (confirm('Are you sure you want to delete all your saved submissions?')) {
          localStorage.removeItem(FEEDBACK_KEY);
          loadFeedbackSubmissions();
        }
      });
    }

    /* ── Initialise submissions display on page load ────── */
    loadFeedbackSubmissions();

  }
  /* /FEEDBACK FORM */


  /* ════════════════════════════════════════════════════════
     EVENTS — REGISTRATION FORM
     ════════════════════════════════════════════════════════ */

  var eventForm = document.getElementById('event-register-form');

  if (eventForm) {

    var EVENT_KEY = 'bookhaven_event_registrations';

    eventForm.addEventListener('submit', function (e) {
      e.preventDefault();

      /* Collect & sanitize all field values */
      var name      = clean(document.getElementById('ev-name')      ? document.getElementById('ev-name').value      : '');
      var email     = clean(document.getElementById('ev-email')     ? document.getElementById('ev-email').value     : '');
      var event     = clean(document.getElementById('ev-event')     ? document.getElementById('ev-event').value     : '');
      var attendees = clean(document.getElementById('ev-attendees') ? document.getElementById('ev-attendees').value : '');
      var notes     = clean(document.getElementById('ev-notes')     ? document.getElementById('ev-notes').value     : '');

      /* ── Validation ── */
      if (!name) {
        alert('Please enter your full name.');
        document.getElementById('ev-name').focus();
        return;
      }

      if (!email) {
        alert('Please enter your email address.');
        document.getElementById('ev-email').focus();
        return;
      }

      if (!isValidEmail(email)) {
        alert('Please enter a valid email address (e.g. you@example.com).');
        document.getElementById('ev-email').focus();
        return;
      }

      if (!event) {
        alert('Please select an event to register for.');
        document.getElementById('ev-event').focus();
        return;
      }

      if (!attendees || !isValidAttendees(attendees)) {
        alert('Please enter the number of attendees (between 1 and 10).');
        document.getElementById('ev-attendees').focus();
        return;
      }

      /* ── Save to localStorage ── */
      var registrations = JSON.parse(localStorage.getItem(EVENT_KEY) || '[]');
      registrations.push({
        name        : name,
        email       : email,
        event       : event,
        attendees   : attendees,
        notes       : notes,
        registered_at: new Date().toLocaleString()
      });
      localStorage.setItem(EVENT_KEY, JSON.stringify(registrations));

      /* ── Show inline confirmation ── */
      var confirmation = document.getElementById('event-confirmation');
      if (confirmation) {
        confirmation.hidden = false;
        confirmation.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      /* Reset form */
      eventForm.reset();
    });

  }
  /* /EVENT FORM */


});
