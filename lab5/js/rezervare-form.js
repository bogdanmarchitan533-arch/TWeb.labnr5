/**
 * Lab 5 — formular rezervare: date mașini prin AJAX, trimitere fetch.
 */
(function () {
  'use strict';

  var form = document.getElementById('form-rezervare');
  if (!form) return;

  var selMasina = document.getElementById('rez-masina');
  var inpStart = document.getElementById('rez-start');
  var inpEnd = document.getElementById('rez-end');
  var selLoc = document.getElementById('rez-loc');
  var totalBox = document.getElementById('total-box');
  var totalVal = document.getElementById('total-val');
  var errBox = document.getElementById('rezervare-errors');
  var overlay = document.getElementById('success-overlay');
  var overlayText = document.getElementById('success-overlay-text');
  var overlayDetail = document.getElementById('success-overlay-detail');
  var overlayClose = document.getElementById('success-overlay-close');

  var cars = [];

  function showErrors(messages) {
    if (!errBox) return;
    if (!messages.length) {
      errBox.style.display = 'none';
      errBox.innerHTML = '';
      return;
    }
    errBox.style.display = 'block';
    errBox.innerHTML =
      '<strong>Te rugăm să corectezi:</strong><ul>' +
      messages.map(function (m) {
        return '<li>' + m + '</li>';
      }).join('') +
      '</ul>';
  }

  function populateCars() {
    if (!selMasina) return;
    selMasina.innerHTML =
      '<option value="">-- Selectează mașina --</option>' +
      cars
        .map(function (c) {
          return (
            '<option value="' +
            c.id +
            '">' +
            c.name +
            ' — ' +
            c.price +
            ' lei/zi</option>'
          );
        })
        .join('');

    var params = new URLSearchParams(window.location.search);
    var carId = parseInt(params.get('id'), 10);
    if (carId && cars.some(function (c) { return c.id === carId; })) {
      selMasina.value = String(carId);
    }
  }

  function rentalDaysInclusive(startStr, endStr) {
    if (!startStr || !endStr) return 0;
    var s = new Date(startStr + 'T12:00:00');
    var e = new Date(endStr + 'T12:00:00');
    var diff = Math.round((e - s) / 86400000);
    if (diff < 0) return -1;
    return diff + 1;
  }

  function selectedCar() {
    if (!selMasina) return null;
    var id = parseInt(selMasina.value, 10);
    if (!id) return null;
    return (
      cars.find(function (c) {
        return c.id === id;
      }) || null
    );
  }

  function deliveryExtra() {
    if (!selLoc) return 0;
    var opt = selLoc.options[selLoc.selectedIndex];
    return opt && opt.dataset && opt.dataset.extra ? parseInt(opt.dataset.extra, 10) || 0 : 0;
  }

  function calcTotal() {
    var car = selectedCar();
    var price = car ? car.price : 0;
    var extra = deliveryExtra();
    var start = inpStart ? inpStart.value : '';
    var end = inpEnd ? inpEnd.value : '';
    var days = rentalDaysInclusive(start, end);

    if (!car || !start || !end || days <= 0) {
      if (totalBox) totalBox.style.display = 'none';
      return;
    }

    var total = price * days + extra;
    if (totalVal)
      totalVal.textContent = total + ' lei (' + days + ' ' + (days === 1 ? 'zi' : 'zile') + ')';
    if (totalBox) totalBox.style.display = 'flex';
  }

  function syncEndMin() {
    if (inpStart && inpEnd && inpStart.value) {
      inpEnd.min = inpStart.value;
      if (inpEnd.value && inpEnd.value < inpStart.value) inpEnd.value = inpStart.value;
    }
  }

  function validate() {
    var msgs = [];
    var nume = (document.getElementById('rez-nume') || {}).value;
    var prenume = (document.getElementById('rez-prenume') || {}).value;
    var tel = (document.getElementById('rez-telefon') || {}).value;
    var email = (document.getElementById('rez-email') || {}).value;

    if (!nume || !nume.trim()) msgs.push('Introduceți numele.');
    if (!prenume || !prenume.trim()) msgs.push('Introduceți prenumele.');
    if (!tel || !tel.trim()) msgs.push('Introduceți telefonul.');
    else if (tel.replace(/\D/g, '').length < 8) msgs.push('Telefonul pare incomplet.');
    if (!email || !email.trim()) msgs.push('Introduceți email-ul.');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) msgs.push('Email invalid.');

    if (selMasina && !selMasina.value) msgs.push('Selectați o mașină.');
    if (inpStart && !inpStart.value) msgs.push('Selectați data ridicării.');
    if (inpEnd && !inpEnd.value) msgs.push('Selectați data returnării.');

    var days = rentalDaysInclusive(inpStart && inpStart.value, inpEnd && inpEnd.value);
    if (inpStart && inpEnd && inpStart.value && inpEnd.value && days < 0)
      msgs.push('Data returnării trebuie să fie după sau egală cu data ridicării.');

    return msgs;
  }

  function showSuccess(message, detailHtml) {
    if (overlayText) overlayText.textContent = message;
    if (overlayDetail) overlayDetail.innerHTML = detailHtml || '';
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

  if (overlayClose) overlayClose.addEventListener('click', hideSuccess);
  if (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) hideSuccess();
    });
  }

  function wireEvents() {
    if (selMasina) selMasina.addEventListener('change', calcTotal);
    if (inpStart)
      inpStart.addEventListener('change', function () {
        syncEndMin();
        calcTotal();
      });
    if (inpEnd) inpEnd.addEventListener('change', calcTotal);
    if (selLoc) selLoc.addEventListener('change', calcTotal);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msgs = validate();
      showErrors(msgs);
      if (msgs.length) return;

      var btn = form.querySelector('button[type="submit"]');
      var fd = new FormData(form);
      var url = window.ChirieAutoPaths.apiUrl('rezervare.php');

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
            showErrors(Array.isArray(d.errors) ? d.errors : ['Eroare la trimitere.']);
            return;
          }
          form.reset();
          populateCars();
          var s = d.summary || {};
          var html =
            '<p style="margin-top:12px;text-align:left;color:#555;line-height:1.7;font-size:0.92rem;">' +
            '<strong>' +
            (s.carName || '') +
            '</strong> · ' +
            (s.days || '') +
            ' ' +
            (s.daysLabel || '') +
            ' (' +
            (s.dataStart || '') +
            ' → ' +
            (s.dataEnd || '') +
            ')<br/>' +
            '<strong>Total estimat:</strong> ' +
            (s.total != null ? s.total : '') +
            ' lei<br/>' +
            '<strong>Loc ridicare:</strong> ' +
            (s.locLabel || '') +
            '</p>';
          showSuccess(d.message || 'Rezervare înregistrată.', html);
          if (totalBox) totalBox.style.display = 'none';
          var today = new Date().toISOString().split('T')[0];
          if (inpStart) inpStart.min = today;
          if (inpEnd) inpEnd.min = today;
        })
        .catch(function () {
          showErrors(['Nu s-a putut contacta serverul. Verificați conexiunea sau rulați serverul PHP.']);
        })
        .then(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = btn.dataset.prev || 'Trimite Rezervarea';
          }
        });
    });
  }

  if (!window.ChirieAutoCars || !window.ChirieAutoCars.load) {
    if (errBox) {
      errBox.style.display = 'block';
      errBox.textContent = 'Eroare: scripturi lipsă.';
    }
    return;
  }

  window.ChirieAutoCars
    .load()
    .then(function (list) {
      cars = list;
      populateCars();
      var today = new Date().toISOString().split('T')[0];
      if (inpStart) inpStart.min = today;
      if (inpEnd) inpEnd.min = today;
      wireEvents();
      syncEndMin();
      calcTotal();
    })
    .catch(function (err) {
      if (selMasina) {
        selMasina.innerHTML = '<option value="">— Eroare încărcare catalog —</option>';
      }
      showErrors([err.message || 'Nu s-au putut încărca mașinile.']);
    });
})();
