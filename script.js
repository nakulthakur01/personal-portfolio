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
   10. Intro (cinematic, v3) + 3D lightning bolt
   11. Custom cursor
   12. Magnetic buttons
   13. Section theme switch (dark / light)
   14. Local clock
   --- NEW v4 ---
   15. Theme toggle (dark / light, saved in localStorage)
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
       8. CONTACT FORM (v3: reliable delivery via Formspree)
       - data-endpoint empty  -> opens the visitor's email app (mailto)
       - data-endpoint set    -> sends to Formspree, which emails the
         message to you. The form ID is public by design (it is not
         a password), so no secret is exposed in this file.
    ===================================================== */

    function initContactForm() {
        const form = $("#contact-form");
        if (!form) return;

        const rawEndpoint = (form.dataset.endpoint || "").trim();
        // NEW v4: a placeholder ID means Formspree is not connected yet. Use the
        // email-app fallback instead of pretending the message was sent.
        const endpoint = /YOUR_FORM_ID/i.test(rawEndpoint) ? "" : rawEndpoint;
        if (rawEndpoint && !endpoint) {
            console.warn("Contact form: Formspree is not connected yet. Replace YOUR_FORM_ID in index.html (data-endpoint) with your real Formspree form ID.");
        }
        const ownerEmail = form.dataset.email;
        const status = $(".form-status", form);
        const note = $(".form-note", form);
        const submitButton = $("button[type='submit']", form);
        const submitLabel = $(".btn__label", form);
        const honeypot = form.elements._gotcha;

        const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        const TIMEOUT_MS = 15000;
        const SUCCESS_TEXT = "Thank you! Your message has been sent successfully. I'll get back to you soon.";
        const FALLBACK_TEXT = `Please try again, or email me directly at ${ownerEmail}.`;
        let isSending = false;
        let lastSentAt = 0; // NEW v4: blocks an accidental second send right after a success

        if (endpoint && note) {
            note.textContent = "Your message goes straight to my inbox.";
        }

        // Developer hint: Formspree form IDs are 8 characters long
        const formId = (endpoint.match(/formspree\.io\/f\/([^/?#]+)/) || [])[1];
        if (formId && formId.length !== 8) {
            console.warn(`Contact form: the Formspree ID "${formId}" looks wrong (expected 8 characters). Copy it from your Formspree dashboard.`);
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

        function setSending(sending) {
            isSending = sending;
            submitButton.disabled = sending;
            submitButton.classList.toggle("is-loading", sending);
            submitButton.setAttribute("aria-busy", String(sending));
            submitLabel.textContent = sending ? "Sending…" : "Send message";
        }

        // Turns a failed response into a message the visitor can act on
        async function describeFailure(response) {
            let detail = "";
            try {
                const body = await response.json();
                if (Array.isArray(body.errors) && body.errors.length) {
                    detail = body.errors.map((item) => item.message).filter(Boolean).join(" ");
                } else if (body.error) {
                    detail = body.error;
                }
            } catch (error) {
                // Response was not JSON; fall through to the generic text
            }

            if (response.status === 404) {
                console.warn("Contact form: Formspree says this form does not exist. Check the ID in data-endpoint.");
                return `Sorry, the contact form isn't available right now. ${FALLBACK_TEXT}`;
            }
            if (response.status === 429) {
                return `Too many messages have been sent recently. ${FALLBACK_TEXT}`;
            }
            if (response.status === 422 && detail) {
                return `Please check your details: ${detail}`;
            }
            return `Sorry, your message couldn't be sent${detail ? ` (${detail})` : ""}. ${FALLBACK_TEXT}`;
        }

        // Re-check a field as the user fixes it
        form.addEventListener("input", (event) => {
            const field = event.target;
            if (field.getAttribute("aria-invalid") === "true") validateField(field);
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            // Ignore double clicks / double Enter while a message is on its way
            if (isSending) return;

            // NEW v4: ignore a repeat submit within a few seconds of a successful send
            if (Date.now() - lastSentAt < 8000) {
                setStatus("Your message has already been sent. Thank you! Please wait a few seconds before sending another.", "success");
                return;
            }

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

            // Option B: send to Formspree
            if (!navigator.onLine) {
                setStatus("You appear to be offline. Check your connection and try again.", "error");
                return;
            }

            const payload = new FormData();
            payload.append("name", data.name);
            payload.append("email", data.email);
            payload.append("subject", data.subject || "(no subject)");
            payload.append("message", data.message);
            // Formspree extras: email subject line and the address your "Reply" goes to
            payload.append("_subject", data.subject
                ? `Portfolio: ${data.subject}`
                : `New portfolio message from ${data.name}`);
            payload.append("_replyto", data.email);
            payload.append("_gotcha", honeypot ? honeypot.value : "");

            setSending(true);
            setStatus("", null);

            const controller = "AbortController" in window ? new AbortController() : null;
            const timer = controller ? window.setTimeout(() => controller.abort(), TIMEOUT_MS) : null;

            try {
                const response = await fetch(endpoint, {
                    method: "POST",
                    headers: { Accept: "application/json" },
                    body: payload,
                    signal: controller ? controller.signal : undefined
                });

                if (!response.ok) {
                    setStatus(await describeFailure(response), "error");
                    return; // fields are kept so the visitor can try again
                }

                form.reset();
                fields.forEach((field) => field.removeAttribute("aria-invalid"));
                lastSentAt = Date.now();
                setStatus(SUCCESS_TEXT, "success");
            } catch (error) {
                const timedOut = error && error.name === "AbortError";
                setStatus(timedOut
                    ? `The request took too long. ${FALLBACK_TEXT}`
                    : `Sorry, your message couldn't be sent because of a network problem. ${FALLBACK_TEXT}`, "error");
            } finally {
                if (timer) window.clearTimeout(timer);
                setSending(false);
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
       10. NEW v3: CINEMATIC INTRO + 3D LIGHTNING BOLT
       Replaces the old 0-100% loader. Shown once per visit.
       Phase 1-2: bolt and name appear (CSS animations).
       Phase 3: the bolt flies to its place in the hero while
       the page fades in. Any key or click skips ahead.
    ===================================================== */

    // Adds depth layers behind each bolt's front face
    function buildBolts() {
        const LAYERS = 14;
        const half = (LAYERS - 1) / 2;

        $$("[data-bolt]").forEach((spin) => {
            const front = $(".bolt__face", spin);
            if (!front || spin.dataset.built) return;
            spin.dataset.built = "true";

            front.style.transform = `translateZ(calc(${half} * var(--bolt-step)))`;

            for (let i = 1; i < LAYERS; i += 1) {
                const layer = front.cloneNode(true);
                const use = $("use", layer);

                layer.classList.replace("bolt__face", "bolt__side");
                use.setAttribute("fill", "url(#bolt-side)");
                use.removeAttribute("stroke");
                layer.style.transform = `translateZ(calc(${half - i} * var(--bolt-step)))`;

                spin.insertBefore(layer, front);
            }
        });
    }

    function initIntro() {
        const root = document.documentElement;
        const intro = $(".intro");
        const heroBolt = $(".hero__bolt");
        const heroBoltShape = heroBolt && $(".bolt", heroBolt);

        const markLoaded = () => document.body.classList.add("is-loaded");
        const showHeroBolt = () => { if (heroBolt) heroBolt.classList.add("is-ready"); };

        if (!intro || root.classList.contains("skip-intro")) {
            if (intro) intro.remove();
            showHeroBolt();
            markLoaded();
            return Promise.resolve();
        }

        return new Promise((resolve) => {
            const MIN_TIME = 1900;  // long enough to see the bolt and name
            const MAX_WAIT = 3000;  // never wait longer than this for the page
            const MOVE_TIME = 950;  // matches .intro__bolt transition in CSS
            const start = performance.now();
            const introBolt = $(".intro__bolt", intro);
            let pageLoaded = document.readyState === "complete";
            let finished = false;

            document.body.style.overflow = "hidden";
            window.addEventListener("load", () => { pageLoaded = true; }, { once: true });
            window.requestAnimationFrame(() => intro.classList.add("is-active"));

            function leave() {
                if (finished) return;
                finished = true;

                window.removeEventListener("keydown", leave);
                intro.removeEventListener("pointerdown", leave);

                try {
                    sessionStorage.setItem("nt-intro-seen", "1");
                } catch (error) {
                    // Storage blocked: the intro will simply show again next visit
                }

                // Fly the intro bolt onto the hero bolt if it is on screen
                const to = heroBoltShape && heroBoltShape.getBoundingClientRect();
                const from = introBolt && introBolt.getBoundingClientRect();
                const canMove = Boolean(to && from && to.width > 0 &&
                    to.bottom > 0 && to.top < window.innerHeight);

                if (canMove) {
                    const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
                    const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
                    const scale = to.height / from.height;
                    introBolt.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
                }

                intro.classList.add("is-leaving");
                document.body.style.overflow = "";
                markLoaded();
                resolve();

                window.setTimeout(() => {
                    showHeroBolt();
                    intro.classList.add("is-done");
                    window.setTimeout(() => intro.remove(), 400);
                }, canMove ? MOVE_TIME : 500);
            }

            window.addEventListener("keydown", leave);
            intro.addEventListener("pointerdown", leave);

            (function wait() {
                const elapsed = performance.now() - start;
                if (elapsed >= MIN_TIME && (pageLoaded || elapsed >= MAX_WAIT)) {
                    leave();
                } else {
                    window.setTimeout(wait, 100);
                }
            })();
        });
    }

    // Hero bolt: tilts toward the mouse, pauses when scrolled away
    function initHeroBolt() {
        const hero = $(".hero");
        const bolt = $(".hero__bolt");
        const shape = bolt && $(".bolt", bolt);
        if (!hero || !shape) return;

        if ("IntersectionObserver" in window) {
            new IntersectionObserver(([entry]) => {
                bolt.classList.toggle("is-paused", !entry.isIntersecting);
            }).observe(shape);
        }

        const tilt = $(".bolt__tilt", bolt);
        if (!tilt || !hasFinePointer || prefersReducedMotion) return;

        hero.addEventListener("pointermove", (event) => {
            const box = hero.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width - 0.5;
            const y = (event.clientY - box.top) / box.height - 0.5;
            tilt.style.transform = `rotateY(${x * 30}deg) rotateX(${y * -20}deg)`;
        });

        hero.addEventListener("pointerleave", () => {
            tilt.style.transform = "";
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
                // NEW v4: once the visitor picks a theme, the page stays in it
                if (entry.isIntersecting && !document.documentElement.hasAttribute("data-theme-pref")) {
                    document.body.classList.toggle("theme-light", entry.target.dataset.theme === "light");
                    syncThemeToggle();
                }
            });
        }, {
            rootMargin: "-50% 0px -50% 0px"
        });

        sections.forEach((section) => observer.observe(section));
    }


    /* =====================================================
       15. NEW v4: THEME TOGGLE (dark / light)
       - No saved choice: default look, Journey section fades to light.
       - Click the toggle: the opposite theme is applied and saved in
         localStorage. A tiny script in <head> restores it before the
         page paints, so there is no flash of the wrong theme.
    ===================================================== */

    const THEME_KEY = "nt-theme";
    const THEME_COLORS = { dark: "#070b14", light: "#efeae3" };

    function storedTheme() {
        try {
            const value = window.localStorage.getItem(THEME_KEY);
            return value === "light" || value === "dark" ? value : null;
        } catch (error) {
            return null;
        }
    }

    // The theme the visitor is looking at right now
    function currentTheme() {
        const pref = document.documentElement.getAttribute("data-theme-pref");
        if (pref) return pref;
        return document.body.classList.contains("theme-light") ? "light" : "dark";
    }

    function syncThemeToggle() {
        const button = $(".theme-toggle");
        if (!button) return;

        const mode = currentTheme();
        const label = mode === "light" ? "Switch to dark mode" : "Switch to light mode";

        button.dataset.mode = mode;
        button.setAttribute("aria-label", label);
        button.setAttribute("title", label);
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme-pref", theme);
        document.body.classList.toggle("theme-light", theme === "light");

        const color = $('meta[name="theme-color"]');
        if (color) color.setAttribute("content", THEME_COLORS[theme]);

        const scheme = $('meta[name="color-scheme"]');
        if (scheme) scheme.setAttribute("content", theme);

        syncThemeToggle();
    }

    function initThemeToggle() {
        const saved = storedTheme();
        if (saved) applyTheme(saved);
        else syncThemeToggle();

        const button = $(".theme-toggle");
        if (!button) return;

        button.addEventListener("click", () => {
            const next = currentTheme() === "light" ? "dark" : "light";

            try {
                window.localStorage.setItem(THEME_KEY, next);
            } catch (error) {
                // Storage blocked: the choice lasts until the page is closed
            }

            applyTheme(next);
        });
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

    buildBolts();                 // NEW v3
    const introDone = initIntro(); // NEW v3 (replaces initLoader)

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

    // NEW v4
    initThemeToggle();

    // NEW v3
    initHeroBolt();

})();
