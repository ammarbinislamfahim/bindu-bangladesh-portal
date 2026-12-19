/* ===========================================================================
   bindu.js — the behaviour layer for the বিন্দু direction.

   Four things: the live filter over the register, the reveals, the hero's
   বিন্দু field, and the country band's one moving plate. Three rules it
   follows, because this is a government service and an exported artboard
   before it is a demo:

   a. NOTHING here is load-bearing. All ২৭৪ rows are in the markup, so a
      page with no JavaScript is the complete register; the filter only ever
      hides rows that are already there. The reveal styles are scoped to
      html.js, which exists only once line one below has run.
   b. prefers-reduced-motion is an ALTERNATE CUT, not a kill switch — same
      beats, crossfade instead of flight — and it can never end on an empty
      screen.
   c. Every random number is seeded, so two runs of the exporter produce the
      same artboard. A page that renders differently every time cannot be
      reviewed.
   =========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isStatic = () => root.classList.contains('is-static');

  /* Failsafe: if the sweep never runs — an engine we did not test, a throw
     above it — reveal everything anyway. It used to fire unconditionally at
     2.5s, which silently cancelled every scroll reveal for anyone who read
     the first screen before scrolling. Printing always shows everything;
     the exporter sets is-static itself. */
  let swept = false;
  setTimeout(() => { if (!swept) root.classList.add('is-static'); }, 2500);
  window.addEventListener('beforeprint', () => root.classList.add('is-static'));

  const BN = '০১২৩৪৫৬৭৮৯';
  const toBn = (n) => String(n).replace(/\d/g, (d) => BN[+d]);

  /* ===================================================== 1. the filter ===
     One question, one answer. The query matches a flat haystack built
     server-side per row (name + office + heading + host), so typing a
     ministry or a domain finds rows whose visible name never mentions
     either. At most one facet is active at a time: a citizen who presses
     শিক্ষা after pressing কৃষি means শিক্ষা, not neither. */

  const form = document.querySelector('[data-register-form]');
  const input = document.querySelector('#q');
  const list = document.querySelector('[data-rows]');

  if (form && input && list) {
    const rows = [...list.querySelectorAll('.row')];
    const resultN = document.querySelector('[data-result]');
    const announce = document.querySelector('[data-announce]');
    const clear = document.querySelector('[data-clear]');
    const empty = document.querySelector('[data-empty]');
    const more = document.querySelector('[data-more]');
    const moreBtn = more && more.querySelector('button');
    const facets = [...document.querySelectorAll('[data-filter]')];

    /* Twelve rows on a desktop, six on a phone: about a screenful and a
       half each. The whole page has to stay legible on one sheet of the
       submitted PDF, and আরও দেখুন is right under the list. The rest are
       in the markup regardless — the filter only ever hides. */
    let first = true;
    const PAGE = window.matchMedia('(min-width: 700px)').matches ? 12 : 6;
    let shown = PAGE;
    let facet = null;          // { kind: 'cat' | 'stage', value, label }

    /* The hero field, if this page has one. Dot i IS row i — content.mjs
       emits both from the same array in the same order — so the filter can
       light the picture without knowing anything about it. */
    const field = document.querySelector('.bindu-svg');
    const dots = field ? [...field.querySelectorAll('.bd')] : [];
    const fieldLive = document.querySelector('[data-bindu-live]');

    const norm = (s) => s.normalize('NFC').toLowerCase().trim();

    const matches = (row, terms) => {
      if (facet) {
        if (facet.kind === 'cat' && facet.value !== '*' && row.dataset.cat !== facet.value) return false;
        if (facet.kind === 'stage' && !facet.value.split('|').includes(row.dataset.cat)) return false;
      }
      if (!terms.length) return true;
      const hay = row.dataset.q;
      return terms.every((t) => hay.includes(t));
    };

    function apply({ resetPage = true } = {}) {
      if (resetPage) shown = PAGE;
      const terms = norm(input.value).split(/\s+/).filter(Boolean);

      let hits = 0;
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const hit = matches(row, terms);
        if (hit) hits++;
        /* Two different kinds of not-shown, kept apart on purpose: a row
           that does not match is `hidden`, a row that matches but sits past
           the page limit only carries `is-over`. Print then reveals the
           second kind and not the first, so a printed register is complete
           without ignoring the filter the citizen set. */
        row.hidden = !hit;
        row.classList.toggle('is-over', hit && hits > shown);
        /* The dot for this row comes forward or falls back. The ones that
           did not match stay visible at a low weight rather than
           disappearing: the whole point of the picture is that you can
           still see how much of the register your question set aside. */
        if (dots[i]) dots[i].classList.toggle('is-hit', hit);
      }

      const filtered = terms.length || facet;

      if (field) {
        field.classList.toggle('is-filtered', Boolean(filtered));
        /* The dots are a picture of the count; this line is the count.
           aria-hidden, because the register's own live region half a page
           below already announces the same number and announcing it twice
           is worse than not announcing it at all. */
        if (fieldLive) {
          fieldLive.textContent = filtered
            ? `${toBn(hits)}টি বিন্দু জ্বলছে`
            : '';
        }
      }
      resultN.innerHTML = filtered
        ? `<b>${toBn(hits)}</b>টি সেবা${facet ? ` · ${facet.label}` : ''}${terms.length ? ` · “${input.value.trim()}”` : ''}`
        : `<b>${toBn(rows.length)}</b>টি সেবা · সম্পূর্ণ নিবন্ধন`;
      clear.hidden = !filtered;
      /* The live region speaks once the typing stops, not per keystroke —
         and never on load, where it would read a count nobody asked for
         over the top of the page title. */
      if (announce && !first) {
        clearTimeout(announce._t);
        announce._t = setTimeout(() => {
          announce.textContent = hits
            ? `${toBn(hits)}টি সেবা পাওয়া গেছে`
            : 'কিছু পাওয়া যায়নি';
        }, 500);
      }
      empty.hidden = hits !== 0;
      if (more) more.hidden = hits <= shown;
      if (moreBtn) moreBtn.textContent = `আরও ${toBn(Math.min(PAGE, hits - shown))}টি দেখুন`;
    }

    /* The register is the answer, so the form never leaves the page. With
       no script the same submit jumps to the register instead, which is
       the most honest thing a form with no server can do. */
    form.addEventListener('submit', (e) => { e.preventDefault(); apply(); });
    input.addEventListener('input', () => apply());

    clear.addEventListener('click', () => {
      input.value = '';
      facet = null;
      for (const f of facets) f.setAttribute('aria-pressed', 'false');
      apply();
      input.focus();
    });

    for (const f of facets) {
      f.addEventListener('click', () => {
        const on = f.getAttribute('aria-pressed') === 'true';
        for (const other of facets) other.setAttribute('aria-pressed', 'false');
        /* The last tile is the way out of the set rather than another
           heading, so it clears instead of selecting. */
        if (on || f.dataset.value === '*') {
          facet = null;
        } else {
          f.setAttribute('aria-pressed', 'true');
          facet = {
            kind: f.dataset.filter === 'stage' ? 'stage' : 'cat',
            value: f.dataset.value,
            label: (f.dataset.label || f.textContent).trim().replace(/\s+/g, ' '),
          };
        }
        apply();
        /* Pressing a stage or a heading is a request to see the rows, so
           the register comes to the citizen rather than the other way
           round. Honours reduced motion by its own media query. */
        document.querySelector('#register').scrollIntoView({
          behavior: REDUCED ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    }

    for (const q of document.querySelectorAll('[data-query]')) {
      q.addEventListener('click', () => {
        input.value = q.dataset.query;
        facet = null;
        for (const f of facets) f.setAttribute('aria-pressed', 'false');
        apply();
        input.focus();
      });
    }

    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        shown += PAGE;
        apply({ resetPage: false });
      });
    }

    apply();
    first = false;
  }

  /* ==================================================== 2. the reveals ===
     Element i starts at i × stagger + a seeded jitter. Without the jitter a
     grid of tiles arrives like a spreadsheet repainting. */

  function seeded(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rnd = seeded(0x0B1D5);
  const JITTER = 40;
  const CAP = 8;                        // never make the 40th tile wait

  for (const group of document.querySelectorAll('[data-reveal-stagger]')) {
    const step = parseInt(group.dataset.revealStagger, 10) || 70;
    [...group.querySelectorAll('[data-reveal]')].forEach((el, i) => {
      el.style.setProperty('--reveal-delay', `${Math.min(i, CAP) * step + Math.round(rnd() * JITTER)}ms`);
    });
  }

  /* A sweep, not an IntersectionObserver. IO only fires when an element's
     intersection CHANGES, and a jump — the End key, dragging the scrollbar,
     following an in-page anchor — moves everything in the middle of the
     document from below the fold to above it without either state ever
     being observed. Measured on an earlier direction: jumping to the foot
     left 29 of 39 elements stuck at opacity 0, permanently. */
  let pending = [...document.querySelectorAll('[data-reveal], [data-draw]')];

  function sweep() {
    if (!pending.length) { swept = true; return; }
    const line = window.innerHeight * 0.92;
    const still = [];
    for (const el of pending) {
      if (el.getBoundingClientRect().top < line) el.classList.add('is-in');
      else still.push(el);
    }
    pending = still;
    swept = true;
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { sweep(); ticking = false; });
  };

  if (!isStatic()) {
    sweep();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* ================================================== 3a. the water ===
     The field behind everything is water, and it is never quite still: a
     lattice of fine points carried on slow crossing waves under two
     drifting pools of light. The pointer leaves a wake in it.

     This one DOES run longer than five seconds, so WCAG 2.2.2 applies in
     full: a visible button with a word in it stops it, the choice is
     remembered, and reduced motion gets one still frame and no loop. It
     draws only while on screen, at half rate unless the pointer is in it. */
  const waters = [];
  const KEY = 'bindu-still';
  let still = REDUCED;
  try { still = still || localStorage.getItem(KEY) === '1'; } catch { /* storage refused */ }

  function makeWater(host, level) {
    const cv = document.createElement('canvas');
    cv.className = 'water';
    cv.setAttribute('aria-hidden', 'true');
    const g = cv.getContext('2d');
    if (!g) return;
    host.prepend(cv);

    const GAP = 22;
    const STEPS = 12;                       // alpha buckets: one path each
    const MAX = 0.72;
    let W = 0, H = 0, t = 12, last = 0, skip = false, raf = 0, seen = false;
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };

    const pool = (x, y, r, a) => {
      const l = g.createRadialGradient(x, y, 0, x, y, r);
      l.addColorStop(0, `rgb(63 207 151 / ${a})`);
      l.addColorStop(1, 'rgb(63 207 151 / 0)');
      g.fillStyle = l;
      g.fillRect(0, 0, W, H);
    };

    function paint() {
      g.clearRect(0, 0, W, H);
      const big = Math.max(W, H);
      pool(W * (0.32 + 0.24 * Math.sin(t * 0.21)), H * (0.35 + 0.3 * Math.cos(t * 0.17)), big * 0.42, 0.13 * level);
      pool(W * (0.74 + 0.2 * Math.cos(t * 0.16)), H * (0.6 + 0.3 * Math.sin(t * 0.23)), big * 0.36, 0.1 * level);

      const paths = Array.from({ length: STEPS }, () => new Path2D());
      for (let row = 0, y0 = GAP / 2; y0 < H + GAP; y0 += GAP, row++) {
        for (let x0 = row % 2 ? GAP : GAP / 2; x0 < W + GAP; x0 += GAP) {
          const v = Math.sin(x0 * 0.0062 + t * 0.55 + 1.4 * Math.sin(y0 * 0.0088 - t * 0.31))
                  + 0.6 * Math.sin(y0 * 0.0125 - x0 * 0.0045 + t * 0.78);
          const n = (v + 1.6) / 3.2;
          let a = (0.05 + 0.42 * n ** 2.4) * level;
          let x = x0 + v * 2.6, y = y0 - v * 5.5, r = 0.8 + n * 0.95;
          if (ptr.on > 0.01) {
            const dx = x0 - ptr.x, dy = y0 - ptr.y;
            const q = dx * dx + dy * dy;
            if (q < 48000) {
              const b = Math.exp(-q / 9000) * ptr.on;
              a += b * 0.28; r += b * 0.7;
              const far = Math.sqrt(q) || 1;
              x += (dx / far) * b * 7; y += (dy / far) * b * 7;
            }
          }
          const k = Math.min(STEPS - 1, Math.max(0, Math.round((a / MAX) * STEPS) - 1));
          paths[k].moveTo(x + r, y);
          paths[k].arc(x, y, r, 0, 6.2832);
        }
      }
      paths.forEach((p, k) => {
        g.fillStyle = `rgb(158 229 201 / ${(((k + 1) / STEPS) * MAX).toFixed(3)})`;
        g.fill(p);
      });
    }

    function tick(now) {
      raf = 0;
      if (still || !seen) return;
      raf = requestAnimationFrame(tick);
      skip = !skip;
      if (skip && ptr.on < 0.01 && !ptr.want) return;
      const dt = Math.min(64, Math.max(0, last ? now - last : 16));
      last = now;
      t += dt / 800;
      const ease = 1 - Math.exp(-dt / 140);
      ptr.x += (ptr.tx - ptr.x) * ease;
      ptr.y += (ptr.ty - ptr.y) * ease;
      ptr.on += (ptr.want - ptr.on) * (1 - Math.exp(-dt / 320));
      paint();
    }
    const wake = () => {
      if (still || !seen || raf) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = host.clientWidth; H = host.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    }).observe(host);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(host);

    if (window.matchMedia('(hover: hover)').matches) {
      host.addEventListener('pointermove', (e) => {
        const b = cv.getBoundingClientRect();
        ptr.tx = e.clientX - b.left; ptr.ty = e.clientY - b.top;
        if (ptr.on < 0.02) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
        ptr.want = 1;
      }, { passive: true });
      host.addEventListener('pointerleave', () => { ptr.want = 0; });
    }

    waters.push({ host, wake });
  }

  if ('ResizeObserver' in window && 'IntersectionObserver' in window) {
    const top = document.querySelector('.field');
    const foot = document.querySelector('.foot');
    if (top) makeWater(top, 1);
    if (foot) makeWater(foot, 0.7);

    if (!REDUCED) {
      const btns = waters.map(({ host }) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'act water-btn';
        (host.querySelector('.bindu figcaption') || host.querySelector('.ident .m')
          || host.querySelector('.foot-end') || host).append(b);
        return b;
      });
      const say = () => { for (const b of btns) b.textContent = still ? 'পটভূমি চালান' : 'পটভূমি থামান'; };
      for (const b of btns) {
        b.addEventListener('click', () => {
          still = !still;
          try { localStorage.setItem(KEY, still ? '1' : '0'); } catch { /* storage refused */ }
          say();
          for (const w of waters) w.wake();
        });
      }
      say();
    }
  }

  /* Run an entry once, when it is first seen. First sliver: prepare() takes
     the opening position. A third visible, or 600ms later: play. */
  function whenSeen(el, prepare) {
    let play = null;
    const go = () => {
      if (!play) return;
      const run = play;
      play = null;
      io.disconnect();
      run();
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      if (!play) {
        play = prepare(el);
        if (!play) { io.disconnect(); return; }
        setTimeout(go, 600);
      }
      if (e.intersectionRatio >= 0.33) go();
    }, { threshold: [0, 0.33] });
    io.observe(el);
  }

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const span = (t, from, ms) => clamp((t - from) / ms);
  const out = (x) => 1 - (1 - x) ** 4;
  const io = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
  const mix = (from, to, k) => from + (to - from) * k;

  /* ============================================ 3. the বিন্দু arrives ===
     Bangladesh is land its rivers laid down, so that is how the map comes
     in. Water crosses the border where it really does, the Teesta and the
     Jamuna from the north, the Padma from the west, the Surma from the
     north-east, and runs to the Bay. Each service surfaces when the water
     reaches its place, near banks first. Dots come up pale; the ৯৬ that
     leave the government turn green as they settle.

     When the water reaches each dot is worked out ahead of time from the
     real river network (scripts/make-map-rivers.py), so a frame here is a
     pure function of time.

     It plays ONCE, in under 2.5 seconds, and is then still. WCAG 2.2.2
     governs automatic motion longer than five seconds, so there is nothing
     here to pause. Typing a question cuts it short: an answer never waits
     for an animation. Reduced motion never enters this function. The inline
     styles come off at the end, so the resting field is exactly the one
     content.mjs drew. */
  function enterField(svg) {
    const TOTAL = 2450;
    const FLOW = 180, FLOW_MS = 1500;         // the water, border to Bay
    const land = svg.querySelector('.bd-land');
    const when = (k) => FLOW + FLOW_MS * k;

    const rivers = [...svg.querySelectorAll('.bd-river')].map((el) => {
      const from = when(+el.dataset.from);
      return { el, from, ms: Math.max(60, when(+el.dataset.to) - from) };
    });
    const list = [...svg.querySelectorAll('.bd')].map((el) => ({
      el, at: when(+el.dataset.reach) + 40, lit: el.classList.contains('bd--out'),
    }));

    function draw(t) {
      land.style.strokeDashoffset = (1 - io(span(t, 0, 900))).toFixed(4);
      /* bright while it runs, then it sinks to the resting line */
      const calm = io(span(t, 1650, 750));
      for (const r of rivers) {
        const k = span(t, r.from, r.ms);
        r.el.style.strokeDashoffset = (1 - k).toFixed(4);
        r.el.style.strokeOpacity = k ? mix(0.95, 0.34, calm).toFixed(3) : 0;
        r.el.style.strokeWidth = mix(2.4, 1.3, calm).toFixed(2);
      }
      for (const p of list) {
        const up = out(span(t, p.at, 520));
        const settle = io(span(t, p.at + 160, 480));
        const swell = Math.sin(Math.PI * span(t, p.at, 420)) * 0.45;
        const st = p.el.style;
        st.transform = `translate(0,${((1 - up) * 9).toFixed(2)}px) scale(${(mix(0.2, 1, up) + swell).toFixed(3)})`;
        st.opacity = (clamp(up * 3) * mix(1, p.lit ? 0.92 : 1, settle)).toFixed(3);
        /* paper, to --accent-lit #3FCF97 or to the resting grey */
        const c = p.lit ? settle : 0;
        st.fill = `rgb(${mix(238, 63, c) | 0} ${mix(242, 207, c) | 0} ${mix(238, 151, c) | 0} / ${(p.lit ? 1 : mix(0.95, 0.38, settle)).toFixed(3)})`;
      }
    }

    let done = false;
    let start = null;
    function finish() {
      if (done) return;
      done = true;
      svg.classList.add('is-in', 'is-settled');
      svg.classList.remove('is-entering');
      for (const { el } of [...list, ...rivers, { el: land }]) {
        for (const prop of ['transform', 'opacity', 'fill', 'stroke-dashoffset', 'stroke-opacity', 'stroke-width']) {
          el.style.removeProperty(prop);
        }
      }
    }
    function frame(now) {
      if (done) return;
      if (start === null) start = now;
      const t = now - start;
      if (t >= TOTAL || svg.classList.contains('is-filtered')) { finish(); return; }
      draw(t);
      requestAnimationFrame(frame);
    }

    svg.classList.add('is-entering');
    draw(0);
    window.addEventListener('beforeprint', finish, { once: true });
    return () => requestAnimationFrame(frame);
  }

  /* ======================================= 4. the plates, and WCAG 2.2.2 ===
     Level A, 2.2.2 Pause/Stop/Hide: anything that starts by itself and
     runs for more than five seconds, alongside other content, needs a
     mechanism to stop it. The country band has one looping plate, so:

       - the markup carries NO `autoplay`. Playback is granted here, which
         means a page with no JavaScript shows the poster frame and nothing
         moves at all — and the control is revealed in the same breath, so
         there is never a dead button on the page.
       - the other two plates are `data-plate="manual"`: they hold their
         poster until a citizen asks, so a metered connection is never
         asked for three video streams and the rule has one thing to
         govern rather than three.
       - under reduced motion nothing is granted playback at all. Every
         plate is its own poster frame, there is nothing to stop, and the
         CSS has already taken the button off the page.

     `preload="none"` means the manual plates cost nothing until pressed. */

  for (const fig of document.querySelectorAll('[data-plate]')) {
    const video = fig.querySelector('.plate-video');
    const btn = fig.querySelector('[data-plate-btn]');
    const label = fig.querySelector('[data-plate-label]');
    if (!video || !btn) continue;

    const say = () => {
      const playing = !video.paused && !video.ended;
      fig.classList.toggle('is-playing', playing);
      label.textContent = playing ? 'থামান' : 'চালান';
      btn.setAttribute('aria-label', `${label.textContent} — ${fig.querySelector('.plate-t').textContent.trim()}`);
    };

    btn.hidden = REDUCED;
    if (!REDUCED && fig.dataset.plate === 'auto' && !isStatic()) {
      video.preload = 'auto';
      video.play().then(say).catch(say);   // a blocked autoplay is not an error
    }
    say();

    btn.addEventListener('click', () => {
      if (video.paused) {
        video.preload = 'auto';
        video.play().catch(() => {});
      } else {
        video.pause();
      }
      say();
    });
    video.addEventListener('play', say);
    video.addEventListener('pause', say);
  }

  const field = document.querySelector('.bindu:not(.bindu--one) .bindu-svg');
  if (field) {
    if (isStatic() || REDUCED || !('IntersectionObserver' in window)) {
      field.classList.add('is-in', 'is-settled');
    } else {
      whenSeen(field, () => {
        if (!field.classList.contains('is-filtered')) return enterField(field);
        field.classList.add('is-in', 'is-settled');
        return null;
      });
    }
  }

  /* =============================================== 5. the counting ===
     The register is read from its first row to its last. Each link takes
     the next seat in its own group, so the two groups fill left to right at
     the pace the real list gives them, and each figure is always exactly
     the number of dots that have landed above it. Empty seats wait as faint
     points, so the size of the answer is there from the start. A dot lands
     strong and settles to its own colour. Nothing crosses anything else.
     Once, under 2.5 seconds. */
  function enterSplit(box) {
    const READ = 1850, LAND = 420;
    const groups = [...box.querySelectorAll('.split-g')].map((g) => {
      const dots = [...g.querySelectorAll('.sp')];
      const turn = dots.map((el) => +el.dataset.i).sort((a, b) => a - b);
      const last = document.querySelectorAll('.split .sp').length - 1;
      /* seats fill a column at a time, top to bottom */
      const seats = dots.sort((a, b) => a.getAttribute('cx') - b.getAttribute('cx')
        || a.getAttribute('cy') - b.getAttribute('cy'));
      const fig = g.querySelector('b');
      return {
        fig, text: fig.textContent, shown: -1, lit: g.classList.contains('split-g--out'),
        seats: seats.map((el, k) => ({ el, at: (turn[k] / last) * READ })),
      };
    });
    if (!groups.length) return null;

    const draw = (t) => {
      for (const g of groups) {
        let n = 0;
        for (const { el, at } of g.seats) {
          const here = t >= at;
          if (here) n++;
          const k = here ? out(span(t, at, LAND)) : 0;
          const calm = io(span(t, at + 120, LAND));
          const st = el.style;
          st.transform = `translate(0,${here ? ((1 - k) * -9).toFixed(2) : 0}px) scale(${(here ? mix(0.5, 1, k) + 0.3 * (1 - calm) * k : 0.36).toFixed(3)})`;
          /* --accent-lit to --accent, or ink to the resting grey */
          st.fill = !here ? 'rgb(13 18 15 / .26)'
            : g.lit ? `rgb(${mix(63, 0, calm) | 0} ${mix(207, 99, calm) | 0} ${mix(151, 74, calm) | 0})`
              : `rgb(13 18 15 / ${mix(0.9, 0.34, calm).toFixed(3)})`;
        }
        if (n !== g.shown) { g.shown = n; g.fig.textContent = toBn(n); }
      }
    };
    let start = null, done = false;
    const finish = () => {
      if (done) return;
      done = true;
      for (const g of groups) {
        g.fig.textContent = g.text;
        for (const { el } of g.seats) el.removeAttribute('style');
      }
    };
    const frame = (now) => {
      if (done) return;
      if (start === null) start = now;
      if (now - start >= READ + LAND + 120) { finish(); return; }
      draw(now - start);
      requestAnimationFrame(frame);
    };
    draw(0);
    window.addEventListener('beforeprint', finish, { once: true });
    return () => requestAnimationFrame(frame);
  }
  /* ================================================== 6. the capital ===
     The fourteen other districts take their place first. Then Dhaka swells
     over them while its figure counts. Area is the count throughout, so
     every frame is a true picture of the number beside it. Once, 2 s. */
  function enterSeats(box) {
    const big = box.querySelector('.seat-cap');
    const fig = box.querySelector('[data-seat-n]');
    const small = [...box.querySelectorAll('.seat-c')];
    const words = [...box.querySelectorAll('.seat-name')];
    const leads = [...box.querySelectorAll('.seat-lead')];
    const label = [...box.querySelectorAll('.seat-big')];
    const text = fig.textContent;
    const total = parseInt(text.replace(/[০-৯]/g, (d) => BN.indexOf(d)), 10);
    const draw = (t) => {
      small.forEach((el, i) => {
        const k = out(span(t, i * 45, 420));
        el.style.transform = `scale(${k.toFixed(3)})`;
        words[i].style.opacity = k.toFixed(3);
      });
      for (const l of leads) l.style.opacity = span(t, 200, 400).toFixed(3);
      const n = Math.round(total * io(span(t, 600, 1400)));
      big.style.transform = `scale(${Math.sqrt(n / total).toFixed(4)})`;
      for (const l of label) {
        l.style.opacity = span(t, 1380, 220).toFixed(3);
        l.style.background = 'none';      // the circle may not be under it yet
      }
      fig.textContent = toBn(n);
    };
    let start = null, done = false;
    const finish = () => {
      if (done) return;
      done = true;
      fig.textContent = text;
      for (const w of [...words, ...label]) {
        w.style.removeProperty('opacity');
        w.style.removeProperty('background');
      }
      for (const el of [big, ...small, ...leads]) el.removeAttribute('style');
    };
    const frame = (now) => {
      if (done) return;
      if (start === null) start = now;
      if (now - start >= 2000) { finish(); return; }
      draw(now - start);
      requestAnimationFrame(frame);
    };
    draw(0);
    window.addEventListener('beforeprint', finish, { once: true });
    return () => requestAnimationFrame(frame);
  }
  /* ================================================ 7. one service ===
     The inner page opens on the home page's map as it was left. The
     register is read from its first row, north to south, with the serial
     ticking beside it, and stops at this service. Its dot comes forward,
     and a line runs from it to the card that says where the link goes.
     The line stays, and is laid again whenever the page changes size.
     Once, under 2.5 seconds. */
  function makeTrace(box) {
    const NS = 'http://www.w3.org/2000/svg';
    const card = box.querySelector('.dest-card');
    const host = box.querySelector('.dest-host');
    const map = box.querySelector('.bindu-svg');
    const focus = map.querySelector('.is-this');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'trace');
    svg.setAttribute('aria-hidden', 'true');
    const line = document.createElementNS(NS, 'path');
    line.setAttribute('pathLength', '1');
    const end = document.createElementNS(NS, 'circle');
    end.setAttribute('r', '6');
    svg.append(line, end);
    box.append(svg);

    const lay = () => {
      const o = box.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      const m = map.getBoundingClientRect();
      const k = m.width / map.viewBox.baseVal.width;
      const x = m.left - o.left + focus.getAttribute('cx') * k;
      const y = m.top - o.top + focus.getAttribute('cy') * k;
      const gap = 15 * k;                                  // leave from the halo's edge
      let ex, ey, d;
      if (m.left >= c.right) {                             // beside: across, down, across
        const h = host.getBoundingClientRect();
        ex = c.right - o.left;
        ey = h.top - o.top + h.height / 2;
        const turn = (ex + m.left - o.left) / 2;
        const down = Math.sign(ey - y) || 1;
        const r = Math.min(18, Math.abs(ey - y) / 2);
        d = `M${x - gap} ${y}H${turn + r}Q${turn} ${y} ${turn} ${y + down * r}V${ey - down * r}Q${turn} ${ey} ${turn - r} ${ey}H${ex}`;
      } else {                                             // stacked: straight up
        ex = x;
        ey = c.bottom - o.top;
        d = `M${x} ${y - gap}V${ey}`;
      }
      line.setAttribute('d', d);
      end.setAttribute('cx', ex);
      end.setAttribute('cy', ey);
    };
    lay();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(lay);
      for (const el of [box, card, map]) ro.observe(el);
    }
    return { line, end };
  }

  function enterOne(box, { line, end }) {
    const HOLD = 300, READ = 850, FOUND = HOLD + READ, RUN = 600, TOTAL = 2100;
    const map = box.querySelector('.bindu-svg');
    const halo = map.querySelector('.bd-halo');
    const serial = box.querySelector('[data-serial]');
    const text = serial.textContent;
    const stop = +map.querySelector('.is-this').dataset.bd;
    const dots = [...map.querySelectorAll('.bd')].map((el) => {
      const i = +el.dataset.bd;
      const one = i === stop;
      return {
        el, one, read: i <= stop,
        /* rows after this one are never read: they step back together */
        at: i <= stop ? HOLD + (i / stop) * READ : FOUND,
        from: el.classList.contains('bd--out') ? [63, 207, 151, 0.92] : [238, 242, 238, 0.38],
        to: one ? [255, 255, 255, 1] : [238, 242, 238, el.classList.contains('is-mate') ? 0.74 : 0.2],
      };
    });

    function draw(t) {
      for (const p of dots) {
        const k = io(span(t, p.at, p.read ? 420 : 520));
        const flash = p.read && !p.one ? Math.sin(Math.PI * span(t, p.at - 60, 360)) : 0;
        const c = p.from.map((v, j) => mix(mix(v, p.to[j], k), [255, 255, 255, 1][j], flash));
        p.el.style.fill = `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${c[3].toFixed(3)})`;
        p.el.style.transform = `scale(${(1 + (p.one ? 1.1 * out(span(t, p.at, 420)) : 0.55 * flash)).toFixed(3)})`;
      }
      const n = Math.max(1, Math.round(span(t, HOLD, READ) * stop) + 1);
      serial.textContent = toBn(String(n).padStart(3, '0'));
      halo.style.opacity = out(span(t, FOUND, 420)).toFixed(3);
      const run = io(span(t, FOUND + 180, RUN));
      line.style.strokeDashoffset = (1 - run).toFixed(4);
      line.style.strokeOpacity = run ? '' : 0;
      end.style.opacity = span(t, FOUND + 180 + RUN - 80, 120).toFixed(3);
      if (t >= FOUND + 180 + RUN - 60) box.classList.add('is-landed');
    }

    let start = null, done = false;
    function finish() {
      if (done) return;
      done = true;
      map.classList.remove('is-entering');
      box.classList.add('is-landed');
      serial.textContent = text;
      for (const el of [halo, line, end, ...dots.map((p) => p.el)]) el.removeAttribute('style');
    }
    function frame(now) {
      if (done) return;
      if (start === null) start = now;
      if (now - start >= TOTAL) { finish(); return; }
      draw(now - start);
      requestAnimationFrame(frame);
    }
    map.classList.add('is-entering');
    draw(0);
    window.addEventListener('beforeprint', finish, { once: true });
    return () => requestAnimationFrame(frame);
  }

  const one = document.querySelector('[data-trace]');
  if (one) {
    const trace = makeTrace(one);
    if (REDUCED || isStatic() || !('IntersectionObserver' in window)) one.classList.add('is-landed');
    else whenSeen(one.querySelector('.bindu-svg'), () => enterOne(one, trace));
  }

  const seats = document.querySelector('.seat-map');
  if (seats && !REDUCED && !isStatic() && 'IntersectionObserver' in window) whenSeen(seats, enterSeats);

  const split = document.querySelector('[data-split]');
  if (split && !REDUCED && !isStatic() && 'IntersectionObserver' in window) whenSeen(split, enterSplit);
})();
