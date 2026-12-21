
  function parsePageRange(spec, total) {
    const clean = (spec || '').trim();
    if (!clean) return Array.from({ length: total }, (_, i) => i);
    const set = new Set();
    clean.split(',').forEach(part => {
      const p = part.trim();
      if (!p) return;
      if (p.includes('-')) {
        const [a, b] = p.split('-').map(n => parseInt(n.trim(), 10));
        if (!isNaN(a) && !isNaN(b)) {
          for (let i = Math.min(a, b); i <= Math.max(a, b); i++) {
            if (i >= 1 && i <= total) set.add(i - 1);
          }
        }
      } else {
        const n = parseInt(p, 10);
        if (!isNaN(n) && n >= 1 && n <= total) set.add(n - 1);
      }
    });
    const arr = Array.from(set).sort((x, y) => x - y);
    return arr.length ? arr : Array.from({ length: total }, (_, i) => i);
  }

// ParikshaKit v4 — 44 Verified Indian Government Exam Presets + Smart KB Fitting
(() => {
  'use strict';

  // ---- Navigation ----
  const navBtns = document.querySelectorAll('.nav-btn');
  const panels = document.querySelectorAll('.panel');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      navBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const panel = document.getElementById('panel-' + btn.dataset.tab);
      if (panel) panel.classList.add('active');
    });
  });

  // ---- Utilities ----
  function loadImageFromFile(file, onLoad, onError) {
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      onError && onError('Please choose a valid JPG, PNG, or WEBP image.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => onError && onError('Failed to read the selected file.');
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => onError && onError('Could not decode the selected image.');
      img.onload = () => onLoad(img, file);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function bindDropzone(dropzoneEl, inputEl, onFile) {
    if (!dropzoneEl || !inputEl) return;
    inputEl.addEventListener('change', () => {
      if (inputEl.files && inputEl.files[0]) onFile(inputEl.files[0]);
    });
    ['dragenter', 'dragover'].forEach(evt => {
      dropzoneEl.addEventListener(evt, e => {
        e.preventDefault();
        dropzoneEl.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach(evt => {
      dropzoneEl.addEventListener(evt, e => {
        e.preventDefault();
        dropzoneEl.classList.remove('dragover');
      });
    });
    dropzoneEl.addEventListener('drop', e => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) onFile(file);
    });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function drawPlaceholder(canvas, title, subtitle) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
    ctx.fillStyle = '#475569';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 8);
    if (subtitle) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 13px system-ui, -apple-system, sans-serif';
      ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 18);
    }
  }

  // ---- TAB 1: STUDIO ----
  const studioDropzone = document.getElementById('studioDropzone');
  const studioFile = document.getElementById('studioFile');
  const studioDzEmpty = document.getElementById('studioDzEmpty');
  const studioDzFilled = document.getElementById('studioDzFilled');
  const studioFileName = document.getElementById('studioFileName');
  const studioFileMeta = document.getElementById('studioFileMeta');

  const presetSelect = document.getElementById('presetSelect');
  const presetSpecCard = document.getElementById('presetSpecCard');
  const presetSpecTitle = document.getElementById('presetSpecTitle');
  const presetSpecPill = document.getElementById('presetSpecPill');
  const presetSpecNote = document.getElementById('presetSpecNote');

  const formatSelect = document.getElementById('formatSelect');
  const outWidth = document.getElementById('outWidth');
  const outHeight = document.getElementById('outHeight');
  const qualityRange = document.getElementById('qualityRange');
  const brightRange = document.getElementById('brightRange');
  const fitMode = document.getElementById('fitMode');
  const cropZoom = document.getElementById('cropZoom');
  const cropX = document.getElementById('cropX');
  const cropY = document.getElementById('cropY');
  const cropZoomVal = document.getElementById('cropZoomVal');
  const cropXVal = document.getElementById('cropXVal');
  const cropYVal = document.getElementById('cropYVal');
  const bioAutoToggle = document.getElementById('bioAutoToggle');
  const bioGuideToggle = document.getElementById('bioGuideToggle');
  const bioRunBtn = document.getElementById('bioRunBtn');
  const bioStatus = document.getElementById('bioStatus');
  const bioGuideCanvas = document.getElementById('bioGuideCanvas');
  const cropRotate = document.getElementById('cropRotate');
  const cropRotateVal = document.getElementById('cropRotateVal');
  let faceDetector = null;
  let fdLoadPromise = null;
  let fdFailed = false;
  let lastFaceDet = null; // { eyeMidX, eyeMidY, angleDeg, headH, chinY, topHeadY }


  const qualityVal = document.getElementById('qualityVal');
  const brightVal = document.getElementById('brightVal');
  const signWhitener = document.getElementById('signWhitener');
  const bgRemoveToggle = document.getElementById('bgRemoveToggle');
  const bgControls = document.getElementById('bgControls');
  const bgSwatches = document.getElementById('bgSwatches');
  const bgCustomColor = document.getElementById('bgCustomColor');
  const bgCustomDot = document.getElementById('bgCustomDot');
  const bgTolerance = document.getElementById('bgTolerance');
  const bgFeather = document.getElementById('bgFeather');
  const bgTolVal = document.getElementById('bgTolVal');
  const bgFeatherVal = document.getElementById('bgFeatherVal');
  let selectedBgColor = '#ffffff';

  const addBorder = document.getElementById('addBorder');
  const stampName = document.getElementById('stampName');
  const stampDop = document.getElementById('stampDop');
  const downloadStudioBtn = document.getElementById('downloadStudioBtn');
  const resetStudioBtn = document.getElementById('resetStudioBtn');
  const studioCanvas = document.getElementById('studioCanvas');
  const studioMeta = document.getElementById('studioMeta');
  const studioOutputChip = document.getElementById('studioOutputChip');

  let studioImg = null;
  let lastBlob = null;
  drawPlaceholder(studioCanvas, 'No image selected', 'Upload a photo or signature on the left');

  // 44 Indian Government Exam Presets (based on official notification specs; always verify latest notice)
  const PRESETS = {
    ssc_cgl_photo:  { name: 'SSC CGL / CHSL / GD Photo', w: 275, h: 354, minKB: 20, maxKB: 50, q: 82, fmt: 'image/jpeg', note: 'Plain light/white background. No caps or dark glasses. Verify live photo rules on ssc.gov.in.' },
    ssc_cgl_sign:   { name: 'SSC CGL / Steno / Sel. Post Sign', w: 236, h: 79, minKB: 10, maxKB: 20, q: 86, fmt: 'image/jpeg', whiten: true, note: 'Black ink on plain white paper, running handwriting (no capital letters).' },
    ssc_chsl_sign:  { name: 'SSC CHSL / MTS / CPO Sign', w: 140, h: 60, minKB: 10, maxKB: 20, q: 90, fmt: 'image/jpeg', whiten: true, note: 'Horizontal signature on unruled white paper in JPG format.' },
    ssc_gd_sign:    { name: 'SSC GD Constable Sign', w: 240, h: 80, minKB: 10, maxKB: 20, q: 85, fmt: 'image/jpeg', whiten: true, note: 'Black ink signature between 10 KB and 20 KB in JPG.' },
    upsc_photo:     { name: 'UPSC CSE / IAS / IPS Photo', w: 400, h: 400, minKB: 20, maxKB: 200, q: 88, fmt: 'image/jpeg', note: 'Clear colour photo, plain white background, face clearly visible.' },
    upsc_sign:      { name: 'UPSC CSE / NDA / CAPF Sign', w: 400, h: 400, minKB: 20, maxKB: 100, q: 85, fmt: 'image/jpeg', whiten: true, note: 'Dark ink on white sheet. Official range 350–500 px, 20–100 KB.' },
    upsc_nda_photo: { name: 'UPSC NDA / CAPF Photo', w: 350, h: 350, minKB: 20, maxKB: 200, q: 88, fmt: 'image/jpeg', note: 'Square passport photo, 350×350 px recommended.' },
    ibps_photo:     { name: 'IBPS / SBI PO & Clerk Photo', w: 200, h: 230, minKB: 20, maxKB: 50, q: 88, fmt: 'image/jpeg', note: '4.5×3.5 cm light/white background. No red-eye or dark glasses.' },
    ibps_sign:      { name: 'IBPS / SBI PO & Clerk Sign', w: 140, h: 60, minKB: 10, maxKB: 20, q: 92, fmt: 'image/jpeg', whiten: true, note: 'Black ink on white paper. Capital-letter signatures are rejected.' },
    ibps_lti:       { name: 'IBPS / SBI Left Thumb Impression', w: 240, h: 240, minKB: 20, maxKB: 50, q: 85, fmt: 'image/jpeg', note: 'Blue or black ink stamp pad on white paper; ridges must be clear.' },
    ibps_decl:      { name: 'IBPS Handwritten Declaration', w: 800, h: 400, minKB: 50, maxKB: 100, q: 80, fmt: 'image/jpeg', whiten: true, note: 'English handwritten text on white paper with black ink.' },
    rrb_ntpc_photo: { name: 'RRB NTPC / Group D Photo', w: 350, h: 450, minKB: 30, maxKB: 70, q: 84, fmt: 'image/jpeg', note: 'Plain white/off-white background. Add Name & DOP if notification asks.' },
    rrb_alp_photo:  { name: 'RRB ALP Photo', w: 275, h: 354, minKB: 30, maxKB: 70, q: 86, fmt: 'image/jpeg', note: '3.5×4.5 cm colour photo, clear eyes and ears.' },
    rrb_sign:       { name: 'RRB NTPC / Group D / ALP Sign', w: 140, h: 60, minKB: 30, maxKB: 49, q: 98, fmt: 'image/jpeg', whiten: true, note: 'Running handwriting on white paper. Always verify KB limit in latest CEN.' },
    neet_ug_photo:  { name: 'NEET UG / JEE Main Photo', w: 275, h: 354, minKB: 10, maxKB: 200, q: 88, fmt: 'image/jpeg', note: '80% face coverage, white background. Name & date if required.' },
    neet_ug_sign:   { name: 'NEET UG / JEE Main Sign', w: 275, h: 118, minKB: 10, maxKB: 100, q: 88, fmt: 'image/jpeg', whiten: true, note: 'Running handwriting on white paper in JPG format.' },
    neet_pg_photo:  { name: 'NEET PG Photo', w: 350, h: 450, minKB: 10, maxKB: 80, q: 82, fmt: 'image/jpeg', note: 'Recent colour photo with plain white background.' },
    neet_pg_sign:   { name: 'NEET PG Sign', w: 350, h: 150, minKB: 10, maxKB: 80, q: 82, fmt: 'image/jpeg', whiten: true, note: 'Dark ink signature on white unruled paper.' },
    cuet_photo:     { name: 'CUET UG / UGC NET Photo', w: 350, h: 450, minKB: 10, maxKB: 200, q: 88, fmt: 'image/jpeg', note: 'White background, clear ears and eyes.' },
    cuet_sign:      { name: 'CUET UG / UGC NET Sign', w: 350, h: 150, minKB: 10, maxKB: 50, q: 84, fmt: 'image/jpeg', whiten: true, note: 'Clear signature in JPG/JPEG format.' },
    ctet_photo:     { name: 'CTET Photo', w: 350, h: 450, minKB: 10, maxKB: 100, q: 84, fmt: 'image/jpeg', note: 'Recent passport-size colour photo.' },
    ctet_sign:      { name: 'CTET Sign', w: 350, h: 150, minKB: 3, maxKB: 30, q: 78, fmt: 'image/jpeg', whiten: true, note: 'Clear signature between 3 KB and 30 KB.' },
    agniveer_photo: { name: 'Army / Navy Agniveer Photo', w: 350, h: 450, minKB: 10, maxKB: 50, q: 80, fmt: 'image/jpeg', note: 'Light background, clear front-facing colour photo.' },
    agniveer_sign:  { name: 'Army / Navy Agniveer Sign', w: 350, h: 150, minKB: 10, maxKB: 20, q: 74, fmt: 'image/jpeg', whiten: true, note: 'Black/blue ink signature under 20 KB.' },
    crpf_photo:     { name: 'CRPF / Police Photo', w: 350, h: 450, minKB: 50, maxKB: 100, q: 88, fmt: 'image/jpeg', note: 'Recent colour photo with plain background.' },
    crpf_sign:      { name: 'CRPF / Police Sign', w: 350, h: 150, minKB: 20, maxKB: 50, q: 85, fmt: 'image/jpeg', whiten: true, note: 'Black ink signature on clean white paper.' },
    gds_photo:      { name: 'India Post GDS Photo', w: 320, h: 400, minKB: 30, maxKB: 100, q: 86, fmt: 'image/jpeg', note: 'Plain light background, JPG format.' },
    gds_sign:       { name: 'India Post GDS Sign', w: 300, h: 120, minKB: 20, maxKB: 100, q: 88, fmt: 'image/jpeg', whiten: true, note: 'Clear signature on white sheet.' },
    jpsc_photo:     { name: 'JPSC Jharkhand Photo', w: 275, h: 354, minKB: 20, maxKB: 50, q: 82, fmt: 'image/jpeg', note: 'Plain light background, clear face.' },
    jpsc_sign:      { name: 'JPSC Jharkhand Sign', w: 275, h: 118, minKB: 10, maxKB: 20, q: 78, fmt: 'image/jpeg', whiten: true, note: 'Running handwriting on white paper.' },
    bpsc_photo:     { name: 'BPSC Bihar Photo', w: 250, h: 250, minKB: 20, maxKB: 50, q: 84, fmt: 'image/jpeg', note: 'Square colour photo, white/light background.' },
    bpsc_sign:      { name: 'BPSC Bihar Sign', w: 220, h: 100, minKB: 10, maxKB: 20, q: 80, fmt: 'image/jpeg', whiten: true, note: 'Clear signature between 10 KB and 20 KB.' },
    uppsc_photo:    { name: 'UPPSC Photo', w: 394, h: 472, minKB: 20, maxKB: 50, q: 78, fmt: 'image/jpeg', note: 'Check latest UPPSC notice for photo+sign merge rules.' },
    uppsc_sign:     { name: 'UPPSC Sign', w: 472, h: 236, minKB: 10, maxKB: 30, q: 76, fmt: 'image/jpeg', whiten: true, note: 'Black ink on clean white paper.' },
    mppsc_photo:    { name: 'MPPSC Photo', w: 275, h: 354, minKB: 25, maxKB: 200, q: 88, fmt: 'image/jpeg', note: 'Colour photo with plain background.' },
    rpsc_photo:     { name: 'RPSC Rajasthan Photo', w: 350, h: 450, minKB: 50, maxKB: 100, q: 88, fmt: 'image/jpeg', note: 'Passport colour photo, plain light background.' },
    rpsc_sign:      { name: 'RPSC Rajasthan Sign', w: 280, h: 80, minKB: 20, maxKB: 50, q: 88, fmt: 'image/jpeg', whiten: true, note: 'Wide signature format on white paper.' },
    wbcs_photo:     { name: 'WBPSC / WBCS Photo', w: 138, h: 177, minKB: 20, maxKB: 100, q: 94, fmt: 'image/jpeg', note: 'Compact passport photo, clear contrast.' },
    wbcs_sign:      { name: 'WBPSC / WBCS Sign', w: 138, h: 59, minKB: 10, maxKB: 20, q: 92, fmt: 'image/jpeg', whiten: true, note: 'Black ink signature on white sheet.' },
    passport_photo: { name: 'Indian Passport Photo', w: 413, h: 531, minKB: 50, maxKB: 100, q: 86, fmt: 'image/jpeg', note: 'MEA 35×45 mm standard, white background, neutral expression.' },
    psu_photo:      { name: 'IOCL / AAI / FCI Photo', w: 200, h: 230, minKB: 20, maxKB: 50, q: 88, fmt: 'image/jpeg', note: 'Standard PSU portal passport photo.' },
    psu_sign:       { name: 'IOCL / AAI / FCI Sign', w: 140, h: 60, minKB: 10, maxKB: 20, q: 92, fmt: 'image/jpeg', whiten: true, note: 'Standard PSU portal signature.' },
    aibe_photo:     { name: 'AIBE Bar Exam Photo', w: 350, h: 450, minKB: 10, maxKB: 50, q: 80, fmt: 'image/jpeg', note: 'Passport-size photo under 50 KB.' },
    epfo_sign:      { name: 'EPFO SSA Sign', w: 350, h: 150, minKB: 4, maxKB: 30, q: 78, fmt: 'image/jpeg', whiten: true, note: 'Clear signature between 4 KB and 30 KB.' }
  };

  function updatePresetCard() {
    const p = PRESETS[presetSelect.value];
    if (!p) {
      presetSpecCard.hidden = true;
      return;
    }
    presetSpecCard.hidden = false;
    presetSpecTitle.textContent = p.name;
    presetSpecPill.textContent = `${p.w}×${p.h} px · ${p.minKB}–${p.maxKB} KB · JPG`;
    presetSpecNote.textContent = p.note;
  }

  function encodeWithinPreset(canvas, mime, targetQ, preset, cb) {
    if (!preset || mime === 'image/png') {
      canvas.toBlob(blob => cb(blob, targetQ), mime, targetQ);
      return;
    }
    const maxBytes = preset.maxKB * 1024;
    const minBytes = preset.minKB * 1024;
    canvas.toBlob(blob => {
      if (!blob) return cb(null, targetQ);
      if (blob.size <= maxBytes && blob.size >= minBytes) return cb(blob, targetQ);
      // Binary search quality between 0.15 and 0.99 to fit inside maxKB
      let lo = 0.15, hi = 0.99, best = blob, bestQ = targetQ;
      let steps = 0;
      function step() {
        if (steps++ >= 7) return cb(best, bestQ);
        const mid = (lo + hi) / 2;
        canvas.toBlob(b => {
          if (!b) return cb(best, bestQ);
          if (b.size <= maxBytes && b.size >= minBytes) {
            return cb(b, mid);
          }
          if (b.size > maxBytes) {
            hi = mid;
            if (best.size > maxBytes || b.size < best.size) { best = b; bestQ = mid; }
          } else {
            lo = mid;
            if (best.size < minBytes || (b.size <= maxBytes && b.size > best.size)) { best = b; bestQ = mid; }
          }
          step();
        }, mime, mid);
      }
      step();
    }, mime, targetQ);
  }

  // ---- v11 AI PORTRAIT BACKGROUND REMOVER (MediaPipe SelfieSegmentation, No API Key) ----
  let selfieSegmenter = null;
  let aiLoadPromise = null;
  let aiFailed = false;
  let lastStudioAiMask = null;
  let lastStudioMaskKey = '';
  let lastA4AiMask = null;
  let lastA4MaskKey = '';

  function setAiStatus(text) {
    const el1 = document.getElementById('bgAiStatus');
    const el2 = document.getElementById('a4BgAiStatus');
    if (el1) el1.textContent = text;
    if (el2) el2.textContent = text;
  }

  function ensureSelfieSegmenter() {
    if (aiFailed) return Promise.resolve(null);
    if (selfieSegmenter) return Promise.resolve(selfieSegmenter);
    if (aiLoadPromise) return aiLoadPromise;
    if (typeof SelfieSegmentation === 'undefined') {
      aiFailed = true;
      return Promise.resolve(null);
    }
    setAiStatus('Loading AI portrait model (first time only)...');
    aiLoadPromise = new Promise(resolve => {
      try {
        const seg = new SelfieSegmentation({
          locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`
        });
        seg.setOptions({ modelSelection: 0 }); // 0 = general (higher accuracy for passport portraits)
        selfieSegmenter = seg;
        setAiStatus('AI portrait model ready (no API key)');
        resolve(seg);
      } catch (err) {
        aiFailed = true;
        setAiStatus('Offline fallback active (connect once for AI)');
        resolve(null);
      }
    });
    return aiLoadPromise;
  }

  function runAiSegmentation(sourceCanvas) {
    return ensureSelfieSegmenter().then(seg => {
      if (!seg) return null;
      return new Promise(resolve => {
        const timer = setTimeout(() => resolve(null), 15000);
        seg.onResults(results => {
          clearTimeout(timer);
          if (!results || !results.segmentationMask) return resolve(null);
          const mc = document.createElement('canvas');
          mc.width = sourceCanvas.width;
          mc.height = sourceCanvas.height;
          const mctx = mc.getContext('2d');
          mctx.drawImage(results.segmentationMask, 0, 0, mc.width, mc.height);
          resolve(mc);
        });
        try {
          seg.send({ image: sourceCanvas }).catch(() => {
            clearTimeout(timer);
            resolve(null);
          });
        } catch (e) {
          clearTimeout(timer);
          resolve(null);
        }
      });
    });
  }

  function compositeWithAiMask(ctx, sourceCanvas, maskCanvas, bgHex, featherPx) {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;

    // 1. Cut out the person using soft mask
    const fgCanvas = document.createElement('canvas');
    fgCanvas.width = w;
    fgCanvas.height = h;
    const fctx = fgCanvas.getContext('2d');
    if (featherPx > 0) fctx.filter = `blur(${(featherPx / 15).toFixed(1)}px)`;
    fctx.drawImage(maskCanvas, 0, 0, w, h);
    fctx.filter = 'none';
    fctx.globalCompositeOperation = 'source-in';
    fctx.drawImage(sourceCanvas, 0, 0, w, h);
    fctx.globalCompositeOperation = 'source-over';

    // 2. Fill clean solid exam background colour & draw crisp person cutout on top
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = bgHex || '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(fgCanvas, 0, 0, w, h);
  }

  function hexToRgb(hex) {
    const clean = (hex || '#ffffff').replace('#', '');
    const num = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function applyBackgroundReplace(ctx, w, h, bgHex, tolerance, feather) {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const [br, bg, bb] = hexToRgb(bgHex);

    // Sample background colour from top corners & upper-side edges
    const samples = [];
    const pts = [
      [2, 2], [w - 3, 2], [Math.floor(w * 0.5), 2],
      [2, Math.floor(h * 0.2)], [w - 3, Math.floor(h * 0.2)],
      [2, Math.floor(h * 0.4)], [w - 3, Math.floor(h * 0.4)]
    ];
    for (const [sx, sy] of pts) {
      const idx = (Math.max(0, Math.min(h - 1, sy)) * w + Math.max(0, Math.min(w - 1, sx))) * 4;
      samples.push([data[idx], data[idx + 1], data[idx + 2]]);
    }

    // Distance to closest sampled border colour (fast RGB Euclidean)
    const tolSq = tolerance * tolerance * 3;
    const softMax = tolerance + feather;
    const softSq = softMax * softMax * 3;

    function minDistSq(r, g, b) {
      let best = 1e9;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const dr = r - s[0];
        const dg = g - s[1];
        const db = b - s[2];
        const d = dr * dr + dg * dg + db * db;
        if (d < best) best = d;
      }
      return best;
    }

    // BFS flood-fill starting from top, left, and right borders
    const total = w * h;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0, tail = 0;

    function enqueue(px) {
      if (visited[px]) return;
      const i = px * 4;
      const d = minDistSq(data[i], data[i + 1], data[i + 2]);
      if (d <= softSq) {
        visited[px] = 1;
        queue[tail++] = px;
      }
    }

    for (let x = 0; x < w; x++) enqueue(x);
    for (let y = 1; y < Math.floor(h * 0.92); y++) {
      enqueue(y * w);
      enqueue(y * w + (w - 1));
    }

    while (head < tail) {
      const px = queue[head++];
      const i = px * 4;
      const d = minDistSq(data[i], data[i + 1], data[i + 2]);
      if (d <= tolSq) {
        data[i] = br;
        data[i + 1] = bg;
        data[i + 2] = bb;
      } else {
        const t = Math.max(0, Math.min(1, (Math.sqrt(d) - Math.sqrt(tolSq)) / Math.max(1, Math.sqrt(softSq) - Math.sqrt(tolSq))));
        data[i] = Math.round(br * (1 - t) + data[i] * t);
        data[i + 1] = Math.round(bg * (1 - t) + data[i + 1] * t);
        data[i + 2] = Math.round(bb * (1 - t) + data[i + 2] * t);
      }

      const x = px % w;
      const y = (px - x) / w;
      if (x > 0) enqueue(px - 1);
      if (x < w - 1) enqueue(px + 1);
      if (y > 0) enqueue(px - w);
      if (y < h - 1) enqueue(px + w);
    }

    ctx.putImageData(imgData, 0, 0);
  }

  // ---- v12 BIOMETRIC PASSPORT AUTO-ALIGN (35x45mm: Head ~33.8mm [75%], Eye line ~23–29mm from bottom) ----
  function setBioStatus(text) {
    if (bioStatus) bioStatus.textContent = text;
  }

  function ensureFaceDetector() {
    if (fdFailed) return Promise.resolve(null);
    if (faceDetector) return Promise.resolve(faceDetector);
    if (fdLoadPromise) return fdLoadPromise;
    if (typeof FaceDetection === 'undefined') {
      fdFailed = true;
      return Promise.resolve(null);
    }
    setBioStatus('Loading AI face detector...');
    fdLoadPromise = new Promise(resolve => {
      try {
        const fd = new FaceDetection({
          locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`
        });
        fd.setOptions({ model: 'full', minDetectionConfidence: 0.45 });
        faceDetector = fd;
        resolve(fd);
      } catch (e) {
        fdFailed = true;
        setBioStatus('Face detector unavailable (use manual sliders)');
        resolve(null);
      }
    });
    return fdLoadPromise;
  }

  function detectFaceBiometrics(img) {
    return ensureFaceDetector().then(fd => {
      if (!fd) return null;
      return new Promise(resolve => {
        const timer = setTimeout(() => resolve(null), 10000);
        // Send a reasonably sized canvas copy for fast mobile detection
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const maxSide = 720;
        const sc = Math.min(1, maxSide / Math.max(iw, ih));
        const tc = document.createElement('canvas');
        tc.width = Math.max(64, Math.round(iw * sc));
        tc.height = Math.max(64, Math.round(ih * sc));
        tc.getContext('2d').drawImage(img, 0, 0, tc.width, tc.height);

        fd.onResults(results => {
          clearTimeout(timer);
          if (!results || !results.detections || !results.detections.length) return resolve(null);
          // Pick largest face
          let best = results.detections[0];
          let bestArea = 0;
          for (const d of results.detections) {
            const bb = d.boundingBox || {};
            const area = (bb.width || 0) * (bb.height || 0);
            if (area > bestArea) { bestArea = area; best = d; }
          }
          const bb = best.boundingBox;
          const lm = best.landmarks || [];
          // MediaPipe FaceDetection landmarks: 0 = right eye, 1 = left eye, 2 = nose tip, 3 = mouth, 4 = right ear tragion, 5 = left ear tragion
          const cx = bb.xCenter * iw;
          const cy = bb.yCenter * ih;
          const bw = bb.width * iw;
          const bh = bb.height * ih;

          let eyeMidX = cx;
          let eyeMidY = cy - bh * 0.14;
          let angleDeg = 0;

          if (lm.length >= 2) {
            const e1x = lm[0].x * iw, e1y = lm[0].y * ih;
            const e2x = lm[1].x * iw, e2y = lm[1].y * ih;
            eyeMidX = (e1x + e2x) / 2;
            eyeMidY = (e1y + e2y) / 2;
            // Ensure left-to-right ordering so tilt stays small
            const dx = Math.abs(e2x - e1x);
            const dy = (e2x >= e1x) ? (e2y - e1y) : (e1y - e2y);
            if (dx > 5) {
              angleDeg = -(Math.atan2(dy, dx) * 180 / Math.PI);
              angleDeg = Math.max(-25, Math.min(25, Math.round(angleDeg * 2) / 2));
            }
          }

          // Estimate full head height (top of hair to chin) from bounding box
          // Face bbox usually covers eyebrows-to-chin; full head + hair is ~1.36x bbox height
          const headH = bh * 1.38;
          const chinY = cy + bh * 0.54;
          const topHeadY = chinY - headH;

          resolve({
            cx, cy, bw, bh,
            eyeMidX, eyeMidY, angleDeg,
            headH, chinY, topHeadY, iw, ih
          });
        });

        try {
          fd.send({ image: tc }).catch(() => {
            clearTimeout(timer);
            resolve(null);
          });
        } catch (err) {
          clearTimeout(timer);
          resolve(null);
        }
      });
    });
  }

  function applyBiometricAutoAlign(img, cb) {
    if (!img) return;
    if (!bioAutoToggle || !bioAutoToggle.checked || signWhitener.checked) {
      if (cb) cb();
      return;
    }
    setBioStatus('Detecting face, eyes & tilt...');
    detectFaceBiometrics(img).then(det => {
      if (!det) {
        lastFaceDet = null;
        setBioStatus('No face auto-detected — adjust sliders manually');
        if (cb) cb();
        return;
      }
      lastFaceDet = det;
      // Set straightening angle
      if (cropRotate) {
        cropRotate.value = det.angleDeg;
        cropRotateVal.textContent = det.angleDeg + '°';
      }
      // Calculate exact zoom & pan so head height is ~75% (33.8 mm / 45 mm)
      // and eye line sits around ~42% from top (~26 mm from bottom, right inside 22.5–29.2 mm spec)
      const w = Math.min(4000, Math.max(32, parseInt(outWidth.value, 10) || 413));
      const h = Math.min(4000, Math.max(32, parseInt(outHeight.value, 10) || 531));
      const targetHeadPx = h * 0.72; // ~32.4 mm (comfortably inside 31.5–36.0 mm)
      const coverScale = Math.max(w / det.iw, h / det.ih);
      const desiredScale = targetHeadPx / Math.max(10, det.headH);
      const zoomPct = Math.round(Math.max(80, Math.min(260, (desiredScale / coverScale) * 100)));

      if (fitMode) fitMode.value = 'cover';
      if (cropZoom) {
        cropZoom.value = zoomPct;
        cropZoomVal.textContent = zoomPct + '%';
      }

      // Compute panX and panY percentages matching renderStudio draw logic
      const finalScale = coverScale * (zoomPct / 100);
      const dw = det.iw * finalScale;
      const dh = det.ih * finalScale;
      const targetEyeY = h * 0.43; // ~25.6 mm from bottom (inside 22.5–29.2 mm)
      const targetCenterX = w * 0.5;

      const rawDx = targetCenterX - det.eyeMidX * finalScale;
      const rawDy = targetEyeY - det.eyeMidY * finalScale;

      const denomX = (w - dw);
      const denomY = (h - dh);
      const panXPct = Math.abs(denomX) > 2 ? Math.max(0, Math.min(100, Math.round((rawDx / denomX) * 100))) : 50;
      const panYPct = Math.abs(denomY) > 2 ? Math.max(0, Math.min(100, Math.round((rawDy / denomY) * 100))) : 25;

      if (cropX) { cropX.value = panXPct; cropXVal.textContent = panXPct + '%'; }
      if (cropY) { cropY.value = panYPct; cropYVal.textContent = panYPct + '%'; }

      lastStudioAiMask = null;
      lastStudioMaskKey = '';
      setBioStatus(`Aligned! Tilt ${det.angleDeg}° · Zoom ${zoomPct}% (35×45 mm spec)`);
      renderStudio(true);
      if (cb) cb();
    });
  }

  function drawBiometricGuides(w, h) {
    if (!bioGuideCanvas) return;
    if (!bioGuideToggle || !bioGuideToggle.checked || signWhitener.checked) {
      bioGuideCanvas.hidden = true;
      return;
    }
    bioGuideCanvas.hidden = false;
    bioGuideCanvas.width = w;
    bioGuideCanvas.height = h;
    const g = bioGuideCanvas.getContext('2d');
    g.clearRect(0, 0, w, h);

    const green = 'rgba(5, 150, 105, 0.88)';
    const softGreen = 'rgba(5, 150, 105, 0.45)';
    g.strokeStyle = green;
    g.lineWidth = Math.max(1.2, Math.round(w * 0.0035));

    // Top of head line (~8% from top)
    const yTop = Math.round(h * 0.08);
    // Eye line (~43% from top = ~25.6mm from bottom on 45mm photo)
    const yEye = Math.round(h * 0.43);
    // Chin line (~80% from top -> head height = ~72% = ~32.4mm)
    const yChin = Math.round(h * 0.80);

    // Draw horizontal dashed lines
    g.setLineDash([6, 4]);
    [yTop, yEye, yChin].forEach((y, i) => {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.strokeStyle = i === 1 ? green : softGreen;
      g.stroke();
    });

    // Center vertical line for nose/ear symmetry
    g.beginPath();
    g.moveTo(w / 2, 0);
    g.lineTo(w / 2, h);
    g.strokeStyle = 'rgba(5, 150, 105, 0.30)';
    g.stroke();
    g.setLineDash([]);

    // Small clean labels (preview overlay only)
    const fs = Math.max(9, Math.round(h * 0.025));
    g.font = `700 ${fs}px system-ui, sans-serif`;
    g.fillStyle = '#047857';
    g.textAlign = 'left';
    g.fillText('Head Top', 6, Math.max(fs + 2, yTop - 4));
    g.fillText('Eye Line (23–29mm)', 6, yEye - 4);
    g.fillText('Chin Line', 6, yChin + fs + 2);
  }


  // ---- v20: PORTAL REJECTION GUARD & EXAM FILE-NAME GENERATOR ----
  const portalRollInput = document.getElementById('portalRollInput');
  const portalDocType = document.getElementById('portalDocType');
  const portalFileNamePreview = document.getElementById('portalFileNamePreview');
  const copyFileNameBtn = document.getElementById('copyFileNameBtn');
  const rejectionGuardBadge = document.getElementById('rejectionGuardBadge');

  function getPortalFileName() {
    const mime = formatSelect ? formatSelect.value : 'image/jpeg';
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const roll = (portalRollInput && portalRollInput.value.trim().replace(/[^a-zA-Z0-9_-]/g, '')) || '';
    const tag = (portalDocType && portalDocType.value) || 'photo';
    const prefix = presetSelect && presetSelect.value !== 'custom' ? presetSelect.value : 'parikshakit';
    if (roll) return `${tag}_${roll}.${ext}`;
    return `${prefix}-${outWidth.value}x${outHeight.value}.${ext}`;
  }

  function updateRejectionGuard(kb) {
    if (portalFileNamePreview) portalFileNamePreview.textContent = getPortalFileName();
    if (!rejectionGuardBadge) return;
    if (!studioImg) {
      rejectionGuardBadge.className = 'guard-badge';
      rejectionGuardBadge.textContent = 'Upload photo/sign to check quality & ratio';
      return;
    }
    const iw = studioImg.naturalWidth || studioImg.width;
    const ih = studioImg.naturalHeight || studioImg.height;
    const ow = parseInt(outWidth.value, 10) || 413;
    const oh = parseInt(outHeight.value, 10) || 531;
    const preset = PRESETS[presetSelect.value] || null;
    const issues = [];
    if (Math.min(iw, ih) < 180) issues.push('Low-res source');
    if (preset && typeof kb === 'number') {
      if (kb < preset.minKB) issues.push(`Below ${preset.minKB} KB`);
      if (kb > preset.maxKB) issues.push(`Above ${preset.maxKB} KB`);
    }
    const ratioDiff = Math.abs((iw / ih) - (ow / oh)) / Math.max(0.1, ow / oh);
    if (fitMode && fitMode.value === 'stretch' && ratioDiff > 0.25) issues.push('Stretch risk');
    if (!issues.length) {
      rejectionGuardBadge.className = 'guard-badge ok';
      rejectionGuardBadge.textContent = '✓ Portal Guard OK — Ratio, clarity & size look good';
    } else {
      rejectionGuardBadge.className = 'guard-badge warn';
      rejectionGuardBadge.textContent = '⚠ Check: ' + issues.join(' · ');
    }
  }

  if (portalRollInput) portalRollInput.addEventListener('input', () => updateRejectionGuard());
  if (portalDocType) portalDocType.addEventListener('change', () => updateRejectionGuard());
  if (copyFileNameBtn) {
    copyFileNameBtn.addEventListener('click', () => {
      const fn = getPortalFileName();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fn).catch(() => {});
      }
      showToast(`Copied: ${fn}`, 'ok');
    });
  }

  function renderStudio(autoFit = false) {
    if (!studioImg) return;
    const rawW = parseInt(outWidth.value, 10);
    const rawH = parseInt(outHeight.value, 10);
    if (!rawW || rawW < 32 || !rawH || rawH < 32) return;
    const w = Math.min(4000, rawW);
    const h = Math.min(4000, rawH);
    studioCanvas.width = w;
    studioCanvas.height = h;
    const ctx = studioCanvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const filters = [`brightness(${brightRange.value}%)`];
    if (signWhitener.checked) filters.push('contrast(190%) grayscale(100%)');
    ctx.filter = filters.join(' ');
    const iw = studioImg.naturalWidth || studioImg.width;
    const ih = studioImg.naturalHeight || studioImg.height;
    const mode = fitMode ? fitMode.value : 'cover';
    const zoom = cropZoom ? (parseInt(cropZoom.value, 10) / 100) : 1;
    const panX = cropX ? (parseInt(cropX.value, 10) / 100) : 0.5;
    const panY = cropY ? (parseInt(cropY.value, 10) / 100) : 0.25;

    const rotDeg = cropRotate ? parseFloat(cropRotate.value) || 0 : 0;
    ctx.save();
    if (rotDeg !== 0) {
      ctx.translate(w / 2, h / 2);
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.translate(-w / 2, -h / 2);
    }
    if (mode === 'stretch') {
      ctx.drawImage(studioImg, 0, 0, w, h);
    } else if (mode === 'contain') {
      const baseScale = Math.min(w / iw, h / ih) * zoom;
      const dw = iw * baseScale;
      const dh = ih * baseScale;
      const dx = (w - dw) * panX;
      const dy = (h - dh) * panY;
      ctx.drawImage(studioImg, dx, dy, dw, dh);
    } else {
      // 'cover': real passport aspect ratio, zero stretching, zoom + pan crop + tilt straighten
      const baseScale = Math.max(w / iw, h / ih) * zoom;
      const dw = iw * baseScale;
      const dh = ih * baseScale;
      const dx = (w - dw) * panX;
      const dy = (h - dh) * panY;
      ctx.drawImage(studioImg, dx, dy, dw, dh);
    }
    ctx.restore();
    ctx.filter = 'none';

    if (bgRemoveToggle && bgRemoveToggle.checked && !signWhitener.checked) {
      const fea = bgFeather ? parseInt(bgFeather.value, 10) : 18;
      const srcSnap = document.createElement('canvas');
      srcSnap.width = w;
      srcSnap.height = h;
      srcSnap.getContext('2d').drawImage(studioCanvas, 0, 0);
      const maskKey = `${iw}x${ih}|${w}x${h}|${mode}|${zoom}|${panX}|${panY}|${rotDeg}|${brightRange.value}`;

      if (lastStudioAiMask && lastStudioMaskKey === maskKey) {
        compositeWithAiMask(ctx, srcSnap, lastStudioAiMask, selectedBgColor, fea);
      } else {
        setAiStatus('Removing background with AI...');
        runAiSegmentation(srcSnap).then(mask => {
          if (mask) {
            lastStudioAiMask = mask;
            lastStudioMaskKey = maskKey;
            setAiStatus('AI cutout done (free & local)');
            renderStudio(false);
          } else {
            const tol = bgTolerance ? parseInt(bgTolerance.value, 10) : 38;
            setAiStatus('Using edge fallback (check internet for AI)');
            applyBackgroundReplace(ctx, w, h, selectedBgColor, tol, fea);
          }
        });
      }
    }

    const nameText = stampName.value.trim();
    const dopText = stampDop.value.trim();
    if (nameText || dopText) {
      const barH = Math.max(20, Math.round(h * 0.14));
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillRect(0, h - barH, w, barH);
      ctx.fillStyle = '#0f172a';
      ctx.font = `bold ${Math.max(10, Math.round(barH * 0.42))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText([nameText, dopText].filter(Boolean).join('  |  '), w / 2, h - barH / 2, w - 10);
    }

    if (addBorder.checked) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = Math.max(1.5, Math.round(Math.min(w, h) * 0.006));
      ctx.strokeRect(1, 1, w - 2, h - 2);
    }

    downloadStudioBtn.disabled = false;
    const mime = formatSelect.value;
    const preset = PRESETS[presetSelect.value] || null;
    const q = Math.min(1, Math.max(0.15, parseInt(qualityRange.value, 10) / 100));

    const finish = (blob, usedQ) => {
      if (!blob) return;
      lastBlob = blob;
      const kb = blob.size / 1024;
      const kbText = kb.toFixed(1);
      const cmW = (w / 300 * 2.54).toFixed(1);
      const cmH = (h / 300 * 2.54).toFixed(1);
      studioOutputChip.textContent = `${w}×${h} px (${cmW}×${cmH} cm) · ${kbText} KB`;
      updateRejectionGuard(kb);
      studioMeta.classList.remove('preset-status-ok', 'preset-status-warn');

      if (autoFit && usedQ !== q) {
        const pct = Math.round(usedQ * 100);
        qualityRange.value = pct;
        qualityVal.textContent = pct + '%';
      }

      if (preset) {
        if (kb >= preset.minKB && kb <= preset.maxKB) {
          studioMeta.textContent = `✓ Matches ${preset.name} (${kbText} KB inside ${preset.minKB}–${preset.maxKB} KB).`;
          studioMeta.classList.add('preset-status-ok');
        } else if (kb < preset.minKB) {
          studioMeta.textContent = `Output is ${kbText} KB (below ${preset.minKB} KB minimum). Increase quality or use PNG if allowed.`;
          studioMeta.classList.add('preset-status-warn');
        } else {
          studioMeta.textContent = `Output is ${kbText} KB (above ${preset.maxKB} KB limit). Lower the quality slider.`;
          studioMeta.classList.add('preset-status-warn');
        }
      } else {
        studioMeta.textContent = `Ready to download (${kbText} KB).`;
      }
    };

    drawBiometricGuides(w, h);

    if (autoFit && preset) {
      encodeWithinPreset(studioCanvas, mime, q, preset, finish);
    } else {
      studioCanvas.toBlob(blob => finish(blob, q), mime, q);
    }
  }

  bindDropzone(studioDropzone, studioFile, file => {
    loadImageFromFile(file, (img, f) => {
      studioImg = img;
      lastStudioAiMask = null;
      lastStudioMaskKey = '';
      studioDropzone.classList.add('has-file');
      studioDzEmpty.hidden = true;
      studioDzFilled.hidden = false;
      studioFileName.textContent = f.name;
      studioFileMeta.textContent = `${img.naturalWidth} × ${img.naturalHeight} px · ${(f.size / 1024).toFixed(0)} KB`;
      renderStudio(true);
      applyBiometricAutoAlign(img);
    }, msg => { studioMeta.textContent = msg; });
  });

  presetSelect.addEventListener('change', () => {
    updatePresetCard();
    const p = PRESETS[presetSelect.value];
    if (p) {
      outWidth.value = p.w;
      outHeight.value = p.h;
      formatSelect.value = p.fmt || 'image/jpeg';
      qualityRange.value = p.q;
      qualityVal.textContent = p.q + '%';
      signWhitener.checked = Boolean(p.whiten);
      if (fitMode) fitMode.value = p.whiten ? 'contain' : 'cover';
      if (cropZoom) { cropZoom.value = 100; cropZoomVal.textContent = '100%'; }
      if (cropX) { cropX.value = 50; cropXVal.textContent = '50%'; }
      if (cropY) { cropY.value = p.whiten ? 50 : 25; cropYVal.textContent = (p.whiten ? 50 : 25) + '%'; }
      renderStudio(true);
    }
  });

  [formatSelect, outWidth, outHeight, signWhitener, addBorder, stampName, stampDop].forEach(el => {
    el.addEventListener('input', () => renderStudio(false));
    el.addEventListener('change', () => renderStudio(false));
  });

  qualityRange.addEventListener('input', () => {
    qualityVal.textContent = qualityRange.value + '%';
    renderStudio(false);
  });

  if (fitMode) fitMode.addEventListener('change', () => renderStudio(false));
  if (cropZoom) cropZoom.addEventListener('input', () => { cropZoomVal.textContent = cropZoom.value + '%'; renderStudio(false); });
  if (cropX) cropX.addEventListener('input', () => { cropXVal.textContent = cropX.value + '%'; renderStudio(false); });
  if (cropY) cropY.addEventListener('input', () => { cropYVal.textContent = cropY.value + '%'; renderStudio(false); });
  if (cropRotate) cropRotate.addEventListener('input', () => {
    cropRotateVal.textContent = cropRotate.value + '°';
    renderStudio(false);
  });
  if (bioGuideToggle) bioGuideToggle.addEventListener('change', () => {
    if (studioImg) drawBiometricGuides(studioCanvas.width, studioCanvas.height);
    else if (bioGuideCanvas) bioGuideCanvas.hidden = !bioGuideToggle.checked;
  });
  if (bioAutoToggle) bioAutoToggle.addEventListener('change', () => {
    if (bioAutoToggle.checked && studioImg) applyBiometricAutoAlign(studioImg);
  });
  if (bioRunBtn) bioRunBtn.addEventListener('click', () => {
    if (!studioImg) {
      setBioStatus('Pehle photo upload karein');
      return;
    }
    applyBiometricAutoAlign(studioImg);
  });


  // ---- v9 Background Remover Controls ----
  function syncBgControlsState() {
    if (!bgControls || !bgRemoveToggle) return;
    bgControls.classList.toggle('is-disabled', !bgRemoveToggle.checked);
  }
  if (bgRemoveToggle) {
    bgRemoveToggle.addEventListener('change', () => {
      syncBgControlsState();
      renderStudio(false);
    });
    syncBgControlsState();
  }
  if (bgSwatches) {
    bgSwatches.querySelectorAll('button.swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        bgSwatches.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
        btn.classList.add('active');
        selectedBgColor = btn.dataset.bg || '#ffffff';
        if (bgRemoveToggle && !bgRemoveToggle.checked) {
          bgRemoveToggle.checked = true;
          syncBgControlsState();
        }
        renderStudio(false);
      });
    });
  }
  if (bgCustomColor) {
    bgCustomColor.addEventListener('input', () => {
      selectedBgColor = bgCustomColor.value;
      if (bgCustomDot) bgCustomDot.style.background = selectedBgColor;
      if (bgSwatches) {
        bgSwatches.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
        bgCustomColor.closest('.swatch').classList.add('active');
      }
      if (bgRemoveToggle && !bgRemoveToggle.checked) {
        bgRemoveToggle.checked = true;
        syncBgControlsState();
      }
      renderStudio(false);
    });
  }
  if (bgTolerance) {
    bgTolerance.addEventListener('input', () => {
      bgTolVal.textContent = bgTolerance.value;
      renderStudio(false);
    });
  }
  if (bgFeather) {
    bgFeather.addEventListener('input', () => {
      bgFeatherVal.textContent = bgFeather.value;
      renderStudio(false);
    });
  }

  brightRange.addEventListener('input', () => {
    brightVal.textContent = brightRange.value + '%';
    renderStudio(false);
  });

  downloadStudioBtn.addEventListener('click', () => {
    if (!studioImg) return;
    const mime = formatSelect.value;
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const prefix = presetSelect.value !== 'custom' ? presetSelect.value : 'parikshakit';
    const filename = getPortalFileName();
    if (lastBlob) {
      downloadBlob(lastBlob, filename);
      return;
    }
    const q = Math.min(1, Math.max(0.15, parseInt(qualityRange.value, 10) / 100));
    studioCanvas.toBlob(blob => blob && downloadBlob(blob, filename), mime, q);
  });

  resetStudioBtn.addEventListener('click', () => {
    studioImg = null;
    lastBlob = null;
    studioFile.value = '';
    studioDropzone.classList.remove('has-file');
    studioDzEmpty.hidden = false;
    studioDzFilled.hidden = true;
    presetSelect.value = 'custom';
    updatePresetCard();
    if (typeof updateTriggerLabel === 'function') updateTriggerLabel();
    outWidth.value = 413;
    outHeight.value = 531;
    if (fitMode) fitMode.value = 'cover';
    if (cropZoom) { cropZoom.value = 100; cropZoomVal.textContent = '100%'; }
    if (cropX) { cropX.value = 50; cropXVal.textContent = '50%'; }
    if (cropY) { cropY.value = 25; cropYVal.textContent = '25%'; }
    if (cropRotate) { cropRotate.value = 0; cropRotateVal.textContent = '0°'; }
    lastFaceDet = null;
    qualityRange.value = 85;
    qualityVal.textContent = '85%';
    brightRange.value = 105;
    brightVal.textContent = '105%';
    signWhitener.checked = false;
    if (bgRemoveToggle) { bgRemoveToggle.checked = false; syncBgControlsState(); }
    selectedBgColor = '#ffffff';
    addBorder.checked = false;
    stampName.value = '';
    stampDop.value = '';
    studioCanvas.width = 413;
    studioCanvas.height = 531;
    drawPlaceholder(studioCanvas, 'No image selected', 'Upload a photo or signature on the left');
    studioOutputChip.textContent = '— × — px · — KB';
    studioMeta.classList.remove('preset-status-ok', 'preset-status-warn');
    studioMeta.textContent = 'Upload a photo or signature to begin.';
    downloadStudioBtn.disabled = true;
  });


  // ---- Custom Searchable Preset Picker ----
  const presetTrigger = document.getElementById('presetTrigger');
  const presetTriggerName = document.getElementById('presetTriggerName');
  const presetTriggerSub = document.getElementById('presetTriggerSub');
  const presetModal = document.getElementById('presetModal');
  const pickerCloseBtn = document.getElementById('pickerCloseBtn');
  const presetSearch = document.getElementById('presetSearch');
  const presetChips = document.getElementById('presetChips');
  const presetList = document.getElementById('presetList');

  const PRESET_META = {
    ssc_cgl_photo:  { cat: 'SSC', type: 'photo' },
    ssc_cgl_sign:   { cat: 'SSC', type: 'sign' },
    ssc_chsl_sign:  { cat: 'SSC', type: 'sign' },
    ssc_gd_sign:    { cat: 'SSC', type: 'sign' },
    upsc_photo:     { cat: 'UPSC', type: 'photo' },
    upsc_sign:      { cat: 'UPSC', type: 'sign' },
    upsc_nda_photo: { cat: 'UPSC', type: 'photo' },
    ibps_photo:     { cat: 'Banking', type: 'photo' },
    ibps_sign:      { cat: 'Banking', type: 'sign' },
    ibps_lti:       { cat: 'Banking', type: 'thumb' },
    ibps_decl:      { cat: 'Banking', type: 'decl' },
    rrb_ntpc_photo: { cat: 'Railway', type: 'photo' },
    rrb_alp_photo:  { cat: 'Railway', type: 'photo' },
    rrb_sign:       { cat: 'Railway', type: 'sign' },
    neet_ug_photo:  { cat: 'NTA', type: 'photo' },
    neet_ug_sign:   { cat: 'NTA', type: 'sign' },
    neet_pg_photo:  { cat: 'NTA', type: 'photo' },
    neet_pg_sign:   { cat: 'NTA', type: 'sign' },
    cuet_photo:     { cat: 'NTA', type: 'photo' },
    cuet_sign:      { cat: 'NTA', type: 'sign' },
    ctet_photo:     { cat: 'NTA', type: 'photo' },
    ctet_sign:      { cat: 'NTA', type: 'sign' },
    agniveer_photo: { cat: 'Defence', type: 'photo' },
    agniveer_sign:  { cat: 'Defence', type: 'sign' },
    crpf_photo:     { cat: 'Defence', type: 'photo' },
    crpf_sign:      { cat: 'Defence', type: 'sign' },
    gds_photo:      { cat: 'Defence', type: 'photo' },
    gds_sign:       { cat: 'Defence', type: 'sign' },
    jpsc_photo:     { cat: 'State PSC', type: 'photo' },
    jpsc_sign:      { cat: 'State PSC', type: 'sign' },
    bpsc_photo:     { cat: 'State PSC', type: 'photo' },
    bpsc_sign:      { cat: 'State PSC', type: 'sign' },
    uppsc_photo:    { cat: 'State PSC', type: 'photo' },
    uppsc_sign:     { cat: 'State PSC', type: 'sign' },
    mppsc_photo:    { cat: 'State PSC', type: 'photo' },
    rpsc_photo:     { cat: 'State PSC', type: 'photo' },
    rpsc_sign:      { cat: 'State PSC', type: 'sign' },
    wbcs_photo:     { cat: 'State PSC', type: 'photo' },
    wbcs_sign:      { cat: 'State PSC', type: 'sign' },
    passport_photo: { cat: 'PSU', type: 'photo' },
    psu_photo:      { cat: 'PSU', type: 'photo' },
    psu_sign:       { cat: 'PSU', type: 'sign' },
    aibe_photo:     { cat: 'PSU', type: 'photo' },
    epfo_sign:      { cat: 'PSU', type: 'sign' }
  };

  let activeCat = 'All';

  function updateTriggerLabel() {
    const val = presetSelect.value;
    const p = PRESETS[val];
    if (!p) {
      presetTriggerName.textContent = 'Custom Size (Manual)';
      presetTriggerSub.textContent = 'Tap to search 44 Indian exam presets';
    } else {
      presetTriggerName.textContent = p.name;
      presetTriggerSub.textContent = `${p.w}×${p.h} px · ${p.minKB}–${p.maxKB} KB · JPG`;
    }
  }

  function renderPresetList() {
    const q = (presetSearch.value || '').trim().toLowerCase();
    const current = presetSelect.value;
    const items = [];

    if (activeCat === 'All' && (!q || 'custom manual size'.includes(q))) {
      items.push({
        key: 'custom',
        name: 'Custom Size (Manual)',
        badge: 'CUSTOM',
        badgeClass: 'custom',
        specs: 'Enter any width, height & quality manually'
      });
    }

    Object.keys(PRESETS).forEach(key => {
      const p = PRESETS[key];
      const meta = PRESET_META[key] || { cat: 'Other', type: 'photo' };
      if (activeCat !== 'All' && meta.cat !== activeCat) return;
      const hay = `${p.name} ${meta.cat} ${meta.type} ${p.w}x${p.h}`.toLowerCase();
      if (q && !hay.includes(q)) return;
      const badgeMap = { photo: 'PHOTO', sign: 'SIGN', thumb: 'THUMB', decl: 'DECL' };
      items.push({
        key,
        name: p.name,
        badge: badgeMap[meta.type] || 'PHOTO',
        badgeClass: meta.type || 'photo',
        specs: `${p.w}×${p.h} px  ·  ${p.minKB}–${p.maxKB} KB  ·  JPG`
      });
    });

    if (!items.length) {
      presetList.innerHTML = '<div class="picker-empty">No matching exam preset found. Try searching "SSC", "NEET", "JPSC", or "sign".</div>';
      return;
    }

    presetList.innerHTML = items.map(item => `
      <button type="button" class="preset-row ${item.key === current ? 'selected' : ''}" data-key="${item.key}">
        <div class="pr-main">
          <div class="pr-title-line">
            <span class="pr-title">${item.name}</span>
            <span class="pr-badge ${item.badgeClass}">${item.badge}</span>
          </div>
          <span class="pr-specs">${item.specs}</span>
        </div>
        <span class="pr-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </span>
      </button>
    `).join('');

    presetList.querySelectorAll('.preset-row').forEach(row => {
      row.addEventListener('click', () => {
        presetSelect.value = row.dataset.key;
        presetSelect.dispatchEvent(new Event('change'));
        updateTriggerLabel();
        closePicker();
      });
    });
  }

  function openPicker() {
    presetModal.hidden = false;
    presetTrigger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    renderPresetList();
    setTimeout(() => presetSearch.focus(), 60);
  }

  function closePicker() {
    presetModal.hidden = true;
    presetTrigger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (presetTrigger) presetTrigger.addEventListener('click', openPicker);
  if (pickerCloseBtn) pickerCloseBtn.addEventListener('click', closePicker);
  if (presetModal) {
    presetModal.addEventListener('click', e => {
      if (e.target === presetModal) closePicker();
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && presetModal && !presetModal.hidden) closePicker();
  });
  if (presetSearch) presetSearch.addEventListener('input', renderPresetList);
  if (presetChips) {
    presetChips.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        presetChips.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeCat = chip.dataset.cat;
        renderPresetList();
      });
    });
  }
  updateTriggerLabel();

  // ---- TAB 2: MULTI-SIZE PRINT SHEET MAKER (All India CSC, Photo Lab, A6-A1, Office) ----
  const PAPER_SIZES = [
    { id: '4x6',    name: '4 × 6 in (4R)',     wMm: 101.6, hMm: 152.4, inLabel: '4 × 6 in',     cat: 'CSC',       tag: 'CSC #1',     tagClass: 'csc',    use: 'Most popular CSC glossy sheet' },
    { id: 'A4',     name: 'A4 Sheet',          wMm: 210,   hMm: 297,   inLabel: '8.3 × 11.7 in',cat: 'CSC',       tag: 'CSC #1',     tagClass: 'csc',    use: 'Standard office & bulk photo sheet' },
    { id: '5x7',    name: '5 × 7 in (5R)',     wMm: 127,   hMm: 177.8, inLabel: '5 × 7 in',     cat: 'Photo Lab', tag: 'Studio',     tagClass: 'lab',    use: 'Studio portrait & passport sets' },
    { id: '6x8',    name: '6 × 8 in (6R)',     wMm: 152.4, hMm: 203.2, inLabel: '6 × 8 in',     cat: 'Photo Lab', tag: 'Lab',        tagClass: 'lab',    use: 'Medium album & multi-copy sheet' },
    { id: '8x10',   name: '8 × 10 in (8R)',    wMm: 203.2, hMm: 254,   inLabel: '8 × 10 in',    cat: 'Photo Lab', tag: 'Frame',      tagClass: 'lab',    use: 'Framed photo & family sheet' },
    { id: '8x12',   name: '8 × 12 in (S8R)',   wMm: 203.2, hMm: 304.8, inLabel: '8 × 12 in',    cat: 'Photo Lab', tag: 'Wide Lab',   tagClass: 'lab',    use: 'Wide lab sheet / glossy board' },
    { id: '10x12',  name: '10 × 12 in (10R)',  wMm: 254,   hMm: 304.8, inLabel: '10 × 12 in',   cat: 'Photo Lab', tag: 'Large',      tagClass: 'lab',    use: 'Large frame & studio print' },
    { id: 'A6',     name: 'A6 Postcard',       wMm: 105,   hMm: 148,   inLabel: '4.1 × 5.8 in', cat: 'A-Series',  tag: 'A-Series',   tagClass: 'a',      use: 'Compact 4–8 photo print card' },
    { id: 'A5',     name: 'A5 Half-A4',        wMm: 148,   hMm: 210,   inLabel: '5.8 × 8.3 in', cat: 'A-Series',  tag: 'A-Series',   tagClass: 'a',      use: 'Half A4 sheet for quick copies' },
    { id: 'A3',     name: 'A3 Bulk / Poster',  wMm: 297,   hMm: 420,   inLabel: '11.7 × 16.5 in',cat: 'A-Series', tag: 'Bulk Print', tagClass: 'a',      use: 'Double A4 — coaching & bulk CSC' },
    { id: 'A2',     name: 'A2 Large Studio',   wMm: 420,   hMm: 594,   inLabel: '16.5 × 23.4 in',cat: 'A-Series', tag: 'Studio',     tagClass: 'a',      use: 'Large format photo lab sheet' },
    { id: 'A1',     name: 'A1 Plotter Sheet',  wMm: 594,   hMm: 841,   inLabel: '23.4 × 33.1 in',cat: 'A-Series', tag: 'Plotter',    tagClass: 'a',      use: 'Ultra-large banner / plotter sheet' },
    { id: 'Letter', name: 'US Letter',         wMm: 215.9, hMm: 279.4, inLabel: '8.5 × 11 in',  cat: 'Office',    tag: 'Office',     tagClass: 'office', use: 'Standard US/inkjet office tray' },
    { id: 'Legal',  name: 'Legal Sheet',       wMm: 215.9, hMm: 355.6, inLabel: '8.5 × 14 in',  cat: 'Office',    tag: 'Office',     tagClass: 'office', use: 'Long legal/govt office sheet' }
  ];

  const a4Dropzone = document.getElementById('a4Dropzone');
  const a4File = document.getElementById('a4File');
  const a4DzEmpty = document.getElementById('a4DzEmpty');
  const a4DzFilled = document.getElementById('a4DzFilled');
  const a4FileName = document.getElementById('a4FileName');
  const a4FileMeta = document.getElementById('a4FileMeta');
  const a4PhotoSize = document.getElementById('a4PhotoSize');
  const a4Copies = document.getElementById('a4Copies');
  const a4FitMode = document.getElementById('a4FitMode');
  const a4BgRemoveToggle = document.getElementById('a4BgRemoveToggle');
  const a4BgControls = document.getElementById('a4BgControls');
  const a4BgSwatches = document.getElementById('a4BgSwatches');
  const a4BgCustomColor = document.getElementById('a4BgCustomColor');
  const a4BgCustomDot = document.getElementById('a4BgCustomDot');
  const a4BgTolerance = document.getElementById('a4BgTolerance');
  const a4BgTolVal = document.getElementById('a4BgTolVal');
  const useStudioForA4Btn = document.getElementById('useStudioForA4Btn');
  const a4OutputChip = document.getElementById('a4OutputChip');
  const a4Canvas = document.getElementById('a4Canvas');
  const a4Meta = document.getElementById('a4Meta');
  const downloadA4Btn = document.getElementById('downloadA4Btn');
  const printA4Btn = document.getElementById('printA4Btn');

  // Paper picker refs
  const paperPickerTrigger = document.getElementById('paperPickerTrigger');
  const paperModal = document.getElementById('paperModal');
  const paperModalCloseBtn = document.getElementById('paperModalCloseBtn');
  const paperCatChips = document.getElementById('paperCatChips');
  const paperCardsGrid = document.getElementById('paperCardsGrid');
  const pscMiniPaper = document.getElementById('pscMiniPaper');
  const pscName = document.getElementById('pscName');
  const pscBadge = document.getElementById('pscBadge');
  const pscMeta = document.getElementById('pscMeta');
  const orientPortraitBtn = document.getElementById('orientPortraitBtn');
  const orientLandscapeBtn = document.getElementById('orientLandscapeBtn');
  const a4PreviewTitle = document.getElementById('a4PreviewTitle');

  let selectedPaper = PAPER_SIZES[1]; // Default A4
  let paperOrient = 'portrait';
  let paperActiveCat = 'All';
  let a4Img = null;
  let a4BgColor = '#ffffff';

  function getSheetDimsMm(paper, orient) {
    const w = orient === 'landscape' ? Math.max(paper.wMm, paper.hMm) : Math.min(paper.wMm, paper.hMm);
    const h = orient === 'landscape' ? Math.min(paper.wMm, paper.hMm) : Math.max(paper.wMm, paper.hMm);
    return { wMm: w, hMm: h };
  }

  function calcMaxFitCount(paper, orient, photoSizeStr) {
    const { wMm, hMm } = getSheetDimsMm(paper, orient);
    const [pWcm, pHcm] = (photoSizeStr || '3.5x4.5').split('x').map(Number);
    const pWmm = pWcm * 10;
    const pHmm = pHcm * 10;
    const margin = paper.wMm < 130 ? 4 : 8;
    const gap = paper.wMm < 130 ? 2.5 : 3.5;
    const cols = Math.max(1, Math.floor((wMm - margin * 2 + gap) / (pWmm + gap)));
    const rows = Math.max(1, Math.floor((hMm - margin * 2 + gap) / (pHmm + gap)));
    return { cols, rows, max: cols * rows };
  }

  function updatePaperSelectorCard() {
    if (!pscName) return;
    const { wMm, hMm } = getSheetDimsMm(selectedPaper, paperOrient);
    const fit = calcMaxFitCount(selectedPaper, paperOrient, a4PhotoSize ? a4PhotoSize.value : '3.5x4.5');
    pscName.textContent = `${selectedPaper.name} (${Math.round(wMm)} × ${Math.round(hMm)} mm)`;
    pscBadge.textContent = selectedPaper.tag;
    pscMeta.textContent = `${selectedPaper.inLabel} · ${paperOrient === 'portrait' ? 'Portrait' : 'Landscape'} · Up to ${fit.max} photos`;
    if (a4PreviewTitle) a4PreviewTitle.textContent = `${selectedPaper.name} Preview`;
    if (pscMiniPaper) {
      const ratio = wMm / hMm;
      const box = 30;
      if (ratio >= 1) {
        pscMiniPaper.style.width = box + 'px';
        pscMiniPaper.style.height = Math.max(14, Math.round(box / ratio)) + 'px';
      } else {
        pscMiniPaper.style.height = box + 'px';
        pscMiniPaper.style.width = Math.max(14, Math.round(box * ratio)) + 'px';
      }
    }
  }

  function renderPaperCards() {
    if (!paperCardsGrid) return;
    const pSize = a4PhotoSize ? a4PhotoSize.value : '3.5x4.5';
    const filtered = PAPER_SIZES.filter(p => {
      if (paperActiveCat === 'All') return true;
      if (paperActiveCat === 'CSC') return p.cat === 'CSC' || p.id === '5x7' || p.id === 'A3';
      return p.cat === paperActiveCat;
    });
    paperCardsGrid.innerHTML = filtered.map(p => {
      const { wMm, hMm } = getSheetDimsMm(p, paperOrient);
      const fit = calcMaxFitCount(p, paperOrient, pSize);
      const maxDim = Math.max(wMm, hMm);
      const scale = 42 / maxDim;
      const rw = Math.max(18, Math.round(wMm * scale));
      const rh = Math.max(18, Math.round(hMm * scale));
      return `
        <button type="button" class="paper-card ${p.id === selectedPaper.id ? 'selected' : ''}" data-paper="${p.id}">
          <div class="pc-stage">
            <span class="pc-tag ${p.tagClass}">${p.tag}</span>
            <div class="pc-rect" style="width:${rw}px;height:${rh}px;">${p.id}</div>
          </div>
          <div class="pc-title">${p.name}</div>
          <div class="pc-dims">${Math.round(wMm)} × ${Math.round(hMm)} mm<br>${p.inLabel}</div>
          <span class="pc-fit">Up to ${fit.max} photos</span>
        </button>
      `;
    }).join('');
    paperCardsGrid.querySelectorAll('.paper-card').forEach(card => {
      card.addEventListener('click', () => {
        const found = PAPER_SIZES.find(x => x.id === card.dataset.paper);
        if (!found) return;
        selectedPaper = found;
        updatePaperSelectorCard();
        closePaperModal();
        if (a4Img) renderA4();
        else {
          const { wMm, hMm } = getSheetDimsMm(selectedPaper, paperOrient);
          const dpi = Math.max(wMm, hMm) > 450 ? 96 : Math.max(wMm, hMm) > 320 ? 120 : 150;
          a4Canvas.width = Math.round(wMm * dpi / 25.4);
          a4Canvas.height = Math.round(hMm * dpi / 25.4);
          drawPlaceholder(a4Canvas, `${selectedPaper.name} (${Math.round(wMm)}×${Math.round(hMm)} mm)`, 'Upload a photo or import from Studio');
          if (a4OutputChip) a4OutputChip.textContent = `${Math.round(wMm)} × ${Math.round(hMm)} mm · ${paperOrient}`;
        }
      });
    });
  }

  function openPaperModal() {
    if (!paperModal) return;
    paperModal.hidden = false;
    paperPickerTrigger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    renderPaperCards();
  }
  function closePaperModal() {
    if (!paperModal) return;
    paperModal.hidden = true;
    paperPickerTrigger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (paperPickerTrigger) paperPickerTrigger.addEventListener('click', openPaperModal);
  if (paperModalCloseBtn) paperModalCloseBtn.addEventListener('click', closePaperModal);
  if (paperModal) {
    paperModal.addEventListener('click', e => {
      if (e.target === paperModal) closePaperModal();
    });
  }
  if (paperCatChips) {
    paperCatChips.querySelectorAll('.pchip').forEach(chip => {
      chip.addEventListener('click', () => {
        paperCatChips.querySelectorAll('.pchip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        paperActiveCat = chip.dataset.pcat;
        renderPaperCards();
      });
    });
  }
  [orientPortraitBtn, orientLandscapeBtn].forEach(btn => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      paperOrient = btn.dataset.orient;
      orientPortraitBtn.classList.toggle('active', paperOrient === 'portrait');
      orientLandscapeBtn.classList.toggle('active', paperOrient === 'landscape');
      updatePaperSelectorCard();
      if (a4Img) renderA4();
    });
  });

  drawPlaceholder(a4Canvas, 'A4 Sheet Preview', 'Upload a photo or import from Studio');
  updatePaperSelectorCard();

  function syncA4BgState() {
    if (!a4BgControls || !a4BgRemoveToggle) return;
    a4BgControls.classList.toggle('is-disabled', !a4BgRemoveToggle.checked);
  }
  if (a4BgRemoveToggle) {
    a4BgRemoveToggle.addEventListener('change', () => {
      syncA4BgState();
      if (a4Img) renderA4();
    });
    syncA4BgState();
  }
  if (a4BgSwatches) {
    a4BgSwatches.querySelectorAll('button.swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        a4BgSwatches.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
        btn.classList.add('active');
        a4BgColor = btn.dataset.bg || '#ffffff';
        if (a4BgRemoveToggle && !a4BgRemoveToggle.checked) {
          a4BgRemoveToggle.checked = true;
          syncA4BgState();
        }
        if (a4Img) renderA4();
      });
    });
  }
  if (a4BgCustomColor) {
    a4BgCustomColor.addEventListener('input', () => {
      a4BgColor = a4BgCustomColor.value;
      if (a4BgCustomDot) a4BgCustomDot.style.background = a4BgColor;
      if (a4BgSwatches) {
        a4BgSwatches.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
        a4BgCustomColor.closest('.swatch').classList.add('active');
      }
      if (a4BgRemoveToggle && !a4BgRemoveToggle.checked) {
        a4BgRemoveToggle.checked = true;
        syncA4BgState();
      }
      if (a4Img) renderA4();
    });
  }
  if (a4BgTolerance) {
    a4BgTolerance.addEventListener('input', () => {
      a4BgTolVal.textContent = a4BgTolerance.value;
      if (a4Img) renderA4();
    });
  }

  function renderA4() {
    if (!a4Img) {
      a4Meta.textContent = 'Please upload a photo or use Studio photo first.';
      return;
    }

    const { wMm, hMm } = getSheetDimsMm(selectedPaper, paperOrient);
    // Use crisp DPI capped cleanly for mobile canvas memory (150 DPI for small/A4, 120 for A3/A2, 96 for A1)
    const dpi = Math.max(wMm, hMm) > 450 ? 96 : Math.max(wMm, hMm) > 320 ? 120 : 150;
    const mmToPx = dpi / 25.4;

    const sizeStr = a4PhotoSize ? a4PhotoSize.value : '3.5x4.5';
    const [wCm, hCm] = sizeStr.split('x').map(Number);
    const cellW = Math.round(wCm * 10 * mmToPx);
    const cellH = Math.round(hCm * 10 * mmToPx);
    const mode = a4FitMode ? a4FitMode.value : 'cover';

    // Build single processed passport tile once
    const tile = document.createElement('canvas');
    tile.width = cellW;
    tile.height = cellH;
    const tctx = tile.getContext('2d');
    tctx.fillStyle = '#ffffff';
    tctx.fillRect(0, 0, cellW, cellH);

    const iw = a4Img.naturalWidth || a4Img.width;
    const ih = a4Img.naturalHeight || a4Img.height;
    if (mode === 'contain') {
      const s = Math.min(cellW / iw, cellH / ih);
      const dw = iw * s, dh = ih * s;
      tctx.drawImage(a4Img, (cellW - dw) / 2, (cellH - dh) / 2, dw, dh);
    } else {
      const s = Math.max(cellW / iw, cellH / ih);
      const dw = iw * s, dh = ih * s;
      tctx.drawImage(a4Img, (cellW - dw) / 2, (cellH - dh) * 0.25, dw, dh);
    }

    if (a4BgRemoveToggle && a4BgRemoveToggle.checked) {
      const srcTile = document.createElement('canvas');
      srcTile.width = cellW;
      srcTile.height = cellH;
      srcTile.getContext('2d').drawImage(tile, 0, 0);
      const a4Key = `${iw}x${ih}|${cellW}x${cellH}|${mode}`;
      if (lastA4AiMask && lastA4MaskKey === a4Key) {
        compositeWithAiMask(tctx, srcTile, lastA4AiMask, a4BgColor, 16);
      } else {
        setAiStatus('Removing sheet background with AI...');
        runAiSegmentation(srcTile).then(mask => {
          if (mask) {
            lastA4AiMask = mask;
            lastA4MaskKey = a4Key;
            setAiStatus('AI cutout done (applied to all copies)');
            renderA4();
          } else {
            const tol = a4BgTolerance ? parseInt(a4BgTolerance.value, 10) : 40;
            setAiStatus('Using edge fallback (check internet for AI)');
            applyBackgroundReplace(tctx, cellW, cellH, a4BgColor, tol, 18);
          }
        });
      }
    }

    // Draw full selected paper sheet
    const sheetW = Math.round(wMm * mmToPx);
    const sheetH = Math.round(hMm * mmToPx);
    a4Canvas.width = sheetW;
    a4Canvas.height = sheetH;
    const ctx = a4Canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sheetW, sheetH);

    const marginMm = selectedPaper.wMm < 130 ? 4 : 8;
    const gapMm = selectedPaper.wMm < 130 ? 2.5 : 3.5;
    const marginX = Math.round(marginMm * mmToPx);
    const marginY = Math.round(marginMm * mmToPx);
    const gap = Math.round(gapMm * mmToPx);

    const maxCols = Math.max(1, Math.floor((sheetW - marginX * 2 + gap) / (cellW + gap)));
    const maxRows = Math.max(1, Math.floor((sheetH - marginY * 2 + gap) / (cellH + gap)));
    const maxFit = maxCols * maxRows;
    const reqVal = a4Copies ? a4Copies.value : '12';
    const desired = reqVal === 'max' ? maxFit : (parseInt(reqVal, 10) || 12);
    const actualCopies = Math.min(desired, maxFit);
    const cols = Math.min(maxCols, actualCopies);

    const totalGridW = cols * cellW + (cols - 1) * gap;
    const startX = Math.max(marginX, Math.round((sheetW - totalGridW) / 2));

    for (let i = 0; i < actualCopies; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = startX + c * (cellW + gap);
      const y = marginY + r * (cellH + gap);
      ctx.drawImage(tile, x, y);
      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.setLineDash([Math.max(4, Math.round(1.2 * mmToPx)), Math.max(3, Math.round(0.9 * mmToPx))]);
      ctx.lineWidth = Math.max(1, Math.round(0.25 * mmToPx));
      ctx.strokeRect(x, y, cellW, cellH);
      ctx.restore();
    }


    const rulerOn = document.getElementById('calibrationRulerToggle');
    if (rulerOn && rulerOn.checked) {
      const rLen = Math.round(10 * mmToPx); // exact 1 cm (10 mm)
      const rx = marginX;
      const ry = Math.max(8, marginY - Math.round(6 * mmToPx));
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(rx, ry, rLen, Math.max(3, Math.round(1.2 * mmToPx)));
      ctx.fillRect(rx, ry - 4, 2, 10);
      ctx.fillRect(rx + rLen - 2, ry - 4, 2, 10);
      ctx.font = `700 ${Math.max(10, Math.round(3.2 * mmToPx))}px system-ui, sans-serif`;
      ctx.fillText('1 cm CAL', rx + rLen + 8, ry + Math.max(3, Math.round(1.2 * mmToPx)));
      ctx.restore();
    }

    downloadA4Btn.disabled = false;
    if (printA4Btn) printA4Btn.disabled = false;
    if (a4OutputChip) {
      a4OutputChip.textContent = `${selectedPaper.id} (${Math.round(wMm)}×${Math.round(hMm)} mm) · ${actualCopies} copies · ${dpi} DPI`;
    }
    a4Meta.textContent = `${selectedPaper.name} (${paperOrient}): ${actualCopies} exact ${wCm}×${hCm} cm copies ready to print or download.`;
    updatePaperSelectorCard();
  }

  bindDropzone(a4Dropzone, a4File, file => {
    loadImageFromFile(file, (img, f) => {
      a4Img = img;
      lastA4AiMask = null;
      lastA4MaskKey = '';
      a4Dropzone.classList.add('has-file');
      a4DzEmpty.hidden = true;
      a4DzFilled.hidden = false;
      a4FileName.textContent = f.name;
      a4FileMeta.textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
      renderA4();
    }, msg => { a4Meta.textContent = msg; });
  });

  if (useStudioForA4Btn) {
    useStudioForA4Btn.addEventListener('click', () => {
      if (!studioImg) {
        a4Meta.textContent = 'Pehle Studio tab mein photo upload karein.';
        return;
      }
      const dataUrl = studioCanvas.toDataURL('image/png');
      const imported = new Image();
      imported.onload = () => {
        a4Img = imported;
        a4Dropzone.classList.add('has-file');
        a4DzEmpty.hidden = true;
        a4DzFilled.hidden = false;
        a4FileName.textContent = 'From Studio (Processed)';
        a4FileMeta.textContent = `${imported.width} × ${imported.height} px`;
        if (a4BgRemoveToggle) { a4BgRemoveToggle.checked = false; syncA4BgState(); }
        renderA4();
      };
      imported.src = dataUrl;
    });
  }

  [a4PhotoSize, a4Copies, a4FitMode].forEach(el => {
    if (el) el.addEventListener('change', () => {
      updatePaperSelectorCard();
      if (a4Img) renderA4();
    });
  });
  document.getElementById('generateA4Btn').addEventListener('click', renderA4);
  downloadA4Btn.addEventListener('click', () => {
    const safeId = selectedPaper.id.toLowerCase();
    a4Canvas.toBlob(blob => blob && downloadBlob(blob, `parikshakit-${safeId}-sheet.jpg`), 'image/jpeg', 0.94);
  });

  // Dynamic @page size injection so connected printer automatically matches selected paper!
  function setDynamicPrintPageSize(wMm, hMm) {
    let styleEl = document.getElementById('pkDynamicPageStyle');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'pkDynamicPageStyle';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: ${wMm}mm ${hMm}mm; margin: 0mm; } }`;
  }

  if (printA4Btn) {
    printA4Btn.addEventListener('click', () => {
      if (!a4Img) {
        a4Meta.textContent = 'Pehle photo upload karein ya Studio se import karein.';
        return;
      }
      const { wMm, hMm } = getSheetDimsMm(selectedPaper, paperOrient);
      setDynamicPrintPageSize(wMm, hMm);
      document.body.classList.add('printing-a4');
      setTimeout(() => {
        window.print();
        setTimeout(() => {
          document.body.classList.remove('printing-a4');
        }, 600);
      }, 60);
    });
  }

  // ---- TAB 3: MERGE ----
  const mergePhotoDropzone = document.getElementById('mergePhotoDropzone');
  const mergeSignDropzone = document.getElementById('mergeSignDropzone');
  const mergePhoto = document.getElementById('mergePhoto');
  const mergeSign = document.getElementById('mergeSign');
  const mergeLayout = document.getElementById('mergeLayout');
  const mergeCanvas = document.getElementById('mergeCanvas');
  const mergeMeta = document.getElementById('mergeMeta');
  const downloadMergeBtn = document.getElementById('downloadMergeBtn');

  let mergePhotoImg = null;
  let mergeSignImg = null;
  drawPlaceholder(mergeCanvas, 'Merged Preview', 'Upload both photo and signature');

  function renderMerge() {
    if (!mergePhotoImg || !mergeSignImg) return;
    const layout = mergeLayout.value;
    const ctx = mergeCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, mergeCanvas.width, mergeCanvas.height);
    if (layout === 'horizontal') {
      const half = (mergeCanvas.width - 40) / 2;
      ctx.drawImage(mergePhotoImg, 14, 24, half, mergeCanvas.height - 48);
      ctx.drawImage(mergeSignImg, half + 26, 24, half, mergeCanvas.height - 48);
    } else {
      const photoH = Math.round(mergeCanvas.height * 0.72);
      ctx.drawImage(mergePhotoImg, 24, 20, mergeCanvas.width - 48, photoH);
      ctx.drawImage(mergeSignImg, 24, photoH + 34, mergeCanvas.width - 48, mergeCanvas.height - photoH - 54);
    }
    downloadMergeBtn.disabled = false;
    mergeMeta.textContent = 'Merged image ready to download.';
  }

  bindDropzone(mergePhotoDropzone, mergePhoto, file => {
    loadImageFromFile(file, (img, f) => {
      mergePhotoImg = img;
      mergePhotoDropzone.classList.add('has-file');
      document.getElementById('mergePhotoEmpty').hidden = true;
      document.getElementById('mergePhotoFilled').hidden = false;
      document.getElementById('mergePhotoName').textContent = f.name;
      renderMerge();
    }, msg => { mergeMeta.textContent = msg; });
  });

  bindDropzone(mergeSignDropzone, mergeSign, file => {
    loadImageFromFile(file, (img, f) => {
      mergeSignImg = img;
      mergeSignDropzone.classList.add('has-file');
      document.getElementById('mergeSignEmpty').hidden = true;
      document.getElementById('mergeSignFilled').hidden = false;
      document.getElementById('mergeSignName').textContent = f.name;
      renderMerge();
    }, msg => { mergeMeta.textContent = msg; });
  });

  mergeLayout.addEventListener('change', renderMerge);
  document.getElementById('generateMergeBtn').addEventListener('click', () => {
    if (!mergePhotoImg || !mergeSignImg) {
      mergeMeta.textContent = 'Please upload both photo and signature.';
      return;
    }
    renderMerge();
  });

  downloadMergeBtn.addEventListener('click', () => {
    mergeCanvas.toBlob(blob => blob && downloadBlob(blob, 'parikshakit-merged.jpg'), 'image/jpeg', 0.92);
  });


  // ---- TAB: OMR SHEET GENERATOR ----
  const OMR_TEMPLATES = [
    // Boards (CBSE / JAC)
    { id: 'jac_10', name: 'JAC Jharkhand Class 10 (Matric) OMR', badge: 'JAC 10TH', cat: 'Boards (CBSE / JAC)', q: 30, opt: 4, roll: 5, rollCode: true, regNo: true, stream: false, theme: 'emerald', fields: ['Student Name', "Father's Name", 'School Name', 'Subject & Code', 'Date of Exam', 'Centre Code'] },
    { id: 'jac_11', name: 'JAC Jharkhand Class 11 (Inter) OMR', badge: 'JAC 11TH', cat: 'Boards (CBSE / JAC)', q: 40, opt: 4, roll: 5, rollCode: true, regNo: true, stream: true, theme: 'emerald', fields: ['Student Name', "Father's Name", 'College / School Name', 'Subject & Code', 'Date of Exam', 'Centre Code'] },
    { id: 'jac_12', name: 'JAC Jharkhand Class 12 (Inter) OMR', badge: 'JAC 12TH', cat: 'Boards (CBSE / JAC)', q: 30, opt: 4, roll: 5, rollCode: true, regNo: true, stream: true, theme: 'emerald', fields: ['Student Name', "Father's Name", 'College / School Name', 'Subject & Code', 'Date of Exam', 'Centre Code'] },
    { id: 'cbse_10', name: 'CBSE Class 10 Board (MCQ / Term OMR)', badge: 'CBSE 10TH', cat: 'Boards (CBSE / JAC)', q: 20, opt: 4, roll: 8, rollCode: false, regNo: false, stream: false, theme: 'amber', fields: ['Candidate Name', "Father's Name", 'School Name & Code', 'Subject & Code', 'Date of Exam', 'Centre Number'] },
    { id: 'cbse_12', name: 'CBSE Class 12 Board (MCQ / Term OMR)', badge: 'CBSE 12TH', cat: 'Boards (CBSE / JAC)', q: 20, opt: 4, roll: 8, rollCode: false, regNo: false, stream: false, theme: 'amber', fields: ['Candidate Name', "Father's Name", 'School Name & Code', 'Subject & Code', 'Date of Exam', 'Centre Number'] },

    // Medical / Engg
    { id: 'neet_ug', name: 'NEET UG (NTA 200 Q / 180 Q)', badge: 'NEET UG', cat: 'Medical / Engg', q: 180, opt: 4, roll: 10, theme: 'pink', fields: ['Candidate Name', "Father's Name", "Mother's Name", 'Test Booklet Code', 'Centre Name', 'Date of Exam'], sections: [{ label: 'PHYSICS', end: 45 }, { label: 'CHEMISTRY', end: 90 }, { label: 'BOTANY', end: 135 }, { label: 'ZOOLOGY', end: 180 }] },
    { id: 'jee_main', name: 'JEE Main Paper (75 Q Practice)', badge: 'JEE MAIN', cat: 'Medical / Engg', q: 75, opt: 4, roll: 8, theme: 'blue', fields: ['Candidate Name', "Father's Name", 'Application No.', 'Test Code', 'Shift', 'Date'], sections: [{ label: 'PHYSICS', end: 25 }, { label: 'CHEMISTRY', end: 50 }, { label: 'MATHEMATICS', end: 75 }] },
    { id: 'cuet_ug', name: 'CUET UG Official Pattern (50 Q)', badge: 'CUET UG', cat: 'Medical / Engg', q: 50, opt: 4, roll: 10, theme: 'pink', fields: ['Candidate Name', "Father's Name", 'Subject Code', 'Set Code', 'Centre Code', 'Date'] },
    { id: 'polytechnic', name: 'JCECEB / Polytechnic Entrance (150 Q)', badge: 'POLYTECHNIC', cat: 'Medical / Engg', q: 150, opt: 4, roll: 8, theme: 'blue', fields: ['Candidate Name', "Father's Name", 'Centre Code', 'Question Booklet No.', 'Date'] },

    // UPSC / SSC
    { id: 'upsc_gs', name: 'UPSC CSE Prelims GS Paper-I (100 Q)', badge: 'UPSC CSE', cat: 'UPSC / SSC', q: 100, opt: 4, roll: 7, theme: 'blue', fields: ['Candidate Name', 'Subject Code', 'Test Booklet Series', 'Centre', 'Date'] },
    { id: 'upsc_csat', name: 'UPSC CSAT Paper-II (80 Q)', badge: 'UPSC CSAT', cat: 'UPSC / SSC', q: 80, opt: 4, roll: 7, theme: 'blue', fields: ['Candidate Name', 'Subject Code', 'Test Booklet Series', 'Centre', 'Date'] },
    { id: 'upsc_nda', name: 'UPSC NDA / CDS Official (120 Q)', badge: 'NDA / CDS', cat: 'UPSC / SSC', q: 120, opt: 4, roll: 7, theme: 'black', fields: ['Candidate Name', 'Subject Code', 'Booklet Series', 'Centre', 'Date'] },
    { id: 'ssc_100', name: 'SSC CGL / CHSL / MTS Practice (100 Q)', badge: 'SSC 100Q', cat: 'UPSC / SSC', q: 100, opt: 4, roll: 10, theme: 'blue', fields: ['Candidate Name', "Father's Name", 'Exam Name', 'Batch / Shift', 'Date'] },
    { id: 'ssc_gd', name: 'SSC GD Constable Mock (80 Q)', badge: 'SSC GD', cat: 'UPSC / SSC', q: 80, opt: 4, roll: 10, theme: 'black', fields: ['Candidate Name', "Father's Name", 'Category', 'Test Set', 'Date'] },

    // Banking / Railway
    { id: 'ibps_po', name: 'IBPS / SBI PO Prelims (100 Q · A–E)', badge: 'IBPS / SBI', cat: 'Banking / Railway', q: 100, opt: 5, roll: 10, theme: 'emerald', fields: ['Candidate Name', 'Registration No.', 'Batch / Shift', 'Centre Code', 'Date'] },
    { id: 'rrb_ntpc', name: 'RRB NTPC / Group D Practice (100 Q)', badge: 'RRB NTPC', cat: 'Banking / Railway', q: 100, opt: 4, roll: 10, theme: 'blue', fields: ['Candidate Name', "Father's Name", 'Zone / Board', 'Shift', 'Date'] },
    { id: 'rrb_alp', name: 'RRB ALP Stage-I Mock (75 Q)', badge: 'RRB ALP', cat: 'Banking / Railway', q: 75, opt: 4, roll: 10, theme: 'blue', fields: ['Candidate Name', 'Trade / Post', 'Zone', 'Set Code', 'Date'] },

    // State PSC
    { id: 'jpsc_pt', name: 'JPSC Jharkhand Prelims (100 Q)', badge: 'JPSC PT', cat: 'State PSC', q: 100, opt: 4, roll: 8, theme: 'emerald', fields: ['Candidate Name', "Father's Name", 'Paper (I / II)', 'Booklet Series', 'Date'] },
    { id: 'jh_police', name: 'Jharkhand Police Constable (100 Q)', badge: 'JH POLICE', cat: 'State PSC', q: 100, opt: 4, roll: 8, theme: 'emerald', fields: ['Candidate Name', "Father's Name", 'District', 'Booklet Series', 'Date'] },
    { id: 'jssc_cgl', name: 'JSSC CGL Paper Practice (150 Q)', badge: 'JSSC CGL', cat: 'State PSC', q: 150, opt: 4, roll: 8, theme: 'emerald', fields: ['Candidate Name', "Father's Name", 'Paper No.', 'Centre Code', 'Date'] },
    { id: 'bpsc_5', name: 'BPSC Bihar Prelims (150 Q · A–E)', badge: 'BPSC 5-OPT', cat: 'State PSC', q: 150, opt: 5, roll: 6, theme: 'emerald', fields: ['Candidate Name', 'Roll No.', 'Centre Code', 'Booklet Series', 'Date'] },
    { id: 'uppsc_150', name: 'UPPSC PCS Prelims (150 Q)', badge: 'UPPSC', cat: 'State PSC', q: 150, opt: 4, roll: 8, theme: 'blue', fields: ['Candidate Name', 'District Code', 'Centre Code', 'Booklet Series', 'Date'] },
    { id: 'rpsc_5', name: 'RPSC Rajasthan (150 Q · A–E)', badge: 'RPSC 5-OPT', cat: 'State PSC', q: 150, opt: 5, roll: 7, theme: 'emerald', fields: ['Candidate Name', "Father's Name", 'Paper Code', 'Booklet Series', 'Date'] },
    { id: 'wbcs_200', name: 'WBPSC / WBCS Prelims (200 Q)', badge: 'WBCS', cat: 'State PSC', q: 200, opt: 4, roll: 7, theme: 'black', fields: ['Candidate Name', 'Booklet Series', 'Centre', 'Date'] },

    // School / Olympiad
    { id: 'school_20', name: 'Quick Class Quiz / Test (20 Q)', badge: 'QUIZ 20Q', cat: 'School / Olympiad', q: 20, opt: 4, roll: 5, theme: 'amber', fields: ['Student Name', 'Class / Section', 'Subject', 'Date'] },
    { id: 'school_50', name: 'School Unit / Half-Yearly (50 Q)', badge: 'SCHOOL 50Q', cat: 'School / Olympiad', q: 50, opt: 4, roll: 6, theme: 'amber', fields: ['Student Name', 'Class / Section', 'Subject', 'Date'] },
    { id: 'olympiad_50', name: 'SOF / IMO / NSO Olympiad (50 Q)', badge: 'OLYMPIAD', cat: 'School / Olympiad', q: 50, opt: 4, roll: 8, theme: 'amber', fields: ['Student Name', 'School Name', 'Class', 'Section', 'Date'] },
    { id: 'ctet_150', name: 'CTET / TET Paper (150 Q)', badge: 'CTET / TET', cat: 'School / Olympiad', q: 150, opt: 4, roll: 8, theme: 'pink', fields: ['Candidate Name', "Father's Name", 'Language I/II', 'Booklet Code', 'Date'] }
  ];

  const omrLayout = document.getElementById('omrLayout');
  if (omrLayout) {
    let activeOmrTpl = OMR_TEMPLATES[0]; // JAC 10th default
    let omrActiveCat = 'All';

    const omrSheet = document.getElementById('omrSheet');
    const omrTimingTrack = document.getElementById('omrTimingTrack');
    const omrBarcode = document.getElementById('omrBarcode');
    const omrFieldsGrid = document.getElementById('omrFieldsGrid');
    const omrTopGrids = document.getElementById('omrTopGrids');
    const omrAnswersWrap = document.getElementById('omrAnswersWrap');
    const omrStatsChip = document.getElementById('omrStatsChip');

    const omrTplTrigger = document.getElementById('omrTemplateTrigger');
    const omrTplName = document.getElementById('omrTplName');
    const omrTplSub = document.getElementById('omrTplSub');
    const omrTplModal = document.getElementById('omrTplModal');
    const omrTplCloseBtn = document.getElementById('omrTplCloseBtn');
    const omrTplSearch = document.getElementById('omrTplSearch');
    const omrTplChips = document.getElementById('omrTplChips');
    const omrTplList = document.getElementById('omrTplList');

    const omrQCount = document.getElementById('omrQCount');
    const omrOptions = document.getElementById('omrOptions');
    const omrRollDigits = document.getElementById('omrRollDigits');
    const omrTheme = document.getElementById('omrTheme');
    const omrShowInstructions = document.getElementById('omrShowInstructions');
    const omrShowWatermark = document.getElementById('omrShowWatermark');

    // Mobile edit / preview switch
    const omrViewEditBtn = document.getElementById('omrViewEditBtn');
    const omrViewPreviewBtn = document.getElementById('omrViewPreviewBtn');
    omrLayout.classList.add('mode-edit');
    omrViewEditBtn.addEventListener('click', () => {
      omrLayout.classList.add('mode-edit');
      omrLayout.classList.remove('mode-preview');
      omrViewEditBtn.classList.add('active');
      omrViewPreviewBtn.classList.remove('active');
    });
    omrViewPreviewBtn.addEventListener('click', () => {
      omrLayout.classList.remove('mode-edit');
      omrLayout.classList.add('mode-preview');
      omrViewPreviewBtn.classList.add('active');
      omrViewEditBtn.classList.remove('active');
    });

    // Generate clean optical timing track & SVG barcode once
    function renderTimingTrack(qCount) {
      const bars = Math.max(18, Math.min(44, Math.round(18 + qCount / 8)));
      omrTimingTrack.innerHTML = '<span></span>'.repeat(bars);
    }

    function renderBarcode(seed) {
      let x = 2;
      let rects = '';
      let h = 2166136261;
      for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
      while (x < 116) {
        h = Math.imul(h ^ (x + 17), 16777619);
        const w = (Math.abs(h) % 3) + 1;
        rects += `<rect x="${x}" y="0" width="${w}" height="26" fill="#111827"/>`;
        x += w + ((Math.abs(h >> 4) % 2) + 1.5);
      }
      omrBarcode.innerHTML = rects;
    }

    function buildDigitMatrix(title, digits) {
      let cols = '';
      for (let d = 0; d < digits; d++) {
        let bubs = '';
        for (let n = 0; n <= 9; n++) bubs += `<span class="omr-bubble">${n}</span>`;
        cols += `<div class="omr-digit-col"><div class="omr-digit-write"></div>${bubs}</div>`;
      }
      return `<div class="omr-grid-box"><div class="omr-grid-title">${title}</div><div class="omr-digit-matrix">${cols}</div></div>`;
    }

    function updateOmrBranding() {
      const name = document.getElementById('omrInstName').value.trim() || 'Institute Name';
      const tag = document.getElementById('omrInstTag').value.trim();
      const addr = document.getElementById('omrInstAddr').value.trim();
      const phone = document.getElementById('omrInstPhone').value.trim();
      const email = document.getElementById('omrInstEmail').value.trim();
      document.getElementById('omrSheetInstName').textContent = name;
      document.getElementById('omrSheetInstTag').textContent = tag;
      document.getElementById('omrSheetInstTag').hidden = !tag;
      const contactParts = [addr, phone ? 'Ph: ' + phone : '', email].filter(Boolean);
      const contactEl = document.getElementById('omrSheetInstContact');
      contactEl.textContent = contactParts.join('  ·  ');
      contactEl.hidden = contactParts.length === 0;
    }

    function renderOmrSheet() {
      const qCount = Math.min(200, Math.max(5, parseInt(omrQCount.value, 10) || 30));
      const opts = parseInt(omrOptions.value, 10) === 5 ? 5 : 4;
      const rollDigits = Math.min(10, Math.max(4, parseInt(omrRollDigits.value, 10) || 8));
      const theme = omrTheme.value || 'emerald';
      const letters = opts === 5 ? ['A', 'B', 'C', 'D', 'E'] : ['A', 'B', 'C', 'D'];

      omrSheet.className = 'omr-sheet theme-' + theme;
      document.getElementById('omrSheetExamBadge').textContent = activeOmrTpl.badge;
      document.getElementById('omrInstructionsBox').hidden = !omrShowInstructions.checked;
      document.getElementById('omrFooterNote').hidden = !omrShowWatermark.checked;
      omrStatsChip.textContent = `${qCount} Q · A–${letters[letters.length - 1]} · ${theme.charAt(0).toUpperCase() + theme.slice(1)}`;
      omrTplName.textContent = activeOmrTpl.name;
      omrTplSub.textContent = `${activeOmrTpl.cat} · ${qCount} Q · A–${letters[letters.length - 1]}`;

      renderTimingTrack(qCount);
      renderBarcode(activeOmrTpl.id + '-' + qCount);
      document.getElementById('omrSerialNo').textContent = `PK-${activeOmrTpl.badge.replace(/\s+/g, '')}-${qCount}`;

      // Candidate Fields
      const fields = activeOmrTpl.fields || ['Candidate Name', "Father's Name", 'Subject / Code', 'Date'];
      omrFieldsGrid.innerHTML = fields.map((lbl, i) => `
        <div class="omr-field-box ${i === 0 ? 'span-2' : ''}">
          <div class="omr-field-lbl">${lbl}</div>
          <div class="omr-field-line"></div>
        </div>
      `).join('');

      // Top Bubble Grids (Roll Code + Roll No. + Booklet Set / Stream)
      let gridsHtml = '';
      if (activeOmrTpl.rollCode) gridsHtml += buildDigitMatrix('Roll Code', 5);
      gridsHtml += buildDigitMatrix('Roll Number', rollDigits);
      if (activeOmrTpl.regNo) {
        gridsHtml += `<div class="omr-grid-box" style="flex:1;min-width:110px;">
          <div class="omr-grid-title">Reg. No. &amp; Stream</div>
          <div class="omr-field-box" style="margin-bottom:6px;"><div class="omr-field-lbl">Registration No.</div><div class="omr-field-line"></div></div>
          ${activeOmrTpl.stream ? `
          <div class="omr-set-row"><span>ARTS</span><span class="omr-bubble"></span></div>
          <div class="omr-set-row"><span>SCI</span><span class="omr-bubble"></span></div>
          <div class="omr-set-row"><span>COM</span><span class="omr-bubble"></span></div>` : `
          <div class="omr-set-row"><span>SET A</span><span class="omr-bubble">A</span></div>
          <div class="omr-set-row"><span>SET B</span><span class="omr-bubble">B</span></div>
          <div class="omr-set-row"><span>SET C</span><span class="omr-bubble">C</span></div>`}
        </div>`;
      } else {
        gridsHtml += `<div class="omr-grid-box" style="min-width:96px;">
          <div class="omr-grid-title">Booklet Series</div>
          ${['A', 'B', 'C', 'D'].map(s => `<div class="omr-set-row"><span>SET ${s}</span><span class="omr-bubble">${s}</span></div>`).join('')}
        </div>`;
      }
      omrTopGrids.innerHTML = gridsHtml;

      // Answer Columns
      const cols = qCount <= 24 ? 3 : qCount >= 120 ? 5 : 4;
      const perCol = Math.ceil(qCount / cols);
      let html = `<div class="omr-q-cols cols-${cols}">`;
      for (let c = 0; c < cols; c++) {
        const start = c * perCol + 1;
        const end = Math.min(qCount, (c + 1) * perCol);
        if (start > qCount) break;
        html += '<div class="omr-q-col">';
        for (let q = start; q <= end; q++) {
          const bubs = letters.map(l => `<span class="omr-bubble" data-q="${q}">${l}</span>`).join('');
          html += `<div class="omr-q-row"><span class="omr-q-num">${String(q).padStart(2, '0')}</span><div class="omr-q-bubbles">${bubs}</div></div>`;
        }
        html += '</div>';
      }
      html += '</div>';
      omrAnswersWrap.innerHTML = html;
      updateOmrBranding();
      if (typeof applyOmrScale === 'function') applyOmrScale(omrScale, omrZoomVal.textContent);
    }

    // Interactive bubble click toggling
    omrSheet.addEventListener('click', e => {
      const b = e.target.closest('.omr-bubble');
      if (!b) return;
      b.classList.toggle('filled');
    });

    // Logo upload & remove
    const omrLogoInput = document.getElementById('omrLogoInput');
    const omrSheetLogo = document.getElementById('omrSheetLogo');
    const omrLogoRemoveBtn = document.getElementById('omrLogoRemoveBtn');
    omrLogoInput.addEventListener('change', () => {
      const file = omrLogoInput.files && omrLogoInput.files[0];
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        omrSheetLogo.src = reader.result;
        omrSheetLogo.hidden = false;
        document.getElementById('omrLogoEmpty').hidden = true;
        document.getElementById('omrLogoFilled').hidden = false;
        document.getElementById('omrLogoName').textContent = file.name;
      };
      reader.readAsDataURL(file);
    });
    omrLogoRemoveBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      omrLogoInput.value = '';
      omrSheetLogo.src = '';
      omrSheetLogo.hidden = true;
      document.getElementById('omrLogoEmpty').hidden = false;
      document.getElementById('omrLogoFilled').hidden = true;
    });

    ['omrInstName', 'omrInstTag', 'omrInstAddr', 'omrInstPhone', 'omrInstEmail'].forEach(id => {
      document.getElementById(id).addEventListener('input', updateOmrBranding);
    });
    [omrQCount, omrOptions, omrRollDigits, omrTheme, omrShowInstructions, omrShowWatermark].forEach(el => {
      el.addEventListener('input', renderOmrSheet);
      el.addEventListener('change', renderOmrSheet);
    });

    document.getElementById('omrClearBubblesBtn').addEventListener('click', () => {
      omrSheet.querySelectorAll('.omr-bubble.filled').forEach(b => b.classList.remove('filled'));
    });
    document.getElementById('omrPrintBtn').addEventListener('click', () => {
      document.body.classList.remove('printing-a4');
      window.print();
    });

    // Template Picker Modal
    function renderOmrTplList() {
      const q = (omrTplSearch.value || '').trim().toLowerCase();
      const filtered = OMR_TEMPLATES.filter(t => {
        if (omrActiveCat !== 'All' && t.cat !== omrActiveCat) return false;
        if (q && !`${t.name} ${t.badge} ${t.cat}`.toLowerCase().includes(q)) return false;
        return true;
      });
      if (!filtered.length) {
        omrTplList.innerHTML = '<div class="picker-empty">No matching OMR template found.</div>';
        return;
      }
      omrTplList.innerHTML = filtered.map(t => `
        <button type="button" class="preset-row ${t.id === activeOmrTpl.id ? 'selected' : ''}" data-tpl="${t.id}">
          <div class="pr-main">
            <div class="pr-title-line">
              <span class="pr-title">${t.name}</span>
              <span class="pr-badge photo">${t.badge}</span>
            </div>
            <span class="pr-specs">${t.cat}  ·  ${t.q} Q  ·  A–${t.opt === 5 ? 'E' : 'D'}</span>
          </div>
          <span class="pr-check" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </span>
        </button>
      `).join('');
      omrTplList.querySelectorAll('.preset-row').forEach(row => {
        row.addEventListener('click', () => {
          const found = OMR_TEMPLATES.find(x => x.id === row.dataset.tpl);
          if (!found) return;
          activeOmrTpl = found;
          omrQCount.value = found.q;
          omrOptions.value = String(found.opt);
          omrRollDigits.value = String(found.roll);
          omrTheme.value = found.theme;
          renderOmrSheet();
          omrTplModal.hidden = true;
          omrTplTrigger.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        });
      });
    }

    omrTplTrigger.addEventListener('click', () => {
      omrTplModal.hidden = false;
      omrTplTrigger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      renderOmrTplList();
      setTimeout(() => omrTplSearch.focus(), 60);
    });
    omrTplCloseBtn.addEventListener('click', () => {
      omrTplModal.hidden = true;
      omrTplTrigger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
    omrTplModal.addEventListener('click', e => {
      if (e.target === omrTplModal) {
        omrTplModal.hidden = true;
        omrTplTrigger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
    omrTplSearch.addEventListener('input', renderOmrTplList);
    omrTplChips.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        omrTplChips.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        omrActiveCat = chip.dataset.cat;
        renderOmrTplList();
      });
    });


    // ---- v7 OMR Zoom & Pan Controller ----
    const omrStage = document.getElementById('omrStage');
    const omrZoomFrame = document.getElementById('omrZoomFrame');
    const omrZoomOutBtn = document.getElementById('omrZoomOut');
    const omrZoomInBtn = document.getElementById('omrZoomIn');
    const omrZoomFitBtn = document.getElementById('omrZoomFit');
    const omrZoomVal = document.getElementById('omrZoomVal');
    let omrScale = 1;

    function applyOmrScale(scale, label) {
      omrScale = Math.min(1.6, Math.max(0.32, scale));
      const baseW = 720;
      const baseH = omrSheet.scrollHeight || 980;
      omrSheet.style.transform = `scale(${omrScale})`;
      omrZoomFrame.style.width = Math.round(baseW * omrScale) + 'px';
      omrZoomFrame.style.height = Math.round(baseH * omrScale) + 'px';
      omrZoomVal.textContent = label || (Math.round(omrScale * 100) + '%');
    }

    function fitOmrToStage() {
      const availW = (omrStage.clientWidth || window.innerWidth) - 24;
      const target = availW < 720 ? Math.max(0.32, availW / 720) : 1;
      applyOmrScale(target, target < 0.99 ? 'Fit' : '100%');
      omrStage.scrollLeft = 0;
    }

    omrZoomOutBtn.addEventListener('click', () => applyOmrScale(omrScale - 0.15));
    omrZoomInBtn.addEventListener('click', () => applyOmrScale(omrScale + 0.15));
    omrZoomFitBtn.addEventListener('click', fitOmrToStage);
    window.addEventListener('resize', () => {
      if (omrZoomVal.textContent === 'Fit') fitOmrToStage();
    });

    // Ensure switching to Live A4 Preview calculates exact fit width
    omrViewPreviewBtn.addEventListener('click', () => {
      setTimeout(fitOmrToStage, 40);
    });
    // Also refit when switching main tab to OMR
    document.querySelectorAll('.nav-btn[data-tab="omr"]').forEach(btn => {
      btn.addEventListener('click', () => setTimeout(fitOmrToStage, 60));
    });

    // Initial render
    renderOmrSheet();
    setTimeout(fitOmrToStage, 60);
  }

  // ---- TAB 4: AGE CALC ----
  const cutoffInput = document.getElementById('cutoffInput');
  cutoffInput.value = new Date().toISOString().split('T')[0];

  document.getElementById('calcAgeBtn').addEventListener('click', () => {
    const dobVal = document.getElementById('dobInput').value;
    const cutVal = cutoffInput.value;
    const grid = document.getElementById('ageResultGrid');
    const meta = document.getElementById('ageMeta');
    if (!dobVal || !cutVal) {
      meta.textContent = 'Please select both Date of Birth and Cutoff Date.';
      return;
    }
    const dob = new Date(dobVal + 'T00:00:00');
    const cutoff = new Date(cutVal + 'T00:00:00');
    if (isNaN(dob.getTime()) || isNaN(cutoff.getTime()) || cutoff < dob) {
      grid.hidden = true;
      meta.textContent = 'Cutoff date must be on or after your Date of Birth.';
      return;
    }
    let years = cutoff.getFullYear() - dob.getFullYear();
    let months = cutoff.getMonth() - dob.getMonth();
    let days = cutoff.getDate() - dob.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(cutoff.getFullYear(), cutoff.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalDays = Math.floor((cutoff.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
    document.getElementById('ageYears').textContent = years;
    document.getElementById('ageMonths').textContent = months;
    document.getElementById('ageDays').textContent = days;
    document.getElementById('ageTotalDays').textContent = totalDays.toLocaleString('en-IN');
    grid.hidden = false;
    meta.textContent = `Exact age calculated as of ${cutVal}.`;
  });


  // ---- TAB 5: RESUME & BIODATA STUDIO ----
  const CV_TEMPLATES = [
    // 12 Indian Resume Formats
    { id: 'res_teacher',   mode: 'resume', name: 'Teacher / Academic Resume',    badge: 'TEACHER',   tagClass: 'csc',    accent: '#1d4ed8', desc: 'School & college teaching — qualification, subjects & skills.' },
    { id: 'res_chrono',    mode: 'resume', name: 'Chronological (Experienced)',  badge: 'POPULAR',   tagClass: 'a',      accent: '#0f172a', desc: 'Most used in India — latest job & education listed first.' },
    { id: 'res_func',      mode: 'resume', name: 'Functional (Skills-Based)',    badge: 'SKILLS',    tagClass: 'lab',    accent: '#047857', desc: 'Focuses on key skills & abilities — great for career shifts.' },
    { id: 'res_combo',     mode: 'resume', name: 'Combination (Hybrid CV)',      badge: 'HYBRID',    tagClass: 'a',      accent: '#1e40af', desc: 'Balanced skills highlight + reverse-chronological experience.' },
    { id: 'res_ats',       mode: 'resume', name: 'ATS-Friendly Simple Resume',   badge: 'ATS CLEAN', tagClass: 'office', accent: '#111827', desc: 'Clean single-column format ideal for Naukri / MNC portals.' },
    { id: 'res_fresher',   mode: 'resume', name: 'Fresher / Student Resume',     badge: 'FRESHER',   tagClass: 'lab',    accent: '#047857', desc: 'Education-first 1-page design for campus & first jobs.' },
    { id: 'res_corp',      mode: 'resume', name: 'Private Job / Corporate',      badge: 'CORPORATE', tagClass: 'a',      accent: '#0f172a', desc: 'Modern two-column sidebar for office, bank & corporate roles.' },
    { id: 'res_tech',      mode: 'resume', name: 'Technical / IT Developer CV',  badge: 'TECH / IT', tagClass: 'a',      accent: '#6d28d9', desc: 'Highlights tech stack chips, projects, certs & GitHub links.' },
    { id: 'res_govt',      mode: 'resume', name: 'Government / Offline Form',    badge: 'GOVT B&W',  tagClass: 'office', accent: '#111827', desc: 'Classic black-and-white serif format for offline govt forms.' },
    { id: 'res_nursing',   mode: 'resume', name: 'Medical / Nursing Resume',     badge: 'MEDICAL',   tagClass: 'csc',    accent: '#0f766e', desc: 'Clean clinical layout for nursing, pharma & hospital jobs.' },
    { id: 'res_sales',     mode: 'resume', name: 'Sales / Marketing / Executive',badge: 'SALES',     tagClass: 'office', accent: '#b45309', desc: 'Two-column executive layout for sales, FMCG & management.' },
    { id: 'res_freelance', mode: 'resume', name: 'Freelance / Creative CV',      badge: 'CREATIVE',  tagClass: 'lab',    accent: '#be185d', desc: 'Modern layout for designers, creators & freelance work.' },

    // 8 Indian Biodata Formats
    { id: 'bio_trad',    mode: 'biodata', name: 'Hindu Marriage — Royal',       badge: 'HINDU',     tagClass: 'lab',    accent: '#9f1239', defaultMotto: '॥ श्री गणेशाय नमः ॥',       defaultTitle: 'MARRIAGE BIODATA', desc: 'Double maroon-gold border with Ganesh header & family details.' },
    { id: 'bio_muslim',  mode: 'biodata', name: 'Muslim Marriage — Nikah',      badge: 'NIKAH',     tagClass: 'csc',    accent: '#047857', defaultMotto: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ', defaultTitle: 'MARRIAGE BIODATA', desc: 'Elegant emerald royal border tailored for Muslim Nikah proposals.' },
    { id: 'bio_christ',  mode: 'biodata', name: 'Christian Marriage Biodata',   badge: 'CHRISTIAN', tagClass: 'a',      accent: '#1d4ed8', defaultMotto: 'With the Grace of God',      defaultTitle: 'MARRIAGE BIODATA', desc: 'Graceful blue-gold minimal layout for Christian families.' },
    { id: 'bio_sikh',    mode: 'biodata', name: 'Sikh / Punjabi Biodata',       badge: 'SIKH',      tagClass: 'office', accent: '#b45309', defaultMotto: 'ੴ ਸਤਿ ਨਾਮੁ',                defaultTitle: 'MARRIAGE BIODATA', desc: 'Warm royal gold frame crafted for Sikh marriage biodata.' },
    { id: 'bio_jain',    mode: 'biodata', name: 'Jain / Buddhist Biodata',      badge: 'JAIN',      tagClass: 'lab',    accent: '#6d28d9', defaultMotto: '॥ णमो अरिहंताणं ॥',          defaultTitle: 'MARRIAGE BIODATA', desc: 'Clean serene layout for Jain & Buddhist community proposals.' },
    { id: 'bio_mod',     mode: 'biodata', name: 'Marriage — Modern Minimal',    badge: 'MODERN',    tagClass: 'a',      accent: '#0f172a', defaultMotto: '',                           defaultTitle: 'MARRIAGE BIODATA', desc: 'Sleek card-style layout with gradient header & portrait frame.' },
    { id: 'bio_nophoto', mode: 'biodata', name: 'Marriage — Without Photo',     badge: 'NO PHOTO',  tagClass: 'office', accent: '#9f1239', defaultMotto: '॥ श्री गणेशाय नमः ॥',       defaultTitle: 'MARRIAGE BIODATA', desc: 'Privacy-first biodata format without photo box.' },
    { id: 'bio_gen',     mode: 'biodata', name: 'General / Personal Biodata',   badge: 'PERSONAL',  tagClass: 'csc',    accent: '#1d4ed8', defaultMotto: '',                           defaultTitle: 'PERSONAL BIODATA', desc: 'Simple clean biodata for school, college & local forms.' }
  ];

  const cvLayout = document.getElementById('cvLayout');
  if (cvLayout) {
    let cvMode = 'resume';
    let activeCvTpl = CV_TEMPLATES[0];
    let cvAccent = activeCvTpl.accent;
    let cvPhotoDataUrl = '';
    let cvScale = 1;

    const cvModeResumeBtn = document.getElementById('cvModeResumeBtn');
    const cvModeBioBtn = document.getElementById('cvModeBioBtn');
    const cvResumeForm = document.getElementById('cvResumeForm');
    const cvBiodataForm = document.getElementById('cvBiodataForm');
    const cvTplGroupTitle = document.getElementById('cvTplGroupTitle');
    const cvTplTrigger = document.getElementById('cvTplTrigger');
    const cvTplName = document.getElementById('cvTplName');
    const cvTplBadge = document.getElementById('cvTplBadge');
    const cvTplSub = document.getElementById('cvTplSub');
    const cvMiniDoc = document.getElementById('cvMiniDoc');
    const cvTplModal = document.getElementById('cvTplModal');
    const cvTplCloseBtn = document.getElementById('cvTplCloseBtn');
    const cvTplCardsGrid = document.getElementById('cvTplCardsGrid');
    const cvTplModalTitle = document.getElementById('cvTplModalTitle');
    const cvPreviewLabel = document.getElementById('cvPreviewLabel');
    const cvStatsChip = document.getElementById('cvStatsChip');
    const cvSheet = document.getElementById('cvSheet');
    const cvStage = document.getElementById('cvStage');
    const cvZoomFrame = document.getElementById('cvZoomFrame');
    const cvZoomOut = document.getElementById('cvZoomOut');
    const cvZoomIn = document.getElementById('cvZoomIn');
    const cvZoomFit = document.getElementById('cvZoomFit');
    const cvZoomVal = document.getElementById('cvZoomVal');
    const cvViewEditBtn = document.getElementById('cvViewEditBtn');
    const cvViewPreviewBtn = document.getElementById('cvViewPreviewBtn');

    function esc(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function val(id) {
      const el = document.getElementById(id);
      return el ? el.value.trim() : '';
    }
    function lines(id) {
      return val(id).split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    }

    function applyCvScale(scale, label) {
      cvScale = Math.min(1.5, Math.max(0.32, scale));
      const baseW = 720;
      const baseH = Math.max(980, cvSheet.scrollHeight || 1018);
      cvSheet.style.transform = `scale(${cvScale})`;
      cvZoomFrame.style.width = Math.round(baseW * cvScale) + 'px';
      cvZoomFrame.style.height = Math.round(baseH * cvScale) + 'px';
      cvZoomVal.textContent = label || (Math.round(cvScale * 100) + '%');
    }

    function fitCvToStage() {
      const availW = (cvStage.clientWidth || window.innerWidth) - 24;
      const target = availW < 720 ? Math.max(0.32, availW / 720) : 1;
      applyCvScale(target, target < 0.99 ? 'Fit' : '100%');
      cvStage.scrollLeft = 0;
    }

    function renderResumeHtml() {
      const name = val('cvFullName') || 'YOUR NAME';
      const role = val('cvRoleTitle');
      const phone = val('cvPhone');
      const email = val('cvEmail');
      const dob = val('cvDob');
      const father = val('cvFather');
      const addr = val('cvAddress');
      const links = val('cvLinks');
      const obj = val('cvObjective');
      const eduLines = lines('cvEducation');
      const skills = val('cvSkills').split(',').map(s => s.trim()).filter(Boolean);
      const expLines = lines('cvExperience');
      const certLines = lines('cvCerts');
      const langs = val('cvLangs');
      const place = val('cvDeclPlace');

      const photoTag = (cvPhotoDataUrl && activeCvTpl.id !== 'bio_nophoto') ? `<img src="${cvPhotoDataUrl}" alt="Photo" class="cv-photo" />` : '';

      const eduTable = eduLines.length ? `
        <table class="cv-edu-table">
          <thead><tr><th>Qualification</th><th>Board / University</th><th>Year</th><th>Marks</th></tr></thead>
          <tbody>
            ${eduLines.map(line => {
              const parts = line.split('|').map(p => esc(p.trim()));
              return `<tr><td>${parts[0] || ''}</td><td>${parts[1] || ''}</td><td>${parts[2] || ''}</td><td>${parts[3] || ''}</td></tr>`;
            }).join('')}
          </tbody>
        </table>` : '';

      const declBlock = `
        <div class="cv-sec cv-decl-sec">
          <div class="cv-sec-title">Declaration</div>
          <p class="cv-text">I hereby declare that all the information furnished above is true and correct to the best of my knowledge and belief.</p>
          <div class="cv-decl-row">
            <div class="cv-decl-meta">
              ${place ? `<div><strong>Place:</strong> ${esc(place)}</div>` : ''}
              <div><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</div>
            </div>
            <div class="cv-sig-wrap">
              <div class="cv-sig-space" aria-hidden="true"></div>
              <div class="cv-sig-line"></div>
              <div class="cv-sig-name">(${esc(name)})</div>
              <div class="cv-sig-lbl">Signature</div>
            </div>
          </div>
        </div>`;

      // Two-column Corporate / Tech Sidebar layout
      if (activeCvTpl.id === 'res_corp' || activeCvTpl.id === 'res_tech' || activeCvTpl.id === 'res_sales' || activeCvTpl.id === 'res_freelance') {
        const contactItems = [
          phone ? `<div>📞 ${esc(phone)}</div>` : '',
          email ? `<div>✉️ ${esc(email)}</div>` : '',
          addr ? `<div>📍 ${esc(addr)}</div>` : '',
          links ? `<div>🔗 ${esc(links)}</div>` : ''
        ].filter(Boolean).join('');
        const personalItems = [
          dob ? `<div><strong>DOB:</strong> ${esc(dob)}</div>` : '',
          father ? `<div><strong>Father:</strong> ${esc(father)}</div>` : '',
          langs ? `<div><strong>Languages:</strong> ${esc(langs)}</div>` : ''
        ].filter(Boolean).join('');

        return `
          <div class="cv-two-col">
            <aside class="cv-sidebar">
              ${photoTag}
              <div>
                <h1>${esc(name)}</h1>
                ${role ? `<div class="cv-role">${esc(role)}</div>` : ''}
              </div>
              ${contactItems ? `<div><div class="cv-sb-title">Contact</div><div class="cv-sb-item">${contactItems}</div></div>` : ''}
              ${skills.length ? `<div><div class="cv-sb-title">Skills</div><div class="cv-chips">${skills.map(s => `<span class="cv-chip">${esc(s)}</span>`).join('')}</div></div>` : ''}
              ${personalItems ? `<div><div class="cv-sb-title">Personal Info</div><div class="cv-sb-item">${personalItems}</div></div>` : ''}
            </aside>
            <div class="cv-main-col">
              ${obj ? `<div class="cv-sec"><div class="cv-sec-title">Profile Summary</div><p class="cv-text">${esc(obj)}</p></div>` : ''}
              ${expLines.length ? `<div class="cv-sec"><div class="cv-sec-title">Experience / Teaching</div><ul class="cv-list">${expLines.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
              ${eduTable ? `<div class="cv-sec"><div class="cv-sec-title">Education</div>${eduTable}</div>` : ''}
              ${certLines.length ? `<div class="cv-sec"><div class="cv-sec-title">${activeCvTpl.id === 'res_tech' ? 'Projects & Certifications' : 'Certifications & Achievements'}</div><ul class="cv-list">${certLines.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
              ${declBlock}
            </div>
          </div>`;
      }

      // Single-column Clean Classic / Teacher / Fresher / Govt B&W layout
      const contacts = [
        phone ? `📞 ${esc(phone)}` : '',
        email ? `✉️ ${esc(email)}` : '',
        links ? `🔗 ${esc(links)}` : ''
      ].filter(Boolean).join(' &nbsp;|&nbsp; ');

      const personalRows = [
        father ? `<tr><td class="bio-k">Father's Name</td><td class="bio-sep">:</td><td>${esc(father)}</td></tr>` : '',
        dob ? `<tr><td class="bio-k">Date of Birth</td><td class="bio-sep">:</td><td>${esc(dob)}</td></tr>` : '',
        langs ? `<tr><td class="bio-k">Languages Known</td><td class="bio-sep">:</td><td>${esc(langs)}</td></tr>` : '',
        addr ? `<tr><td class="bio-k">Address</td><td class="bio-sep">:</td><td>${esc(addr)}</td></tr>` : ''
      ].filter(Boolean).join('');

      return `
        <div class="cv-pad">
          ${activeCvTpl.id === 'res_govt' ? '<div class="cv-govt-title">RESUME</div>' : ''}
          <div class="cv-head-classic">
            <div>
              <h1>${esc(name)}</h1>
              ${role ? `<div class="cv-role">${esc(role)}</div>` : ''}
              ${contacts ? `<div class="cv-contact-line">${contacts}</div>` : ''}
              ${addr ? `<div class="cv-contact-line">📍 ${esc(addr)}</div>` : ''}
            </div>
            ${photoTag}
          </div>
          ${obj ? `<div class="cv-sec"><div class="cv-sec-title">Career Objective</div><p class="cv-text">${esc(obj)}</p></div>` : ''}
          ${eduTable ? `<div class="cv-sec"><div class="cv-sec-title">Academic Qualification</div>${eduTable}</div>` : ''}
          ${expLines.length ? `<div class="cv-sec"><div class="cv-sec-title">${activeCvTpl.id === 'res_teacher' ? 'Teaching / Work Experience' : 'Work Experience'}</div><ul class="cv-list">${expLines.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
          ${skills.length ? `<div class="cv-sec"><div class="cv-sec-title">Key Skills</div><div class="cv-chips">${skills.map(s => `<span class="cv-chip">${esc(s)}</span>`).join('')}</div></div>` : ''}
          ${certLines.length ? `<div class="cv-sec"><div class="cv-sec-title">Certifications &amp; Training</div><ul class="cv-list">${certLines.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
          ${personalRows ? `<div class="cv-sec"><div class="cv-sec-title">Personal Details</div><table class="bio-kv-table" style="font-size:11.2px;">${personalRows}</table></div>` : ''}
          ${declBlock}
        </div>`;
    }

    function kvRow(label, value) {
      if (!value) return '';
      return `<tr><td class="bio-k">${esc(label)}</td><td class="bio-sep">:</td><td>${esc(value)}</td></tr>`;
    }

    function renderBiodataHtml() {
      const motto = val('bioTopMotto');
      const title = val('bioDocTitle') || (activeCvTpl.id === 'bio_gen' ? 'PERSONAL BIODATA' : 'MARRIAGE BIODATA');
      const name = val('bioName') || 'FULL NAME';
      const photoTag = (cvPhotoDataUrl && activeCvTpl.id !== 'bio_nophoto') ? `<img src="${cvPhotoDataUrl}" alt="Photo" class="cv-photo" />` : '';

      const pRows = [
        kvRow('Full Name', val('bioName')),
        kvRow('Date of Birth', val('bioDob')),
        kvRow('Time of Birth', val('bioTob')),
        kvRow('Place of Birth', val('bioPob')),
        kvRow('Height', val('bioHeight')),
        kvRow('Complexion', val('bioComplexion')),
        kvRow('Religion / Caste', val('bioReligion')),
        kvRow('Gotra / Rashi', val('bioGotra')),
        kvRow('Education', val('bioEdu')),
        kvRow('Occupation / Income', val('bioOcc')),
        kvRow('Hobbies / About', val('bioAbout'))
      ].filter(Boolean).join('');

      const fRows = [
        kvRow("Father's Name", val('bioFather')),
        kvRow("Father's Occupation", val('bioFatherOcc')),
        kvRow("Mother's Name", val('bioMother')),
        kvRow("Mother's Occupation", val('bioMotherOcc')),
        kvRow('Brother(s)', val('bioBrothers')),
        kvRow('Sister(s)', val('bioSisters'))
      ].filter(Boolean).join('');

      const cRows = [
        kvRow('Contact Number', val('bioPhone')),
        kvRow('Email ID', val('bioEmail')),
        kvRow('Address', val('bioAddress'))
      ].filter(Boolean).join('');

      if (activeCvTpl.id === 'bio_mod') {
        return `
          <div class="bio-mod-hdr">
            <div>
              ${motto ? `<div style="font-size:12px;opacity:0.9;margin-bottom:4px;">${esc(motto)}</div>` : ''}
              <h1>${esc(name)}</h1>
              <p>${esc(title)}${val('bioOcc') ? ' · ' + esc(val('bioOcc')) : ''}</p>
            </div>
            ${photoTag}
          </div>
          <div class="bio-mod-body">
            ${pRows ? `<div class="bio-mod-card"><h3>Personal Details</h3><table class="bio-kv-table">${pRows}</table></div>` : ''}
            ${fRows ? `<div class="bio-mod-card"><h3>Family Background</h3><table class="bio-kv-table">${fRows}</table></div>` : ''}
            ${cRows ? `<div class="bio-mod-card"><h3>Contact &amp; Address</h3><table class="bio-kv-table">${cRows}</table></div>` : ''}
          </div>`;
      }

      if (activeCvTpl.id === 'bio_gen') {
        return `
          <div class="cv-pad">
            <div class="cv-head-classic">
              <div>
                <h1>${esc(name)}</h1>
                <div class="cv-role">${esc(title)}</div>
              </div>
              ${photoTag}
            </div>
            ${pRows ? `<div class="cv-sec"><div class="cv-sec-title">Personal Information</div><table class="bio-kv-table">${pRows}</table></div>` : ''}
            ${fRows ? `<div class="cv-sec"><div class="cv-sec-title">Family Details</div><table class="bio-kv-table">${fRows}</table></div>` : ''}
            ${cRows ? `<div class="cv-sec"><div class="cv-sec-title">Contact Details</div><table class="bio-kv-table">${cRows}</table></div>` : ''}
          </div>`;
      }

      // Traditional Royal Marriage Biodata
      return `
        <div class="bio-trad-outer">
          <div class="bio-trad-border">
            ${motto ? `<div class="bio-motto">${esc(motto)}</div>` : ''}
            <h1 class="bio-doc-title">${esc(title)}</h1>
            <div class="bio-head-row">
              <div style="flex:1;">
                <div class="bio-trad-sec-title">Personal Details</div>
                <table class="bio-kv-table">${pRows || kvRow('Full Name', name)}</table>
              </div>
              ${photoTag}
            </div>
            ${fRows ? `<div class="bio-trad-sec"><div class="bio-trad-sec-title">Family Details</div><table class="bio-kv-table">${fRows}</table></div>` : ''}
            ${cRows ? `<div class="bio-trad-sec"><div class="bio-trad-sec-title">Contact &amp; Address</div><table class="bio-kv-table">${cRows}</table></div>` : ''}
          </div>
        </div>`;
    }

    function renderCvSheet() {
      cvSheet.className = 'cv-sheet tpl-' + activeCvTpl.id.replace('res_', '');
      cvSheet.style.setProperty('--cv-accent', cvAccent);
      cvMiniDoc.style.borderTopColor = cvAccent;
      cvTplName.textContent = activeCvTpl.name;
      cvTplBadge.textContent = activeCvTpl.badge;
      cvTplSub.textContent = activeCvTpl.desc;
      cvStatsChip.textContent = `${activeCvTpl.badge} · A4`;
      cvPreviewLabel.textContent = cvMode === 'resume' ? 'Resume A4 Preview' : 'Biodata A4 Preview';
      cvSheet.innerHTML = cvMode === 'resume' ? renderResumeHtml() : renderBiodataHtml();
      applyCvScale(cvScale, cvZoomVal.textContent);
    }

    function switchCvMode(mode) {
      cvMode = mode;
      cvModeResumeBtn.classList.toggle('active', mode === 'resume');
      cvModeBioBtn.classList.toggle('active', mode === 'biodata');
      cvModeResumeBtn.setAttribute('aria-selected', mode === 'resume' ? 'true' : 'false');
      cvModeBioBtn.setAttribute('aria-selected', mode === 'biodata' ? 'true' : 'false');
      cvResumeForm.hidden = mode !== 'resume';
      cvBiodataForm.hidden = mode !== 'biodata';
      cvResumeForm.style.display = mode === 'resume' ? 'grid' : 'none';
      cvBiodataForm.style.display = mode === 'biodata' ? 'grid' : 'none';
      cvTplGroupTitle.textContent = mode === 'resume' ? 'Resume Template Preset' : 'Biodata Template Preset';
      const cvPrintSpan = document.querySelector('#cvPrintBtn span');
      if (cvPrintSpan) {
        cvPrintSpan.textContent = mode === 'resume' ? 'Print / Save Resume PDF' : 'Print / Save Biodata PDF';
      }
      const firstMatch = CV_TEMPLATES.find(t => t.mode === mode);
      if (firstMatch) {
        activeCvTpl = firstMatch;
        cvAccent = firstMatch.accent;
      }
      renderCvSheet();
      setTimeout(fitCvToStage, 40);
    }

    cvModeResumeBtn.addEventListener('click', () => switchCvMode('resume'));
    cvModeBioBtn.addEventListener('click', () => switchCvMode('biodata'));

    // Mobile Edit / Preview switch
    cvViewEditBtn.addEventListener('click', () => {
      cvLayout.classList.add('mode-edit');
      cvLayout.classList.remove('mode-preview');
      cvViewEditBtn.classList.add('active');
      cvViewPreviewBtn.classList.remove('active');
    });
    cvViewPreviewBtn.addEventListener('click', () => {
      cvLayout.classList.remove('mode-edit');
      cvLayout.classList.add('mode-preview');
      cvViewPreviewBtn.classList.add('active');
      cvViewEditBtn.classList.remove('active');
      setTimeout(fitCvToStage, 40);
    });

    // Accent swatches
    document.querySelectorAll('#cvAccentDots .cv-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        document.querySelectorAll('#cvAccentDots .cv-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        cvAccent = dot.dataset.accent;
        renderCvSheet();
      });
    });

    // Vibrant Template Picker Modal
    function renderCvTplModalCards() {
      const list = CV_TEMPLATES.filter(t => t.mode === cvMode);
      cvTplModalTitle.textContent = cvMode === 'resume' ? 'Choose Resume Template' : 'Choose Biodata Template';
      cvTplCardsGrid.innerHTML = list.map(t => `
        <button type="button" class="paper-card ${t.id === activeCvTpl.id ? 'selected' : ''}" data-cvtpl="${t.id}">
          <div class="pc-stage" style="background:linear-gradient(135deg,#f8fafc,#eff6ff);">
            <span class="pc-tag ${t.tagClass}">${t.badge}</span>
            <div class="pc-rect" style="width:36px;height:48px;border-color:${t.accent};border-top:7px solid ${t.accent};">A4</div>
          </div>
          <div class="pc-title">${t.name}</div>
          <div class="pc-dims">${t.desc}</div>
        </button>
      `).join('');
      cvTplCardsGrid.querySelectorAll('.paper-card').forEach(card => {
        card.addEventListener('click', () => {
          const found = CV_TEMPLATES.find(x => x.id === card.dataset.cvtpl);
          if (!found) return;
          activeCvTpl = found;
          cvAccent = found.accent;
          if (found.mode === 'biodata') {
            const mEl = document.getElementById('bioTopMotto');
            const tEl = document.getElementById('bioDocTitle');
            if (mEl && typeof found.defaultMotto === 'string') mEl.value = found.defaultMotto;
            if (tEl && typeof found.defaultTitle === 'string') tEl.value = found.defaultTitle;
          }
          document.querySelectorAll('#cvAccentDots .cv-dot').forEach(d => {
            d.classList.toggle('active', d.dataset.accent === cvAccent);
          });
          cvTplModal.hidden = true;
          cvTplTrigger.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
          renderCvSheet();
        });
      });
    }

    cvTplTrigger.addEventListener('click', () => {
      cvTplModal.hidden = false;
      cvTplTrigger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      renderCvTplModalCards();
    });
    cvTplCloseBtn.addEventListener('click', () => {
      cvTplModal.hidden = true;
      cvTplTrigger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
    cvTplModal.addEventListener('click', e => {
      if (e.target === cvTplModal) {
        cvTplModal.hidden = true;
        cvTplTrigger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });

    // Photo Upload & Studio Import
    const cvPhotoInput = document.getElementById('cvPhotoInput');
    const cvPhotoRemoveBtn = document.getElementById('cvPhotoRemoveBtn');
    const cvUseStudioBtn = document.getElementById('cvUseStudioBtn');
    cvPhotoInput.addEventListener('change', () => {
      const file = cvPhotoInput.files && cvPhotoInput.files[0];
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        cvPhotoDataUrl = reader.result;
        document.getElementById('cvPhotoEmpty').hidden = true;
        document.getElementById('cvPhotoFilled').hidden = false;
        document.getElementById('cvPhotoName').textContent = file.name;
        renderCvSheet();
      };
      reader.readAsDataURL(file);
    });
    cvPhotoRemoveBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      cvPhotoInput.value = '';
      cvPhotoDataUrl = '';
      document.getElementById('cvPhotoEmpty').hidden = false;
      document.getElementById('cvPhotoFilled').hidden = true;
      renderCvSheet();
    });
    cvUseStudioBtn.addEventListener('click', () => {
      if (!studioImg) {
        showToast('Pehle Studio tab mein photo upload karein.', 'warn');
        return;
      }
      cvPhotoDataUrl = studioCanvas.toDataURL('image/jpeg', 0.92);
      document.getElementById('cvPhotoEmpty').hidden = true;
      document.getElementById('cvPhotoFilled').hidden = false;
      document.getElementById('cvPhotoName').textContent = 'From Studio (Processed)';
      renderCvSheet();
    });

    // Demo Fill Button
    document.getElementById('cvLoadSampleBtn').addEventListener('click', () => {
      if (cvMode === 'resume') {
        document.getElementById('cvFullName').value = 'ARVIND KUMAR';
        document.getElementById('cvRoleTitle').value = 'Computer Teacher';
        document.getElementById('cvPhone').value = '9876543210';
        document.getElementById('cvEmail').value = 'arvind.example@gmail.com';
        document.getElementById('cvDob').value = '07/08/2004';
        document.getElementById('cvFather').value = 'Mr. Rajesh Mandal';
        document.getElementById('cvAddress').value = 'Main Road, Giridih, Jharkhand';
        document.getElementById('cvObjective').value = 'Dedicated and student-friendly educator seeking a Computer Teacher position to build strong foundational digital and practical skills among school students.';
        document.getElementById('cvEducation').value = 'B.Com (Pursuing) | Vinoba Bhave University | 2026 | —\nClass 12th | CBSE Board | 2024 | 78%\nClass 10th | CBSE Board | 2022 | 82%';
        document.getElementById('cvSkills').value = 'Computer Fundamentals, MS Office, Internet & Email, Tally Prime, Hindi & English Typing';
        document.getElementById('cvCerts').value = 'ADCA — Advanced Diploma in Computer Application\nAI Data Quality Analyst (Infosys Springboard)';
        document.getElementById('cvDeclPlace').value = 'Giridih';
      } else {
        document.getElementById('bioTopMotto').value = '॥ श्री गणेशाय नमः ॥';
        document.getElementById('bioDocTitle').value = 'MARRIAGE BIODATA';
        document.getElementById('bioName').value = 'Rahul Sharma';
        document.getElementById('bioDob').value = '15 August 1999';
        document.getElementById('bioTob').value = '07:30 AM';
        document.getElementById('bioPob').value = 'Ranchi, Jharkhand';
        document.getElementById('bioHeight').value = '5 ft 8 in';
        document.getElementById('bioComplexion').value = 'Fair';
        document.getElementById('bioEdu').value = 'B.Tech (Computer Science)';
        document.getElementById('bioOcc').value = 'Software Engineer';
        document.getElementById('bioFather').value = 'Mr. Rajesh Sharma';
        document.getElementById('bioFatherOcc').value = 'Government Teacher';
        document.getElementById('bioMother').value = 'Mrs. Sunita Devi';
        document.getElementById('bioMotherOcc').value = 'Homemaker';
        document.getElementById('bioPhone').value = '9876543210';
        document.getElementById('bioAddress').value = 'Main Road, Ranchi, Jharkhand - 834001';
      }
      renderCvSheet();
    });

    // Live input listeners on all CV/Biodata form fields
    cvLayout.querySelectorAll('input[type="text"], textarea').forEach(el => {
      el.addEventListener('input', renderCvSheet);
    });

    // Zoom controls
    cvZoomOut.addEventListener('click', () => applyCvScale(cvScale - 0.15));
    cvZoomIn.addEventListener('click', () => applyCvScale(cvScale + 0.15));
    cvZoomFit.addEventListener('click', fitCvToStage);
    window.addEventListener('resize', () => {
      if (cvZoomVal.textContent === 'Fit') fitCvToStage();
    });
    document.querySelectorAll('.nav-btn[data-tab="cv"]').forEach(btn => {
      btn.addEventListener('click', () => setTimeout(fitCvToStage, 60));
    });

    // Print / Save A4 PDF
    document.getElementById('cvPrintBtn').addEventListener('click', () => {
      document.body.classList.remove('printing-a4');
      document.body.classList.add('printing-cv');
      let st = document.getElementById('pkDynamicPageStyle');
      if (!st) {
        st = document.createElement('style');
        st.id = 'pkDynamicPageStyle';
        document.head.appendChild(st);
      }
      st.textContent = '@media print { @page { size: A4 portrait; margin: 0mm; } }';
      setTimeout(() => {
        window.print();
        setTimeout(() => document.body.classList.remove('printing-cv'), 600);
      }, 60);
    });

    // Clear printing-cv on OMR & A4 print clicks
    const omrP = document.getElementById('omrPrintBtn');
    if (omrP) omrP.addEventListener('click', () => document.body.classList.remove('printing-cv'));
    const a4P = document.getElementById('printA4Btn');
    if (a4P) a4P.addEventListener('click', () => document.body.classList.remove('printing-cv'));

    // Initial render (strictly Resume mode only)
    switchCvMode('resume');
    setTimeout(fitCvToStage, 80);
  }


  // ---- v19: CUSTOM TOAST NOTIFICATION (Replaces Chrome alert()) ----
  let pkToastTimer = null;
  function showToast(msg, type = 'info') {
    const el = document.getElementById('pkToast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'pk-toast' + (type === 'ok' ? ' ok' : type === 'warn' ? ' warn' : '');
    el.hidden = false;
    clearTimeout(pkToastTimer);
    pkToastTimer = setTimeout(() => { el.hidden = true; }, 3200);
  }

  // ---- v19: CUSTOM BEAUTIFUL DROPDOWNS (Zero Native Chrome Select Popups) ----
  function enhanceCustomSelects() {
    document.querySelectorAll('select:not(.pk-enhanced)').forEach(sel => {
      sel.classList.add('pk-enhanced', 'pk-select-hidden');
      const wrap = document.createElement('div');
      wrap.className = 'pk-dd-wrap';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pk-dd-btn';
      const menu = document.createElement('div');
      menu.className = 'pk-dd-menu';
      menu.hidden = true;

      function syncLabel() {
        const opt = sel.options[sel.selectedIndex];
        btn.textContent = opt ? opt.textContent : 'Select';
      }
      function buildMenu() {
        menu.innerHTML = '';
        Array.from(sel.options).forEach((opt, i) => {
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'pk-dd-opt' + (i === sel.selectedIndex ? ' selected' : '');
          item.textContent = opt.textContent;
          item.addEventListener('click', () => {
            sel.selectedIndex = i;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            syncLabel();
            menu.hidden = true;
            btn.classList.remove('open');
          });
          menu.appendChild(item);
        });
      }
      syncLabel();
      sel.parentNode.insertBefore(wrap, sel.nextSibling);
      wrap.appendChild(btn);
      wrap.appendChild(menu);

      btn.addEventListener('click', e => {
        e.stopPropagation();
        const isOpen = !menu.hidden;
        document.querySelectorAll('.pk-dd-menu').forEach(m => { m.hidden = true; });
        document.querySelectorAll('.pk-dd-btn').forEach(b => { b.classList.remove('open'); });
        if (!isOpen) {
          buildMenu();
          menu.hidden = false;
          btn.classList.add('open');
        }
      });
      sel.addEventListener('change', syncLabel);
    });
    document.addEventListener('click', () => {
      document.querySelectorAll('.pk-dd-menu').forEach(m => { m.hidden = true; });
      document.querySelectorAll('.pk-dd-btn').forEach(b => { b.classList.remove('open'); });
    });
  }

  // ---- TAB 6: MORE TOOLS (On-Demand Doc Scanner, Image→PDF Compressor, ID Card Formatter) ----
  const mtTabs = document.querySelectorAll('.mt-tab');
  const mtPanels = {
    scanner: document.getElementById('subpanel-scanner'),
    pdf:     document.getElementById('subpanel-pdf'),
    idcard:  document.getElementById('subpanel-idcard'),
    cvbio:   document.getElementById('subpanel-cvbio')
  };
  function switchMoreTool(key) {
    mtTabs.forEach(t => {
      const act = t.dataset.mtool === key;
      t.classList.toggle('active', act);
      t.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    Object.keys(mtPanels).forEach(k => {
      if (mtPanels[k]) mtPanels[k].hidden = (k !== key);
    });
    if (key === 'cvbio' && typeof fitCvToStage === 'function') setTimeout(fitCvToStage, 60);
  }
  mtTabs.forEach(t => t.addEventListener('click', () => switchMoreTool(t.dataset.mtool)));

  // ---- SUB-TOOL 1: DOC SCANNER (4-Point Perspective Homography + Magic Filters) ----
  const scanDropzone = document.getElementById('scanDropzone');
  const scanFile = document.getElementById('scanFile');
  const scanControlsWrap = document.getElementById('scanControlsWrap');
  const scanEmptyMsg = document.getElementById('scanEmptyMsg');
  const scanCanvas = document.getElementById('scanCanvas');
  const scanOutCanvas = document.getElementById('scanOutCanvas');
  const scanPreviewLabel = document.getElementById('scanPreviewLabel');
  const scanOutputChip = document.getElementById('scanOutputChip');
  const scanStatus = document.getElementById('scanStatus');
  const scanDownloadBtn = document.getElementById('scanDownloadBtn');
  const scanToPdfBtn = document.getElementById('scanToPdfBtn');
  const scanToIdFrontBtn = document.getElementById('scanToIdFrontBtn');
  const scanToIdBackBtn = document.getElementById('scanToIdBackBtn');

  let scanImg = null;
  let scanDispW = 0, scanDispH = 0;
  let scanCorners = []; // [TL, TR, BR, BL] in normalized 0..1 image coords
  let scanDragIdx = -1;
  let scanActiveFilter = 'original';
  let scanWarpedBase = null; // ImageData of straightened un-filtered document

  function autoDetectDocCorners(img) {
    // Fast edge-contrast bounding detection on low-res copy (zero heavy library needed)
    const cw = 200;
    const ch = Math.max(80, Math.round((img.naturalHeight / img.naturalWidth) * cw));
    const tc = document.createElement('canvas');
    tc.width = cw; tc.height = ch;
    const tctx = tc.getContext('2d');
    tctx.drawImage(img, 0, 0, cw, ch);
    const d = tctx.getImageData(0, 0, cw, ch).data;
    const lum = new Float32Array(cw * ch);
    for (let i = 0; i < cw * ch; i++) {
      lum[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    }
    // Sample outer border brightness
    let bSum = 0, bCnt = 0;
    for (let x = 0; x < cw; x += 2) { bSum += lum[x] + lum[(ch - 1) * cw + x]; bCnt += 2; }
    for (let y = 0; y < ch; y += 2) { bSum += lum[y * cw] + lum[y * cw + cw - 1]; bCnt += 2; }
    const borderAvg = bSum / Math.max(1, bCnt);
    const diffThresh = 28;
    // Find extreme foreground points closest to each of the 4 corners
    let tl = { x: 0.08, y: 0.08, s: 1e9 };
    let tr = { x: 0.92, y: 0.08, s: 1e9 };
    let br = { x: 0.92, y: 0.92, s: 1e9 };
    let bl = { x: 0.08, y: 0.92, s: 1e9 };
    let hits = 0;
    for (let y = 4; y < ch - 4; y += 2) {
      for (let x = 4; x < cw - 4; x += 2) {
        const v = lum[y * cw + x];
        if (Math.abs(v - borderAvg) > diffThresh) {
          hits++;
          const nx = x / cw, ny = y / ch;
          const dTL = nx + ny;
          const dTR = (1 - nx) + ny;
          const dBR = (1 - nx) + (1 - ny);
          const dBL = nx + (1 - ny);
          if (dTL < tl.s) tl = { x: nx, y: ny, s: dTL };
          if (dTR < tr.s) tr = { x: nx, y: ny, s: dTR };
          if (dBR < br.s) br = { x: nx, y: ny, s: dBR };
          if (dBL < bl.s) bl = { x: nx, y: ny, s: dBL };
        }
      }
    }
    if (hits < 80) {
      return [
        { x: 0.08, y: 0.08 }, { x: 0.92, y: 0.08 },
        { x: 0.92, y: 0.92 }, { x: 0.08, y: 0.92 }
      ];
    }
    return [
      { x: Math.max(0.01, tl.x), y: Math.max(0.01, tl.y) },
      { x: Math.min(0.99, tr.x), y: Math.max(0.01, tr.y) },
      { x: Math.min(0.99, br.x), y: Math.min(0.99, br.y) },
      { x: Math.max(0.01, bl.x), y: Math.min(0.99, bl.y) }
    ];
  }

  function drawScanOverlay() {
    if (!scanImg || !scanCanvas) return;
    const maxW = 560;
    const iw = scanImg.naturalWidth;
    const ih = scanImg.naturalHeight;
    const sc = Math.min(1, maxW / iw);
    scanDispW = Math.round(iw * sc);
    scanDispH = Math.round(ih * sc);
    scanCanvas.width = scanDispW;
    scanCanvas.height = scanDispH;
    const ctx = scanCanvas.getContext('2d');
    ctx.drawImage(scanImg, 0, 0, scanDispW, scanDispH);

    // Dim outside area
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.beginPath();
    ctx.rect(0, 0, scanDispW, scanDispH);
    const pts = scanCorners.map(c => ({ x: c.x * scanDispW, y: c.y * scanDispH }));
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fill('evenodd');
    ctx.restore();

    // Polygon border
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.stroke();

    // 4 draggable handles
    pts.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = scanDragIdx === i ? '#059669' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#059669';
      ctx.stroke();
    });
  }

  // Solve 8x8 linear system for homography matrix (dst -> src)
  function solveLinear(A, b) {
    const n = b.length;
    const M = A.map((row, i) => row.concat([b[i]]));
    for (let i = 0; i < n; i++) {
      let maxR = i;
      for (let r = i + 1; r < n; r++) {
        if (Math.abs(M[r][i]) > Math.abs(M[maxR][i])) maxR = r;
      }
      const tmp = M[i]; M[i] = M[maxR]; M[maxR] = tmp;
      const pivot = M[i][i];
      if (Math.abs(pivot) < 1e-10) continue;
      for (let c = i; c <= n; c++) M[i][c] /= pivot;
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = M[r][i];
        for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
      }
    }
    return M.map(row => row[n]);
  }

  function computeHomography(srcPts, dstPts) {
    const A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const sx = dstPts[i].x, sy = dstPts[i].y;
      const dx = srcPts[i].x, dy = srcPts[i].y;
      A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
      b.push(dx);
      A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
      b.push(dy);
    }
    const h = solveLinear(A, b);
    return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
  }

  function warpPerspectiveDocument() {
    if (!scanImg) return;
    const iw = scanImg.naturalWidth, ih = scanImg.naturalHeight;
    const srcPts = scanCorners.map(c => ({ x: c.x * iw, y: c.y * ih }));
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const outW = Math.max(200, Math.min(1200, Math.round(Math.max(dist(srcPts[0], srcPts[1]), dist(srcPts[3], srcPts[2])))));
    const outH = Math.max(200, Math.min(1600, Math.round(Math.max(dist(srcPts[0], srcPts[3]), dist(srcPts[1], srcPts[2])))));

    const dstPts = [
      { x: 0, y: 0 }, { x: outW - 1, y: 0 },
      { x: outW - 1, y: outH - 1 }, { x: 0, y: outH - 1 }
    ];
    const H = computeHomography(srcPts, dstPts);

    const sCanvas = document.createElement('canvas');
    sCanvas.width = iw; sCanvas.height = ih;
    const sctx = sCanvas.getContext('2d');
    sctx.drawImage(scanImg, 0, 0);
    const srcData = sctx.getImageData(0, 0, iw, ih).data;

    scanOutCanvas.width = outW;
    scanOutCanvas.height = outH;
    const octx = scanOutCanvas.getContext('2d');
    const outImg = octx.createImageData(outW, outH);
    const dst = outImg.data;

    for (let y = 0; y < outH; y++) {
      for (let x = 0; x < outW; x++) {
        const denom = H[6] * x + H[7] * y + 1;
        const sx = Math.round((H[0] * x + H[1] * y + H[2]) / denom);
        const sy = Math.round((H[3] * x + H[4] * y + H[5]) / denom);
        const di = (y * outW + x) * 4;
        if (sx >= 0 && sx < iw && sy >= 0 && sy < ih) {
          const si = (sy * iw + sx) * 4;
          dst[di] = srcData[si];
          dst[di + 1] = srcData[si + 1];
          dst[di + 2] = srcData[si + 2];
          dst[di + 3] = 255;
        } else {
          dst[di] = dst[di + 1] = dst[di + 2] = 255;
          dst[di + 3] = 255;
        }
      }
    }
    scanWarpedBase = outImg;
    applyScanFilter(scanActiveFilter);

    scanCanvas.hidden = true;
    scanOutCanvas.hidden = false;
    scanPreviewLabel.textContent = 'Straightened Scan Output';
    scanOutputChip.textContent = `${outW} × ${outH} px · Ready`;
    scanDownloadBtn.disabled = false;
    scanToPdfBtn.disabled = false;
    scanToIdFrontBtn.disabled = false;
    scanToIdBackBtn.disabled = false;
    showToast('Document seedha aur crisp ho gaya!', 'ok');
  }

  function applyScanFilter(filter) {
    scanActiveFilter = filter;
    if (!scanWarpedBase) return;
    const w = scanWarpedBase.width, h = scanWarpedBase.height;
    const out = new ImageData(new Uint8ClampedArray(scanWarpedBase.data), w, h);
    const d = out.data;
    if (filter === 'gray') {
      for (let i = 0; i < d.length; i += 4) {
        const g = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
        d[i] = d[i + 1] = d[i + 2] = g;
      }
    } else if (filter === 'bw') {
      for (let i = 0; i < d.length; i += 4) {
        const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const v = g > 142 ? 255 : g < 92 ? 0 : Math.round((g - 92) * 5.1);
        d[i] = d[i + 1] = d[i + 2] = v;
      }
    } else if (filter === 'magic') {
      for (let i = 0; i < d.length; i += 4) {
        d[i]     = Math.min(255, Math.max(0, Math.round((d[i] - 18) * 1.28 + 18)));
        d[i + 1] = Math.min(255, Math.max(0, Math.round((d[i + 1] - 18) * 1.28 + 18)));
        d[i + 2] = Math.min(255, Math.max(0, Math.round((d[i + 2] - 18) * 1.28 + 18)));
      }
    }
    scanOutCanvas.getContext('2d').putImageData(out, 0, 0);
  }

  function getScanPointerNorm(e) {
    const rect = scanCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(0.01, Math.min(0.99, (clientX - rect.left) / rect.width)),
      y: Math.max(0.01, Math.min(0.99, (clientY - rect.top) / rect.height))
    };
  }
  function onScanDown(e) {
    if (!scanImg || scanCanvas.hidden) return;
    const pt = getScanPointerNorm(e);
    let best = -1, bestD = 0.12;
    scanCorners.forEach((c, i) => {
      const d = Math.hypot(c.x - pt.x, c.y - pt.y);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== -1) {
      scanDragIdx = best;
      e.preventDefault();
      drawScanOverlay();
    }
  }
  function onScanMove(e) {
    if (scanDragIdx === -1) return;
    e.preventDefault();
    scanCorners[scanDragIdx] = getScanPointerNorm(e);
    drawScanOverlay();
  }
  function onScanUp() {
    if (scanDragIdx !== -1) {
      scanDragIdx = -1;
      drawScanOverlay();
    }
  }
  if (scanCanvas) {
    scanCanvas.addEventListener('mousedown', onScanDown);
    window.addEventListener('mousemove', onScanMove);
    window.addEventListener('mouseup', onScanUp);
    scanCanvas.addEventListener('touchstart', onScanDown, { passive: false });
    window.addEventListener('touchmove', onScanMove, { passive: false });
    window.addEventListener('touchend', onScanUp);
  }

  bindDropzone(scanDropzone, scanFile, file => {
    loadImageFromFile(file, (img, f) => {
      scanImg = img;
      scanWarpedBase = null;
      scanDropzone.classList.add('has-file');
      document.getElementById('scanDzEmpty').hidden = true;
      document.getElementById('scanDzFilled').hidden = false;
      document.getElementById('scanFileName').textContent = f.name;
      document.getElementById('scanFileMeta').textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
      scanControlsWrap.hidden = false;
      scanEmptyMsg.hidden = true;
      scanOutCanvas.hidden = true;
      scanCanvas.hidden = false;
      scanCorners = autoDetectDocCorners(img);
      drawScanOverlay();
      scanPreviewLabel.textContent = 'Drag 4 corners to adjust';
      scanOutputChip.textContent = 'Auto corners detected';
      scanDownloadBtn.disabled = true;
      scanToPdfBtn.disabled = true;
      scanToIdFrontBtn.disabled = true;
      scanToIdBackBtn.disabled = true;
    }, msg => showToast(msg, 'warn'));
  });

  document.getElementById('scanAutoDetectBtn').addEventListener('click', () => {
    if (!scanImg) return;
    scanOutCanvas.hidden = true;
    scanCanvas.hidden = false;
    scanCorners = autoDetectDocCorners(scanImg);
    drawScanOverlay();
    showToast('Auto corners re-detected', 'info');
  });
  document.getElementById('scanApplyWarpBtn').addEventListener('click', warpPerspectiveDocument);
  document.getElementById('scanEditCornersBtn').addEventListener('click', () => {
    if (!scanImg) return;
    scanOutCanvas.hidden = true;
    scanCanvas.hidden = false;
    scanPreviewLabel.textContent = 'Drag 4 corners to adjust';
    drawScanOverlay();
  });
  document.querySelectorAll('#scanFilterPills .fpill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#scanFilterPills .fpill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyScanFilter(btn.dataset.filter);
    });
  });
  scanDownloadBtn.addEventListener('click', () => {
    if (!scanWarpedBase) return;
    scanOutCanvas.toBlob(blob => blob && downloadBlob(blob, 'parikshakit-scanned-doc.jpg'), 'image/jpeg', 0.92);
  });

  // ---- SUB-TOOL 2: IMAGE TO PDF & COMPRESSOR (Lazy-loaded jsPDF) ----
  const pdfImgInput = document.getElementById('pdfImgInput');
  const pdfControlsWrap = document.getElementById('pdfControlsWrap');
  const pdfQueueGrid = document.getElementById('pdfQueueGrid');
  const pdfCountChip = document.getElementById('pdfCountChip');
  const pdfStatus = document.getElementById('pdfStatus');
  let pdfPages = []; // array of dataURLs

  function renderPdfQueue() {
    pdfCountChip.textContent = `${pdfPages.length} ${pdfPages.length === 1 ? 'page' : 'pages'}`;
    pdfControlsWrap.hidden = pdfPages.length === 0;
    if (!pdfPages.length) {
      pdfQueueGrid.innerHTML = '<div class="scan-empty-msg"><strong>No pages added yet</strong><span>Upload images or send from Doc Scanner.</span></div>';
      return;
    }
    pdfQueueGrid.innerHTML = pdfPages.map((src, i) => `
      <div class="pdf-item">
        <img src="${src}" alt="Page ${i + 1}" />
        <div class="pdf-item-foot">
          <span>Page ${i + 1}</span>
          <button type="button" class="pdf-del-btn" data-pdel="${i}">Del</button>
        </div>
      </div>
    `).join('');
    pdfQueueGrid.querySelectorAll('.pdf-del-btn').forEach(b => {
      b.addEventListener('click', () => {
        pdfPages.splice(parseInt(b.dataset.pdel, 10), 1);
        renderPdfQueue();
      });
    });
  }

  pdfImgInput.addEventListener('change', () => {
    const files = Array.from(pdfImgInput.files || []).filter(f => f.type.startsWith('image/'));
    if (!files.length) return;
    let done = 0;
    files.forEach(file => {
      const r = new FileReader();
      r.onload = () => {
        pdfPages.push(r.result);
        if (++done === files.length) {
          renderPdfQueue();
          showToast(`${files.length} image(s) added to PDF queue`, 'ok');
        }
      };
      r.readAsDataURL(file);
    });
  });

  document.getElementById('pdfClearBtn').addEventListener('click', () => {
    pdfPages = [];
    pdfImgInput.value = '';
    renderPdfQueue();
  });

  scanToPdfBtn.addEventListener('click', () => {
    if (!scanWarpedBase) return;
    pdfPages.push(scanOutCanvas.toDataURL('image/jpeg', 0.92));
    renderPdfQueue();
    switchMoreTool('pdf');
    showToast('Scanned doc added to PDF queue!', 'ok');
  });

  function loadJsPdfLazy() {
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js';
      s.crossOrigin = 'anonymous';
      s.onload = () => resolve(window.jspdf.jsPDF);
      s.onerror = () => reject(new Error('Could not load PDF library'));
      document.head.appendChild(s);
    });
  }

  function compressDataUrl(src, maxSide, quality) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(50, Math.round(img.width * sc));
        c.height = Math.max(50, Math.round(img.height * sc));
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve({ url: c.toDataURL('image/jpeg', quality), w: c.width, h: c.height });
      };
      img.src = src;
    });
  }

  document.getElementById('pdfGenerateBtn').addEventListener('click', async () => {
    if (!pdfPages.length) return;
    pdfStatus.textContent = 'Loading PDF engine & compressing...';
    try {
      const jsPDF = await loadJsPdfLazy();
      const targetKb = parseInt(document.getElementById('pdfTargetKb').value, 10) || 0;
      const rangeSpec = (document.getElementById('pdfRangeInput') && document.getElementById('pdfRangeInput').value) || '';
      const selectedIndices = parsePageRange(rangeSpec, pdfPages.length);
      const pagesToUse = selectedIndices.map(idx => pdfPages[idx]);
      const pageMode = document.getElementById('pdfPageSize').value;
      const attempts = targetKb > 0
        ? [ { s: 1200, q: 0.72 }, { s: 960, q: 0.56 }, { s: 760, q: 0.42 }, { s: 600, q: 0.30 } ]
        : [ { s: 1600, q: 0.88 } ];

      let finalDoc = null;
      let finalKb = 0;
      for (const att of attempts) {
        const compressed = [];
        for (const p of pagesToUse) compressed.push(await compressDataUrl(p, att.s, att.q));
        const first = compressed[0];
        const initOpts = pageMode === 'letter'
          ? { unit: 'mm', format: 'letter', orientation: 'portrait' }
          : pageMode === 'fit'
            ? { unit: 'px', format: [first.w, first.h], orientation: first.w > first.h ? 'landscape' : 'portrait' }
            : { unit: 'mm', format: 'a4', orientation: 'portrait' };
        const doc = new jsPDF(initOpts);
        compressed.forEach((pg, i) => {
          if (i > 0) {
            if (pageMode === 'fit') doc.addPage([pg.w, pg.h], pg.w > pg.h ? 'landscape' : 'portrait');
            else doc.addPage();
          }
          if (pageMode === 'fit') {
            doc.addImage(pg.url, 'JPEG', 0, 0, pg.w, pg.h);
          } else {
            const pw = doc.internal.pageSize.getWidth();
            const ph = doc.internal.pageSize.getHeight();
            const pad = 8;
            const sc = Math.min((pw - pad * 2) / pg.w, (ph - pad * 2) / pg.h);
            const dw = pg.w * sc, dh = pg.h * sc;
            doc.addImage(pg.url, 'JPEG', (pw - dw) / 2, (ph - dh) / 2, dw, dh);
          }
        });
        const blob = doc.output('blob');
        finalKb = blob.size / 1024;
        finalDoc = doc;
        if (!targetKb || finalKb <= targetKb) break;
      }
      finalDoc.save('parikshakit-document.pdf');
      pdfStatus.textContent = `PDF saved (${finalKb.toFixed(1)} KB)${targetKb && finalKb > targetKb ? ' — minimum reached' : ''}.`;
      showToast(`PDF downloaded (${finalKb.toFixed(1)} KB)!`, 'ok');
    } catch (e) {
      pdfStatus.textContent = 'Check internet connection to load PDF engine.';
      showToast('PDF engine load failed (check internet)', 'warn');
    }
  });

  // ---- SUB-TOOL 3: ID CARD PRINT FORMATTER (v25: Front ✓/✕ -> Back ✓/✕ -> Final Sheet) ----
  const idFrontInput = document.getElementById('idFrontInput');
  const idBackInput = document.getElementById('idBackInput');
  const idStepFrontBox = document.getElementById('idStepFrontBox');
  const idStepBackBox = document.getElementById('idStepBackBox');
  const idControlsWrap = document.getElementById('idControlsWrap');
  const idFrontActionPair = document.getElementById('idFrontActionPair');
  const idBackActionPair = document.getElementById('idBackActionPair');
  const idFrontReEditBtn = document.getElementById('idFrontReEditBtn');
  const idBackReEditBtn = document.getElementById('idBackReEditBtn');
  const idChipFront = document.getElementById('idChipFront');
  const idChipBack = document.getElementById('idChipBack');
  const idChipSheet = document.getElementById('idChipSheet');
  const idPreviewTitle = document.getElementById('idPreviewTitle');
  const idPaperSelect = document.getElementById('idPaperSelect');
  const idLayoutSelect = document.getElementById('idLayoutSelect');
  const idCropCanvas = document.getElementById('idCropCanvas');
  const idCardCanvas = document.getElementById('idCardCanvas');
  const idDownloadBtn = document.getElementById('idDownloadBtn');
  const idPrintBtn = document.getElementById('idPrintBtn');
  const idOutputChip = document.getElementById('idOutputChip');

  let idFrontRaw = null, idBackRaw = null;
  let idFrontImg = null, idBackImg = null;
  let idFrontCorners = [], idBackCorners = [];
  let idActiveSide = null; // 'front' | 'back' | null
  let idDragIdx = -1;
  drawPlaceholder(idCardCanvas, 'ID Card Print Sheet', 'Upload Front side to crop & straighten');

  function getActiveIdRaw() { return idActiveSide === 'front' ? idFrontRaw : idActiveSide === 'back' ? idBackRaw : null; }
  function getActiveIdCorners() { return idActiveSide === 'front' ? idFrontCorners : idBackCorners; }

  function drawIdCropOverlay() {
    const img = getActiveIdRaw();
    const corners = getActiveIdCorners();
    if (!img || !idCropCanvas || !corners || corners.length !== 4) return;
    idCardCanvas.hidden = true;
    idCropCanvas.hidden = false;
    const maxW = 540;
    const sc = Math.min(1, maxW / img.naturalWidth);
    const dw = Math.round(img.naturalWidth * sc);
    const dh = Math.round(img.naturalHeight * sc);
    idCropCanvas.width = dw;
    idCropCanvas.height = dh;
    const ctx = idCropCanvas.getContext('2d');
    ctx.drawImage(img, 0, 0, dw, dh);

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.beginPath();
    ctx.rect(0, 0, dw, dh);
    const pts = corners.map(c => ({ x: c.x * dw, y: c.y * dh }));
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fill('evenodd');
    ctx.restore();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.stroke();

    pts.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = idDragIdx === i ? '#059669' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#059669';
      ctx.stroke();
    });
    idPreviewTitle.textContent = idActiveSide === 'front' ? 'Drag 4 corners on Front Side' : 'Drag 4 corners on Back Side';
    idOutputChip.textContent = 'Adjust corners then tap ✓ Done';
  }

  function warpIdCardToImage(img, corners, cb) {
    // Downscale huge phone camera photos first so mobile browser stays fast
    const maxIn = 1400;
    const scaleIn = Math.min(1, maxIn / Math.max(img.naturalWidth, img.naturalHeight));
    const iw = Math.max(200, Math.round(img.naturalWidth * scaleIn));
    const ih = Math.max(200, Math.round(img.naturalHeight * scaleIn));
    const sCanvas = document.createElement('canvas');
    sCanvas.width = iw; sCanvas.height = ih;
    const sctx = sCanvas.getContext('2d');
    sctx.drawImage(img, 0, 0, iw, ih);
    const srcData = sctx.getImageData(0, 0, iw, ih).data;

    const outW = 1012; // Exact CR80 aspect (85.6 x 54 mm)
    const outH = 638;
    const srcPts = corners.map(c => ({ x: c.x * iw, y: c.y * ih }));
    const dstPts = [
      { x: 0, y: 0 }, { x: outW - 1, y: 0 },
      { x: outW - 1, y: outH - 1 }, { x: 0, y: outH - 1 }
    ];
    const H = computeHomography(srcPts, dstPts);

    const outC = document.createElement('canvas');
    outC.width = outW; outC.height = outH;
    const octx = outC.getContext('2d');
    const outImg = octx.createImageData(outW, outH);
    const dst = outImg.data;
    for (let y = 0; y < outH; y++) {
      for (let x = 0; x < outW; x++) {
        const denom = H[6] * x + H[7] * y + 1;
        const sx = Math.round((H[0] * x + H[1] * y + H[2]) / denom);
        const sy = Math.round((H[3] * x + H[4] * y + H[5]) / denom);
        const di = (y * outW + x) * 4;
        if (sx >= 0 && sx < iw && sy >= 0 && sy < ih) {
          const si = (sy * iw + sx) * 4;
          dst[di] = srcData[si]; dst[di + 1] = srcData[si + 1]; dst[di + 2] = srcData[si + 2]; dst[di + 3] = 255;
        } else {
          dst[di] = dst[di + 1] = dst[di + 2] = 255; dst[di + 3] = 255;
        }
      }
    }
    octx.putImageData(outImg, 0, 0);
    const im = new Image();
    im.onload = () => cb(im);
    im.src = outC.toDataURL('image/jpeg', 0.93);
  }

  function getIdPtr(e) {
    const r = idCropCanvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(0.01, Math.min(0.99, (cx - r.left) / r.width)),
      y: Math.max(0.01, Math.min(0.99, (cy - r.top) / r.height))
    };
  }
  function onIdDown(e) {
    if (!idActiveSide || idCropCanvas.hidden) return;
    const pt = getIdPtr(e);
    const corners = getActiveIdCorners();
    let best = -1, bestD = 0.14;
    corners.forEach((c, i) => {
      const d = Math.hypot(c.x - pt.x, c.y - pt.y);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== -1) { idDragIdx = best; e.preventDefault(); drawIdCropOverlay(); }
  }
  function onIdMove(e) {
    if (idDragIdx === -1) return;
    e.preventDefault();
    getActiveIdCorners()[idDragIdx] = getIdPtr(e);
    drawIdCropOverlay();
  }
  function onIdUp() {
    if (idDragIdx !== -1) { idDragIdx = -1; drawIdCropOverlay(); }
  }
  if (idCropCanvas) {
    idCropCanvas.addEventListener('mousedown', onIdDown);
    window.addEventListener('mousemove', onIdMove);
    window.addEventListener('mouseup', onIdUp);
    idCropCanvas.addEventListener('touchstart', onIdDown, { passive: false });
    window.addEventListener('touchmove', onIdMove, { passive: false });
    window.addEventListener('touchend', onIdUp);
  }

  function renderIdCardSheet() {
    if (!idFrontImg && !idBackImg) return;
    idCropCanvas.hidden = true;
    idCardCanvas.hidden = false;
    idControlsWrap.hidden = false;
    idChipSheet.className = 'id-step-chip done';
    idPreviewTitle.textContent = 'Final ID Card Print Preview';

    const is4x6 = idPaperSelect.value === '4x6';
    const wMm = is4x6 ? 152.4 : 210;
    const hMm = is4x6 ? 101.6 : 297;
    const dpi = 150;
    const mm = dpi / 25.4;
    const cw = Math.round(wMm * mm);
    const ch = Math.round(hMm * mm);
    idCardCanvas.width = cw;
    idCardCanvas.height = ch;
    const ctx = idCardCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);

    const cardW = Math.round(85.6 * mm);
    const cardH = Math.round(54.0 * mm);
    const gap = Math.round(8 * mm);
    const stack = idLayoutSelect.value === 'stack' && !is4x6;

    const drawCard = (img, x, y, label) => {
      if (img) ctx.drawImage(img, x, y, cardW, cardH);
      else {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x, y, cardW, cardH);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + cardW / 2, y + cardH / 2);
      }
      ctx.save();
      ctx.strokeStyle = '#64748b';
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, cardW, cardH);
      ctx.restore();
    };

    if (stack) {
      const sx = Math.round((cw - cardW) / 2);
      const sy = Math.round(28 * mm);
      drawCard(idFrontImg, sx, sy, 'Front Side');
      drawCard(idBackImg, sx, sy + cardH + gap, 'Back Side');
    } else {
      const maxPairW = Math.min(cardW * 2 + gap, cw - Math.round(8 * mm));
      const actualW = Math.floor((maxPairW - gap) / 2);
      const actualH = Math.round(actualW * (54 / 85.6));
      const sx = Math.round((cw - (actualW * 2 + gap)) / 2);
      const sy = Math.round((ch - actualH) / (is4x6 ? 2 : 5));
      drawCard(idFrontImg, sx, sy, 'Front Side');
      drawCard(idBackImg, sx + actualW + gap, sy, 'Back Side');
    }

    idOutputChip.textContent = `${is4x6 ? '4×6 in' : 'A4'} · 85.6×54 mm`;
    idDownloadBtn.disabled = false;
    idPrintBtn.disabled = false;
  }

  // Front Upload -> Show Front Crop Overlay with ✓ / ✕
  idFrontInput.addEventListener('change', () => {
    const f = idFrontInput.files && idFrontInput.files[0];
    if (!f) return;
    loadImageFromFile(f, img => {
      idFrontRaw = img;
      idFrontCorners = autoDetectDocCorners(img);
      idActiveSide = 'front';
      document.getElementById('idFrontEmpty').hidden = true;
      document.getElementById('idFrontFilled').hidden = false;
      document.getElementById('idFrontName').textContent = f.name;
      document.getElementById('idFrontMeta').textContent = 'Drag 4 dots & tap ✓ Done';
      idFrontActionPair.hidden = false;
      idFrontReEditBtn.hidden = true;
      idChipFront.className = 'id-step-chip active';
      drawIdCropOverlay();
    });
  });

  document.getElementById('idFrontCrossBtn').addEventListener('click', () => {
    idFrontRaw = null; idFrontImg = null; idFrontInput.value = '';
    document.getElementById('idFrontEmpty').hidden = false;
    document.getElementById('idFrontFilled').hidden = true;
    idFrontActionPair.hidden = true;
    idFrontReEditBtn.hidden = true;
    idCropCanvas.hidden = true; idCardCanvas.hidden = false;
    idChipFront.className = 'id-step-chip active';
    idActiveSide = null;
    drawPlaceholder(idCardCanvas, 'ID Card Print Sheet', 'Upload Front side to crop & straighten');
  });

  document.getElementById('idFrontTickBtn').addEventListener('click', () => {
    if (!idFrontRaw) return;
    idFrontActionPair.hidden = true;
    idFrontReEditBtn.hidden = false;
    idChipFront.className = 'id-step-chip processing';
    idChipFront.textContent = '1. Front ⏳';
    document.getElementById('idFrontMeta').textContent = 'Straightening in background...';
    // Immediately unlock Back Side upload so user doesn't wait!
    idStepBackBox.hidden = false;
    idChipBack.className = 'id-step-chip active';
    if (!idBackRaw) {
      idCropCanvas.hidden = true;
      idCardCanvas.hidden = false;
      idActiveSide = null;
      idPreviewTitle.textContent = 'Front processing — upload Back Side';
    }
    const rawRef = idFrontRaw, corRef = idFrontCorners.slice();
    setTimeout(() => {
      warpIdCardToImage(rawRef, corRef, warped => {
        idFrontImg = warped;
        idChipFront.className = 'id-step-chip done';
        idChipFront.textContent = '1. Front ✓';
        document.getElementById('idFrontMeta').textContent = 'Ready ✓';
        showToast('Front side straightened ✓', 'ok');
        if (idBackImg || !idActiveSide) renderIdCardSheet();
      });
    }, 30);
  });

  idFrontReEditBtn.addEventListener('click', () => {
    if (!idFrontRaw) return;
    idActiveSide = 'front';
    idFrontActionPair.hidden = false;
    drawIdCropOverlay();
  });

  // Back Upload -> Show Back Crop Overlay with ✓ / ✕
  idBackInput.addEventListener('change', () => {
    const f = idBackInput.files && idBackInput.files[0];
    if (!f) return;
    loadImageFromFile(f, img => {
      idBackRaw = img;
      idBackCorners = autoDetectDocCorners(img);
      idActiveSide = 'back';
      document.getElementById('idBackEmpty').hidden = true;
      document.getElementById('idBackFilled').hidden = false;
      document.getElementById('idBackName').textContent = f.name;
      document.getElementById('idBackMeta').textContent = 'Drag 4 dots & tap ✓ Done';
      idBackActionPair.hidden = false;
      idBackReEditBtn.hidden = true;
      idChipBack.className = 'id-step-chip active';
      drawIdCropOverlay();
    });
  });

  document.getElementById('idBackCrossBtn').addEventListener('click', () => {
    idBackRaw = null; idBackImg = null; idBackInput.value = '';
    document.getElementById('idBackEmpty').hidden = false;
    document.getElementById('idBackFilled').hidden = true;
    idBackActionPair.hidden = true;
    idBackReEditBtn.hidden = true;
    idCropCanvas.hidden = true; idCardCanvas.hidden = false;
    idChipBack.className = 'id-step-chip active';
    idActiveSide = null;
    if (idFrontImg) renderIdCardSheet();
  });

  document.getElementById('idBackTickBtn').addEventListener('click', () => {
    if (!idBackRaw) return;
    idBackActionPair.hidden = true;
    idBackReEditBtn.hidden = false;
    idChipBack.className = 'id-step-chip processing';
    idChipBack.textContent = '2. Back ⏳';
    document.getElementById('idBackMeta').textContent = 'Straightening...';
    idActiveSide = null;
    const rawRef = idBackRaw, corRef = idBackCorners.slice();
    setTimeout(() => {
      warpIdCardToImage(rawRef, corRef, warped => {
        idBackImg = warped;
        idChipBack.className = 'id-step-chip done';
        idChipBack.textContent = '2. Back ✓';
        document.getElementById('idBackMeta').textContent = 'Ready ✓';
        showToast('Both sides ready to print ✓', 'ok');
        renderIdCardSheet();
      });
    }, 30);
  });

  idBackReEditBtn.addEventListener('click', () => {
    if (!idBackRaw) return;
    idActiveSide = 'back';
    idBackActionPair.hidden = false;
    drawIdCropOverlay();
  });

  // Connect Doc Scanner "Use as ID Front/Back" seamlessly
  scanToIdFrontBtn.addEventListener('click', () => {
    if (!scanWarpedBase) return;
    const im = new Image();
    im.onload = () => {
      idFrontRaw = im; idFrontImg = im;
      idFrontCorners = [{x:0.01,y:0.01},{x:0.99,y:0.01},{x:0.99,y:0.99},{x:0.01,y:0.99}];
      document.getElementById('idFrontEmpty').hidden = true;
      document.getElementById('idFrontFilled').hidden = false;
      document.getElementById('idFrontName').textContent = 'From Doc Scanner';
      document.getElementById('idFrontMeta').textContent = 'Ready ✓';
      idFrontReEditBtn.hidden = false;
      idStepBackBox.hidden = false;
      idChipFront.className = 'id-step-chip done'; idChipFront.textContent = '1. Front ✓';
      switchMoreTool('idcard');
      renderIdCardSheet();
      showToast('Added as ID Card Front!', 'ok');
    };
    im.src = scanOutCanvas.toDataURL('image/jpeg', 0.92);
  });
  scanToIdBackBtn.addEventListener('click', () => {
    if (!scanWarpedBase) return;
    const im = new Image();
    im.onload = () => {
      idBackRaw = im; idBackImg = im;
      idBackCorners = [{x:0.01,y:0.01},{x:0.99,y:0.01},{x:0.99,y:0.99},{x:0.01,y:0.99}];
      idStepBackBox.hidden = false;
      document.getElementById('idBackEmpty').hidden = true;
      document.getElementById('idBackFilled').hidden = false;
      document.getElementById('idBackName').textContent = 'From Doc Scanner';
      document.getElementById('idBackMeta').textContent = 'Ready ✓';
      idBackReEditBtn.hidden = false;
      idChipBack.className = 'id-step-chip done'; idChipBack.textContent = '2. Back ✓';
      switchMoreTool('idcard');
      renderIdCardSheet();
      showToast('Added as ID Card Back!', 'ok');
    };
    im.src = scanOutCanvas.toDataURL('image/jpeg', 0.92);
  });

  idPaperSelect.addEventListener('change', renderIdCardSheet);
  idLayoutSelect.addEventListener('change', renderIdCardSheet);
  idDownloadBtn.addEventListener('click', () => {
    idCardCanvas.toBlob(b => b && downloadBlob(b, 'parikshakit-idcard-sheet.jpg'), 'image/jpeg', 0.94);
  });
  idPrintBtn.addEventListener('click', () => {
    const is4x6 = idPaperSelect.value === '4x6';
    let st = document.getElementById('pkDynamicPageStyle');
    if (!st) { st = document.createElement('style'); st.id = 'pkDynamicPageStyle'; document.head.appendChild(st); }
    st.textContent = is4x6
      ? '@media print { @page { size: 152.4mm 101.6mm; margin: 0mm; } }'
      : '@media print { @page { size: A4 portrait; margin: 0mm; } }';
    document.body.classList.remove('printing-a4', 'printing-cv');
    document.body.classList.add('printing-id');
    setTimeout(() => {
      window.print();
      setTimeout(() => document.body.classList.remove('printing-id'), 600);
    }, 60);
  });

  // Activate custom dropdowns across the entire app
  // ---- v23: RELIABLE STUDIO SECTION PILL TOGGLE HANDLER ----
  function syncSectionToggle(chk) {
    if (!chk) return;
    const id = chk.dataset.secBody;
    const body = id ? document.getElementById(id) : null;
    if (!body) return;
    const isOn = Boolean(chk.checked);
    body.classList.toggle('is-collapsed', !isOn);
    body.hidden = !isOn;
    chk.setAttribute('aria-expanded', isOn ? 'true' : 'false');
  }
  document.addEventListener('change', e => {
    const chk = e.target && e.target.closest && e.target.closest('.sec-toggle-chk');
    if (chk) syncSectionToggle(chk);
  });
  document.querySelectorAll('.sec-toggle-chk').forEach(syncSectionToggle);
  enhanceCustomSelects();

  // ---- PWA Service Worker ----
  const swStatus = document.getElementById('swStatus');
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then(() => { swStatus.textContent = 'Offline Ready'; })
        .catch(() => { swStatus.textContent = 'Online'; });
    });
  }
})();
