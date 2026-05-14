/**
 * Lab 5 — pagina detaliu mașină: date prin AJAX.
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var content = document.getElementById('car-detail-content');
  if (!content || !window.ChirieAutoCars) return;

  var params = new URLSearchParams(window.location.search);
  var id = parseInt(params.get('id'), 10);

  content.innerHTML =
    '<p style="text-align:center;padding:80px 20px;color:#888;">Se încarcă…</p>';

  window.ChirieAutoCars
    .load()
    .then(function (cars) {
      var c = cars.find(function (x) {
        return x.id === id;
      });
      if (!c) {
        content.innerHTML =
          '<div class="not-found">' +
          '<h2>Mașina nu a fost găsită</h2>' +
          '<p>Te rugăm să revii la lista de mașini.</p>' +
          '<a class="btn-primary" href="masini.html" style="margin-top:20px;">Vezi Toate Mașinile</a>' +
          '</div>';
        return;
      }

      document.title = c.name + ' — ChirieAuto';
      var img = esc(String(c.img).replace('w=600', 'w=900'));
      var extras = (c.extras || [])
        .map(function (e) {
          return '<div class="extra-item">✓ ' + esc(e) + '</div>';
        })
        .join('');

      content.innerHTML =
        '<a class="back-btn" href="masini.html">← Înapoi la Mașini</a>' +
        '<div class="car-detail-grid">' +
        '<div><div class="car-detail-img">' +
        '<img src="' +
        img +
        '" alt="' +
        esc(c.name) +
        '" /></div>' +
        '<div class="car-extras-grid">' +
        extras +
        '</div></div>' +
        '<div class="car-detail-info">' +
        '<div class="car-badge" style="position:static;display:inline-block;margin-bottom:12px;">' +
        esc(c.badge) +
        '</div>' +
        '<h1>' +
        esc(c.name) +
        '</h1>' +
        '<p class="car-detail-type">' +
        esc(c.type) +
        '</p>' +
        '<div class="car-detail-price">' +
        esc(String(c.price)) +
        ' <small>lei / zi</small></div>' +
        '<div class="specs-grid">' +
        '<div class="spec-item"><div class="spec-label">Combustibil</div><div class="spec-val">' +
        esc(c.fuel) +
        '</div></div>' +
        '<div class="spec-item"><div class="spec-label">Transmisie</div><div class="spec-val">' +
        esc(c.transmission) +
        '</div></div>' +
        '<div class="spec-item"><div class="spec-label">Locuri</div><div class="spec-val">' +
        esc(String(c.seats)) +
        ' persoane</div></div>' +
        '<div class="spec-item"><div class="spec-label">Categorie</div><div class="spec-val">' +
        esc(c.badge) +
        '</div></div></div>' +
        '<p class="detail-desc">' +
        esc(c.desc) +
        '</p>' +
        '<a class="btn-primary" href="rezervare.html?id=' +
        esc(String(c.id)) +
        '" style="width:100%;display:block;text-align:center;padding:15px;font-size:1rem;">🚗 Rezervă Această Mașină</a>' +
        '</div></div>';

      document.dispatchEvent(new CustomEvent('cardetailrendered'));
    })
    .catch(function (err) {
      content.innerHTML =
        '<div class="not-found"><h2>Eroare</h2><p>' +
        esc(err.message || 'Încărcare eșuată.') +
        '</p><a class="btn-primary" href="masini.html">Mașini</a></div>';
    });
})();
