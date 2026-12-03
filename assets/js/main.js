const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], RM = matchMedia('(prefers-reduced-motion:reduce)').matches, P = { products: ['Products', 'Our STRIKE product pages are being prepared. Please check back soon.'], about: ['About Us', 'We are preparing this page to share more about our team and mission.'], contact: ['Contact Us', 'We are preparing this page. Contact options will be available soon.'] };
const V = ['products', 'about', 'contact'];
let pend = 0;
function route() {
    const h = location.hash.slice(1) || 'home';
    if (/^gen[123]$/.test(h)) {
        pend = h;
        location.hash = 'products';
        return;
    }
    const v = V.includes(h), p = !v && P[h];
    $('#home').hidden = v || !!p;
    V.forEach(i => $('#' + i).hidden = i != h);
    $('#soon').hidden = !p;
    if (p) {
        $('#st').textContent = p[0];
        $('#sd').textContent = p[1];
    }
    const k = p ? 'products' : v ? h : 'home';
    $$('.links a[data-p]').forEach(a => a.classList.toggle('on', a.dataset.p == k));
    $('header').classList.remove('open');
    scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', route);
route();
$$('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); const go = () => $('#' + a.dataset.go).scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); if (P[location.hash.slice(1)]) {
    location.hash = 'home';
    setTimeout(go, 80);
}
else
    go(); });
const io = new IntersectionObserver(e => e.forEach(i => { if (i.isIntersecting) {
    i.target.classList.add('in');
    io.unobserve(i.target);
} }), { threshold: .15 });
$$('.grid').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));
$$('.rv').forEach(e => io.observe(e));
function drone(x, px, py, s) { x.beginPath(); x.moveTo(px - s, py - s); x.lineTo(px + s, py + s); x.moveTo(px + s, py - s); x.lineTo(px - s, py + s); x.stroke(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { x.beginPath(); x.arc(px + a * s, py + b * s, s * .45, 0, 7); x.stroke(); }); }
function brk(x, px, py, s) { x.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { x.moveTo(px + a * s, py + b * s * .4); x.lineTo(px + a * s, py + b * s); x.lineTo(px + a * s * .4, py + b * s); }); x.stroke(); }
const T = 6.2832, PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), FR = matchMedia('(pointer:coarse),(max-width:860px)').matches ? 32 : 15;
function quad(x, px, py, s, ph) {
    const a = s * .7, r = s * .42;
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(px - a, py - a);
    x.lineTo(px + a, py + a);
    x.moveTo(px + a, py - a);
    x.lineTo(px - a, py + a);
    x.stroke();
    x.beginPath();
    x.arc(px, py, s * .3, 0, T);
    x.fill();
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(k => { const ox = px + k[0] * a, oy = py + k[1] * a; x.beginPath(); x.arc(ox, oy, r, 0, T); x.globalAlpha = .14; x.fill(); x.globalAlpha = 1; x.lineWidth = 1; x.stroke(); x.lineWidth = 1.6; x.beginPath(); x.arc(ox, oy, r, ph, ph + 1.4); x.stroke(); });
}
function hero(c) {
    const x = c.getContext('2d'), D = Math.min(devicePixelRatio || 1, 1.5);
    let W, H, cx, cy, R, on = false, run = 0, raf = 0, t = RM ? .9 : 0, last = 0, mis = null, fx = [];
    const ST = Array.from({ length: 80 }, () => [Math.random(), Math.random(), Math.random() * T]);
    const ds = Array.from({ length: 5 }, () => ({})), mk = (d, i) => { d.dir = Math.random() < .5 ? 1 : -1; d.s = 11 + Math.random() * 5; d.x = i ? Math.random() * W : d.dir > 0 ? -60 : W + 60; d.y = H * (.12 + Math.random() * .58); d.v = d.dir * (.12 + Math.random() * .12); d.ph = Math.random() * T; d.b = Math.random() * T; d.st = 0; d.t = 0; };
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && run && !raf && !RM)
        raf = requestAnimationFrame(f); }).observe(c);
    function fit() { W = c.clientWidth; H = c.clientHeight; c.width = W * D; c.height = H * D; x.setTransform(D, 0, 0, D, 0, 0); cx = W > 860 ? W * .72 : W * .5; cy = H * (W > 860 ? .5 : .74); R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)); }
    function f(now) {
        raf = 0;
        if (!on && !RM)
            return;
        if (FR && !RM && now - last < FR) {
            raf = requestAnimationFrame(f);
            return;
        }
        const dt = cl((now - last) / 16.67 || 1, .2, 2.5);
        last = now;
        if (!RM)
            t += .0036 * dt;
        const a = t % T;
        x.clearRect(0, 0, W, H);
        ST.forEach(s => { x.globalAlpha = .1 + .2 * (.5 + .5 * Math.sin(t * 5 + s[2])); x.fillStyle = '#E2E8F0'; x.fillRect(s[0] * W, s[1] * H * .8, 1.3, 1.3); });
        x.globalAlpha = 1;
        x.lineWidth = 1;
        x.strokeStyle = 'rgba(6,182,212,.14)';
        for (let i = 1; i < 5; i++) {
            x.beginPath();
            x.arc(cx, cy, R * i / 4, 0, T);
            x.stroke();
        }
        {
            const r = Math.min(W, H) * .43;
            x.strokeStyle = 'rgba(226,232,240,.2)';
            x.beginPath();
            for (let i = 0; i < 72; i++) {
                const q = i * T / 72, l = i % 6 ? 5 : 11;
                x.moveTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r);
                x.lineTo(cx + Math.cos(q) * (r + l), cy + Math.sin(q) * (r + l));
            }
            x.stroke();
        }
        if (x.createConicGradient) {
            const g = x.createConicGradient(a - 1.1, cx, cy);
            g.addColorStop(0, 'rgba(6,182,212,0)');
            g.addColorStop(.55 / T, 'rgba(6,182,212,.03)');
            g.addColorStop(1.1 / T, 'rgba(6,182,212,.2)');
            g.addColorStop(1.1 / T + .002, 'rgba(6,182,212,0)');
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
            if (!RM) {
                d.ph += .22 * dt;
                d.x += d.v * dt;
                d.b += .008 * dt;
                if (d.dir > 0 ? d.x > W + 80 : d.x < -80)
                    mk(d, 0);
            }
            const y = d.yy = d.y + Math.sin(d.b) * 5, ang = ((Math.atan2(y - cy, d.x - cx) % T) + T) % T;
            if (!RM && d.st == 0 && d.x > 0 && d.x < W && Math.abs(((ang - a + PI) % T + T) % T - PI) < .04) {
                d.st = 1;
                d.t = 0;
            }
            if (!RM && d.st == 1) {
                d.t += dt;
                if (d.t > 130 && !mis) {
                    d.st = 2;
                    mis = { x: cx, y: cy, h: Math.atan2(d.yy - cy, d.x - cx) + (Math.random() - .5) * .8, tr: [], d, n: 0 };
                }
            }
            const hot = d.st > 0, lk = d.st == 2 || d.t >= 70;
            x.strokeStyle = x.fillStyle = hot ? (lk ? '#F5B342' : '#06B6D4') : 'rgba(226,232,240,.5)';
            quad(x, d.x, y, d.s, d.ph);
            if (hot)
                brk(x, d.x, y, d.s * 1.3 + (lk ? 4 : 20 * cl(1 - d.t / 70, 0, 1)));
        });
        if (mis && !RM) {
            const d = mis.d;
            let df = Math.atan2(d.yy - mis.y, d.x + d.v * 16 - mis.x) - mis.h;
            df = Math.atan2(Math.sin(df), Math.cos(df));
            mis.h += cl(df, -.03, .03) * dt;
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
            const p = mis.tr, g = x.createLinearGradient(p[0][0], p[0][1], mis.x, mis.y);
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
            const q = 1 - Math.pow(1 - k, 3), al = 1 - k, g = x.createRadialGradient(e.x, e.y, 0, e.x, e.y, 100 * q + 8);
            g.addColorStop(0, 'rgba(226,232,240,' + .6 * al + ')');
            g.addColorStop(.45, 'rgba(61,220,151,' + .22 * al + ')');
            g.addColorStop(1, 'rgba(6,182,212,0)');
            x.fillStyle = g;
            x.beginPath();
            x.arc(e.x, e.y, 110, 0, T);
            x.fill();
            x.lineWidth = 2 * al + .4;
            x.strokeStyle = 'rgba(226,232,240,' + .8 * al + ')';
            x.beginPath();
            x.arc(e.x, e.y, 120 * q, 0, T);
            x.stroke();
            x.strokeStyle = 'rgba(61,220,151,' + .85 * al + ')';
            x.beginPath();
            x.arc(e.x, e.y, 72 * q, 0, T);
            x.stroke();
            x.lineWidth = 1.2;
            x.strokeStyle = 'rgba(226,232,240,' + .9 * al + ')';
            x.beginPath();
            for (let i = 0; i < 16; i++) {
                const n = i * T / 16 + .2, r = 30 + 70 * q, r2 = r + 4 + 12 * al;
                x.moveTo(e.x + Math.cos(n) * r, e.y + Math.sin(n) * r);
                x.lineTo(e.x + Math.cos(n) * r2, e.y + Math.sin(n) * r2);
            }
            x.stroke();
            for (let j = 0; j < 4; j++) {
                const n = j * T / 4 + .8, r = 55 * q;
                x.beginPath();
                x.ellipse(e.x + Math.cos(n) * r, e.y + Math.sin(n) * r * .7 + 22 * k * k, e.s * .42 * al, e.s * .42 * al, n, 0, T);
                x.stroke();
            }
            return true;
        });
        if (!RM)
            raf = requestAnimationFrame(f);
    }
    new ResizeObserver(() => { fit(); if (!run) {
        run = 1;
        ds.forEach(d => mk(d, 1));
        if (RM)
            ds[0].st = 1;
        f();
    }
    else if (RM)
        f(); }).observe(c);
}
function lowalt(c) {
    const x = c.getContext('2d'), D = Math.min(devicePixelRatio || 1, 1.5);
    let W, H, xs = RM ? .2 : -1.3, gx = RM ? -.3 : -1.5, on = false, last = 0, run = 0, raf = 0;
    const ds = [[0, .45, .12], [-.12, .3, .1], [-.12, .6, .14], [-.24, .2, .13], [-.24, .7, .09]].map(a => ({ o: a[0], Z: a[1], Y: a[2], tr: [], ph: Math.random() * T, rp: 0 })).sort((a, b) => b.Z - a.Z);
    const P = (X, Y, Z) => { const s = 1 - .6 * Z; return [W / 2 + X * W * .5 * s, H * (.9 - .4 * Z) - Y * H * .6 * s, s]; };
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && run && !raf && !RM)
        raf = requestAnimationFrame(f); }).observe(c);
    const grid = col => { x.strokeStyle = col; x.beginPath(); for (let j = 0; j <= 8; j++) {
        const a = P(-1.5, 0, j / 8), b = P(1.5, 0, j / 8);
        x.moveTo(a[0], a[1]);
        x.lineTo(b[0], b[1]);
    } for (let i = -7; i <= 7; i++) {
        const a = P(i / 5, 0, 0), b = P(i / 5, 0, 1);
        x.moveTo(a[0], a[1]);
        x.lineTo(b[0], b[1]);
    } x.stroke(); }, poly = (pts, Y) => { x.beginPath(); pts.forEach((p, i) => { const q = P(p[0], Y, p[1]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); };
    function fit() { W = c.clientWidth; H = c.clientHeight; c.width = W * D; c.height = H * D; x.setTransform(D, 0, 0, D, 0, 0); }
    function f(now) {
        raf = 0;
        if (!on && !RM)
            return;
        if (FR && !RM && now - last < FR) {
            raf = requestAnimationFrame(f);
            return;
        }
        const dt = cl((now - last) / 16.67 || 1, .2, 2.5);
        last = now;
        if (!RM) {
            xs += .006 * dt;
            if (xs > 1.3)
                xs = -1.3;
            gx += .0012 * dt;
            if (gx > 1.5) {
                gx = -1.5;
                ds.forEach(d => d.tr = []);
            }
        }
        const ga = xs > 1.05 ? cl((1.3 - xs) / .25, 0, 1) : 1;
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
        const c0 = P(xs, 0, 0), c1 = P(xs, .5, 0), c2 = P(xs, .5, 1), c3 = P(xs, 0, 1);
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
        let n = 0, lx = 0, ly = 0;
        ds.forEach(d => {
            const X = gx + d.o, [px, py, s] = P(X, d.Y + Math.sin(gx * 9 + d.ph) * .012, d.Z), g0 = P(X, 0, d.Z), lit = (X < xs ? cl(1 - (xs - X) / 1.2, 0, 1) : 0) * ga, z = 11 * s + 2;
            if (!RM) {
                d.rp += .22 * dt;
                d.tr.push([px, py]);
                if (d.tr.length > 90)
                    d.tr.shift();
            }
            if (lit > .05 && d.tr.length > 2) {
                const p = d.tr, g = x.createLinearGradient(p[0][0], p[0][1], px, py);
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
            x.ellipse(g0[0], g0[1], 12 * s, 4.5 * s, 0, 0, T);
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
        if (!RM)
            raf = requestAnimationFrame(f);
    }
    new ResizeObserver(() => { fit(); if (!run) {
        run = 1;
        f();
    }
    else if (RM)
        f(); }).observe(c);
}
hero($('#r1'));
lowalt($('#r2'));
$$('.fc').forEach(c => { const s = e => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }; c.addEventListener('pointerenter', s); c.addEventListener('pointerleave', s); });
/* ===== new pages ===== */
$('.top').onclick = () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
['pc1', 'pc3'].forEach(i => hero($('#' + i)));
const cio = new IntersectionObserver(e => e.forEach(i => { if (!i.isIntersecting)
    return; const el = i.target, n = +el.dataset.n, s = el.dataset.s || '', t0 = performance.now(); cio.unobserve(el); (function u(t) { const k = RM ? 1 : Math.min(1, (t - t0) / 1800); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))) + s; if (k < 1)
    requestAnimationFrame(u); })(t0); }), { threshold: .6 });
$$('.n').forEach(e => cio.observe(e));
addEventListener('hashchange', () => { const m = $$('main').find(x => !x.hidden); if (!m)
    return; m.classList.add('go'); m.querySelectorAll('.rv.in').forEach(e => { e.classList.remove('in'); io.observe(e); }); m.querySelectorAll('.n').forEach(e => { e.textContent = '0'; cio.observe(e); }); });
$$('[data-sc]').forEach(a => a.onclick = e => { e.preventDefault(); $('#' + a.dataset.sc).scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); });
$$('form').forEach(f => { f.onsubmit = e => { e.preventDefault(); const b = f.querySelector('[type=submit]'); b.classList.add('ld'); setTimeout(() => { b.classList.remove('ld'); f.classList.add('ok'); }, RM ? 0 : 1400); }; f.querySelector('.again').onclick = () => { f.reset(); f.classList.remove('ok'); }; });
/* ===== premium upgrades ===== */
$$('.fqb').forEach(b => b.onclick = () => { const i = b.parentNode, o = i.classList.contains('open'); $$('.fi.open').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); }); if (!o) {
    i.classList.add('open');
    b.setAttribute('aria-expanded', 'true');
} });
const fm = $('.fm'), sg = $('.seg'), th = sg.querySelector('.thumb'), ta = $('#f5'), cc = $('.cc'), mvT = () => { const c = sg.querySelector('input:checked'); if (!c)
    return; const l = c.parentNode; th.style.cssText = 'width:' + l.offsetWidth + 'px;height:' + l.offsetHeight + 'px;transform:translate(' + l.offsetLeft + 'px,' + l.offsetTop + 'px)'; };
sg.addEventListener('change', mvT);
new ResizeObserver(mvT).observe(sg);
ta.oninput = () => cc.textContent = ta.value.length + ' / 500';
fm.addEventListener('reset', () => setTimeout(() => { mvT(); cc.textContent = '0 / 500'; }));
const jump = () => { if (!pend || location.hash != '#products')
    return; const g = pend; pend = 0; pickGen(g); setTimeout(toTabs, RM ? 0 : 520); };
addEventListener('hashchange', jump);
$$('[data-card]').forEach(a => a.addEventListener('click', () => { pend = a.dataset.card; if (location.hash == '#products')
    jump(); }));
$$('[data-pick]').forEach(a => a.addEventListener('click', () => { const r = $('input[name=gen][value=' + a.dataset.pick + ']'); if (r) {
    r.checked = true;
    mvT();
} }));
/* products: generation tabs + mission package tabs */
const tabSel = (t, focus) => { const L = t.closest('[role=tablist]'); L.querySelectorAll('[role=tab]').forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p)
    p.hidden = !on; }); if (focus)
    t.focus(); }, pickGen = g => { const t = $('#t-' + g); if (!t)
    return; $('#gp-def').hidden = true; tabSel(t); }, toTabs = () => $('#gsr').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
$$('[role=tablist]').forEach(L => {
    const gen = L.classList.contains('gs');
    L.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (!t)
        return; tabSel(t); if (gen) {
        $('#gp-def').hidden = true;
        toTabs();
    } });
    L.addEventListener('keydown', e => { const ts = [...L.querySelectorAll('[role=tab]')], i = ts.indexOf(document.activeElement); if (i < 0)
        return; const k = e.key, n = k == 'ArrowRight' ? (i + 1) % ts.length : k == 'ArrowLeft' ? (i - 1 + ts.length) % ts.length : k == 'Home' ? 0 : k == 'End' ? ts.length - 1 : -1; if (n < 0)
        return; e.preventDefault(); tabSel(ts[n], true); if (gen)
        $('#gp-def').hidden = true; });
});
/* endless card row */
(() => {
    const g = $('.g5');
    if (!g)
        return;
    const src = [...g.children], tr = document.createElement('div');
    tr.className = 'gt';
    src.forEach(c => tr.appendChild(c));
    g.appendChild(tr);
    let W = 0, A = -1, s = 0, d = 0, lx = 0, lt = 0, v = 0, f = 0, trav = 0, seen = 0;
    const draw = () => { tr.style.transform = 'translate3d(' + -s + 'px,0,0)'; }, wrap = () => { if (!W)
        return; while (s < W)
        s += W; while (s >= 2 * W)
        s -= W; }, build = () => {
        const gap = parseFloat(getComputedStyle(tr).columnGap) || 20, nw = src.reduce((a, c) => a + c.offsetWidth + gap, 0);
        if (!nw)
            return;
        const na = Math.ceil(g.clientWidth / nw);
        if (nw === W && na === A)
            return;
        const k = W ? (s - W) / W : 0;
        tr.querySelectorAll('[data-cl]').forEach(n => n.remove());
        const mk = () => src.map(c => { const n = c.cloneNode(true); n.dataset.cl = ''; n.setAttribute('aria-hidden', 'true'); return n; });
        tr.prepend(...mk());
        for (let i = 0; i < na; i++)
            tr.append(...mk());
        W = nw;
        A = na;
        s = W + k * W;
        wrap();
        draw();
    }, mv = () => { if (!seen && trav > 24) {
        seen = 1;
        g.classList.add('mv');
    } }, glide = () => { if (RM || Math.abs(v) < .4)
        return; s += v; trav += Math.abs(v); mv(); wrap(); draw(); v *= .95; f = requestAnimationFrame(glide); }, end = () => { if (!d)
        return; d = 0; g.classList.remove('drag'); if (performance.now() - lt > 80)
        v = 0; glide(); };
    new ResizeObserver(build).observe(g);
    g.addEventListener('pointerdown', e => { if (e.target.closest('.ga') || (e.pointerType == 'mouse' && e.button))
        return; cancelAnimationFrame(f); d = 1; lx = e.clientX; v = 0; g.classList.add('drag'); try {
        g.setPointerCapture(e.pointerId);
    }
    catch (_) { } });
    g.addEventListener('pointermove', e => { if (!d)
        return; const dx = e.clientX - lx; lx = e.clientX; s -= dx; trav += Math.abs(dx); mv(); wrap(); draw(); v = -dx; lt = performance.now(); });
    g.addEventListener('pointerup', end);
    g.addEventListener('pointercancel', end);
    const wh = e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        cancelAnimationFrame(f);
        s += e.deltaX;
        trav += Math.abs(e.deltaX);
        mv();
        wrap();
        draw();
    } }, step = r => { cancelAnimationFrame(f); trav += 999; mv(); if (RM) {
        s += r ? 264 : -264;
        wrap();
        draw();
    }
    else {
        v = r ? 14 : -14;
        glide();
    } };
    g.addEventListener('pointerenter', e => { if (e.pointerType == 'mouse')
        g.addEventListener('wheel', wh, { passive: false }); });
    g.addEventListener('pointerleave', () => g.removeEventListener('wheel', wh));
    g.addEventListener('keydown', e => { const r = e.key == 'ArrowRight'; if (!r && e.key != 'ArrowLeft')
        return; e.preventDefault(); step(r); });
    [0, 1].forEach(i => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ga ' + (i ? 'gr' : 'gl'); b.setAttribute('aria-label', i ? 'Next' : 'Previous'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (i ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7') + '"/></svg>'; b.onclick = () => step(!!i); g.appendChild(b); });
    g.addEventListener('dragstart', e => e.preventDefault());
})();
/* mobile menu */
const hdr = $('header'), brg = $('.burger'), setMenu = o => { hdr.classList.toggle('open', o); document.documentElement.classList.toggle('menu', o); brg.setAttribute('aria-expanded', o); };
brg.onclick = () => setMenu(!hdr.classList.contains('open'));
hdr.addEventListener('click', e => { if (e.target === hdr || e.target.closest('.links a,.logo'))
    setMenu(false); });
addEventListener('keydown', e => { if (e.key == 'Escape')
    setMenu(false); });
addEventListener('resize', () => { if (innerWidth > 860)
    setMenu(false); });
addEventListener('hashchange', () => setMenu(false));

