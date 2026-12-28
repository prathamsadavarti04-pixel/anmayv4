/*!
 * Anmay Defence: site script
 * Vanilla JavaScript, no dependencies. Loaded with `defer`.
 *
 * Contents
 *   1. Helpers
 *  1b. Errors (what visitors see, what developers see)
 *   2. Router (hash navigation between pages, and the "page not found" view)
 *   3. Reveal on scroll
 *   4. Canvas animations (hero radar, low-altitude demo)
 *   5. Page widgets (back to top, scroll links, FAQ, form widgets)
 *  5b. Contact form (sends the message with Web3Forms)
 *   6. Products page (generation navigator, tabs, deep links)
 *   7. Mobile menu
 *   8. Images (load early when the visitor shows interest, never show a broken icon)
 *   9. Phones: "Read more" for long paragraphs
 */
(() => {
  'use strict';
  window.anmayReady = true;   // tells the safety check in the head of index.html that this script has started

  /* ===== 1. Helpers ===== */
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SCROLL = REDUCED_MOTION ? 'auto' : 'smooth';

  // Start loading the pictures inside `root` now (they are lazy by default). Pictures that sit inside a closed tab or
  // page deeper than `root` are left alone, so nothing is downloaded that the visitor has not asked for.
  function warm(root) {
    if (!root) return;
    root.querySelectorAll('img[loading=lazy]').forEach((img) => {
      const closed = img.closest('[hidden]');
      if (closed && closed !== root) return;
      img.loading = 'eager';
    });
  }

  /* ===== 1b. Errors: what visitors see, what developers see ===== */
  // Rule of this site: a visitor never sees a technical message (no "invalid access key", no status codes, no code
  // errors). Visitors get a short friendly sentence and another way to reach you. The technical reason goes to the browser
  // console (press F12) and, if you fill ERROR_REPORT_URL, it is also sent there once, so that you hear about the problem.
  // ERROR_REPORT_URL: make a free webhook that accepts a POST with a text body (a Google Apps Script web app, a Make.com or
  // Zapier "catch hook"), and paste its address between the quotes. Empty = reporting is off (the console still works).
  const ERROR_REPORT_URL = '';
  const MAX_REPORTS = 5;                              // at most 5 reports per visit, one per kind of problem
  const reported = new Set();
  function logProblem(kind, details) {
    console.error('[anmay-site] ' + kind, details || '');
    if (!ERROR_REPORT_URL || reported.has(kind) || reported.size >= MAX_REPORTS) return;
    reported.add(kind);
    try {
      navigator.sendBeacon(ERROR_REPORT_URL, new Blob([JSON.stringify({
        kind, details, page: location.href, time: new Date().toISOString(), browser: navigator.userAgent,
      })], { type: 'text/plain' }));
    } catch (error) { /* reporting must never break the site */ }
  }
  addEventListener('error', (e) => {                  // a mistake inside this script (never shown to the visitor)
    if (e.filename && e.filename.includes('main.js')) logProblem('script-error', { message: e.message, line: e.lineno });
  });
  addEventListener('unhandledrejection', (e) => {
    logProblem('script-rejection', { reason: String((e.reason && e.reason.message) || e.reason) });
  });
  const jsWarn = $('#js-warn');                       // the "page did not load completely" notice is not needed: we are running
  if (jsWarn) jsWarn.hidden = true;

  /* ===== 2. Router ===== */
  const PAGES = ['products', 'about', 'contact'];
  const HOME_ADDRESSES = ['home', 'strike', 'approach'];   // these addresses show the home page; any other address shows "page not found"
  const SITE_TITLE = document.title;
  let pendingGen = null;                             // generation asked for by a #gen1 / #gen2 / #gen3 link

  function route() {
    const hash = location.hash.slice(1).toLowerCase() || 'home';
    // "#gen2" and friends: open the products page, then select that generation
    if (/^gen[123]$/.test(hash)) {
      pendingGen = hash;
      location.hash = 'products';
      return;
    }
    const isPage = PAGES.includes(hash);
    const known = isPage || HOME_ADDRESSES.includes(hash);
    if (!known) console.info('[anmay-site] unknown address: #' + hash + ' (the "page not found" view is shown)');
    const shown = known ? hash : 'notfound';
    $('#home').hidden = isPage || !known;
    [...PAGES, 'notfound'].forEach((id) => { $('#' + id).hidden = id !== shown; });
    const current = isPage ? hash : (known ? 'home' : '');
    $$('.links a[data-p]').forEach((a) => a.classList.toggle('on', a.dataset.p === current));
    document.title = known ? SITE_TITLE : 'Page not found | Anmay Defence';
    $('header').classList.remove('open');
    scrollTo({ top: 0, behavior: 'instant' });
  }
  addEventListener('hashchange', route);
  route();

  /* ===== 3. Reveal on scroll ===== */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });

  // children of a grid appear one after another
  $$('.grid').forEach((grid) => [...grid.children].forEach((child, i) => child.style.setProperty('--i', i)));
  $$('.rv').forEach((el) => revealObserver.observe(el));

  // replay the reveal each time a page is opened
  addEventListener('hashchange', () => {
    const page = $$('main').find((m) => !m.hidden);
    if (!page) return;
    page.classList.add('go');
    page.querySelectorAll('.rv.in').forEach((el) => {
      el.classList.remove('in');
      revealObserver.observe(el);
    });
  });

  /* ===== 4. Canvas animations ===== */
  const TAU = 6.2832;  // full circle (kept as authored)
  const PI = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FRAME_MS = 32;   // about 30 frames per second: smooth for a slow radar, and half the work of 60
  const DPR = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1 : 1.25);   // canvas sharpness (lower = lighter)

  function brk(x, px, py, s) {
    x.beginPath();
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => {
      x.moveTo(px + a * s, py + b * s * .4);
      x.lineTo(px + a * s, py + b * s);
      x.lineTo(px + a * s * .4, py + b * s);
    });
    x.stroke();
  }

  function quad(x, px, py, s, ph) {
    const a = s * .7;
    const r = s * .42;
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(px - a, py - a);
    x.lineTo(px + a, py + a);
    x.moveTo(px + a, py - a);
    x.lineTo(px - a, py + a);
    x.stroke();
    x.beginPath();
    x.arc(px, py, s * .3, 0, TAU);
    x.fill();
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(k => {
      const ox = px + k[0] * a;
      const oy = py + k[1] * a;
      x.beginPath();
      x.arc(ox, oy, r, 0, TAU);
      x.globalAlpha = .14;
      x.fill();
      x.globalAlpha = 1;
      x.lineWidth = 1;
      x.stroke();
      x.lineWidth = 1.6;
      x.beginPath();
      x.arc(ox, oy, r, ph, ph + 1.4);
      x.stroke();
    });
  }

  /* Hero radar: scanning sweep, drones, missile intercept. Runs only while on screen. */
  function hero(c) {
    const x = c.getContext('2d');
    const D = DPR;
    let W;
    let H;
    let cx;
    let cy;
    let R;
    let on = false;
    let run = 0;
    let raf = 0;
    let t = REDUCED_MOTION ? .9 : 0;
    let last = 0;
    let mis = null;
    let fx = [];
    const ST = Array.from({ length: 80 }, () => [Math.random(), Math.random(), Math.random() * TAU]);
    const ds = Array.from({ length: 5 }, () => ({}));
    const mk = (d, i) => {
      d.dir = Math.random() < .5 ? 1 : -1;
      d.s = 11 + Math.random() * 5;
      d.x = i ? Math.random() * W : d.dir > 0 ? -60 : W + 60;
      d.y = H * (.12 + Math.random() * .58);
      d.v = d.dir * (.12 + Math.random() * .12);
      d.ph = Math.random() * TAU;
      d.b = Math.random() * TAU;
      d.st = 0;
      d.t = 0;
    };
    new IntersectionObserver(e => {
      on = e[0].isIntersecting;
      if (on && run && !raf && !REDUCED_MOTION)
        raf = requestAnimationFrame(f);
    }).observe(c);
    function fit() {
      W = c.clientWidth;
      H = c.clientHeight;
      c.width = W * D;
      c.height = H * D;
      x.setTransform(D, 0, 0, D, 0, 0);
      cx = W > 860 ? W * .72 : W * .5;
      cy = H * (W > 860 ? .5 : .74);
      R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
    }
    function f(now) {
      raf = 0;
      if (!on && !REDUCED_MOTION)
        return;
      if (FRAME_MS && !REDUCED_MOTION && now - last < FRAME_MS) {
        raf = requestAnimationFrame(f);
        return;
      }
      const dt = clamp((now - last) / 16.67 || 1, .2, 2.5);
      last = now;
      if (!REDUCED_MOTION)
        t += .0036 * dt;
      const a = t % TAU;
      x.clearRect(0, 0, W, H);
      ST.forEach(s => {
        x.globalAlpha = .1 + .2 * (.5 + .5 * Math.sin(t * 5 + s[2]));
        x.fillStyle = '#E2E8F0';
        x.fillRect(s[0] * W, s[1] * H * .8, 1.3, 1.3);
      });
      x.globalAlpha = 1;
      x.lineWidth = 1;
      x.strokeStyle = 'rgba(6,182,212,.14)';
      for (let i = 1; i < 5; i++) {
        x.beginPath();
        x.arc(cx, cy, R * i / 4, 0, TAU);
        x.stroke();
      }
      {
        const r = Math.min(W, H) * .43;
        x.strokeStyle = 'rgba(226,232,240,.2)';
        x.beginPath();
        for (let i = 0; i < 72; i++) {
          const q = i * TAU / 72;
          const l = i % 6 ? 5 : 11;
          x.moveTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r);
          x.lineTo(cx + Math.cos(q) * (r + l), cy + Math.sin(q) * (r + l));
        }
        x.stroke();
      }
      if (x.createConicGradient) {
        const g = x.createConicGradient(a - 1.1, cx, cy);
        g.addColorStop(0, 'rgba(6,182,212,0)');
        g.addColorStop(.55 / TAU, 'rgba(6,182,212,.03)');
        g.addColorStop(1.1 / TAU, 'rgba(6,182,212,.2)');
        g.addColorStop(1.1 / TAU + .002, 'rgba(6,182,212,0)');
        g.addColorStop(1, 'rgba(6,182,212,0)');
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(cx, cy);
        x.arc(cx, cy, R, a - 1.1, a + .02);
        x.closePath();
        x.fill();
      }
      const bg = x.createLinearGradient(cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a));
      bg.addColorStop(0, 'rgba(6,182,212,.05)');
      bg.addColorStop(1, 'rgba(6,182,212,.75)');
      x.strokeStyle = bg;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a));
      x.stroke();
      ds.forEach(d => {
        if (d.st == 3)
          return;
        if (!REDUCED_MOTION) {
          d.ph += .22 * dt;
          d.x += d.v * dt;
          d.b += .008 * dt;
          if (d.dir > 0 ? d.x > W + 80 : d.x < -80)
            mk(d, 0);
        }
        const y = d.yy = d.y + Math.sin(d.b) * 5;
        const ang = ((Math.atan2(y - cy, d.x - cx) % TAU) + TAU) % TAU;
        if (!REDUCED_MOTION && d.st == 0 && d.x > 0 && d.x < W && Math.abs(((ang - a + PI) % TAU + TAU) % TAU - PI) < .04) {
          d.st = 1;
          d.t = 0;
        }
        if (!REDUCED_MOTION && d.st == 1) {
          d.t += dt;
          if (d.t > 130 && !mis) {
            d.st = 2;
            mis = { x: cx, y: cy, h: Math.atan2(d.yy - cy, d.x - cx) + (Math.random() - .5) * .8, tr: [], d, n: 0 };
          }
        }
        const hot = d.st > 0;
        const lk = d.st == 2 || d.t >= 70;
        x.strokeStyle = x.fillStyle = hot ? (lk ? '#F5B342' : '#06B6D4') : 'rgba(226,232,240,.5)';
        quad(x, d.x, y, d.s, d.ph);
        if (hot)
          brk(x, d.x, y, d.s * 1.3 + (lk ? 4 : 20 * clamp(1 - d.t / 70, 0, 1)));
      });
      if (mis && !REDUCED_MOTION) {
        const d = mis.d;
        let df = Math.atan2(d.yy - mis.y, d.x + d.v * 16 - mis.x) - mis.h;
        df = Math.atan2(Math.sin(df), Math.cos(df));
        mis.h += clamp(df, -.03, .03) * dt;
        mis.x += Math.cos(mis.h) * 3 * dt;
        mis.y += Math.sin(mis.h) * 3 * dt;
        mis.tr.push([mis.x, mis.y]);
        if (mis.tr.length > 50)
          mis.tr.shift();
        mis.n += dt;
        if (Math.hypot(mis.x - d.x, mis.y - d.yy) < 14) {
          fx.push({ x: d.x, y: d.yy, t: 0, s: d.s, d });
          d.st = 3;
          mis = null;
        }
        else if (mis.n > 1000) {
          d.st = 0;
          mis = null;
        }
      }
      if (mis && mis.tr.length > 1) {
        const p = mis.tr;
        const g = x.createLinearGradient(p[0][0], p[0][1], mis.x, mis.y);
        g.addColorStop(0, 'rgba(6,182,212,0)');
        g.addColorStop(1, 'rgba(226,232,240,.9)');
        x.strokeStyle = g;
        x.lineWidth = 2;
        x.beginPath();
        p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]));
        x.stroke();
        x.save();
        x.translate(mis.x, mis.y);
        x.rotate(mis.h);
        const gl = x.createRadialGradient(-10, 0, 0, -10, 0, 12);
        gl.addColorStop(0, 'rgba(6,182,212,.9)');
        gl.addColorStop(1, 'rgba(6,182,212,0)');
        x.fillStyle = gl;
        x.fillRect(-24, -14, 28, 28);
        x.fillStyle = '#E2E8F0';
        x.beginPath();
        x.moveTo(6, 0);
        x.lineTo(3, -1.7);
        x.lineTo(-8, -1.7);
        x.lineTo(-8, 1.7);
        x.lineTo(3, 1.7);
        x.closePath();
        x.moveTo(-4, -1.7);
        x.lineTo(-9, -4.5);
        x.lineTo(-8, -1.7);
        x.moveTo(-4, 1.7);
        x.lineTo(-9, 4.5);
        x.lineTo(-8, 1.7);
        x.fill();
        x.restore();
      }
      fx = fx.filter(e => {
        e.t += .0048 * dt;
        const k = e.t;
        if (k >= 1) {
          mk(e.d, 0);
          return false;
        }
        const q = 1 - Math.pow(1 - k, 3);
        const al = 1 - k;
        const g = x.createRadialGradient(e.x, e.y, 0, e.x, e.y, 100 * q + 8);
        g.addColorStop(0, 'rgba(226,232,240,' + .6 * al + ')');
        g.addColorStop(.45, 'rgba(61,220,151,' + .22 * al + ')');
        g.addColorStop(1, 'rgba(6,182,212,0)');
        x.fillStyle = g;
        x.beginPath();
        x.arc(e.x, e.y, 110, 0, TAU);
        x.fill();
        x.lineWidth = 2 * al + .4;
        x.strokeStyle = 'rgba(226,232,240,' + .8 * al + ')';
        x.beginPath();
        x.arc(e.x, e.y, 120 * q, 0, TAU);
        x.stroke();
        x.strokeStyle = 'rgba(61,220,151,' + .85 * al + ')';
        x.beginPath();
        x.arc(e.x, e.y, 72 * q, 0, TAU);
        x.stroke();
        x.lineWidth = 1.2;
        x.strokeStyle = 'rgba(226,232,240,' + .9 * al + ')';
        x.beginPath();
        for (let i = 0; i < 16; i++) {
          const n = i * TAU / 16 + .2;
          const r = 30 + 70 * q;
          const r2 = r + 4 + 12 * al;
          x.moveTo(e.x + Math.cos(n) * r, e.y + Math.sin(n) * r);
          x.lineTo(e.x + Math.cos(n) * r2, e.y + Math.sin(n) * r2);
        }
        x.stroke();
        for (let j = 0; j < 4; j++) {
          const n = j * TAU / 4 + .8;
          const r = 55 * q;
          x.beginPath();
          x.ellipse(e.x + Math.cos(n) * r, e.y + Math.sin(n) * r * .7 + 22 * k * k, e.s * .42 * al, e.s * .42 * al, n, 0, TAU);
          x.stroke();
        }
        return true;
      });
      if (!REDUCED_MOTION)
        raf = requestAnimationFrame(f);
    }
    new ResizeObserver(() => {
      fit();
      if (!run) {
        run = 1;
        ds.forEach(d => mk(d, 1));
        if (REDUCED_MOTION)
          ds[0].st = 1;
        f();
      }
      else if (REDUCED_MOTION)
        f();
    }).observe(c);
  }

  /* Low-altitude demo: drones tracked inside a 3D grid. Runs only while on screen. */
  function lowalt(c) {
    const x = c.getContext('2d');
    const D = DPR;
    let W;
    let H;
    let xs = REDUCED_MOTION ? .2 : -1.3;
    let gx = REDUCED_MOTION ? -.3 : -1.5;
    let on = false;
    let last = 0;
    let run = 0;
    let raf = 0;
    const ds = [[0, .45, .12], [-.12, .3, .1], [-.12, .6, .14], [-.24, .2, .13], [-.24, .7, .09]].map(a => ({ o: a[0], Z: a[1], Y: a[2], tr: [], ph: Math.random() * TAU, rp: 0 })).sort((a, b) => b.Z - a.Z);
    const P = (X, Y, Z) => {
      const s = 1 - .6 * Z;
      return [W / 2 + X * W * .5 * s, H * (.9 - .4 * Z) - Y * H * .6 * s, s];
    };
    new IntersectionObserver(e => {
      on = e[0].isIntersecting;
      if (on && run && !raf && !REDUCED_MOTION)
        raf = requestAnimationFrame(f);
    }).observe(c);
    const grid = col => {
      x.strokeStyle = col;
      x.beginPath();
      for (let j = 0; j <= 8; j++) {
        const a = P(-1.5, 0, j / 8);
        const b = P(1.5, 0, j / 8);
        x.moveTo(a[0], a[1]);
        x.lineTo(b[0], b[1]);
      }
      for (let i = -7; i <= 7; i++) {
        const a = P(i / 5, 0, 0);
        const b = P(i / 5, 0, 1);
        x.moveTo(a[0], a[1]);
        x.lineTo(b[0], b[1]);
      }
      x.stroke();
    };
    const poly = (pts, Y) => {
      x.beginPath();
      pts.forEach((p, i) => {
        const q = P(p[0], Y, p[1]);
        i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]);
      });
    };
    function fit() {
      W = c.clientWidth;
      H = c.clientHeight;
      c.width = W * D;
      c.height = H * D;
      x.setTransform(D, 0, 0, D, 0, 0);
    }
    function f(now) {
      raf = 0;
      if (!on && !REDUCED_MOTION)
        return;
      if (FRAME_MS && !REDUCED_MOTION && now - last < FRAME_MS) {
        raf = requestAnimationFrame(f);
        return;
      }
      const dt = clamp((now - last) / 16.67 || 1, .2, 2.5);
      last = now;
      if (!REDUCED_MOTION) {
        xs += .006 * dt;
        if (xs > 1.3)
          xs = -1.3;
        gx += .0012 * dt;
        if (gx > 1.5) {
          gx = -1.5;
          ds.forEach(d => d.tr = []);
        }
      }
      const ga = xs > 1.05 ? clamp((1.3 - xs) / .25, 0, 1) : 1;
      x.clearRect(0, 0, W, H);
      x.lineWidth = 1;
      grid('rgba(226,232,240,.1)');
      x.save();
      poly([[-1.5, 0], [xs, 0], [xs, 1], [-1.5, 1]], 0);
      x.clip();
      grid('rgba(6,182,212,' + .4 * ga + ')');
      x.restore();
      x.setLineDash([4, 6]);
      x.strokeStyle = 'rgba(6,182,212,.3)';
      poly([[-1.2, 0], [1.2, 0], [1.2, 1], [-1.2, 1]], .2);
      x.closePath();
      x.stroke();
      x.setLineDash([]);
      const lz = P(-.9, .2, 0);
      x.fillStyle = 'rgba(159,176,198,.9)';
      x.font = '600 11px "Public Sans",sans-serif';
      x.fillText('LOW-ALTITUDE ZONE', lz[0], lz[1] - 8);
      const c0 = P(xs, 0, 0);
      const c1 = P(xs, .5, 0);
      const c2 = P(xs, .5, 1);
      const c3 = P(xs, 0, 1);
      x.fillStyle = 'rgba(6,182,212,' + .09 * ga + ')';
      x.beginPath();
      [c0, c1, c2, c3].forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]));
      x.closePath();
      x.fill();
      x.strokeStyle = 'rgba(6,182,212,' + .75 * ga + ')';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(c0[0], c0[1]);
      x.lineTo(c3[0], c3[1]);
      x.stroke();
      x.lineWidth = 1;
      let n = 0;
      let lx = 0;
      let ly = 0;
      ds.forEach(d => {
        const X = gx + d.o;
        const [px, py, s] = P(X, d.Y + Math.sin(gx * 9 + d.ph) * .012, d.Z);
        const g0 = P(X, 0, d.Z);
        const lit = (X < xs ? clamp(1 - (xs - X) / 1.2, 0, 1) : 0) * ga;
        const z = 11 * s + 2;
        if (!REDUCED_MOTION) {
          d.rp += .22 * dt;
          d.tr.push([px, py]);
          if (d.tr.length > 90)
            d.tr.shift();
        }
        if (lit > .05 && d.tr.length > 2) {
          const p = d.tr;
          const g = x.createLinearGradient(p[0][0], p[0][1], px, py);
          g.addColorStop(0, 'rgba(6,182,212,0)');
          g.addColorStop(1, 'rgba(6,182,212,' + .6 * lit + ')');
          x.strokeStyle = g;
          x.lineWidth = 1.5;
          x.beginPath();
          p.forEach((q, j) => j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]));
          x.stroke();
          x.lineWidth = 1;
        }
        const col = lit > .05 ? 'rgba(6,182,212,' + (.55 + .45 * lit) + ')' : 'rgba(226,232,240,.6)';
        x.setLineDash([2, 4]);
        x.strokeStyle = lit > .05 ? 'rgba(6,182,212,' + (.3 + .4 * lit) + ')' : 'rgba(226,232,240,.22)';
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(g0[0], g0[1]);
        x.stroke();
        x.setLineDash([]);
        x.beginPath();
        x.ellipse(g0[0], g0[1], 12 * s, 4.5 * s, 0, 0, TAU);
        x.stroke();
        x.strokeStyle = x.fillStyle = col;
        quad(x, px, py, z, d.rp);
        if (lit > .3) {
          brk(x, px, py, z + 8);
          n++;
          lx += px;
          ly += py;
        }
      });
      if (n) {
        x.fillStyle = '#06B6D4';
        x.font = '600 11px "Public Sans",sans-serif';
        x.fillText(n + ' of ' + ds.length + ' tracked', lx / n + 16, ly / n - 30);
      }
      if (!REDUCED_MOTION)
        raf = requestAnimationFrame(f);
    }
    new ResizeObserver(() => {
      fit();
      if (!run) {
        run = 1;
        f();
      }
      else if (REDUCED_MOTION)
        f();
    }).observe(c);
  }

  hero($('#r1'));
  lowalt($('#r2'));
  ['pc1', 'pc3'].forEach((id) => hero($('#' + id)));

  /* ===== 5. Page widgets ===== */
  // back to top
  $('.top').onclick = () => scrollTo({ top: 0, behavior: SCROLL });

  // <a data-sc="element-id"> scrolls to an element on the same page
  $$('[data-sc]').forEach((a) => {
    a.onclick = (e) => {
      e.preventDefault();
      $('#' + a.dataset.sc).scrollIntoView({ behavior: SCROLL });
    };
  });

  // FAQ accordion: one answer open at a time
  $$('.fqb').forEach((button) => {
    button.onclick = () => {
      const item = button.parentNode;
      const wasOpen = item.classList.contains('open');
      $$('.fi.open').forEach((other) => {
        other.classList.remove('open');
        other.firstElementChild.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('open');
        button.setAttribute('aria-expanded', 'true');
      }
    };
  });

  // contact form: sliding "Interested in" control and message counter
  const contactForm = $('.fm');
  const interest = $('.seg');
  const interestThumb = interest.querySelector('.thumb');
  const message = $('#f5');
  const counter = $('.cc');

  const moveInterestThumb = () => {
    const checked = interest.querySelector('input:checked');
    if (!checked) return;
    const label = checked.parentNode;
    interestThumb.style.cssText = 'width:' + label.offsetWidth + 'px;height:' + label.offsetHeight + 'px;transform:translate(' + label.offsetLeft + 'px,' + label.offsetTop + 'px)';
  };
  interest.addEventListener('change', moveInterestThumb);
  new ResizeObserver(moveInterestThumb).observe(interest);
  message.oninput = () => { counter.textContent = message.value.length + ' / 500'; };
  contactForm.addEventListener('reset', () => setTimeout(() => {
    moveInterestThumb();
    counter.textContent = '0 / 500';
  }));

  // "Contact us" links on the product pages pre-select the generation in the form
  $$('[data-pick]').forEach((a) => a.addEventListener('click', () => {
    const radio = $('input[name=gen][value=' + a.dataset.pick + ']');
    if (radio) {
      radio.checked = true;
      moveInterestThumb();
    }
  }));

  /* ===== 5b. Contact form (Web3Forms) ===== */
  // Web3Forms (https://web3forms.com) is a free service that emails the form to you.
  // Your access key goes in index.html: <input type="hidden" name="access_key" value="...">  (steps are in the comment above the form)
  const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
  const CONTACT_EMAIL = 'info@anmaydefence.com';   // shown to visitors when sending fails
  const formMessage = $('#fm-msg');
  const showFormMessage = (text) => {
    formMessage.textContent = text;
    formMessage.hidden = !text;
  };

  // hCaptcha (the free "I am human" box from Web3Forms).
  // The Web3Forms script finds <div class="h-captcha" data-captcha="true"> in the form and loads hCaptcha for it.
  // We add that script only when the Contact page opens, so visitors of the other pages download nothing extra.
  // Remember to switch hCaptcha on in your Web3Forms dashboard (https://app.web3forms.com), or it is not checked.
  const captchaBox = contactForm.querySelector('.h-captcha');
  const resetCaptcha = () => {
    try { if (window.hcaptcha) window.hcaptcha.reset(); } catch (error) { /* no box to reset */ }
  };
  if (captchaBox) {
    const loadCaptcha = () => {
      // narrow phones: use the compact (smaller) box so it fits inside the form
      if ((captchaBox.clientWidth || innerWidth - 96) < 304) captchaBox.dataset.size = 'compact';
      const script = document.createElement('script');
      script.src = 'https://web3forms.com/client/script.js';
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        captchaBox.classList.add('failed');
        logProblem('captcha-script', 'https://web3forms.com/client/script.js could not be loaded (blocked by an add-on or network, or no connection)');
      };
      document.body.appendChild(script);
      // if no box has appeared after 12 seconds (blocked by a browser add-on or a network), say so
      setTimeout(() => {
        if (captchaBox.querySelector('iframe')) return;
        captchaBox.classList.add('failed');
        logProblem('captcha-missing', 'The hCaptcha box did not appear within 12 seconds');
      }, 12000);
    };
    // start as soon as the Contact page is shown (the form is long, so we do not wait until the box scrolls into view)
    new IntersectionObserver((entries, observer) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      loadCaptcha();
    }).observe($('#contact'));
  }

  /* ----- Checks before sending: a clear message under each field ----- */
  // Rules: name and message are required; email OR phone (at least one); the tick box is required; and answers must
  // look real (no letters in a phone number, no web address as a name, no link spam in the message).
  // To change a rule, edit the matching line in `checks` below.
  const byId = (id) => document.getElementById(id);
  const hasLetter = (text) => /\p{L}/u.test(text);
  const tidy = (id) => {                              // the value without extra spaces
    const value = byId(id).value.trim();
    return id === 'f5' ? value : value.replace(/\s+/g, ' ');
  };
  const checks = {
    f1: (v) => (!v ? 'Please enter your name.'
      : v.length < 2 || !hasLetter(v) ? 'Please enter your real name (at least 2 letters).'
      : /[@\/]|https?:|www\./i.test(v) ? 'Please enter your name, not an email or web address.'
      : ''),
    f2: (v) => (v && !/^[^\s@]+@([^\s@.]+\.)+[^\s@.]{2,}$/.test(v) ? 'This email address does not look right. Example: name@company.com' : ''),
    f4: (v) => {
      if (!v) return '';
      const digits = v.replace(/\D/g, '');
      const real = /^\+?[\d\s().-]+$/.test(v) && digits.length >= 7 && digits.length <= 15 && !/^(\d)\1+$/.test(digits);
      return real ? '' : 'This phone number does not look right. Example: +91 98765 43210';
    },
    f5: (v) => (!v ? 'Please write a short message.'
      : v.length < 10 ? 'Please write a little more (at least 10 characters).'
      : !hasLetter(v) ? 'Please write your message in words.'
      : (v.match(/https?:\/\/|www\./gi) || []).length > 2 ? 'Please use no more than 2 web links in your message.'
      : ''),
  };

  const pair = { bad: false };                        // true when email AND phone are both empty after a try to send
  const hint = byId('e-contact');
  const hintText = hint.textContent;
  const paint = (id) => {                             // red frame and aria-invalid for one field
    const input = byId(id);
    const note = byId('e-' + id);
    const bad = (note && !note.hidden) || (pair.bad && (id === 'f2' || id === 'f4'));
    input.closest('.fl').classList.toggle('bad', !!bad);
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
  };
  const setError = (id, text) => {                    // text '' removes the message
    const note = byId('e-' + id);
    note.textContent = text;
    note.hidden = !text;
    paint(id);
  };
  const setPair = (bad) => {
    pair.bad = bad;
    hint.classList.toggle('bad', bad);
    hint.textContent = bad ? 'Please give an email address or a phone number (at least one), so we can reply to you.' : hintText;
    paint('f2');
    paint('f4');
  };
  const consentBox = contactForm.querySelector('.cb input');
  const setConsent = (bad) => {
    const note = byId('e-cb');
    note.textContent = bad ? 'Please tick this box. We need your permission to contact you.' : '';
    note.hidden = !bad;
    consentBox.closest('.cb').classList.toggle('bad', bad);
    consentBox.setAttribute('aria-invalid', bad ? 'true' : 'false');
  };
  const checkField = (id) => setError(id, checks[id](tidy(id)));
  const checkAll = () => {
    ['f1', 'f2', 'f4', 'f5'].forEach(checkField);
    setPair(!byId('f2').value.trim() && !byId('f4').value.trim());
    setConsent(!consentBox.checked);
    const first = contactForm.querySelector('[aria-invalid="true"]');
    if (first) {                                      // take the visitor to the first problem
      first.focus({ preventScroll: true });
      first.scrollIntoView({ block: 'center', behavior: SCROLL });
    }
    return !first;
  };

  contactForm.noValidate = true;                      // our messages replace the browser bubbles (without JavaScript the bubbles still work)
  contactForm.addEventListener('focusout', (e) => {   // when the visitor leaves a field
    const id = e.target.id;
    if (!checks[id]) return;
    e.target.value = tidy(id);
    if (e.target.value || e.target.getAttribute('aria-invalid') === 'true') checkField(id);
  });
  contactForm.addEventListener('input', (e) => {
    const id = e.target.id;
    if (id === 'f4') e.target.value = e.target.value.replace(/[^\d+()\s.-]/g, '');   // letters cannot be typed in the phone field
    if (checks[id] && e.target.getAttribute('aria-invalid') === 'true') checkField(id);   // the message goes away as soon as it is fixed
    if (pair.bad && (id === 'f2' || id === 'f4') && (byId('f2').value.trim() || byId('f4').value.trim())) setPair(false);
  });
  consentBox.addEventListener('change', () => {
    if (consentBox.checked) setConsent(false);
  });

  /* ----- When sending fails: friendly words for the visitor, the real reason for the developer ----- */
  // Visitors only ever read the sentences in MESSAGES. Change the wording here. The real reason (status code, the answer of
  // Web3Forms, a hint how to fix it) is written to the console by fail() and, if ERROR_REPORT_URL is set, reported to you.
  const MESSAGES = {
    down: 'Sorry, we could not send your message right now. It is still in the form, so you can try again in a few minutes, or send it by email instead.',
    offline: 'We could not connect to the internet. Please check your connection and try again. Your message is still in the form.',
    slow: 'This is taking longer than usual. Please try again in a moment, or send your message by email instead.',
    busy: 'Many messages were sent in a short time. Please wait a minute and try again.',
    captcha: 'Please tick the box \u201cI am human\u201d again, then press Send.',
  };
  const fallbackBox = $('#fm-alt');
  const hideFallback = () => { fallbackBox.hidden = true; };
  const plainMessage = () => {                        // the whole enquiry as plain text (for the email link and the copy button)
    const picked = contactForm.querySelector('input[name=gen]:checked');
    const rows = [['Name', tidy('f1')], ['Organisation', tidy('f3')], ['Email', tidy('f2')], ['Phone', tidy('f4')],
      ['Interested in', picked ? picked.nextElementSibling.textContent.trim() : '']];
    return rows.filter(([, value]) => value).map(([label, value]) => label + ': ' + value).join('\n') + '\n\nMessage:\n' + tidy('f5');
  };
  const showFallback = () => {
    $('#fm-mail').href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Enquiry from the Anmay Defence website') +
      '&body=' + encodeURIComponent(plainMessage().replace(/\n/g, '\r\n'));
    fallbackBox.hidden = false;
  };
  const explain = (status, text) => {                 // for the developer only (console)
    if (/access.?key/i.test(text) || status === 401 || status === 403) return 'Web3Forms did not accept the access key. Check name="access_key" in index.html, and that the key was created for the right email address.';
    if (/captcha/i.test(text)) return 'hCaptcha was refused. Check the hCaptcha setting of this form in https://app.web3forms.com';
    if (status === 429) return 'Web3Forms is limiting how many messages arrive. Wait a little, or check your plan.';
    if (status >= 500) return 'Web3Forms had a server problem. Nothing to fix on the site; it should pass.';
    return 'Web3Forms gave an unexpected answer. See "answer" for the details.';
  };
  const fail = (kind, technical) => {                 // kind: down | offline | slow | busy | captcha
    logProblem('form-' + kind, technical);
    showFormMessage(MESSAGES[kind]);
    if (kind !== 'captcha' && kind !== 'busy') showFallback();
  };
  $('#fm-copy').onclick = async (e) => {
    const button = e.currentTarget;
    const label = button.textContent;
    const text = plainMessage();
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {                                 // old browser or no permission: use the old way
      const area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); } catch (copyError) { /* nothing more we can do */ }
      area.remove();
    }
    button.textContent = 'Copied';
    setTimeout(() => { button.textContent = label; }, 2200);
  };

  let sending = false;
  contactForm.onsubmit = async (e) => {
    e.preventDefault();
    if (sending) return;                              // the message is already on its way
    showFormMessage('');
    hideFallback();
    if (!checkAll()) {
      showFormMessage('Please check the fields marked in red.');
      return;
    }
    const data = new FormData(contactForm);
    if (data.get('botcheck')) return;                 // the hidden trap box was ticked: it is a bot, ignore it
    const key = String(data.get('access_key') || '').trim();
    if (!key || key === 'YOUR_ACCESS_KEY_HERE') {
      fail('down', 'The Web3Forms access key is not set. Add your key in index.html (input name="access_key").');
      return;
    }
    // hCaptcha: the box puts its answer in this hidden field. Empty = the visitor has not ticked "I am human" yet.
    // (If the box never loaded, the field does not exist and we do not block the visitor.)
    const captchaAnswer = contactForm.querySelector('[name=h-captcha-response]');
    if (captchaAnswer && !captchaAnswer.value) {
      showFormMessage('Please tick the box \u201cI am human\u201d before you send your message.');
      captchaBox.scrollIntoView({ block: 'center', behavior: SCROLL });
      return;
    }
    // what is sent to Web3Forms (every field name becomes a line in your email): trimmed, and empty fields are left out
    const picked = contactForm.querySelector('input[name=gen]:checked');
    const payload = {};
    data.forEach((value, name) => {
      const text = typeof value === 'string' ? value.trim() : '';
      if (text) payload[name] = text;
    });
    ['name', 'organisation', 'email', 'phone'].forEach((name) => {
      if (payload[name]) payload[name] = payload[name].replace(/\s+/g, ' ');
    });
    delete payload.gen;
    delete payload.botcheck;
    payload.interested_in = picked ? picked.nextElementSibling.textContent.trim() : '';

    if (navigator.onLine === false) {
      fail('offline', 'The browser reports that it is offline.');
      return;
    }
    const button = contactForm.querySelector('[type=submit]');
    sending = true;
    button.classList.add('ld');
    const limit = new AbortController();
    const timer = setTimeout(() => limit.abort(), 15000);
    try {
      const response = await fetch(WEB3FORMS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: limit.signal,
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.success) {
        contactForm.classList.add('ok');              // shows the "Message sent" panel
        hideFallback();
      } else {
        const text = String(result.message || '');
        const kind = response.status === 429 ? 'busy' : (/captcha/i.test(text) && captchaAnswer ? 'captcha' : 'down');
        fail(kind, { status: response.status, answer: result, hint: explain(response.status, text) });
      }
    } catch (error) {
      fail(error && error.name === 'AbortError' ? 'slow' : 'offline', { error: String(error), hint: 'No answer from api.web3forms.com (no connection, blocked, or more than 15 seconds).' });
    } finally {
      clearTimeout(timer);
      sending = false;
      button.classList.remove('ld');
      resetCaptcha();                                  // a captcha answer can be used only once
    }
  };

  contactForm.querySelector('.again').onclick = () => {
    contactForm.reset();
    contactForm.classList.remove('ok');
    showFormMessage('');
    hideFallback();
    ['f1', 'f2', 'f4', 'f5'].forEach((id) => setError(id, ''));
    setPair(false);
    setConsent(false);
  };

  /* ===== 6. Products page ===== */
  const genTabs = $('.gn-t');
  const genHighlight = genTabs.querySelector('.gn-th');
  const genBar = $('#gsr');
  const genBarMarker = $('#gsn');           // 1px marker above the sticky bar

  // slide the cyan highlight to the selected generation
  const moveGenHighlight = () => {
    const selected = genTabs.querySelector('[aria-selected=true]');
    if (!selected) {
      genHighlight.style.opacity = 0;
      return;
    }
    genHighlight.style.cssText = 'opacity:1;width:' + selected.offsetWidth + 'px;height:' + selected.offsetHeight + 'px;transform:translate(' + selected.offsetLeft + 'px,' + selected.offsetTop + 'px)';
  };
  new ResizeObserver(moveGenHighlight).observe(genTabs);

  // compact style once the bar is pinned under the header
  new IntersectionObserver((entries) => {
    const [entry] = entries;
    genBar.classList.toggle('stuck', !entry.isIntersecting && entry.boundingClientRect.top < 90);
  }, { rootMargin: '-84px 0px 0px 0px' }).observe(genBarMarker);

  // generic tabs (generations and mission packages): show the panel the tab controls
  const selectTab = (tab, focus) => {
    const list = tab.closest('[role=tablist]');
    list.querySelectorAll('[role=tab]').forEach((other) => {
      const on = other === tab;
      other.setAttribute('aria-selected', on);
      other.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(other.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
      if (panel && on) warm(panel);
    });
    if (list === genTabs) moveGenHighlight();
    if (focus) tab.focus();
  };
  const pickGen = (gen) => {
    const tab = $('#t-' + gen);
    if (!tab) return;
    $('#gp-def').hidden = true;
    selectTab(tab);
  };
  const scrollToTabs = () => genBarMarker.scrollIntoView({ behavior: SCROLL, block: 'start' });

  $$('[role=tablist]').forEach((list) => {
    const isGenerationList = list === genTabs;
    list.addEventListener('click', (e) => {
      const tab = e.target.closest('[role=tab]');
      if (!tab) return;
      selectTab(tab);
      if (isGenerationList) {
        $('#gp-def').hidden = true;
        scrollToTabs();
      }
    });
    // arrow keys, Home and End move between tabs
    list.addEventListener('keydown', (e) => {
      const tabs = [...list.querySelectorAll('[role=tab]')];
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const next = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      selectTab(tabs[next], true);
      if (isGenerationList) $('#gp-def').hidden = true;
    });
  });

  // previous / next generation buttons at the end of each panel
  $$('[data-gen]').forEach((button) => button.addEventListener('click', () => {
    pickGen(button.dataset.gen);
    scrollToTabs();
  }));

  // links that open a generation: <a data-card="gen1"> and #gen1 in the address bar
  const openPendingGen = () => {
    if (!pendingGen || location.hash !== '#products') return;
    const gen = pendingGen;
    pendingGen = null;
    pickGen(gen);
    setTimeout(scrollToTabs, REDUCED_MOTION ? 0 : 520);
  };
  addEventListener('hashchange', openPendingGen);
  $$('[data-card]').forEach((a) => a.addEventListener('click', () => {
    pendingGen = a.dataset.card;
    if (location.hash === '#products') openPendingGen();
  }));

  /* ===== 7. Mobile menu ===== */
  const header = $('header');
  const burger = $('.burger');
  const setMenu = (open) => {
    header.classList.toggle('open', open);
    document.documentElement.classList.toggle('menu', open);
    burger.setAttribute('aria-expanded', open);
  };
  burger.onclick = () => setMenu(!header.classList.contains('open'));
  header.addEventListener('click', (e) => {
    if (e.target === header || e.target.closest('.links a, .logo')) setMenu(false);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 860) setMenu(false); });
  addEventListener('hashchange', () => setMenu(false));

  /* ===== 8. Images ===== */
  // 8a. Pictures are lazy (they load when you scroll near them). When the visitor points at, touches or tabs to a
  //     menu link or a tab button, the pictures behind it start loading at once, so no empty frame is ever seen.
  const onIntent = (element, getRoot) => ['pointerenter', 'focus', 'touchstart'].forEach((type) => {
    element.addEventListener(type, () => warm(getRoot()), { passive: true, once: true });
  });
  $$('.links a[data-p]').forEach((a) => {
    if (a.dataset.p !== 'home') onIntent(a, () => $('#' + a.dataset.p));
  });
  $$('[role=tab]').forEach((tab) => onIntent(tab, () => document.getElementById(tab.getAttribute('aria-controls'))));

  // 8b. Safety net: if a picture fails (bad connection, missing file, blocked by a network), try the plain original file
  //     once; if that fails too, hide the broken-image icon, keep the empty frame, and tell the developer in the console.
  const imageFailed = (img) => {
    if (!img.dataset.retried) {
      img.dataset.retried = '1';
      const picture = img.closest('picture');
      if (picture) picture.querySelectorAll('source').forEach((source) => source.remove());
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      const url = new URL(img.getAttribute('src'), document.baseURI);
      url.searchParams.set('retry', Date.now());
      img.src = url.href;
      return;
    }
    img.classList.add('img-broken');
    logProblem('image-failed', { src: img.getAttribute('src') });
  };
  addEventListener('error', (e) => {
    if (e.target instanceof HTMLImageElement) imageFailed(e.target);
  }, true);
  $$('img').forEach((img) => {
    if (img.complete && img.currentSrc && !img.naturalWidth) imageFailed(img);   // failed before this script ran
  });

  /* ===== 9. Phones: "Read more" for long paragraphs ===== */
  // Paragraphs marked data-mx in index.html are wrapped in a closed box with a "Read more" button.
  // CSS (section 14) shows the box only on phones; on wider screens the text is shown as before.
  // Paragraphs that stand next to each other share one button. To change which paragraphs are hidden on phones,
  // add or remove the data-mx word in index.html.
  const MORE = 'Read more';
  const LESS = 'Show less';
  $$('[data-mx]').forEach((first, n) => {
    if (first.closest('.mx')) return;                 // already inside a box (it stood next to an earlier marked paragraph)
    const group = [first];
    for (let next = first.nextElementSibling; next && next.hasAttribute('data-mx'); next = next.nextElementSibling) group.push(next);
    const id = 'mx' + n;
    const box = document.createElement('div');
    box.className = 'mx';
    box.innerHTML = '<button class="mx-b" type="button" aria-expanded="false" aria-controls="' + id + '"><span>' + MORE + '</span></button>' +
      '<div class="mx-c" id="' + id + '"><div class="mx-in"></div></div>';
    first.before(box);
    const inner = box.querySelector('.mx-in');
    group.forEach((paragraph) => inner.append(paragraph));
    const button = box.querySelector('.mx-b');
    // screen readers hear which text the button opens, e.g. "Read more: STRIKE Gen 2 builds upon the…"
    const hint = group[0].textContent.trim().split(/\s+/).slice(0, 6).join(' ') + '…';
    button.setAttribute('aria-label', MORE + ': ' + hint);
    button.onclick = () => {
      const open = box.classList.toggle('open');
      button.setAttribute('aria-expanded', open);
      button.setAttribute('aria-label', (open ? LESS : MORE) + ': ' + hint);
      button.firstChild.textContent = open ? LESS : MORE;
    };
  });
})();
