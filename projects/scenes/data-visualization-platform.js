/* One data set, three views. Selecting in one view updates the others. */
lab({
    size: [386, 494],
    seconds: [2.2, 2.4, 3.2, 1.8],
    explore: true,
    setup: function (k) {
        var r = k.random(31), pts = [];
        var g = [[0.28, 0.32, 0, 2], [0.68, 0.66, 1, 7], [0.72, 0.24, 2, 10]];
        for (var i = 0; i < 150; i++) {
            var o = g[i % 3];
            pts.push({
                x: k.clamp(o[0] + (r() + r() - 1) * 0.27), y: k.clamp(o[1] + (r() + r() - 1) * 0.27), g: o[2],
                m: ((o[3] + Math.round((r() + r() + r() - 1.5) * 5)) % 12 + 12) % 12
            });
        }
        return pts;
    },
    draw: function (k, p, d) {
        var n = k.narrow;
        var A = n ? { x: 20, y: 30, w: 360, h: 210 } : { x: 32, y: 34, w: 400, h: 318 };
        var B = n ? { x: 20, y: 286, w: 150, h: 150 } : { x: 478, y: 34, w: 290, h: 120 };
        var C = n ? { x: 194, y: 286, w: 186, h: 150 } : { x: 478, y: 214, w: 290, h: 118 };
        var color = [k.SAND, k.ACCENT, k.SPICE], names = ['A', 'B', 'C'];

        // the selection: swept across by itself, then under your pointer
        var bw = A.w * 0.34, bh = A.h * 0.42, sel = null;
        if (p[2] > 0) {
            var t = k.clamp(p[2] / 0.95), stops = [[0.1, 0.2], [0.28, 0.3], [0.7, 0.26], [0.68, 0.66]];
            var s = t * 3, i = Math.min(2, Math.floor(s)), f = k.part(s - i, 0.1, 0.8);
            sel = [k.mix(stops[i][0], stops[i + 1][0], f), k.mix(stops[i][1], stops[i + 1][1], f)];
            sel = [A.x + sel[0] * A.w, A.y + (1 - sel[1]) * A.h];
        }
        if (k.m && k.m.x > A.x && k.m.x < A.x + A.w && k.m.y > A.y && k.m.y < A.y + A.h) sel = [k.m.x, k.m.y];
        if (sel) sel = [Math.max(A.x + bw / 2, Math.min(A.x + A.w - bw / 2, sel[0])), Math.max(A.y + bh / 2, Math.min(A.y + A.h - bh / 2, sel[1]))];

        k.text('Every record', A.x, A.y - 15, { size: 13, bold: true, color: k.INK });
        k.box(A.x, A.y, A.w, A.h, null, k.LINE);
        if (sel) k.box(sel[0] - bw / 2, sel[1] - bh / 2, bw, bh, 'rgba(143, 69, 24, 0.07)', k.ACCENT, 1.5);

        var groups = [0, 0, 0], all = [0, 0, 0], months = [], every = [], count = 0, m;
        for (m = 0; m < 12; m++) { months.push(0); every.push(0); }
        d.forEach(function (o, i) {
            var x = A.x + 8 + o.x * (A.w - 16), y = A.y + 8 + (1 - o.y) * (A.h - 16), a = k.turn(p[0], i, 150, 0.3);
            var hit = !sel || (Math.abs(x - sel[0]) < bw / 2 && Math.abs(y - sel[1]) < bh / 2);
            all[o.g]++; every[o.m]++;
            if (hit) { groups[o.g]++; months[o.m]++; count++; }
            k.fade(a * (hit ? 1 : 0.25), function () { k.dot(x, y, n ? 3.4 : 4.4, color[o.g]); });
        });

        k.fade(k.part(p[1], 0, 0.15), function () {
            k.text('By group', B.x, B.y - 15, { size: 13, bold: true, color: k.INK });
            k.text('By month', C.x, C.y - 15, { size: 13, bold: true, color: k.INK });
            groups.forEach(function (v, i) {
                var a = k.turn(p[1], i, 6, 0.4), y = B.y + i * B.h / 3, full = B.w - 60;
                k.text(names[i], B.x, y + B.h / 6, { size: 14 });
                k.box(B.x + 20, y + 6, full * all[i] / 60 * a, B.h / 3 - 12, k.PALE);
                k.box(B.x + 20, y + 6, full * v / 60 * a, B.h / 3 - 12, color[i]);
                k.text(String(v), B.x + 26 + full * all[i] / 60 * a, y + B.h / 6, { size: 14, color: k.INK });
            });
            var top = Math.max.apply(null, every);
            months.forEach(function (v, i) {
                var a = k.turn(p[1], i + 4, 16, 0.35), w = C.w / 12;
                k.box(C.x + i * w + 1.5, C.y + C.h - C.h * every[i] / top * a, w - 3, C.h * every[i] / top * a, k.PALE);
                k.box(C.x + i * w + 1.5, C.y + C.h - C.h * v / top * a, w - 3, C.h * v / top * a, k.ACCENT);
                k.text('JFMAMJJASOND'[i], C.x + (i + 0.5) * w, C.y + C.h + 12, { size: 12, align: 'center', color: k.MUTED });
            });
        });

        // what the selection says, counted from the dots
        k.fade(k.m ? 1 : k.part(p[3], 0, 0.4), function () {
            var g = groups.indexOf(Math.max.apply(null, groups)), mo = months.indexOf(Math.max.apply(null, months));
            var full = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            var s = count ? count + ' selected, mostly group ' + names[g] + ', most in ' + full[mo] : 'Nothing selected here';
            k.text(s, n ? 200 : C.x + C.w, n ? 468 : 366, { size: n ? 14 : 14, align: n ? 'center' : 'right', bold: true, color: k.ACCENT });
        });
    }
});
