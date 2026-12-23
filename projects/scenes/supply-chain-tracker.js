/* One order, from the click to the shelf, and what each person can see of it. */
lab({
    size: [370, 530],
    seconds: [2.2, 3.2, 2.4, 3.2],
    draw: function (k, p) {
        var n = k.narrow, c = k.c, M = n ? { x: 14, y: 12, w: 372, h: 200 } : { x: 28, y: 22, w: 372, h: 326 };
        function at(u, v) { return [M.x + u * M.w, M.y + v * M.h]; }
        var supplier = at(0.13, 0.24), depot = at(0.48, 0.58), shops = [at(0.86, 0.18), at(0.88, 0.54), at(0.8, n ? 0.82 : 0.88)];
        function road(a, b, bend) {
            var pts = [], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + bend;
            for (var i = 0; i <= 24; i++) { var t = i / 24, u = 1 - t; pts.push([u * u * a[0] + 2 * u * t * mx + t * t * b[0], u * u * a[1] + 2 * u * t * my + t * t * b[1]]); }
            return pts;
        }
        var R = [road(supplier, depot, 24), road(depot, shops[0], -20), road(depot, shops[1], -14), road(depot, shops[2], 14)];
        k.box(M.x, M.y, M.w, M.h, null, k.LINE);
        R.forEach(function (r, i) { k.path(r, k.SAND, 3); if (p[1] > 0 && (i === 1)) k.path(r, k.ACCENT, 3, k.clamp(p[1] / 0.9)); });
        if (p[2] > 0.6) k.path(R[0], k.ACCENT, 3, k.part(p[2], 0.6, 1));

        function place(q, name, big, hot) {
            k.box(q[0] - big, q[1] - big * 0.7, big * 2, big * 1.5, hot ? k.ACCENT : '#a98f6b');
            c.beginPath();
            c.moveTo(q[0] - big - 3, q[1] - big * 0.7); c.lineTo(q[0], q[1] - big * 1.5); c.lineTo(q[0] + big + 3, q[1] - big * 0.7);
            c.fillStyle = hot ? k.ACCENT : '#8a7355';
            c.fill();
            var tw = k.width(name, { size: 13 });
            k.box(q[0] - tw / 2 - 3, q[1] + big * 0.8 + 4, tw + 6, 17, k.CARD);       // keeps the name clear of the road
            k.text(name, q[0], q[1] + big * 0.8 + 13, { size: 13, align: 'center' });
        }
        place(supplier, 'Vendor', 13);
        place(depot, 'Warehouse', 17);
        place(shops[0], 'Shop 1', 10, p[0] > 0.1);
        place(shops[1], 'Shop 2', 10);
        place(shops[2], 'Shop 3', 10);

        // the order goes up as a note, the parcel comes back by road
        var ask = k.part(p[0], 0.1, 0.6);
        if (ask > 0 && ask < 1) {
            var ox = k.mix(shops[0][0], depot[0], ask), oy = k.mix(shops[0][1], depot[1], ask) - Math.sin(ask * Math.PI) * 30;
            k.box(ox - 9, oy - 12, 18, 23, '#fff', k.ACCENT, 1.5);
            [-6, -1, 4].forEach(function (q) { k.path([[ox - 5, oy + q], [ox + 5, oy + q]], k.ACCENT, 1.4); });
        }
        function truck(r, f) {
            if (f <= 0 || f >= 1) return;
            var i = Math.min(23, Math.floor(f * 24)), a = r[i], b = r[i + 1], t = f * 24 - i;
            c.save();
            c.translate(k.mix(a[0], b[0], t), k.mix(a[1], b[1], t));
            c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
            k.box(-13, -7, 17, 14, k.CARD, k.INK, 1.5);
            k.box(5, -6, 8, 12, k.INK);
            c.restore();
        }
        truck(R[1], k.part(p[1], 0.05, 0.9));
        truck(R[0], k.part(p[2], 0.6, 1) * 0.72);

        // the live table; columns depend on who is looking
        var T = n ? { x: 14, y: 232, w: 372 } : { x: 432, y: 22, w: 340 };
        var roles = ['Manager', 'Vendor', 'Shop'], see = p[3] <= 0 ? -1 : p[3] < 0.36 ? 1 : p[3] < 0.7 ? 2 : 0;
        roles.forEach(function (r, i) {
            var x = T.x + i * T.w / 3, on = see < 0 ? i === 0 : i === see;
            k.box(x, T.y, T.w / 3, 30, on ? k.ACCENT : k.PALE);
            k.text(r, x + T.w / 6, T.y + 15, { size: 14, align: 'center', bold: on, color: on ? '#fff' : k.TEXT });
        });
        var cols = [0, n ? 108 : 100, n ? 188 : 172, n ? 290 : 262], top = T.y + 54;
        ['Order', 'Items', 'Status', 'Cost'].forEach(function (s, i) { k.fade(i === 3 && see > 0 ? 0.25 : 1, function () { k.text(s, T.x + 10 + cols[i], top, { size: 13, color: k.MUTED }); }); });
        var status = p[1] >= 0.92 ? 'delivered' : p[1] > 0.03 ? 'on the road' : 'placed';
        var rows = [['1041', '20', 'delivered', '$310', 'Shop 2'], ['1042', '12', 'delivered', '$185', 'Shop 3'], ['1043', '30', status, '$460', 'Shop 1']];
        rows.forEach(function (r, i) {
            var fresh = i === 2, a = fresh ? k.part(p[0], 0.6, 0.85) : 1, y = top + 30 + i * 31;
            var hide = (see === 2 && !fresh) || see === 1 ? 0.12 : 1;
            k.fade(a * hide, function () {
                if (fresh) k.box(T.x, y - 15, T.w, 30, '#f6e3c4');
                k.path([[T.x, y + 15.5], [T.x + T.w, y + 15.5]], k.LINE, 1);
                r.slice(0, 4).forEach(function (s, j) {
                    if (j === 3 && see > 0) { k.box(T.x + 10 + cols[3], y - 5, 36, 10, k.LINE); return; }
                    k.text(s, T.x + 10 + cols[j], y, { size: 14, color: j === 2 && fresh ? k.ACCENT : k.INK, bold: j === 2 && fresh });
                });
            });
        });

        // stock falls below the line and a refill is ordered
        var sy = top + 150, start = 0.78, now = k.mix(start, 0.28, k.part(p[2], 0, 0.45)), sw = T.w - 20;
        k.fade(see === 2 ? 0.12 : 1, function () {
            k.text('Stock of filters', T.x + 10, sy, { size: 14, bold: true, color: k.INK });
            k.text(Math.round(now * 60) + ' left', T.x + 10 + sw, sy, { size: 14, align: 'right' });
            k.box(T.x + 10, sy + 16, sw, 14, k.PALE);
            k.box(T.x + 10, sy + 16, sw * now, 14, now < 0.4 ? k.ACCENT : k.SAND);
            k.path([[T.x + 10 + sw * 0.4, sy + 11], [T.x + 10 + sw * 0.4, sy + 35]], k.INK, 2);
            k.text('reorder line', T.x + 16 + sw * 0.4, sy + 45, { size: 12.5, color: k.MUTED });
        });
        k.fade(k.part(p[2], 0.5, 0.7) * (see === 2 ? 0.12 : 1), function () { k.text('Refill ordered from the vendor', T.x + 10, sy + 72, { size: 14, bold: true, color: k.ACCENT }); });
    }
});
