/* ============================================================
   motion.js — page-wide motion
   1. The off switch in the footer (WCAG 2.2.2), kept between visits.
   2. The menu marks the section being read.
   Figures live in sections.js (home page) and lab.js (project pages).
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
})();
