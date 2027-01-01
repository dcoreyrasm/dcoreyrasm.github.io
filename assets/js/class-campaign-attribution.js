/* First-party class campaign source. No cookies, storage, or unique visitor identifiers. */
(function () {
  'use strict';
  var tag = document.currentScript;
  var campaign = tag && tag.getAttribute('data-campaign');
  var allowed = {
    tcp: ['ig-0101','tt-0101','bs-0115','ig-0129','tt-0129','bs-0129','ig-0208','tt-0208','bs-0208','ig-0218','tt-0218','bs-0218'],
    ptcw: ['ig-0101']
  };
  if (!Object.prototype.hasOwnProperty.call(allowed, campaign)) return;
  var source = location.hash.slice(1);
  if (allowed[campaign].indexOf(source) === -1) return;
  // Clear only an approved campaign fragment before analytics or other scripts load.
  // Ordinary section anchors are not changed. If the URL cannot be cleaned, do not attribute.
  try { history.replaceState(history.state, '', location.pathname + location.search); }
  catch (err) { return; }
  var sentVisit = false;
  var eventBase = campaign + '_' + source.replace('-', '_');
  var paid = campaign === 'ptcw';
  function analyticsAllowed() {
    return window.daConsent && window.daConsent.get() === 'granted' &&
      !window.__daOptOut && typeof window.gtag === 'function';
  }
  function visit() {
    if (!sentVisit && analyticsAllowed()) {
      sentVisit = true;
      window.gtag('event', eventBase + '_visit');
    }
  }
  function ready() {
    // An event is a visit or a click, never a registration or a completed purchase.
    visit();
    document.addEventListener('da-consent', visit);
    var checkout = [];
    var control = document.getElementById('da-campaign-payment-opt-in');
    var panel = document.getElementById('da-campaign-payment');
    var stripePaths = [
      '/8x27sMcVx6SLbGy8Xb6J20B', '/14AcN69Jl5OH6megpD6J20x',
      '/bJe5kE2gT3GzcKC1uJ6J20y', '/eVq28sdZB4KDdOG0qF6J20z',
      '/fZuaEY6x9cd511U7T76J20A'
    ];
    var zoomPath = '/meeting/register/uh8Xyd3BQuSAainnwx4_nw';
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (link) {
      var url;
      try { url = new URL(link.href); } catch (err) { return; }
      var isPayment = paid && url.origin === 'https://buy.stripe.com' &&
        stripePaths.indexOf(url.pathname) !== -1 && !url.searchParams.has('client_reference_id');
      var isRegistration = !paid && url.origin === 'https://us06web.zoom.us' && url.pathname === zoomPath;
      if (!isPayment && !isRegistration) return;
      if (isPayment) checkout.push({link:link, original:link.getAttribute('href')});
      link.addEventListener('click', function () {
        if (analyticsAllowed()) window.gtag('event', eventBase + '_signup_click');
      });
    });
    // Checkout attribution is a separate, optional affirmative choice.
    // Keep the ordinary checkout URLs untouched until the visitor checks the box.
    if (paid && control && panel && checkout.length) {
      function update() {
        checkout.forEach(function (entry) {
          if (!control.checked) { entry.link.setAttribute('href', entry.original); return; }
          var url = new URL(entry.original);
          url.searchParams.set('client_reference_id', 'ptcw-2027-' + source);
          entry.link.setAttribute('href', url.href);
        });
      }
      control.checked = false;
      update();
      panel.hidden = false;
      control.addEventListener('change', update);
      window.addEventListener('pageshow', function (e) {
        if (e.persisted) { control.checked = false; update(); }
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
