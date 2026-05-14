/**
 * Lab 5 — încărcare mașini prin AJAX + randare carduri.
 */
(function () {
  'use strict';

  var cache = null;
  var inflight = null;

  function loadCars() {
    if (cache) {
      return Promise.resolve(cache);
    }
    if (inflight) {
      return inflight;
    }
    var url = window.ChirieAutoPaths.apiUrl('cars.php');
    inflight = window
      .fetchJson(url)
      .then(function (pair) {
        inflight = null;
        var d = pair.data;
        if (d && d.ok === false && Array.isArray(d.errors) && d.errors.length) {
          throw new Error(d.errors[0]);
        }
        if (!pair.res.ok) {
          throw new Error(
            'Nu s-a putut încărca lista de mașini (HTTP ' +
              pair.res.status +
              '). Deschide site-ul prin serverul PHP (run_php_server.bat), nu ca fișier file://.'
          );
        }
        if (!d || !d.ok || !Array.isArray(d.cars)) {
          throw new Error('Date catalog invalide (răspuns non-JSON sau structură greșită).');
        }
        cache = d.cars;
        return cache;
      })
      .catch(function (err) {
        inflight = null;
        throw err;
      });
    return inflight;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * @param {string} gridId
   * @param {function(object): boolean} [filterFn]
   */
  function renderCarsGrid(gridId, filterFn) {
    var grid = document.getElementById(gridId);
    if (!grid) return;
    var prefix = window.ChirieAutoPaths.paginiPrefix();
    grid.innerHTML =
      '<p class="cars-loading" style="grid-column:1/-1;text-align:center;padding:40px;color:#888;">Se încarcă mașinile…</p>';

    loadCars()
      .then(function (cars) {
        var list = filterFn ? cars.filter(filterFn) : cars;
        grid.innerHTML = list
          .map(function (c) {
            return (
              '<a class="car-card" href="' +
              esc(prefix + 'masina.html?id=' + c.id) +
              '">' +
              '<div class="car-photo">' +
              '<img src="' +
              esc(c.img) +
              '" alt="' +
              esc(c.name) +
              '" loading="lazy" />' +
              '<span class="car-badge">' +
              esc(c.badge) +
              '</span></div>' +
              '<div class="car-body">' +
              '<h3>' +
              esc(c.name) +
              '</h3>' +
              '<p class="car-tip">' +
              esc(c.type) +
              '</p>' +
              '<div class="car-specs">' +
              '<span>⛽ ' +
              esc(c.fuel) +
              '</span>' +
              '<span>⚙️ ' +
              esc(c.transmission) +
              '</span>' +
              '<span>👥 ' +
              esc(c.seats) +
              ' locuri</span></div>' +
              '<div class="car-footer">' +
              '<div class="car-price">' +
              esc(String(c.price)) +
              ' <small>lei/zi</small></div>' +
              '<a class="btn-reserve" href="' +
              esc(prefix + 'rezervare.html?id=' + c.id) +
              '" onclick="event.stopPropagation()">Rezervă</a>' +
              '</div></div></a>'
            );
          })
          .join('');
        document.dispatchEvent(new CustomEvent('carsrendered', { detail: { gridId: gridId } }));
      })
      .catch(function (err) {
        grid.innerHTML =
          '<p class="cars-error" style="grid-column:1/-1;text-align:center;padding:40px;color:#9b1c29;">' +
          esc(err.message || 'Eroare la încărcare.') +
          '</p>';
      });
  }

  window.ChirieAutoCars = {
    load: loadCars,
    renderGrid: renderCarsGrid,
    getCached: function () {
      return cache;
    },
    clearCache: function () {
      cache = null;
    },
  };
})();
