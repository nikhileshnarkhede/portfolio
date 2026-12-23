/* contact-fx.js — clicking the email address copies it and the
   button confirms with "Copied ✓". Right-click still offers mailto. */
(function () {
    'use strict';

    var section = document.getElementById('contact');
    if (!section) return;

    // ---------------------------------------------------------
    //  Click-to-copy email
    // ---------------------------------------------------------
    var emailLink = section.querySelector('.contact-link[href^="mailto:"]');
    if (!emailLink) return;

    var address = emailLink.getAttribute('href').replace('mailto:', '');

    // wrap the visible address text so it can be swapped during feedback
    var textNode = null;
    emailLink.childNodes.forEach(function (n) {
        if (n.nodeType === 3 && n.textContent.trim()) textNode = n;
    });
    if (!textNode) return;

    var labelSpan = document.createElement('span');
    labelSpan.className = 'contact-email-label';
    labelSpan.textContent = textNode.textContent.trim();
    emailLink.replaceChild(labelSpan, textNode);
    emailLink.setAttribute('title', 'Click to copy \u00b7 right-click for mail app');
    emailLink.setAttribute('aria-label', 'Copy email address ' + address);

    var busy = false;

    function showCopied(ok) {
        if (busy) return;
        busy = true;
        var original = labelSpan.textContent;
        labelSpan.textContent = ok ? 'Copied \u2713' : address;
        emailLink.classList.toggle('copied', ok);
        setTimeout(function () {
            labelSpan.textContent = original;
            emailLink.classList.remove('copied');
            busy = false;
        }, 1600);
    }

    emailLink.addEventListener('click', function (e) {
        e.preventDefault();   // copy instead of launching a mail app
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(address).then(
                function () { showCopied(true); },
                function () { fallbackCopy(); }
            );
        } else {
            fallbackCopy();
        }
    });

    function fallbackCopy() {
        var ta = document.createElement('textarea');
        ta.value = address;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        document.body.removeChild(ta);
        showCopied(ok);
    }
})();
