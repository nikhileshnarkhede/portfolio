/* Four questions, four models: classify, fit, forecast, watch for risk. */
lab({
    size: [410, 440],
    seconds: [2.4, 2.4, 2.4, 2.6],
    setup: function (k) {
        var r = k.random(9), d = { people: [], cars: [], rate: [], sales: [] }, i;
        for (i = 0; i < 46; i++) {
            var x = r(), y = r(), s = y - (0.78 - 0.55 * x * x);
            if (Math.abs(s) < 0.05) continue;
            d.people.push([x, y, s > 0 ? 1 : 0]);
        }
        for (i = 0; i < 26; i++) { var q = 0.04 + r() * 0.92; d.cars.push([q, 0.16 + 0.62 * q + (r() - 0.5) * 0.22]); }
        // least squares, worked out from the dots
        var mx = 0, my = 0, a = 0, b = 0;
        d.cars.forEach(function (q) { mx += q[0] / 26; my += q[1] / 26; });
        d.cars.forEach(function (q) { a += (q[0] - mx) * (q[1] - my); b += (q[0] - mx) * (q[0] - mx); });
        d.slope = a / b; d.start = my - d.slope * mx;
        var v = 0.3;
        for (i = 0; i < 30; i++) { v += 0.022 * Math.cos(i / 5) + (r() - 0.45) * 0.04; d.rate.push(v); }
        for (i = 0; i < 12; i++) d.sales.push(0.42 + 0.2 * Math.sin((i - 1) / 12 * 6.283) + r() * 0.08);
        d.sales[9] = 0.94;
        return d;
    },
    draw: function (k, p, d) {
        var n = k.narrow, w = n ? 178 : 356, h = n ? 200 : 178, X = n ? [14, 208] : [32, 412], Y = [14, n ? 226 : 214];
        var names = n ? ['Will they subscribe?', 'Vehicle emissions', 'Interest rate', 'Fake medicine sales'] : ['Will they subscribe?', 'Vehicle emissions (PPM)', 'Interest rate', 'Counterfeit medicine sales'];
        function panel(i, fn) {
            var b = { x: X[i % 2], y: Y[i >> 1], w: w, h: h, px: X[i % 2] + 12, py: Y[i >> 1] + 36, pw: w - 24, ph: h - 62 };
            k.box(b.x, b.y, w, h, null, k.LINE);
            k.text(names[i], b.x + 12, b.y + 17, { size: n ? 13 : 14, bold: true, color: k.INK });
            fn(b, p[i]);
        }
        function note(b, s, a) { k.fade(a, function () { k.text(s, b.x + 12, b.y + h - 13, { size: 12.5, color: k.MUTED }); }); }

        panel(0, function (b, t) {                                    // a network learns the border between yes and no
            var bend = k.part(t, 0.35, 0.9), line = [], i;
            for (i = 0; i <= 24; i++) { var u = i / 24; line.push([b.px + u * b.pw, b.py + (1 - k.mix(0.5, 0.78 - 0.55 * u * u, bend)) * b.ph]); }
            if (bend > 0) k.fade(bend * 0.6, function () {
                k.c.beginPath();
                k.c.moveTo(b.px, b.py);
                line.forEach(function (q) { k.c.lineTo(q[0], q[1]); });
                k.c.lineTo(b.px + b.pw, b.py);
                k.c.closePath();
                k.c.fillStyle = '#f3dcb8';
                k.c.fill();
            });
            d.people.forEach(function (q, i) {
                var a = k.turn(t, i, d.people.length * 2.6, 0.12), x = b.px + q[0] * b.pw, y = b.py + (1 - q[1]) * b.ph;
                k.fade(a, function () { if (q[2]) k.dot(x, y, 4, k.ACCENT); else k.dot(x, y, 3.5, k.CARD, '#7d6a50', 1.5); });
            });
            k.path(line, k.INK, 2, k.part(t, 0.25, 0.45));
            note(b, n ? 'filled dots subscribe' : 'filled dots subscribe, open dots do not', k.part(t, 0.8, 1));
        });
        panel(1, function (b, t) {                                    // a line settles through the readings
            var s = k.mix(0, d.slope, k.part(t, 0.4, 0.9)), c0 = k.mix(0.5, d.start, k.part(t, 0.4, 0.9));
            function at(u, v) { return [b.px + u * b.pw, b.py + (1 - v) * b.ph]; }
            d.cars.forEach(function (q, i) {
                var a = k.turn(t, i, 60, 0.12), z = at(q[0], q[1]);
                k.fade(k.part(t, 0.4, 0.5) * 0.8, function () { k.path([z, at(q[0], c0 + s * q[0])], k.SPICE, 1.2); });
                k.fade(a, function () { k.dot(z[0], z[1], 3.8, '#9b7b55'); });
            });
            k.path([at(0, c0), at(1, c0 + s)], k.ACCENT, 2.5, k.part(t, 0.3, 0.45));
            note(b, 'engine size', k.part(t, 0, 0.2));
        });
        panel(2, function (b, t) {                                    // the past, then a widening range
            var m = d.rate.length, past = d.rate.map(function (v, i) { return [b.px + i / 44 * b.pw, b.py + (1 - v) * b.ph]; });
            var f = k.part(t, 0.45, 0.95), last = past[m - 1], up = [], down = [], mid = [];
            for (var i = 0; i <= 14 * f; i++) {
                var x = last[0] + i / 44 * b.pw, y = last[1] - i * 0.9, s = Math.sqrt(i) * (n ? 5.4 : 6.2);
                mid.push([x, y]); up.push([x, y - s]); down.unshift([x, y + s]);
            }
            if (f > 0) {
                k.c.beginPath();
                up.concat(down).forEach(function (q, i) { k.c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); });
                k.c.fillStyle = '#f3dcb8';
                k.c.fill();
                k.path(mid, k.ACCENT, 2.5);
            }
            k.path(past, k.INK, 2.2, k.clamp(t / 0.45));
            if (t > 0) k.fade(k.part(t, 0.4, 0.5), function () { k.path([[last[0], b.py], [last[0], b.py + b.ph]], k.LINE, 1.5); });
            note(b, n ? 'past, then likely range' : 'past on the left, likely range on the right', k.part(t, 0.7, 1));
        });
        panel(3, function (b, t) {                                    // months, and the one that stands out
            var bw = b.pw / 12, flag = k.part(t, 0.7, 0.9);
            d.sales.forEach(function (v, i) {
                var a = k.turn(k.clamp(t / 0.75), i, 12, 0.35);
                k.box(b.px + i * bw + 1.5, b.py + b.ph * (1 - v * a), bw - 3, b.ph * v * a, i === 9 && flag > 0.3 ? k.ACCENT : k.SAND);
            });
            var ty = b.py + b.ph * 0.26;
            if (t > 0.45) k.fade(k.part(t, 0.45, 0.6), function () { k.path([[b.px, ty], [b.px + b.pw, ty]], k.INK, 1.5, k.part(t, 0.45, 0.7)); });
            note(b, n ? 'October needs a check' : 'above the usual limit in October: check it', flag);
        });
    }
});
