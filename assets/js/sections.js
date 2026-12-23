/* ============================================================
   sections.js — one animation per section, each about its content

   Top             a noisy signal settles into the line above the numbers
   About           a question, the data, the answer, in three labelled steps
   Experience      a timeline fills in as you scroll through the roles
   Projects        ten small scenes that show what each project does
   Publications    results improve the way the papers describe
   Skills          lines run from a skill to the places it was used
   Education       a network for data science, gears for engineering
   Certifications  13 of 23 counted out
   Open Source     one git branch per group, merged into main
   Contact         a line reaches out to each way to get in touch

   Each plays once, when it is on screen, and no text moves.
   Pointing at a project or education card plays its scene again.
   Without motion every section shows its finished picture.
   ============================================================ */
(function () {
    'use strict';

    var motion = window.siteMotion || { on: function () { return false; }, onChange: function () {} };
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

    // ---------- Top: noise settles into a line ----------
    var stats = $('.hero-stats');
    if (stats && motion.on()) {
        var art = svg('svg', { 'class': 'hero-signal', viewBox: '0 0 780 80', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, stats);
        var line = svg('path', {}, art), dot = document.createElement('i');
        dot.className = 'hero-signal-dot';
        stats.appendChild(dot);
        stats.classList.add('settling');
        var values = $$('.stat-value', stats).map(function (el) {
            var m = el.textContent.match(/^([\d.]+)(.*)$/);
            return { el: el, end: el.textContent, to: parseFloat(m[1]), digits: (m[1].split('.')[1] || '').length, tail: m[2] };
        });
        var WAIT = 400, LAST = 2600, began = 0, done = false;
        var ease = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
        var finish = function () {
            done = true;
            values.forEach(function (v) { v.el.textContent = v.end; });
            stats.classList.remove('settling');
            art.remove();
            dot.remove();
        };
        var settle = function (now) {
            if (done) return;
            if (!began) began = now;
            var t = Math.max(0, now - began - WAIT) / LAST, at = ease(t), d = '';
            if (t >= 1) { finish(); return; }
            for (var i = 0; i <= 260; i++) {
                var u = i / 260, noisy = ease((u - at) / 0.12) * Math.min(1, (1 - u) * 14, u * 14 + at);
                var y = Math.sin(u * 61) * 9 + Math.sin(u * 143 + 1) * 8 + Math.sin(u * 337 + 2) * 7;
                d += (i ? 'L' : 'M') + (u * 780).toFixed(1) + ' ' + (40 + y * noisy).toFixed(1);
            }
            line.setAttribute('d', d);
            dot.style.left = at * 100 + '%';
            dot.style.opacity = Math.min(1, t * 12, (1 - t) * 12);
            values.forEach(function (v, i) {        // each number is ready when the line passes above it
                v.el.textContent = (v.to * ease(at / ((i + 0.6) / 4))).toFixed(v.digits) + (at * 4 > i + 0.6 ? v.tail : '');
            });
            requestAnimationFrame(settle);
        };
        requestAnimationFrame(settle);
        motion.onChange(function () { if (!done) finish(); });
    }

    // ---------- Experience: a timeline that fills in ----------
    var stack = $('.exp-stack');
    if (stack) {
        var roles = $$('.exp-card', stack), bar = document.createElement('div'), queued = false;
        bar.className = 'exp-line';
        bar.setAttribute('aria-hidden', 'true');
        bar.appendChild(document.createElement('i'));
        stack.insertBefore(bar, stack.firstChild);
        var fill = function () {
            queued = false;
            var box = bar.getBoundingClientRect(), line = window.innerHeight * 0.6;
            var share = motion.on() ? Math.max(0, Math.min(1, (line - box.top) / box.height)) : 1;
            bar.firstChild.style.transform = 'scaleY(' + share + ')';
            roles.forEach(function (r) { r.classList.toggle('reached', !motion.on() || r.getBoundingClientRect().top < line); });
        };
        var queueFill = function () { if (!queued) { queued = true; requestAnimationFrame(fill); } };
        window.addEventListener('scroll', queueFill, { passive: true });
        window.addEventListener('resize', queueFill);
        motion.onChange(fill);
        fill();
    }

    // ---------- SVG scenes ----------
    $$('.story > .scene, .pub-figure, .cert-dots, .oss-graph, .contact-links').forEach(function (scene) {
        if (!motion.on()) return;
        scene.classList.add('live', 'wait');
        var tall = scene.getBoundingClientRect().height > window.innerHeight * 0.6;
        whenSeen(scene, tall ? 0.15 : 0.6, function () { scene.classList.remove('wait'); });
    });
    // Cards play in reading order, four at most at a time, so none waits long with an empty picture.
    var queue = [], playing = 0;
    function playNext() {
        queue.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
        while (playing < 4 && queue.length) {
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
    $$('.project-card, .education-card').forEach(function (card) {
        var scene = $('.scene', card);
        if (!scene) return;
        if (motion.on()) {
            scene.classList.add('live', 'wait');
            whenSeen(scene, 0.6, function () { queue.push(scene); setTimeout(playNext, 50); });
        }
        card.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'mouse' || !motion.on() || scene.classList.contains('wait')) return;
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
    place('.project-card', 'h4', 'project');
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
