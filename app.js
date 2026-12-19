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
  const qualityVal = document.getElementById('qualityVal');
  const brightVal = document.getElementById('brightVal');
  const signWhitener = document.getElementById('signWhitener');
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

  function renderStudio(autoFit = false) {
    if (!studioImg) return;
    const w = Math.min(4000, Math.max(32, parseInt(outWidth.value, 10) || 350));
    const h = Math.min(4000, Math.max(32, parseInt(outHeight.value, 10) || 450));
    studioCanvas.width = w;
    studioCanvas.height = h;
    const ctx = studioCanvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const filters = [`brightness(${brightRange.value}%)`];
    if (signWhitener.checked) filters.push('contrast(190%) grayscale(100%)');
    ctx.filter = filters.join(' ');
    ctx.drawImage(studioImg, 0, 0, w, h);
    ctx.filter = 'none';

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
      studioOutputChip.textContent = `${w} × ${h} px · ${kbText} KB`;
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

    if (autoFit && preset) {
      encodeWithinPreset(studioCanvas, mime, q, preset, finish);
    } else {
      studioCanvas.toBlob(blob => finish(blob, q), mime, q);
    }
  }

  bindDropzone(studioDropzone, studioFile, file => {
    loadImageFromFile(file, (img, f) => {
      studioImg = img;
      studioDropzone.classList.add('has-file');
      studioDzEmpty.hidden = true;
      studioDzFilled.hidden = false;
      studioFileName.textContent = f.name;
      studioFileMeta.textContent = `${img.naturalWidth} × ${img.naturalHeight} px · ${(f.size / 1024).toFixed(0)} KB`;
      renderStudio(true);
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

  brightRange.addEventListener('input', () => {
    brightVal.textContent = brightRange.value + '%';
    renderStudio(false);
  });

  downloadStudioBtn.addEventListener('click', () => {
    if (!studioImg) return;
    const mime = formatSelect.value;
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const prefix = presetSelect.value !== 'custom' ? presetSelect.value : 'parikshakit';
    const filename = `${prefix}-${outWidth.value}x${outHeight.value}.${ext}`;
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
    outWidth.value = 350;
    outHeight.value = 450;
    qualityRange.value = 85;
    qualityVal.textContent = '85%';
    brightRange.value = 105;
    brightVal.textContent = '105%';
    signWhitener.checked = false;
    addBorder.checked = false;
    stampName.value = '';
    stampDop.value = '';
    studioCanvas.width = 350;
    studioCanvas.height = 450;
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

  // ---- TAB 2: A4 SHEET ----
  const a4Dropzone = document.getElementById('a4Dropzone');
  const a4File = document.getElementById('a4File');
  const a4DzEmpty = document.getElementById('a4DzEmpty');
  const a4DzFilled = document.getElementById('a4DzFilled');
  const a4FileName = document.getElementById('a4FileName');
  const a4FileMeta = document.getElementById('a4FileMeta');
  const a4Copies = document.getElementById('a4Copies');
  const a4Canvas = document.getElementById('a4Canvas');
  const a4Meta = document.getElementById('a4Meta');
  const downloadA4Btn = document.getElementById('downloadA4Btn');

  let a4Img = null;
  drawPlaceholder(a4Canvas, 'A4 Sheet Preview', 'Upload a photo to arrange passport copies');

  function renderA4() {
    if (!a4Img) {
      a4Meta.textContent = 'Please upload a photo first.';
      return;
    }
    const copies = parseInt(a4Copies.value, 10) || 12;
    const cols = copies === 6 ? 2 : copies === 8 ? 2 : copies === 16 ? 4 : 3;
    const rows = Math.ceil(copies / cols);
    const ctx = a4Canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, a4Canvas.width, a4Canvas.height);

    const pad = 28;
    const gap = 16;
    const cellW = (a4Canvas.width - pad * 2 - gap * (cols - 1)) / cols;
    const cellH = (a4Canvas.height - pad * 2 - gap * (rows - 1)) / rows;

    for (let i = 0; i < copies; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = pad + c * (cellW + gap);
      const y = pad + r * (cellH + gap);
      ctx.drawImage(a4Img, x, y, cellW, cellH);
      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, cellW, cellH);
      ctx.restore();
    }
    downloadA4Btn.disabled = false;
    a4Meta.textContent = `A4 sheet ready with ${copies} copies (${cols}×${rows}).`;
  }

  bindDropzone(a4Dropzone, a4File, file => {
    loadImageFromFile(file, (img, f) => {
      a4Img = img;
      a4Dropzone.classList.add('has-file');
      a4DzEmpty.hidden = true;
      a4DzFilled.hidden = false;
      a4FileName.textContent = f.name;
      a4FileMeta.textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
      renderA4();
    }, msg => { a4Meta.textContent = msg; });
  });

  a4Copies.addEventListener('change', () => { if (a4Img) renderA4(); });
  document.getElementById('generateA4Btn').addEventListener('click', renderA4);
  downloadA4Btn.addEventListener('click', () => {
    a4Canvas.toBlob(blob => blob && downloadBlob(blob, 'parikshakit-a4-sheet.jpg'), 'image/jpeg', 0.92);
  });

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
