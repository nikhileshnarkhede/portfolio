/* A sentence is cut into words, words become numbers, an LSTM reads them in order. */
lab({
    size: [370, 470],
    seconds: [2.2, 2.2, 3, 2.6],
    setup: function (k) {
        var r = k.random(17), words = ['battery', 'died', 'after', 'two', 'days'], vec = [];
        for (var i = 0; i < 8; i++) { vec.push([]); for (var j = 0; j < 6; j++) vec[i].push(i < 5 ? r() : 0); }
        return { words: words, vec: vec };
    },
    draw: function (k, p, d) {
        var n = k.narrow, x = n ? 14 : 32, w = n ? 372 : 736, cw = w / 8, s = n ? 11.5 : 15, i;
        k.fade(1 - k.part(p[0], 0.75, 0.95) * 0.35, function () { k.text('\u201cBattery died after two days.\u201d', k.W / 2, 24, { size: n ? 17 : 19, align: 'center', color: k.INK }); });

        // words, then empty places so every sentence has the same length
        for (i = 0; i < 8; i++) {
            var a = k.turn(p[0], i, 8, 0.4), bx = x + i * cw, by = k.mix(24, 68, a), pad = i > 4;
            k.fade(a, function () {
                if (pad) k.c.setLineDash([4, 4]);
                k.box(bx + 3, by - 15, cw - 6, 30, pad ? null : k.PALE, pad ? k.SAND : null, 1.2);
                k.c.setLineDash([]);
                k.text(pad ? 'pad' : d.words[i], bx + cw / 2, by, { size: s, align: 'center', color: pad ? k.MUTED : k.INK });
            });
        }

        // each word becomes a column of numbers
        var cy = 98, ch = n ? 11 : 13;
        d.vec.forEach(function (col, i) {
            var a = k.turn(p[1], i, 8, 0.45);
            if (a <= 0) return;
            col.forEach(function (v, j) {
                k.fade(a, function () {
                    k.box(x + i * cw + cw * 0.28, k.mix(68, cy + j * ch, a), cw * 0.44, ch - 2, i > 4 ? k.PALE : 'rgba(143, 69, 24, ' + (0.12 + v * 0.85).toFixed(2) + ')');
                });
            });
        });

        // the memory moves from word to word; the bar shows how the reading leans
        var my = n ? 206 : 218, lean = [0.05, -0.55, -0.6, -0.68, -0.86, -0.86, -0.86, -0.86], head = k.clamp(p[2] / 0.92) * 8;
        if (p[2] > 0) {
            k.fade(k.part(p[2], 0, 0.1), function () {
                for (i = 0; i < 8; i++) {
                    var on = head > i, now = head > i && head <= i + 1 && p[2] < 0.92, mx = x + (i + 0.5) * cw;
                    if (i) k.path([[mx - cw + 15, my], [mx - 15, my]], on ? k.ACCENT : k.LINE, 2.5);
                    k.path([[mx, cy + 6 * ch + 1], [mx, my - 15]], on ? k.SAND : k.LINE, 1.5);
                    k.dot(mx, my, now ? 17 : 13, on ? k.ACCENT : k.CARD, on ? null : k.SAND, 1.5);
                    if (on) k.text(i > 4 ? '' : '\u2212+'.charAt(lean[i] > 0 ? 1 : 0), mx, my, { size: 15, align: 'center', color: '#fff', bold: true });
                }
            });
        }

        // the same steps serve three different jobs
        var jobs = [['Battery died after two days.', 'negative', 'Review'], ['Claim your free prize now', 'spam', 'Message'], ['I was charged twice', 'billing team', 'Complaint']];
        var y0 = n ? 250 : 258;
        jobs.forEach(function (o, i) {
            var a = i ? k.part(p[3], 0.25 + i * 0.18, 0.5 + i * 0.18) : k.part(p[3], 0, 0.25), y = y0 + (n ? i * 70 : i * 36);
            k.fade(a, function () {
                var stamp = k.part(p[3], 0.1 + i * 0.24, 0.3 + i * 0.24);
                if (n) {
                    k.box(14, y, 372, 60, k.PALE);
                    k.text(o[2], 28, y + 18, { size: 13, color: k.MUTED });
                    k.text(o[0], 28, y + 41, { size: 15, color: k.INK });
                } else {
                    k.box(120, y, 560, 30, k.PALE);
                    k.text(o[2], 134, y + 15, { size: 14, color: k.MUTED });
                    k.text(o[0], 226, y + 15, { size: 15, color: k.INK });
                }
                k.fade(stamp, function () { k.text(o[1], n ? 372 : 666, n ? y + 18 : y + 15, { size: 15, align: 'right', bold: true, color: k.ACCENT }); });
            });
        });
    }
});
