// =============================================
// パッとnavi プロモーション画像ジェネレーター
// =============================================

(function () {
  'use strict';

  // --- Color Themes ---
  const THEMES = {
    cyan:  { main: '#00A7D0', sub: '#4FB5D6', dark: '#007A9A' },
    gold:  { main: '#F1B530', sub: '#F8C64F', dark: '#C48E10' },
    pink:  { main: '#E4588E', sub: '#F08BAE', dark: '#B83066' },
    green: { main: '#60A331', sub: '#8BC34A', dark: '#3E7A10' },
    dark:  { main: '#2B2D2F', sub: '#4A4A4A', dark: '#111213' },
    white: { main: '#FFFFFF', sub: '#F0F0F0', dark: '#D0D0D0' },
  };

  // --- State ---
  const state = {
    image: null,
    imageOffsetY: 0,
    bgStyle: 'none',
    badge: 'none',
    badgePos: 'top-left',
    badgeShape: 'ribbon',
    heading: '',
    subtext: '',
    textPos: 'center',
    textStyle: 'shadow',
    fontSize: 56,
    theme: 'cyan',
    textColor: '#FFFFFF',
    decos: { sparkle: false, dots: false, lines: false, confetti: false },
    filter: 'none',
    brightness: 0,
  };

  // --- DOM ---
  const canvas = document.getElementById('preview-canvas');
  const ctx = canvas.getContext('2d');
  const uploadOverlay = document.getElementById('upload-overlay');
  const imageInput = document.getElementById('image-input');
  const btnReupload = document.getElementById('btn-reupload');
  const btnDownload = document.getElementById('btn-download');
  const btnHelp = document.getElementById('btn-help');
  const helpModal = document.getElementById('help-modal');
  const modalClose = document.getElementById('modal-close');
  const toast = document.getElementById('toast');

  const W = 1080, H = 1920;

  // --- Init ---
  function init() {
    drawEmpty();
    bindUpload();
    bindTabs();
    bindBgStyle();
    bindBadge();
    bindText();
    bindColor();
    bindDeco();
    bindActions();
  }

  // --- Draw Empty Canvas ---
  function drawEmpty() {
    // Subtle gradient background when no image is loaded
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f0f4f8');
    g.addColorStop(0.5, '#e8eef5');
    g.addColorStop(1, '#f5f0fa');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // --- Image Upload ---
  function bindUpload() {
    uploadOverlay.addEventListener('click', () => imageInput.click());
    imageInput.addEventListener('change', e => { if (e.target.files[0]) loadImage(e.target.files[0]); });

    uploadOverlay.addEventListener('dragover', e => { e.preventDefault(); uploadOverlay.classList.add('drag-over'); });
    uploadOverlay.addEventListener('dragleave', () => uploadOverlay.classList.remove('drag-over'));
    uploadOverlay.addEventListener('drop', e => {
      e.preventDefault();
      uploadOverlay.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) loadImage(file);
    });
  }

  function loadImage(file) {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        state.image = img;
        state.imageOffsetY = 0;
        uploadOverlay.classList.add('hidden');
        btnReupload.disabled = false;
        btnDownload.disabled = false;
        render();
        showToast('画像を読み込みました');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // --- Tabs ---
  function bindTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
      });
    });
  }

  // --- Background Style ---
  function bindBgStyle() {
    bindSelection('#bg-style-grid', '.style-card', 'style', v => { state.bgStyle = v; render(); });
  }

  // --- Badge ---
  function bindBadge() {
    bindSelection('#badge-grid', '.badge-btn', 'badge', v => { state.badge = v; render(); });
    bindSelection('#badge-position-grid', '.pos-btn', 'pos', v => { state.badgePos = v; render(); });
    bindSelection('#badge-shape-grid', '.pos-btn', 'shape', v => { state.badgeShape = v; render(); });
  }

  // --- Text ---
  function bindText() {
    const headingInput = document.getElementById('heading-input');
    const subtextInput = document.getElementById('subtext-input');
    const headingCount = document.getElementById('heading-count');
    const subtextCount = document.getElementById('subtext-count');
    const fontSlider = document.getElementById('font-size-slider');
    const fontValue = document.getElementById('font-size-value');

    headingInput.addEventListener('input', () => {
      state.heading = headingInput.value;
      headingCount.textContent = headingInput.value.length;
      render();
    });
    subtextInput.addEventListener('input', () => {
      state.subtext = subtextInput.value;
      subtextCount.textContent = subtextInput.value.length;
      render();
    });
    fontSlider.addEventListener('input', () => {
      state.fontSize = parseInt(fontSlider.value);
      fontValue.textContent = fontSlider.value + 'px';
      render();
    });
    bindSelection('#text-position-grid', '.pos-btn', 'textpos', v => { state.textPos = v; render(); });
    bindSelection('#text-style-grid', '.pos-btn', 'textstyle', v => { state.textStyle = v; render(); });
  }

  // --- Color ---
  function bindColor() {
    bindSelection('#color-grid', '.color-card', 'theme', v => { state.theme = v; render(); });
    bindSelection('#text-color-grid', '.color-card', 'textcolor', v => { state.textColor = v; render(); });
  }

  // --- Decorations ---
  function bindDeco() {
    document.querySelectorAll('.deco-toggle input').forEach(cb => {
      cb.addEventListener('change', () => { state.decos[cb.dataset.deco] = cb.checked; render(); });
    });
    bindSelection('#filter-grid', '.pos-btn', 'filter', v => { state.filter = v; render(); });
    const bSlider = document.getElementById('brightness-slider');
    const bValue = document.getElementById('brightness-value');
    bSlider.addEventListener('input', () => { state.brightness = parseInt(bSlider.value); bValue.textContent = bSlider.value; render(); });
  }

  // --- Actions ---
  function bindActions() {
    btnReupload.addEventListener('click', () => { imageInput.value = ''; imageInput.click(); });
    btnDownload.addEventListener('click', downloadImage);
    btnHelp.addEventListener('click', () => helpModal.classList.add('active'));
    modalClose.addEventListener('click', () => helpModal.classList.remove('active'));
    helpModal.addEventListener('click', e => { if (e.target === helpModal) helpModal.classList.remove('active'); });
  }

  // --- Selection Helper ---
  function bindSelection(containerSel, btnSel, dataAttr, callback) {
    const container = document.querySelector(containerSel);
    if (!container) return;
    container.querySelectorAll(btnSel).forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll(btnSel).forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        callback(btn.dataset[dataAttr]);
      });
    });
  }

  // ==============================
  // RENDER
  // ==============================
  function render() {
    if (!state.image) { drawEmpty(); return; }
    ctx.clearRect(0, 0, W, H);
    const theme = THEMES[state.theme];

    // 1. Draw background & image based on style
    drawBackground(theme);

    // 2. Apply filter & brightness
    applyFilter();

    // 3. Draw decorations
    if (state.decos.dots) drawDots(theme);
    if (state.decos.lines) drawLines(theme);
    if (state.decos.confetti) drawConfetti(theme);
    if (state.decos.sparkle) drawSparkles();

    // 4. Draw badge
    if (state.badge !== 'none') drawBadge(theme);

    // 5. Draw text
    if (state.heading || state.subtext) drawText(theme);
  }

  // --- Background Styles ---
  function drawBackground(theme) {
    const img = state.image;
    switch (state.bgStyle) {
      case 'none':
        drawCover(img, 0, 0, W, H);
        break;
      case 'gradient':
        drawCover(img, 0, 0, W, H);
        drawGradientOverlay(theme);
        break;
      case 'frame-white':
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);
        drawCover(img, 60, 60, W - 120, H - 120);
        break;
      case 'frame-round':
        ctx.fillStyle = theme.main;
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        roundRect(80, 80, W - 160, H - 160, 40);
        ctx.clip();
        drawCover(img, 80, 80, W - 160, H - 160);
        ctx.restore();
        break;
      case 'split':
        drawCover(img, 0, 0, W, H * 0.55);
        ctx.fillStyle = theme.main;
        ctx.fillRect(0, H * 0.55, W, H * 0.45);
        // Curved separator
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, H * 0.55 - 30);
        ctx.quadraticCurveTo(W / 2, H * 0.55 + 40, W, H * 0.55 - 30);
        ctx.lineTo(W, H * 0.55 + 10);
        ctx.quadraticCurveTo(W / 2, H * 0.55 + 80, 0, H * 0.55 + 10);
        ctx.fillStyle = theme.main;
        ctx.fill();
        ctx.restore();
        break;
      case 'blur':
        // Blurred bg
        ctx.save();
        ctx.filter = 'blur(30px) brightness(0.7)';
        drawCover(img, -30, -30, W + 60, H + 60);
        ctx.restore();
        // Clear center
        const pad = 100;
        ctx.save();
        roundRect(pad, H * 0.15, W - pad * 2, H * 0.7, 30);
        ctx.clip();
        drawCover(img, pad, H * 0.15, W - pad * 2, H * 0.7);
        ctx.restore();
        // Border
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 3;
        roundRect(pad, H * 0.15, W - pad * 2, H * 0.7, 30);
        ctx.stroke();
        break;
    }
  }

  function drawGradientOverlay(theme) {
    // Top gradient
    let g = ctx.createLinearGradient(0, 0, 0, H * 0.35);
    g.addColorStop(0, theme.main + 'CC');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H * 0.35);
    // Bottom gradient
    g = ctx.createLinearGradient(0, H * 0.65, 0, H);
    g.addColorStop(0, 'transparent');
    g.addColorStop(1, theme.main + 'DD');
    ctx.fillStyle = g;
    ctx.fillRect(0, H * 0.65, W, H * 0.35);
  }

  // --- Draw image with cover ---
  function drawCover(img, dx, dy, dw, dh) {
    const imgRatio = img.width / img.height;
    const destRatio = dw / dh;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (imgRatio > destRatio) {
      sw = img.height * destRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / destRatio;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy + state.imageOffsetY, sw, sh, dx, dy, dw, dh);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  // --- Filter & Brightness ---
  function applyFilter() {
    if (state.filter === 'none' && state.brightness === 0) return;
    const imageData = ctx.getImageData(0, 0, W, H);
    const d = imageData.data;
    const br = state.brightness * 2.55;
    for (let i = 0; i < d.length; i += 4) {
      let r = d[i], g = d[i + 1], b = d[i + 2];
      // Brightness
      r += br; g += br; b += br;
      // Filters
      if (state.filter === 'warm') { r += 15; b -= 15; }
      else if (state.filter === 'cool') { r -= 10; b += 20; }
      else if (state.filter === 'vivid') {
        const avg = (r + g + b) / 3;
        r = avg + (r - avg) * 1.4;
        g = avg + (g - avg) * 1.4;
        b = avg + (b - avg) * 1.4;
      }
      d[i] = Math.max(0, Math.min(255, r));
      d[i + 1] = Math.max(0, Math.min(255, g));
      d[i + 2] = Math.max(0, Math.min(255, b));
    }
    ctx.putImageData(imageData, 0, 0);
  }

  // --- Badge ---
  function drawBadge(theme) {
    const labels = { new: 'NEW', sale: 'SALE', open: 'OPEN', limited: '期間限定', recommend: 'おすすめ', popular: '人気No.1', first: '初回限定' };
    const label = labels[state.badge] || '';
    if (!label) return;

    const pos = state.badgePos;
    const isJP = /[\u3000-\u9fff]/.test(label);
    const fontSize = isJP ? 38 : 42;

    ctx.save();
    ctx.font = `900 ${fontSize}px "Noto Sans JP", sans-serif`;
    const tw = ctx.measureText(label).width;

    if (state.badgeShape === 'circle') {
      const r = Math.max(tw / 2 + 30, 70);
      let cx, cy;
      if (pos === 'top-left')     { cx = 120; cy = 160; }
      else if (pos === 'top-right')    { cx = W - 120; cy = 160; }
      else if (pos === 'bottom-left')  { cx = 120; cy = H - 160; }
      else                             { cx = W - 120; cy = H - 160; }
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = theme.main;
      ctx.fill();
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = state.theme === 'white' ? '#2B2D2F' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy + 2);
    } else if (state.badgeShape === 'rect') {
      const pw = tw + 60, ph = fontSize + 36;
      let bx, by;
      if (pos === 'top-left')     { bx = 40; by = 100; }
      else if (pos === 'top-right')    { bx = W - pw - 40; by = 100; }
      else if (pos === 'bottom-left')  { bx = 40; by = H - ph - 100; }
      else                             { bx = W - pw - 40; by = H - ph - 100; }
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = 15;
      roundRect(bx, by, pw, ph, 14);
      ctx.fillStyle = theme.main;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = state.theme === 'white' ? '#2B2D2F' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + pw / 2, by + ph / 2 + 2);
    } else {
      // Ribbon
      const rw = tw + 80, rh = fontSize + 40;
      let rx, ry, tail;
      if (pos.includes('left')) { rx = 0; tail = 1; } else { rx = W - rw; tail = -1; }
      if (pos.includes('top')) { ry = 120; } else { ry = H - rh - 120; }
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      if (tail === 1) {
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + rw, ry);
        ctx.lineTo(rx + rw - 24, ry + rh / 2);
        ctx.lineTo(rx + rw, ry + rh);
        ctx.lineTo(rx, ry + rh);
      } else {
        ctx.moveTo(rx + rw, ry);
        ctx.lineTo(rx, ry);
        ctx.lineTo(rx + 24, ry + rh / 2);
        ctx.lineTo(rx, ry + rh);
        ctx.lineTo(rx + rw, ry + rh);
      }
      ctx.closePath();
      ctx.fillStyle = theme.main;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = state.theme === 'white' ? '#2B2D2F' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const textX = tail === 1 ? rx + rw / 2 - 10 : rx + rw / 2 + 10;
      ctx.fillText(label, textX, ry + rh / 2 + 2);
    }
    ctx.restore();
  }

  // --- Text ---
  function drawText(theme) {
    ctx.save();
    const fs = state.fontSize;
    const subFs = Math.round(fs * 0.55);
    let y;
    if (state.textPos === 'top') y = 260;
    else if (state.textPos === 'bottom') y = H - 350;
    else y = H / 2 - 30;

    // Band background
    if (state.textStyle === 'band') {
      const totalH = (state.heading ? fs + 20 : 0) + (state.subtext ? subFs + 20 : 0) + 60;
      const bandY = y - totalH / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, bandY, W, totalH);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = state.textColor;

    if (state.heading) {
      ctx.font = `900 ${fs}px "Noto Sans JP", sans-serif`;
      if (state.textStyle === 'shadow') {
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;
      } else if (state.textStyle === 'outline') {
        ctx.strokeStyle = state.textColor === '#FFFFFF' ? '#000000' : '#FFFFFF';
        ctx.lineWidth = 8;
        ctx.lineJoin = 'round';
        ctx.strokeText(state.heading, W / 2, y);
        ctx.shadowBlur = 0;
      }
      ctx.fillText(state.heading, W / 2, y);
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }

    if (state.subtext) {
      const subY = y + fs * 0.8 + 10;
      ctx.font = `600 ${subFs}px "Noto Sans JP", sans-serif`;
      if (state.textStyle === 'shadow') {
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 10;
      } else if (state.textStyle === 'outline') {
        ctx.strokeStyle = state.textColor === '#FFFFFF' ? '#000000' : '#FFFFFF';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.strokeText(state.subtext, W / 2, subY);
      }
      ctx.fillText(state.subtext, W / 2, subY);
    }
    ctx.restore();
  }

  // --- Decorations ---
  function drawSparkles() {
    ctx.save();
    const count = 20;
    const seed = 42;
    for (let i = 0; i < count; i++) {
      const x = seededRandom(seed + i * 7) * W;
      const y = seededRandom(seed + i * 13) * H;
      const size = 8 + seededRandom(seed + i * 3) * 20;
      const alpha = 0.5 + seededRandom(seed + i * 11) * 0.5;
      drawStar(x, y, size, alpha);
    }
    ctx.restore();
  }

  function drawStar(cx, cy, size, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = size;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * size, cy + Math.sin(angle) * size);
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDots(theme) {
    ctx.save();
    ctx.globalAlpha = 0.15;
    const spacing = 60;
    for (let x = 0; x < W; x += spacing) {
      for (let y = 0; y < H; y += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fillStyle = theme.main;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawLines(theme) {
    ctx.save();
    ctx.strokeStyle = theme.main;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 3;
    // Top decorative lines
    for (let i = 0; i < 3; i++) {
      const y = 50 + i * 12;
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(300, y);
      ctx.stroke();
    }
    // Bottom decorative lines
    for (let i = 0; i < 3; i++) {
      const y = H - 50 - i * 12;
      ctx.beginPath();
      ctx.moveTo(W - 60, y);
      ctx.lineTo(W - 300, y);
      ctx.stroke();
    }
    // Corner accents
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.3;
    // Top-left
    ctx.beginPath(); ctx.moveTo(40, 100); ctx.lineTo(40, 40); ctx.lineTo(100, 40); ctx.stroke();
    // Top-right
    ctx.beginPath(); ctx.moveTo(W - 40, 100); ctx.lineTo(W - 40, 40); ctx.lineTo(W - 100, 40); ctx.stroke();
    // Bottom-left
    ctx.beginPath(); ctx.moveTo(40, H - 100); ctx.lineTo(40, H - 40); ctx.lineTo(100, H - 40); ctx.stroke();
    // Bottom-right
    ctx.beginPath(); ctx.moveTo(W - 40, H - 100); ctx.lineTo(W - 40, H - 40); ctx.lineTo(W - 100, H - 40); ctx.stroke();
    ctx.restore();
  }

  function drawConfetti(theme) {
    ctx.save();
    const colors = [theme.main, theme.sub, '#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF'];
    const seed = 99;
    for (let i = 0; i < 40; i++) {
      const x = seededRandom(seed + i * 5) * W;
      const y = seededRandom(seed + i * 9) * H;
      const w = 8 + seededRandom(seed + i * 2) * 16;
      const h = 4 + seededRandom(seed + i * 6) * 10;
      const rot = seededRandom(seed + i * 4) * Math.PI * 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = 0.6 + seededRandom(seed + i) * 0.4;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
    ctx.restore();
  }

  // --- Seeded Random ---
  function seededRandom(seed) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  // --- Download ---
  function downloadImage() {
    if (!state.image) return;
    const now = new Date();
    const ts = now.getFullYear().toString() +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0') + '_' +
      String(now.getHours()).padStart(2, '0') +
      String(now.getMinutes()).padStart(2, '0') +
      String(now.getSeconds()).padStart(2, '0');
    const link = document.createElement('a');
    link.download = `promo_${ts}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('画像をダウンロードしました');
  }

  // --- Toast ---
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }

  // --- Start ---
  init();
})();
