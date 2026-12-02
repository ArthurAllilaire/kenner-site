/* home-hero8.js: the home hero (index.html, section .h8). Loaded with defer. Styles: pages/home-hero8.css.
   1. every chip runs from its start (data-x, a share of the width; data-y, px from the stage's top) into the nearer end of the ask
      box, shrinking and fading; data-p is where it stands in the loop at the start, and in the still picture;
   2. the plug line counts the systems as their first record arrives;
   3. example questions are typed into the ask box, one after the other.
   Motion is transform and opacity only, and rests while the hero is off screen. With reduced motion nothing runs.
   Parts 1 to 3 belong to the chat stage (.h8-stage, ?hero=ask). The stage shown since 2026-12-01 is the photograph row:
   0. the photograph row (.h9-stage): three slides, the one in turn in the middle. The row follows the mouse or a finger,
      a quick flick or a drag past the half goes to the next slide (so does a sideways swipe on a trackpad), and it settles on a spring that starts with the speed
      the hand had. Past the first or the last slide it gives a third of the way and comes back. A press on a strip, or the
      focus entering a slide, brings that slide in. On every frame each picture is framed for where its slide is: full in
      the middle, as a strip at the side (the measures are in pages/home-hero8.css part 9). With reduced motion the row
      jumps instead of settling. */
(function(){
  'use strict';
  var stage = document.querySelector('.h9-stage');
  if (!stage || !stage.offsetWidth || !window.requestAnimationFrame) return;   /* not shown (?hero=ask, ?hero=vans) */
  var track = stage.querySelector('.h9-track'), slides = [].slice.call(track.children), dots = [].slice.call(stage.querySelectorAll('.h9-dots i'));
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var n = slides.length, mid = (n - 1) / 2, cur = 0, pitch = 1, edge = 0, x = 0, v = 0, to = 0, raf = 0, last = 0;
  var K = 260, C = 30;   /* the spring: quick, and it does not swing past */
  var pics = slides.map(function(s, k){ if (s.classList.contains('is-on')) cur = k; return {img: s.querySelector('.h9-pic img')}; });

  /* where the row stands with slide i in the middle */
  function rest(i){ return (mid - i) * pitch; }

  function measure(){
    var W = slides[0].offsetWidth, H = slides[0].offsetHeight, gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    var margin = Math.max(0, (stage.clientWidth - W) / 2), strip = Math.max(0, margin - gap);
    pitch = W + gap; edge = margin / pitch;   /* edge: how far a slide is from the middle when its outer side reaches the window's */
    slides.forEach(function(s, k){
      var p = pics[k], im = p.img, at = getComputedStyle(im).objectPosition.split(' '), cs = getComputedStyle(s);
      var a = (+im.getAttribute('width') / +im.getAttribute('height')) || 4 / 3;
      var px = parseFloat(cs.getPropertyValue('--h9-px')), pk = parseFloat(cs.getPropertyValue('--h9-pk'));
      if (isNaN(px)) px = .5;
      if (isNaN(pk)) pk = 1;
      var w0 = Math.max(W, H * a), h0 = w0 / a, w1 = Math.max(pk * H * a, strip), h1 = w1 / a;
      p.x0 = -(w0 - W) * (parseFloat(at[0]) || 0) / 100; p.y0 = -(h0 - H) * (parseFloat(at[1]) || 0) / 100;   /* in the middle */
      p.s1 = w1 / w0; p.y1 = -(h1 - H) / 2;                                                                    /* as a strip */
      p.xl = W - strip - (w1 - strip) * px;   /* as the strip on the left its seen part is its right end */
      p.xr = -(w1 - strip) * px;              /* on the right, its left end */
      im.style.width = w0.toFixed(2) + 'px'; im.style.height = h0.toFixed(2) + 'px';
    });
    stage.classList.add('h9-live');
    stage.classList.toggle('h9-thin', strip < 56);   /* no strip wide enough to say there is more: the three marks say it */
  }
  function frame(){
    track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    for (var k = 0; k < n; k++){
      var p = pics[k], d = k - mid + x / pitch, t = edge < 1 ? Math.min(1, Math.max(0, (Math.abs(d) - edge) / (1 - edge))) : 0;
      var x1 = d < 0 ? p.xl : p.xr;
      p.img.style.transform = 'translate3d(' + (p.x0 + (x1 - p.x0) * t).toFixed(2) + 'px,' + (p.y0 + (p.y1 - p.y0) * t).toFixed(2) + 'px,0) scale(' + (1 + (p.s1 - 1) * t).toFixed(4) + ')';
    }
  }
  function step(now){
    var dt = Math.min(.032, (now - last) / 1000); last = now;
    v += (-K * (x - to) - C * v) * dt; x += v * dt;
    if (Math.abs(x - to) < .3 && Math.abs(v) < 8){ x = to; v = 0; raf = 0; } else raf = requestAnimationFrame(step);
    frame();
  }
  function go(i, speed){
    i = Math.max(0, Math.min(n - 1, i));
    if (i !== cur){
      cur = i;
      slides.forEach(function(s, k){ s.classList.toggle('is-on', k === cur); });
      dots.forEach(function(d, k){ d.classList.toggle('is-on', k === cur); });
    }
    to = rest(cur);
    if (still.matches){ if (raf){ cancelAnimationFrame(raf); raf = 0; } x = to; v = 0; frame(); return; }
    v = speed || 0;
    if (!raf){ last = performance.now(); raf = requestAnimationFrame(step); }
  }
  function lay(){ measure(); if (raf){ cancelAnimationFrame(raf); raf = 0; } x = to = rest(cur); v = 0; frame(); }

  /* the hand */
  var drag = null, moved = false;
  stage.addEventListener('pointerdown', function(e){
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY, at: 0, on: false, pts: []}; moved = false;
  });
  stage.addEventListener('pointermove', function(e){
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x;
    if (!drag.on){
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;   /* not yet, or the page is being moved up or down */
      drag.on = moved = true; drag.x = e.clientX; drag.at = x; dx = 0;                /* the row is taken where it is, even on its way */
      if (raf){ cancelAnimationFrame(raf); raf = 0; }
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      stage.classList.add('h9-drag');
    }
    var nx = drag.at + dx, hi = rest(0), lo = rest(n - 1);
    if (nx > hi) nx = hi + (nx - hi) * .3; else if (nx < lo) nx = lo + (nx - lo) * .3;
    x = nx; drag.pts.push([e.timeStamp, e.clientX]); if (drag.pts.length > 5) drag.pts.shift();
    frame();
  });
  function drop(e){
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    if (!d.on) return;
    stage.classList.remove('h9-drag');
    var a = d.pts[0], b = d.pts[d.pts.length - 1], speed = 0;
    if (a && b[0] > a[0] && e.timeStamp - b[0] < 90) speed = Math.max(-3000, Math.min(3000, (b[1] - a[1]) / (b[0] - a[0]) * 1000));   /* px a second; none if the hand rested first */
    var i = Math.round(mid - x / pitch);
    if (i === cur && Math.abs(speed) > 350) i = cur + (speed < 0 ? 1 : -1);   /* a flick */
    go(i, speed);
  }
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);
  /* after a drag the press that ends it opens nothing; a press on a strip brings its slide in */
  stage.addEventListener('click', function(e){
    if (moved){ moved = false; e.preventDefault(); e.stopPropagation(); return; }
    var s = e.target.closest ? e.target.closest('.h9-shot') : null, k = slides.indexOf(s);
    if (k >= 0 && k !== cur){ e.preventDefault(); go(k); }
  }, true);
  stage.addEventListener('focusin', function(e){
    var s = e.target.closest ? e.target.closest('.h9-shot') : null, k = slides.indexOf(s);
    if (k >= 0 && k !== cur) go(k);
  });
  stage.addEventListener('keydown', function(e){
    if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1);
  });
  /* two fingers sideways on a trackpad (or a wheel that turns sideways): the row follows them, and past a sixth of a slide
     it goes on to the next one. A trackpad keeps sending the swipe's tail after the fingers have left; until that has died
     down nothing more happens, unless the movement grows again, which is a new swipe */
  var roll = 0, quiet = 0, held = false, since = 0, was = 0;
  stage.addEventListener('wheel', function(e){
    var dx = e.deltaX * (e.deltaMode === 1 ? 16 : 1), ax = Math.abs(dx);
    if (ax <= Math.abs(e.deltaY) || drag) return;   /* the page is being moved up or down */
    e.preventDefault();                             /* and the browser does not take it for "back" */
    clearTimeout(quiet);
    quiet = setTimeout(function(){ held = false; was = 0; if (roll){ roll = 0; go(cur); } }, 140);
    if (held){
      if (ax > was + 6 && e.timeStamp - since > 260) held = false; else { was = ax; return; }
    }
    was = ax;
    if ((cur === 0 && roll - dx > 0) || (cur === n - 1 && roll - dx < 0)) dx *= .3;   /* past an end it gives a third */
    roll -= dx;
    if (Math.abs(roll) > pitch / 6 && cur - (roll > 0 ? 1 : -1) >= 0 && cur - (roll > 0 ? 1 : -1) < n){
      var next = cur - (roll > 0 ? 1 : -1);
      roll = 0; held = true; since = e.timeStamp; go(next, -dx * 30);
      return;
    }
    if (raf){ cancelAnimationFrame(raf); raf = 0; }
    x = rest(cur) + roll; v = 0; frame();
  }, {passive: false});
  lay();
  window.addEventListener('resize', lay);
  window.addEventListener('load', lay);
})();
(function(){
  'use strict';
  var root = document.querySelector('[data-h8]');
  if (!root || getComputedStyle(root).display === 'none') return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (getComputedStyle(root.querySelector('.h8-stage')).display === 'none') return;   /* the photograph stage stands in its place (?hero=ask shows this one) */
  var st = root.querySelector('.h8-stage'), ask = root.querySelector('.h8-ask'), tx = root.querySelector('.h8-ask-tx'), count = root.querySelector('[data-h8-count]');
  var recs = [].slice.call(root.querySelectorAll('.h8-rec')), systems = root.querySelectorAll('.h8-rec[data-sys]').length;
  var PH = tx.getAttribute('data-ph'), DUR = 13000, anims = [], timers = [], lastW = 0, geo = [], held = null, resting = false;
  /* each question names another kind of equipment (2026-11-20): this is where the industries show, in place of the old hero's rotating word */
  var QS = ['Which chiller jobs have no invoice', 'What fixed the door fault on elevator 3 last time', 'Which forklift contracts are up for renewal this quarter', 'Draft a quote for the heat pump’s worn expansion vessel', 'Which fire panels are due for inspection next month', 'Which vans carry a compressor for the rooftop unit'];
  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function stop(){
    anims.forEach(function(a){ try { a.cancel(); } catch (e) {} }); anims = []; timers.forEach(clearTimeout); timers = [];
    geo.forEach(function(g){ if (!g) return; clearTimeout(g.wait); if (g.back) { g.back.onfinish = null; g.back.cancel(); } }); geo = [];
    if (held) { held.el.classList.remove('h8-held'); root.classList.remove('h8-dragging'); held = null; }
  }
  function n1(x){ return x.toFixed(1); }
  /* how long the round has been running: the clock of any chip that is in it */
  function elapsed(){ for (var k = 0; k < geo.length; k++) if (geo[k] && geo[k].anim) return geo[k].anim.currentTime || 0; return 0; }
  function say(k){ count.textContent = 'Service work orders' + (k > 0 ? ' and ' + k + ' more' : ''); }
  function typeLoop(){
    var i = 0;
    if (still) { tx.textContent = QS[0]; tx.classList.add('h8-typed'); return; }
    tx.textContent = PH; tx.classList.remove('h8-typed');
    (function next(){
      var Q = QS[i % QS.length], t = 1100; i++;
      Q.split('').forEach(function(_, k){ later(function(){ tx.textContent = Q.slice(0, k + 1); tx.classList.add('h8-typed'); }, t + k * 42); });
      t += Q.length * 42 + 2000;
      later(function(){ tx.textContent = PH; tx.classList.remove('h8-typed'); }, t);
      later(next, t + 500);
    })();
  }
  function run(){
    stop();
    var s = st.getBoundingClientRect(), b = ask.getBoundingClientRect(), W = st.clientWidth, seen = 0;
    var box = {l: b.left - s.left, r: b.right - s.left, cy: b.top - s.top + b.height / 2}, inset = Math.min(86, b.width * .2);
    lastW = W;
    recs.forEach(function(el, i){
      var hx = parseFloat(el.getAttribute('data-x')) * W, hy = parseFloat(el.getAttribute('data-y')), left = hx < W / 2, p0 = parseFloat(el.getAttribute('data-p'));
      var tX = left ? box.l + inset : box.r - inset, tY = box.cy, w = el.offsetWidth, h = el.offsetHeight;
      /* a phone (the stylesheet's 760px): the chips start in two lanes under the ask box and rise into it from below, behind it.
         Nothing crosses the headline, the buttons or "How can I help?"; the stylesheet hides the other three lanes there.
         Each starts whole inside the screen, 12px from its edge: at its own share of the width it stood half outside
         and could not be read */
      if (W <= 760) { hy = b.bottom - s.top + (hy > 200 ? 96 : 42); hx = left ? Math.max(hx, w / 2 + 12) : Math.min(hx, W - w / 2 - 12); }
      function T(p){ return 'translate(' + n1(hx + (tX - hx) * p - w / 2) + 'px,' + n1(hy + (tY - hy) * p - h / 2) + 'px) scale(' + (1 - .5 * p).toFixed(3) + ')'; }
      function O(p){ return p < .07 ? p / .07 : p < .56 ? 1 : Math.max(0, (1 - p) / .44); }
      if (still || !el.animate) { el.style.transform = T(p0); el.style.opacity = O(p0); return; }
      el.style.transform = ''; el.style.opacity = '';
      /* join(): the chip takes its place in the round. Every loop runs on the same clock (elapsed()), so a chip that was away
         comes back into its own slot and keeps its distance to the others in its lane */
      var g = geo[i] = {tX: tX, tY: tY, p0: p0, home: Math.sqrt(Math.pow(tX - hx, 2) + Math.pow(tY - hy, 2)), anim: null, back: null, wait: 0, join: function(){
        var a = el.animate([0, .07, .3, .56, .78, 1].map(function(p){ return {offset: p, transform: T(p), opacity: O(p)}; }), {duration: DUR, delay: -p0 * DUR, iterations: Infinity});
        a.currentTime = elapsed(); if (resting) a.pause();
        anims.push(a); return a;
      }};
      g.anim = g.join();
      if (el.hasAttribute('data-sys')) later(function(){ seen++; say(Math.min(seen, systems) - 1); }, (1 - p0) * DUR);
    });
    say(still ? systems - 1 : 0);
    typeLoop();
  }
  /* ---- 4. a chip can be picked up with the mouse and carried anywhere; where it is let go, it flows into the ask box from there,
     then takes up its round again. Not on touch (a chip must not catch a scroll), and not without motion ---- */
  function place(el, x, y){ el.style.transform = 'translate(' + n1(x - el.offsetWidth / 2) + 'px,' + n1(y - el.offsetHeight / 2) + 'px)'; }
  function grab(e){
    if (still || held || e.pointerType === 'touch' || e.button) return;
    var el = e.currentTarget, g = geo[recs.indexOf(el)]; if (!g) return;
    var s = st.getBoundingClientRect(), r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (g.anim) { var k = anims.indexOf(g.anim); if (k > -1) anims.splice(k, 1); g.anim.cancel(); g.anim = null; }
    if (g.back) { g.back.onfinish = null; g.back.cancel(); g.back = null; }
    clearTimeout(g.wait);
    held = {el: el, g: g, dx: e.clientX - cx, dy: e.clientY - cy, x: cx - s.left, y: cy - s.top};
    place(el, held.x, held.y); el.style.opacity = 1;
    el.classList.add('h8-held'); root.classList.add('h8-dragging');
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  }
  function carry(e){
    if (!held || held.el !== e.currentTarget) return;
    var s = st.getBoundingClientRect();
    held.x = e.clientX - held.dx - s.left; held.y = e.clientY - held.dy - s.top;
    place(held.el, held.x, held.y);
  }
  function letGo(e){
    if (!held || held.el !== e.currentTarget) return;
    var H = held, el = H.el, g = H.g, w = el.offsetWidth, h = el.offsetHeight; held = null;
    el.classList.remove('h8-held'); root.classList.remove('h8-dragging');
    function P(t){ return 'translate(' + n1(H.x + (g.tX - H.x) * t - w / 2) + 'px,' + n1(H.y + (g.tY - H.y) * t - h / 2) + 'px) scale(' + (1 - .5 * t).toFixed(3) + ')'; }
    /* it flows in at the others' pace (the time they take for the same distance), fades over the same last stretch as they do, and
       then stays away until its own slot in the round starts again: no early return, no crowding of its lane */
    var dist = Math.sqrt(Math.pow(g.tX - H.x, 2) + Math.pow(g.tY - H.y, 2)), dur = Math.max(1500, Math.min(DUR, DUR * dist / g.home));
    var fade = Math.max(0, Math.min(.9, 1 - .44 * g.home / Math.max(dist, 1)));
    el.style.transform = P(1); el.style.opacity = 0;
    g.back = el.animate([{offset: 0, transform: P(0), opacity: 1}, {offset: fade, transform: P(fade), opacity: 1}, {offset: 1, transform: P(1), opacity: 0}], {duration: dur});
    g.back.onfinish = function(){
      g.back = null;
      var phase = (g.p0 + elapsed() / DUR) % 1;
      g.wait = setTimeout(function(){ el.style.transform = ''; el.style.opacity = ''; g.anim = g.join(); }, (1 - phase) * DUR);
    };
  }
  if (!still) {
    root.classList.add('h8-live');
    recs.forEach(function(el){
      el.addEventListener('pointerdown', grab);
      el.addEventListener('pointermove', carry);
      el.addEventListener('pointerup', letGo);
      el.addEventListener('pointercancel', letGo);
    });
  }

  run();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  window.addEventListener('load', run);
  var rz; window.addEventListener('resize', function(){ if (st.clientWidth === lastW) return; clearTimeout(rz); rz = setTimeout(run, 150); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function(es){
    var on = es[es.length - 1].isIntersecting; resting = !on;
    anims.forEach(function(a){ try { on ? a.play() : a.pause(); } catch (e) {} });
  }).observe(root);
})();
