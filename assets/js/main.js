// =============================================
//  main.js — Portfolio interactions
//  Includes: nav, scroll, chatbot sheet + 
//  History API (mobile back button fix)
// =============================================

// ── Hash landing fix ─────────────────────────
// Arriving with a hash (e.g. a sub-page's "← Back to Projects"
// → index.html#projects): scroll once more after fonts and images
// have loaded, so the section lands right under the navbar.
(function () {
    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;

    let target;
    try { target = document.querySelector(hash); } catch (e) { return; }
    if (!target) return;

    const NAV_H = 48;

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    function scrollToTarget() {
        const y = target.getBoundingClientRect().top + window.pageYOffset - NAV_H;
        window.scrollTo(0, Math.max(0, y));
    }

    function land() {
        requestAnimationFrame(scrollToTarget);
        setTimeout(scrollToTarget, 120);
    }

    if (document.readyState === 'complete') land();
    else window.addEventListener('load', land);
})();

// ── Mobile Nav ───────────────────────────────
const hamburger = document.querySelector('.hamburger');
const navMenu   = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// ── Smooth scroll ────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

// =============================================
//  CHATBOT SHEET
//  — smooth slide-up on desktop
//  — full-screen slide-up on mobile
//  — History API so mobile back button closes
//    the sheet instead of leaving the page
// =============================================

const fab   = document.getElementById('chatbot-fab');
const sheet = document.getElementById('chatbot-sheet');
const btnBack  = document.getElementById('sheet-back');
const btnClose = document.getElementById('sheet-close');

// Track whether WE pushed a history entry so we 
// don't accidentally pop one we didn't push.
let sheetHistoryPushed = false;

function openSheet() {
    if (!sheet) return;
    sheet.setAttribute('data-open', 'true');
    fab.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // prevent scroll-behind on mobile

    // Push a history entry so the browser back button 
    // fires popstate instead of navigating away.
    if (!sheetHistoryPushed) {
        history.pushState({ chatbot: true }, '', location.href);
        sheetHistoryPushed = true;
    }
}

function closeSheet() {
    if (!sheet) return;
    sheet.setAttribute('data-open', 'false');
    sheet.removeAttribute('data-open');
    fab.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';

    // If we're closing via a button (not a back press),
    // go back to clean the history entry we pushed,
    // but only if we actually pushed one.
    if (sheetHistoryPushed) {
        sheetHistoryPushed = false;
        // history.back() would fire popstate → we guard 
        // against double-close with the flag above.
        history.back();
    }
}

// ── FAB click ────────────────────────────────
if (fab) {
    fab.addEventListener('click', () => {
        const isOpen = sheet.hasAttribute('data-open');
        if (isOpen) closeSheet();
        else        openSheet();
    });
}

// ── Close buttons ────────────────────────────
if (btnBack)  btnBack.addEventListener('click',  closeSheet);
if (btnClose) btnClose.addEventListener('click', closeSheet);

// ── Click outside (desktop) ──────────────────
document.addEventListener('click', (e) => {
    if (!sheet || !sheet.hasAttribute('data-open')) return;
    const inside = sheet.contains(e.target) || fab.contains(e.target);
    if (!inside) closeSheet();
});

// ── Escape key ───────────────────────────────
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet && sheet.hasAttribute('data-open')) {
        closeSheet();
    }
});

// ── THE KEY FIX: intercept mobile back button ─
// When the user presses the OS back button on mobile,
// the browser fires 'popstate'. If our sheet is open,
// we close it and mark that we consumed the pop.
window.addEventListener('popstate', (e) => {
    if (sheet && sheet.hasAttribute('data-open')) {
        // Close the sheet — do NOT call history.back() again
        sheet.setAttribute('data-open', 'false');
        sheet.removeAttribute('data-open');
        fab.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        sheetHistoryPushed = false;
        // The popstate already moved history back — we're done.
    }
});

// ── "Waking up my clone…" loader ─────────────────
const sheetLoading = document.getElementById('sheet-loading');
const chatIframe = document.getElementById('chatbot-iframe');

if (sheetLoading && chatIframe) {
    chatIframe.addEventListener('load', () => {
        // small grace period so the message doesn't flash
        setTimeout(() => sheetLoading.classList.add('done'), 500);
    }, { once: true });

    // safety: never strand the loader (e.g. embed blocks the event)
    setTimeout(() => sheetLoading.classList.add('done'), 25000);
}
