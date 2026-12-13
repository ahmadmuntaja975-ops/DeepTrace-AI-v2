import { predict } from './detector.js';

const $ = id => document.getElementById(id);
const preview = $('preview');
const ctx = preview.getContext('2d');

let file;
let samples = [];
let report;
let busy = false;
let meshOn = true;
let meshModel;
let meshEdges;
let meshGeneration = 0;

const status = t => $('status').textContent = t;

// ==========================================
// MEDIA PROCESSING
// ==========================================

function canvasFrom(source) {
    const c = document.createElement('canvas');

    const w = source.videoWidth ||
        source.naturalWidth || source.width;

    const h = source.videoHeight ||
        source.naturalHeight || source.height;

    const scale = Math.min(1, 1024 / Math.max(w, h));

    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));

    c.getContext('2d').drawImage(
        source, 0, 0, c.width, c.height
    );

    return c;
}

function draw() {
    if (!samples.length) return;

    const c = samples[0];

    preview.width = c.width;
    preview.height = c.height;

    ctx.drawImage(c, 0, 0);
}

// ==========================================
// AI FACIAL MESH + AUTOMATIC FACE ZOOM
// ==========================================

async function mesh() {

    const generation = ++meshGeneration;

    draw();

    const label = $('meshState');

    if (!meshOn || !samples.length) {
        label.textContent = meshOn
            ? 'FACE MESH · AWAITING MEDIA'
            : 'FACE MESH · OFF';

        if (samples.length) { try { diagnostics(samples[0]); } catch (e) { console.warn(e); } }
        return;
    }

    label.textContent = 'FACE MESH · LOADING';

    try {

        if (!meshModel) {

            const {
                FaceLandmarker,
                FilesetResolver
            } = await import(
                'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
            );

            const vision =
                await FilesetResolver.forVisionTasks(
                    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm'
                );

            meshEdges = FaceLandmarker.FACE_LANDMARKS_TESSELATION;
            meshModel =
                await FaceLandmarker.createFromOptions(
                    vision,
                    {
                        baseOptions: {
                            modelAssetPath:
                                'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
                        },
                        runningMode: 'IMAGE'
                    }
                );
        }

        if (generation !== meshGeneration) return;

        const result = meshModel.detect(samples[0]);

        let W = preview.width;
        let H = preview.height;

        const first = result.faceLandmarks[0];
        let faceCrop;

        // Automatic face close-up

        if (first) {

            const xs = first.map(p => p.x * W);
            const ys = first.map(p => p.y * H);

            const left = Math.min(...xs);
            const right = Math.max(...xs);
            const top = Math.min(...ys);
            const bottom = Math.max(...ys);

            const size = Math.min(
                W,
                H,
                Math.max(
                    right - left,
                    bottom - top
                ) * 2.1
            );

            const ox = Math.max(
                0,
                Math.min(
                    W - size,
                    (left + right - size) / 2
                )
            );

            const oy = Math.max(
                0,
                Math.min(
                    H - size,
                    (top + bottom - size) / 2
                )
            );

            const oldW = W;
            const oldH = H;

            preview.width = 800;
            preview.height = 800;

            W = 800;
            H = 800;

            ctx.drawImage(
                samples[0],
                ox, oy, size, size,
                0, 0, W, H
            );
            const forensicFace = faceCrop = document.createElement('canvas');
            forensicFace.width = forensicFace.height = 512;
            forensicFace.getContext('2d').drawImage(samples[0], ox, oy, size, size, 0, 0, 512, 512);
            for (const face of result.faceLandmarks) {
                for (const p of face) {
                    p.x = (p.x * oldW - ox) / size;
                    p.y = (p.y * oldH - oy) / size;
                }
            }
        }

        // Draw triangular facial mesh

        for (const face of result.faceLandmarks) {

            const edges = meshEdges;
            if (!edges?.length) throw new Error('Face tessellation unavailable');
// PREMIUM TRANSPARENT FACIAL MASK

const oval = [
    10, 338, 297, 332, 284, 251,
    389, 356, 454, 323, 361, 288,
    397, 365, 379, 378, 400, 377,
    152, 148, 176, 149, 150, 136,
    172, 58, 132, 93, 234, 127,
    162, 21, 54, 103, 67, 109
];

ctx.save();

ctx.beginPath();

oval.forEach((index, i) => {

    const point = face[index];

    if (i === 0) {
        ctx.moveTo(
            point.x * W,
            point.y * H
        );
    } else {
        ctx.lineTo(
            point.x * W,
            point.y * H
        );
    }

});

ctx.closePath();

const maskGradient = ctx.createLinearGradient(
    0, 0, W, H
);

maskGradient.addColorStop(
    0,
    'rgba(0, 245, 212, 0.28)'
);

maskGradient.addColorStop(
    0.5,
    'rgba(0, 180, 255, 0.12)'
);

maskGradient.addColorStop(
    1,
    'rgba(0, 245, 212, 0.22)'
);

ctx.fillStyle = maskGradient;
ctx.fill();

ctx.strokeStyle = '#00f5d4';
ctx.lineWidth = 1.5;
ctx.shadowColor = '#00f5d4';
ctx.shadowBlur = 14;

ctx.stroke();

ctx.restore();



            ctx.save();

            ctx.strokeStyle = '#00ffe066';
            ctx.lineWidth = Math.max(.6, W / 1000);

            ctx.beginPath();

            for (const e of edges) {

                const a = face[e.start];
                const b = face[e.end];

                ctx.moveTo(a.x * W, a.y * H);
                ctx.lineTo(b.x * W, b.y * H);
            }

            ctx.stroke();

            // Glowing facial landmarks

            ctx.fillStyle = '#8ffff0';
            ctx.shadowColor = '#00ffe0';
            ctx.shadowBlur = 5;

            for (let i = 0; i < face.length; i += 3) {

                const p = face[i];

                ctx.beginPath();

                ctx.arc(
                    p.x * W,
                    p.y * H,
                    Math.max(1, W / 420),
                    0,
                    Math.PI * 2
                );

                ctx.fill();
            }

            ctx.restore();

            // Facial annotation boxes

            const annotations = [
                [10, 'FOREHEAD LANDMARK', 1],
                [33, 'EYE LANDMARK', -1],
                [152, 'CHIN LANDMARK', 1]
            ];

            for (const [idx, name, side] of annotations) {

                const p = face[idx];

                const x = p.x * W;
                const y = p.y * H;

                const fs = Math.max(9, W * .017);

                ctx.font = `600 ${fs}px sans-serif`;

                const bw =
                    ctx.measureText(name).width + 12;

                const bh = fs + 12;

                const tx = Math.max(
                    3,
                    Math.min(
                        W - bw - 3,
                        x + side * W * .14 -
                        (side < 0 ? bw : 0)
                    )
                );

                const ty = Math.max(
                    3,
                    Math.min(
                        H - bh - 3,
                        y - H * .055
                    )
                );

                ctx.strokeStyle = '#8ffff0';

                ctx.beginPath();
                ctx.moveTo(x, y);

                ctx.lineTo(
                    side > 0 ? tx : tx + bw,
                    ty + bh / 2
                );

                ctx.stroke();

                ctx.fillStyle = '#08242be8';
                ctx.fillRect(tx, ty, bw, bh);
                ctx.strokeRect(tx, ty, bw, bh);

                ctx.fillStyle = '#d7fff9';

                ctx.fillText(
                    name,
                    tx + 6,
                    ty + fs + 4
                );
            }
        }

        try { diagnostics(faceCrop || samples[0], samples[0]); } catch (e) { console.warn(e); }
        label.textContent =
            result.faceLandmarks.length
                ? 'FACE MESH · GEOMETRY ONLY'
                : 'FACE MESH · NO FACE FOUND';

    } catch (e) {

        if (generation === meshGeneration) {
            draw();
            label.textContent = 'FACE MESH · UNAVAILABLE';
        }

        console.error(e);
    }
}

// ==========================================
// VISUAL FORENSIC FILTERS
// ==========================================

function diagnostics(c, frequencySource = c) {

    $('filters').replaceChildren();

    const filters = [
        'Luminance',
        'False color',
        'Edges',
        'Thermal palette'
    ];

    for (const name of filters) {

        const fig = document.createElement('figure');
        const out = document.createElement('canvas');

        out.width = 180;
        out.height = 150;

        const x = out.getContext('2d');

        const scale = Math.max(
            180 / c.width,
            150 / c.height
        );

        x.drawImage(
            c,
            (180 - c.width * scale) / 2,
            (150 - c.height * scale) / 2,
            c.width * scale,
            c.height * scale
        );

        const im = x.getImageData(0, 0, 180, 150);
        const d = im.data;

        const gray = Array.from(
            { length: 27000 },
            (_, i) =>
                .299 * d[i * 4] +
                .587 * d[i * 4 + 1] +
                .114 * d[i * 4 + 2]
        );

        for (let i = 0; i < gray.length; i++) {

            const v = gray[i] / 255;

            let rgb;

            if (name === 'Luminance') {

                rgb = [
                    v * 35,
                    v * 180,
                    v * 255
                ];

            } else if (name === 'False color') {

                rgb = [
                    255 * Math.max(0, 2 * v - .5),
                    255 * Math.sin(v * Math.PI),
                    255 * (1 - v)
                ];

            } else if (name === 'Edges') {

                const e = Math.min(
                    255,
                    Math.abs(
                        gray[i] -
                        gray[Math.max(0, i - 1)]
                    ) * 4 +
                    Math.abs(
                        gray[i] -
                        gray[Math.max(0, i - 180)]
                    ) * 4
                );

                rgb = [e * .65, e * .4, e];

            } else {

                rgb = [
                    255 * Math.min(1, v * 2),
                    255 * Math.max(0, v * 2 - 1),
                    100 * (1 - v)
                ];
            }

            d.set(rgb, i * 4);
        }

        x.putImageData(im, 0, 0);

        fig.append(
            out,
            document.createTextNode(name)
        );

        $('filters').append(fig);
    }

    frequency(frequencySource);
}

// ==========================================
// REAL SPATIAL FREQUENCY ANALYSIS
// ==========================================

function frequency(c) {

    const n = 64;

    const t = document.createElement('canvas');

    t.width = n;
    t.height = n;

    const x = t.getContext('2d');

    x.drawImage(c, 0, 0, n, n);

    const d = x.getImageData(0, 0, n, n).data;

    const gray = Float64Array.from(
        { length: n * n },
        (_, i) =>
            (
                .299 * d[4 * i] +
                .587 * d[4 * i + 1] +
                .114 * d[4 * i + 2]
            ) / 255
    );

    const mean =
        gray.reduce((a, b) => a + b, 0) /
        gray.length;

    const re = new Float64Array(n * n);
    const im = new Float64Array(n * n);

    // Horizontal Fourier transform

    for (let y = 0; y < n; y++) {

        for (let u = 0; u < n; u++) {

            for (let z = 0; z < n; z++) {

                const a = 2 * Math.PI * u * z / n;
                const p = gray[y * n + z] - mean;

                re[y * n + u] += p * Math.cos(a);
                im[y * n + u] -= p * Math.sin(a);
            }
        }
    }

    const bins = new Float64Array(46);
    const counts = new Uint32Array(46);

    // Vertical Fourier transform

    for (let v = 0; v < n; v++) {

        for (let u = 0; u < n; u++) {

            let r = 0;
            let j = 0;

            for (let y = 0; y < n; y++) {

                const a = 2 * Math.PI * v * y / n;

                const co = Math.cos(a);
                const si = Math.sin(a);

                r +=
                    re[y * n + u] * co +
                    im[y * n + u] * si;

                j +=
                    im[y * n + u] * co -
                    re[y * n + u] * si;
            }

            const k = Math.round(
                Math.hypot(
                    Math.min(u, n - u),
                    Math.min(v, n - v)
                )
            );

            bins[k] += r * r + j * j;
            counts[k]++;
        }
    }

    const values = Array.from(
        bins.slice(1),
        (b, i) =>
            10 * Math.log10(
                Math.max(
                    1e-12,
                    b / (counts[i + 1] || 1) / n ** 4
                )
            )
    );

    const g = $('graph');
    const p = g.getContext('2d');

    g.width = 800;
    g.height = 220;

    const W = g.width;
    const H = g.height;

    const L = 55;
    const R = 20;
    const T = 15;
    const B = 38;

    const lo = -120;
    const hi = 0;

    const yy = v =>
        T +
        (
            hi - Math.max(lo, Math.min(hi, v))
        ) / (hi - lo) * (H - T - B);

    p.fillStyle = '#07151e';
    p.fillRect(0, 0, W, H);

    p.font = '12px sans-serif';

    // Frequency grid

    for (let v = 0; v >= lo; v -= 30) {

        p.strokeStyle = '#23404b';

        p.beginPath();
        p.moveTo(L, yy(v));
        p.lineTo(W - R, yy(v));
        p.stroke();

        p.fillStyle = '#9bb5c4';

        p.fillText(
            v + ' dB',
            5,
            yy(v) + 4
        );
    }

    // Actual frequency waveform

    p.strokeStyle = '#00e9dc';
    p.lineWidth = 2;

    p.beginPath();

    values.forEach((v, i) => {

        const xx =
            L +
            i * (W - L - R) /
            (values.length - 1);

        if (i) {
            p.lineTo(xx, yy(v));
        } else {
            p.moveTo(xx, yy(v));
        }
    });

    p.stroke();

    p.fillStyle = '#9bb5c4';

    p.fillText(
        'Low spatial frequency',
        L,
        H - 10
    );

    p.fillText(
        'High spatial frequency',
        W - 165,
        H - 10
    );
}

// ==========================================
// IMAGE AND VIDEO UPLOAD
// ==========================================

async function load(f) {

    if (busy || !f) return;

    busy = true;
    report = null;
    samples = [];

    meshGeneration++;

    $('analyze').disabled = true;
    $('export').disabled = true;

    $('score').textContent = '—';
    $('needle').style.left = '0%';

    $('frames').textContent = 'Awaiting video input';

    $('filters').replaceChildren();

    $('hash').textContent = '—';
    $('time').textContent = '—';

    $('empty').hidden = false;

    ctx.clearRect(
        0, 0, preview.width, preview.height
    );
    document.getElementById('eliteComparison')?.remove();
    file = f;

    const url = URL.createObjectURL(f);

    try {

        if (f.size > 100 * 1024 * 1024) {
            throw Error('Maximum file size is 100 MB.');
        }

        $('filename').textContent = f.name;

        $('size').textContent =
            (f.size / 1048576).toFixed(2) + ' MB';

        status('Preparing media…');

        // Image processing

        if (f.type.startsWith('image/')) {

            const img = new Image();

            img.src = url;

            await img.decode();

            samples = [canvasFrom(img)];

            $('frames').textContent =
                'Still image selected — upload a video for temporal analysis.';

        // Video processing

        } else if (f.type.startsWith('video/')) {

            const v = document.createElement('video');

            v.muted = true;
            v.preload = 'auto';

            await new Promise((ok, no) => {

                const timer = setTimeout(
                    () => no(Error('Video loading timed out')),
                    20000
                );

                v.onloadeddata = () => {
                    clearTimeout(timer);
                    ok();
                };

                v.onerror = () => {
                    clearTimeout(timer);
                    no(Error('Unsupported video — try MP4 (H.264).'));
                };

                v.src = url;
                v.load();
            });

            if (
                !Number.isFinite(v.duration) ||
                v.duration <= 0
            ) {
                throw Error('Invalid video duration');
            }

            $('frames').replaceChildren();

            // Extract eight video frames

            for (let i = 0; i < 8; i++) {

                const t = v.duration * (i + .5) / 8;

                await new Promise((ok, no) => {

                    const timer = setTimeout(
                        () => no(Error('Video seek timed out')),
                        10000
                    );

                    v.onseeked = () => {
                        clearTimeout(timer);
                        ok();
                    };

                    if (
                        Math.abs(v.currentTime - t) < .001 &&
                        v.readyState >= 2
                    ) {
                        clearTimeout(timer);
                        ok();
                    } else {
                        v.currentTime = t;
                    }
                });

                const c = canvasFrom(v);

                samples.push(c);

                const fig =
                    document.createElement('figure');

                const img = new Image();

                img.src = c.toDataURL(
                    'image/jpeg',
                    .7
                );

                fig.append(
                    img,
                    document.createTextNode(
                        t.toFixed(1) + 's'
                    )
                );

                $('frames').append(fig);
            }

        } else {

            throw Error('Select an image or video.');
        }

        $('empty').hidden = true;

        draw();

        diagnostics(samples[0]);

        // SHA-256 evidence fingerprint

        $('hash').textContent = Array.from(
            new Uint8Array(
                await crypto.subtle.digest(
                    'SHA-256',
                    await f.arrayBuffer()
                )
            ),
            b => b.toString(16).padStart(2, '0')
        ).join('');

        $('analyze').disabled = false;

        status('Media ready. Run AI analysis.');

        await mesh();

    } catch (e) {

        samples = [];

        status(e.message);

        $('frames').textContent =
            'Media preparation failed: ' + e.message;

        console.error(e);

    } finally {

        URL.revokeObjectURL(url);
        busy = false;
    }
}

// ==========================================
// EVENT HANDLERS
// ==========================================

$('file').onchange = e =>
    load(e.target.files[0]);

$('open').onclick = () =>
    $('file').click();

$('new').onclick = () =>
    location.reload();

$('stage').ondragover = e =>
    e.preventDefault();

$('stage').ondrop = e => {

    e.preventDefault();

    load(e.dataTransfer.files[0]);
};

$('mesh').onclick = () => switchMeshView(!meshOn);

$('about').onclick = () => {

    alert(
        'DeepTrace AI: experimental browser-based media classification. Diagnostic filters and face mesh are not evidence of manipulation.'
    );
};

// ==========================================
// AI DETECTION ENGINE
// ==========================================

$('analyze').onclick = async () => {

    if (busy || !samples.length) return;

    busy = true;

    $('analyze').disabled = true;
    $('export').disabled = true;

    $('stage').classList.add('scanning');

    const start = performance.now();

    try {

        const results = [];

        for (let i = 0; i < samples.length; i++) {

            status(
                `Analyzing sample ${i + 1}/${samples.length}…`
            );

            results.push(
                await predict(samples[i], status)
            );
        }

        const fake =
            results.reduce(
                (s, r) => s + r.fake,
                0
            ) / results.length;

        const score = fake * 100;
        renderEliteComparison(results);

        $('score').textContent =
            score.toFixed(1) + '%';

        $('needle').style.left =
            Math.min(99, score) + '%';

        // Conservative classification thresholds

        const verdict =
            fake >= .85
                ? 'High synthetic model score'
                : fake <= .15
                    ? 'Low synthetic model score'
                    : 'Inconclusive';

        status(
            verdict +
            ' — uncalibrated model score, not proof'
        );

        // Individual video frame scores

        $('frames')
            .querySelectorAll('figure')
            .forEach((fig, i) => {

                if (results[i]) {

                    fig.querySelector('.frame-score')?.remove();
                    const tag = document.createElement('div');
                    tag.className = 'frame-score';
                    tag.textContent = (results[i].fake * 100).toFixed(1) + '% synthetic';
                    fig.append(tag);

                    fig.classList.toggle(
                        'flag',
                        results[i].fake >= .65
                    );
                }
            });

        $('time').textContent =
            (
                (performance.now() - start) / 1000
            ).toFixed(1) + ' seconds';

        // Evidence report

        report = {

            filename: file.name,

            sha256: $('hash').textContent,

            model:
                'onnx-community/Deep-Fake-Detector-v2-Model-ONNX',

            syntheticScore: fake,

            verdict,

            samples: results,

            createdAt: new Date().toISOString(),

            limitation:
                'Model scores are not proof of authenticity; video results average sampled frames.'
        };
        saveForensicHistory(report);

        $('export').disabled = false;

    } catch (e) {

        status('AI analysis failed: ' + e.message);

    } finally {

        busy = false;

        $('analyze').disabled = false;

        $('stage').classList.remove('scanning');
    }
};

// ==========================================
// DOWNLOAD FORENSIC EVIDENCE REPORT
// ==========================================

function exportReport() {

    if (!report) return;

    const u = URL.createObjectURL(
        new Blob(
            [JSON.stringify(report, null, 2)],
            { type: 'application/json' }
        )
    );

    const a = document.createElement('a');

    a.href = u;
    a.download = 'deeptrace-evidence.json';

    a.click();

    setTimeout(
        () => URL.revokeObjectURL(u),
        1000
    );
}

$('export').onclick = exportReport;
$('exportNav').onclick = exportReport;

// ==========================================
// DEEPTRACE AI V3
// END OF SCRIPT
// ==========================================

function renderEliteComparison(results) {

    document
        .getElementById('eliteComparison')
        ?.remove();

    if (!results.length) return;

    const average = values =>
        values.length
            ? values.reduce((a, b) => a + b, 0)
                / values.length
            : null;

    const original = average(
        results
            .map(r => r.originalScore)
            .filter(Number.isFinite)
    );

    const facial = average(
        results
            .map(r => r.faceScore)
            .filter(Number.isFinite)
    );

    const format = value =>
        value === null
            ? 'N/A'
            : (value * 100).toFixed(1) + '%';

    const panel = document.createElement('div');

    panel.id = 'eliteComparison';
    panel.className = 'elite-comparison';

    const disagreement = results.some(
        r => r.agreement === false
    );

    panel.innerHTML = `
        <div class="elite-comparison-title">
            MULTI-PASS INTELLIGENCE
        </div>

        <div class="elite-score-grid">

            <div class="elite-score-card">

                <small>FULL IMAGE SCORE</small>

                <strong>${format(original)}</strong>

                <div class="elite-mini-track">

                    <div class="elite-mini-fill"
                         style="width:${(original ?? 0) * 100}%">
                    </div>

                </div>

            </div>

            <div class="elite-score-card">

                <small>FACIAL ANALYSIS SCORE</small>

                <strong>${format(facial)}</strong>

                <div class="elite-mini-track">

                    <div class="elite-mini-fill"
                         style="width:${(facial ?? 0) * 100}%">
                    </div>

                </div>

            </div>

        </div>

        ${disagreement ? `
            <div class="elite-warning">
                ⚠ Prediction disagreement detected.
                Manual review recommended.
                These scores are not proof of manipulation.
            </div>
        ` : ''}

    `;

    document
        .getElementById('status')
        .insertAdjacentElement('afterend', panel);
}

// ========================================
// V6 — NEURAL NETWORK BACKGROUND
// ========================================

function initializeNeuralBackground() {

    if (document.getElementById('neuralBackground')) {
        return;
    }

    const canvas = document.createElement('canvas');

    canvas.id = 'neuralBackground';

    document.body.prepend(canvas);

    const context = canvas.getContext('2d');

    let particles = [];

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    function resize() {

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const count = Math.min(
            85,
            Math.floor(
                canvas.width * canvas.height / 18000
            )
        );

        particles = Array.from(
            { length: count },
            () => ({

                x: Math.random() * canvas.width,

                y: Math.random() * canvas.height,

                vx: (Math.random() - .5) * .35,

                vy: (Math.random() - .5) * .35,

                radius: Math.random() * 1.5 + .5

            })
        );
    }

    function animate() {

        context.clearRect(
            0, 0,
            canvas.width,
            canvas.height
        );

        for (const p of particles) {

            if (!reducedMotion) {

                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0 || p.x > canvas.width) {
                    p.vx *= -1;
                }

                if (p.y < 0 || p.y > canvas.height) {
                    p.vy *= -1;
                }
            }

            context.beginPath();

            context.arc(
                p.x,
                p.y,
                p.radius,
                0,
                Math.PI * 2
            );

            context.fillStyle = '#00e5c8';

            context.fill();
        }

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

                if (distance < 140) {

                    context.strokeStyle =
                        `rgba(0,229,200,${
                            .16 * (1 - distance / 140)
                        })`;

                    context.lineWidth = .6;

                    context.beginPath();

                    context.moveTo(a.x, a.y);
                    context.lineTo(b.x, b.y);

                    context.stroke();
                }
            }
        }

        if (!reducedMotion) {
            requestAnimationFrame(animate);
        }
    }

    resize();

    window.addEventListener('resize', () => {

        resize();

        if (reducedMotion) animate();

    });

    animate();
}

initializeNeuralBackground();


// ========================================
// LIVE APPLICATION STATUS
// ========================================

const systemIndicator =
    document.createElement('div');

systemIndicator.className =
    'elite-system-status';

systemIndicator.innerHTML = `
    <span class="elite-system-dot"></span>
    <span>FORENSIC WORKSPACE ACTIVE</span>
`;

document.body.append(systemIndicator);

// ========================================
// V6 — LOCAL FORENSIC HISTORY
// ========================================

const HISTORY_KEY =
    'deeptrace_forensic_history_v6';

function getForensicHistory() {

    try {

        const data = JSON.parse(
            localStorage.getItem(HISTORY_KEY) || '[]'
        );

        return Array.isArray(data) ? data : [];

    } catch {

        return [];
    }
}

function saveForensicHistory(data) {

    if (!data) return;

    const history = getForensicHistory();

    history.unshift({

        id: crypto.randomUUID(),

        filename: data.filename,

        score: data.syntheticScore,

        verdict: data.verdict,

        date: new Date().toISOString(),

        sha256: data.sha256

    });

    try {

        localStorage.setItem(
            HISTORY_KEY,
            JSON.stringify(history.slice(0, 50))
        );

    } catch (error) {

        console.warn(
            'History could not be saved:',
            error
        );
    }
}

function openForensicHistory() {

    document
        .querySelector('.elite-history-overlay')
        ?.remove();

    const overlay =
        document.createElement('div');

    overlay.className =
        'elite-history-overlay';

    const drawer =
        document.createElement('div');

    drawer.className =
        'elite-history-drawer';

    drawer.innerHTML = `
        <div class="elite-history-header">

            <div>

                <div class="elite-history-subtitle">
                    FORENSIC ARCHIVE
                </div>

                <h2>Investigation History</h2>

            </div>

            <button class="elite-tool"
                    id="closeEliteHistory">
                CLOSE
            </button>

        </div>

        <div id="eliteHistoryList"></div>

        <button class="elite-history-delete"
                id="clearEliteHistory">
            Clear Investigation History
        </button>
    `;

    overlay.append(drawer);

    document.body.append(overlay);

    const list = drawer.querySelector(
        '#eliteHistoryList'
    );

    const history = getForensicHistory();

    if (!history.length) {

        list.innerHTML = `
            <div class="elite-history-empty">
                No investigations recorded yet.
            </div>
        `;
    }

    history.forEach((item, index) => {

        const card =
            document.createElement('div');

        card.className =
            'elite-history-item';

        const caseNumber =
            document.createElement('p');

        caseNumber.textContent =
            'INVESTIGATION ' +
            String(history.length - index)
                .padStart(3, '0');

        const filename =
            document.createElement('h3');

        filename.textContent = item.filename;

        const score =
            document.createElement('strong');

        score.textContent =
            Number.isFinite(item.score)
                ? (item.score * 100).toFixed(1) + '%'
                : 'N/A';

        const verdict =
            document.createElement('p');

        verdict.textContent = item.verdict;

        const date =
            document.createElement('p');

        date.textContent =
            new Date(item.date).toLocaleString();

        card.append(
            caseNumber,
            filename,
            score,
            verdict,
            date
        );

        list.append(card);
    });

    drawer.querySelector(
        '#closeEliteHistory'
    ).onclick = () => overlay.remove();

    drawer.querySelector(
        '#clearEliteHistory'
    ).onclick = () => {

        if (
            confirm(
                'Delete all locally saved investigation history?'
            )
        ) {

            localStorage.removeItem(HISTORY_KEY);

            overlay.remove();

            openForensicHistory();
        }
    };

    overlay.onclick = event => {

        if (event.target === overlay) {
            overlay.remove();
        }
    };
}

// ========================================
// V6 — INVESTIGATION CONTROL TOOLBAR
// ========================================

function createInvestigationToolbar() {

    if (document.getElementById('eliteToolbar')) {
        return;
    }

    const toolbar =
        document.createElement('div');

    toolbar.id = 'eliteToolbar';

    toolbar.className = 'elite-toolbar';

    toolbar.innerHTML = `
        <button class="elite-tool"
                id="eliteFullscreen">
            ⛶ FULLSCREEN ANALYSIS
        </button>

        <button class="elite-tool"
                id="eliteHistory">
            ◷ INVESTIGATION HISTORY
        </button>

        <button class="elite-tool"
                id="eliteOriginal">
            ◉ ORIGINAL VIEW
        </button>

        <button class="elite-tool"
                id="eliteMesh">
            ◎ FORENSIC MESH
        </button>
    `;

    const stage =
        document.getElementById('stage');

    stage.insertAdjacentElement(
        'beforebegin',
        toolbar
    );

    document.getElementById(
        'eliteFullscreen'
    ).onclick = async () => {

        try {

            if (document.fullscreenElement) {

                await document.exitFullscreen();

            } else {

                await stage.requestFullscreen();
            }

        } catch (error) {

            alert(
                'Fullscreen unavailable: ' +
                error.message
            );
        }
    };

    document.getElementById(
        'eliteHistory'
    ).onclick = openForensicHistory;

    $('eliteOriginal').onclick = () => switchMeshView(false);
    $('eliteMesh').onclick = () => switchMeshView(true);
    updateMeshControls();
}

function updateMeshControls() {
    for (const [id, active] of [['eliteOriginal', !meshOn], ['eliteMesh', meshOn], ['mesh', meshOn]]) {
        const button = $(id);
        if (!button) continue;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    }
}
async function switchMeshView(enabled) {
    if (busy) return;
    if (!samples.length) { alert('Upload media first.'); return; }
    busy = true;
    meshOn = enabled;
    updateMeshControls();
    try { await mesh(); } finally { busy = false; }
}
createInvestigationToolbar();

// ========================================
// DEEPTRACE AI V6
// END OF UPGRADE
// ========================================

// =========================================
// DEEPTRACE V7 — PROFESSIONAL PDF REPORT
// =========================================

async function generateForensicPDF() {

    if (!report || busy) {
        alert('Complete AI analysis first.');
        return;
    }

    if (!window.jspdf?.jsPDF) {
        alert('PDF library unavailable. Check internet.');
        return;
    }

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    const W = 210;
    const H = 297;

    // DARK REPORT BACKGROUND

    pdf.setFillColor(5, 12, 20);
    pdf.rect(0, 0, W, H, 'F');

    // PREMIUM HEADER

    pdf.setFillColor(10, 28, 38);
    pdf.rect(0, 0, W, 43, 'F');

    pdf.setFillColor(0, 229, 200);
    pdf.rect(0, 0, W, 2, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(26);
    pdf.setTextColor(0, 229, 200);

    pdf.text('DEEPTRACE AI', 15, 19);

    pdf.setFontSize(10);
    pdf.setTextColor(150, 180, 195);

    pdf.text(
        'DIGITAL MEDIA FORENSICS',
        15, 27
    );

    pdf.setFontSize(8);

    pdf.text(
        'EXPERIMENTAL ANALYSIS REPORT',
        15, 35
    );

    // INVESTIGATION INFORMATION

    pdf.setFontSize(12);
    pdf.setTextColor(230, 245, 255);

    pdf.text('01 / INVESTIGATION DETAILS', 15, 54);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(155, 180, 195);

    const filename = String(report.filename || 'Unknown');

    const safeFilename = filename.length > 85
        ? filename.slice(0, 82) + '...'
        : filename;

    pdf.text('File: ' + safeFilename, 15, 63);

    pdf.text(
        'Date: ' +
        new Date(report.createdAt).toLocaleString(),
        15, 70
    );

    // SYNTHETIC SCORE CARD

    pdf.setFillColor(10, 25, 35);

    pdf.roundedRect(
        15, 78, 180, 36, 3, 3, 'F'
    );

    const score = report.syntheticScore * 100;

    pdf.setFontSize(9);
    pdf.setTextColor(140, 170, 185);

    pdf.text('SYNTHETIC MODEL SCORE', 21, 86);

    if (score >= 85) {
        pdf.setTextColor(255, 90, 100);
    } else if (score <= 15) {
        pdf.setTextColor(0, 229, 200);
    } else {
        pdf.setTextColor(255, 180, 65);
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(28);

    pdf.text(
        score.toFixed(1) + '%',
        21, 100
    );

    pdf.setFontSize(9);

    pdf.text(
        String(report.verdict),
        21, 108
    );

    // FORENSIC IMAGE PREVIEW

    pdf.setTextColor(230, 245, 255);
    pdf.setFontSize(12);

    pdf.text('02 / FORENSIC VISUALIZATION', 15, 125);

    const canvas = document.getElementById('preview');

    if (canvas && canvas.width && canvas.height) {

        const scale = Math.min(
            80 / canvas.width,
            70 / canvas.height
        );

        const iw = canvas.width * scale;
        const ih = canvas.height * scale;

        pdf.addImage(
            canvas.toDataURL('image/jpeg', 0.9),
            'JPEG',
            15 + (80 - iw) / 2,
            132 + (70 - ih) / 2,
            iw,
            ih
        );
    }

    // MULTI-PASS ANALYSIS

    const results = report.samples || [];

    const average = values => {

        const valid = values.filter(Number.isFinite);

        return valid.length
            ? valid.reduce((a, b) => a + b, 0)
                / valid.length
            : null;
    };

    const original = average(
        results.map(r => r.originalScore)
    );

    const facial = average(
        results.map(r => r.faceScore)
    );

    const format = value =>
        value === null
            ? 'Unavailable'
            : (value * 100).toFixed(1) + '%';

    pdf.setFillColor(10, 25, 35);

    pdf.roundedRect(
        103, 132, 92, 70, 3, 3, 'F'
    );

    pdf.setFontSize(9);
    pdf.setTextColor(145, 175, 190);

    pdf.text('FULL IMAGE SCORE', 110, 143);

    pdf.setFontSize(20);
    pdf.setTextColor(0, 229, 200);

    pdf.text(format(original), 110, 154);

    pdf.setFontSize(9);
    pdf.setTextColor(145, 175, 190);

    pdf.text('FACIAL ANALYSIS SCORE', 110, 166);

    pdf.setFontSize(20);
    pdf.setTextColor(0, 229, 200);

    pdf.text(format(facial), 110, 177);

    const disagreement = results.some(
        r => r.agreement === false
    );

    pdf.setFontSize(8);
    pdf.setTextColor(255, 180, 65);

    const warning = disagreement
        ? 'Prediction disagreement detected.'
        : 'Manual review recommended.';

    pdf.text(warning, 110, 188);

    pdf.setTextColor(145, 175, 190);

    pdf.text(
        'Analyzed samples: ' + results.length,
        110, 196
    );

    // DIGITAL FILE FINGERPRINT

    pdf.setFontSize(12);
    pdf.setTextColor(230, 245, 255);

    pdf.text('03 / DIGITAL FINGERPRINT', 15, 215);

    pdf.setFontSize(8);
    pdf.setTextColor(120, 160, 175);

    pdf.text('SHA-256', 15, 224);

    const hash = pdf.splitTextToSize(
        String(report.sha256 || 'Unavailable'),
        180
    );

    pdf.text(hash, 15, 231);

    // SCIENTIFIC LIMITATIONS

    pdf.setFillColor(30, 24, 15);

    pdf.roundedRect(
        15, 244, 180, 31, 3, 3, 'F'
    );

    pdf.setTextColor(255, 185, 75);
    pdf.setFontSize(9);

    pdf.text('IMPORTANT LIMITATIONS', 21, 252);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);

    const disclaimer = pdf.splitTextToSize(
        'AI scores are experimental and uncalibrated. ' +
        'Facial mesh and visual filters do not prove manipulation. ' +
        'A file fingerprint does not establish authenticity. ' +
        'Video analysis uses sampled frames only.',
        166
    );

    pdf.text(disclaimer, 21, 259);

    // FOOTER

    pdf.setDrawColor(20, 65, 70);
    pdf.line(15, 281, 195, 281);

    pdf.setFontSize(8);
    pdf.setTextColor(100, 145, 160);

    pdf.text(
        'DeepTrace AI | Research Prototype',
        15, 288
    );

    pdf.text('01 / 01', 180, 288);

    pdf.save(
        'DeepTrace-Forensic-Report-' +
        Date.now() + '.pdf'
    );
}

// CREATE PDF EXPORT BUTTON

function initializePDFExport() {

    if (document.getElementById('elitePDF')) return;

    const button = document.createElement('button');

    button.id = 'elitePDF';
    button.className = 'elite-tool';

    button.textContent = 'PDF FORENSIC REPORT';

    button.onclick = generateForensicPDF;

    const toolbar =
        document.getElementById('eliteToolbar');

    if (toolbar) {
        toolbar.append(button);
    } else {
        document.getElementById('export')
            .insertAdjacentElement('afterend', button);
    }
}

initializePDFExport();

// =========================================
// END — PROFESSIONAL PDF REPORT
// ==================

// ======================================================
// DEEPTRACE AI V8 — FINAL RELEASE
// REGIONAL FORENSICS ENGINE
// ======================================================

(() => {

    'use strict';

    let regionalReport = null;
    let regionalSource = null;
    let regionalFaces = [];
    let selectedRegion = -1;
    let heatmapEnabled = true;
    let regionalBusy = false;

    const REGIONS = [

        {
            name: 'Forehead',
            points: [10, 67, 109, 338, 297, 151]
        },

        {
            name: 'Left Eye Region',
            points: [33, 160, 158, 133, 153, 144]
        },

        {
            name: 'Right Eye Region',
            points: [362, 385, 387, 263, 373, 380]
        },

        {
            name: 'Nose',
            points: [168, 6, 1, 2, 98, 327]
        },

        {
            name: 'Left Cheek',
            points: [50, 101, 118, 123, 205, 187]
        },

        {
            name: 'Right Cheek',
            points: [280, 330, 347, 352, 425, 411]
        },

        {
            name: 'Lips',
            points: [61, 0, 291, 17, 78, 308]
        },

        {
            name: 'Jawline',
            points: [172, 136, 150, 152, 379, 365, 397]
        }

    ];

    // ==================================================
    // CREATE PREMIUM REGIONAL INTERFACE
    // ==================================================

    function createRegionalInterface() {

        if ($('regionalPanel')) return;

        const panel = document.createElement('section');

        panel.id = 'regionalPanel';

        panel.className = 'regional-panel';

        panel.hidden = true;

        panel.innerHTML = `

            <div class="regional-header">

                <div>

                    <div class="regional-eyebrow">
                        DEEPTRACE INTELLIGENCE / 08
                    </div>

                    <h2>Regional Forensics</h2>

                    <p>
                        Local facial texture and edge inspection
                    </p>

                </div>

                <div class="regional-live">

                    <span></span>

                    INSPECTION MODULE

                </div>

            </div>

            <div class="regional-controls">

                <button id="regionalRun">
                    RUN REGIONAL ANALYSIS
                </button>

                <button id="regionalToggle">
                    HEATMAP: ON
                </button>

                <button id="regionalExport">
                    EXPORT REGION DATA
                </button>

                <button id="regionalClose">
                    CLOSE
                </button>

            </div>

            <div id="regionalStatus"
                 class="regional-status">

                Awaiting facial analysis.

            </div>

            <div class="regional-layout">

                <div class="regional-visual">

                    <div class="regional-canvas-header">

                        FACIAL REGION INSPECTION

                        <span>LIVE VIEW</span>

                    </div>

                    <div class="regional-canvas-wrap">

                        <canvas id="regionalCanvas"
                                width="800"
                                height="800">
                        </canvas>

                    </div>

                    <div class="regional-legend">

                        <span>
                            <i class="regional-low"></i>
                            Lower texture variation
                        </span>

                        <span>
                            <i class="regional-medium"></i>
                            Moderate variation
                        </span>

                        <span>
                            <i class="regional-high"></i>
                            Higher variation
                        </span>

                    </div>

                </div>

                <div class="regional-results">

                    <div class="regional-section-label">
                        FACIAL REGION MEASUREMENTS
                    </div>

                    <div id="regionalSummary"
                         class="regional-summary">

                        <div>

                            <small>REGIONS</small>

                            <strong id="regionalCount">
                                --
                            </strong>

                        </div>

                        <div>

                            <small>LANDMARKS</small>

                            <strong id="regionalLandmarks">
                                --
                            </strong>

                        </div>

                    </div>

                    <div id="regionalList"></div>

                </div>

            </div>

            <div class="regional-detail"
                 id="regionalDetail">

                Select a facial region to inspect its measurements.

            </div>

            <div class="regional-disclaimer">

                <strong>RESEARCH LIMITATION</strong>

                <p>
                    Regional colors represent relative pixel texture
                    variation within this image. They are not
                    probabilities of manipulation. Lighting, natural
                    facial features, compression, makeup and image
                    quality can affect these measurements.
                </p>

            </div>

        `;

        const main = document.querySelector('main');

        (main || document.body).append(panel);

        const button = document.createElement('button');

        button.id = 'eliteRegional';

        button.className = 'elite-tool';

        button.textContent = 'REGIONAL FORENSICS';

        const toolbar = $('eliteToolbar');

        if (toolbar) {

            toolbar.append(button);

        } else {

            $('stage').insertAdjacentElement(
                'beforebegin',
                button
            );

        }

        button.onclick = async () => {

            if (busy || regionalBusy) {

                alert('Please wait for the current analysis.');

                return;

            }

            if (!samples.length) {

                alert('Upload an image or video first.');

                return;

            }

            panel.hidden = false;

            panel.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

            await runRegionalAnalysis();

        };

        $('regionalRun').onclick = runRegionalAnalysis;

        $('regionalToggle').onclick = () => {

            heatmapEnabled = !heatmapEnabled;

            $('regionalToggle').textContent =
                'HEATMAP: ' +
                (heatmapEnabled ? 'ON' : 'OFF');

            renderRegionalCanvas();

        };

        $('regionalExport').onclick = exportRegionalReport;

        $('regionalClose').onclick = () => {

            panel.hidden = true;

        };

        $('regionalCanvas').addEventListener(
            'pointermove',
            inspectPointer
        );

        $('regionalCanvas').addEventListener(
            'click',
            inspectPointer
        );

        $('regionalCanvas').addEventListener(
            'pointerleave',
            () => {

                $('regionalCanvas').style.cursor = 'default';

            }
        );

    }

    // ==================================================
    // REGION BOUNDING BOX
    // ==================================================

    function getRegionBounds(points, face, width, height) {

        const valid = points
            .map(index => face[index])
            .filter(Boolean);

        if (!valid.length) return null;

        const xs = valid.map(p => p.x * width);

        const ys = valid.map(p => p.y * height);

        const left = Math.min(...xs);

        const right = Math.max(...xs);

        const top = Math.min(...ys);

        const bottom = Math.max(...ys);

        const padding = Math.max(
            3,
            Math.max(
                right - left,
                bottom - top
            ) * .18
        );

        const x = Math.max(
            0,
            Math.floor(left - padding)
        );

        const y = Math.max(
            0,
            Math.floor(top - padding)
        );

        const endX = Math.min(
            width,
            Math.ceil(right + padding)
        );

        const endY = Math.min(
            height,
            Math.ceil(bottom + padding)
        );

        return {

            x,

            y,

            w: endX - x,

            h: endY - y

        };

    }

    // ==================================================
    // ACTUAL PIXEL MEASUREMENTS
    // ==================================================

    function measureRegion(source, bounds) {

        if (
            !bounds ||
            bounds.w < 8 ||
            bounds.h < 8
        ) {

            return null;

        }

        const context = source.getContext('2d', {
            willReadFrequently: true
        });

        const image = context.getImageData(
            bounds.x,
            bounds.y,
            bounds.w,
            bounds.h
        );

        const data = image.data;

        const width = bounds.w;

        const height = bounds.h;

        const count = width * height;

        const gray = new Float32Array(count);

        let sum = 0;

        let squared = 0;

        // LUMINANCE

        for (let i = 0; i < count; i++) {

            const p = i * 4;

            const value =

                .299 * data[p] +

                .587 * data[p + 1] +

                .114 * data[p + 2];

            gray[i] = value;

            sum += value;

            squared += value * value;

        }

        const mean = sum / count;

        const contrast = Math.sqrt(

            Math.max(
                0,
                squared / count - mean * mean
            )

        );

        // LOCAL GRADIENT AND LAPLACIAN

        let gradientSum = 0;

        let lapSum = 0;

        let lapSquared = 0;

        let edgeCount = 0;

        let validCount = 0;

        for (let y = 1; y < height - 1; y++) {

            for (let x = 1; x < width - 1; x++) {

                const i = y * width + x;

                const gx =
                    gray[i + 1] -
                    gray[i - 1];

                const gy =
                    gray[i + width] -
                    gray[i - width];

                const gradient = Math.hypot(gx, gy);

                const lap =

                    gray[i - 1] +

                    gray[i + 1] +

                    gray[i - width] +

                    gray[i + width] -

                    4 * gray[i];

                gradientSum += gradient;

                lapSum += lap;

                lapSquared += lap * lap;

                if (gradient > 30) {

                    edgeCount++;

                }

                validCount++;

            }

        }

        if (!validCount) return null;

        const lapMean = lapSum / validCount;

        const textureVariation = Math.sqrt(

            Math.max(

                0,

                lapSquared / validCount -

                lapMean * lapMean

            )

        );

        return {

            brightness: mean,

            contrast,

            textureVariation,

            edgeStrength:
                gradientSum / validCount,

            edgeDensity:
                edgeCount / validCount * 100,

            pixelCount: count

        };

    }

    // ==================================================
    // RELATIVE TEXTURE CLASSIFICATION
    // ==================================================

    function classifyRegions(regions) {

        const values = regions.map(
            r => r.metrics.textureVariation
        );

        const min = Math.min(...values);

        const max = Math.max(...values);

        return regions.map(region => {

            const value =
                region.metrics.textureVariation;

            const relative = max - min > .0001

                ? (value - min) / (max - min)

                : .5;

            let level;

            let color;

            if (relative >= .67) {

                level = 'Higher texture variation';

                color = '#ff536f';

            } else if (relative >= .33) {

                level = 'Moderate texture variation';

                color = '#ffb547';

            } else {

                level = 'Lower texture variation';

                color = '#00e5c8';

            }

            return {

                ...region,

                relative,

                level,

                color

            };

        });

    }

    // ==================================================
    // REGIONAL ANALYSIS
    // ==================================================

    async function runRegionalAnalysis() {

        if (
            busy ||
            regionalBusy ||
            !samples.length
        ) return;

        regionalBusy = true;

        const originalSource = samples[0];

        const statusLabel = $('regionalStatus');

        const runButton = $('regionalRun');

        regionalReport = null;

        regionalFaces = [];

        regionalSource = null;

        selectedRegion = -1;

        $('regionalList').replaceChildren();

        $('regionalCount').textContent = '--';

        $('regionalLandmarks').textContent = '--';

        $('regionalDetail').textContent =
            'Analyzing facial regions...';

        runButton.disabled = true;

        statusLabel.textContent =
            'Initializing facial region analysis...';

        renderRegionalCanvas();

        try {

            // REUSE EXISTING MEDIAPIPE MODEL

            if (!meshModel) {

                const {

                    FaceLandmarker,

                    FilesetResolver

                } = await import(

                    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'

                );

                const vision =
                    await FilesetResolver.forVisionTasks(

                        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm'

                    );

                meshModel =
                    await FaceLandmarker.createFromOptions(

                        vision,

                        {

                            baseOptions: {

                                modelAssetPath:

                                    'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

                            },

                            runningMode: 'IMAGE',

                            numFaces: 1

                        }

                    );

            }

            if (samples[0] !== originalSource) {

                throw new Error(
                    'Media changed. Run analysis again.'
                );

            }

            const source =
                document.createElement('canvas');

            source.width = originalSource.width;

            source.height = originalSource.height;

            source.getContext('2d').drawImage(

                originalSource,

                0,

                0

            );

            statusLabel.textContent =
                'Detecting facial landmarks...';

            const result = meshModel.detect(source);

            const face = result.faceLandmarks?.[0];

            if (!face) {

                throw new Error(
                    'No detectable face found.'
                );

            }

            regionalSource = source;

            const measured = [];

            for (const region of REGIONS) {

                const bounds = getRegionBounds(

                    region.points,

                    face,

                    source.width,

                    source.height

                );

                const metrics = measureRegion(

                    source,

                    bounds

                );

                if (!metrics) continue;

                measured.push({

                    name: region.name,

                    bounds,

                    metrics

                });

            }

            if (!measured.length) {

                throw new Error(
                    'Facial regions are too small to inspect.'
                );

            }

            regionalFaces = classifyRegions(measured);

            regionalReport = {

                project: 'DeepTrace AI V8',

                filename: file?.name || 'Unknown',

                createdAt: new Date().toISOString(),

                landmarks: face.length,

                analyzedRegions: regionalFaces.length,

                sample: 'First sampled image or video frame',

                methodology:

                    'Local luminance, contrast, gradient and Laplacian measurements.',

                limitation:

                    'Relative texture variation is not a manipulation probability.',

                regions: regionalFaces

            };

            $('regionalCount').textContent =
                regionalFaces.length;

            $('regionalLandmarks').textContent =
                face.length;

            statusLabel.textContent =

                'Analysis complete · ' +

                regionalFaces.length +

                ' facial regions measured';

            renderRegionalCanvas();

            renderRegionalList();

            $('regionalDetail').textContent =
                'Select any highlighted region to inspect its measurements.';

        } catch (error) {

            console.error(
                'Regional analysis error:',
                error
            );

            statusLabel.textContent =

                'Analysis unavailable: ' +

                error.message;

            $('regionalDetail').textContent =
                'Regional measurements unavailable.';

        } finally {

            regionalBusy = false;

            runButton.disabled = false;

        }

    }

    // ==================================================
    // FACE CLOSE-UP TRANSFORMATION
    // ==================================================

    function getRegionalTransform() {

        const canvas = $('regionalCanvas');

        const width = regionalSource.width;

        const height = regionalSource.height;

        const left = Math.min(

            ...regionalFaces.map(r => r.bounds.x)

        );

        const top = Math.min(

            ...regionalFaces.map(r => r.bounds.y)

        );

        const right = Math.max(

            ...regionalFaces.map(

                r => r.bounds.x + r.bounds.w

            )

        );

        const bottom = Math.max(

            ...regionalFaces.map(

                r => r.bounds.y + r.bounds.h

            )

        );

        const size = Math.min(

            width,

            height,

            Math.max(

                right - left,

                bottom - top

            ) * 1.7

        );

        const ox = Math.max(

            0,

            Math.min(

                width - size,

                (left + right - size) / 2

            )

        );

        const oy = Math.max(

            0,

            Math.min(

                height - size,

                (top + bottom - size) / 2

            )

        );

        return {

            ox,

            oy,

            size,

            scale: canvas.width / size

        };

    }

    // ==================================================
    // INTERACTIVE FACIAL HEATMAP
    // ==================================================

    function renderRegionalCanvas() {

        const canvas = $('regionalCanvas');

        if (!canvas) return;

        const context = canvas.getContext('2d');

        context.clearRect(

            0,

            0,

            canvas.width,

            canvas.height

        );

        if (

            !regionalSource ||

            !regionalFaces.length ||

            !regionalReport

        ) return;

        const t = getRegionalTransform();

        context.drawImage(

            regionalSource,

            t.ox,

            t.oy,

            t.size,

            t.size,

            0,

            0,

            canvas.width,

            canvas.height

        );

        if (!heatmapEnabled) return;

        regionalFaces.forEach((region, index) => {

            const b = region.bounds;

            const x = (b.x - t.ox) * t.scale;

            const y = (b.y - t.oy) * t.scale;

            const w = b.w * t.scale;

            const h = b.h * t.scale;

            const active = index === selectedRegion;

            context.save();

            context.fillStyle =

                region.color +

                (active ? '55' : '25');

            context.strokeStyle = region.color;

            context.lineWidth = active ? 4 : 1.8;

            context.shadowColor = region.color;

            context.shadowBlur = active ? 20 : 7;

            context.fillRect(x, y, w, h);

            context.strokeRect(x, y, w, h);

            context.shadowBlur = 0;

            // REGION MARKER

            const cx = x + w / 2;

            const cy = y + h / 2;

            context.beginPath();

            context.arc(

                cx,

                cy,

                active ? 7 : 4,

                0,

                Math.PI * 2

            );

            context.fillStyle = region.color;

            context.fill();

            // REGION LABEL

            context.font = '600 13px monospace';

            const text =

                String(index + 1).padStart(2, '0') +

                ' / ' +

                region.name.toUpperCase();

            const tw =
                context.measureText(text).width + 16;

            const tx = Math.max(

                5,

                Math.min(

                    canvas.width - tw - 5,

                    x

                )

            );

            const ty = Math.max(5, y - 27);

            context.fillStyle = '#03121aeb';

            context.fillRect(tx, ty, tw, 24);

            context.strokeRect(tx, ty, tw, 24);

            context.fillStyle = region.color;

            context.fillText(

                text,

                tx + 8,

                ty + 16

            );

            context.restore();

        });

    }

    // ==================================================
    // REGION RESULT CARDS
    // ==================================================

    function renderRegionalList() {

        const list = $('regionalList');

        list.replaceChildren();

        regionalFaces.forEach((region, index) => {

            const card = document.createElement('button');

            card.type = 'button';

            card.className = 'regional-card';

            if (index === selectedRegion) {

                card.classList.add('active');

            }

            card.style.setProperty(

                '--region-color',

                region.color

            );

            card.innerHTML = `

                <div class="regional-card-top">

                    <span class="regional-number">

                        ${String(index + 1).padStart(2, '0')}

                    </span>

                    <strong>${region.name}</strong>

                    <span class="regional-card-dot"></span>

                </div>

                <div class="regional-card-value">

                    ${region.metrics.textureVariation.toFixed(2)}

                    <small>Texture variation</small>

                </div>

                <div class="regional-track">

                    <div style="width:${region.relative * 100}%">

                    </div>

                </div>

                <div class="regional-card-label">

                    ${region.level}

                </div>

            `;

            card.onclick = () => selectRegion(index);

            list.append(card);

        });

    }

    // ==================================================
    // SELECT AND INSPECT REGION
    // ==================================================

    function selectRegion(index) {

        if (!regionalFaces[index]) return;

        if (selectedRegion === index) return;

        selectedRegion = index;

        const region = regionalFaces[index];

        const m = region.metrics;

        $('regionalDetail').innerHTML = `

            <div class="regional-section-label">

                SELECTED REGION / ${region.name.toUpperCase()}

            </div>

            <h3>${region.name}</h3>

            <div class="regional-metrics">

                <div>

                    <small>MEAN LUMINANCE</small>

                    <strong>${m.brightness.toFixed(2)}</strong>

                </div>

                <div>

                    <small>LOCAL CONTRAST</small>

                    <strong>${m.contrast.toFixed(2)}</strong>

                </div>

                <div>

                    <small>TEXTURE VARIATION</small>

                    <strong>${m.textureVariation.toFixed(2)}</strong>

                </div>

                <div>

                    <small>EDGE STRENGTH</small>

                    <strong>${m.edgeStrength.toFixed(2)}</strong>

                </div>

                <div>

                    <small>EDGE DENSITY</small>

                    <strong>${m.edgeDensity.toFixed(1)}%</strong>

                </div>

                <div>

                    <small>PIXELS INSPECTED</small>

                    <strong>${m.pixelCount.toLocaleString()}</strong>

                </div>

            </div>

            <p>

                ${region.level} relative to the other measured

                facial regions. This does not establish that

                the selected region was manipulated.

            </p>

        `;

        renderRegionalCanvas();

        renderRegionalList();

    }

    // ==================================================
    // HOVER DETECTION
    // ==================================================

    function inspectPointer(event) {

        if (

            !regionalReport ||

            !regionalSource ||

            !heatmapEnabled

        ) return;

        const canvas = $('regionalCanvas');

        const rect = canvas.getBoundingClientRect();

        const t = getRegionalTransform();

        const x =

            (event.clientX - rect.left) *

            canvas.width / rect.width /

            t.scale + t.ox;

        const y =

            (event.clientY - rect.top) *

            canvas.height / rect.height /

            t.scale + t.oy;

        const matches = regionalFaces

            .map((region, index) => ({

                region,

                index

            }))

            .filter(({region}) => {

                const b = region.bounds;

                return (

                    x >= b.x &&

                    x <= b.x + b.w &&

                    y >= b.y &&

                    y <= b.y + b.h

                );

            })

            .sort((a, b) =>

                a.region.bounds.w *

                a.region.bounds.h -

                b.region.bounds.w *

                b.region.bounds.h

            );

        canvas.style.cursor =

            matches.length ? 'crosshair' : 'default';

        if (matches.length) {

            selectRegion(matches[0].index);

        }

    }

    // ==================================================
    // EXPORT REGIONAL REPORT
    // ==================================================

    function exportRegionalReport() {

        if (!regionalReport) {

            alert('Run regional analysis first.');

            return;

        }

        const blob = new Blob(

            [JSON.stringify(regionalReport, null, 2)],

            {

                type: 'application/json'

            }

        );

        const url = URL.createObjectURL(blob);

        const anchor = document.createElement('a');

        anchor.href = url;

        anchor.download =

            'DeepTrace-Regional-Report-' +

            Date.now() +

            '.json';

        document.body.append(anchor);

        anchor.click();

        anchor.remove();

        setTimeout(

            () => URL.revokeObjectURL(url),

            1000

        );

    }

    // ==================================================
    // RESET REGIONAL DATA ON NEW MEDIA
    // ==================================================

    document.addEventListener('change', event => {

        if (event.target?.type !== 'file') return;

        regionalReport = null;

        regionalSource = null;

        regionalFaces = [];

        selectedRegion = -1;

        if ($('regionalPanel')) {

            $('regionalPanel').hidden = true;

            $('regionalList').replaceChildren();

            $('regionalCount').textContent = '--';

            $('regionalLandmarks').textContent = '--';

            $('regionalStatus').textContent =
                'Awaiting facial analysis.';

            renderRegionalCanvas();

        }

    });

    createRegionalInterface();

})();

// ======================================================
// DEEPTRACE AI V8 — END OF REGIONAL ENGINE
// ======================================================
