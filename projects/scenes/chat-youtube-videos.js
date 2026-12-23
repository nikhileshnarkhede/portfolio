/* A question finds the right moments in a video, and the answer names them. */
lab({
    size: [340, 470],
    seconds: [2.4, 2.4, 2.6, 3],
    setup: function (k) {
        var r = k.random(7), n = 12, parts = [];
        var map = k.narrow ? { x: 20, y: 92, w: 360, h: 170 } : { x: 40, y: 104, w: 350, h: 210 };
        var near = { 3: [0.60, 0.40], 4: [0.70, 0.56], 9: [0.56, 0.60] };       // the parts about the same topic
        var bar = { x: k.narrow ? 20 : 40, w: k.narrow ? 360 : 720, y: 34 };
        for (var i = 0; i < n; i++) {
            var a = i * 2.4, d = 0.3 + r() * 0.12;
            var at = near[i] || [0.5 + Math.cos(a) * d * 1.05, 0.5 + Math.sin(a) * d];
            parts.push({ x: map.x + at[0] * map.w, y: map.y + at[1] * map.h, near: !!near[i], sx: bar.x + bar.w * (i + 0.5) / n });
        }
        return { parts: parts, map: map, bar: bar, n: n, q: [map.x + 0.63 * map.w, map.y + 0.515 * map.h] };
    },
    draw: function (k, p, d) {
        var c = k.c, b = d.bar, m = d.map, w = b.w / d.n;
        var found = k.part(p[2], 0.55, 0.85);

        // the video, cut into parts
        k.text('Video transcript', b.x, 14, { size: 13, color: k.MUTED });
        d.parts.forEach(function (o, i) {
            var cut = k.turn(p[0], i, d.n), gap = cut * 3;
            k.box(b.x + i * w + gap / 2, b.y, w - gap, 22, o.near && found > 0 ? k.ACCENT : k.SAND);
            k.fade(0.55, function () {
                for (var j = 0; j < 3; j++) k.box(b.x + i * w + 7, b.y + 5 + j * 5, (w - 16) * [1, 0.7, 0.85][(i + j) % 3], 1.5, o.near && found > 0 ? '#fff' : k.INK);
            });
        });

        // the map of meanings
        k.fade(1, function () {
            k.box(m.x, m.y, m.w, m.h, k.CARD, k.LINE);
            k.text('Map of meanings', m.x + 10, m.y + m.h - 14, { size: 13, color: k.MUTED });
        });
        d.parts.forEach(function (o, i) {
            var go = k.turn(p[1], i, d.n, 0.45);
            if (go <= 0) return;
            var x = k.mix(o.sx, o.x, go), y = k.mix(b.y + 11, o.y, go), s = k.mix(9, 5, go);
            k.dot(x, y, s, o.near && found > 0 ? k.ACCENT : k.SPICE);
        });

        // chat panel
        var x = k.narrow ? 20 : 430, y = k.narrow ? 280 : 104, cw = k.narrow ? 360 : 330;
        var ask = k.part(p[2], 0, 0.2);
        k.fade(ask, function () {
            k.box(x, y, cw, 40, k.PALE);
            k.text('How do I stop the dough from sticking?', x + 14, y + 20, { size: 15, color: k.INK });
        });
        var fly = k.part(p[2], 0.2, 0.5);
        if (fly > 0) {
            var qx = k.mix(x + 8, d.q[0], fly), qy = k.mix(y + 20, d.q[1], fly);
            k.fade(found, function () {
                d.parts.forEach(function (o) { if (o.near) k.path([d.q, [o.x, o.y]], k.ACCENT, 1.5, found); });
                k.dot(d.q[0], d.q[1], 44 * found, 'rgba(143, 69, 24, 0.07)', k.ACCENT, 1);
            });
            c.save();
            c.translate(qx, qy);
            c.rotate(Math.PI / 4);
            k.box(-6, -6, 12, 12, k.INK);
            c.restore();
            k.fade(k.part(p[2], 0.5, 0.65), function () { k.text('question', d.q[0] - 52, d.q[1], { size: 13, align: 'right', color: k.INK }); });
        }

        // the answer is typed, and each source is a time in the video
        var lines = ['Dust the bench with flour, not the dough.', 'Rest it for ten minutes, then fold it', 'with wet hands.'];
        var total = lines.join('').length, left = Math.round(total * k.clamp(p[3] / 0.65));
        lines.forEach(function (line, i) {
            k.text(line.slice(0, Math.max(0, left)), x + 14, y + 66 + i * 24, { size: 15 });
            left -= line.length;
        });
        ['6:40', '9:10', '18:55'].forEach(function (time, i) {
            var s = k.part(p[3], 0.65 + i * 0.09, 0.8 + i * 0.09), near = [3, 4, 9][i];
            k.fade(s, function () {
                k.box(x + 14 + i * 66, y + 142, 56, 26, null, k.ACCENT, 1.2);
                k.text(time, x + 42 + i * 66, y + 155, { size: 13, align: 'center', color: k.ACCENT, bold: true });
                k.box(b.x + near * w + 1, b.y + 25, w - 3, 3, k.ACCENT);
                k.text(time, b.x + (near + 0.5) * w, b.y + 38, { size: 12, align: 'center', color: k.ACCENT });
            });
        });
    }
});
