
// =============================================
// DEEPTRACE AI — CINEMATIC LANDING ENGINE
// FINAL RELEASE V8
// =============================================

(() => {

    'use strict';

    function initializeLanding() {

        if (document.getElementById('dtLanding')) {
            return;
        }

        let animationId = null;
        let previousFocus = null;
        let previousInert = new Map();
        let transitioning = false;

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        const landing = document.createElement('section');

        landing.id = 'dtLanding';

        landing.setAttribute(
            'aria-label',
            'DeepTrace AI Introduction'
        );

        landing.innerHTML = `

            <div class="dt-background"></div>

            <canvas id="dtParticles"
                    aria-hidden="true">
            </canvas>

            <!-- NAVIGATION -->

            <nav class="dt-nav">

                <div class="dt-brand">

                    <div class="dt-logo">

                        <svg width="28"
                             height="28"
                             viewBox="0 0 24 24"
                             fill="none"
                             stroke="currentColor"
                             stroke-width="1.5">

                            <path d="
                                M12 2
                                L21 6
                                V12
                                C21 17 17 21 12 23
                                C7 21 3 17 3 12
                                V6 Z
                            "/>

                            <circle cx="12"
                                    cy="11"
                                    r="4"/>

                            <path d="
                                M12 5V7
                                M12 15V17
                                M6 11H8
                                M16 11H18
                            "/>

                        </svg>

                    </div>

                    DEEPTRACE AI

                </div>

                <div class="dt-version">

                    RESEARCH EDITION / V8

                </div>

                <div class="dt-online">

                    WORKSPACE AVAILABLE

                </div>

            </nav>

            <!-- HERO SECTION -->

            <div class="dt-hero">

                <div class="dt-copy">

                    <div class="dt-eyebrow">

                        ◆ AI-POWERED DIGITAL FORENSICS

                    </div>

                    <h1 class="dt-title">

                        Reality Is

                        <span>No Longer</span>

                        Obvious.

                    </h1>

                    <p class="dt-description">

                        Investigate what lies beneath digital
                        media. Explore potentially manipulated
                        images and videos through artificial
                        intelligence, facial geometry,
                        regional texture inspection and
                        digital forensic analysis.

                    </p>

                    <div class="dt-actions">

                        <button id="dtLaunch"
                                type="button">

                            LAUNCH INVESTIGATION &nbsp; →

                        </button>

                        <button id="dtAbout"
                                type="button">

                            EXPLORE CAPABILITIES

                        </button>

                    </div>

                    <p class="dt-note">

                        Browser-based processing &nbsp; · &nbsp;
                        Experimental AI analysis
                        <br>
                        No dedicated backend or paid API required.

                    </p>

                </div>

                <!-- HOLOGRAPHIC FACE -->

                <div class="dt-visual">

                    <div class="dt-orbit dt-orbit-one"></div>

                    <div class="dt-orbit dt-orbit-two"></div>

                    <div class="dt-orbit dt-orbit-three"></div>

                    <div class="dt-orbit dt-orbit-four"></div>

                    <div class="dt-radar"></div>

                    <svg class="dt-face"
                         viewBox="0 0 300 360"
                         aria-hidden="true">

                        <defs>

                            <linearGradient
                                id="dtFaceGradient"
                                x1="0%"
                                y1="0%"
                                x2="100%"
                                y2="100%">

                                <stop
                                    offset="0%"
                                    stop-color="#00e5c8"
                                    stop-opacity=".24"/>

                                <stop
                                    offset="100%"
                                    stop-color="#009aff"
                                    stop-opacity=".03"/>

                            </linearGradient>

                        </defs>

                        <g stroke="#00d9c5"
                           stroke-width="1.1"
                           fill="url(#dtFaceGradient)">

                            <!-- FACE OUTLINE -->

                            <path d="
                                M150 20
                                L100 32
                                L65 65
                                L48 115
                                L55 190
                                L82 245
                                L115 285
                                L150 315
                                L185 285
                                L218 245
                                L245 190
                                L252 115
                                L235 65
                                L200 32 Z
                            "/>

                            <!-- FACIAL GEOMETRY -->

                            <path d="
                                M150 20 L150 85
                                L100 32 L90 100
                                L65 65 L48 115
                                L90 100 L115 130
                                L150 85 L185 130
                                L210 100 L252 115
                                L235 65 L210 100
                                L200 32 L150 85
                                L150 165 L115 130
                                L90 100 L55 190
                                L115 130 L110 190
                                L150 165 L190 190
                                L185 130 L245 190
                                L210 100

                                M55 190 L110 190
                                L82 245 L115 285
                                L125 230 L110 190
                                L150 210 L190 190
                                L175 230 L185 285
                                L218 245 L190 190
                                L245 190

                                M125 230 L150 210
                                L175 230 L150 255
                                L125 230 L115 285
                                L150 255 L185 285
                                L150 315 L150 255

                                M150 165 L150 210

                                M115 130 L150 130
                                L185 130
                            "/>

                            <!-- EYES -->

                            <path d="
                                M82 132
                                Q105 110 128 132
                                Q105 148 82 132

                                M172 132
                                Q195 110 218 132
                                Q195 148 172 132
                            "/>

                            <!-- NOSE -->

                            <path d="
                                M150 140
                                L132 190
                                L150 200
                                L168 190 Z
                            "/>

                            <!-- LIPS -->

                            <path d="
                                M116 231
                                Q150 211 184 231
                                Q150 252 116 231
                                M116 231 H184
                            "/>

                        </g>

                        <g id="dtFaceNodes"></g>

                        <g stroke="#72fff0"
                           stroke-width="1.4"
                           fill="none">

                            <path d="
                                M75 115 H132 V148 H75 Z
                            "/>

                            <path d="
                                M168 115 H225 V148 H168 Z
                            "/>

                            <path d="
                                M110 215 H190 V250 H110 Z
                            "/>

                            <path d="
                                M130 153 H170 V205 H130 Z
                            "/>

                        </g>

                    </svg>

                    <div class="dt-laser"></div>

                    <div class="dt-hud dt-hud-a">

                        <strong>

                            01 / BIOMETRIC

                        </strong>

                        Facial geometry
                        <br>
                        Landmark visualization

                    </div>

                    <div class="dt-hud dt-hud-b">

                        <strong>

                            02 / INTELLIGENCE

                        </strong>

                        Synthetic media analysis
                        <br>
                        Regional inspection

                    </div>

                    <div class="dt-visual-label">

                        CONCEPTUAL SCAN VISUALIZATION

                    </div>

                </div>

            </div>

            <!-- TECHNOLOGY STRIP -->

            <div class="dt-tech-strip">

                <span>ARTIFICIAL INTELLIGENCE</span>

                <span>ONNX RUNTIME</span>

                <span>MEDIAPIPE</span>

                <span>DIGITAL FORENSICS</span>

                <span>WEB CRYPTO</span>

            </div>

            <!-- CAPABILITIES -->

            <div id="dtCapabilities"
                 class="dt-section-heading">

                <small>

                    INVESTIGATION TOOLKIT

                </small>

                <h2>

                    Beyond the Visible.

                </h2>

            </div>

            <div class="dt-features">

                <article class="dt-feature">

                    <span class="dt-feature-number">

                        01 / INTELLIGENCE

                    </span>

                    <h3>Synthetic Detection</h3>

                    <p>

                        Experimental neural model scores
                        for potentially synthetic images
                        and sampled video frames.

                    </p>

                </article>

                <article class="dt-feature">

                    <span class="dt-feature-number">

                        02 / BIOMETRIC

                    </span>

                    <h3>Facial Geometry</h3>

                    <p>

                        Explore facial landmarks,
                        triangular mesh visualization
                        and detailed face close-ups.

                    </p>

                </article>

                <article class="dt-feature">

                    <span class="dt-feature-number">

                        03 / REGIONAL

                    </span>

                    <h3>Regional Forensics</h3>

                    <p>

                        Inspect facial regions using
                        local texture, contrast and
                        edge measurements.

                    </p>

                </article>

                <article class="dt-feature">

                    <span class="dt-feature-number">

                        04 / SIGNAL

                    </span>

                    <h3>Frequency Analysis</h3>

                    <p>

                        Investigate spatial frequency
                        patterns and diagnostic
                        image visualizations.

                    </p>

                </article>

                <article class="dt-feature">

                    <span class="dt-feature-number">

                        05 / TEMPORAL

                    </span>

                    <h3>Video Inspection</h3>

                    <p>

                        Explore sampled video frames
                        and compare their individual
                        AI model scores.

                    </p>

                </article>

                <article class="dt-feature">

                    <span class="dt-feature-number">

                        06 / EVIDENCE

                    </span>

                    <h3>Forensic Reporting</h3>

                    <p>

                        Generate investigation summaries,
                        regional measurement reports
                        and digital file fingerprints.

                    </p>

                </article>

            </div>

            <!-- FOOTER -->

            <footer class="dt-footer">

                <span>

                    © 2026 DeepTrace AI —
                    Ahmad Muntaja Zubair

                </span>

                <span>

                    AI Research Prototype ·
                    Not proof of media authenticity

                </span>

            </footer>

        `;

        document.body.append(landing);

        // =====================================
        // GENERATE HOLOGRAPHIC LANDMARKS
        // =====================================

        const points = [

            [150, 20], [100, 32], [65, 65],

            [48, 115], [55, 190], [82, 245],

            [115, 285], [150, 315],

            [185, 285], [218, 245],

            [245, 190], [252, 115],

            [235, 65], [200, 32],

            [150, 85], [90, 100],

            [210, 100], [115, 130],

            [185, 130], [150, 165],

            [110, 190], [190, 190],

            [150, 210], [125, 230],

            [175, 230], [150, 255],

            [82, 132], [128, 132],

            [172, 132], [218, 132],

            [132, 190], [168, 190],

            [116, 231], [184, 231]

        ];

        const nodes =
            landing.querySelector('#dtFaceNodes');

        points.forEach(([x, y], index) => {

            const dot = document.createElementNS(

                'http://www.w3.org/2000/svg',

                'circle'

            );

            dot.setAttribute('cx', x);

            dot.setAttribute('cy', y);

            dot.setAttribute('r', '2.5');

            dot.setAttribute('fill', '#aafff4');

            dot.style.animationDelay =
                `${index * .08}s`;

            nodes.append(dot);

        });

        // =====================================
        // PARTICLE ANIMATION ENGINE
        // =====================================

        const canvas =
            landing.querySelector('#dtParticles');

        const ctx = canvas.getContext('2d');

        let particles = [];

        let width = 0;

        let height = 0;

        function resizeParticles() {

            width = landing.clientWidth;

            height = landing.clientHeight;

            const ratio = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            canvas.width = width * ratio;

            canvas.height = height * ratio;

            if (!ctx) return;

            ctx.setTransform(
                ratio, 0, 0, ratio, 0, 0
            );

            const count =
                width < 600 ? 35 : 85;

            particles = Array.from(

                { length: count },

                () => ({

                    x: Math.random() * width,

                    y: Math.random() * height,

                    radius:
                        Math.random() * 1.6 + .3,

                    speed:
                        Math.random() * .45 + .1,

                    opacity:
                        Math.random() * .6 + .1

                })

            );

        }

        function animateParticles() {

            if (!ctx || landing.hidden) return;

            ctx.clearRect(
                0, 0, width, height
            );

            particles.forEach(p => {

                if (!reducedMotion) {

                    p.y -= p.speed;

                    p.x += .08;

                }

                if (p.y < 0) {
                    p.y = height;
                }

                if (p.x > width) {
                    p.x = 0;
                }

                ctx.beginPath();

                ctx.arc(

                    p.x,

                    p.y,

                    p.radius,

                    0,

                    Math.PI * 2

                );

                ctx.fillStyle =
                    `rgba(0,229,200,${p.opacity})`;

                ctx.fill();

            });

            // DIGITAL NETWORK CONNECTIONS

            for (let i = 0; i < particles.length; i++) {

                for (
                    let j = i + 1;
                    j < particles.length;
                    j++
                ) {

                    const a = particles[i];

                    const b = particles[j];

                    const distance = Math.hypot(

                        a.x - b.x,

                        a.y - b.y

                    );

                    if (distance < 110) {

                        ctx.strokeStyle =
                            `rgba(0,229,200,${
                                (1 - distance / 110) * .12
                            })`;

                        ctx.lineWidth = .6;

                        ctx.beginPath();

                        ctx.moveTo(a.x, a.y);

                        ctx.lineTo(b.x, b.y);

                        ctx.stroke();

                    }

                }

            }

            if (!reducedMotion) {

                animationId =
                    requestAnimationFrame(
                        animateParticles
                    );

            }

        }

        window.addEventListener('resize', () => {

            if (landing.hidden) return;

            resizeParticles();

            if (reducedMotion) {

                animateParticles();

            }

        });

        // =====================================
        // SHOW LANDING PAGE
        // =====================================

        function showLanding() {

            if (transitioning) return;

            if (
                document.body.classList.contains(
                    'dt-landing-open'
                )
            ) return;

            previousFocus =
                document.activeElement;

            landing.hidden = false;

            landing.classList.remove('dt-exit');

            document.body.classList.add(
                'dt-landing-open'
            );

            previousInert.clear();

            for (
                const element
                of document.body.children
            ) {

                if (element === landing) continue;

                previousInert.set(
                    element,
                    element.inert
                );

                element.inert = true;

            }

            landing.scrollTop = 0;

            cancelAnimationFrame(animationId);

            resizeParticles();

            animateParticles();

            landing.querySelector('#dtLaunch')
                .focus({ preventScroll: true });

        }

        // =====================================
        // LAUNCH INVESTIGATION DASHBOARD
        // =====================================

        function launchDashboard() {

            if (transitioning) return;

            transitioning = true;

            landing.classList.add('dt-exit');

            setTimeout(() => {

                landing.hidden = true;

                cancelAnimationFrame(animationId);

                document.body.classList.remove(
                    'dt-landing-open'
                );

                previousInert.forEach(
                    (value, element) => {

                        element.inert = value;

                    }
                );

                previousInert.clear();

                transitioning = false;

                const target =

                    document.getElementById('open') ||

                    document.getElementById('dtReturn') ||

                    previousFocus;

                target?.focus({
                    preventScroll: true
                });

            }, reducedMotion ? 0 : 650);

        }

        // =====================================
        // LANDING BUTTON CONTROLS
        // =====================================

        landing.querySelector('#dtLaunch')
            .addEventListener(
                'click',
                launchDashboard
            );

        landing.querySelector('#dtAbout')
            .addEventListener('click', () => {

                landing.querySelector(
                    '#dtCapabilities'
                ).scrollIntoView({

                    behavior: reducedMotion
                        ? 'auto'
                        : 'smooth',

                    block: 'start'

                });

            });

        // =====================================
        // DASHBOARD HOME BUTTON
        // =====================================

        const returnButton =
            document.createElement('button');

        returnButton.id = 'dtReturn';

        returnButton.type = 'button';

        returnButton.textContent = '⌂ HOME';

        returnButton.addEventListener(
            'click',
            showLanding
        );

        const toolbar =
            document.getElementById('eliteToolbar');

        const header =
            document.querySelector('header');

        if (toolbar) {

            toolbar.prepend(returnButton);

        } else if (header) {

            header.append(returnButton);

        } else {

            document.body.prepend(returnButton);

        }

        // START LANDING PAGE

        showLanding();

    }

    // WAIT FOR HTML AND MODULES

    if (document.readyState === 'loading') {

        document.addEventListener(

            'DOMContentLoaded',

            initializeLanding,

            { once: true }

        );

    } else {

        initializeLanding();

    }

})();

// =============================================
// END OF DEEPTRACE LANDING ENGINE
// =============================================
