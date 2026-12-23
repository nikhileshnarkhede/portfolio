/* ============================================================
   lab.js — plays the "How it works" figure on a project page

   A page calls lab({ size, seconds, setup, draw }).
   draw(k, p) paints one frame. p[i] is how far step i has come,
   from 0 to 1, so the same function serves playing, jumping to a
   step and the finished picture.

   The figure plays once when it is scrolled into view. Each step
   is a button that plays that step again. With motion off, the
   steps show their finished pictures instead.
   ============================================================ */
(function () {
    'use strict';

    var INK = '#1d1d1f', TEXT = '#333336', MUTED = '#6e6e73', LINE = '#d2d2d7';
    var ACCENT = '#0071e3', SOFT = '#5aa9f5', GRAY = '#b4b4bb', PALE = '#e8e8ed', CARD = '#ffffff';
    var FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, "Helvetica Neue", Arial, sans-serif';

    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

    // drawing helpers handed to each scene as k
    function kit(ctx) {
        var k = {
            c: ctx, W: 0, H: 0, narrow: false, m: null,
            INK: INK, TEXT: TEXT, MUTED: MUTED, LINE: LINE, ACCENT: ACCENT, SOFT: SOFT, GRAY: GRAY, PALE: PALE, CARD: CARD,
            clamp: clamp,
            mix: function (a, b, t) { return a + (b - a) * t; },
            // the part of p between a and b, eased, as 0 to 1
            part: function (p, a, b) { var t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); },
            // item i of n, each starting a little after the one before
            turn: function (p, i, n, share) { share = share || 0.4; return k.part(p, i / n * (1 - share), i / n * (1 - share) + share); },
            random: function (seed) {
                return function () {
                    seed = (seed + 0x6D2B79F5) | 0;
                    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
                    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
                    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
                };
            },
            fade: function (a, fn) {
                if (a <= 0) return;
                var before = ctx.globalAlpha;
                ctx.globalAlpha = before * Math.min(1, a);
                fn();
                ctx.globalAlpha = before;
            },
            text: function (s, x, y, o) {
                o = o || {};
                ctx.font = (o.bold ? '600 ' : '400 ') + (o.size || 14) + 'px ' + FONT;
                ctx.textAlign = o.align || 'left';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = o.color || TEXT;
                ctx.fillText(s, x, y);
            },
            width: function (s, o) {
                o = o || {};
                ctx.font = (o.bold ? '600 ' : '400 ') + (o.size || 14) + 'px ' + FONT;
                return ctx.measureText(s).width;
            },
            box: function (x, y, w, h, fill, line, weight) {
                if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
                if (line) { ctx.strokeStyle = line; ctx.lineWidth = weight || 1; ctx.strokeRect(x, y, w, h); }
            },
            dot: function (x, y, r, fill, line, weight) {
                ctx.beginPath();
                ctx.arc(x, y, Math.max(0, r), 0, 6.2832);
                if (fill) { ctx.fillStyle = fill; ctx.fill(); }
                if (line) { ctx.strokeStyle = line; ctx.lineWidth = weight || 1.5; ctx.stroke(); }
            },
            // a line through pts, drawn up to `share` of its length
            path: function (pts, color, weight, share) {
                share = share === undefined ? 1 : share;
                if (share <= 0 || pts.length < 2) return;
                var end = (pts.length - 1) * share, n = Math.floor(end), f = end - n;
                ctx.beginPath();
                ctx.moveTo(pts[0][0], pts[0][1]);
                for (var i = 1; i <= n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
                if (f > 0 && n + 1 < pts.length) ctx.lineTo(k.mix(pts[n][0], pts[n + 1][0], f), k.mix(pts[n][1], pts[n + 1][1], f));
                ctx.strokeStyle = color;
                ctx.lineWidth = weight || 2;
                ctx.lineJoin = ctx.lineCap = 'round';
                ctx.stroke();
            },
            tick: function (x, y, s, color, share) { k.path([[x - s, y], [x - s * 0.25, y + s * 0.7], [x + s, y - s * 0.8]], color, 2.2, share); }
        };
        return k;
    }

    window.lab = function (scene) {
        var figure = document.querySelector('.lab');
        var canvas = figure && figure.querySelector('canvas');
        var ctx = canvas && canvas.getContext && canvas.getContext('2d');
        if (!ctx) return;
        figure.classList.add('ready');

        var motion = window.siteMotion || { on: function () { return false; }, onChange: function () {} };
        var buttons = Array.prototype.slice.call(figure.querySelectorAll('.lab-steps button'));
        var again = figure.querySelector('.lab-again');
        var n = buttons.length, seconds = scene.seconds;
        var k = kit(ctx), data = null;
        var at = n, stop = n;              // place in the story: 1.5 is halfway through the second step
        var frame = 0, last = 0, scale = 1, waiting = false;

        function paint() {
            var p = [];
            for (var i = 0; i < n; i++) p.push(clamp(at - i));
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            ctx.clearRect(0, 0, k.W, k.H);
            ctx.lineJoin = ctx.lineCap = 'round';
            ctx.globalAlpha = 1;
            scene.draw(k, p, data);
            var now = Math.min(n - 1, Math.ceil(at) - 1);
            buttons.forEach(function (b, i) {
                if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
                b.style.setProperty('--p', p[i]);
            });
        }
        function label() { if (again) again.textContent = frame ? 'Pause' : at < stop && !waiting ? 'Continue' : 'Play again'; }
        function tick(now) {
            var dt = Math.max(0, Math.min((now - last) / 1000, 0.05));      // the first frame can be stamped before run()
            last = now;
            at = Math.min(stop, at + dt / seconds[Math.min(n - 1, Math.floor(at))]);
            frame = at < stop ? requestAnimationFrame(tick) : 0;
            paint();
            if (!frame) label();
        }
        function run() {
            if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
            label();
        }
        function halt() { cancelAnimationFrame(frame); frame = 0; label(); }
        function play(from, to) {
            waiting = false;
            stop = to;
            if (!motion.on()) { at = to; halt(); paint(); return; }
            at = from;
            run();
        }

        function fit() {
            var css = canvas.clientWidth;
            k.narrow = css < 560;
            k.W = k.narrow ? 400 : 800;
            k.H = scene.size[k.narrow ? 1 : 0];
            canvas.style.aspectRatio = k.W + ' / ' + k.H;
            scale = css / k.W * Math.min(window.devicePixelRatio || 1, 2.5);
            canvas.width = Math.round(k.W * scale);
            canvas.height = Math.round(k.H * scale);
            data = scene.setup ? scene.setup(k) : null;
            paint();
        }

        buttons.forEach(function (b, i) { b.addEventListener('click', function () { play(i + 0.001, i + 1); }); });
        if (again) again.addEventListener('click', function () {
            if (frame) halt();
            else if (at < stop && motion.on()) run();
            else play(0.001, n);
        });

        // some finished pictures can be explored with the pointer
        if (scene.explore) {
            var point = function (e) {
                if (at < n) return;
                var b = canvas.getBoundingClientRect();
                k.m = { x: (e.clientX - b.left) / b.width * k.W, y: (e.clientY - b.top) / b.height * k.H };
                paint();
            };
            canvas.addEventListener('pointermove', point);
            canvas.addEventListener('pointerdown', point);
            canvas.addEventListener('pointerleave', function (e) { if (k.m && e.pointerType === 'mouse') { k.m = null; paint(); } });
        }

        // play once, when seen
        if (motion.on() && 'IntersectionObserver' in window) {
            at = 0.001;
            waiting = true;
            new IntersectionObserver(function (seen, io) {
                if (!seen[seen.length - 1].isIntersecting) return;
                io.disconnect();
                if (waiting) play(0.001, n);
            }, { threshold: 0.45 }).observe(canvas);
        }
        motion.onChange(function () { if (!motion.on()) { waiting = false; at = stop = n; halt(); paint(); } });

        fit();
        label();
        window.addEventListener('resize', function () { if (Math.abs(canvas.clientWidth * k.H / k.W - canvas.clientHeight) > 2 || canvas.width !== Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2.5))) fit(); });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    };
})();
