/* TrendingDeals — Basic Consent Mode v2 (2026-11-07).
   Nonessential GTM and TikTok code never loads before affirmative consent.
   Keep this blocking script in <head> (no async/defer).
*/
(function () {
  'use strict';

  var STORAGE_KEY = 'td_cookie_consent_v2';
  var MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;
  var GTM_ID = 'GTM-PGS94KGG';
  var TIKTOK_ID = 'D7T5P3JC77UEKU3Q0N2G';
  var TIKTOK_ENABLED = true; // The patch generator sets this to false if no live Pixel was found.
  var loaded = false;
  var selection = readChoice();

  function readChoice() {
    try {
      var record = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!record || (record.value !== 'accepted' && record.value !== 'declined')) return null;
      if (!Number.isFinite(record.ts) || Date.now() - record.ts > MAX_AGE_MS || record.ts > Date.now() + 60000) return null;
      return record.value;
    } catch (_) { return null; }
  }
  function saveChoice(value) {
    selection = value;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ value: value, ts: Date.now() })); } catch (_) {}
  }

  // Initialize Consent Mode BEFORE loading any Google measurement tags.
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  var consentKeys = ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization'];
  function applyConsent(state, command) {
    var params = {};
    consentKeys.forEach(function (key) { params[key] = state; });
    window.gtag('consent', command, params);
  }
  applyConsent('denied', 'default');

  function loadGTM() {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM_ID);
    (document.head || document.documentElement).appendChild(script);
  }

  function loadTikTok() {
    // Original approved TikTok Pixel, preserved but loaded ONLY after acceptance.
    (function (w, d, t) {
      w.TiktokAnalyticsObject = t;
      var ttq = w[t] = w[t] || [];
      ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
      ttq.setAndDefer = function (obj, method) {
        obj[method] = function () { obj.push([method].concat(Array.prototype.slice.call(arguments, 0))); };
      };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.instance = function (pixelId) {
        var instance = ttq._i[pixelId] || [];
        for (var j = 0; j < ttq.methods.length; j++) ttq.setAndDefer(instance, ttq.methods[j]);
        return instance;
      };
      ttq.load = function (pixelId, options) {
        var endpoint = 'https://analytics.tiktok.com/i18n/pixel/events.js';
        ttq._i = ttq._i || {};
        ttq._i[pixelId] = [];
        ttq._i[pixelId]._u = endpoint;
        ttq._t = ttq._t || {};
        ttq._t[pixelId] = Date.now();
        ttq._o = ttq._o || {};
        ttq._o[pixelId] = options || {};
        var script = d.createElement('script');
        script.async = true;
        script.src = endpoint + '?sdkid=' + encodeURIComponent(pixelId) + '&lib=' + t;
        (d.head || d.documentElement).appendChild(script);
      };
      ttq.grantConsent();
      ttq.load(TIKTOK_ID);
      ttq.page();
    }(window, document, 'ttq'));
  }

  function enableOptionalTracking() {
    if (loaded) return;
    loaded = true;
    applyConsent('granted', 'update');
    loadGTM();
    if (TIKTOK_ENABLED) loadTikTok();
  }

  // Prior selections only count if made using the NEW, effective consent dialog.
  // Do not inherit old 'cookieConsent=accepted' values from the broken banner.
  if (selection === 'accepted') enableOptionalTracking();

  function initBanner() {
    var banner = document.getElementById('cookie-banner');
    var accept = document.getElementById('accept-cookies');
    var decline = document.getElementById('decline-cookies');
    if (!banner || !accept || !decline) return;

    banner.hidden = !!selection;
    document.querySelectorAll('[data-cookie-settings]').forEach(function (control) {
      control.addEventListener('click', function (event) {
        event.preventDefault();
        banner.hidden = false;
        decline.focus();
      });
    });

    accept.addEventListener('click', function () {
      saveChoice('accepted');
      banner.hidden = true;
      enableOptionalTracking();
    });
    decline.addEventListener('click', function () {
      var hadLoaded = loaded;
      saveChoice('declined');
      banner.hidden = true;
      applyConsent('denied', 'update');
      // A loaded marketing SDK cannot be fully unloaded. Stop it, then reload
      // with tags blocked so no further tracking continues after withdrawal.
      if (hadLoaded) {
        if (window.ttq && typeof window.ttq.revokeConsent === 'function') window.ttq.revokeConsent();
        window.location.reload();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initBanner);
  else initBanner();
}());
