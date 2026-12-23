/* ============================================================
   sections.js — one animation per section, each about its content

   About           a question, the data, the answer, in three labelled steps
   Experience      footprints fill in as you scroll through the roles
   Projects        ten small scenes that show what each project does
   Publications    results improve the way the papers describe
   Skills          choose a skill, see every place it was used
   Education       gears for engineering, a network for data science
   Certifications  13 of 23 counted out, a tick on each credential
   Open Source     one git branch per group, merged into main
   Contact         tap the sand to send a signal

   Without motion every scene shows its finished picture.
   ============================================================ */
(function () {
    'use strict';

    var motion = window.siteMotion || { on: function () { return false; }, onChange: function () {} };
    var root = document.documentElement;
    root.classList.add('has-js');
    var $ = function (s, el) { return (el || document).querySelector(s); };
    var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
    var SVG = 'http://www.w3.org/2000/svg';
    function svg(tag, attrs, parent) {
        var el = document.createElementNS(SVG, tag);
        Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
        if (parent) parent.appendChild(el);
        return el;
    }
    // calls fn once, when the element is properly on screen
    function whenSeen(el, share, fn) {
        if (!('IntersectionObserver' in window)) { fn(); return; }
        var io = new IntersectionObserver(function (entries) {
            if (!entries[entries.length - 1].isIntersecting) return;
            io.disconnect();
            fn();
        }, { threshold: share, rootMargin: '-60px 0px -6% 0px' });
        io.observe(el);
    }

    // ---------- SVG scenes: play once, again on hover ----------
    // Cards take turns, two at a time, so the page never moves everywhere at once.
    var queue = [], playing = 0;
    function playNext() {
        while (playing < 2 && queue.length) {
            var scene = queue.shift(), box = scene.getBoundingClientRect();
            if (box.bottom < 0 || box.top > window.innerHeight || !scene.getAnimations) {
                scene.classList.remove('live', 'wait');      // scrolled past: show the finished picture
                continue;
            }
            playing++;
            scene.classList.remove('wait');
            Promise.all(scene.getAnimations({ subtree: true }).map(function (a) { return a.finished; }))
                .catch(function () {})
                .then(function () { playing--; playNext(); });
        }
    }
    $$('.scene').forEach(function (scene) {
        if (motion.on()) scene.classList.add('live', 'wait');
        var card = scene.closest('.project-card, .education-card, .story');
        var tall = scene.getBoundingClientRect().height > window.innerHeight * 0.6;
        whenSeen(scene, tall ? 0.15 : 0.6, function () {
            if (!card) { scene.classList.remove('wait'); return; }
            queue.push(scene);
            playNext();
        });

        if (!card) return;
        card.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'mouse' || !motion.on()) return;
            var busy = scene.getAnimations && scene.getAnimations({ subtree: true }).some(function (a) { return a.playState !== 'finished'; });
            if (busy) return;
            scene.classList.remove('live');
            scene.getBoundingClientRect();      // restarts the CSS animations
            scene.classList.add('live');
        });
    });
    motion.onChange(function () {
        if (!motion.on()) $$('.live').forEach(function (s) { s.classList.remove('live', 'wait'); });
    });

    // ---------- Publications: exact values ----------
    var read = $('.pub-read');
    if (read) {
        var caption = read.textContent;
        $$('.pub-bargroup').forEach(function (g) {
            g.addEventListener('pointerenter', function () { read.textContent = 'R² ' + g.getAttribute('data-read'); });
            g.addEventListener('pointerleave', function () { read.textContent = caption; });
        });
    }

    // ---------- Canvas that sleeps when nothing moves ----------
    function stage(id, setup) {
        var canvas = document.getElementById(id);
        if (!canvas) return;
        var ctx = canvas.getContext('2d');
        var frame = 0, last = 0, api = {};
        var s = {
            canvas: canvas, ctx: ctx, w: 0, h: 0,
            wake: function () {
                if (frame) return;
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        };
        function tick(now) {
            var dt = Math.min((now - last) / 1000, 0.04);
            last = now;
            ctx.clearRect(0, 0, s.w, s.h);
            frame = api.draw(dt) ? requestAnimationFrame(tick) : 0;
        }
        function fit() {
            var ratio = Math.min(window.devicePixelRatio || 1, 2);
            s.w = canvas.clientWidth;
            s.h = canvas.clientHeight;
            canvas.width = s.w * ratio;
            canvas.height = s.h * ratio;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            if (api.layout) { api.layout(); s.wake(); }
        }
        fit();
        api = setup(s);
        api.layout();
        s.wake();
        window.addEventListener('resize', function () { if (canvas.clientWidth !== s.w) fit(); });
        motion.onChange(function () { if (!motion.on()) { api.finish(); s.wake(); } });
        whenSeen(canvas, 0.7, function () { if (motion.on()) { api.play(); s.wake(); } });
        return s;
    }

    // ---------- Contact: a signal through the sand ----------
    var signal = stage('contact-sand', function (s) {
        var dots = [], waves = [];
        var LIFE = 2.2, SPEED = 300;
        function send(x, y, delay) { waves.push({ x: x, y: y, t: -(delay || 0) }); s.wake(); }
        s.send = function (x, y) { if (motion.on()) send(x === undefined ? s.w * 0.5 : x, y === undefined ? s.h * 0.55 : y); };
        s.canvas.addEventListener('pointerdown', function (e) {
            var b = s.canvas.getBoundingClientRect();
            s.send(e.clientX - b.left, e.clientY - b.top);
        });
        return {
            layout: function () {
                dots = [];
                var gap = s.w < 600 ? 13 : 15, row = 0;
                for (var y = 16; y < s.h - 4; y += 9, row++) {
                    for (var x = (row % 2) * gap / 2 + 4; x < s.w; x += gap) dots.push([x, y]);
                }
            },
            play: function () { for (var i = 0; i < 3; i++) send(s.w * 0.5, s.h * 0.55, i * 0.8); },
            finish: function () { waves = []; },
            draw: function (dt) {
                var ctx = s.ctx;
                waves.forEach(function (v) { v.t += dt; });
                waves = waves.filter(function (v) { return v.t < LIFE; });
                dots.forEach(function (d) {
                    var up = 0;
                    waves.forEach(function (v) {
                        if (v.t < 0) return;
                        var r = Math.hypot(d[0] - v.x, (d[1] - v.y) * 2.4);       // seen at a low angle
                        var q = (r - v.t * SPEED) / 34;
                        if (q > -3 && q < 3) up += Math.exp(-q * q) * (1 - v.t / LIFE);
                    });
                    up = Math.min(up, 1.2);
                    ctx.fillStyle = up > 0.12 ? '#8f4518' : '#c9b491';
                    ctx.globalAlpha = Math.min(1, 0.7 + up);
                    ctx.beginPath();
                    ctx.arc(d[0], d[1] - up * 12, 1.2 + up * 1.1, 0, 6.3);
                    ctx.fill();
                });
                return waves.length > 0;
            }
        };
    });
    var mail = $('#contact .contact-link[href^="mailto:"]');
    if (signal && mail) mail.addEventListener('click', function () { signal.send(); });

    // ---------- Experience: footprints ----------
    var stack = $('.exp-stack');
    if (stack) {
        var trail = svg('svg', { 'class': 'exp-trail', 'aria-hidden': 'true' });
        stack.insertBefore(trail, stack.firstChild);
        var steps = [], tall = 0;
        // walks without rhythm, as the desert asks
        var GAPS = [30, 44, 27, 38, 52, 33, 29, 47, 36, 41];
        var layTrail = function () {
            tall = stack.offsetHeight;
            while (trail.firstChild) trail.removeChild(trail.firstChild);
            steps = [];
            for (var y = 14, i = 0; y < tall - 14; y += GAPS[i % GAPS.length], i++) {
                var side = i % 2 ? 1 : -1;
                var x = 15 + side * 6 + Math.sin(y / 170) * 4;
                var lean = Math.cos(y / 170) * -6 - side * 6;
                var g = svg('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y + ') rotate(' + lean.toFixed(1) + ')' }, trail);
                svg('path', { d: 'M-2.7-3.6h5.4c.5 2.6 1.6 4 1.5 7.2-.2 3.8-2 6.2-4.2 6.2s-4-2.4-4.2-6.2c-.1-3.2 1-4.6 1.5-7.2z' }, g);
                svg('path', { d: 'M-2.8-5h5.6v-2.4a2.8 2.8 0 0 0-5.6 0z' }, g);
                steps.push({ y: y, g: g });
            }
            walk();
        };
        var walk = function () {
            var line = window.innerHeight * 0.62 - stack.getBoundingClientRect().top;
            steps.forEach(function (st) { st.g.classList.toggle('walked', !motion.on() || st.y < line); });
        };
        var queued = false;
        window.addEventListener('scroll', function () {
            if (queued) return;
            queued = true;
            requestAnimationFrame(function () { queued = false; walk(); });
        }, { passive: true });
        layTrail();
        if ('ResizeObserver' in window) new ResizeObserver(function () { if (stack.offsetHeight !== tall) layTrail(); }).observe(stack);
        motion.onChange(walk);
    }

    // ---------- Skills: where each one was used ----------
    // Read from the text already on this page, so the map cannot claim more than the page does.
    var places = [];
    function words(el) {                          // keeps neighbouring tags apart
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), out = [];
        while (walker.nextNode()) out.push(walker.currentNode.nodeValue);
        return out.join(' ').replace(/\s+/g, ' ');
    }
    function place(sel, title, kind) {
        $$(sel).forEach(function (el) {
            var h = $(title, el);
            if (!h) return;
            var copy = el.cloneNode(true);
            $$('svg, figure', copy).forEach(function (x) { x.remove(); });
            places.push({ el: el, name: h.textContent.trim(), kind: kind, text: words(copy) });
        });
    }
    place('.exp-card', '.exp-role', 'experience');
    place('.project-card', 'h3', 'project');
    place('.publication-item', 'h3', 'publication');
    place('.oss-card', 'h4', 'open source');

    function usedIn(skill) {
        var words = skill.split(' / ').map(function (w) {
            w = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/s$/, '');
            return '(?:^|[^A-Za-z0-9])' + w + 's?(?![A-Za-z0-9])';
        });
        // names in capitals must match exactly; ordinary words may start a sentence
        var re = new RegExp(words.join('|'), /[a-z]/.test(skill) ? 'i' : '');
        var seen = {};
        return places.filter(function (p) {               // a project can also be listed under open source
            if (seen[p.name] || !re.test(p.text)) return false;
            return (seen[p.name] = true);
        });
    }

    var open = null;
    function closeMap() {
        if (!open) return;
        open.button.setAttribute('aria-expanded', 'false');
        open.map.remove();
        open = null;
    }
    function openMap(button, found) {
        var again = open && open.button === button;
        closeMap();
        if (again) return;
        var map = document.createElement('div');
        map.className = 'skill-map' + (motion.on() ? ' live' : '');
        var list = document.createElement('ul');
        var shown = found.slice(0, 6);
        var tallMap = shown.length * 32 + (found.length > 6 ? 32 : 0) + 24;
        var small = window.innerWidth <= 720;
        var width = small ? 40 : 120, mid = tallMap / 2;
        var art = svg('svg', { 'aria-hidden': 'true' });
        shown.forEach(function (p, i) {
            var y = 12 + i * 32 + 16;
            var line = svg('path', { pathLength: 1, d: 'M6 ' + mid + 'C' + width / 2 + ' ' + mid + ' ' + width / 2 + ' ' + y + ' ' + (width - 6) + ' ' + y, 'class': 'k-draw' }, art);
            line.style.setProperty('--d', i * 0.06 + 's');
            line.style.setProperty('--t', '0.4s');
            var dot = svg('circle', { cx: width - 4, cy: y, r: 4, 'class': 'k-pop' }, art);
            dot.style.setProperty('--d', 0.3 + i * 0.06 + 's');
            var li = document.createElement('li'), a = document.createElement('a'), kind = document.createElement('small');
            if (!p.el.id) p.el.id = 'used-' + places.indexOf(p);
            a.href = '#' + p.el.id;
            a.textContent = p.name;
            a.addEventListener('click', function () {
                p.el.classList.remove('found');
                if (motion.on()) setTimeout(function () { p.el.classList.add('found'); }, 500);
            });
            kind.textContent = p.kind;
            li.appendChild(a);
            li.appendChild(kind);
            list.appendChild(li);
        });
        if (found.length > 6) {
            var more = document.createElement('li');
            more.textContent = 'and ' + (found.length - 6) + ' more on this page';
            list.appendChild(more);
        }
        svg('circle', { cx: 6, cy: mid, r: 6 }, art);
        map.appendChild(art);
        map.appendChild(list);
        button.closest('dl > div').appendChild(map);
        button.setAttribute('aria-expanded', 'true');
        open = { button: button, map: map };
    }

    $$('.skills-list > div').forEach(function (row) {
        if ($('dt', row).textContent.trim() === 'Soft Skills') return;
        var dd = $('dd', row), names = dd.textContent.split(', ');
        dd.textContent = '';
        names.forEach(function (name, i) {
            if (i) dd.appendChild(document.createTextNode(', '));
            var found = usedIn(name);
            if (!found.length) { dd.appendChild(document.createTextNode(name)); return; }
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'skill-pick';
            b.textContent = name;
            b.setAttribute('aria-expanded', 'false');
            b.addEventListener('click', function () { openMap(b, found); });
            dd.appendChild(b);
        });
    });
    var hint = $('.skills-hint');
    if (hint && $('.skill-pick')) hint.hidden = false;

    // one example is open from the start, so nothing on the page shifts later; its lines draw when seen
    var example = $$('.skill-pick').filter(function (b) { return b.textContent === 'RAG'; })[0];
    if (example) {
        example.click();
        var map = open.map;
        if (motion.on()) map.classList.add('wait');
        whenSeen(map, 0.6, function () { map.classList.remove('wait'); });
    }
})();
