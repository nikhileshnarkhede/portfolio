/* A small boosted-tree model, really trained here on 90 made-up borrowers. */
lab({
    size: [350, 490],
    seconds: [2, 2, 3.4, 2.6],
    explore: true,
    setup: function (k) {
        var r = k.random(12), people = [], i;
        for (i = 0; i < 90; i++) {
            var x = r(), y = r();
            var risk = 1 / (1 + Math.exp(-7 * (x * 0.95 + y * 0.8 - 0.98)));
            people.push({ x: x, y: y, bad: r() < risk ? 1 : 0 });
        }
        // gradient boosting with one-question trees
        var ROUNDS = 40, trees = [], score = people.map(function () { return 0; });
        for (var t = 0; t < ROUNDS; t++) {
            var left = people.map(function (q, j) { return q.bad - 1 / (1 + Math.exp(-score[j])); }), best = null;
            ['x', 'y'].forEach(function (key) {
                for (var cut = 0.08; cut < 0.95; cut += 0.04) {
                    var a = 0, na = 0, b = 0, nb = 0;
                    people.forEach(function (q, j) { if (q[key] < cut) { a += left[j]; na++; } else { b += left[j]; nb++; } });
                    if (na < 6 || nb < 6) continue;
                    var gain = a * a / na + b * b / nb;
                    if (!best || gain > best.gain) best = { gain: gain, key: key, cut: cut, low: a / na * 1.6, high: b / nb * 1.6 };
                }
            });
            trees.push(best);
            people.forEach(function (q, j) { score[j] += q[best.key] < best.cut ? best.low : best.high; });
        }
        return { people: people, trees: trees, cache: {} };
    },
    draw: function (k, p, d) {
        var n = k.narrow, g = n ? { x: 34, y: 16, w: 346, h: 250 } : { x: 64, y: 20, w: 430, h: 286 };
        function risk(x, y, used) {
            var s = 0;
            for (var i = 0; i < used; i++) s += (d.trees[i].key === 'x' ? x : y) < d.trees[i].cut ? d.trees[i].low : d.trees[i].high;
            return 1 / (1 + Math.exp(-s));
        }
        var used = p[1] <= 0 ? 0 : p[2] <= 0 ? 1 : 1 + Math.round(39 * k.clamp(p[2] / 0.92));
        var limit = 0.5;
        if (p[3] > 0) limit = 0.5 + 0.3 * Math.sin(k.clamp(p[3] / 0.9) * 6.2832);
        if (k.m) limit = k.clamp(0.1 + 0.8 * k.clamp((k.m.x - g.x) / g.w));

        // what the model thinks of every spot on the chart
        if (used) {
            var nx = 36, ny = 24, cells = d.cache[used];
            if (!cells) {
                cells = d.cache[used] = [];
                for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) cells.push(risk((i + 0.5) / nx, 1 - (j + 0.5) / ny, used));
            }
            k.fade(p[2] > 0 ? 1 : k.part(p[1], 0.35, 0.8), function () {
                cells.forEach(function (v, q) {
                    k.c.fillStyle = v >= limit ? '#ead0bf' : '#f8efe1';
                    k.c.fillRect(g.x + (q % nx) * g.w / nx, g.y + Math.floor(q / nx) * g.h / ny, g.w / nx + 0.5, g.h / ny + 0.5);
                });
            });
        }
        k.box(g.x, g.y, g.w, g.h, null, k.LINE, 1.5);
        k.text('Missed payments before', g.x + g.w / 2, g.y + g.h + 17, { size: 13, align: 'center', color: k.MUTED });
        k.c.save();
        k.c.translate(g.x - 17, g.y + g.h / 2);
        k.c.rotate(-Math.PI / 2);
        k.text('Loan size against income', 0, 0, { size: 13, align: 'center', color: k.MUTED });
        k.c.restore();

        // the first tree asks one question
        if (p[1] > 0 && p[2] < 0.3) {
            var t = d.trees[0], v = k.part(p[1], 0, 0.45);
            k.fade(1 - k.part(p[2], 0, 0.3), function () {
                k.path(t.key === 'x' ? [[g.x + t.cut * g.w, g.y], [g.x + t.cut * g.w, g.y + g.h]] : [[g.x, g.y + g.h * (1 - t.cut)], [g.x + g.w, g.y + g.h * (1 - t.cut)]], k.INK, 2, v);
            });
        }

        var wrong = 0, declined = 0, caught = 0, bad = 0;
        d.people.forEach(function (q, i) {
            var a = k.turn(p[0], i, 90, 0.25), x = g.x + q.x * g.w, y = g.y + (1 - q.y) * g.h;
            x = Math.max(g.x + 6, Math.min(g.x + g.w - 6, x));
            y = Math.max(g.y + 6, Math.min(g.y + g.h - 6, y));
            var no = used && risk(q.x, q.y, used) >= limit;
            if (used && no !== !!q.bad) wrong++;
            if (no) { declined++; if (q.bad) caught++; }
            bad += q.bad;
            if (a <= 0) return;
            k.fade(a, function () {
                y -= (1 - a) * 24;
                if (q.bad) k.dot(x, y, 4.6, k.ACCENT);
                else k.dot(x, y, 4, k.CARD, '#7d6a50', 1.6);
                if (used && no !== !!q.bad && p[1] > 0.6) k.dot(x, y, 8.5, null, k.INK, 1.2);
            });
        });

        // the numbers, counted from the dots
        var X = n ? 34 : 530, Y = n ? 312 : 36;
        k.dot(X + 6, Y, 4.6, k.ACCENT);
        k.text('did not repay', X + 18, Y, { size: 14 });
        var X2 = n ? X + 130 : X, Y2 = n ? Y : Y + 24;
        k.dot(X2 + 6, Y2, 4, k.CARD, '#7d6a50', 1.6);
        k.text('repaid', X2 + 18, Y2, { size: 14 });
        var top = n ? 346 : 104;
        k.fade(k.part(p[1], 0.5, 0.8), function () {
            k.text(used + (used === 1 ? ' tree' : ' trees'), X, top, { size: 22, bold: true, color: k.INK });
            for (var i = 0; i < 40; i++) {
                var tx = X + (i % 20) * 11.5, ty = top + 20 + Math.floor(i / 20) * 14;
                k.box(tx, ty, 8, 9, i < used ? k.SPICE : k.PALE);
            }
            k.dot(X + 8, top + 66, 7, null, k.INK, 1.2);
            k.text(wrong + ' of 90 on the wrong side', X + 24, top + 66, { size: 14 });
        });
        k.fade(k.part(p[3], 0, 0.15), function () {
            var y = n ? top + 100 : top + 112, w = n ? 346 : 220;
            k.text('Decline above ' + Math.round(limit * 100) + '% risk', X, y - 4, { size: 14, bold: true, color: k.INK });
            k.box(X, y + 14, w, 4, k.LINE);
            k.dot(X + w * k.clamp((limit - 0.1) / 0.8), y + 16, 8, k.ACCENT);
            if (n) return;
            k.text(declined + ' declined, ' + (90 - declined) + ' approved', X, y + 44, { size: 14 });
            k.text(caught + ' of ' + bad + ' defaults caught', X, y + 66, { size: 14 });
        });
    }
});
