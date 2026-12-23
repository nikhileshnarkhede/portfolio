/* A job post is read, its needs are matched to a resume, a letter is drafted. */
lab({
    size: [350, 500],
    seconds: [2.2, 2, 2.8, 3],
    draw: function (k, p) {
        var n = k.narrow, w = n ? 176 : 232, h = n ? 226 : 306, y = 22, s = n ? 12.5 : 14;
        var X = n ? [16, 208, 16] : [28, 284, 540], lh = n ? 27 : 32;

        // the job post, line by line; the needs get marked
        var post = [['Data analyst', 1], ['Weekly reports in ', 'SQL', ''], ['Clean data with ', 'Python', ''], ['Build ', 'dashboards', ''], ['Work with sales'], ['Hybrid, full time']];
        k.box(X[0], y, w, h, k.CARD, k.LINE, 1.5);
        k.text('Job post', X[0] + 14, y + 20, { size: 13, color: k.MUTED });
        var from = [];
        post.forEach(function (l, i) {
            var a = k.turn(p[0], i, 6, 0.4), ly = y + 50 + i * lh, x = X[0] + 14;
            k.fade(a, function () {
                if (l[1] === 1) { k.text(l[0], x, ly, { size: s + 2, bold: true, color: k.INK }); return; }
                k.text(l[0], x, ly, { size: s });
                if (l.length < 3) return;
                var lx = x + k.width(l[0], { size: s }), ww = k.width(l[1], { size: s, bold: true }), m = k.turn(p[1], i - 1, 3, 0.5);
                from.push([lx, ly, ww]);
                k.box(lx - 3, ly - 10, (ww + 6) * m, 20, '#efcf9f');
                k.text(l[1], lx, ly, { size: s, bold: m > 0.5, color: m > 0.5 ? k.ACCENT : k.TEXT });
            });
        });
        if (p[0] > 0 && p[0] < 1) k.box(X[0], y + 34 + p[0] * (h - 44), w, 2, k.SPICE);

        // the resume: matching lines rise to the top, nothing is invented
        var cv = [
            ['Ran the college cafe', 3], ['Automated files in Python', 1], ['Led a team of four', 4], ['Wrote 40 SQL reports', 0], ['Built two dashboards', 2]
        ], order = k.part(p[2], 0.45, 0.85);
        k.box(X[1], y, w, h, k.CARD, k.LINE, 1.5);
        k.text('Your resume', X[1] + 14, y + 20, { size: 13, color: k.MUTED });
        cv.forEach(function (l, i) {
            var ly = y + 54 + k.mix(i, l[1], order) * (n ? 33 : 44), hit = l[1] < 3, on = hit ? k.part(p[2], 0.25 + l[1] * 0.06, 0.45 + l[1] * 0.06) : 0;
            if (on) k.fade(on, function () { k.box(X[1] + 8, ly - 14, w - 16, 28, '#f6e3c4'); });
            k.dot(X[1] + 18, ly, 2.5, on > 0.5 ? k.ACCENT : k.SAND);
            k.fade(hit ? 1 : 1 - 0.45 * order, function () { k.text(l[0], X[1] + (n ? 25 : 29), ly, { size: n ? 11.8 : s, color: on > 0.5 ? k.INK : k.TEXT }); });
        });
        // the needs travel across
        ['SQL', 'Python', 'dashboards'].forEach(function (word, i) {
            var f = k.part(p[2], i * 0.06, 0.28 + i * 0.06);
            if (f <= 0 || f >= 1 || !from[i]) return;
            var row = [3, 1, 4][i], tx = X[1] + 30, ty = y + 54 + row * (n ? 33 : 44);
            var x = k.mix(from[i][0], tx, f), yy = k.mix(from[i][1], ty, f) - Math.sin(f * Math.PI) * 26;
            k.box(x - 5, yy - 11, from[i][2] + 10, 22, k.ACCENT);
            k.text(word, x, yy, { size: s, bold: true, color: '#fff' });
        });

        // the letter, typed from the matched lines
        var lx = X[2], ly = n ? 266 : y, lw = n ? 368 : w, lhh = n ? 214 : h;
        k.fade(k.part(p[3], 0, 0.12), function () {
            k.box(lx, ly, lw, lhh, k.CARD, k.LINE, 1.5);
            k.text('Cover letter', lx + 14, ly + 20, { size: 13, color: k.MUTED });
        });
        var text = n ? ['Dear hiring team,', 'Your analyst will write weekly SQL reports.', 'I have written 40 of them. I also automated', 'files in Python and built two dashboards.', 'I would be glad to talk.']
            : ['Dear hiring team,', 'Your analyst will write', 'weekly SQL reports. I have', 'written 40 of them.', 'I also automated files in', 'Python and built two', 'dashboards.', 'I would be glad to talk.'];
        var left = Math.round(text.join('').length * k.clamp((p[3] - 0.1) / 0.85)), typing = p[3] > 0.1 && p[3] < 0.95;
        text.forEach(function (t, i) {
            var part = t.slice(0, Math.max(0, left)), py = ly + 54 + i * (n ? 26 : 31);
            k.text(part, lx + 14, py, { size: s + (n ? 1 : 0), color: k.INK });
            if (typing && left > 0 && left <= t.length) k.box(lx + 16 + k.width(part, { size: s + (n ? 1 : 0) }), py - 9, 2, 18, k.ACCENT);
            left -= t.length;
        });
    }
});
