/* =========================================================
   NAKUL THAKUR — PORTFOLIO SCRIPTS
   Vanilla JavaScript, no dependencies.
   ---------------------------------------------------------
   1. Helpers
   2. Mobile navigation
   3. Header state & back-to-top button
   4. Active navigation link
   5. Typing animation
   6. Scroll reveal
   7. Copy email button
   8. Contact form
   9. Footer year
   --- NEW v2 ---
   10. Intro loader
   11. Custom cursor
   12. Magnetic buttons
   13. Section theme switch (dark / light)
   14. Local clock
========================================================= */

(function () {
    "use strict";

    /* =====================================================
       1. HELPERS
    ===================================================== */

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // NEW v2: true for a mouse or trackpad, false for touch screens
    const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;


    /* =====================================================
       2. MOBILE NAVIGATION
    ===================================================== */

    function initNavigation() {
        const toggle = $(".menu-toggle");
        const menu = $("#primary-navigation");
        const navbar = $(".navbar");

        if (!toggle || !menu || !navbar) return;

        const desktopQuery = window.matchMedia("(min-width: 900px)");

        function isOpen() {
            return toggle.getAttribute("aria-expanded") === "true";
        }

        function setMenuState(open, { returnFocus = false } = {}) {
            menu.classList.toggle("is-open", open);
            toggle.setAttribute("aria-expanded", String(open));
            toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");

            if (!open && returnFocus) toggle.focus();
        }

        // Open or close with the hamburger button
        toggle.addEventListener("click", () => setMenuState(!isOpen()));

        // Close after choosing a link
        $$("a", menu).forEach((link) => {
            link.addEventListener("click", () => setMenuState(false));
        });

        // Close with Escape and return focus to the button
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && isOpen()) {
                setMenuState(false, { returnFocus: true });
            }
        });

        // Close when tapping outside the navigation
        document.addEventListener("click", (event) => {
            if (isOpen() && !navbar.contains(event.target)) {
                setMenuState(false);
            }
        });

        // Reset the menu when the screen grows to desktop size
        desktopQuery.addEventListener("change", (event) => {
            if (event.matches) setMenuState(false);
        });
    }


    /* =====================================================
       3. HEADER STATE & BACK-TO-TOP BUTTON
       One scroll listener, throttled with requestAnimationFrame
    ===================================================== */

    function initScrollState() {
        const header = $("#site-header");
        const backToTop = $(".back-to-top");
        const progress = $(".scroll-progress"); // NEW v2
        let ticking = false;

        function update() {
            const y = window.scrollY;

            if (header) header.classList.toggle("is-scrolled", y > 10);
            if (backToTop) backToTop.classList.toggle("is-visible", y > 600);

            // NEW v2: scroll progress bar
            if (progress) {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
            }

            ticking = false;
        }

        window.addEventListener("scroll", () => {
            if (!ticking) {
                window.requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });

        update();
    }


    /* =====================================================
       4. ACTIVE NAVIGATION LINK
       Highlights the link for the section in the middle of the screen
    ===================================================== */

    function initActiveLinks() {
        const links = $$(".nav-link");
        const sections = links
            .map((link) => document.querySelector(link.getAttribute("href")))
            .filter(Boolean);

        if (!sections.length || !("IntersectionObserver" in window)) return;

        function setActive(id) {
            links.forEach((link) => {
                const active = link.getAttribute("href") === `#${id}`;
                link.classList.toggle("is-active", active);

                if (active) {
                    link.setAttribute("aria-current", "true");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, {
            rootMargin: "-45% 0px -50% 0px"
        });

        sections.forEach((section) => observer.observe(section));
    }


    /* =====================================================
       5. TYPING ANIMATION
       Words come from the data-words attribute, separated by "|"
    ===================================================== */

    function initTyping() {
        const target = $(".typed");
        if (!target) return;

        const words = (target.dataset.words || "")
            .split("|")
            .map((word) => word.trim())
            .filter(Boolean);

        if (words.length < 2 || prefersReducedMotion) return;

        const TYPE_SPEED = 65;
        const DELETE_SPEED = 35;
        const HOLD_TIME = 1700;
        const GAP_TIME = 350;

        let wordIndex = 0;
        let charIndex = words[0].length;
        let deleting = true;

        function tick() {
            const word = words[wordIndex];

            if (deleting) {
                charIndex -= 1;
            } else {
                charIndex += 1;
            }

            target.textContent = word.slice(0, charIndex);

            let delay = deleting ? DELETE_SPEED : TYPE_SPEED;

            if (!deleting && charIndex === word.length) {
                deleting = true;
                delay = HOLD_TIME;
            } else if (deleting && charIndex === 0) {
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                delay = GAP_TIME;
            }

            window.setTimeout(tick, delay);
        }

        // Show the first word, then start cycling
        window.setTimeout(tick, HOLD_TIME);
    }


    /* =====================================================
       6. SCROLL REVEAL
       Elements with .reveal fade in once when scrolled into view.
       Children of [data-stagger] get a small cascading delay.
    ===================================================== */

    // NEW v2: waits for the intro loader before revealing anything
    async function initReveal(introDone) {
        await introDone;

        const items = $$(".reveal");
        if (!items.length) return;

        $$("[data-stagger]").forEach((group) => {
            $$(".reveal", group).forEach((item, index) => {
                item.style.setProperty("--delay", `${Math.min(index * 80, 400)}ms`);
            });
        });

        const showAll = () => items.forEach((item) => item.classList.add("is-visible"));

        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            showAll();
            return;
        }

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    obs.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        });

        items.forEach((item) => observer.observe(item));
    }


    /* =====================================================
       7. COPY EMAIL BUTTON
    ===================================================== */

    function initCopyButtons() {
        $$("[data-copy]").forEach((button) => {
            const originalLabel = button.getAttribute("aria-label") || "Copy";

            button.addEventListener("click", async () => {
                const text = button.dataset.copy;

                try {
                    await navigator.clipboard.writeText(text);
                    button.classList.add("is-copied");
                    button.setAttribute("aria-label", "Copied to clipboard");
                } catch (error) {
                    // Clipboard blocked: fall back to opening the email app
                    window.location.href = `mailto:${text}`;
                    return;
                }

                window.setTimeout(() => {
                    button.classList.remove("is-copied");
                    button.setAttribute("aria-label", originalLabel);
                }, 2000);
            });
        });
    }


    /* =====================================================
       8. CONTACT FORM
       - data-endpoint empty  -> opens the visitor's email app (mailto)
       - data-endpoint set    -> sends to that URL (e.g. Formspree)
    ===================================================== */

    function initContactForm() {
        const form = $("#contact-form");
        if (!form) return;

        const endpoint = (form.dataset.endpoint || "").trim();
        const ownerEmail = form.dataset.email;
        const status = $(".form-status", form);
        const note = $(".form-note", form);
        const submitButton = $("button[type='submit']", form);
        const submitLabel = $(".btn__label", form);
        const honeypot = form.elements._gotcha;

        const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (endpoint && note) {
            note.textContent = "Your message goes straight to my inbox.";
        }

        const rules = {
            name(value) {
                if (!value) return "Please enter your name.";
                if (value.length < 2) return "Your name looks too short.";
                return "";
            },
            email(value) {
                if (!value) return "Please enter your email address.";
                if (!EMAIL_PATTERN.test(value)) return "Please enter a valid email address.";
                return "";
            },
            message(value) {
                if (!value) return "Please write a message.";
                if (value.length < 10) return "Your message should be at least 10 characters.";
                return "";
            }
        };

        function validateField(field) {
            const rule = rules[field.name];
            if (!rule) return true;

            const message = rule(field.value.trim());
            const errorElement = document.getElementById(`${field.id}-error`);

            field.setAttribute("aria-invalid", String(Boolean(message)));
            if (errorElement) errorElement.textContent = message;

            return !message;
        }

        function setStatus(message, type) {
            status.textContent = message;
            status.classList.toggle("is-success", type === "success");
            status.classList.toggle("is-error", type === "error");
        }

        // Re-check a field as the user fixes it
        form.addEventListener("input", (event) => {
            const field = event.target;
            if (field.getAttribute("aria-invalid") === "true") validateField(field);
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            // Quietly ignore bots that fill the hidden field
            if (honeypot && honeypot.value) return;

            const fields = Object.keys(rules).map((name) => form.elements[name]);
            const results = fields.map(validateField);
            const firstInvalid = fields[results.indexOf(false)];

            if (firstInvalid) {
                setStatus("Please fix the highlighted fields.", "error");
                firstInvalid.focus();
                return;
            }

            const data = {
                name: form.elements.name.value.trim(),
                email: form.elements.email.value.trim(),
                subject: form.elements.subject.value.trim(),
                message: form.elements.message.value.trim()
            };

            // Option A: no endpoint, open the email app
            if (!endpoint) {
                const subject = data.subject || `Portfolio message from ${data.name}`;
                const body = `${data.message}\n\n— ${data.name} (${data.email})`;

                window.location.href =
                    `mailto:${ownerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

                setStatus(`Your email app should open now. If it doesn't, write to ${ownerEmail}.`, "success");
                return;
            }

            // Option B: send to the form service
            submitButton.disabled = true;
            submitLabel.textContent = "Sending…";
            setStatus("", null);

            try {
                const response = await fetch(endpoint, {
                    method: "POST",
                    headers: { Accept: "application/json" },
                    body: new FormData(form)
                });

                if (!response.ok) throw new Error(`Request failed: ${response.status}`);

                form.reset();
                setStatus("Thanks! Your message has been sent. I'll reply soon.", "success");
            } catch (error) {
                setStatus(`Sorry, something went wrong. Please email me at ${ownerEmail}.`, "error");
            } finally {
                submitButton.disabled = false;
                submitLabel.textContent = "Send message";
            }
        });
    }


    /* =====================================================
       9. FOOTER YEAR
    ===================================================== */

    function initYear() {
        const year = $("#year");
        if (year) year.textContent = String(new Date().getFullYear());
    }


    /* =====================================================
       10. NEW v2: INTRO LOADER
       Counts to 100% once per visit. It never finishes before
       the page has loaded (or 3 seconds pass), then slides away.
    ===================================================== */

    function initLoader() {
        const root = document.documentElement;
        const loader = $(".loader");
        const count = $("#loader-count");

        const markLoaded = () => document.body.classList.add("is-loaded");

        if (!loader || !count || root.classList.contains("skip-intro")) {
            if (loader) loader.remove();
            markLoaded();
            return Promise.resolve();
        }

        return new Promise((resolve) => {
            const MIN_TIME = 1200;
            const MAX_WAIT = 3000;
            const start = performance.now();
            let pageLoaded = document.readyState === "complete";
            let shown = 0;

            window.addEventListener("load", () => { pageLoaded = true; }, { once: true });
            document.body.style.overflow = "hidden";

            function finish() {
                try {
                    sessionStorage.setItem("nt-intro-seen", "1");
                } catch (error) {
                    // Storage blocked: the intro will simply show again next visit
                }

                window.setTimeout(() => {
                    loader.classList.add("is-done");
                    document.body.style.overflow = "";
                    markLoaded();
                    resolve();
                    window.setTimeout(() => loader.remove(), 1000);
                }, 250);
            }

            function step(now) {
                const elapsed = now - start;
                const ready = pageLoaded || elapsed > MAX_WAIT;
                const timeProgress = Math.min(elapsed / MIN_TIME, 1) * 100;
                const target = ready ? timeProgress : Math.min(timeProgress, 90);

                shown += (target - shown) * 0.15;
                if (ready && elapsed >= MIN_TIME && shown > 99.5) shown = 100;

                count.textContent = String(Math.round(shown));

                if (shown < 100) {
                    window.requestAnimationFrame(step);
                } else {
                    finish();
                }
            }

            window.requestAnimationFrame(step);
        });
    }


    /* =====================================================
       11. NEW v2: CUSTOM CURSOR
       A small circle that trails the mouse and grows over
       anything clickable. The normal cursor stays visible.
    ===================================================== */

    function initCursor() {
        const cursor = $(".cursor");
        if (!cursor || !hasFinePointer || prefersReducedMotion) return;

        const HOVER_TARGETS = "a, button, input, textarea, label, [data-cursor]";
        let mouseX = 0;
        let mouseY = 0;
        let cursorX = 0;
        let cursorY = 0;
        let running = false;

        function render() {
            // Move 20% of the remaining distance each frame for a smooth trail
            cursorX += (mouseX - cursorX) * 0.2;
            cursorY += (mouseY - cursorY) * 0.2;
            cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;

            if (Math.abs(mouseX - cursorX) > 0.1 || Math.abs(mouseY - cursorY) > 0.1) {
                window.requestAnimationFrame(render);
            } else {
                running = false;
            }
        }

        window.addEventListener("pointermove", (event) => {
            if (event.pointerType !== "mouse") return;

            mouseX = event.clientX;
            mouseY = event.clientY;

            if (!cursor.classList.contains("is-visible")) {
                cursorX = mouseX;
                cursorY = mouseY;
                cursor.classList.add("is-visible");
            }

            if (!running) {
                running = true;
                window.requestAnimationFrame(render);
            }
        }, { passive: true });

        document.addEventListener("pointerover", (event) => {
            cursor.classList.toggle("is-hover", Boolean(event.target.closest(HOVER_TARGETS)));
        });

        document.documentElement.addEventListener("mouseleave", () => {
            cursor.classList.remove("is-visible");
        });
    }


    /* =====================================================
       12. NEW v2: MAGNETIC BUTTONS
       Elements with data-magnetic lean toward the mouse.
    ===================================================== */

    function initMagnetic() {
        if (!hasFinePointer || prefersReducedMotion) return;

        $$("[data-magnetic]").forEach((element) => {
            element.addEventListener("pointermove", (event) => {
                const box = element.getBoundingClientRect();
                const offsetX = event.clientX - (box.left + box.width / 2);
                const offsetY = event.clientY - (box.top + box.height / 2);

                element.style.transform = `translate(${offsetX * 0.25}px, ${offsetY * 0.35}px)`;
            });

            element.addEventListener("pointerleave", () => {
                element.style.transform = "";
            });
        });
    }


    /* =====================================================
       13. NEW v2: SECTION THEME SWITCH
       When a section with data-theme="light" reaches the middle
       of the screen, the whole page fades to the light theme.
    ===================================================== */

    function initThemeSwitch() {
        const sections = $$("main > section");
        if (!sections.some((section) => section.dataset.theme) || !("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    document.body.classList.toggle("theme-light", entry.target.dataset.theme === "light");
                }
            });
        }, {
            rootMargin: "-50% 0px -50% 0px"
        });

        sections.forEach((section) => observer.observe(section));
    }


    /* =====================================================
       14. NEW v2: LOCAL CLOCK (India Standard Time)
    ===================================================== */

    function initClock() {
        const clock = $("#local-time");
        if (!clock) return;

        const formatter = new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });

        function update() {
            clock.textContent = formatter.format(new Date()).toUpperCase();
        }

        update();
        window.setInterval(update, 30000);
    }


    /* =====================================================
       START
    ===================================================== */

    const introDone = initLoader(); // NEW v2

    initNavigation();
    initScrollState();
    initActiveLinks();
    initTyping();
    initReveal(introDone);
    initCopyButtons();
    initContactForm();
    initYear();

    // NEW v2
    initCursor();
    initMagnetic();
    initThemeSwitch();
    initClock();

})();
