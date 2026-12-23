/* Find a face, mark its landmarks, turn it into numbers, compare it. */
lab({
    size: [340, 470],
    seconds: [3, 1.8, 2.4, 2.8],
    setup: function (k) {
        var r = k.random(21), code = [], people = [];
        for (var i = 0; i < 24; i++) code.push(0.15 + r() * 0.85);
        [0.75, 0.06, 0.6].forEach(function (noise) {
            people.push(code.map(function (v) { return k.clamp(v + (r() - 0.5) * 2 * noise); }));
        });
        // distance between the numbers, worked out from the bars drawn below
        var far = people.map(function (q) {
            return Math.sqrt(q.reduce(function (s, v, i) { return s + (v - code[i]) * (v - code[i]); }, 0));
        });
        return { code: code, people: people, far: far };
    },
    draw: function (k, p, d) {
        var c = k.c, n = k.narrow;
        var fx = n ? 20 : 40, fy = 24, fw = n ? 170 : 236, fh = n ? 200 : 284;
        var s = fw / 236;
        // the photo
        k.box(fx, fy, fw, fh, k.PALE, k.LINE);
        c.save();
        c.beginPath();
        c.rect(fx, fy, fw, fh);
        c.clip();
        c.translate(fx + fw * 0.52, fy + fh * 0.47);
        c.scale(s, s);
        c.fillStyle = '#cdb48c';                                   // shoulders and neck
        c.beginPath(); c.ellipse(0, 158, 104, 66, 0, 0, 6.3); c.fill();
        c.fillStyle = '#b98a5c';
        c.fillRect(-19, 52, 38, 50);
        c.fillStyle = '#3a2a1e';                                   // hair
        c.beginPath(); c.ellipse(0, -18, 62, 70, 0, 0, 6.3); c.fill();
        c.fillStyle = '#d3a777';                                   // face
        c.beginPath(); c.ellipse(0, 10, 50, 66, 0, 0, 6.3); c.fill();
        c.fillStyle = '#3a2a1e';
        c.beginPath(); c.ellipse(-8, -46, 46, 20, -0.2, 0, 6.3); c.fill();
        [-1, 1].forEach(function (e) {
            k.path([[e * 29, -14], [e * 20, -18], [e * 11, -14]], '#3a2a1e', 3);
            c.fillStyle = '#fff';
            c.beginPath(); c.ellipse(e * 20, 0, 9, 5, 0, 0, 6.3); c.fill();
            k.dot(e * 20, 0, 4, '#3a2a1e');
        });
        k.path([[2, 2], [7, 24], [-3, 26]], '#a0744a', 2.5);
        k.path([[-17, 44], [-8, 49], [2, 50], [11, 48], [18, 43]], '#8a4632', 3.5);
        c.restore();

        // boxes of three sizes search the picture; the best one stays
        var face = [fx + fw * 0.52 - 60 * s, fy + fh * 0.47 - 66 * s, 120 * s, 148 * s];
        var seek = k.clamp(p[0] / 0.75), lock = k.part(p[0], 0.75, 0.92);
        if (p[0] > 0.01 && lock < 1) {
            var round = Math.min(2, Math.floor(seek * 3)), f = seek * 3 - round;
            var bs = [58, 86, 120][round] * s, rows = 3, row = Math.min(rows - 1, Math.floor(f * rows)), g = f * rows - row;
            k.fade(1 - lock, function () {
                k.box(fx + 4 + (fw - bs - 8) * (row % 2 ? 1 - g : g), fy + 4 + (fh - bs * 1.2 - 8) * row / (rows - 1), bs, bs * 1.2, 'rgba(255, 253, 249, 0.25)', k.SPICE, 2);
            });
        }
        k.fade(lock, function () {
            var q = 10 * (1 - lock);
            k.box(face[0] - q, face[1] - q, face[2] + q * 2, face[3] + q * 2, null, k.ACCENT, 2.5);
            k.box(face[0] - 1, face[1] - 22, 46, 22, k.ACCENT);
            k.text('face', face[0] + 22, face[1] - 11, { size: 13, align: 'center', color: '#fff' });
        });

        // five landmarks
        var cx = fx + fw * 0.52, cy = fy + fh * 0.47, marks = [[-20, 0], [20, 0], [4, 25], [-17, 44], [18, 43]];
        marks.forEach(function (q, i) {
            var a = k.turn(p[1], i, 5, 0.35);
            k.fade(a, function () {
                k.dot(cx + q[0] * s, cy + q[1] * s, 4 + (1 - a) * 12, a > 0.9 ? '#fff' : null, k.ACCENT, 2.2);
            });
        });

        // the face as a row of numbers
        var bx = n ? 212 : 330, bw = n ? 168 : 430, step = bw / 24;
        k.fade(k.part(p[2], 0, 0.15), function () { k.text('This face as numbers', bx, 34, { size: 14, color: k.INK, bold: true }); });
        d.code.forEach(function (v, i) {
            var a = k.turn(p[2], i, 24, 0.4);
            if (a <= 0) return;
            var x = k.mix(face[0] + face[2] * (i % 6) / 6, bx + i * step, a), y = k.mix(face[1] + face[3] * Math.floor(i / 6) / 4, 100 - v * 48, a);
            k.box(x, y, Math.max(2, step - (n ? 2 : 5)), k.mix(12, v * 48, a), k.ACCENT);
        });

        // compared with people it knows
        var top = n ? 262 : 146, left = n ? 20 : 330, wide = n ? 360 : 430;
        k.fade(k.part(p[3], 0, 0.12), function () { k.text('Compared with known people', left, top, { size: 14, color: k.INK, bold: true }); });
        var best = d.far.indexOf(Math.min.apply(null, d.far));
        d.people.forEach(function (q, j) {
            var a = k.part(p[3], 0.08 + j * 0.2, 0.3 + j * 0.2), y = top + 24 + j * 52, win = j === best ? k.part(p[3], 0.78, 0.95) : 0;
            k.fade(a, function () {
                if (win) k.fade(win, function () { k.box(left - 8, y - 4, wide + 16, 46, k.PALE, k.ACCENT, 1.5); });
                k.text('Person ' + 'ABC'[j], left + 4, y + 19, { size: 14, color: k.INK });
                q.forEach(function (v, i) {
                    k.box(left + 78 + i * 6.4, y + 36 - v * 32 * a, 4.4, v * 32 * a, j === best && win ? k.ACCENT : k.SAND);
                });
                k.text(win ? 'match' : 'distance ' + d.far[j].toFixed(1), left + wide - (win ? 26 : 4), y + 19, { size: 14, align: 'right', color: win ? k.ACCENT : k.MUTED, bold: !!win });
                if (win) k.tick(left + wide - 10, y + 19, 7, k.ACCENT, win);
            });
        });
    }
});
