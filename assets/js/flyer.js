/* ============================================================
   flyer.js — a small ornithopter as the mouse cursor
   Armoured hull, faceted cockpit, round shoulder joints and
   four long blade wings a side, drawn by hand in code.
   Drawn as vector shapes, so it is sharp on any screen.

   The tip of the nose is the exact click point. The wings beat
   while the mouse moves and close tight when it stops. Over links and
   buttons the normal hand appears and the craft moves aside.
   Touch screens, reduced motion and the footer's off switch all
   keep the normal cursor.
   ============================================================ */
(function () {
    'use strict';

    // ---------- The craft: nose at 0,0, tail towards +y, about 130 long ----------
    var INK = '#1d1a17';

    function plate(c, pts, fill, line) {
        c.beginPath();
        pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
        c.closePath();
        c.fillStyle = fill;
        c.fill();
        if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); }
    }
    function mirror(pts) { return pts.map(function (p) { return [-p[0], p[1]]; }); }
    function seam(c, pts, width, colour) {
        c.beginPath();
        pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke();
    }
    function shade(c, x1, y1, x2, y2, stops) {
        var g = c.createLinearGradient(x1, y1, x2, y2);
        stops.forEach(function (s, i) { g.addColorStop(i / (stops.length - 1), s); });
        return g;
    }

    // one blade wing, pointing along +x: a thin driven arm, then a long straight blade
    function blade(c, len, wide, lit) {
        plate(c, [[0, -1.5], [17, -1], [17, 1.2], [0, 1.7]], lit ? '#8d8474' : '#5d564b', 0.9);
        seam(c, [[3, 0], [16, 0]], 0.6, INK);
        plate(c, [[13, -1.2], [24, -wide * 0.5], [len - 14, -wide * 0.34], [len, wide * 0.3], [len - 4, wide * 0.42], [44, wide * 0.5], [38, wide * 0.66], [25, wide * 0.62], [13, 1.3]],
            shade(c, 0, -wide / 2, 0, wide / 2, lit ? ['#b9ae9a', '#8b8171', '#5c5448'] : ['#978c7a', '#696053', '#403a32']), 1.5);
        seam(c, [[25, -wide * 0.22], [len - 14, -wide * 0.12]], 1.3, 'rgba(240, 230, 208, 0.75)');
    }

    // where each wing sits: hinge y, angle in flight, angle at rest, length, width, beat direction
    var WINGS = [
        [57, 0.56, 1.66, 176, 9, -1],
        [57, 0.25, 1.647, 192, 9.6, 1],
        [43, -0.05, 1.633, 200, 9.6, -1],
        [43, -0.36, 1.617, 200, 10, 1]
    ];
    var HULL = [[0, 0], [2, 1], [6.2, 11], [8.8, 27], [12.4, 37], [12.6, 58], [8.6, 72], [5, 88], [2.4, 122], [0, 124]];

    // beat runs from -1 (down) to 1 (up); tilt follows a little later; fold from 0 (spread) to 1 (resting)
    function craft(c, beat, tilt, fold) {
        c.lineJoin = c.lineCap = 'round';

        // tail: a split pair of thin fins around the boom
        [1, -1].forEach(function (s) {
            c.save();
            c.scale(s, 1);
            c.translate(3, 97);
            c.rotate(-(0.2 - fold * 0.16 + tilt * 0.04));
            plate(c, [[-1, 0], [2.6, 3], [3.6, 22], [1.6, 32], [-0.4, 24]], s < 0 ? '#a1967f' : '#6e6557', 0.9);
            seam(c, [[1, 5], [1.7, 26]], 0.45, INK);
            c.restore();
        });

        // wings: four a side; seen from above, a beat shortens them and swings them a little
        [1, -1].forEach(function (s) {
            WINGS.forEach(function (w) {
                var b = (w[5] > 0 ? beat : tilt) * w[5];
                c.save();
                c.scale(s, 1);
                c.translate(12.5, w[0]);
                c.rotate(w[1] + (w[2] - w[1]) * fold - b * 0.17);
                c.scale((1 - Math.abs(b) * 0.2) * (1 - fold * 0.18), 1);
                blade(c, w[3], w[4], s < 0);
                c.restore();
            });
        });

        // machinery under the chin and along the flanks
        [1, -1].forEach(function (s) {
            c.save();
            c.scale(s, 1);
            plate(c, [[5.4, 13], [8, 12], [8.6, 27], [6.4, 28]], '#4b453c', 0.8);
            seam(c, [[7.4, 12], [7.4, 6.5]], 1.3, INK);
            plate(c, [[9, 62], [12.4, 64], [10, 80], [6.4, 82]], '#5a5347', 0.8);
            seam(c, [[10.8, 66], [9, 78]], 0.5, '#b9ae9a');
            c.restore();
        });

        // armoured hull, lit from the left
        plate(c, mirror(HULL), shade(c, -13, 0, 0, 0, ['#cfc4ac', '#e6dcc6', '#c3b79e']));
        plate(c, HULL, shade(c, 0, 0, 13, 0, ['#ab9f88', '#8d826e', '#675e50']));
        plate(c, HULL.concat(mirror(HULL).reverse()), 'rgba(0, 0, 0, 0)', 2);

        // raised back plates and seams
        plate(c, [[-5, 33], [0, 30], [0, 66], [-3.6, 64], [-6.6, 48]], '#efe6d2', 0.6);
        plate(c, [[5, 33], [0, 30], [0, 66], [3.6, 64], [6.6, 48]], '#a3977f', 0.6);
        [[72, 8.4], [80, 6.6], [88, 4.9], [96, 4.2], [104, 3.5], [112, 3]].forEach(function (r) {
            seam(c, [[-r[1], r[0]], [0, r[0] + 2], [r[1], r[0]]], 0.6, 'rgba(29, 26, 23, 0.75)');
        });
        seam(c, [[0, 66], [0, 122]], 0.7, 'rgba(29, 26, 23, 0.6)');
        seam(c, [[-6, 41], [0, 43], [6, 41]], 0.5, 'rgba(29, 26, 23, 0.6)');
        seam(c, [[-6, 54], [0, 56], [6, 54]], 0.5, 'rgba(29, 26, 23, 0.6)');

        // round engine joints at the shoulders, two a side
        [1, -1].forEach(function (s) {
            [43, 57].forEach(function (y) {
                [[4.9, s < 0 ? '#b5aa94' : '#7d7362'], [3.2, '#3a352e'], [1.7, '#c9bea7']].forEach(function (r) {
                    c.beginPath();
                    c.arc(s * 11.6, y, r[0], 0, 6.3);
                    c.fillStyle = r[1];
                    c.fill();
                    c.lineWidth = 0.65;
                    c.strokeStyle = INK;
                    c.stroke();
                });
            });
        });

        // faceted cockpit: dark smoked panes in a pale frame
        var glass = shade(c, -7, 4, 7, 28, ['#8f7a63', '#3b3029', '#17130f']);
        [
            [[-1.7, 2.6], [1.7, 2.6], [2.5, 10], [-2.5, 10]],
            [[-2.5, 10], [2.5, 10], [3, 25], [0, 28], [-3, 25]],
            [[-2.3, 3.4], [-3.1, 10.4], [-5.6, 11.6]],
            [[2.3, 3.4], [3.1, 10.4], [5.6, 11.6]],
            [[-3.1, 10.4], [-5.6, 11.6], [-7.6, 25.5], [-3.6, 25]],
            [[3.1, 10.4], [5.6, 11.6], [7.6, 25.5], [3.6, 25]]
        ].forEach(function (p) {
            plate(c, p, glass);
            seam(c, p.concat([p[0]]), 0.8, '#ece2cc');
        });
        plate(c, [[-1.9, 11.4], [-0.6, 11.4], [-1.2, 23], [-2.3, 23]], 'rgba(255, 240, 214, 0.5)');
        plate(c, [[-5, 13], [-4.2, 12.8], [-5.2, 22], [-6.2, 22]], 'rgba(255, 240, 214, 0.45)');
    }

    // ---------- Flying it ----------
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var root = document.documentElement;
    if (!fine || still) return;

    var BOX = 100, UNIT = 0.2;                       // canvas size, and pixels per unit of the drawing
    var REST = -Math.PI / 4;                          // at rest it points up and left, like an arrow
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'flyer';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    function off() {
        try { if (localStorage.getItem('motion') === 'off') return true; } catch (e) {}
        return root.classList.contains('motion-off');
    }

    var x = 0, y = 0, vx = 0, vy = 0, seen = false, aside = false, gone = true;
    var angle = REST, power = 0, fold = 1, phase = 0, shift = 0;
    var frame = 0, last = 0, moved = 0, ratio = 0, target = null;

    function hide() {
        gone = true;
        canvas.style.opacity = 0;
        root.classList.remove('flying');
    }
    function put() {
        canvas.style.transform = 'translate3d(' + (x - BOX / 2 - shift * 22) + 'px,' + (y - BOX / 2 - shift * 24) + 'px,0)';
    }
    function draw(now) {
        var dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        var speed = Math.hypot(vx, vy), idle = now - moved > 160;
        if (idle) { vx *= Math.pow(0.001, dt); vy *= Math.pow(0.001, dt); }

        var ease = function (from, to, rate) { return from + (to - from) * (1 - Math.exp(-rate * dt)); };
        power = ease(power, idle ? 0 : Math.min(1, 0.45 + speed / 1400), idle ? 5 : 14);
        fold = ease(fold, idle ? 1 : 0, idle ? 5 : 16);
        shift = ease(shift, aside ? 1 : 0, 18);
        var want = !idle && speed > 60 ? Math.atan2(vx, -vy) : idle ? REST : angle;
        var turn = Math.atan2(Math.sin(want - angle), Math.cos(want - angle));
        angle += turn * (1 - Math.exp(-(idle ? 6 : 11) * dt));
        phase += dt * (24 + power * 26);

        var r = Math.min(window.devicePixelRatio || 1, 4);
        if (r !== ratio) { ratio = r; canvas.width = canvas.height = Math.round(BOX * r); }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(angle);
        var size = UNIT * ratio * (1 - fold * 0.16) * (1 - shift * 0.25);
        ctx.scale(size, size);
        craft(ctx, Math.sin(phase) * power, Math.sin(phase + 2.2) * power, fold);
        put();

        var settled = idle && power < 0.01 && fold > 0.995 && Math.abs(turn) < 0.01 && Math.abs(shift - (aside ? 1 : 0)) < 0.01;
        frame = settled || gone ? 0 : requestAnimationFrame(draw);
    }
    function wake() {
        if (frame) return;
        last = performance.now();
        frame = requestAnimationFrame(draw);
    }

    window.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch' || off()) { if (!gone) hide(); return; }
        var now = performance.now(), dt = Math.max(0.004, (now - moved) / 1000);
        if (gone) {
            gone = false;
            seen = false;
            root.classList.add('flying');
            canvas.style.opacity = 1;
        }
        if (seen) {
            var k = Math.min(1, dt * 22);
            vx += ((e.clientX - x) / Math.min(dt, 0.1) - vx) * k;
            vy += ((e.clientY - y) / Math.min(dt, 0.1) - vy) * k;
        }
        seen = true;
        moved = now;
        x = e.clientX;
        y = e.clientY;
        if (e.target !== target && e.target instanceof Element) {
            target = e.target;
            aside = getComputedStyle(target).cursor !== 'none';      // the hand is showing
        }
        put();                                        // the nose keeps up with the mouse exactly
        wake();
    }, { passive: true });

    // the chat window is another page and shows its own cursor
    document.addEventListener('pointerover', function (e) { if (e.target.tagName === 'IFRAME') hide(); });
    root.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    if (window.siteMotion) window.siteMotion.onChange(function () { if (off()) hide(); });
})();
