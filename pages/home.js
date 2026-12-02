/* home.js: the home page's own script below the hero (index.html). Loaded with defer. Styles: pages/home.css.
   The four pillars. From 861px the text block that crosses the middle of the window is the one in view: it gets is-on, which
   puts it at full strength and shows its visual in the card that stays in place; the others step back (is-live on the list).
   Up to 860px the list is a pinned run (is-pin on the run, site.js part 4), which sets is-on itself; this block then does nothing.
   On a very low window the four are stacked and the class changes nothing. Without the scripts every block stays at full strength. */
(function(){
  var list = document.getElementById('home-p'), run = document.getElementById('home-p-run');
  if (!list || !run || !('IntersectionObserver' in window)) return;
  var items = [].slice.call(list.querySelectorAll('.home-p-item'));
  function show(i){
    if (i < 0 || run.classList.contains('is-pin')) return;
    items.forEach(function(it, k){ it.classList.toggle('is-on', k === i); });
  }
  list.classList.add('is-live');
  /* the window's middle line: of the four blocks, which lie one under the other, exactly one crosses it at a time */
  var mid = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting) show(items.indexOf(e.target.parentNode)); });
  }, {rootMargin: '-50% 0px -50% 0px'});
  items.forEach(function(it){ mid.observe(it.querySelector('.home-p-text')); });
  /* a link reached with the keyboard may sit away from the middle: its block is the one in view all the same */
  list.addEventListener('focusin', function(e){
    var it = e.target.closest && e.target.closest('.home-p-item');
    if (it) show(items.indexOf(it));
  });
})();

/* the statement between the hero and the pillars (#home-line): its words start pale and turn to ink one after the other as the page
   moves, and back when it moves up again. It begins when the text's top edge is 86% down the window and is complete when the
   text's middle reaches the window's middle. No motion: nothing here runs and the text stands in ink. */
(function(){
  var p = document.getElementById('home-line');
  if (!p || !window.matchMedia || !window.requestAnimationFrame || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var words = [], frag = document.createDocumentFragment();
  p.textContent.trim().split(/\s+/).forEach(function(t, i){
    if (i) frag.appendChild(document.createTextNode(' '));
    var s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); words.push(s);
  });
  p.textContent = ''; p.appendChild(frag); p.classList.add('is-reveal');
  var lit = -1, due = false;
  function place(){
    due = false;
    var r = p.getBoundingClientRect(), h = window.innerHeight;
    var q = (h * .86 - r.top) / (h * .36 + r.height / 2);
    var n = Math.max(0, Math.min(words.length, Math.round(q * words.length)));
    if (n === lit) return;
    lit = n;
    words.forEach(function(w, i){ w.classList.toggle('on', i < n); });
  }
  function ask(){ if (!due){ due = true; requestAnimationFrame(place); } }
  window.addEventListener('scroll', ask, {passive: true});
  window.addEventListener('resize', ask);
  place();
})();

/* the systems pillar's rotating stack: every few seconds each card moves one place up (data-d, its distance from the middle; home.css does the rest).
   It runs only while its panel is the one that shows and is on screen. No motion: it stands still. */
(function(){
  var st = document.getElementById('home-stack');
  if (!st || !('IntersectionObserver' in window) || !window.matchMedia || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var cards = [].slice.call(st.children), item = st.closest('.home-p-item'), run = st.closest('.home-p-run'), stacked = matchMedia('(max-width:860px)'), timer = 0;
  function step(){
    if (document.hidden || !((stacked.matches && !run.classList.contains('is-pin')) || item.classList.contains('is-on'))) return;
    cards.forEach(function(c){ var d = +c.getAttribute('data-d') - 1; c.setAttribute('data-d', d < -3 ? 3 : d); });
  }
  new IntersectionObserver(function(es){
    clearInterval(timer);
    if (es[es.length - 1].isIntersecting) timer = setInterval(step, 2600);
  }, {threshold: .4}).observe(st.parentNode);
})();

/* the agents pillar's queue of agent posts: the front post gets its yes (the button shows a tick), leaves, and the next one comes forward; the one
   that left goes to the back. Runs only while its panel shows and is on screen. No motion: it stands still. */
(function(){
  var q = document.getElementById('home-queue');
  if (!q || !('IntersectionObserver' in window) || !window.matchMedia || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var cards = [].slice.call(q.children), item = q.closest('.home-p-item'), run = q.closest('.home-p-run'), stacked = matchMedia('(max-width:860px)'), timer = 0, busy = false;
  function at(d){ return cards.filter(function(c){ return c.getAttribute('data-d') === d; })[0]; }
  function step(){
    if (busy || document.hidden || !((stacked.matches && !run.classList.contains('is-pin')) || item.classList.contains('is-on'))) return;
    var front = at('0'), second = at('1'), third = at('2'); if (!front || !second || !third) return;
    busy = true; front.classList.add('is-ok');
    setTimeout(function(){
      front.setAttribute('data-d', 'out'); second.setAttribute('data-d', '0'); third.setAttribute('data-d', '1');
      setTimeout(function(){ front.classList.remove('is-ok'); front.setAttribute('data-d', '2'); busy = false; }, 650);
    }, 900);
  }
  new IntersectionObserver(function(es){
    clearInterval(timer);
    if (es[es.length - 1].isIntersecting) timer = setInterval(step, 4200);
  }, {threshold: .4}).observe(q.parentNode);
})();

/* the outcomes (#impact): titles only, the text on demand (styles: the page's own, "the outcomes show their titles only"). Each title
   becomes a button and its text goes into .stat-d; a click opens that outcome and closes the others, which is what a phone and a
   touch screen use. With a mouse on a wide window the styles do it on hover. */
(function(){
  var box = document.getElementById('impact');
  if (!box) return;
  var stats = [].slice.call(box.querySelectorAll('.stat')), btns = [];
  function open(which){
    stats.forEach(function(s, k){
      var on = s === which;
      s.classList.toggle('is-open', on);
      if (btns[k]) btns[k].setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }
  stats.forEach(function(s, k){
    var b = s.querySelector('b'), p = s.querySelector('p');
    if (!b || !p) return;
    var btn = document.createElement('button'), d = document.createElement('div');
    btn.type = 'button';
    while (b.firstChild) btn.appendChild(b.firstChild);
    b.appendChild(btn);
    d.className = 'stat-d'; s.insertBefore(d, p); d.appendChild(p);
    p.id = 'imp-d' + k; btn.setAttribute('aria-controls', p.id); btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function(){ open(s.classList.contains('is-open') ? null : s); });
    btns[k] = btn;
  });
  box.classList.add('is-fold');
})();

/* how Kenner works (#how): with motion allowed the drawing is built step by step (home.css part 6). The section is taller than the
   window by four steps while its inside stays in place, and how far the page has moved through it says which of the five layers is in
   turn: the layers up to it are in the drawing and its text is the one that shows. From 900px wide (and 600px high) the list
   stands beside the drawing and a click on a title goes to its step; narrower (and at least 520px high) the drawing stands above one
   text at a time, under the nav, whose height the page is told (--how-nav).
   With reduced motion, or on a very low window, nothing here runs: the drawing is complete and every text is open. */
(function(){
  var sec = document.getElementById('how');
  if (!sec || !window.matchMedia || !window.requestAnimationFrame) return;
  var wide = matchMedia('(min-width:900px) and (min-height:600px)'), narrow = matchMedia('(max-width:899.98px) and (min-height:520px)'),
      still = matchMedia('(prefers-reduced-motion:reduce)');
  var nav = document.querySelector('.nav');
  var items = [].slice.call(sec.querySelectorAll('.how-list li')), layers = [].slice.call(sec.querySelectorAll('.how-l'));
  var n = items.length, step = -1, live = false, tick = 0;
  function range(){ return sec.offsetHeight - window.innerHeight; }
  function navBottom(){ return nav ? Math.round(nav.getBoundingClientRect().bottom) : 60; }
  function set(i){
    if (i === step) return;
    step = i;
    sec.style.setProperty('--how-i', Math.max(0, i));
    items.forEach(function(li, k){ li.classList.toggle('is-on', k === i); });
    layers.forEach(function(l, k){ l.classList.toggle('is-in', i >= 0 && k <= i); l.classList.toggle('is-cur', k === i); });
  }
  function read(){
    tick = 0;
    if (!live) return;
    var r = range(), p = r > 0 ? Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / r)) : 0;
    set(Math.min(n - 1, Math.floor(p * n)));
  }
  function later(){ if (live && !tick) tick = requestAnimationFrame(read); }
  function mode(){
    live = (wide.matches || narrow.matches) && !still.matches;
    sec.classList.toggle('is-live', live);
    sec.classList.toggle('is-step', live);
    if (live) sec.style.setProperty('--how-nav', navBottom() + 'px');
    items.forEach(function(li){ li.querySelector('button').disabled = !live; });
    if (live) read(); else set(-1);
  }
  window.addEventListener('scroll', later, {passive: true});
  window.addEventListener('resize', function(){ if (live) sec.style.setProperty('--how-nav', navBottom() + 'px'); later(); });
  sec.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.how-list button');
    if (!b || !live) return;
    var i = items.indexOf(b.closest('li'));
    window.scrollTo({top: sec.getBoundingClientRect().top + window.scrollY + range() * (i + .5) / n});
  });
  [wide, narrow, still].forEach(function(m){ if (m.addEventListener) m.addEventListener('change', mode); else m.addListener(mode); });
  mode();
})();
