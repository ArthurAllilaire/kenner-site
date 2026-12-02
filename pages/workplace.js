/* workplace.js: the Workplace page draft (pages/draft/workplace.html). One thing: the stage (#say), in three states.
   1  the sentence is typed into the ask box      2  Kenner's plan is typed under the sentence      3  the six steps arrive
   The section gets .wp-on and its stepper shows. Then one of three ways:
   On scroll (a window at least 900px wide and 680px high, or a narrower one at least 560px high such as a phone; motion allowed): the section gets .is-pin, its inside stays under the
     nav, and how far the page has moved through it says which state shows. Coming to state 1 or 2 for the first time types
     its text; after that it stands. In state 3 the steps arrive one after the other as the page moves on, and the view moves
     along the canvas at an even pace, each step passing through the middle of the window. A press on the
     stepper moves the page to that state. Nothing starts before half of the stage has been in view.
   By itself (a lower window, motion allowed): the first time half of the stage is in view it plays 1, 2, 3 once and stays
     on 3; the canvas can be moved sideways. A press on the stepper goes to that state and plays on from there.
   Reduced motion: nothing is typed and nothing plays; the stage starts on 3, complete, and the stepper only switches.
   Without this script the section shows state 3 complete (workplace.css part 2). */
(function(){
  var sec = document.getElementById('say');
  if (!sec || !window.matchMedia || !window.requestAnimationFrame) return;
  var still = matchMedia('(prefers-reduced-motion:reduce)'),
      roomy = matchMedia('(min-width:900px) and (min-height:680px), (max-width:899.98px) and (min-height:560px)');
  var inner = sec.querySelector('.wp-pinbox'), bar = document.querySelector('.nav');
  var nav = sec.querySelector('.wp-nav'), tabs = [].slice.call(nav.querySelectorAll('button'));
  var say = sec.querySelector('[data-wp="say"]'), plan = sec.querySelector('[data-wp="plan"]');
  var view = sec.querySelector('.wp-view'), canvas = sec.querySelector('.wp-canvas'), mk = sec.querySelector('.wp-mk');
  var steps = [].slice.call(sec.querySelectorAll('.wp-step')), wires = [].slice.call(sec.querySelectorAll('.wp-wires path'));
  var SAY = say.textContent, PLAN = plan.textContent, PH = say.getAttribute('data-ph');
  var S2 = .13, S3 = .34;                  /* where on the way through the section states 2 and 3 begin */
  var ARRIVE = [0, .12, .32, .52, .72, .72]; /* when each step arrives, as a share of state 3 (the last two together) */
  var CAM = [[0, 125], [.2, 435], [.4, 745], [.6, 1055], [.82, 1365], [1, 1365]];   /* where the view's middle is on the canvas, by that share: on each step in turn */
  var GO = [.03, .2, .99];                 /* where a press on the stepper takes the page */
  var run = 0, timers = [], cur = 0, shown = -2, pin = false, seen = false, tick = 0, typed = [false, false];
  function wait(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function stop(){ timers.forEach(clearTimeout); timers = []; run++; }
  function show(el, text, ph){ el.textContent = text; el.classList.toggle('wp-ph', !!ph); }
  function type(el, text, per, done){
    var mine = run, n = 0, c = document.createElement('i'), tx = document.createTextNode('');
    c.className = 'wp-caret'; show(el, ''); el.appendChild(tx); el.appendChild(c);
    (function next(){
      if (mine !== run) return;
      tx.nodeValue = text.slice(0, ++n);
      if (n < text.length) wait(next, per); else wait(function(){ if (mine === run){ c.remove(); done(); } }, 500);
    })();
  }
  /* the steps up to k are there (k = -1: none), and the mark is on the newest; of the two last ones, on the person's */
  function built(k){
    if (k === shown) return;
    shown = k;
    steps.forEach(function(s, i){ s.classList.toggle('in', i <= k); s.classList.toggle('on', i === k || k >= 4 && i >= 4); });
    wires.forEach(function(w){ w.classList.toggle('in', +w.getAttribute('data-k') <= k); });
    var on = steps[k >= 4 ? 5 : Math.max(0, k)];
    mk.classList.toggle('in', k >= 0);
    mk.style.setProperty('--mx', (on.offsetLeft + 16) + 'px'); mk.style.setProperty('--my', (on.offsetTop - 16) + 'px');
  }
  /* where the view is on the canvas, q from 0 to 1: its middle goes from step to step at an even pace (until 2026-12-02 it eased in and
     out at every step, under a transition that started again with every scroll event: on a phone that stopped and started,
     Lennart: "really jittery"). The canvas follows the place the page asks for a little behind, frame by frame, and is moved
     directly, without a variable its six steps would have to be styled again for. now: put it there at once */
  var camX = 0, camTo = 0, camT = 0, camRaf = 0;
  function camSet(){ canvas.style.transform = 'translate3d(' + camX.toFixed(1) + 'px,0,0)'; }
  function camStep(t){
    var dt = Math.min(64, Math.max(0, t - camT)); camT = t;
    camX += (camTo - camX) * (1 - Math.exp(-dt / 85));
    if (Math.abs(camTo - camX) < .4){ camX = camTo; camRaf = 0; } else camRaf = requestAnimationFrame(camStep);
    camSet();
  }
  function pan(q, now){
    var i = 1; while (i < CAM.length - 1 && q > CAM[i][0]) i++;
    var a = CAM[i - 1], b = CAM[i], u = Math.min(1, Math.max(0, (q - a[0]) / (b[0] - a[0])));
    camTo = view.clientWidth / 2 - (a[1] + (b[1] - a[1]) * u);
    if (now){ camX = camTo; camSet(); }
    else if (!camRaf){ camT = performance.now(); camRaf = requestAnimationFrame(camStep); }
  }
  function mark(n){
    cur = n;
    sec.classList.remove('is-1', 'is-2', 'is-3'); sec.classList.add('is-' + n);
    tabs.forEach(function(b, k){ b.classList.toggle('is-done', k + 1 < n); if (k + 1 === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }
  /* play: type this state's text, or let the steps arrive; chain: go on to the next state afterwards (not on scroll) */
  function go(n, play, chain){
    stop(); mark(n);
    if (n === 1){
      if (!play || typed[0]) show(say, SAY); else type(say, SAY, 22, function(){ typed[0] = true; if (chain) wait(function(){ go(2, true, true); }, 500); });
    } else if (n === 2){
      show(say, PH, true);
      if (!play || typed[1]) show(plan, PLAN); else wait(function(){ type(plan, PLAN, 14, function(){ typed[1] = true; if (chain) wait(function(){ go(3, true, true); }, 1100); }); }, 450);   /* the thread opens first */
      if (play && !typed[1]) show(plan, '');
    } else {
      show(say, PH, true); show(plan, PLAN);
      if (pin) return;                     /* on scroll, place() lets the steps arrive */
      if (!play){ built(5); return; }
      var mine = run; built(-1); view.scrollLeft = 0;
      [0, 1, 2, 3, 5].forEach(function(k, i){ wait(function(){
        if (mine !== run) return;
        built(k);
        if (view.scrollTo) view.scrollTo({left: steps[k].offsetLeft, behavior: 'smooth'});   /* the view's padding puts that step in the middle */
      }, 350 + i * 650); });
    }
  }
  function top(){ return bar ? Math.round(bar.getBoundingClientRect().bottom) : 60; }
  function range(){ return sec.offsetHeight - inner.offsetHeight; }
  function place(){
    tick = 0;
    if (!pin || !seen) return;
    var r = range(), p = r > 0 ? Math.min(1, Math.max(0, (top() - sec.getBoundingClientRect().top) / r)) : 0;
    var n = p < S2 ? 1 : p < S3 ? 2 : 3;
    if (n !== cur) go(n, true, false);
    if (n === 3){
      var q = Math.min(1, (p - S3) / (1 - S3) / .86), k = -1;
      ARRIVE.forEach(function(a, i){ if (q >= a) k = i; });
      built(k); pan(q);
    }
  }
  function later(){ if (pin && !tick) tick = requestAnimationFrame(place); }
  function mode(){
    pin = roomy.matches && !still.matches;
    sec.classList.toggle('is-pin', pin);
    if (pin){ sec.style.setProperty('--wp-top', top() + 'px'); pan(0, true); } else { if (camRaf){ cancelAnimationFrame(camRaf); camRaf = 0; } canvas.style.transform = ''; }
    if (!pin) go(3, false);
    else if (seen){ cur = 0; shown = -2; place(); }
    else { stop(); mark(1); show(say, PH, true); built(-1); }   /* waiting: the empty ask box */
  }
  sec.classList.add('wp-on'); nav.hidden = false;
  mode();
  tabs.forEach(function(b, k){ b.addEventListener('click', function(){
    if (!pin) typed = [false, false];   /* a press plays it again */
    if (pin) window.scrollTo({top: sec.getBoundingClientRect().top + window.scrollY - top() + range() * GO[k]});
    else go(k + 1, !still.matches, true);
  }); });
  window.addEventListener('scroll', later, {passive: true});
  window.addEventListener('resize', function(){ if (pin) sec.style.setProperty('--wp-top', top() + 'px'); later(); });
  [still, roomy].forEach(function(m){ if (m.addEventListener) m.addEventListener('change', mode); else m.addListener(mode); });
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      if (!es[0].isIntersecting) return;
      io.disconnect(); seen = true;
      if (still.matches) return;
      if (pin){ cur = 0; place(); } else go(1, true, true);
    }, {threshold: .4});
    io.observe(inner);
  } else seen = true;
})();
