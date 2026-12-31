/* Outside content (YouTube, Substack, MailerLite forms) loads only when the
   visitor asks for it. Until then nothing is requested from those companies. */
(function () {
  'use strict';
  var BTN = 'font:600 1rem Arial,sans-serif;min-height:44px;padding:.6rem 1.2rem;border-radius:8px;border:2px solid #c084fc;background:#5b2a9e;color:#fff;cursor:pointer';

  function holder(provider, label) {
    return '<!doctype html><meta charset="utf-8"><body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6rem;padding:.75rem;box-sizing:border-box;background:#1a1330;color:#fff;font:400 .85rem/1.4 Arial,sans-serif;text-align:center">' +
      '<button type="button" style="' + BTN + '">' + label + '</button><div>Loads from ' + provider + ', which receives data about your visit.</div></body>';
  }

  function frame(f) {
    var url = f.getAttribute('data-src');
    var substack = url.indexOf('substack.com') !== -1;
    f.addEventListener('load', function () {
      var doc = f.hasAttribute('srcdoc') && f.contentDocument;
      var b = doc && doc.querySelector('button');
      if (!b) return;
      b.addEventListener('click', function () {
        // A fresh frame, so the player loads at once and reliably.
        var player = f.cloneNode(false);
        player.removeAttribute('srcdoc');
        player.removeAttribute('loading');
        player.src = url;
        f.parentNode.replaceChild(player, f);
        player.focus();
      });
    });
    f.srcdoc = holder(substack ? 'Substack' : 'YouTube', substack ? 'Show signup box' : 'Load video');
  }

  var mlAsked = false;
  function mailerlite() {
    if (mlAsked) return;
    mlAsked = true;
    window.ml = window.ml || function () { (window.ml.q = window.ml.q || []).push(arguments); };
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://assets.mailerlite.com/js/universal.js';
    document.head.appendChild(s);
    window.ml('account', '2474527');
  }

  function start() {
    Array.prototype.forEach.call(document.querySelectorAll('iframe[data-src]'), frame);
    Array.prototype.forEach.call(document.querySelectorAll('.ml-embedded'), function (box) {
      var wrap = document.createElement('div');
      wrap.innerHTML = '<button type="button" style="' + BTN + '">Show signup form</button><p style="font-size:.85rem;margin-top:.5rem">The form loads from MailerLite. <a href="/privacy.html">Privacy notice</a></p>';
      box.parentNode.insertBefore(wrap, box);
      wrap.querySelector('button').addEventListener('click', function () {
        wrap.remove();
        mailerlite();
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
