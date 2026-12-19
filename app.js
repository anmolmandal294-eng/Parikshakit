// ParikshaKit — Bug-resistant client-side exam media toolkit
(() => {
  'use strict';

  const tabs = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const target = document.getElementById('panel-' + tab.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  function loadImageFromInput(input, onLoad, onError) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      if (onError) onError('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => onError && onError('Could not read the selected file.');
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => onError && onError('Selected image could not be decoded.');
      img.onload = () => onLoad(img, file);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function drawContainPlaceholder(canvas, text) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#64748b';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }

  // ---- TAB 1: STUDIO ----
  const studioFile = document.getElementById('studioFile');
  const presetSelect = document.getElementById('presetSelect');
  const formatSelect = document.getElementById('formatSelect');
  const outWidth = document.getElementById('outWidth');
  const outHeight = document.getElementById('outHeight');
  const qualityRange = document.getElementById('qualityRange');
  const brightRange = document.getElementById('brightRange');
  const qualityVal = document.getElementById('qualityVal');
  const brightVal = document.getElementById('brightVal');
  const stampName = document.getElementById('stampName');
  const stampDop = document.getElementById('stampDop');
  const signWhitener = document.getElementById('signWhitener');
  const addBorder = document.getElementById('addBorder');
  const renderStudioBtn = document.getElementById('renderStudioBtn');
  const downloadStudioBtn = document.getElementById('downloadStudioBtn');
  const resetStudioBtn = document.getElementById('resetStudioBtn');
  const studioCanvas = document.getElementById('studioCanvas');
  const studioMeta = document.getElementById('studioMeta');

  let studioImg = null;
  drawContainPlaceholder(studioCanvas, 'Upload Photo or Signature');

  qualityRange.addEventListener('input', () => { qualityVal.textContent = qualityRange.value; });
  brightRange.addEventListener('input', () => { brightVal.textContent = brightRange.value; });

  const presets = {
    ssc_photo: [200, 230, 78],
    ssc_sign: [140, 60, 72],
    upsc_photo: [350, 350, 88],
    passport: [413, 531, 90],
    police_photo: [300, 360, 85]
  };

  presetSelect.addEventListener('change', () => {
    const p = presets[presetSelect.value];
    if (p) {
      outWidth.value = p[0];
      outHeight.value = p[1];
      qualityRange.value = p[2];
      qualityVal.textContent = String(p[2]);
      if (studioImg) renderStudio();
    }
  });

  studioFile.addEventListener('change', () => {
    loadImageFromInput(
      studioFile,
      (img, file) => {
        studioImg = img;
        renderStudio();
        studioMeta.textContent = `Loaded: ${file.name} (${img.naturalWidth}x${img.naturalHeight}px)`;
      },
      msg => { studioMeta.textContent = msg; }
    );
  });

  function renderStudio() {
    if (!studioImg) {
      studioMeta.textContent = 'Please upload an image first.';
      return;
    }
    const w = Math.min(4000, Math.max(32, parseInt(outWidth.value, 10) || 350));
    const h = Math.min(4000, Math.max(32, parseInt(outHeight.value, 10) || 450));
    outWidth.value = w;
    outHeight.value = h;

    studioCanvas.width = w;
    studioCanvas.height = h;
    const ctx = studioCanvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const filters = [`brightness(${brightRange.value}%)`];
    if (signWhitener.checked) filters.push('contrast(185%) grayscale(100%)');
    ctx.filter = filters.join(' ');
    ctx.drawImage(studioImg, 0, 0, w, h);
    ctx.filter = 'none';

    const nameText = stampName.value.trim();
    const dopText = stampDop.value.trim();
    if (nameText || dopText) {
      const barH = Math.max(20, Math.round(h * 0.14));
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.fillRect(0, h - barH, w, barH);
      ctx.fillStyle = '#0f172a';
      ctx.font = `bold ${Math.max(10, Math.round(barH * 0.42))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = [nameText, dopText].filter(Boolean).join(' | ');
      ctx.fillText(label, w / 2, h - barH / 2, w - 8);
    }

    if (addBorder.checked) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
    }

    downloadStudioBtn.disabled = false;
    const mime = formatSelect.value;
    const q = Math.min(1, Math.max(0.1, parseInt(qualityRange.value, 10) / 100));
    studioCanvas.toBlob(blob => {
      if (blob) {
        studioMeta.textContent = `Ready: ${w}x${h}px · ~${(blob.size / 1024).toFixed(1)} KB`;
      }
    }, mime, q);
  }

  renderStudioBtn.addEventListener('click', renderStudio);

  downloadStudioBtn.addEventListener('click', () => {
    if (!studioImg) return;
    const mime = formatSelect.value;
    const q = Math.min(1, Math.max(0.1, parseInt(qualityRange.value, 10) / 100));
    studioCanvas.toBlob(blob => {
      if (!blob) return;
      const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
      const filename = `parikshakit-${outWidth.value}x${outHeight.value}.${ext}`;
      triggerDownload(blob, filename);
      studioMeta.textContent = `Downloaded ${filename} (${(blob.size / 1024).toFixed(1)} KB)`;
    }, mime, q);
  });

  resetStudioBtn.addEventListener('click', () => {
    studioImg = null;
    studioFile.value = '';
    stampName.value = '';
    stampDop.value = '';
    signWhitener.checked = false;
    addBorder.checked = false;
    presetSelect.value = 'custom';
    outWidth.value = 350;
    outHeight.value = 450;
    qualityRange.value = 85;
    qualityVal.textContent = '85';
    brightRange.value = 105;
    brightVal.textContent = '105';
    studioCanvas.width = 350;
    studioCanvas.height = 450;
    drawContainPlaceholder(studioCanvas, 'Upload Photo or Signature');
    downloadStudioBtn.disabled = true;
    studioMeta.textContent = 'Reset complete. No image loaded.';
  });

  // ---- TAB 2: A4 SHEET ----
  let a4Img = null;
  const a4Canvas = document.getElementById('a4Canvas');
  const a4Meta = document.getElementById('a4Meta');
  const downloadA4Btn = document.getElementById('downloadA4Btn');
  drawContainPlaceholder(a4Canvas, 'A4 Sheet Preview');

  document.getElementById('a4File').addEventListener('change', e => {
    loadImageFromInput(
      e.target,
      (img, file) => {
        a4Img = img;
        a4Meta.textContent = `Loaded: ${file.name}. Tap Generate A4 Sheet.`;
      },
      msg => { a4Meta.textContent = msg; }
    );
  });

  document.getElementById('generateA4Btn').addEventListener('click', () => {
    if (!a4Img) {
      a4Meta.textContent = 'Please upload a photo first.';
      return;
    }
    const copies = parseInt(document.getElementById('a4Copies').value, 10) || 12;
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
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, cellW, cellH);
    }
    downloadA4Btn.disabled = false;
    a4Meta.textContent = `Generated ${copies}-copy A4 sheet (${cols}x${rows}).`;
  });

  downloadA4Btn.addEventListener('click', () => {
    a4Canvas.toBlob(blob => {
      if (blob) triggerDownload(blob, 'parikshakit-a4-sheet.jpg');
    }, 'image/jpeg', 0.92);
  });

  // ---- TAB 3: MERGE ----
  let mergePhotoImg = null;
  let mergeSignImg = null;
  const mergeCanvas = document.getElementById('mergeCanvas');
  const mergeMeta = document.getElementById('mergeMeta');
  const downloadMergeBtn = document.getElementById('downloadMergeBtn');
  drawContainPlaceholder(mergeCanvas, 'Merged Photo + Sign Preview');

  document.getElementById('mergePhoto').addEventListener('change', e => {
    loadImageFromInput(e.target, img => {
      mergePhotoImg = img;
      mergeMeta.textContent = mergeSignImg ? 'Both images ready. Tap Merge Images.' : 'Photo loaded. Now upload Signature.';
    }, msg => { mergeMeta.textContent = msg; });
  });

  document.getElementById('mergeSign').addEventListener('change', e => {
    loadImageFromInput(e.target, img => {
      mergeSignImg = img;
      mergeMeta.textContent = mergePhotoImg ? 'Both images ready. Tap Merge Images.' : 'Signature loaded. Now upload Photo.';
    }, msg => { mergeMeta.textContent = msg; });
  });

  document.getElementById('generateMergeBtn').addEventListener('click', () => {
    if (!mergePhotoImg || !mergeSignImg) {
      mergeMeta.textContent = 'Please upload both Photo and Signature.';
      return;
    }
    const layout = document.getElementById('mergeLayout').value;
    const ctx = mergeCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, mergeCanvas.width, mergeCanvas.height);

    if (layout === 'horizontal') {
      const half = (mergeCanvas.width - 36) / 2;
      ctx.drawImage(mergePhotoImg, 12, 24, half, mergeCanvas.height - 48);
      ctx.drawImage(mergeSignImg, half + 24, 24, half, mergeCanvas.height - 48);
    } else {
      const photoH = Math.round(mergeCanvas.height * 0.72);
      ctx.drawImage(mergePhotoImg, 20, 16, mergeCanvas.width - 40, photoH);
      ctx.drawImage(mergeSignImg, 20, photoH + 28, mergeCanvas.width - 40, mergeCanvas.height - photoH - 44);
    }
    downloadMergeBtn.disabled = false;
    mergeMeta.textContent = 'Merged successfully. Ready to download.';
  });

  downloadMergeBtn.addEventListener('click', () => {
    mergeCanvas.toBlob(blob => {
      if (blob) triggerDownload(blob, 'parikshakit-merged.jpg');
    }, 'image/jpeg', 0.92);
  });

  // ---- TAB 4: AGE CALC ----
  const cutoffInput = document.getElementById('cutoffInput');
  const today = new Date().toISOString().split('T')[0];
  cutoffInput.value = today;

  document.getElementById('calcAgeBtn').addEventListener('click', () => {
    const dobVal = document.getElementById('dobInput').value;
    const cutVal = cutoffInput.value;
    const out = document.getElementById('ageResult');
    if (!dobVal || !cutVal) {
      out.textContent = 'Please select both Date of Birth and Cutoff Date.';
      return;
    }
    const dob = new Date(dobVal + 'T00:00:00');
    const cutoff = new Date(cutVal + 'T00:00:00');
    if (isNaN(dob.getTime()) || isNaN(cutoff.getTime()) || cutoff < dob) {
      out.textContent = 'Invalid dates: Cutoff date must be on or after Date of Birth.';
      return;
    }
    let years = cutoff.getFullYear() - dob.getFullYear();
    let months = cutoff.getMonth() - dob.getMonth();
    let days = cutoff.getDate() - dob.getDate();
    if (days < 0) {
      months -= 1;
      const prevMonthDays = new Date(cutoff.getFullYear(), cutoff.getMonth(), 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    out.textContent = `Exact Age: ${years} years, ${months} months, ${days} days`;
  });

  // ---- PWA SERVICE WORKER ----
  const swStatus = document.getElementById('swStatus');
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then(() => { swStatus.textContent = 'Offline Ready (PWA)'; })
        .catch(() => { swStatus.textContent = 'Online Mode'; });
    });
  }
})();
