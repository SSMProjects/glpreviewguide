/* Shared script for the offer-matched GLP-1 pre-landers (products/sa/glp1-plans/rf/...).
   Each page sets: window.RFO = { offer: "AFFILIATE_URL or blank", page: "rfo-v1", angle: "quiz" }
   - Offer links (a.offerlink): sub2 = angle, sub3 = page, sub4 = which button. With advertising consent
     (and no GPC) sub1 = NewsBreak click ID (?nbclick=). Blank offer = buttons do nothing yet.
   - Sticky bottom button, on-page quiz, BMI check (nothing stored or sent), NewsBreak pixel (consent-gated). */
(function(){
  var C = window.RFO || {}, OFFER = C.offer || '', PAGE = C.page || 'rfo', DEF_ANGLE = C.angle || 'rfo', KEY = 'nb_attr_rfo';
  function clean(v){ v=(v||'').trim(); return (!v || v.length>200 || /[\s{}%<>"']/.test(v)) ? '' : v; }
  function consented(){
    if (navigator.globalPrivacyControl === true) return false;
    try { var c = window.GRConsent && window.GRConsent.get && window.GRConsent.get();
      return !!(c && c.decided === true && c.advertising === true && !c.saleOptOut && !c.gpc); } catch(e){ return false; }
  }
  function record(){
    if (!consented()) { try{ sessionStorage.removeItem(KEY); }catch(e){} return null; }
    var q = new URLSearchParams(location.search), r = { cid: clean(q.get('nbclick')), angle: clean(q.get('angle')) || DEF_ANGLE };
    if (r.cid) { try{ sessionStorage.setItem(KEY, JSON.stringify(r)); }catch(e){} return r; }
    try { return JSON.parse(sessionStorage.getItem(KEY)) || r; } catch(e){ return r; }
  }
  function update(){
    if (!OFFER) return;
    var r = record(), ang = (r && r.angle) || clean(new URLSearchParams(location.search).get('angle')) || DEF_ANGLE;
    document.querySelectorAll('a.offerlink').forEach(function(a){
      var u = new URL(OFFER);
      if (r && r.cid) u.searchParams.set('sub1', r.cid);
      u.searchParams.set('sub2', ang); u.searchParams.set('sub3', PAGE);
      a.href = u.toString(); a.rel = 'nofollow sponsored noopener'; a.removeAttribute('target');
    });
  }
  update();
  document.addEventListener('gr:consent', update);
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a.offerlink'); if (!a) return;
    if (!OFFER) { e.preventDefault(); return; }
    update();
    var pos = clean(a.getAttribute('data-cta'));
    if (pos) { var u = new URL(a.href); u.searchParams.set('sub4', pos); a.href = u.toString(); }
  }, true);

  /* sticky bottom button: after the hero, hidden near the footer */
  var st = document.getElementById('stick'), hero = document.querySelector('.hero'), foot = document.querySelector('.foot');
  if (st && hero) {
    var onScroll = function(){
      var past = hero.getBoundingClientRect().bottom < 0;
      var nearFoot = foot && foot.getBoundingClientRect().top < innerHeight;
      st.classList.toggle('on', past && !nearFoot);
    };
    addEventListener('scroll', onScroll, {passive:true}); onScroll();
  }

  /* quiz: .quiz [data-step] steps, .opt[data-next] buttons, progress dots */
  document.querySelectorAll('.quiz').forEach(function(qz){
    var steps = qz.querySelectorAll('.qstep'), dots = qz.querySelectorAll('.qprog i');
    function go(n){ steps.forEach(function(s,i){ s.classList.toggle('on', i===n); }); dots.forEach(function(d,i){ d.classList.toggle('on', i<=n); }); }
    qz.addEventListener('click', function(e){
      var b = e.target.closest('button.opt'); if (!b) return;
      var n = +b.getAttribute('data-next'); go(n);
      if (n === steps.length-1) { var top = qz.getBoundingClientRect().top + scrollY - 90; scrollTo({top: top, behavior:'smooth'}); }
    });
  });

  /* BMI check */
  var f = document.getElementById('bmi-form');
  if (f) f.addEventListener('submit', function(e){
    e.preventDefault();
    var ft = +document.getElementById('bmi-ft').value, inch = +document.getElementById('bmi-in').value, lb = +document.getElementById('bmi-lb').value;
    var out = document.getElementById('bmi-out'), h = ft*12+inch;
    if (!ft || !lb || h < 48 || lb < 70) { out.className='calc-out on'; out.innerHTML='<p>Please enter your height and weight.</p>'; return; }
    var bmi = Math.round(703*lb/(h*h)*10)/10, msg;
    if (bmi >= 30) msg = 'That’s <b>in the range where GLP-1 treatment is usually considered</b>. A licensed provider still reviews your full health history.';
    else if (bmi >= 27) msg = 'You <b>may qualify if you also have a weight-related condition</b>, such as high blood pressure or high cholesterol.';
    else msg = 'That’s usually <b>below the range</b> where GLP-1 treatment is considered. Your own doctor can talk through other options.';
    out.className = 'calc-out on';
    out.innerHTML = '<div class="k">Your BMI</div><div class="v">' + bmi + '</div><p>' + msg + '</p>';
    var cta = document.getElementById('bmi-cta'); if (cta) cta.textContent = bmi >= 27 ? 'See If I Qualify' : 'Get Started';
  });

  /* NewsBreak pixel: only with advertising consent (no GPC) */
  var ID = 'ID-2108290371330486274', loaded = false;
  function load(){
    if (loaded || !consented()) return; loaded = true;
    !(function (e, n, t, i, p, a, s) {
      e[i] || (((p = e[i] = function () { p.process ? p.process.apply(p, arguments) : p.queue.push(arguments); }).queue = []),
        (p.t = +new Date()), ((a = n.createElement(t)).async = 1),
        (a.src = 'https://static.newsbreak.com/business/tracking/nbpixel.js?t=' + 864e5 * Math.ceil(new Date() / 864e5)),
        (s = n.getElementsByTagName(t)[0]).parentNode.insertBefore(a, s));
    })(window, document, 'script', 'nbpix');
    window.nbpix('init', ID); window.nbpix('event', 'pageload'); window.nbpix('event', 'view_content');
  }
  load(); document.addEventListener('gr:consent', load);
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a.offerlink');
    if (!a || !loaded || !window.nbpix) return;
    window.nbpix('event', 'click_button');
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); var href = a.href; setTimeout(function(){ location.href = href; }, 300);
  });
})();
