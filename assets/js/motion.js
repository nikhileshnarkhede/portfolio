/* ============================================================
   motion.js — page-wide motion
   1. The off switch in the footer (WCAG 2.2.2), kept between visits.
   2. The menu marks the section being read.
   3. Wind over the dunes at the top of the home page and the
      project pages: one gust on arrival, then a breeze that
      swells and drops while the dunes are on screen.
   Section animations live in sections.js, the cursor dust in dust.js.
   ============================================================ */
(function () {
    'use strict';

    var root = document.documentElement;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var paused = false;
    try { paused = localStorage.getItem('motion') === 'off'; } catch (e) {}
    root.classList.toggle('motion-off', paused);

    // ---------- Pause button ----------
    var changed = [];
    window.siteMotion = {
        on: function () { return !reduced && !paused; },
        onChange: function (fn) { changed.push(fn); }
    };
    var toggle = document.getElementById('motion-toggle');
    if (toggle) {
        var label = function () { toggle.textContent = paused ? 'Turn animations on' : 'Turn animations off'; };
        label();
        toggle.hidden = false;
        toggle.addEventListener('click', function () {
            paused = !paused;
            root.classList.toggle('motion-off', paused);
            try { localStorage.setItem('motion', paused ? 'off' : 'on'); } catch (e) {}
            changed.forEach(function (fn) { fn(); });
            label();
        });
    }

    // ---------- Section being read ----------
    var links = {};
    document.querySelectorAll('.nav-menu a[href^="#"]').forEach(function (a) {
        links[a.getAttribute('href').slice(1)] = a;
    });
    var sections = Object.keys(links).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var current = null, queued = false;
    function markSection() {
        queued = false;
        var line = window.innerHeight * 0.35, found = null;
        sections.forEach(function (s) {
            var box = s.getBoundingClientRect();
            if (box.top <= line && box.bottom > line) found = s;
        });
        // the last section is too short to reach the line, so the page end counts as it
        if (window.innerHeight + window.scrollY >= root.scrollHeight - 4) found = sections[sections.length - 1];
        if (found === current) return;
        if (current) links[current.id].removeAttribute('aria-current');
        if (found) links[found.id].setAttribute('aria-current', 'true');
        current = found;
    }
    function queueMark() {
        if (!queued) { queued = true; requestAnimationFrame(markSection); }
    }
    if (sections.length) {
        window.addEventListener('scroll', queueMark, { passive: true });
        window.addEventListener('resize', queueMark);
        markSection();
    }

    // ---------- Wind over the hero dunes ----------
    var hero = document.querySelector('.hero, .project-hero');
    var page = hero && hero.classList.contains('project-hero');      // project pages show a lower strip of the same dunes
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!hero || !ctx || reduced) return;
    canvas.className = 'hero-wind';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);

    // dune crests in desert.svg, 1600 wide, measured down from y = 570 (its lowest 330 units hold the dunes)
    var CRESTS = [
        [[240, 25], [400, 13], [480, 16]],
        [[480, 86], [580, 83], [660, 86]],
        [[560, 285], [660, 285], [740, 279]],
        [[1130, 17], [1260, 4], [1370, 7]],
        [[1090, 192], [1220, 179], [1300, 180]],
        [[1400, 118], [1510, 91], [1590, 81]]
    ];
    var HEAD = 40;                           // px of clear sky above the far crest, so blown sand is not cut off
    var GUST = 4200;                         // ms, start to finish
    var w, h, scale, left, small, crests;

    function size() {
        w = hero.clientWidth;
        small = w <= 720;
        var imgW = Math.max(w, page ? 900 : small ? 1000 : 1100);
        var ratio = Math.min(window.devicePixelRatio || 1, 2);
        scale = imgW / 1600;
        h = page ? Math.round(parseFloat(getComputedStyle(hero, '::after').height)) : Math.round(330 * scale);
        crests = CRESTS.filter(function (c) { return c[1][1] * scale < h; });
        h += HEAD;
        left = (w - imgW) / 2;
        canvas.width = w * ratio;
        canvas.height = h * ratio;
        canvas.style.height = h + 'px';
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    size();
    window.addEventListener('resize', function () { if (hero.clientWidth !== w) size(); });

    // soft puff, drawn once and reused
    var puff = document.createElement('canvas');
    puff.width = puff.height = 64;
    var pc = puff.getContext('2d');
    var g = pc.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(214, 170, 116, 0.55)');
    g.addColorStop(1, 'rgba(214, 170, 116, 0)');
    pc.fillStyle = g;
    pc.fillRect(0, 0, 64, 64);

    var grains = [];
    function add(x, y, vx, vy, haze) {
        if (grains.length > 2600) return;
        grains.push({
            x: x, y: y, vx: vx, vy: vy, age: 0, haze: haze,
            life: 0.7 + Math.random() * 0.9,
            size: haze ? 10 + Math.random() * 14 : 0.5 + Math.random() * 0.4,
            streak: 1 + Math.random() * 1.6
        });
    }
    function offCrest() {
        var c = crests[Math.floor(Math.random() * crests.length)];
        var i = Math.random() < 0.6 ? 0 : 1, f = Math.random();
        var haze = Math.random() < 0.09;
        add(left + (c[i][0] + (c[i + 1][0] - c[i][0]) * f) * scale,
            HEAD + (c[i][1] + (c[i + 1][1] - c[i][1]) * f) * scale,
            (haze ? 70 : 110) + Math.random() * 130, 6 - Math.random() * 34, haze);
    }

    var began = -1, last = 0, frame = 0, owed = 0;

    function draw(now) {
        var dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (began === 0) began = now;
        var t = began < 0 ? 1 : (now - began) / GUST;

        // rises, holds, dies away; no new sand in the last third
        var gust = t < 0.2 ? t / 0.2 : t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) / 0.25);
        if (!paused && heroSeen()) gust = Math.max(gust, 0.38 + 0.16 * Math.sin(now / 1900) + 0.08 * Math.sin(now / 730));
        for (owed += (small ? 700 : page ? 1300 : 1700) * gust * dt; owed >= 1; owed--) offCrest();

        ctx.clearRect(0, 0, w, h);
        for (var i = grains.length - 1; i >= 0; i--) {
            var p = grains[i];
            p.age += dt;
            if (p.age >= p.life) { grains.splice(i, 1); continue; }
            p.vy += 26 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            var a = Math.sin(Math.PI * p.age / p.life);
            if (p.haze) {
                ctx.globalAlpha = a * 0.42;
                ctx.drawImage(puff, p.x - p.size * 2.5, p.y - p.size * 0.5, p.size * 5, p.size);
            } else {
                ctx.globalAlpha = a * 0.6;
                ctx.fillStyle = '#b07a45';
                ctx.fillRect(p.x, p.y, p.streak, p.size);
            }
        }
        frame = grains.length || t < 1 || (!paused && heroSeen()) ? requestAnimationFrame(draw) : 0;
    }
    function heroSeen() { return window.scrollY < hero.offsetHeight - 60; }
    window.addEventListener('scroll', function () { if (!paused && heroSeen()) start(); }, { passive: true });
    function start() {
        if (frame) return;
        last = performance.now();
        frame = requestAnimationFrame(draw);
    }

    window.siteMotion.onChange(function () {
        if (!paused) { if (heroSeen()) start(); return; }
        cancelAnimationFrame(frame);
        frame = 0;
        began = -1;
        grains = [];
        ctx.clearRect(0, 0, w, h);
    });

    if (!paused && heroSeen()) {
        began = 0;
        start();
    }
})();
