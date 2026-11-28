(function () {
  'use strict';
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dock = document.querySelector('.dock'), cta = document.getElementById('contact'), media = document.getElementById('heroMedia');
  function frame() {
    var vh = window.innerHeight;
    if (media) {
      var top = media.getBoundingClientRect().top;
      var p = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.8 - top) / (vh * 0.5)));
      media.style.setProperty('--p', p.toFixed(4));
    }
    if (!dock || !cta) return;
    dock.classList.toggle('on', window.scrollY > vh * 0.5);
    dock.classList.toggle('hide', cta.getBoundingClientRect().top < vh * 0.6);
  }
  window.addEventListener('scroll', frame, { passive: true });
  window.addEventListener('resize', frame);
  frame();

  /* quiet reveal on scroll */
  var items = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  $$('.acc-q').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      $$('.acc-q').forEach(function (o) { o.setAttribute('aria-expanded', 'false'); });
      b.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  });
})();
