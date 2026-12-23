/* Messy rows are cleaned, then shown as a chart, a network and a scan. */
lab({
    size: [400, 420],
    seconds: [2.8, 2.2, 2.8, 3],
    explore: true,
    setup: function (k) {
        // the force simulation is run once here, and its steps are played back
        var r = k.random(5), nodes = [], links = [], steps = [], i, j;
        for (i = 0; i < 16; i++) nodes.push({ x: (r() - 0.5) * 1.8, y: (r() - 0.5) * 1.8, vx: 0, vy: 0 });
        for (i = 1; i < 16; i++) links.push([i, i < 4 ? 0 : 1 + (i % 3)]);
        links.push([1, 2], [2, 3], [7, 10]);
        for (var s = 0; s < 90; s++) {
            steps.push(nodes.map(function (q) { return [q.x, q.y]; }));
            for (i = 0; i < 16; i++) for (j = 0; j < i; j++) {
                var dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y, q = Math.max(0.02, dx * dx + dy * dy), f = 0.0022 / q;
                nodes[i].vx += dx * f; nodes[i].vy += dy * f; nodes[j].vx -= dx * f; nodes[j].vy -= dy * f;
            }
            links.forEach(function (l) {
                var a = nodes[l[0]], b = nodes[l[1]], dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1, f = (m - 0.42) * 0.05 / m;
                a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
            });
            nodes.forEach(function (q) { q.vx = (q.vx - q.x * 0.004) * 0.86; q.vy = (q.vy - q.y * 0.006) * 0.86; q.x += q.vx; q.y += q.vy; });
        }
        return { links: links, steps: steps };
    },
    draw: function (k, p, d) {
        var c = k.c, n = k.narrow, w = n ? 180 : 356, h = n ? 190 : 176, gx = n ? 204 : 412, x0 = n ? 16 : 32;
        var size = n ? 11.5 : 14;
        var box = [[x0, 14], [gx, 14], [x0, n ? 218 : 208], [gx, n ? 218 : 208]];
        ['Table', 'Chart', 'Network', 'CT scan'].forEach(function (name, i) {
            k.fade(i ? 0.45 + 0.55 * k.part(p[i], 0, 0.12) : 1, function () {
                k.box(box[i][0], box[i][1], w, h, null, k.LINE);
                k.text(name, box[i][0] + 10, box[i][1] + 15, { size: 13, bold: true, color: k.INK });
            });
        });

        // 1. the table
        var rows = [['bolts', '12 pcs', '12'], ['nuts', '  7', '7'], ['gears', 'n/a', '9'], ['belts', '1 5', '15'], ['bolts', '12 pcs', ''], ['pumps', '4,0', '4']];
        var bx = box[0], cols = n ? [10, 62, 112] : [14, 130, 230], rh = n ? 25 : 23, line = 0;
        rows.forEach(function (row, i) {
            var fix = k.turn(p[0], i, 6, 0.3), y0 = bx[1] + 44 + i * rh, gone = row[2] === '';
            var y = gone ? y0 : y0 - (i > 4 ? rh * k.part(p[0], 0.85, 1) : 0);
            var x = bx[0];
            k.fade(gone ? 1 - fix : 1, function () {
                k.text(row[0], x + cols[0], y, { size: size });
                k.fade(1 - fix, function () { k.text(row[1], x + cols[1], y, { size: size, color: k.ACCENT }); });
                if (gone) k.text(n ? 'copy' : 'duplicate', x + cols[2], y, { size: size, color: k.ACCENT });
                else {
                    k.fade(fix, function () { k.text(row[2], x + cols[1], y, { size: size, color: k.INK, bold: true }); });
                    k.tick(x + cols[2] + 12, y, 5, k.ACCENT, k.part(fix, 0.6, 1));
                    if (row[1] === 'n/a') k.fade(fix, function () { k.text(n ? 'filled' : 'filled in', x + cols[2] + 24, y, { size: size - 1, color: k.MUTED }); });
                }
                if (fix > 0 && fix < 1) k.box(x + 5, y - rh / 2 + 1, w - 10, rh - 2, 'rgba(217, 119, 43, 0.14)');
            });
            line++;
        });

        // 2. the same numbers as bars
        var b2 = box[1], data = [['bolts', 12], ['nuts', 7], ['gears', 9], ['belts', 15], ['pumps', 4]], bw = (w - 28) / 5, base = b2[1] + h - 28;
        data.forEach(function (o, i) {
            var a = k.turn(p[1], i, 5, 0.5), bh = o[1] / 15 * (h - 78) * a, x = b2[0] + 14 + i * bw;
            if (p[1] <= 0) return;
            var hot = k.m && k.m.x > x && k.m.x < x + bw && k.m.y > b2[1] && k.m.y < b2[1] + h;
            k.box(x + bw * 0.14, base - bh, bw * 0.72, bh, hot ? k.SPICE : k.ACCENT);
            k.fade(a, function () {
                k.text(String(Math.round(o[1] * a)), x + bw / 2, base - bh - 11, { size: 13, align: 'center', color: k.INK, bold: true });
                k.text(o[0], x + bw / 2, base + 13, { size: n ? 10.5 : 13, align: 'center', color: k.MUTED });
            });
        });

        // 3. the network settles
        if (p[2] > 0) {
            var b3 = box[2], f = k.clamp((p[2] - 0.1) / 0.85) * (d.steps.length - 1), a3 = d.steps[Math.floor(f)], z = d.steps[Math.min(d.steps.length - 1, Math.floor(f) + 1)];
            var at = a3.map(function (q, i) {
                var x = b3[0] + w / 2 + k.mix(q[0], z[i][0], f % 1) * w * (n ? 0.42 : 0.33), y = b3[1] + h / 2 + 8 + k.mix(q[1], z[i][1], f % 1) * h * 0.4;
                x = Math.max(b3[0] + 10, Math.min(b3[0] + w - 10, x));
                y = Math.max(b3[1] + 28, Math.min(b3[1] + h - 10, y));
                if (k.m) {                                   // nodes lean away from the pointer
                    var dx = x - k.m.x, dy = y - k.m.y, m = Math.hypot(dx, dy) || 1;
                    if (m < 60) { x += dx / m * (60 - m) * 0.4; y += dy / m * (60 - m) * 0.4; }
                }
                return [x, y];
            });
            k.fade(k.part(p[2], 0, 0.15), function () {
                d.links.forEach(function (l) { k.path([at[l[0]], at[l[1]]], k.SAND, 1.6); });
                at.forEach(function (q, i) { k.dot(q[0], q[1], i ? i < 4 ? 7 : 4.5 : 9, i ? i < 4 ? k.SPICE : '#9b7b55' : k.ACCENT); });
            });
        }

        // 4. slices through a head: the plane moves, the slice changes
        if (p[3] > 0) {
            var b4 = box[3], cut = k.part(p[3], 0.1, 0.9);
            cut = p[3] < 1 ? 0.5 - 0.42 * Math.cos(cut * 6.2832 * 0.75) : 0.5;
            if (k.m && k.m.x > b4[0] && k.m.y > b4[1]) cut = k.clamp((k.m.y - b4[1] - 30) / (h - 44));
            var hx = b4[0] + w * (n ? 0.22 : 0.23), sx = b4[0] + w * (n ? 0.7 : 0.68), my = b4[1] + h / 2 + 10, R = n ? 29 : 56;
            k.fade(k.part(p[3], 0, 0.15), function () {
                // side view
                c.fillStyle = k.PALE; c.strokeStyle = '#a98f6b'; c.lineWidth = 1.5;
                c.beginPath(); c.ellipse(hx, my, R * 0.95, R * 1.15, 0, 0, 6.3); c.fill(); c.stroke();
                var py = my - R * 1.05 + cut * R * 2.1;
                k.path([[hx - R * 1.2, py], [hx + R * 1.2, py]], k.ACCENT, 2.5);
                // the slice at that height
                var u = (cut - 0.5) * 2, o = Math.sqrt(Math.max(0.12, 1 - u * u * 0.85)), rx = (n ? 42 : 62) * o, ry = (n ? 50 : 68) * o;
                c.fillStyle = '#2a211a'; c.strokeStyle = '#e9dcc4'; c.lineWidth = n ? 4 : 6;
                k.box(sx - (n ? 48 : 74), my - (n ? 58 : 76), n ? 96 : 148, n ? 116 : 152, '#1d1814');
                c.beginPath(); c.ellipse(sx, my, rx, ry, 0, 0, 6.3); c.fillStyle = '#8d7a63'; c.fill(); c.stroke();
                c.strokeStyle = '#5f4f3e'; c.lineWidth = 1.6;
                for (var i = 0; i < 9; i++) {                // folds near the edge
                    var t = i / 9 * 6.283 + u;
                    k.path([[sx + Math.cos(t) * rx * 0.86, my + Math.sin(t) * ry * 0.86], [sx + Math.cos(t + 0.14) * rx * 0.68, my + Math.sin(t + 0.14) * ry * 0.7], [sx + Math.cos(t - 0.05) * rx * 0.54, my + Math.sin(t - 0.05) * ry * 0.58]], '#5f4f3e', 1.6);
                }
                k.path([[sx, my - ry * 0.86], [sx, my + ry * 0.86]], '#5f4f3e', 1.6);
                var v = Math.max(0, 1 - Math.abs(u) * 1.5);  // the ventricles show in the middle slices
                [-1, 1].forEach(function (e) {
                    c.fillStyle = '#2a211a';
                    c.beginPath(); c.ellipse(sx + e * rx * 0.17, my, rx * 0.1 * v, ry * 0.3 * v, e * -0.3, 0, 6.3); c.fill();
                });
            });
        }
    }
});
