
const MODEL_ID =
    'onnx-community/Deep-Fake-Detector-v2-Model-ONNX';

let detectorPromise;
let faceModelPromise;

// ==========================================
// LOAD AI CLASSIFICATION MODEL
// ==========================================

async function loadDetector(status) {

    if (!detectorPromise) {

        status('Loading DeepTrace AI engine…');

        detectorPromise = (async () => {

            const { pipeline } = await import(
                'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2'
            );

            return await pipeline(
                'image-classification',
                MODEL_ID,
                {
                    dtype: 'q8',
                    device: 'wasm'
                }
            );

        })().catch(error => {

            detectorPromise = null;
            throw error;

        });
    }

    return await detectorPromise;
}

// ==========================================
// LOAD FACE DETECTION MODEL
// ==========================================

async function loadFaceModel(status) {

    if (!faceModelPromise) {

        status('Initializing facial analysis…');

        faceModelPromise = (async () => {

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

            return await FaceLandmarker.createFromOptions(
                vision,
                {
                    baseOptions: {
                        modelAssetPath:
                            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
                    },

                    runningMode: 'IMAGE',
                    numFaces: 1,

                    minFaceDetectionConfidence: 0.5,
                    minFacePresenceConfidence: 0.5
                }
            );

        })().catch(error => {

            faceModelPromise = null;
            throw error;

        });
    }

    return await faceModelPromise;
}

// ==========================================
// AUTOMATIC FACE EXTRACTION
// ==========================================

async function cropFace(canvas, status) {

    const model = await loadFaceModel(status);

    const result = model.detect(canvas);

    if (!result.faceLandmarks?.length) {
        return null;
    }

    const face = result.faceLandmarks[0];

    const W = canvas.width;
    const H = canvas.height;

    const xs = face.map(p => p.x * W);
    const ys = face.map(p => p.y * H);

    const left = Math.min(...xs);
    const right = Math.max(...xs);

    const top = Math.min(...ys);
    const bottom = Math.max(...ys);

    const faceWidth = right - left;
    const faceHeight = bottom - top;

    if (faceWidth < 40 || faceHeight < 40) {
        return null;
    }

    const size = Math.min(
        W,
        H,
        Math.max(faceWidth, faceHeight) * 1.6
    );

    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;

    const x = Math.max(
        0,
        Math.min(W - size, centerX - size / 2)
    );

    const y = Math.max(
        0,
        Math.min(H - size, centerY - size / 2)
    );

    const cropped = document.createElement('canvas');

    cropped.width = Math.round(size);
    cropped.height = Math.round(size);

    const ctx = cropped.getContext('2d');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(
        canvas,
        x, y, size, size,
        0, 0,
        cropped.width,
        cropped.height
    );

    return cropped;
}

// ==========================================
// VALIDATE MODEL PREDICTIONS
// ==========================================

async function classify(detector, canvas) {

    const result = await detector(
        canvas.toDataURL('image/png'),
        {
            top_k: 2
        }
    );

    const fake = result.find(
        x => x.label.trim().toLowerCase() === 'deepfake'
    );

    const real = result.find(
        x => x.label.trim().toLowerCase() === 'realism'
    );

    if (!fake || !real) {

        throw new Error(
            'Unexpected model labels: ' +
            JSON.stringify(result)
        );
    }

    if (
        !Number.isFinite(fake.score) ||
        !Number.isFinite(real.score) ||
        fake.score < 0 ||
        fake.score > 1 ||
        real.score < 0 ||
        real.score > 1
    ) {
        throw new Error('Invalid AI prediction.');
    }

    return {
        fake: fake.score,
        real: real.score,
        labels: result
    };
}

// ==========================================
// MULTI-PASS DETECTION ENGINE
// ==========================================

export async function predict(
    canvas,
    status = () => {}
) {

    if (!canvas || !canvas.width || !canvas.height) {
        throw new Error('Invalid input image.');
    }

    const detector = await loadDetector(status);

    // PASS 1: Full image analysis

    status('Pass 1/2: Analyzing original image…');

    const original = await classify(
        detector,
        canvas
    );

    // PASS 2: Face-specific analysis

    let facial = null;
    let faceError = null;

    try {

        status('Locating facial region…');

        const croppedFace = await cropFace(
            canvas,
            status
        );

        if (croppedFace) {

            status('Pass 2/2: Analyzing cropped face…');

            facial = await classify(
                detector,
                croppedFace
            );
        }

    } catch (error) {

        faceError = error.message;

        console.warn(
            'Face analysis unavailable:',
            error
        );
    }

    // Compare both model predictions

    const difference = facial
        ? Math.abs(original.fake - facial.fake)
        : null;

    const agreement = facial
        ? (
            (original.fake >= 0.5) ===
            (facial.fake >= 0.5)
        )
        : null;

    // Prefer face-specific analysis because
    // this model was trained on facial imagery.
    // This selection requires validation.

    const selected = facial || original;

    const fake = selected.fake;
    const real = selected.real;

    // Detailed diagnostic information

    console.group('DeepTrace AI — Multi-Pass Analysis');

    console.table({

        'Original Image': {
            Real: (original.real * 100).toFixed(2) + '%',
            Synthetic: (original.fake * 100).toFixed(2) + '%'
        },

        'Cropped Face': {
            Real: facial
                ? (facial.real * 100).toFixed(2) + '%'
                : 'Unavailable',

            Synthetic: facial
                ? (facial.fake * 100).toFixed(2) + '%'
                : 'Unavailable'
        },

        'Selected Result': {
            Real: (real * 100).toFixed(2) + '%',
            Synthetic: (fake * 100).toFixed(2) + '%'
        }

    });

    console.log('Prediction agreement:', agreement);

    console.log(
        'Score difference:',
        difference === null
            ? 'Unavailable'
            : (difference * 100).toFixed(2) + ' points'
    );

    console.groupEnd();

    status('Multi-pass analysis completed.');

    // Compatible with existing script.js

    return {

        fake,
        real,

        labels: selected.labels,

        originalScore: original.fake,

        faceScore: facial
            ? facial.fake
            : null,

        difference,

        agreement,

        faceDetected: Boolean(facial),

        faceError,

        analysisMode: facial
            ? 'face-focused'
            : 'full-image-only',

        model: MODEL_ID,

        limitation:
            'Experimental uncalibrated classification. Results are not proof of authenticity.'

    };
}

// ==========================================
// DEEPTRACE AI V4
// MULTI-PASS DETECTION ENGINE
// ==========================================
