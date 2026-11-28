(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  /* quiet reveal on scroll (inner pages have no other reveal script) */
  var items = $$('#process .reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* timeline progress */
  var tl = $('#tl'), tlSteps = $$('.tl-step');
  function tlFrame() {
    if (!tl) return;
    var r = tl.getBoundingClientRect(), vh = window.innerHeight;
    var p = reduce ? 1 : clamp((vh * 0.62 - r.top) / (r.height * 0.9));
    tl.style.setProperty('--p', p.toFixed(3));
    tlSteps.forEach(function (s) {
      var n = s.querySelector('.tl-node').getBoundingClientRect();
      s.classList.toggle('lit', reduce || n.top + n.height / 2 < vh * 0.62);
    });
  }
  window.addEventListener('scroll', tlFrame, { passive: true });
  window.addEventListener('resize', tlFrame);
  tlFrame();

  /* request form */
  var rq = $('#rq');
  if (!rq) return;
  var err = $('#rqErr'), phoneIn = rq.elements.phone;
  phoneIn.addEventListener('input', function () {
    var d = phoneIn.value.replace(/\D/g, '').slice(0, 10), o = d;
    if (d.length > 6) o = '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
    else if (d.length > 3) o = '(' + d.slice(0, 3) + ') ' + d.slice(3);
    phoneIn.value = o;
  });
  /* what needs to go: dropdown */
  var dd = $('#dd'), ddBtn = $('#ddBtn'), ddPanel = $('#ddPanel'), ddVal = $('#ddVal');
  function ddShut() { ddPanel.hidden = true; ddBtn.setAttribute('aria-expanded', 'false'); dd.classList.remove('open'); }
  function ddShow() {
    var v = $$('input[name=item]:checked', rq).map(function (c) { return c.value; });
    ddVal.textContent = v.length ? v.join(', ') : 'Select all that apply';
    ddVal.classList.toggle('has', v.length > 0);
  }
  ddBtn.addEventListener('click', function () {
    var open = ddPanel.hidden;
    ddPanel.hidden = !open; ddBtn.setAttribute('aria-expanded', String(open)); dd.classList.toggle('open', open);
  });
  ddPanel.addEventListener('change', ddShow);
  document.addEventListener('click', function (e) { if (!dd.contains(e.target)) ddShut(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ddPanel.hidden) { ddShut(); ddBtn.focus(); } });

  /* service pages preselect what the visitor came for */
  var preset = rq.getAttribute('data-preset'), kind = rq.getAttribute('data-kind');
  if (preset) { var box = $('input[name=item][value="' + preset + '"]', rq); if (box) { box.checked = true; ddShow(); } }
  if (kind) { var k = $('input[name=kind][value="' + kind + '"]', rq); if (k) k.checked = true; }

  $$('input', rq).forEach(function (i) { i.addEventListener('input', function () { i.classList.remove('bad'); err.hidden = true; }); });
  var SMS = '+17024838279', phoneOn = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  function smsHref(body) { return 'sms:' + SMS + '?&body=' + encodeURIComponent(body); }
  rq.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = rq.elements, name = f.name.value.trim(), digits = f.phone.value.replace(/\D/g, '');
    var bad = [], address = f.address.value.trim();
    if (!name) bad.push(f.name);
    if (digits.length < 10) bad.push(f.phone);
    if (!address) bad.push(f.address);
    if (bad.length) {
      bad.forEach(function (i) { i.classList.add('bad'); });
      err.textContent = bad.length > 1 ? 'Please fill in your name, a 10-digit phone number and the address of the job.'
        : bad[0] === f.name ? 'Please add your name so we know who is texting.'
        : bad[0] === f.phone ? 'Please enter a 10-digit phone number.' : 'Please add the address of the job so we can quote it.';
      err.hidden = false; bad[0].focus(); return;
    }
    var items = $$('input[name=item]:checked', rq).map(function (c) { return c.value; });
    var lines = [
      'Hi Swift Junk Removal, this is ' + name + '. I would like a quote.',
      'Job type: ' + rq.querySelector('input[name=kind]:checked').value,
      'What needs to go: ' + (items.join(', ') || 'Not sure yet')
    ];
    lines.push('Address: ' + address);
    lines.push('Phone: ' + f.phone.value.trim());
    if (f.message.value.trim()) lines.push('Details: ' + f.message.value.trim());
    var body = lines.join('\n');
    $('#rqPreview').textContent = body;
    $('#rqSms').href = smsHref(body);
    $('#rqThanks').textContent = phoneOn ? 'Your text is ready. Press send.' : 'Copy this and text it to us.';
    $('#rqHow').innerHTML = phoneOn
      ? 'Your Messages app should have opened with this typed out. Press <strong>send</strong> to text it to Swift Junk Removal. We do not receive it until you do.'
      : 'Texting works from a phone. Copy the message below and send it to <strong>(702) 483-8279</strong>, or open this page on your phone. We do not receive anything until you send the text.';
    rq.classList.toggle('desk', !phoneOn);
    if (window.gtag) gtag('event', 'conversion', { send_to: 'AW-341570209/_a2NCIr88cAdEKHl76IB' });
    $('.rq-form', rq).hidden = true; $('#rqDone').hidden = false;
    rq.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (phoneOn) window.location.href = smsHref(body);
  });
  $('#rqCopy').addEventListener('click', function () {
    var t = $('#rqPreview').textContent, b = this, done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy the message'; }, 2000); };
    function fallback() {
      var r = document.createRange(); r.selectNodeContents($('#rqPreview'));
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { document.execCommand('copy'); done(); } catch (x) {}
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
  });
  $('#rqEdit').addEventListener('click', function () { $('#rqDone').hidden = true; $('.rq-form', rq).hidden = false; });
})();
