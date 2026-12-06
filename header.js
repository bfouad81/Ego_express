// header.js - Unified Header & Language Controller for EGO Express
(function () {
    'use strict';

    const navItems = [
        { href: 'index.html', icon: '🏠', en: 'Home', ar: 'الرئيسية' },
        { href: 'why-us.html', icon: '⭐', en: 'Why Us', ar: 'لماذا نحن' },
        { href: 'faq.html', icon: '❓', en: 'FAQ', ar: 'الأسئلة الشائعة' },
        { href: 'visit-us.html', icon: '📍', en: 'Visit Us', ar: 'زورنا' },
        { href: 'booking.html', icon: '📦', en: 'Book Shipment', ar: 'احجز شحنة' }
    ];

    const headerStyles = `
        <style id="ego-header-styles">
            .navbar {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                padding: 18px 50px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                background: rgba(255, 255, 255, 0.98);
                backdrop-filter: blur(20px);
                z-index: 2000;
                box-shadow: 0 2px 25px rgba(0, 0, 0, 0.08);
                transition: all 0.3s ease;
                direction: ltr !important;
            }

            body[dir="rtl"] .navbar {
                direction: ltr !important;
            }

            .logo-nav {
                flex-shrink: 0;
                margin-right: 40px;
                display: flex;
                align-items: center;
            }

            body[dir="rtl"] .logo-nav {
                margin-right: 40px;
                margin-left: 0;
            }

            .logo-nav img {
                height: 55px;
                width: auto;
                display: block;
                transition: transform 0.3s ease;
            }

            .logo-nav:hover img {
                transform: scale(1.05);
            }

            .nav-center {
                display: flex;
                align-items: center;
                gap: 35px;
                flex: 1;
                white-space: nowrap;
            }

            .nav-center a {
                text-decoration: none;
                color: #2c2c2c;
                font-weight: 600;
                font-size: 15px;
                position: relative;
                padding: 8px 0;
                transition: all 0.3s ease;
                white-space: nowrap;
            }

            .nav-center a::after {
                content: "";
                position: absolute;
                bottom: 0;
                left: 0;
                width: 0;
                height: 3px;
                background: linear-gradient(90deg, #ff3333, #ff6666);
                transition: width 0.3s ease;
            }

            .nav-center a:hover,
            .nav-center a.active {
                color: #ff3333;
            }

            .nav-center a:hover::after,
            .nav-center a.active::after {
                width: 100%;
            }

            .mobile-controls {
                display: flex;
                align-items: center;
                gap: 0;
            }

            .lang-switcher {
                width: 50px;
                height: 50px;
                background: #ff3333;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #fff;
                font-weight: 900;
                font-size: 14px;
                cursor: pointer;
                box-shadow: 0 4px 20px rgba(255, 51, 51, 0.3);
                transition: all 0.3s ease;
                flex-shrink: 0;
                user-select: none;
            }

            .lang-switcher:hover {
                transform: scale(1.1);
                box-shadow: 0 6px 25px rgba(255, 51, 51, 0.5);
            }

            .hamburger,
            .mobile-menu {
                display: none;
            }

            @media (max-width: 1024px) {
                .navbar {
                    padding: 15px 25px;
                }

                .logo-nav {
                    margin-right: 0;
                }

                body[dir="rtl"] .logo-nav {
                    margin-right: 0;
                }

                .logo-nav img {
                    height: 48px;
                }

                .nav-center {
                    display: none;
                }

                .hamburger {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    cursor: pointer;
                    padding: 8px;
                    margin-right: 15px;
                }

                .hamburger span {
                    width: 28px;
                    height: 3px;
                    background: #2c2c2c;
                    border-radius: 2px;
                    transition: all 0.3s ease;
                }

                .hamburger.active span:nth-child(1) {
                    transform: rotate(45deg) translate(8px, 8px);
                    background: #ff3333;
                }

                .hamburger.active span:nth-child(2) {
                    opacity: 0;
                }

                .hamburger.active span:nth-child(3) {
                    transform: rotate(-45deg) translate(8px, -8px);
                    background: #ff3333;
                }

                .mobile-menu {
                    display: block;
                    position: fixed;
                    top: 78px;
                    left: 0;
                    right: 0;
                    background: #fff;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
                    max-height: 0;
                    overflow: hidden;
                    transition: max-height 0.4s ease, opacity 0.3s ease;
                    opacity: 0;
                    z-index: 1999;
                }

                .mobile-menu.active {
                    max-height: 450px;
                    opacity: 1;
                }

                .mobile-menu a {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 18px 25px;
                    text-decoration: none;
                    color: #2c2c2c;
                    font-weight: 600;
                    font-size: 16px;
                    border-bottom: 1px solid #f0f0f0;
                    transition: all 0.3s ease;
                }

                .mobile-menu a:last-child {
                    border-bottom: none;
                }

                .mobile-menu a .icon {
                    font-size: 22px;
                }

                .mobile-menu a:hover,
                .mobile-menu a.active {
                    background: linear-gradient(90deg, #fff5f5, #fff);
                    color: #ff3333;
                    padding-left: 30px;
                }

                body[dir="rtl"] .mobile-menu a:hover,
                body[dir="rtl"] .mobile-menu a.active {
                    padding-left: 25px;
                    padding-right: 30px;
                }
            }
        </style>
    `;

    function getCurrentPage() {
        const path = window.location.pathname;
        const page = path.split('/').pop();
        return page || 'index.html';
    }

    function getSavedLang() {
        return localStorage.getItem('preferred-lang') === 'ar' ? 'ar' : 'en';
    }

    function renderHeader() {
        const currentPage = getCurrentPage();
        const lang = getSavedLang();
        const isAr = lang === 'ar';

        const desktopLinks = navItems.map(item => {
            const isActive = currentPage === item.href ? 'active' : '';
            return `<a href="${item.href}" class="${isActive}" data-en="${item.en}" data-ar="${item.ar}">${isAr ? item.ar : item.en}</a>`;
        }).join('');

        const mobileLinks = navItems.map(item => {
            const isActive = currentPage === item.href ? 'active' : '';
            return `
                <a href="${item.href}" class="${isActive}">
                    <span class="icon">${item.icon}</span>
                    <span data-en="${item.en}" data-ar="${item.ar}">${isAr ? item.ar : item.en}</span>
                </a>
            `;
        }).join('');

        const html = `
            ${headerStyles}
            <nav class="navbar" id="egoNavbar">
                <a href="index.html" class="logo-nav">
                    <img src="assets/logos/EGO.png" alt="EGO Express" onerror="this.onerror=null;this.src='assets/logos/EGO.jpeg';">
                </a>
                <div class="nav-center">
                    ${desktopLinks}
                </div>
                <div class="mobile-controls">
                    <div class="hamburger" id="hamburgerBtn" aria-label="Toggle Menu">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                    <div class="lang-switcher" id="langSwitcherBtn" title="Switch Language">
                        <span id="langText">${isAr ? 'AR' : 'EN'}</span>
                    </div>
                </div>
            </nav>
            <div class="mobile-menu" id="mobileMenu">
                ${mobileLinks}
            </div>
        `;

        const existingNav = document.querySelector('.navbar');
        const existingMobile = document.getElementById('mobileMenu');
        if (existingNav) existingNav.remove();
        if (existingMobile) existingMobile.remove();

        document.body.insertAdjacentHTML('afterbegin', html);
        bindHeaderEvents();
    }

    function toggleMenu(e) {
        if (e) e.stopPropagation();
        const menu = document.getElementById('mobileMenu');
        const hamburger = document.getElementById('hamburgerBtn');
        if (menu && hamburger) {
            menu.classList.toggle('active');
            hamburger.classList.toggle('active');
        }
    }

    function applyLanguage(lang) {
        const normalizedLang = lang === 'ar' ? 'ar' : 'en';
        const dir = normalizedLang === 'ar' ? 'rtl' : 'ltr';

        localStorage.setItem('preferred-lang', normalizedLang);
        window.currentLang = normalizedLang;

        document.documentElement.setAttribute('lang', normalizedLang);
        document.documentElement.setAttribute('dir', dir);
        if (document.body) {
            document.body.setAttribute('dir', dir);
        }

        const langText = document.getElementById('langText');
        if (langText) {
            langText.textContent = normalizedLang.toUpperCase();
        }

        document.querySelectorAll('[data-' + normalizedLang + ']').forEach(el => {
            const val = el.getAttribute('data-' + normalizedLang);
            if (!val) return;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                if (el.hasAttribute('data-placeholder-' + normalizedLang)) {
                    el.placeholder = el.getAttribute('data-placeholder-' + normalizedLang);
                } else {
                    el.placeholder = val;
                }
            } else if (val.includes('<br>')) {
                el.innerHTML = val;
            } else {
                el.textContent = val;
            }
        });

        document.querySelectorAll('[data-placeholder-' + normalizedLang + ']').forEach(el => {
            const ph = el.getAttribute('data-placeholder-' + normalizedLang);
            if (ph) el.placeholder = ph;
        });

        if (typeof window.updateFooterLanguage === 'function') {
            window.updateFooterLanguage();
        }
        document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: normalizedLang } }));
    }

    function toggleLanguage() {
        const nextLang = getSavedLang() === 'ar' ? 'en' : 'ar';
        applyLanguage(nextLang);
    }

    function bindHeaderEvents() {
        const hamburgerBtn = document.getElementById('hamburgerBtn');
        const langSwitcherBtn = document.getElementById('langSwitcherBtn');
        const mobileMenu = document.getElementById('mobileMenu');

        if (hamburgerBtn) {
            hamburgerBtn.addEventListener('click', toggleMenu);
        }
        if (langSwitcherBtn) {
            langSwitcherBtn.addEventListener('click', toggleLanguage);
        }
        if (mobileMenu) {
            mobileMenu.addEventListener('click', function (e) {
                e.stopPropagation();
            });
        }

        document.addEventListener('click', function (event) {
            const navbar = document.getElementById('egoNavbar');
            if (mobileMenu && hamburgerBtn && navbar && !navbar.contains(event.target) && mobileMenu.classList.contains('active')) {
                mobileMenu.classList.remove('active');
                hamburgerBtn.classList.remove('active');
            }
        });
    }

    // Expose global helpers so existing inline scripts remain compatible
    window.toggleMenu = toggleMenu;
    window.toggleLanguage = toggleLanguage;
    window.changeLang = applyLanguage;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            renderHeader();
            applyLanguage(getSavedLang());
        });
    } else {
        renderHeader();
        applyLanguage(getSavedLang());
    }
})();
