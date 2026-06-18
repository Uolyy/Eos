(function () {
    'use strict';

    const MIN_WIDTH = 1366;
    const SCROLL_DEBOUNCE = 800;

    const container = document.querySelector('.mobile-container');
    if (!container) return;

    let sections = [];
    let currentIndex = 0;
    let isScrolling = false;

    function collectSections() {
        sections = [];
        const hero = container.querySelector('.hero-block');
        if (hero) sections.push(hero);
        const secs = container.querySelectorAll('.section');
        secs.forEach(s => sections.push(s));
    }

    function activateSection(index) {
        sections.forEach(s => s.classList.remove('active'));
        if (sections[index]) {
            sections[index].classList.add('active');
        }
        currentIndex = index;
    }

    function scrollToSection(index) {
        if (index < 0 || index >= sections.length) return;
        if (isScrolling) return;

        isScrolling = true;

        const target = sections[index];
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });

        activateSection(index);

        setTimeout(() => {
            isScrolling = false;
        }, SCROLL_DEBOUNCE);
    }

    function onWheel(e) {
        if (window.innerWidth < MIN_WIDTH) return;
        e.preventDefault();
        if (isScrolling) return;

        if (e.deltaY > 0) {
            scrollToSection(currentIndex + 1);
        } else if (e.deltaY < 0) {
            scrollToSection(currentIndex - 1);
        }
    }

    function onKeyDown(e) {
        if (window.innerWidth < MIN_WIDTH) return;

        if (e.key === 'ArrowDown' || e.key === 'PageDown') {
            e.preventDefault();
            if (!isScrolling) scrollToSection(currentIndex + 1);
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            if (!isScrolling) scrollToSection(currentIndex - 1);
        }
    }

    let touchStartY = 0;
    let touchStartTime = 0;

    function onTouchStart(e) {
        if (window.innerWidth < MIN_WIDTH) return;
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
    }

    function onTouchEnd(e) {
        if (window.innerWidth < MIN_WIDTH) return;
        if (isScrolling) return;

        const deltaY = touchStartY - e.changedTouches[0].clientY;
        const deltaTime = Date.now() - touchStartTime;
        const minSwipeDistance = 50;
        const maxSwipeTime = 500;

        if (Math.abs(deltaY) < minSwipeDistance || deltaTime > maxSwipeTime) return;

        if (deltaY > 0) {
            scrollToSection(currentIndex + 1);
        } else {
            scrollToSection(currentIndex - 1);
        }
    }

    function updateCircleScale() {
        const circles = document.querySelectorAll('.logo-circle-purple, .logo-circle-white');
        const vh = window.innerHeight;

        circles.forEach(circle => {
            const parent = circle.closest('.hero-block, .section');
            if (!parent) return;

            const parentRect = parent.getBoundingClientRect();
            const scrolledPast = -parentRect.top;
            const parentHeight = parentRect.height;
            const progress = Math.max(0, Math.min(1, scrolledPast / parentHeight));
            const scale = 1 + progress * 3;
            const opacity = 1 - progress;

            circle.style.transform = `scale(${scale})`;
            circle.style.opacity = opacity;

            const text = circle.querySelector('.logo-text, .logo-text-purple');
            if (text) {
                text.style.opacity = opacity;
            }
        });
    }

    function onScroll() {
        updateHeaderColor();
        updateCircleScale();

        if (window.innerWidth < MIN_WIDTH) return;
        if (isScrolling) return;

        const viewportTop = window.scrollY;
        let closestIndex = 0;
        let closestDistance = Infinity;

        sections.forEach((section, i) => {
            const rect = section.getBoundingClientRect();
            const sectionTop = viewportTop + rect.top;
            const distance = Math.abs(viewportTop - sectionTop);
            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = i;
            }
        });

        if (closestIndex !== currentIndex) {
            activateSection(closestIndex);
        }
    }

    const header = document.querySelector('.header');

    function updateHeaderColor() {
        if (!header) return;

        const headerHeight = header.offsetHeight;
        const headerBottom = window.scrollY + headerHeight;
        const purpleSections = container.querySelectorAll('.section-purple');

        let overPurple = false;
        for (const section of purpleSections) {
            const sectionTop = section.offsetTop;
            const sectionBottom = sectionTop + section.offsetHeight;

            if (headerBottom > sectionTop && headerBottom < sectionBottom) {
                overPurple = true;
                break;
            }
        }

        if (overPurple) {
            header.classList.add('on-purple');
        } else {
            header.classList.remove('on-purple');
        }
    }

    const cursor = document.createElement('div');
    cursor.classList.add('custom-cursor');
    document.body.appendChild(cursor);

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let movingTimeout = null;

    function onMouseMove(e) {
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!cursor.classList.contains('moving')) {
            cursor.classList.add('moving');
        }
        clearTimeout(movingTimeout);
        movingTimeout = setTimeout(() => {
            cursor.classList.remove('moving');
        }, 120);

        const el = document.elementFromPoint(e.clientX, e.clientY);
        if (el) {
            const isPurple = el.closest('.section-purple, .footer, .logo-circle-purple');
            if (isPurple) {
                cursor.classList.add('on-purple');
            } else {
                cursor.classList.remove('on-purple');
            }
        }
    }

    function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.35;
        cursorY += (mouseY - cursorY) * 0.35;
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
        requestAnimationFrame(animateCursor);
    }

    function onMouseLeave() {
        cursor.style.display = 'none';
    }

    function onMouseEnter(e) {
        cursor.style.display = '';
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorX = mouseX;
        cursorY = mouseY;
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
    }

    let cursorRafStarted = false;

    function setupCursor() {
        if (window.innerWidth < 1366) {
            cursor.style.display = 'none';
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseleave', onMouseLeave);
            document.removeEventListener('mouseenter', onMouseEnter);
        } else {
            cursor.style.display = '';
            if (!cursorRafStarted) {
                requestAnimationFrame(animateCursor);
                cursorRafStarted = true;
            }
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseleave', onMouseLeave);
            document.addEventListener('mouseenter', onMouseEnter);
        }
    }

    function initRitualsSlider() {
        const container = document.querySelector('.ritual-cards');
        if (!container) return;

        const cards = Array.from(container.querySelectorAll('.ritual-card'));
        if (cards.length < 3) return;

        const positions = ['left', 'center', 'right'];
        const INTERVAL = 3000;

        function applyPositions() {
            cards.forEach((card, i) => {
                card.classList.remove('left', 'center', 'right');
                card.classList.add(positions[i]);
            });
        }

        function slideNext() {
            positions.push(positions.shift());
            applyPositions();
        }

        let timer = null;

        function startAutoSlide() {
            if (timer) clearInterval(timer);
            timer = setInterval(slideNext, INTERVAL);
        }

        startAutoSlide();
    }

    function initChallengesSlider() {
        const nodesContainer = document.querySelector('.challenge-nodes');
        const cardsContainer = document.querySelector('.challenge-cards');
        if (!nodesContainer || !cardsContainer) return;

        const nodes = Array.from(nodesContainer.querySelectorAll('.node'));
        const calls = Array.from(cardsContainer.querySelectorAll('.call'));
        if (nodes.length < 5 || calls.length < 5) return;

        const nodeClasses = ['node-1', 'node-2', 'node-3', 'node-4', 'node-5'];
        const INTERVAL = 3500;
        let timer = null;

        function slideNext() {
            const lastClass = nodeClasses.pop();
            nodeClasses.unshift(lastClass);

            nodes.forEach((node, i) => {
                node.classList.remove('node-1', 'node-2', 'node-3', 'node-4', 'node-5');
                node.classList.add(nodeClasses[i]);
            });

            const activeNodeIndex = nodeClasses.indexOf('node-3');
            const activeCallIndex = activeNodeIndex;

            calls.forEach((call, i) => {
                call.classList.toggle('active', i === activeCallIndex);
            });
        }

        function startAutoSlide() {
            if (timer) clearInterval(timer);
            timer = setInterval(slideNext, INTERVAL);
        }

        startAutoSlide();
    }

    function initCommunityOrbit() {
        const container = document.querySelector('.community-circle-container');
        if (!container) return;

        const avatars = Array.from(container.querySelectorAll('.avatar'));
        if (avatars.length === 0) return;

        const centerX = 50;
        const centerY = 50;
        const radius = 45;

        const angles = avatars.map((_, i) => (i / avatars.length) * 2 * Math.PI);
        const SPEED = 0.003;

        function animate() {
            for (let i = 0; i < avatars.length; i++) {
                angles[i] += SPEED;
                const x = centerX + radius * Math.cos(angles[i]);
                const y = centerY + radius * Math.sin(angles[i]);
                avatars[i].style.left = x + '%';
                avatars[i].style.top = y + '%';
            }
            requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }

    function init() {
        collectSections();

        if (sections.length === 0) return;

        activateSection(0);

        setupCursor();

        initRitualsSlider();

        initChallengesSlider();

        initCommunityOrbit();

        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchend', onTouchEnd, { passive: false });
        window.addEventListener('scroll', onScroll, { passive: true });

        window.addEventListener('resize', () => {
            collectSections();
            if (currentIndex >= sections.length) {
                activateSection(sections.length - 1);
            }
            setupCursor();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();