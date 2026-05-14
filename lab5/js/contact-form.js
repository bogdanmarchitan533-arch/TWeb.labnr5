/**
 * Lab 5 — formular contact cu trimitere AJAX (fetch + FormData).
 */
(function () {
  'use strict';

  var form = document.getElementById('form-contact');
  if (!form) return;

  var err = document.getElementById('contact-errors');
  var overlay = document.getElementById('success-overlay');
  var overlayText = document.getElementById('success-overlay-text');
  var overlayClose = document.getElementById('success-overlay-close');

  function showErr(msgs) {
    if (!err) return;
    if (!msgs.length) {
      err.style.display = 'none';
      err.innerHTML = '';
      return;
    }
    err.style.display = 'block';
    err.innerHTML =
      '<ul>' +
      msgs.map(function (m) {
        return '<li>' + m + '</li>';
      }).join('') +
      '</ul>';
  }

  function showSuccess(msg) {
    if (overlayText) overlayText.textContent = msg;
    if (overlay) {
      overlay.classList.add('show');
      overlay.setAttribute('aria-hidden', 'false');
    }
  }

  function hideSuccess() {
    if (overlay) {
      overlay.classList.remove('show');
      overlay.setAttribute('aria-hidden', 'true');
    }
  }

  if (overlayClose) {
    overlayClose.addEventListener('click', hideSuccess);
  }
  if (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) hideSuccess();
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var nume = (document.getElementById('cf-nume') || {}).value.trim();
    var email = (document.getElementById('cf-email') || {}).value.trim();
    var subj = (document.getElementById('cf-subiect') || {}).value.trim();
    var msg = (document.getElementById('cf-mesaj') || {}).value.trim();
    var msgs = [];

    if (!nume) msgs.push('Completați numele.');
    if (!email) msgs.push('Completați email-ul.');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msgs.push('Email invalid.');
    if (!subj) msgs.push('Indicați subiectul.');
    if (!msg || msg.length < 10) msgs.push('Mesajul trebuie să aibă cel puțin 10 caractere.');

    if (msgs.length) {
      showErr(msgs);
      return;
    }
    showErr([]);

    var btn = form.querySelector('button[type="submit"]');
    var fd = new FormData(form);
    var url = window.ChirieAutoPaths.apiUrl('contact.php');

    if (btn) {
      btn.disabled = true;
      btn.dataset.prev = btn.textContent;
      btn.textContent = 'Se trimite…';
    }

    window
      .fetchJson(url, { method: 'POST', body: fd })
      .then(function (pair) {
        var d = pair.data;
        if (!d) throw new Error('Răspuns gol.');
        if (!pair.res.ok || d.ok === false) {
          var list = Array.isArray(d.errors) ? d.errors : ['Eroare la trimitere.'];
          showErr(list);
          return;
        }
        form.reset();
        showSuccess(d.message || 'Mesaj trimis cu succes.');
      })
      .catch(function () {
        showErr(['Nu s-a putut contacta serverul. Verificați conexiunea sau rulați serverul PHP.']);
      })
      .then(function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = btn.dataset.prev || 'Trimite Mesajul';
        }
      });
  });
})();
