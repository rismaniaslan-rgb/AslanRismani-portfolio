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
        { cmd: 'echo "open to MSc research"', out: 'open to MSc research' },
        { cmd: 'contains - easteregg', out: 'try finding eastereggs and hidden messages in this cmd' }
    ];

    const TERMINAL_COMMANDS = {
        help:     () => ['available: help · whoami · projects · skills · contact · age · clear'],
        easteregg:() => ['available: sudo · hack'],
        whoami:   () => ['aslan rismani — software engineering student'],
        projects: () => ['vaziwr-studio/', 'preastic/', 'vehicle-maintenance-pwa/', 'custom-3d-printer/', 'athlete-registration/'],
        skills:   () => ['c# · c++ · python · javascript · html · css · asp.net core · sql'],
        contact:  () => ['email: rismani.aslan@gmail.com', 'phone: +98 938-806-2952'],
        sudo:     () => ['permission denied — nice try 😄'],
        hack: () => {
            triggerHackSequence();

            return [
                'ACCESSING REMOTE SYSTEM...',
                'UNAUTHORIZED ENTRY DETECTED',
                'THE SYSTEM IS HACKED',
                'CRITICAL SECURITY BREACH'
            ];
        },
        age:      () => ['Born: 2001 - April - 25'],
        clear:    () => null
    };

    /* =========================================
   CINEMATIC HACKING EASTER EGG
========================================= */

function triggerHackSequence() {

    if (window.hackSequenceRunning) return;

    window.hackSequenceRunning = true;

    const overlay = document.createElement('div');
    overlay.className = 'hack-overlay';

    overlay.innerHTML = `
        <div class="hack-red-flash"></div>

        <div class="hack-warning">
            <div class="hack-warning__icon">!</div>
            <div class="hack-warning__label">
                SECURITY BREACH DETECTED
            </div>

            <h1>THE SYSTEM IS HACKED</h1>
            <p>UNAUTHORIZED ENTRY DETECTED</p>

            <div class="hack-warning__status">
                <span></span>
                SYSTEM INTEGRITY COMPROMISED
            </div>
        </div>

        <svg class="hack-wires" viewBox="0 0 1400 300"
             preserveAspectRatio="none">
            <path d="M100 0 L100 90 Q90 130 125 170 L110 220"
                  class="hack-wire hack-wire--red"/>
            <path d="M420 0 L420 80 Q450 120 400 160 L430 205"
                  class="hack-wire hack-wire--blue"/>
            <path d="M850 0 L850 110 Q810 140 870 190 L840 240"
                  class="hack-wire hack-wire--yellow"/>
            <path d="M1200 0 L1200 70 Q1160 110 1210 150 L1190 205"
                  class="hack-wire hack-wire--white"/>
        </svg>

        <svg class="hack-cracks" viewBox="0 0 600 600">
            <path d="M300 300 L240 220 L180 180 L150 100"/>
            <path d="M300 300 L370 240 L440 210 L510 120"/>
            <path d="M300 300 L350 380 L420 420 L470 510"/>
            <path d="M300 300 L220 350 L170 420 L90 470"/>
            <path d="M240 220 L200 260 L130 250"/>
            <path d="M370 240 L390 180 L450 150"/>
            <path d="M350 380 L320 450 L350 520"/>
            <path d="M220 350 L250 410 L220 480"/>
            <path d="M300 300 L310 220 L280 150"/>
            <path d="M300 300 L420 320 L500 300"/>
        </svg>

        <div class="hack-sparks"></div>

        <div class="hack-overlay__footer">
            <span>REMOTE CONNECTION ESTABLISHED</span>
            <span>ERROR CODE: 0x0000HACK</span>
        </div>
    `;

    document.body.appendChild(overlay);

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    // Select text elements that will fall away.
    const excluded = [
        '#terminalWidget',
        '.hack-overlay',
        'nav',
        'header',
        'footer'
    ].join(',');

    const candidates = [
        ...document.querySelectorAll('h1, h2, h3, p, li')
    ].filter(element =>
        !element.closest(excluded) &&
        element.getBoundingClientRect().width > 0
    );

    if (!reducedMotion) {
        const shuffled = candidates.sort(
            () => Math.random() - 0.5
        );

        shuffled.slice(0, 5).forEach((element, index) => {
            setTimeout(() => {
                element.classList.add('hack-text-fall');
            }, 1800 + index * 350);
        });
    }

    // Electrical sparks.
    const sparkContainer = overlay.querySelector('.hack-sparks');

    let sparkInterval = null;

    if (!reducedMotion) {

        function createSpark() {
            const spark = document.createElement('span');

            spark.className = 'hack-spark';
            spark.style.left = `${Math.random() * 100}%`;
            spark.style.top = `${Math.random() * 80}%`;

            spark.style.setProperty(
                '--spark-rotation',
                `${Math.random() * 360}deg`
            );

            sparkContainer.appendChild(spark);

            setTimeout(() => spark.remove(), 900);
        }

        sparkInterval = setInterval(createSpark, 140);

        setTimeout(() => {
            clearInterval(sparkInterval);
        }, 5000);

    }

    // Broken screen appears.
    setTimeout(() => {
        overlay.classList.add('hack-cracked');
    }, 2300);

    // Critical security warning.
    setTimeout(() => {
        overlay.classList.add('hack-critical');
    }, 3500);

    // Fade away the hacking screen.
    setTimeout(() => {
        overlay.classList.add('hack-fade-out');
    }, 8500);

    // Remove overlay and restore the original website.
    setTimeout(() => {

    // Start the transition.
    overlay.classList.add('hack-transition-out');

    setTimeout(() => {

        overlay.remove();

        document.querySelectorAll('.hack-text-fall').forEach(element => {
            element.classList.remove('hack-text-fall');
        });

        showHackJoke();

    }, 1800);

    }, 8500);


    // Final joke screen.
    function showHackJoke() {

        const jokeScreen = document.createElement('div');

        jokeScreen.className = 'hack-joke-screen';

        jokeScreen.innerHTML = `
            <div class="hack-joke-content">
                <h1>JUST KIDDING! 😂</h1>
                <p>Your system is perfectly safe.</p>
                <span>NO HACKERS WERE INVOLVED.</span>
            </div>
        `;

        document.body.appendChild(jokeScreen);

        setTimeout(() => {

            jokeScreen.classList.add('hack-joke-fade-out');

            setTimeout(() => {

                jokeScreen.remove();

                window.hackSequenceRunning = false;

            }, 1500);

        }, 4000);

    }

}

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
        { text: '→ hello, world',            cls: 'ok'  },
        { text: '# Welcome to my portfolio #', cls: 'ok'  }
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
/* ============================================================
   PERSIAN / ENGLISH LANGUAGE SWITCHER
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    const langToggle = document.getElementById('langToggle');
    if (!langToggle) return;

    const langLabel = langToggle.querySelector('.lang-current');
    const htmlEl = document.documentElement;

    /* ---------- Translation dictionary ---------- */
    const translations = {
        en: {
            'nav.experience': 'Experience',
            'nav.technologies': 'Technologies',
            'nav.education': 'Education',
            'nav.projects': 'Projects',
            'nav.skills': 'Skills',
            'nav.contact': 'Contact',

            'hero.tag': 'Software Engineer & Web Developer',
            'hero.name': 'Aslan Rismani',
            'hero.subtitle': 'Graduated Bachelor degree program in Computer Science with strong interest in software and website development specially intelligent systems. Experienced in programming with C#, C++, Python and Arduino projects. Highly motivated to continue research-oriented studies in Computer Engineering at the MSc level.',
            'hero.location': 'Tabriz, Iran',
            'hero.phone': '+98 938-806-2952',
            'hero.email': 'rismani.aslan@gmail.com',
            'hero.born': '',
            'hero.linkedin': 'LinkedIn',
            'hero.copyEmail': 'Copy email',

            'section.experience': 'Experience',
            'section.technologies': 'Technologies and Tools',
            'section.education': 'Education',
            'section.projects': 'Projects',
            'section.skills': 'Skills and Languages',
            'section.contact': 'Activities & Interests',

            'exp1.title': 'Software Engineer and Website Development',
            'exp1.company': 'Freelance',
            'exp1.date': 'October 2025 – Present',
            'exp1.detail1': 'Experiencing new skills and techniques in programming field. As shown in the projects section below, finishing fully functional and systematic based websites are recorded in my portfolio.',
            'exp1.detail2': 'I was able to achieve my skills facing different oppurtunities while challenging myself to create inovative ways to provide comfort for business managers.',

            'exp2.title': 'Video Editor & Content Creator',
            'exp2.company': 'Demir Content Development',
            'exp2.date': 'Jul 2023 – Mar 2024',
            'exp2.detail1': 'Developed and published media for YouTube and Instagram to advertise a metaverse-based English language learning game.',
            'exp2.detail2': 'Led a team of 3 (Graphic Designer, Admin, Animator) to efficiently achieve content goals ahead of schedule.',

            'exp3.title': '3D Printing Workshop (Co-operative)',
            'exp3.company': 'Tabriz, Iran - www.preastic.ir',
            'exp3.date': 'Dec 2024 – Present',
            'exp3.detail1': 'Established a 3D printing farm producing useful items from recycled PET filament made from discarded plastic bottles.',
            'exp3.detail2': 'Grew the operation from a single printer to a custom four-machine setup.',
            'exp3.detail3': 'Achieved strong sales while making a meaningful effect on environment by upcycling plastic waste.',

            'exp4.title': 'Triathlon & Paratriathlon Technical Official',
            'exp4.company': 'Iran Triathlon Federation',
            'exp4.date': 'Oct 2022 – Present',
            'exp4.detail1': 'Participated in national and international events as Chief, Assistant and Volunteer Technical Official.',
            'exp4.detail2': 'Ensured fair play and technical compliance across seasonal Triathlon and Duathlon competitions.',
            
            'edu1.title': 'Bachelor of Computer - Software Engineering',
            'edu1.institution': 'Islamic Azad University of Tabriz',
            'edu1.date': 'Sep 2023 – Jun 2026',
            'edu1.gpa': 'GPA: 3.70 (16.19 / 20)',
            'edu1.courses': 'Relevant Courses: C# (.NET), Computer Networks, Arena Simulation, Software Engineering, C++, JavaScript Fundamentals',

            'edu2.title': 'Associate Degree in Computer Software',
            'edu2.institution': 'Islamic Azad University of Tabriz',
            'edu2.date': 'Sep 2019 – Feb 2023',
            'edu2.gpa': 'GPA: 3.11 (14.53 / 20)',
            'edu2.courses': 'Relevant Courses: Basics of C++, Python Fundamentals, Visual Basic, Networking',

            'proj1.title': 'Vaziwr Studio (Photography)',
            'proj1.stack': 'C# ASP.NET (Razor Pages) · SQL · HTML · CSS · JS',
            'proj1.desc': 'A system based on customer appointments, managing clients using admin profile, booking sections and admin side with variety of options. Using an interactive UI/UX for visual beauty and simplicity for client comfort. Accessible through VAZIWR studio.',

            'proj2.title': 'Business Website (3D Printing)',
            'proj2.stack': 'C# ASP.NET (Razor Pages) · SQL · HTML · CSS · JS',
            'proj2.desc': 'Fully functional platform allowing clients to upload 3D files and receive instant price quotes. Including different sections for introducing the services. Active backgrounds that visually effect UI of the website. Status is currently live and operational. Preastic Website',

            'proj3.title': 'Vehicle Maintenance PWA',
            'proj3.stack': 'C# ASP.NET · SQLite · HTML · CSS · JS',
            'proj3.desc': 'Algorithm-based application that calculates various vehicle component health (engine oil, brake pads, coolant, etc). Designed and delivered as personal university project.',

            'proj4.title': 'WALTON Barber Shop Webpage',
            'proj4.stack': 'HTML · CSS · JS',
            'proj4.desc': 'An small scale webpage which is connected to a QR Code, 3D printed on a business card designed for the barber shop to provide better interaction with customers. The webpage is running locally on GitHub IO pages section.',

            'proj5.title': 'Custom 3D Printing Machine',
            'proj5.stack': 'Arduino IDE · C++ · Blender',
            'proj5.desc': 'Built a low-budget 3D printer from scratch, focusing on wiring electro-motors, power supply, LCD controller, and Arduino MEGA integration.',

            'proj6.title': 'Athlete Registration App',
            'proj6.stack': 'C# · Windows Form Application · .NET',
            'proj6.desc': 'CRUD application for triathlon athletes. Stores individual data securely and reduces paper usage during race events.',

            'proj7.title': 'Simple Functional Windows Calculator',
            'proj7.stack': 'C# · Windows Form Application · .NET',
            'proj7.desc': 'Supports basic and advanced operations with input validation, history tracking, and clear color-coded UI elements.',

            'proj8.title': 'Digital Clock System',
            'proj8.stack': 'Arduino IDE · C++',
            'proj8.desc': 'Developed a digital clock with LCD display and time-adjustment buttons on a separate interpreter circuit board.',

            'skills.technical': 'Technical Skills',
            'skills.soft': 'Soft Skills',
            'skills.software': 'Software',
            'skills.softSkills': 'Soft Skills',
            'skills.languages': 'Languages',

            'lang.azerbaijani': 'Azerbaijani',
            'lang.persian': 'Persian',
            'lang.english': 'English',
            'lang.turkish': 'Turkish',
            'lang.german': 'German',
            'lang.italian': 'Italian',
            'lang.native': 'Native',
            'lang.b2': 'B2',
            'lang.a2b1': 'A2.2 - B1.1',
            'lang.a1': 'A1 (Learning)',

            'contact.activities': 'Activities & Interests',
            'contact.activitiesText': 'Musical instruments player · Sports (Motorcycle riding, Triathlon) · Travel',
            'contact.email': 'rismani.aslan@gmail.com',
            'contact.phone': '+98 938-806-2952',
            'contact.copyright': '© 2026 Aslan Rismani. Made with 💖',

            'footer.brand': 'Aslan Rismani',
            'footer.navExperience': 'Experience',
            'footer.navTechnologies': 'Technologies',
            'footer.navProjects': 'Projects',
            'footer.navSkills': 'Skills',
            'footer.navContact': 'Contact',
            'footer.copy': '© 2026'
        },

        fa: {
            'nav.experience': 'تجربه‌ها',
            'nav.technologies': 'تکنولوژی',
            'nav.education': 'تحصیلات',
            'nav.projects': 'پروژه‌ها',
            'nav.skills': 'مهارت‌ها',
            'nav.contact': 'تماس',

            'hero.tag': 'مهندس نرم‌افزار و توسعه وب',
            'hero.name': 'اصلان ریسمانی',
            'hero.subtitle': 'فارغ‌التحصیل مقطع کارشناسی رشته مهندسی نرم‌افزار با علاقه‌ی زیاد به توسعه نرم‌افزار و وب‌سایت، به‌ویژه سیستم‌های هوشمند. دارای تجربه در برنامه‌نویسی با C#، C++، Python و پروژه‌های آردوینو. بسیار مشتاق به ادامه تحصیل در مقطع کارشناسی ارشد مهندسی کامپیوتر با رویکرد پژوهشی.',
            'hero.location': 'تبریز، ایران',
            'hero.phone': '‎+98 938-806-2952',
            'hero.email': 'rismani.aslan@gmail.com',
            'hero.born': '',
            'hero.linkedin': 'لینکدین',
            'hero.copyEmail': 'کپی ایمیل',

            'section.experience': 'تجربه‌ها',
            'section.technologies': 'تکنولوژی‌ و ابزارها',
            'section.education': 'تحصیلات',
            'section.projects': 'پروژه‌ها',
            'section.skills': 'مهارت‌ها و زبان‌ها',
            'section.contact': 'فعالیت‌ها و علایق',

            'exp1.title': 'مهندس نرم‌افزار و توسعه وب‌سایت',
            'exp1.company': 'فریلنس',
            'exp1.date': 'اکتبر ۲۰۲۵ – اکنون',
            'exp1.detail1': 'در حال کسب مهارت‌ها و تکنیک‌های جدید در حوزه برنامه‌نویسی. همان‌طور که در بخش پروژه‌ها در پایین مشاهده می‌شود، وب‌سایت‌های کاملاً کاربردی و سیستماتیک در نمونه‌کارهای من ثبت شده است.',
            'exp1.detail2': 'توانستم مهارت‌های خود را با مواجهه با فرصت‌های مختلف ارتقا دهم و خودم را به ایجاد راه‌حل‌های نوآورانه برای راحتی مدیران کسب‌وکار به چالش بکشم.',

            'exp2.title': 'تدوینگر ویدیو و تولیدکننده محتوا',
            'exp2.company': 'شرکت توسعه محتوا دمیر',
            'exp2.date': 'جولای ۲۰۲۳ – مارس ۲۰۲۴',
            'exp2.detail1': 'تولید و انتشار محتوا برای یوتیوب و اینستاگرام جهت تبلیغ یک بازی آموزش زبان انگلیسی مبتنی بر متاورس.',
            'exp2.detail2': 'رهبری تیمی سه‌نفره (طراح گرافیک، مدیر، انیماتور) برای دستیابی کارآمد به اهداف محتوایی پیش از موعد مقرر.',

            'exp3.title': 'کارگاه چاپ سه‌بعدی (تعاونی)',
            'exp3.company': 'تبریز، ایران - www.preastic.ir',
            'exp3.date': 'دسامبر ۲۰۲۴ – اکنون',
            'exp3.detail1': 'راه‌اندازی یک مزرعه چاپ سه‌بعدی برای تولید اقلام کاربردی از فیلامنت PET بازیافتی ساخته‌شده از بطری‌های پلاستیکی دورریخته.',
            'exp3.detail2': 'توسعه عملیات از یک پرینتر به یک راه‌اندازی سفارشی چهار دستگاهی.',
            'exp3.detail3': 'دستیابی به فروش قوی همراه با تأثیر معنادار بر محیط‌زیست از طریق بازیافت زباله‌های پلاستیکی.',

            'exp4.title': 'داور فنی سه‌گانه و پارا سه‌گانه',
            'exp4.company': 'فدراسیون سه‌گانه ایران',
            'exp4.date': 'اکتبر ۲۰۲۲ – اکنون',
            'exp4.detail1': 'شرکت در رویدادهای ملی و بین‌المللی به عنوان داور ارشد، دستیار و داوطلب فنی.',
            'exp4.detail2': 'تضمین بازی جوانمردانه و انطباق فنی در مسابقات فصلی سه‌گانه و دوگانه.',

            'edu1.title': 'کارشناسی مهندسی کامپیوتر - نرم‌افزار',
            'edu1.institution': 'دانشگاه آزاد اسلامی تبریز',
            'edu1.date': 'سپتامبر ۲۰۲۳ – ژوئن ۲۰۲۶',
            'edu1.gpa': 'معدل: ۳٫۷۰ (۱۶٫۱۹ از ۲۰)',
            'edu1.courses': 'دروس مرتبط: C# (.NET)، شبکه‌های کامپیوتری، شبیه‌سازی آرنا، مهندسی نرم‌افزار، C++، مبانی جاوااسکریپت',

            'edu2.title': 'کاردانی نرم‌افزار کامپیوتر',
            'edu2.institution': 'دانشگاه آزاد اسلامی تبریز',
            'edu2.date': 'سپتامبر ۲۰۱۹ – فوریه ۲۰۲۳',
            'edu2.gpa': 'معدل: ۳٫۱۱ (۱۴٫۵۳ از ۲۰)',
            'edu2.courses': 'دروس مرتبط: مبانی C++، مبانی Python، ویژوال بیسیک، شبکه‌ها',

            'proj1.title': 'استودیو وازیور (عکاسی)',
            'proj1.stack': 'C# ASP.NET (Razor Pages) · SQL · HTML · CSS · JS',
            'proj1.desc': 'سیستمی مبتنی بر نوبت‌دهی مشتریان، مدیریت مشتریان با پروفایل مدیر، بخش‌های رزرو و سمت مدیر با گزینه‌های متنوع. استفاده از رابط کاربری تعاملی برای زیبایی بصری و سادگی راحتی مشتری. قابل دسترسی از طریق استودیو وازیور.',

            'proj2.title': 'وب‌سایت کسب‌وکار (چاپ سه‌بعدی)',
            'proj2.stack': 'C# ASP.NET (Razor Pages) · SQL · HTML · CSS · JS',
            'proj2.desc': 'پلتفرم کاملاً کاربردی که به مشتریان امکان آپلود فایل‌های سه‌بعدی و دریافت قیمت فوری را می‌دهد. شامل بخش‌های مختلف برای معرفی خدمات. پس‌زمینه‌های فعال که بر رابط کاربری وب‌سایت تأثیر می‌گذارند. وضعیت فعلاً فعال و عملیاتی است. وب‌سایت Preastic',

            'proj3.title': 'PWA نگهداری خودرو',
            'proj3.stack': 'C# ASP.NET · SQLite · HTML · CSS · JS',
            'proj3.desc': 'برنامه مبتنی بر الگوریتم که سلامت اجزای مختلف خودرو (روغن موتور، لنت ترمز، مایع خنک‌کننده و غیره) را محاسبه می‌کند. به عنوان پروژه دانشگاهی شخصی طراحی و ارائه شده است.',

            'proj4.title': 'صفحه وب پیرایشگاه والتون',
            'proj4.stack': 'HTML · CSS · JS',
            'proj4.desc': 'صفحه وب با مقیاس کوچک که به یک کیو آر کد متصل شده است، پرینت سه‌بعدی شده بر روی کارت ویزیت طراحی شده برای ارتباط موثر با مشتریان. این صفحه وب در بخش صفحات گیت‌هاب راه‌اندازی شده است.',
            
            'proj5.title': 'دستگاه چاپ سه‌بعدی سفارشی',
            'proj5.stack': 'Arduino IDE · C++ · Blender',
            'proj5.desc': 'ساخت یک پرینتر سه‌بعدی کم‌هزینه از صفر، با تمرکز بر سیم‌کشی الکتروموتورها، منبع تغذیه، کنترلر LCD و یکپارچه‌سازی آردوینو MEGA.',

            'proj6.title': 'اپلیکیشن ثبت‌نام ورزشکاران',
            'proj6.stack': 'C# · Windows Form Application · .NET',
            'proj6.desc': 'برنامه CRUD برای ورزشکاران سه‌گانه. داده‌های فردی را به‌طور ایمن ذخیره می‌کند و مصرف کاغذ را در طول رویدادهای مسابقه کاهش می‌دهد.',

            'proj7.title': 'ماشین‌حساب ساده و کاربردی ویندوز',
            'proj7.stack': 'C# · Windows Form Application · .NET',
            'proj7.desc': 'از عملیات پایه و پیشرفته با اعتبارسنجی ورودی، پیگیری تاریخچه و عناصر رابط کاربری رنگی شفاف پشتیبانی می‌کند.',

            'proj8.title': 'سیستم ساعت دیجیتال',
            'proj8.stack': 'Arduino IDE · C++',
            'proj8.desc': 'ساخت یک ساعت دیجیتال با نمایشگر LCD و دکمه‌های تنظیم زمان روی یک برد مدار مفسر جداگانه.',

            'skills.technical': 'مهارت‌های فنی',
            'skills.soft': 'مهارت‌های نرم',
            'skills.software': 'نرم‌افزار',
            'skills.softSkills': 'مهارت‌های نرم',
            'skills.languages': 'زبان‌ها',

            'lang.azerbaijani': 'آذربایجانی',
            'lang.persian': 'فارسی',
            'lang.english': 'انگلیسی',
            'lang.turkish': 'ترکی',
            'lang.german': 'آلمانی',
            'lang.italian': 'ایتالیایی',
            'lang.native': 'زبان مادری',
            'lang.b2': 'B2',
            'lang.a2b1': 'A2.2 - B1.1',
            'lang.a1': 'A1 (در حال یادگیری)',

            'contact.activities': 'فعالیت‌ها و علایق',
            'contact.activitiesText': 'نوازنده ساز · ورزش (موتورسواری، سه‌گانه) · سفر',
            'contact.email': 'rismani.aslan@gmail.com',
            'contact.phone': '‎+98 938-806-2952',
            'contact.copyright': '© ۲۰۲۶ اصلان ریسمانی. ساخته شده با 💖',

            'footer.brand': 'اصلان ریسمانی',
            'footer.navExperience': 'تجربه‌ها',
            'footer.navTechnologies': 'تکنولوژی',
            'footer.navProjects': 'پروژه‌ها',
            'footer.navSkills': 'مهارت‌ها',
            'footer.navContact': 'تماس',
            'footer.copy': '© ۲۰۲۶'
        }
    };

    /* ---------- Core apply function ---------- */
    const applyLanguage = (lang) => {
        // 1. Set <html> attributes
        htmlEl.lang = lang;
        htmlEl.dir = lang === 'fa' ? 'rtl' : 'ltr';

        // 2. Update the toggle label
        if (langLabel) {
            langLabel.textContent = lang === 'fa' ? 'FA' : 'EN';
        }

        // 3. Swap all translatable text
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const value = translations[lang][key];
            if (value !== undefined) {
                el.textContent = value;
            }
        });

        // 4. Swap HTML-bearing elements (links, bold, etc.)
        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            const key = el.getAttribute('data-i18n-html');
            const value = translations[lang][key];
            if (value !== undefined) {
                el.innerHTML = value;
            }
        });

        // 5. Persist the choice
        localStorage.setItem('portfolio-lang', lang);
    };

    /* ---------- Initialize ---------- */
    const savedLang = localStorage.getItem('portfolio-lang') || 'en';
    applyLanguage(savedLang);

    /* ---------- Toggle handler ---------- */
    langToggle.addEventListener('click', () => {
        const current = htmlEl.lang === 'fa' ? 'fa' : 'en';
        const next = current === 'fa' ? 'en' : 'fa';
        applyLanguage(next);
    });

});