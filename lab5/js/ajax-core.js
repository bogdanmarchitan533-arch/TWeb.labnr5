/**
 * Lab 5 — rute către API PHP (AJAX).
 * Baza API se deduce din URL-ul real al acestui fișier (/…/js/ajax-core.js),
 * ca să funcționeze și din subfolder (ex. /lab5/), Live Server, sau fără „Pagini” în pathname.
 */
(function () {
  'use strict';

  function normalizedPath() {
    return String(window.location.pathname || '').replace(/\\/g, '/');
  }

  /**
   * Rădăcina site-ului (cale URL), ex. „/” sau „/lab5/”, pornind de la unde e montat /js/.
   * @returns {string|null} prefix absolut de cale, cu slash final, sau null
   */
  function siteRootPathFromScript() {
    var el = document.querySelector('script[src*="ajax-core.js"]');
    if (!el) return null;
    var srcAttr = el.getAttribute('src') || el.src;
    var abs;
    try {
      abs = new URL(srcAttr, window.location.href);
    } catch (e) {
      return null;
    }
    var path = String(abs.pathname || '').replace(/\\/g, '/');
    var idx = path.toLowerCase().indexOf('/js/');
    if (idx === -1) return null;
    return path.substring(0, idx + 1);
  }

  function resolvedApiDirHref() {
    var root = siteRootPathFromScript();
    if (!root) return null;
    try {
      return new URL('php/api/', window.location.origin + root).href;
    } catch (e2) {
      return null;
    }
  }

  window.ChirieAutoPaths = {
    apiBase: function () {
      var dir = resolvedApiDirHref();
      if (dir) return dir;
      var p = normalizedPath();
      var inPagini =
        p.indexOf('/Pagini/') !== -1 ||
        p.indexOf('/pagini/') !== -1 ||
        /\/Pagini\//i.test(p) ||
        /\/pagini\//i.test(p);
      return inPagini ? '../php/api/' : 'php/api/';
    },
    paginiPrefix: function () {
      var p = normalizedPath();
      if (p.indexOf('/Pagini/') !== -1 || p.indexOf('/pagini/') !== -1 || /\/Pagini\//i.test(p)) {
        return '';
      }
      return 'Pagini/';
    },
    apiUrl: function (file) {
      var dir = resolvedApiDirHref();
      if (dir) {
        try {
          return new URL(file, dir).href;
        } catch (e3) {
          /* fall through */
        }
      }
      return this.apiBase() + file;
    },
  };

  /**
   * @param {string} url
   * @param {RequestInit} [opts]
   * @returns {Promise<any>}
   */
  window.fetchJson = function (url, opts) {
    return fetch(url, opts).then(function (res) {
      return res.text().then(function (text) {
        var data;
        try {
          data = text ? JSON.parse(text) : {};
        } catch (e) {
          throw new Error('Răspuns invalid de la server.');
        }
        return { res: res, data: data };
      });
    });
  };
})();
