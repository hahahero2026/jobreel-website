/**
 * job-video.de — Zentrales, wiederverwendbares Header-Modul
 *
 * Einbindung auf jeder beliebigen Seite:
 *   <div id="site-header" data-home-base="" data-legal-base="../"></div>
 *   <script src="js/header.js?v=1"></script>
 *
 * Attribute:
 *   data-home-base  : Relativer Pfad zur Startseite (z. B. "" auf index.html, "./" oder "../jobreels-2/")
 *   data-legal-base : Relativer Pfad zu impressum.html & datenschutz.html (z. B. "../" aus jobreels-2/, "" aus web/)
 */

(function () {
    'use strict';

    var mount = document.getElementById('site-header');
    if (!mount) return;

    var homeBase = mount.getAttribute('data-home-base') || '';
    var legalBase = mount.getAttribute('data-legal-base');
    if (legalBase === null) legalBase = '../';

    var homeUrl = homeBase ? homeBase + 'index.html' : 'index.html';
    var anchorPrefix = homeBase ? homeBase + 'index.html' : '';

    var navItems = [
        { label: 'Muster-Videos', href: anchorPrefix + '#beispiele' },
        { label: 'Konditionen', href: anchorPrefix + '#preis' },
        { label: 'FAQ', href: anchorPrefix + '#faq' },
        { label: 'Datenschutz', href: legalBase + 'datenschutz.html' },
        { label: 'Impressum & Kontakt', href: legalBase + 'impressum.html', outline: true }
    ];

    var desktopLinksHtml = navItems
        .map(function (item) {
            var cls = item.outline ? ' class="nav-btn-outline"' : '';
            return '<a href="' + item.href + '"' + cls + '>' + item.label + '</a>';
        })
        .join('');

    var mobileLinksHtml = navItems
        .map(function (item) {
            return '<a href="' + item.href + '">' + item.label + '</a>';
        })
        .join('');

    mount.innerHTML =
        '<header class="site-header">' +
            '<div class="container header-inner">' +
                '<a href="' + homeUrl + '" class="brand-link" aria-label="job-video.de Startseite">' +
                    '<span class="brand-name">job-video.de</span>' +
                    '<span class="brand-sub">Sie liefern die Stelle, ich das Video.</span>' +
                '</a>' +
                '<nav class="site-nav" aria-label="Hauptnavigation">' +
                    desktopLinksHtml +
                '</nav>' +
                '<button type="button" class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="mobileNavPanel" aria-label="Menü öffnen">' +
                    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">' +
                        '<line x1="3" y1="6" x2="21" y2="6"></line>' +
                        '<line x1="3" y1="12" x2="21" y2="12"></line>' +
                        '<line x1="3" y1="18" x2="21" y2="18"></line>' +
                    '</svg>' +
                '</button>' +
            '</div>' +
            '<nav class="mobile-nav-panel" id="mobileNavPanel" aria-label="Mobile Navigation" hidden>' +
                '<div class="mobile-nav-list">' +
                    mobileLinksHtml +
                '</div>' +
            '</nav>' +
        '</header>';

    var toggleBtn = document.getElementById('navToggle');
    var mobilePanel = document.getElementById('mobileNavPanel');

    if (toggleBtn && mobilePanel) {
        function setMenuOpen(open) {
            mobilePanel.hidden = !open;
            toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            toggleBtn.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
        }

        toggleBtn.addEventListener('click', function () {
            setMenuOpen(mobilePanel.hidden);
        });

        mobilePanel.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                setMenuOpen(false);
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !mobilePanel.hidden) {
                setMenuOpen(false);
                toggleBtn.focus();
            }
        });
    }
})();
