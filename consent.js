/* Analytics consent. Nothing is sent to an analytics company until the
   visitor chooses "Accept". The choice is kept in this browser only. */
(function () {
  'use strict';
  // A page can opt out of Clarity with data-clarity="off" on its script tag.
  var tag = document.currentScript, noClarity = !!tag && tag.getAttribute('data-clarity') === 'off';
  var KEY = 'da-analytics-consent', OLD = 'da-analytics-optout';
  var CFG = {"ga": "G-725R412XD7", "clarity": "xdrtc0i2un", "privacy": "/privacy.html"};

  function read() {
    try { return localStorage.getItem(OLD) === '1' ? 'denied' : localStorage.getItem(KEY); }
    catch (e) { return null; }
  }
  var choice = read(), loaded = false;

  // Other scripts check these two, so both exist from the start.
  window.__daOptOut = choice !== 'granted';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { if (!window.__daOptOut) window.dataLayer.push(arguments); };

  function add(src) {
    var s = document.createElement('script');
    s.async = true; s.src = src; document.head.appendChild(s);
  }

  function load() {
    if (loaded) return;
    loaded = true;
    window.__daOptOut = false;
    window.gtag('js', new Date());
    if (CFG.ga) { window.gtag('config', CFG.ga); add('https://www.googletagmanager.com/gtag/js?id=' + CFG.ga); }
    if (CFG.gtm) {
      window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      add('https://www.googletagmanager.com/gtm.js?id=' + CFG.gtm);
    }
    if (CFG.clarity && !noClarity) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      add('https://www.clarity.ms/tag/' + CFG.clarity);
      window.clarity('consent');
    }
  }

  function clearCookies() {
    var parts = location.hostname.split('.');
    var domains = ['', location.hostname, '.' + parts.slice(-2).join('.')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^(_ga|_gid|_gat|_clck|_clsk)/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function set(value) {
    var was = choice;
    choice = value;
    try { localStorage.setItem(KEY, value); localStorage.removeItem(OLD); } catch (e) {}
    hide();
    if (value === 'granted') { load(); }
    else { window.__daOptOut = true; clearCookies(); if (was === 'granted') location.reload(); }
    document.dispatchEvent(new CustomEvent('da-consent', { detail: value }));
  }

  var es = (document.documentElement.lang || '').indexOf('es') === 0;
  var T = es ? {
    label: 'Opciones de privacidad',
    text: '¿Permite las estadísticas de visitas? Ayudan a mejorar este sitio. No se activan si usted no acepta.',
    yes: 'Aceptar', no: 'Rechazar', more: 'Aviso de privacidad (en inglés)', again: 'Opciones de privacidad'
  } : {
    label: 'Privacy choices',
    text: 'Allow visit statistics? They help me improve this site. They stay off unless you accept.',
    yes: 'Accept', no: 'Decline', more: 'Privacy notice', again: 'Privacy choices'
  };

  var box;
  function hide() { if (box) { box.remove(); box = null; } }
  function show() {
    if (box) return;
    box = document.createElement('section');
    box.className = 'da-consent';
    box.setAttribute('aria-label', T.label);
    box.innerHTML = '<p>' + T.text + ' <a href="' + CFG.privacy + '">' + T.more + '</a></p>' +
      '<div><button type="button" data-c="denied">' + T.no + '</button>' +
      '<button type="button" data-c="granted">' + T.yes + '</button></div>';
    box.addEventListener('click', function (e) {
      var v = e.target.getAttribute('data-c');
      if (v) set(v);
    });
    document.body.appendChild(box);
  }

  function ready() {
    var style = document.createElement('style');
    style.textContent =
      '.da-consent{position:fixed;left:.75rem;right:.75rem;bottom:.75rem;z-index:10000;max-width:34rem;margin:0 auto;padding:1rem;background:#fff;color:#16131f;border:2px solid #5b2a9e;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.3);font:400 .95rem/1.5 "DM Sans",Arial,sans-serif}' +
      '.da-consent p{margin:0 0 .75rem;color:#16131f}.da-consent a{color:#3d1a78;text-decoration:underline}' +
      '.da-consent div{display:flex;gap:.75rem}.da-consent button{flex:1;min-height:44px;font:600 1rem "DM Sans",Arial,sans-serif;border-radius:8px;border:2px solid #5b2a9e;background:#5b2a9e;color:#fff;cursor:pointer}' +
      '.da-consent-again{background:none;border:0;padding:.5rem 0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}' +
      '@media print{.da-consent,.da-consent-again{display:none}}';
    document.head.appendChild(style);
    var foot = document.querySelector('footer[role="contentinfo"], body > footer');
    if (foot) {
      var again = document.createElement('button');
      again.type = 'button'; again.className = 'da-consent-again'; again.textContent = T.again;
      again.addEventListener('click', show);
      (foot.querySelector('.footer-base') || foot).appendChild(again);
    }
    if (choice !== 'granted' && choice !== 'denied') show();
  }

  window.daConsent = { get: function () { return choice; }, set: set, show: show };
  if (choice === 'granted') load();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
