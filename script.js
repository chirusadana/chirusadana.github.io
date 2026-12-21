(function () {
    'use strict';

    // Footer year
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();

    // Dark / light toggle
    var root = document.documentElement;
    document.getElementById('themeBtn').addEventListener('click', function () {
        var current = root.getAttribute('data-theme');
        if (!current) {
            current = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        var next = current === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
    });

    // Mobile menu
    var nav = document.getElementById('nav');
    var menuBtn = document.getElementById('menuBtn');
    menuBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
            nav.classList.remove('open');
            menuBtn.setAttribute('aria-expanded', 'false');
        }
    });

    // Highlight current section in the menu
    var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting && map[en.target.id]) {
                    links.forEach(function (l) { l.classList.remove('active'); });
                    map[en.target.id].classList.add('active');
                }
            });
        }, { rootMargin: '-40% 0px -55% 0px' });
        Object.keys(map).forEach(function (id) {
            var s = document.getElementById(id);
            if (s) io.observe(s);
        });
    }

    // Gallery filter
    var figs = Array.prototype.slice.call(document.querySelectorAll('#galleryGrid figure'));
    var filters = document.querySelectorAll('.filter');
    var currentFilter = 'all';

    function applyFilter() {
        figs.forEach(function (fig) {
            var match = currentFilter === 'all' || fig.getAttribute('data-cat') === currentFilter;
            fig.hidden = !match || fig.getAttribute('data-missing') === '1';
        });
    }
    // A photo that is not uploaded yet is hidden instead of showing a broken icon
    figs.forEach(function (fig) {
        var im = fig.querySelector('img');
        function missing() { fig.setAttribute('data-missing', '1'); applyFilter(); }
        im.addEventListener('error', missing);
        if (im.complete && im.naturalWidth === 0 && im.getAttribute('src')) missing();
    });
    Array.prototype.forEach.call(filters, function (btn) {
        btn.addEventListener('click', function () {
            Array.prototype.forEach.call(filters, function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');
            applyFilter();
        });
    });

    // Lightbox
    var lb = document.getElementById('lightbox');
    var lbImg = document.getElementById('lbImg');
    var lbCap = document.getElementById('lbCap');
    var idx = 0;
    var lastFocus = null;

    function visible() { return figs.filter(function (f) { return !f.hidden; }); }
    function show(i) {
        var list = visible();
        if (!list.length) return;
        idx = (i + list.length) % list.length;
        var img = list[idx].querySelector('img');
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = list[idx].querySelector('figcaption').textContent;
    }
    function open(fig) {
        lastFocus = document.activeElement;
        show(visible().indexOf(fig));
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
        document.getElementById('lbClose').focus();
    }
    function close() {
        lb.hidden = true;
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
    }
    figs.forEach(function (fig) {
        var img = fig.querySelector('img');
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        img.addEventListener('click', function () { open(fig); });
        img.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(fig); }
        });
    });
    document.getElementById('lbClose').addEventListener('click', close);
    document.getElementById('lbPrev').addEventListener('click', function () { show(idx - 1); });
    document.getElementById('lbNext').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
        if (lb.hidden) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') show(idx - 1);
        if (e.key === 'ArrowRight') show(idx + 1);
    });
})();
