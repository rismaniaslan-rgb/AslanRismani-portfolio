/* ============================================================
   ASLAN RISMANI — PORTFOLIO SCRIPTS
   Programming-themed interactions & animations
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ========================================================
       HELPERS
       ======================================================== */
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.body.classList.add('js');


    /* ========================================================
       1. SMOOTH SCROLL FOR NAV LINKS
       ======================================================== */
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || !targetId.startsWith('#')) return;

            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;

            e.preventDefault();
            const offsetTop = targetElement.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: offsetTop, behavior: 'smooth' });
        });
    });


    /* ========================================================
       2. READING PROGRESS BAR
       ======================================================== */
    const scrollBar = document.getElementById('scrollBar');

    if (scrollBar) {
        const updateScrollBar = () => {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
            scrollBar.style.width = pct + '%';
        };

        window.addEventListener('scroll', updateScrollBar, { passive: true });
        updateScrollBar();
    }


    /* ========================================================
       3. PARTICLE NETWORK CANVAS
       ======================================================== */
    const canvas = document.getElementById('codeCanvas');
    const bgLayerEl = document.querySelector('.bg-layer');

    if (canvas && bgLayerEl && !reduceMotion) {
        const ctx = canvas.getContext('2d');
        let W = 0, H = 0, particles = [], rafId = null;
        const pointer = { x: null, y: null };

        const LINK_DIST = 125;
        const MOUSE_DIST = 150;

        const seedParticles = () => {
            const count = Math.min(85, Math.max(28, Math.floor((W * H) / 22000)));
            particles = Array.from({ length: count }, () => ({
                x: Math.random() * W,
                y: Math.random() * H,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                r: Math.random() * 1.3 + 0.6
            }));
        };

        const resizeCanvas = () => {
            const rect = bgLayerEl.getBoundingClientRect();
            W = rect.width;
            H = rect.height;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(W * dpr);
            canvas.height = Math.floor(H * dpr);
            canvas.style.width = W + 'px';
            canvas.style.height = H + 'px';

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            seedParticles();
        };

        const draw = () => {
            const AC = window.__getAccentRgb();
            ctx.clearRect(0, 0, W, H);
            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < -30) p.x = W + 30;
                if (p.x > W + 30) p.x = -30;
                if (p.y < -30) p.y = H + 30;
                if (p.y > H + 30) p.y = -30;

                if (pointer.x !== null) {
                    const dx = p.x - pointer.x;
                    const dy = p.y - pointer.y;
                    const d = Math.hypot(dx, dy);

                    if (d < MOUSE_DIST && d > 0.5) {
                        const force = (MOUSE_DIST - d) / MOUSE_DIST;
                        p.x += (dx / d) * force * 1.8;
                        p.y += (dy / d) * force * 1.8;
                    }
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${AC.r}, ${AC.g}, ${AC.b}, 0.55)`;
                ctx.fill();
            }

            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const a = particles[i];
                    const b = particles[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const d = Math.hypot(dx, dy);

                    if (d < LINK_DIST) {
                        ctx.strokeStyle = `rgba(${AC.r}, ${AC.g}, ${AC.b}, ${0.18 * (1 - d / LINK_DIST)})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            rafId = requestAnimationFrame(draw);
        };

        const start = () => { if (!rafId) rafId = requestAnimationFrame(draw); };
        const stop  = () => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } };

        window.addEventListener('resize', resizeCanvas);

        window.addEventListener('mousemove', (e) => {
            const rect = bgLayerEl.getBoundingClientRect();
            pointer.x = e.clientX - rect.left;
            pointer.y = e.clientY - rect.top;
        });

        document.documentElement.addEventListener('mouseleave', () => {
            pointer.x = null;
            pointer.y = null;
        });

        document.addEventListener('visibilitychange', () => {
            document.hidden ? stop() : start();
        });

        resizeCanvas();
        start();
    }


    /* ========================================================
       4. CURSOR SPOTLIGHT ON GLASS CARDS
       ======================================================== */
    document.querySelectorAll('.glass-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
    });


    /* ========================================================
       5. SCROLL REVEAL + SKILL TAG STAGGER
       ======================================================== */
    const cards = document.querySelectorAll('.glass-card');

    function revealCard(card) {
        if (card.dataset.revealed) return;
        card.dataset.revealed = '1';

        card.classList.add('card-visible');

        card.querySelectorAll('.skill-tags').forEach(group => {
            const tags = group.querySelectorAll('span');

            tags.forEach((tag, i) => {
                tag.style.transitionDelay = `${i * 35}ms`;
            });

            group.classList.add('tags-in');

            setTimeout(() => {
                tags.forEach(tag => { tag.style.transitionDelay = ''; });
            }, 1800);
        });
    }

    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            revealCard(entry.target);
            cardObserver.unobserve(entry.target);
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
    });

    cards.forEach(card => cardObserver.observe(card));

    // Force-reveal cards already in view on load
    setTimeout(() => {
        cards.forEach(card => {
            if (card.getBoundingClientRect().top < window.innerHeight) {
                revealCard(card);
            }
        });
    }, 100);


    /* ========================================================
       6. SECTION TITLE SCRAMBLE
       ======================================================== */
    const SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#01';

    function scrambleTitle(el) {
        if (el.dataset.scrambled) return;
        el.dataset.scrambled = '1';

        const finalText = el.dataset.text || el.textContent;
        el.dataset.text = finalText;

        const chars = finalText.split('');
        const duration = 750;
        const startTime = performance.now();

        const tick = (now) => {
            const t = Math.min((now - startTime) / duration, 1);
            let out = '';

            for (let i = 0; i < chars.length; i++) {
                const resolveAt = (i / chars.length) * 0.7;
                out += t > resolveAt
                    ? chars[i]
                    : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
            }

            el.textContent = out;

            if (t < 1) requestAnimationFrame(tick);
            else el.textContent = finalText;
        };

        requestAnimationFrame(tick);
    }

    if (!reduceMotion) {
        const titleObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    scrambleTitle(entry.target);
                    titleObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });

        document.querySelectorAll('.section-title').forEach(t => titleObserver.observe(t));
    }


    /* ========================================================
       7. INTERACTIVE TERMINAL
       ======================================================== */
    const terminalBody = document.getElementById('terminalBody');

    const TERMINAL_LINES = [
        { cmd: 'whoami',               out: 'aslan rismani — software engineering student' },
        { cmd: 'cat focus.txt',        out: 'web development · intelligent systems · embedded & 3D printing' },
        { cmd: 'ls projects/',         out: 'vaziwr-studio/  preastic/  vehicle-maintenance-pwa/  custom-3d-printer/' },
        { cmd: 'git log --oneline -1', out: 'a1f3c9d  portfolio: interactive edition' },
        { cmd: 'echo "open to MSc research"', out: 'open to MSc research' }
    ];

    const TERMINAL_COMMANDS = {
        help:     () => ['available: help · whoami · projects · skills · contact · clear'],
        whoami:   () => ['aslan rismani — software engineering student'],
        projects: () => ['vaziwr-studio/', 'preastic/', 'vehicle-maintenance-pwa/', 'custom-3d-printer/', 'athlete-registration/'],
        skills:   () => ['c# · c++ · python · javascript · html · css · asp.net core · sql'],
        contact:  () => ['email: rismani.aslan@gmail.com', 'phone: +98 938-806-2952'],
        sudo:     () => ['permission denied — nice try 😄'],
        clear:    () => null
    };

    function typeInto(el, text, speed) {
        return new Promise(resolve => {
            if (speed <= 0 || !text) {
                el.textContent = text;
                return resolve();
            }

            let i = 0;

            (function step() {
                i++;
                el.textContent = text.slice(0, i);
                if (i >= text.length) return resolve();
                setTimeout(step, speed + Math.random() * 22);
            })();
        });
    }

    function activateInteractiveTerminal() {
        if (!terminalBody) return;

        const row = document.createElement('div');
        row.className = 't-line t-input-row';

        const prompt = document.createElement('span');
        prompt.className = 't-prompt';
        prompt.textContent = '$ ';

        const input = document.createElement('input');
        input.className = 't-input';
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.placeholder = 'type "help"';
        input.setAttribute('aria-label', 'Terminal command');

        row.append(prompt, input);
        terminalBody.appendChild(row);

        terminalBody.addEventListener('click', (e) => {
            if (e.target !== input) input.focus({ preventScroll: true });
        });

        const echo = (text) => {
            const line = document.createElement('div');
            line.className = 't-line';

            const p = document.createElement('span');
            p.className = 't-prompt';
            p.textContent = '$ ';

            const c = document.createElement('span');
            c.className = 't-cmd';
            c.textContent = text;

            line.append(p, c);
            terminalBody.insertBefore(line, row);
        };

        const output = (text) => {
            const line = document.createElement('div');
            line.className = 't-line t-out';
            line.textContent = text;
            terminalBody.insertBefore(line, row);
        };

        const reset = () => {
            terminalBody.querySelectorAll('.t-line').forEach(el => {
                if (el !== row) el.remove();
            });
        };

        input.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter') return;

            const raw = input.value.trim();
            if (!raw) return;

            input.value = '';
            const key = raw.toLowerCase();

            if (key === 'clear') {
                reset();
                return;
            }

            echo(raw);

            const handler = TERMINAL_COMMANDS[key];

            if (!handler) {
                output(`command not found: ${raw} — type "help"`);
                return;
            }

            const lines = handler();
            if (Array.isArray(lines)) lines.forEach(output);
        });
    }

    async function runTerminal() {
        if (!terminalBody || terminalBody.dataset.running) return;
        terminalBody.dataset.running = '1';
        terminalBody.innerHTML = '';

        for (const item of TERMINAL_LINES) {
            const line = document.createElement('div');
            line.className = 't-line';

            const prompt = document.createElement('span');
            prompt.className = 't-prompt';
            prompt.textContent = '$ ';

            const cmd = document.createElement('span');
            cmd.className = 't-cmd';

            const cursor = document.createElement('span');
            cursor.className = 't-cursor';

            line.append(prompt, cmd, cursor);
            terminalBody.appendChild(line);

            await typeInto(cmd, item.cmd, reduceMotion ? 0 : 32);
            await (reduceMotion ? Promise.resolve() : sleep(180));

            cursor.remove();

            const out = document.createElement('div');
            out.className = 't-line t-out';
            out.textContent = item.out;
            terminalBody.appendChild(out);

            await (reduceMotion ? Promise.resolve() : sleep(240));
        }

        activateInteractiveTerminal();
    }


    /* ========================================================
       8. BOOT SEQUENCE
       ======================================================== */
    const bootScreen = document.getElementById('bootScreen');
    const bootTerminalEl = document.getElementById('bootTerminal');

    const BOOT_LINES = [
        { text: '$ npm install portfolio',   cls: 'cmd' },
        { text: '✔ dependencies resolved',   cls: 'ok'  },
        { text: '$ npm run build',           cls: 'cmd' },
        { text: '✔ build complete in 0.72s', cls: 'ok'  },
        { text: '$ ./launch.sh',             cls: 'cmd' },
        { text: '→ hello, world',            cls: 'ok'  }
    ];

    let bootFinished = false;

    function finishBoot() {
        if (bootFinished) return;
        bootFinished = true;

        document.body.style.overflow = '';

        if (bootScreen) {
            bootScreen.classList.add('done');
            setTimeout(() => bootScreen.remove(), 600);
        }

        setTimeout(runTerminal, 300);
    }

    function runBoot() {
        if (!bootScreen || !bootTerminalEl || reduceMotion) {
            if (bootScreen) bootScreen.remove();
            bootFinished = true;
            document.body.style.overflow = '';
            setTimeout(runTerminal, 200);
            return;
        }

        document.body.style.overflow = 'hidden';

        let i = 0;

        const step = () => {
            if (bootFinished) return;

            if (i >= BOOT_LINES.length) {
                setTimeout(finishBoot, 400);
                return;
            }

            const { text, cls } = BOOT_LINES[i++];

            const p = document.createElement('p');
            p.className = 'boot-line' + (cls ? ' ' + cls : '');
            p.textContent = text;

            bootTerminalEl.appendChild(p);
            requestAnimationFrame(() => p.classList.add('show'));

            setTimeout(step, 210);
        };

        step();

        const skip = () => finishBoot();
        bootScreen.addEventListener('click', skip, { once: true });
        document.addEventListener('keydown', skip, { once: true });

        // Safety net — never block the site for more than 6s
        setTimeout(finishBoot, 6000);
    }

    runBoot();


    /* ========================================================
       9. EASTER EGG + CONSOLE
       ======================================================== */
    const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
                    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiIndex = 0;

    function showToast(message) {
        let toast = document.querySelector('.toast');

        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.classList.add('show');

        clearTimeout(toast._hideTimer);
        toast._hideTimer = setTimeout(() => toast.classList.remove('show'), 3200);
    }

    document.addEventListener('keydown', (e) => {
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

        if (key === KONAMI[konamiIndex]) {
            konamiIndex++;

            if (konamiIndex === KONAMI.length) {
                konamiIndex = 0;
                showToast('👾 Konami code accepted — you found the easter egg!');
            }
        } else {
            konamiIndex = key === KONAMI[0] ? 1 : 0;
        }
    });

    console.log(
        '%c Aslan Rismani — Portfolio ',
        'background:#00d4ff;color:#06121f;font-weight:700;padding:4px 10px;border-radius:4px;font-size:13px'
    );
    console.log(
        '%cHand-written HTML, CSS & JS. No frameworks were harmed. 👨‍💻',
        'color:#00d4ff;font-size:12px'
    );

});
/* ============================================================
   PROFESSIONAL POLISH — added
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ---------- Active nav link (scroll spy) ---------- */
    const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    const spySections = navLinks
        .map(a => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

    const updateActiveNav = () => {
        const y = window.scrollY + 120;
        let current = null;

        for (const sec of spySections) {
            if (sec.offsetTop <= y) current = sec.id;
        }

        navLinks.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === '#' + current);
        });
    };

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();


    /* ---------- Navbar scrolled state ---------- */
    const navbar = document.getElementById('navbar');

    if (navbar) {
        const updateNavbar = () => navbar.classList.toggle('scrolled', window.scrollY > 10);
        window.addEventListener('scroll', updateNavbar, { passive: true });
        updateNavbar();
    }


    /* ---------- Mobile nav toggle ---------- */
    const navToggle = document.getElementById('navToggle');
    const navLinksEl = document.getElementById('navLinks');

    if (navToggle && navLinksEl) {
        const closeMenu = () => {
            navToggle.classList.remove('open');
            navLinksEl.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
        };

        navToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navLinksEl.classList.toggle('open');
            navToggle.classList.toggle('open', isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });

        navLinksEl.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

        document.addEventListener('click', (e) => {
            if (!navLinksEl.contains(e.target) && !navToggle.contains(e.target)) closeMenu();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });
    }


    /* ---------- Back to top ---------- */
    const toTop = document.getElementById('toTop');

    if (toTop) {
        const toggleTop = () => toTop.classList.toggle('show', window.scrollY > 600);
        window.addEventListener('scroll', toggleTop, { passive: true });
        toggleTop();
        toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }


    /* ---------- Copy email button ---------- */
    document.querySelectorAll('[data-copy]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const text = btn.dataset.copy;
            const original = btn.textContent;
            let ok = false;

            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(text);
                    ok = true;
                }
            } catch { /* fall through to legacy path */ }

            if (!ok) {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();

                try { ok = document.execCommand('copy'); } catch { ok = false; }

                ta.remove();
            }

            btn.textContent = ok ? 'Copied ✓' : 'Press Ctrl+C';
            btn.classList.toggle('copied', ok);

            setTimeout(() => {
                btn.textContent = original;
                btn.classList.remove('copied');
            }, 1800);
        });
    });


    /* ---------- Animated language bars ---------- */
    const langBars = document.querySelectorAll('.lang-bar-fill');

    if (langBars.length) {
        langBars.forEach(bar => {
            bar.dataset.targetWidth = bar.style.width || '100%';
            bar.style.width = '0%';
        });

        const langObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                entry.target.querySelectorAll('.lang-bar-fill').forEach((bar, i) => {
                    const w = bar.dataset.targetWidth || '100%';
                    setTimeout(() => { bar.style.width = w; }, i * 90);
                });

                langObserver.unobserve(entry.target);
            });
        }, { threshold: 0.3 });

        document.querySelectorAll('.languages-card').forEach(card => langObserver.observe(card));
    }

});
/* ============================================================
   AUTO SCROLL BUTTON (smooth version)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    const autoBtn = document.getElementById('autoScroll');
    if (!autoBtn) return;

    // ---------- Tunables ----------
    const SPEED       = 200;   // px per second  (80 was far too slow)
    const EASE_IN_MS  = 600;   // ramp-up time from 0 → SPEED
    const EASE_OUT_PX = 220;   // slow-down zone before the footer
    // ------------------------------

    const root = document.documentElement;

    let rafId        = null;
    let startTime    = 0;
    let lastTime     = 0;
    let currentPos   = 0;
    let savedBehavior = '';

    const maxScroll = () =>
        Math.max(0, root.scrollHeight - window.innerHeight);

    const isAtBottom = () =>
        window.scrollY >= maxScroll() - 2;

    const stopAuto = () => {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }

        // Restore global smooth behaviour (inline style removed)
        root.style.scrollBehavior = savedBehavior;

        autoBtn.classList.remove('playing');
        autoBtn.setAttribute('aria-pressed', 'false');
        autoBtn.setAttribute('aria-label', 'Auto scroll to bottom');
    };

    const tick = (now) => {
        if (!lastTime) { lastTime = now; startTime = now; }

        // Clamp frame delta so a throttled tab can't cause a lurch
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const elapsed = now - startTime;
        const max     = maxScroll();

        // Ease-in: start at 35% speed, ramp up to full over EASE_IN_MS
        const ramp  = Math.min(elapsed / EASE_IN_MS, 1);
        let   speed = SPEED * (0.35 + 0.65 * ramp);

        // Ease-out: decelerate over the final EASE_OUT_PX pixels
        const remaining = max - currentPos;
        if (remaining < EASE_OUT_PX) {
            const factor = Math.max(remaining / EASE_OUT_PX, 0.15);
            speed *= factor;
        }

        currentPos += speed * dt;

        // Reached the footer? land exactly on it and stop
        if (currentPos >= max) {
            window.scrollTo(0, max);
            stopAuto();
            return;
        }

        // Inline scroll-behavior is 'auto' right now, so this is
        // applied instantly every frame → buttery smooth, no re-easing.
        window.scrollTo(0, currentPos);

        rafId = requestAnimationFrame(tick);
    };

    const startAuto = () => {
        if (rafId !== null) return;

        // Disable CSS smooth-scroll for the duration — the key fix
        savedBehavior = root.style.scrollBehavior || '';
        root.style.scrollBehavior = 'auto';

        // If already at the footer, replay from the top
        if (isAtBottom()) {
            window.scrollTo(0, 0);
        }

        currentPos = window.scrollY;
        startTime  = 0;
        lastTime   = 0;

        autoBtn.classList.add('playing');
        autoBtn.setAttribute('aria-pressed', 'true');
        autoBtn.setAttribute('aria-label', 'Pause auto scroll');

        rafId = requestAnimationFrame(tick);
    };

    autoBtn.addEventListener('click', () => {
        if (rafId !== null) stopAuto();
        else startAuto();
    });

    /* ---------- Stop on manual interaction ---------- */

    window.addEventListener('wheel', () => {
        if (rafId !== null) stopAuto();
    }, { passive: true });

    window.addEventListener('touchstart', () => {
        if (rafId !== null) stopAuto();
    }, { passive: true });

    window.addEventListener('keydown', (e) => {
        if (rafId === null) return;
        const navKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown',
                         'Home', 'End', ' '];
        if (navKeys.includes(e.key)) stopAuto();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId !== null) stopAuto();
    });

    document.querySelectorAll('a[href^="#"], #toTop').forEach(el => {
        el.addEventListener('click', () => {
            if (rafId !== null) stopAuto();
        });
    });

});
/* ============================================================
   DYNAMIC SECTION THEMES
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ---- Globals for the particle canvas ---- */
    window.__currentAccentRgb = [0, 212, 255];
    window.__targetAccentRgb  = [0, 212, 255];

    window.__getAccentRgb = () => {
        for (let i = 0; i < 3; i++) {
            window.__currentAccentRgb[i] +=
                (window.__targetAccentRgb[i] - window.__currentAccentRgb[i]) * 0.06;
        }
        return {
            r: Math.round(window.__currentAccentRgb[0]),
            g: Math.round(window.__currentAccentRgb[1]),
            b: Math.round(window.__currentAccentRgb[2])
        };
    };

    /* ---- Section → accent color map ---- */
    const SECTION_ACCENTS = {
        hero:       [0, 212, 255],   // #00d4ff  cyan
        experience: [167, 139, 250], // #a78bfa  violet
        education:  [34, 211, 238],  // #22d3ee  cyan-teal
        projects:   [52, 211, 153],  // #34d399  emerald
        skills:     [251, 191, 36],  // #fbbf24  amber
        contact:    [251, 113, 133]  // #fb7185  rose
    };

    /* ---- Only sections with an id participate ---- */
    const sections = [...document.querySelectorAll('section[id]')];
    if (!sections.length) return;

    let currentSectionId = '';
    const setSection = (id) => {
        if (!id || id === currentSectionId) return;
        currentSectionId = id;

        document.body.dataset.section = id;

        const rgb = SECTION_ACCENTS[id];
        if (rgb) window.__targetAccentRgb = rgb;
    };

    const updateSection = () => {
        const mid = window.scrollY + window.innerHeight * 0.5;
        let activeId = sections[0].id;

        for (const sec of sections) {
            if (sec.offsetTop <= mid) activeId = sec.id;
            else break;
        }

        setSection(activeId);
    };

    window.addEventListener('scroll', updateSection, { passive: true });
    window.addEventListener('resize', updateSection, { passive: true });

    // Kick off with the hero section
    setSection(sections[0].id);
    updateSection();

});