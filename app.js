// ParikshaKit — Studio-grade client-side exam media engine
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
  drawPlaceholder(studioCanvas, 'No image selected', 'Upload a photo or signature on the left');

  const presets = {
    ssc_photo: [200, 230, 78],
    ssc_sign: [140, 60, 72],
    upsc_photo: [350, 350, 88],
    passport: [413, 531, 90],
    police_photo: [300, 360, 85]
  };

  function renderStudio() {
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
    const q = Math.min(1, Math.max(0.1, parseInt(qualityRange.value, 10) / 100));
    studioCanvas.toBlob(blob => {
      if (blob) {
        const kb = (blob.size / 1024).toFixed(1);
        studioOutputChip.textContent = `${w} × ${h} px · ${kb} KB`;
        studioMeta.textContent = `Ready to download (${kb} KB). Adjust quality slider to hit exact KB limit.`;
      }
    }, mime, q);
  }

  bindDropzone(studioDropzone, studioFile, file => {
    loadImageFromFile(file, (img, f) => {
      studioImg = img;
      studioDropzone.classList.add('has-file');
      studioDzEmpty.hidden = true;
      studioDzFilled.hidden = false;
      studioFileName.textContent = f.name;
      studioFileMeta.textContent = `${img.naturalWidth} × ${img.naturalHeight} px · ${(f.size / 1024).toFixed(0)} KB`;
      renderStudio();
    }, msg => { studioMeta.textContent = msg; });
  });

  presetSelect.addEventListener('change', () => {
    const p = presets[presetSelect.value];
    if (p) {
      outWidth.value = p[0];
      outHeight.value = p[1];
      qualityRange.value = p[2];
      qualityVal.textContent = p[2] + '%';
      renderStudio();
    }
  });

  [formatSelect, outWidth, outHeight, signWhitener, addBorder, stampName, stampDop].forEach(el => {
    el.addEventListener('input', renderStudio);
    el.addEventListener('change', renderStudio);
  });

  qualityRange.addEventListener('input', () => {
    qualityVal.textContent = qualityRange.value + '%';
    renderStudio();
  });

  brightRange.addEventListener('input', () => {
    brightVal.textContent = brightRange.value + '%';
    renderStudio();
  });

  downloadStudioBtn.addEventListener('click', () => {
    if (!studioImg) return;
    const mime = formatSelect.value;
    const q = Math.min(1, Math.max(0.1, parseInt(qualityRange.value, 10) / 100));
    studioCanvas.toBlob(blob => {
      if (!blob) return;
      const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
      downloadBlob(blob, `parikshakit-${outWidth.value}x${outHeight.value}.${ext}`);
    }, mime, q);
  });

  resetStudioBtn.addEventListener('click', () => {
    studioImg = null;
    studioFile.value = '';
    studioDropzone.classList.remove('has-file');
    studioDzEmpty.hidden = false;
    studioDzFilled.hidden = true;
    presetSelect.value = 'custom';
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
    studioMeta.textContent = 'Upload a photo or signature to begin.';
    downloadStudioBtn.disabled = true;
  });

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
