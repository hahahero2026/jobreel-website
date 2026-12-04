/**
 * job-video.de (v2 / jobreels-2)
 * Zero-Dependency Vanilla JS:
 * 1. Hero Mute/Unmute Toggle
 * 2. 4-Branch Industry Tabs
 * 3. 9:16 Cinema Video Modal
 * 4. Sticky Mobile CTA Observer
 * 5. Bot-Protected Email Decoder (.safe-mail)
 */

(function () {
    'use strict';

    /* ----------------------------------------------------------------------
       0. GoatCounter Analytics (nur Live-Domain, niemals auf localhost)
       ---------------------------------------------------------------------- */
    var host = window.location.hostname;
    var isLocal = !host || host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.slice(-6) === '.local';

    if (!isLocal) {
        var gcScript = document.createElement('script');
        gcScript.setAttribute('data-goatcounter', 'https://job-video.goatcounter.com/count');
        gcScript.async = true;
        gcScript.src = 'https://gc.zgo.at/count.js';
        document.head.appendChild(gcScript);
    }

    function slugify(str) {
        return (str || 'unbekannt')
            .toLowerCase()
            .replace(/ä/g, 'ae')
            .replace(/ö/g, 'oe')
            .replace(/ü/g, 'ue')
            .replace(/ß/g, 'ss')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    function trackEvent(path, title) {
        if (isLocal) return;
        if (window.goatcounter && typeof window.goatcounter.count === 'function') {
            window.goatcounter.count({
                path: path,
                title: title,
                event: true
            });
        }
    }

    /* ----------------------------------------------------------------------
       1. Bot-Protected Email Rendering (.safe-mail)
       ---------------------------------------------------------------------- */
    document.querySelectorAll('.safe-mail[data-encoded]').forEach(function (el) {
        try {
            var email = atob(el.getAttribute('data-encoded'));
            var link = document.createElement('a');
            link.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Gratis visuelles Drehbuch für mein Suchmandat');
            link.textContent = email;
            link.addEventListener('click', function () {
                trackEvent('cta/email', 'CTA: E-Mail');
            });
            el.textContent = '';
            el.appendChild(link);
        } catch (err) {
            // Fallback stays in <noscript>
        }
    });

    // Track LinkedIn CTA clicks
    document.querySelectorAll('a[href*="linkedin.com/in/alexander-willbraender"]').forEach(function (link) {
        link.addEventListener('click', function () {
            trackEvent('cta/linkedin', 'CTA: LinkedIn Profil');
        });
    });

    /* ----------------------------------------------------------------------
       2. Hero Video Mute / Unmute Toggle
       ---------------------------------------------------------------------- */
    var heroVideo = document.getElementById('heroVideo');
    var heroAudioToggle = document.getElementById('heroAudioToggle');
    var heroAudioLabel = document.getElementById('heroAudioLabel');

    if (heroVideo && heroAudioToggle && heroAudioLabel) {
        var iconMuted = heroAudioToggle.querySelector('.icon-muted');
        var iconUnmuted = heroAudioToggle.querySelector('.icon-unmuted');

        heroAudioToggle.addEventListener('click', function () {
            heroVideo.muted = !heroVideo.muted;
            if (!heroVideo.muted) {
                heroVideo.play().catch(function () {});
                heroAudioLabel.textContent = 'Ton aus';
                heroAudioToggle.setAttribute('aria-label', 'Ton ausschalten');
                if (iconMuted) iconMuted.hidden = true;
                if (iconUnmuted) iconUnmuted.hidden = false;
                trackEvent('hero/ton-an', 'Hero Video: Ton eingeschaltet');
            } else {
                heroAudioLabel.textContent = 'Ton an';
                heroAudioToggle.setAttribute('aria-label', 'Ton einschalten');
                if (iconMuted) iconMuted.hidden = false;
                if (iconUnmuted) iconUnmuted.hidden = true;
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. Interactive 4-Branch Industry Tabs
       ---------------------------------------------------------------------- */
    var tabButtons = document.querySelectorAll('.tab-btn[data-tab]');
    var tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var tabKey = btn.getAttribute('data-tab');
            var targetId = 'tab-' + tabKey;

            tabButtons.forEach(function (b) {
                var active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-selected', active ? 'true' : 'false');
            });

            tabPanels.forEach(function (panel) {
                var match = panel.id === targetId;
                panel.classList.toggle('is-active', match);
                panel.hidden = !match;
            });

            trackEvent('tab/' + tabKey, 'Branchen-Tab: ' + btn.textContent.trim());
        });
    });

    /* ----------------------------------------------------------------------
       4. 9:16 Cinema Video Modal
       ---------------------------------------------------------------------- */
    var modal = document.getElementById('videoModal');
    var modalBackdrop = document.getElementById('modalBackdrop');
    var modalClose = document.getElementById('modalClose');
    var modalVideo = document.getElementById('modalVideo');
    var modalTitle = document.getElementById('modalTitle');
    var modalCategory = document.getElementById('modalCategory');
    var lastFocused = null;

    function openModal(src, title, category) {
        if (!modal || !modalVideo) return;
        lastFocused = document.activeElement;

        // Pause hero video while modal is open
        if (heroVideo && !heroVideo.paused) {
            heroVideo.pause();
        }

        modalTitle.textContent = title || 'Job-Video Muster';
        modalCategory.textContent = category || '9:16 Job-Video';
        modalVideo.src = src;
        modalVideo.currentTime = 0;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';

        trackEvent('video/' + slugify(title), 'Video: ' + (title || 'Job-Video'));

        modalVideo.play().catch(function () {});
        if (modalClose) modalClose.focus();
    }

    function closeModal() {
        if (!modal || !modalVideo) return;
        modalVideo.pause();
        modalVideo.removeAttribute('src');
        modalVideo.load();
        modal.hidden = true;
        document.body.style.overflow = '';

        // Resume silent hero loop
        if (heroVideo) {
            heroVideo.muted = true;
            heroVideo.play().catch(function () {});
        }
        if (lastFocused && typeof lastFocused.focus === 'function') {
            lastFocused.focus();
        }
    }

    document.querySelectorAll('.js-open-reel').forEach(function (trigger) {
        function handleOpen() {
            var src = trigger.getAttribute('data-video');
            var title = trigger.getAttribute('data-title');
            var category = trigger.getAttribute('data-category');
            if (src) openModal(src, title, category);
        }

        trigger.addEventListener('click', handleOpen);
        trigger.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpen();
            }
        });
    });

    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
    if (modalClose) modalClose.addEventListener('click', closeModal);

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal && !modal.hidden) {
            closeModal();
        }
    });

    /* ----------------------------------------------------------------------
       5. Sticky Mobile Single-CTA (shows after scrolling past Hero)
       ---------------------------------------------------------------------- */
    var stickyCta = document.getElementById('stickyMobileCta');
    var heroSection = document.getElementById('top');

    if (stickyCta && heroSection && 'IntersectionObserver' in window) {
        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    var show = !entry.isIntersecting;
                    stickyCta.classList.toggle('is-visible', show);
                    stickyCta.setAttribute('aria-hidden', show ? 'false' : 'true');
                });
            },
            { threshold: 0.1 }
        );
        observer.observe(heroSection);
    }
})();
