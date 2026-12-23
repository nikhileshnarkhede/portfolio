/* Sound becomes a picture, four workers read it at once, a genre comes out. */
lab({
    size: [360, 490],
    seconds: [2, 2.6, 3, 2.2],
    setup: function (k) {
        var r = k.random(3), spec = [], wave = [], cols = 64, rows = 20, i, j;
        for (i = 0; i < cols; i++) {
            var beat = Math.exp(-(i % 8) / 2.2), note = [3, 5, 7, 5, 4, 7, 9, 6][Math.floor(i / 8)], col = [];
            for (j = 0; j < rows; j++) {
                var v = 0.75 * beat * Math.exp(-j / 4);                                    // drum
                for (var q = 1; q < 5; q++) v += 0.8 / q * Math.exp(-Math.pow(j - note * q * 0.72, 2) / 0.7);   // note and its overtones
                col.push(k.clamp(v * 0.85 + r() * 0.12));
            }
            spec.push(col);
        }
        for (i = 0; i < 256; i++) wave.push((0.25 + 0.75 * Math.exp(-(i % 32) / 11)) * (0.55 + r() * 0.45) * (i % 2 ? 1 : -1));
        return { spec: spec, wave: wave, cols: cols, rows: rows };
    },
    draw: function (k, p, d) {
        var n = k.narrow, x = n ? 20 : 32, w = n ? 360 : 500, wy = 58, sy = 118, sh = n ? 160 : 200;
        k.text('Sound', x, 16, { size: 13, bold: true, color: k.INK });
        var seen = k.clamp(p[0] / 0.95) * 256, cut = k.clamp(p[1] / 0.92);
        k.c.beginPath();
        for (var i = 0; i < seen; i++) { k.c.moveTo(x + i / 256 * w, wy - d.wave[i] * 26); k.c.lineTo(x + i / 256 * w, wy + d.wave[i] * 26); }
        k.c.strokeStyle = k.INK;
        k.c.lineWidth = n ? 1 : 1.3;
        k.c.stroke();

        // a window slides over the sound and paints one column at a time
        var cw = w / d.cols, ch = sh / d.rows;
        k.fade(k.part(p[1], 0, 0.08), function () {
            k.text('Spectrogram', x, sy - 13, { size: 13, bold: true, color: k.INK });
            k.box(x, sy, w, sh, '#1d1814');
            d.spec.forEach(function (col, i) {
                if (i > cut * d.cols - 0.5) return;
                col.forEach(function (v, j) {
                    if (v < 0.1) return;
                    k.c.fillStyle = v > 0.72 ? '#ffd9a0' : v > 0.45 ? '#e8862e' : v > 0.24 ? '#a04d1a' : '#54301b';
                    k.c.fillRect(x + i * cw, sy + sh - (j + 1) * ch, cw + 0.4, ch + 0.4);
                });
            });
            if (cut < 1) k.box(x + cut * (w - cw * 2), wy - 30, cw * 2.5, 60, 'rgba(217, 119, 43, 0.25)', k.SPICE, 1.5);
        });

        // four workers, one quarter each, at the same time
        var X = n ? 20 : 566, Y = n ? 304 : 16, sw = n ? 360 : 202;
        if (p[2] > 0) {
            var f = k.clamp(p[2] / 0.8), size = n ? 34 : 44, rows = Math.floor(sh / size), done = 0;
            for (var q = 0; q < 4; q++) {
                var g = k.clamp(f * [1.08, 1, 1.14, 1.05][q]), row = Math.min(rows - 1, Math.floor(g * rows)), u = k.clamp(g * rows - row);
                done += g / 4;
                k.fade(1 - k.part(p[2], 0.85, 1), function () {
                    k.box(x + q * w / 4 + 1, sy + 1, w / 4 - 2, sh - 2, null, '#fffdf9', 1.5);
                    k.box(x + q * w / 4 + 3 + u * (w / 4 - size - 6), sy + 3 + row * (sh - size - 6) / (rows - 1), size, size, 'rgba(255, 253, 249, 0.28)', '#fffdf9', 2);
                });
            }
            k.fade(k.part(p[2], 0, 0.12), function () {
                var bar = n ? 250 : sw;
                k.text('Work done in the same time', X, Y, { size: 13, bold: true, color: k.INK });
                [['4 at once', done, k.ACCENT], ['1 at a time', done / 4, k.SAND]].forEach(function (o, i) {
                    var y = Y + (n ? 24 + i * 24 : 28 + i * 44);
                    k.text(o[0], X, y, { size: 14 });
                    k.box(n ? X + 100 : X, n ? y - 5 : y + 12, bar, 9, k.PALE);
                    k.box(n ? X + 100 : X, n ? y - 5 : y + 12, bar * o[1], 9, o[2]);
                });
            });
        }

        // the vote
        k.fade(k.part(p[3], 0, 0.12), function () {
            var y0 = n ? 376 : 160, names = [['Blues', 0.71], ['Jazz', 0.17], ['Rock', 0.09], ['Classical', 0.03]];
            k.text('Genre', X, y0, { size: 13, bold: true, color: k.INK });
            names.forEach(function (o, i) {
                var a = k.part(p[3], 0.1 + i * 0.08, 0.7 + i * 0.08), y = y0 + 26 + i * (n ? 21 : 34), bar = n ? 240 : 92;
                k.text(o[0], X, y, { size: 14, bold: !i && a > 0.9, color: !i && a > 0.9 ? k.ACCENT : k.TEXT });
                k.box(X + 76, y - 6, bar, 12, k.PALE);
                k.box(X + 76, y - 6, bar * o[1] * a, 12, i ? k.SAND : k.ACCENT);
                k.text(Math.round(o[1] * 100 * a) + '%', X + sw, y, { size: 13, align: 'right' });
            });
        });
    }
});
