/* Price and news are read together, a week at a time, to call the next move. */
lab({
    size: [360, 500],
    seconds: [2, 2.6, 3.2, 1.8],
    setup: function (k) {
        var r = k.random(44), price = [], news = [], v = 0.42, i;
        for (i = 0; i < 48; i++) {
            var mood = 0.8 * Math.sin(i / 6.2 + 2.4) + (r() - 0.5) * 0.9;
            news.push(Math.max(-1, Math.min(1, mood)));
            v += (i > 2 ? news[i - 2] * 0.026 : 0) + (r() - 0.5) * 0.045;       // price follows the mood a little later
            price.push(v);
        }
        var lo = Math.min.apply(null, price), hi = Math.max.apply(null, price);
        return { price: price.map(function (q) { return (q - lo) / (hi - lo); }), news: news };
    },
    draw: function (k, p, d) {
        var n = k.narrow, g = n ? { x: 20, w: 332 } : { x: 32, w: 470 };
        var py = 40, ph = n ? 130 : 150, ny = n ? 232 : 258, nh = 36, step = g.w / 48, i;
        k.text('Index price', g.x, 18, { size: 13, bold: true, color: k.INK });
        k.path([[g.x, py + ph + 8], [g.x + g.w, py + ph + 8]], k.LINE, 1);
        k.path(d.price.map(function (v, i) { return [g.x + (i + 0.5) * step, py + (1 - v) * ph]; }), k.INK, 2.2, k.clamp(p[0] / 0.9));

        // each headline becomes a score above or below the line
        k.fade(k.part(p[1], 0, 0.1), function () {
            k.text('News mood', g.x, ny - nh - 6, { size: 13, bold: true, color: k.INK });
            k.path([[g.x, ny], [g.x + g.w, ny]], k.LINE, 1);
        });
        d.news.forEach(function (v, i) {
            var a = k.turn(p[1], i, 48, 0.15), h = v * nh * 0.8 * a;
            if (a > 0) k.box(g.x + i * step + 1.5, Math.min(ny, ny - h), step - 3, Math.abs(h), v > 0 ? k.SPICE : '#7d6a50');
        });
        var heads = [['Chip maker lifts its outlook', 1], ['Rate worries return', -1], ['Jobs report beats forecast', 1]];
        var hy = ny + (n ? 54 : 58), live = Math.min(2, Math.floor(k.clamp(p[1]) * 3));
        if (p[1] > 0 && p[2] < 0.25) k.fade(1 - k.part(p[2], 0, 0.25), function () {
            k.box(g.x, hy - 16, n ? 330 : 350, 32, k.PALE);
            k.text(heads[live][0], g.x + 12, hy, { size: 14, color: k.INK });
            k.text(heads[live][1] > 0 ? 'positive' : 'negative', g.x + (n ? 318 : 338), hy, { size: 14, align: 'right', bold: true, color: heads[live][1] > 0 ? k.ACCENT : k.MUTED });
        });

        // the LSTM reads eight days at a time and carries a memory along
        var X = n ? 20 : 552, Y = n ? 306 : 40, cw = n ? 360 : 216, slide = k.clamp(p[2] / 0.95) * 40;
        if (p[2] > 0) k.fade(k.part(p[2], 0, 0.12), function () {
            k.box(g.x + slide * step, py - 6, step * 8, ny + nh - py + 6, 'rgba(143, 69, 24, 0.07)', k.ACCENT, 1.5);
            k.text('LSTM memory', X, n ? Y : 18, { size: 13, bold: true, color: k.INK });
            var cell = cw / 8, cy = n ? Y + 36 : 78, first = Math.floor(slide), sum = 0, dots = [];
            for (var j = 0; j < 8; j++) {
                var day = Math.min(47, first + j), beat = k.clamp(1 - Math.abs(((slide % 1) * 9) - j));
                sum = sum * 0.72 + d.news[day] * 0.28;
                var m = k.clamp(0.5 + sum * 1.1), x = X + j * cell;
                dots.push([x + cell / 2, cy + (n ? 40 : 58) - (m - 0.5) * 44]);
                k.box(x + 2, cy - 13, cell - 4, 26, 'rgba(143, 69, 24, ' + (0.12 + m * 0.75).toFixed(2) + ')', p[2] < 1 && beat > 0.4 ? k.INK : null, 2);
                if (j) k.path([[x - 2, cy], [x + 2, cy]], k.INK, 1.5);
            }
            k.path(dots, k.SPICE, 2.2);
            if (!n) k.text('what it keeps from each day', X, cy + 98, { size: 13, color: k.MUTED });
        });

        // the call
        var a = k.part(p[3], 0, 0.6), oy = n ? 438 : 256;
        if (p[3] > 0) k.fade(k.part(p[3], 0, 0.2), function () {
            var s = d.news.slice(40).reduce(function (q, v) { return q * 0.72 + v * 0.28; }, 0), up = k.clamp(0.5 + s * 0.6), rise = up >= 0.5;
            var share = rise ? up : 1 - up, ax = g.x + 47.5 * step, ay = py + (1 - d.price[47]) * ph, dir = rise ? -1 : 1;
            k.text('Next move', X, oy - 26, { size: 13, bold: true, color: k.INK });
            k.text(rise ? 'Up' : 'Down', X, oy + 6, { size: 28, bold: true, color: k.ACCENT });
            k.box(X + (n ? 100 : 0), oy + (n ? 0 : 34), (n ? 260 : cw), 10, k.PALE);
            k.box(X + (n ? 100 : 0), oy + (n ? 0 : 34), (n ? 260 : cw) * share * a, 10, k.ACCENT);
            k.text(Math.round(share * 100 * a) + '% sure', X + (n ? 100 : 0), oy + (n ? 26 : 62), { size: 14 });
            k.path([[ax, ay], [ax + 20 * a, ay + dir * 26 * a]], k.ACCENT, 3.5);
            k.dot(ax + 20 * a, ay + dir * 26 * a, 5, k.ACCENT);
        });
    }
});
