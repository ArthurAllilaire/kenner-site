/* home.js: the home page's own script below the hero (index.html). Loaded with defer. Styles: pages/home.css.
   The four pillars: the text block that crosses the middle of the window is the one in view. It gets is-on, which puts it
   at full strength and shows its visual in the card that stays in place; the others step back. On a phone the four are
   stacked and the class changes nothing. Without this script every block stays at full strength (no is-live on the list). */
(function(){
  var list = document.getElementById('home-p');
  if (!list || !('IntersectionObserver' in window)) return;
  var items = [].slice.call(list.querySelectorAll('.home-p-item')), on = 0;
  function show(i){
    if (i < 0 || i === on) return;
    on = i;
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

/* the systems pillar's rotating stack: every few seconds each card moves one place up (data-d, its distance from the middle; home.css does the rest).
   It runs only while its panel is the one that shows and is on screen. No motion: it stands still. */
(function(){
  var st = document.getElementById('home-stack');
  if (!st || !('IntersectionObserver' in window) || !window.matchMedia || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var cards = [].slice.call(st.children), item = st.closest('.home-p-item'), stacked = matchMedia('(max-width:860px)'), timer = 0;
  function step(){
    if (document.hidden || !(stacked.matches || item.classList.contains('is-on'))) return;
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
  var cards = [].slice.call(q.children), item = q.closest('.home-p-item'), stacked = matchMedia('(max-width:860px)'), timer = 0, busy = false;
  function at(d){ return cards.filter(function(c){ return c.getAttribute('data-d') === d; })[0]; }
  function step(){
    if (busy || document.hidden || !(stacked.matches || item.classList.contains('is-on'))) return;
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

/* how Kenner works (#how): with motion allowed the drawing is built step by step, in one of two ways (home.css part 6).
   Live, from 900px wide and 600px high: the section is taller than the window by four steps while its inside stays in place, and how far
   the page has moved through it says which of the five layers is in turn; its text is the open one in the list.
   Flow, narrower than 900px and at least 520px high: the drawing stays under the nav while the list moves past below it, and the layer
   in turn is the last one whose title has crossed a line a little under the drawing.
   In both, the layers up to the one in turn are in the drawing, and a click on a title goes to its step.
   With reduced motion, or on a very low window, nothing here runs: the drawing is complete and every text is open. */
(function(){
  var sec = document.getElementById('how');
  if (!sec || !window.matchMedia || !window.requestAnimationFrame) return;
  var wide = matchMedia('(min-width:900px) and (min-height:600px)'), narrow = matchMedia('(max-width:899.98px) and (min-height:520px)'),
      still = matchMedia('(prefers-reduced-motion:reduce)');
  var vis = sec.querySelector('.how-vis'), nav = document.querySelector('.nav');
  var items = [].slice.call(sec.querySelectorAll('.how-list li')), layers = [].slice.call(sec.querySelectorAll('.how-l'));
  var n = items.length, step = -1, live = false, flow = false, tick = 0;
  function range(){ return sec.offsetHeight - window.innerHeight; }
  function navBottom(){ return nav ? Math.round(nav.getBoundingClientRect().bottom) : 60; }
  /* the line a title has to cross: a fifth of the way from the drawing's foot to the window's foot */
  function line(foot){ return foot + (window.innerHeight - foot) * .2; }
  function set(i){
    if (i === step) return;
    step = i;
    items.forEach(function(li, k){ li.classList.toggle('is-on', k === i); });
    layers.forEach(function(l, k){ l.classList.toggle('is-in', i >= 0 && k <= i); l.classList.toggle('is-cur', k === i); });
  }
  function read(){
    tick = 0;
    if (live){
      var r = range(), p = r > 0 ? Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / r)) : 0;
      set(Math.min(n - 1, Math.floor(p * n)));
    } else if (flow){
      var y = line(vis.getBoundingClientRect().bottom), i = 0;
      items.forEach(function(li, k){ if (li.getBoundingClientRect().top <= y) i = k; });
      set(i);
    }
  }
  function later(){ if ((live || flow) && !tick) tick = requestAnimationFrame(read); }
  function mode(){
    live = wide.matches && !still.matches;
    flow = narrow.matches && !still.matches;
    sec.classList.toggle('is-live', live);
    sec.classList.toggle('is-flow', flow);
    sec.classList.toggle('is-step', live || flow);
    if (flow) sec.style.setProperty('--how-nav', navBottom() + 'px');
    items.forEach(function(li){ li.querySelector('button').disabled = !(live || flow); });
    if (live || flow) read(); else set(-1);
  }
  window.addEventListener('scroll', later, {passive: true});
  window.addEventListener('resize', function(){ if (flow) sec.style.setProperty('--how-nav', navBottom() + 'px'); later(); });
  sec.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.how-list button');
    if (!b || !(live || flow)) return;
    var li = b.closest('li'), i = items.indexOf(li);
    if (live) window.scrollTo({top: sec.getBoundingClientRect().top + window.scrollY + range() * (i + .5) / n});
    else window.scrollTo({top: li.getBoundingClientRect().top + window.scrollY - line(navBottom() + vis.offsetHeight) + 12});
  });
  [wide, narrow, still].forEach(function(m){ if (m.addEventListener) m.addEventListener('change', mode); else m.addListener(mode); });
  mode();
})();
