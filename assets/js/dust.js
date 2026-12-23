/* ============================================================
   dust.js — spice that drifts off the cursor as it moves:
   fine orange and copper grains, some of which catch the light.
   A click or a tap raises a small puff. Nothing moves while the
   pointer is still. The layer never catches clicks. It follows
   the footer's off switch and the reduced-motion setting.
   ============================================================ */
(function () {
    'use strict';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'cursor-dust';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    function off() {
        try { return localStorage.getItem('motion') === 'off'; } catch (e) {
            return document.documentElement.classList.contains('motion-off');
        }
    }

    var w, h;
    function size() {
        var ratio = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * ratio;
        canvas.height = h * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    // soft puff, drawn once and reused
    var puff = document.createElement('canvas');
    puff.width = puff.height = 64;
    var pc = puff.getContext('2d');
    var g = pc.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(226, 112, 32, 0.6)');
    g.addColorStop(1, 'rgba(226, 112, 32, 0)');
    pc.fillStyle = g;
    pc.fillRect(0, 0, 64, 64);

    // a glint: a bright core in an orange glow
    var glint = document.createElement('canvas');
    glint.width = glint.height = 32;
    var gc = glint.getContext('2d');
    var gg = gc.createRadialGradient(16, 16, 0, 16, 16, 16);
    gg.addColorStop(0, '#fff3c4');
    gg.addColorStop(0.16, '#ffc247');
    gg.addColorStop(0.36, 'rgba(240, 122, 20, 0.6)');
    gg.addColorStop(1, 'rgba(240, 122, 20, 0)');
    gc.fillStyle = gg;
    gc.fillRect(0, 0, 32, 32);

    var COLOURS = ['#d9651a', '#c04f12', '#e8862e', '#9c3d10', '#b8581c'];
    var grains = [], frame = 0, last = 0;

    function add(x, y, vx, vy) {
        if (grains.length > 1100) return;
        var kind = Math.random(), haze = kind < 0.08, shiny = kind > 0.86;
        grains.push({
            x: x, y: y, vx: vx, vy: vy, age: 0, haze: haze, shiny: shiny,
            turn: Math.random() * 6.283, spin: 9 + Math.random() * 9,
            life: 0.45 + Math.random() * 0.75,
            size: haze ? 6 + Math.random() * 7 : 0.7 + Math.random() * 0.9,
            streak: 1 + Math.random() * 1.6,
            colour: COLOURS[Math.floor(Math.random() * COLOURS.length)]
        });
    }

    function draw(now) {
        var dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        ctx.clearRect(0, 0, w, h);
        var slow = Math.pow(0.25, dt);
        for (var i = grains.length - 1; i >= 0; i--) {
            var p = grains[i];
            p.age += dt;
            if (p.age >= p.life) { grains.splice(i, 1); continue; }
            p.vx = p.vx * slow + 26 * dt;                // a light wind to the right
            p.vy = p.vy * slow + 46 * dt;                // and the sand settles
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            var a = Math.min(1, p.age * 14) * (1 - p.age / p.life);
            if (p.haze) {
                ctx.globalAlpha = a * 0.42;
                ctx.drawImage(puff, p.x - p.size * 1.5, p.y - p.size * 0.6, p.size * 3, p.size * 1.2);
            } else if (p.shiny) {
                // the flake turns, so it flashes for a moment and fades again
                var flash = Math.pow(Math.max(0, Math.sin(p.turn + p.age * p.spin)), 3);
                var s = 2 + flash * 4;
                ctx.globalAlpha = Math.min(1, a * 1.5) * (0.35 + flash * 0.65);
                ctx.drawImage(glint, p.x - s / 2, p.y - s / 2, s, s);
            } else {
                ctx.globalAlpha = a * 0.85;
                ctx.fillStyle = p.colour;
                ctx.fillRect(p.x, p.y, p.streak, p.size);
            }
        }
        frame = grains.length ? requestAnimationFrame(draw) : 0;
    }
    function start() {
        if (frame) return;
        last = performance.now();
        frame = requestAnimationFrame(draw);
    }

    var px = null, py = 0;
    window.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch' || off()) return;
        var x = e.clientX, y = e.clientY;
        if (px !== null) {
            var dx = x - px, dy = y - py, d = Math.min(Math.hypot(dx, dy), 90);
            for (var i = 0; i < d * 0.5; i++) {
                var f = Math.random();
                add(x - dx * f + (Math.random() - 0.5) * 7, y - dy * f + 3 + (Math.random() - 0.5) * 7,
                    dx * 0.5 + (Math.random() - 0.5) * 36, dy * 0.5 + (Math.random() - 0.5) * 30);
            }
            start();
        }
        px = x;
        py = y;
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { px = null; });

    window.addEventListener('pointerdown', function (e) {
        if (off()) return;
        for (var i = 0; i < 28; i++) {
            var a = Math.random() * 6.283, s = 20 + Math.random() * 80;
            add(e.clientX, e.clientY + 4, Math.cos(a) * s, Math.sin(a) * s * 0.6 - 20);
        }
        start();
    }, { passive: true });
})();
