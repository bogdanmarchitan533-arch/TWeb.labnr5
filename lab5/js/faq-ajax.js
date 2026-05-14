/**
 * Lab 5 — FAQ încărcat prin AJAX.
 */
(function () {
  'use strict';

  var mount = document.getElementById('faq-list');
  if (!mount) return;

  mount.innerHTML =
    '<p style="text-align:center;color:#888;padding:24px;">Se încarcă întrebările…</p>';

  var url = window.ChirieAutoPaths.apiUrl('faqs.php');

  window
    .fetchJson(url)
    .then(function (pair) {
      if (!pair.res.ok || !pair.data || !pair.data.ok || !Array.isArray(pair.data.faqs)) {
        throw new Error('Nu s-au putut încărca întrebările.');
      }
      var faqs = pair.data.faqs;
      mount.innerHTML = faqs
        .map(function (f, i) {
          return (
            '<div class="faq-item" id="faq-' +
            i +
            '">' +
            '<div class="faq-q" data-faq="' +
            i +
            '">' +
            f.q +
            ' <span class="faq-arrow">▼</span></div>' +
            '<div class="faq-a">' +
            f.a +
            '</div></div>'
          );
        })
        .join('');

      mount.querySelectorAll('.faq-q').forEach(function (q) {
        q.addEventListener('click', function () {
          var i = q.getAttribute('data-faq');
          var item = document.getElementById('faq-' + i);
          if (item) item.classList.toggle('open');
        });
      });

      document.dispatchEvent(new CustomEvent('faqrendered'));
    })
    .catch(function (err) {
      mount.innerHTML =
        '<p style="text-align:center;color:#9b1c29;padding:24px;">' +
        (err.message || 'Eroare la încărcare.') +
        '</p>';
    });
})();
