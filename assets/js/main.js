// Portfolio Interactions: Lightbox Viewer, Mobile Menu, Active Scroll Spy

(function () {
    'use strict';

    const modal = document.getElementById('lightboxModal');
    const modalImg = document.getElementById('lightboxImg');
    const modalTitle = document.getElementById('lightboxTitle');
    const modalRawLink = document.getElementById('lightboxRawLink');
    const modalCloseBtn = document.getElementById('lightboxCloseBtn');
    let lastFocusedElement = null;

    function openLightbox(imageSrc, title) {
        if (!modal || !modalImg || !modalTitle || !modalRawLink) return;

        lastFocusedElement = document.activeElement;
        modalImg.src = imageSrc;
        modalImg.alt = title;
        modalTitle.textContent = title;
        modalRawLink.href = imageSrc;

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        if (modalCloseBtn) {
            modalCloseBtn.focus();
        }
    }

    function closeLightbox() {
        if (!modal || !modal.classList.contains('active')) return;

        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';

        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }
    }

    // Expose globally for compatibility
    window.openLightbox = openLightbox;
    window.closeLightbox = closeLightbox;

    // Bind data-lightbox triggers
    document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const src = trigger.getAttribute('data-lightbox-src');
            const title = trigger.getAttribute('data-lightbox-title') || 'Image Preview';
            if (src) openLightbox(src, title);
        });
    });

    // Multi-Page Case Study Preview Tabs
    document.querySelectorAll('[data-preview-tabs]').forEach((tabList) => {
        const targetId = tabList.getAttribute('data-preview-tabs');
        const previewBtn = targetId ? document.getElementById(targetId) : null;
        const previewImg = previewBtn ? previewBtn.querySelector('img') : null;
        if (!previewBtn || !previewImg) return;

        const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
        tabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                const src = tab.getAttribute('data-src');
                const alt = tab.getAttribute('data-alt') || '';
                const title = tab.getAttribute('data-title') || alt;
                const width = tab.getAttribute('data-width');
                const height = tab.getAttribute('data-height');
                if (!src) return;

                tabs.forEach((item) => {
                    const isActive = item === tab;
                    item.classList.toggle('is-active', isActive);
                    item.setAttribute('aria-selected', String(isActive));
                });

                previewImg.src = src;
                previewImg.alt = alt;
                if (width) previewImg.width = Number(width);
                if (height) previewImg.height = Number(height);

                previewBtn.setAttribute('data-lightbox-src', src);
                previewBtn.setAttribute('data-lightbox-title', title);
                previewBtn.setAttribute('aria-label', `Enlarge ${alt}`);
            });
        });
    });

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeLightbox);
    }

    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeLightbox();
            }
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeLightbox();
            closeMobileNav();
        }
    });

    // Mobile Navigation Toggle
    const navToggle = document.getElementById('navToggle');
    const navLinksList = document.getElementById('navLinks');

    function closeMobileNav() {
        if (!navToggle || !navLinksList) return;
        navLinksList.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
    }

    if (navToggle && navLinksList) {
        navToggle.addEventListener('click', () => {
            const isOpen = navLinksList.classList.toggle('is-open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });

        navLinksList.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMobileNav);
        });
    }

    // Active Navigation Scroll Spy
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

    function updateActiveNav() {
        const scrollPosition = window.scrollY + 140;
        let currentId = '';

        for (const section of sections) {
            if (scrollPosition >= section.offsetTop) {
                currentId = section.id;
            }
        }

        navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${currentId}`;
            link.classList.toggle('active', matches);
            if (matches) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();

    // Direct Hash Navigation (smooth scroll from top on fresh load, refresh, and hashchange)
    const LEGACY_HASH_ALIASES = {
        'sales-project': 'sales-analysis',
        'marketing-project': 'marketing-analytics',
    };

    function resolveHashTarget(rawHash) {
        if (!rawHash || rawHash === '#') return null;
        let id = rawHash.slice(1);
        try {
            id = decodeURIComponent(id);
        } catch (_err) {
            // Keep raw id if malformed percent-encoding
        }
        const canonicalId = LEGACY_HASH_ALIASES[id] || id;
        const element = document.getElementById(canonicalId);
        return element ? { id: canonicalId, element } : null;
    }

    function getTargetScrollTop(element) {
        const nav = document.querySelector('.site-nav');
        const navHeight = nav ? nav.getBoundingClientRect().height : 72;
        const extraGap = element.classList.contains('case-study') ? 24 : 0;
        return Math.max(
            0,
            Math.round(element.getBoundingClientRect().top + window.scrollY - (navHeight + extraGap))
        );
    }

    function smoothScrollToElement(element) {
        const targetTop = getTargetScrollTop(element);
        const prefersReduced =
            window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        window.scrollTo({
            top: targetTop,
            behavior: prefersReduced ? 'auto' : 'smooth',
        });

        updateActiveNav();
        return targetTop;
    }

    const capturedHash = window.__initialHash || '';
    if (capturedHash) {
        try {
            delete window.__initialHash;
        } catch (_err) {
            window.__initialHash = '';
        }
        if (typeof history.replaceState === 'function') {
            try {
                history.replaceState(
                    null,
                    '',
                    window.location.pathname + window.location.search + capturedHash
                );
            } catch (_err) {}
        }
    }

    const initialRawHash = capturedHash || window.location.hash;
    const initialTarget = resolveHashTarget(initialRawHash);

    if (initialTarget) {
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }

        let userInteracted = false;
        const markUserInteracted = () => {
            userInteracted = true;
        };
        window.addEventListener('wheel', markUserInteracted, { passive: true, once: true });
        window.addEventListener('touchstart', markUserInteracted, { passive: true, once: true });
        window.addEventListener('pointerdown', markUserInteracted, { passive: true, once: true });

        let hasScrolledInitially = false;
        let lastPlannedTop = 0;

        const startSmoothScroll = () => {
            if (userInteracted || hasScrolledInitially) return;
            const current = resolveHashTarget(window.location.hash);
            if (!current) return;
            hasScrolledInitially = true;
            requestAnimationFrame(() => {
                if (userInteracted) return;
                lastPlannedTop = smoothScrollToElement(current.element);
            });
        };

        const fontsReady =
            document.fonts && document.fonts.ready
                ? Promise.race([
                      document.fonts.ready,
                      new Promise((resolve) => setTimeout(resolve, 250)),
                  ])
                : Promise.resolve();

        fontsReady.then(() => {
            requestAnimationFrame(startSmoothScroll);
        });

        window.addEventListener('load', () => {
            if (userInteracted) return;
            const current = resolveHashTarget(window.location.hash);
            if (!current) return;
            if (!hasScrolledInitially) {
                startSmoothScroll();
                return;
            }
            const settledTop = getTargetScrollTop(current.element);
            if (Math.abs(settledTop - lastPlannedTop) > 8) {
                lastPlannedTop = smoothScrollToElement(current.element);
            }
        });
    }

    window.addEventListener('hashchange', () => {
        const target = resolveHashTarget(window.location.hash);
        if (!target) return;
        smoothScrollToElement(target.element);
    });
})();
