/**
 * Free GIF Editor - Smart GIF Studio
 * Interactive Workspace Controller, Live Pre-Apply Preview Engine & 9-Tool Integration
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // DOM Elements
  // ==========================================================================
  // Views
  const uploadView = document.getElementById('uploadView');
  const workspaceView = document.getElementById('workspaceView');
  const dropzone = document.getElementById('dropzone');
  const gifFileInput = document.getElementById('gifFileInput');
  const chooseFileBtn = document.getElementById('chooseFileBtn');

  // Workspace Top Bar
  const currentFileName = document.getElementById('currentFileName');
  const fileDimensionsPill = document.getElementById('fileDimensionsPill');
  const fileSizePill = document.getElementById('fileSizePill');
  const changeGifBtn = document.getElementById('changeGifBtn');

  // Left Column: Live Preview Panel (<Go!> 적용 전 실시간 미리보기)
  const livePreviewCard = document.getElementById('livePreviewCard');
  const livePreviewTitle = document.getElementById('livePreviewTitle');
  const livePreviewBadge = document.getElementById('livePreviewBadge');
  const livePreviewPlayBtn = document.getElementById('livePreviewPlayBtn');
  const livePreviewPlayIcon = document.getElementById('livePreviewPlayIcon');
  const livePreviewLoading = document.getElementById('livePreviewLoading');
  const livePreviewCanvas = document.getElementById('livePreviewCanvas');
  const liveMetaDim = document.getElementById('liveMetaDim');
  const liveMetaFrames = document.getElementById('liveMetaFrames');
  const liveMetaTiming = document.getElementById('liveMetaTiming');
  const liveMetaNote = document.getElementById('liveMetaNote');

  // Left Column: Original GIF Panel
  const originalGifBody = document.getElementById('originalGifBody');
  const toggleOriginalGifBtn = document.getElementById('toggleOriginalGifBtn');
  const activeGifImg = document.getElementById('activeGifImg');
  const stageDownloadBtn = document.getElementById('stageDownloadBtn');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const resetZoomBtn = document.getElementById('resetZoomBtn');

  // Original GIF Info Dashboard
  const valFileSize = document.getElementById('valFileSize');
  const valResolution = document.getElementById('valResolution');
  const valFps = document.getElementById('valFps');
  const valFrameCount = document.getElementById('valFrameCount');
  const valDuration = document.getElementById('valDuration');

  // Left Column: Unified Result Panel
  const resizedGifCard = document.getElementById('resizedGifCard');
  const resizedGifBody = document.getElementById('resizedGifBody');
  const toggleResizedGifBtn = document.getElementById('toggleResizedGifBtn');
  const resultPanelIcon = document.getElementById('resultPanelIcon');
  const resultPanelTitle = document.getElementById('resultPanelTitle');
  const resizedHeaderBadge = document.getElementById('resizedHeaderBadge');
  const resultSizeDeltaBadge = document.getElementById('resultSizeDeltaBadge');
  const resizedDownloadBtn = document.getElementById('resizedDownloadBtn');
  const resizedDownloadLabel = document.getElementById('resizedDownloadLabel');
  const resizedGifViewportWrap = document.getElementById('resizedGifViewportWrap');
  const resizedGifImg = document.getElementById('resizedGifImg');
  const resizedVideoPlayer = document.getElementById('resizedVideoPlayer');
  const resizeProgressBarWrap = document.getElementById('resizeProgressBarWrap');
  const resizeProgressText = document.getElementById('resizeProgressText');
  const resizeProgressBarFill = document.getElementById('resizeProgressBarFill');
  const resizeProgressPct = document.getElementById('resizeProgressPct');

  // Result GIF Info Dashboard
  const resizedInfoDashboard = document.getElementById('resizedInfoDashboard');
  const resFileSize = document.getElementById('resFileSize');
  const resResolution = document.getElementById('resResolution');
  const resFps = document.getElementById('resFps');
  const resFrameCount = document.getElementById('resFrameCount');
  const resDuration = document.getElementById('resDuration');

  // Right Column: Editor Tools Panel
  const panelMainTitle = document.getElementById('panelMainTitle');
  const activeToolTag = document.getElementById('activeToolTag');
  const editorToolsGridView = document.getElementById('editorToolsGridView');
  const editorToolBtns = document.querySelectorAll('.editor-tool-btn');

  // All Tool Sub-Panels
  const subPanels = {
    resize: document.getElementById('resizeSubPanel'),
    crop: document.getElementById('cropSubPanel'),
    downsizing: document.getElementById('downsizingSubPanel'),
    convert: document.getElementById('convertSubPanel'),
    rotate: document.getElementById('rotateSubPanel'),
    optimize: document.getElementById('optimizeSubPanel'),
    reverse: document.getElementById('reverseSubPanel'),
    speed: document.getElementById('speedSubPanel'),
    cut: document.getElementById('cutSubPanel')
  };

  // --- Tool 1: Resize Controls ---
  const sliderWidth = document.getElementById('sliderWidth');
  const inputResizeWidth = document.getElementById('inputResizeWidth');
  const xPctBadge = document.getElementById('xPctBadge');
  const xMinLabel = document.getElementById('xMinLabel');
  const xMaxLabel = document.getElementById('xMaxLabel');
  const sliderHeight = document.getElementById('sliderHeight');
  const inputResizeHeight = document.getElementById('inputResizeHeight');
  const yPctBadge = document.getElementById('yPctBadge');
  const yMinLabel = document.getElementById('yMinLabel');
  const yMaxLabel = document.getElementById('yMaxLabel');
  const btnAspectLock = document.getElementById('btnAspectLock');
  const aspectLockIcon = document.getElementById('aspectLockIcon');
  const aspectLockText = document.getElementById('aspectLockText');
  const resizeScaleChips = document.querySelectorAll('#resizeSubPanel .scale-chip');
  const btnResizeBack = document.getElementById('btnResizeBack');
  const btnResizeGo = document.getElementById('btnResizeGo');

  // --- Tool 2: Crop Controls ---
  const cropRatioChips = document.querySelectorAll('#cropRatioChips .option-chip');
  const cropCustomRatioRow = document.getElementById('cropCustomRatioRow');
  const cropCustomW = document.getElementById('cropCustomW');
  const cropCustomH = document.getElementById('cropCustomH');
  const cropModeRadios = document.querySelectorAll('input[name="cropMode"]');
  const cropModeCoverLabel = document.getElementById('cropModeCoverLabel');
  const cropModeContainLabel = document.getElementById('cropModeContainLabel');
  const cropBgColorRow = document.getElementById('cropBgColorRow');
  const cropBgColorInput = document.getElementById('cropBgColorInput');
  const cropQuickColors = document.querySelectorAll('#cropQuickColors .color-dot');
  const cropEstimateText = document.getElementById('cropEstimateText');
  const btnCropGo = document.getElementById('btnCropGo');

  // --- Tool 3: Downsizing Controls ---
  const chkDownsizeScale = document.getElementById('chkDownsizeScale');
  const downsizeScaleDetail = document.getElementById('downsizeScaleDetail');
  const sliderDownsizeScale = document.getElementById('sliderDownsizeScale');
  const downsizeScalePctLabel = document.getElementById('downsizeScalePctLabel');
  const downsizeDimPreview = document.getElementById('downsizeDimPreview');
  const chkDownsizeDropFrames = document.getElementById('chkDownsizeDropFrames');
  const downsizeDropDetail = document.getElementById('downsizeDropDetail');
  const downsizeDropChips = document.querySelectorAll('#downsizeDropModeChips .option-chip');
  const chkDownsizeReduceRes = document.getElementById('chkDownsizeReduceRes');
  const downsizeResDetail = document.getElementById('downsizeResDetail');
  const downsizeQualityChips = document.querySelectorAll('#downsizeQualityChips .option-chip');
  const btnDownsizeGo = document.getElementById('btnDownsizeGo');

  // --- Tool 4: Format Convert Controls ---
  const convertFormatTabs = document.querySelectorAll('#convertFormatTabs .seg-tab');
  const convertMp4Options = document.getElementById('convertMp4Options');
  const convertJpgOptions = document.getElementById('convertJpgOptions');
  const convertMp4LoopChips = document.querySelectorAll('#convertMp4LoopChips .option-chip');
  const convertMp4BgColor = document.getElementById('convertMp4BgColor');
  const jpgModeRadios = document.querySelectorAll('input[name="jpgExtractMode"]');
  const jpgModeSingleLabel = document.getElementById('jpgModeSingleLabel');
  const jpgModeAllLabel = document.getElementById('jpgModeAllLabel');
  const jpgSingleFrameBox = document.getElementById('jpgSingleFrameBox');
  const sliderJpgFrame = document.getElementById('sliderJpgFrame');
  const jpgFrameIdxLabel = document.getElementById('jpgFrameIdxLabel');
  const jpgFramePreviewCanvas = document.getElementById('jpgFramePreviewCanvas');
  const sliderJpgQuality = document.getElementById('sliderJpgQuality');
  const jpgQualityLabel = document.getElementById('jpgQualityLabel');
  const btnConvertGo = document.getElementById('btnConvertGo');

  // --- Tool 5: Rotate Controls ---
  const rotateAngleChips = document.querySelectorAll('#rotateAngleChips .option-chip');
  const btnFlipH = document.getElementById('btnFlipH');
  const btnFlipV = document.getElementById('btnFlipV');
  const rotatePreviewImg = document.getElementById('rotatePreviewImg');
  const rotateSummaryText = document.getElementById('rotateSummaryText');
  const btnRotateGo = document.getElementById('btnRotateGo');

  // --- Tool 6: Optimize Controls ---
  const optimizeLevelRadios = document.querySelectorAll('input[name="optimizeLevel"]');
  const optimizeLevelCards = document.querySelectorAll('#optimizeLevelGroup .mode-radio-card');
  const btnOptimizeGo = document.getElementById('btnOptimizeGo');

  // --- Tool 7: Reverse Controls ---
  const reverseModeRadios = document.querySelectorAll('input[name="reverseMode"]');
  const reverseModeCards = document.querySelectorAll('#reverseModeGroup .mode-radio-card');
  const reverseEstimateText = document.getElementById('reverseEstimateText');
  const btnReverseGo = document.getElementById('btnReverseGo');

  // --- Tool 8: Speed Controls ---
  const speedModeTabs = document.querySelectorAll('#speedModeTabs .seg-tab');
  const speedMultiplierBox = document.getElementById('speedMultiplierBox');
  const speedFpsBox = document.getElementById('speedFpsBox');
  const sliderSpeedMult = document.getElementById('sliderSpeedMult');
  const speedMultValueLabel = document.getElementById('speedMultValueLabel');
  const speedPresetChips = document.querySelectorAll('#speedPresetChips .scale-chip');
  const sliderSpeedFps = document.getElementById('sliderSpeedFps');
  const speedFpsValueLabel = document.getElementById('speedFpsValueLabel');
  const speedEstimateText = document.getElementById('speedEstimateText');
  const btnSpeedGo = document.getElementById('btnSpeedGo');

  // --- Tool 9: Cut Controls ---
  const cutStartBadge = document.getElementById('cutStartBadge');
  const cutEndBadge = document.getElementById('cutEndBadge');
  const cutStartCanvas = document.getElementById('cutStartCanvas');
  const cutEndCanvas = document.getElementById('cutEndCanvas');
  const inputCutStart = document.getElementById('inputCutStart');
  const sliderCutStart = document.getElementById('sliderCutStart');
  const inputCutEnd = document.getElementById('inputCutEnd');
  const sliderCutEnd = document.getElementById('sliderCutEnd');
  const cutTotalFramesUnit1 = document.getElementById('cutTotalFramesUnit1');
  const cutTotalFramesUnit2 = document.getElementById('cutTotalFramesUnit2');
  const cutEstimateText = document.getElementById('cutEstimateText');
  const btnCutGo = document.getElementById('btnCutGo');

  const allBackBtns = document.querySelectorAll('[data-back="true"]');
  const toastPopup = document.getElementById('toastPopup');

  // ==========================================================================
  // Application State
  // ==========================================================================
  let currentFile = null;
  let currentObjectUrl = null;
  let cachedDecodedGif = null;
  let decodingPromise = null;
  let originalMeta = { width: 0, height: 0, frameCount: 0, durationSec: 0, fps: 0 };

  let originalWidth = 0;
  let originalHeight = 0;
  let currentAspect = 1.0;
  let isAspectLocked = true;
  let currentZoom = 1.0;
  let minW = 1, maxW = 1000;
  let minH = 1, maxH = 1000;

  let activeToolKey = null;

  // Tool states
  let cropState = { ratioKey: '1:1', mode: 'cover', bgColor: '#000000' };
  let downsizeState = { dropMode: 2, qualityLevel: 'medium' };
  let convertState = { format: 'mp4', mp4Loops: 1, jpgMode: 'single' };
  let rotateState = { angle: 0, flipH: false, flipV: false };
  let speedState = { mode: 'multiplier' };

  // Live Preview Player state
  const previewSrcCanvas = document.createElement('canvas');
  const previewSrcCtx = previewSrcCanvas.getContext('2d', { willReadFrequently: true });
  const liveCtx = livePreviewCanvas.getContext('2d', { willReadFrequently: true });
  let livePreviewTimer = null;
  let livePreviewPlaying = true;
  let livePreviewSeq = []; // [{ frameIndex, delayCentis }]
  let livePreviewPos = 0;
  let livePreviewSessionId = 0;

  // Result state
  let resultBlob = null;
  let resultDataUrl = null;
  let resultPreviewUrl = null;
  let resultDownloadName = 'Edited.gif';
  let isProcessing = false;

  const toolHeaderMeta = {
    resize: { title: 'Resize Tool', tag: 'Resize' },
    crop: { title: 'Crop Tool', tag: 'Crop' },
    downsizing: { title: 'Downsizing Tool', tag: 'Downsizing' },
    convert: { title: 'Format Convert', tag: 'Convert' },
    rotate: { title: 'Rotate & Flip Tool', tag: 'Rotate' },
    optimize: { title: 'Optimize Tool', tag: 'Optimize' },
    reverse: { title: 'Reverse Tool', tag: 'Reverse' },
    speed: { title: 'Speed Control', tag: 'Speed' },
    cut: { title: 'Cut Animation', tag: 'Cut' }
  };

  // ==========================================================================
  // 1. Live Pre-Apply Preview Engine (실시간 적용 전 미리보기)
  // ==========================================================================
  function stopLivePreview(hideCard = false) {
    livePreviewSessionId++;
    if (livePreviewTimer) {
      clearTimeout(livePreviewTimer);
      livePreviewTimer = null;
    }
    if (hideCard) {
      livePreviewCard.style.display = 'none';
    }
  }

  function setLivePlayIcon(playing) {
    livePreviewPlaying = playing;
    livePreviewPlayIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
  }

  livePreviewPlayBtn.addEventListener('click', () => {
    setLivePlayIcon(!livePreviewPlaying);
    if (livePreviewPlaying && activeToolKey && cachedDecodedGif) {
      scheduleNextLiveFrame(livePreviewSessionId);
    } else if (!livePreviewPlaying && livePreviewTimer) {
      clearTimeout(livePreviewTimer);
      livePreviewTimer = null;
    }
  });

  async function startLivePreviewForTool(toolKey) {
    if (!currentFile || !toolKey) return;
    stopLivePreview(false);
    const session = ++livePreviewSessionId;

    const meta = toolHeaderMeta[toolKey] || { title: toolKey, tag: toolKey };
    livePreviewTitle.textContent = `${meta.tag} 미리보기`;
    livePreviewCard.style.display = 'block';
    setLivePlayIcon(true);

    if (!cachedDecodedGif) {
      livePreviewLoading.style.display = 'flex';
      livePreviewCanvas.style.display = 'none';
      try {
        await getDecodedGif();
      } catch (err) {
        console.warn('Live preview decode error:', err);
        livePreviewLoading.style.display = 'none';
        return;
      }
    }

    if (session !== livePreviewSessionId || activeToolKey !== toolKey) return;

    livePreviewLoading.style.display = 'none';
    livePreviewCanvas.style.display = 'block';
    rebuildLivePreviewSequence(true);
  }

  function buildLiveSequenceForActiveTool(decoded) {
    const frames = decoded.frames;
    const total = frames.length;
    let seq = [];

    if (activeToolKey === 'downsizing' && chkDownsizeDropFrames.checked && total > 2) {
      let pending = 0;
      const dropMode = downsizeState.dropMode;
      for (let i = 0; i < total; i++) {
        let keep = true;
        if (dropMode === 2) keep = (i % 2 === 0);
        else if (dropMode === 3) keep = (i % 3 !== 2);
        else if (dropMode === 4) keep = (i % 3 === 0);
        if (keep) {
          seq.push({ frameIndex: i, delayCentis: frames[i].delayCentis + pending });
          pending = 0;
        } else {
          pending += frames[i].delayCentis;
        }
      }
      if (pending > 0 && seq.length > 0) seq[seq.length - 1].delayCentis += pending;
      if (seq.length === 0) seq = [{ frameIndex: 0, delayCentis: frames[0].delayCentis }];
    } else if (activeToolKey === 'convert' && convertState.format === 'jpg' && convertState.jpgMode === 'single') {
      const idx = Math.max(0, Math.min(total - 1, (parseInt(sliderJpgFrame.value, 10) || 1) - 1));
      seq = [{ frameIndex: idx, delayCentis: 100 }];
    } else if (activeToolKey === 'reverse') {
      const selected = document.querySelector('input[name="reverseMode"]:checked');
      const boomerang = selected && selected.value === 'boomerang';
      if (boomerang && total > 2) {
        for (let i = 0; i < total; i++) seq.push({ frameIndex: i, delayCentis: frames[i].delayCentis });
        for (let i = total - 2; i >= 1; i--) seq.push({ frameIndex: i, delayCentis: frames[i].delayCentis });
      } else {
        for (let i = total - 1; i >= 0; i--) seq.push({ frameIndex: i, delayCentis: frames[i].delayCentis });
      }
    } else if (activeToolKey === 'speed') {
      if (speedState.mode === 'fps') {
        const fps = Math.max(1, Math.min(50, parseInt(sliderSpeedFps.value, 10) || 15));
        const d = Math.max(2, Math.round(100 / fps));
        for (let i = 0; i < total; i++) seq.push({ frameIndex: i, delayCentis: d });
      } else {
        const mult = Math.max(0.2, Math.min(5.0, parseFloat(sliderSpeedMult.value) || 1.0));
        let carry = 0;
        for (let i = 0; i < total; i++) {
          const scaled = (frames[i].delayCentis / mult) + carry;
          if (scaled < 2 && i < total - 1 && seq.length > 0) {
            carry = scaled;
            continue;
          }
          seq.push({ frameIndex: i, delayCentis: Math.max(2, Math.round(scaled)) });
          carry = 0;
        }
        if (seq.length === 0) seq.push({ frameIndex: 0, delayCentis: 2 });
      }
    } else if (activeToolKey === 'cut') {
      const s = Math.max(0, Math.min(total - 1, (parseInt(sliderCutStart.value, 10) || 1) - 1));
      const e = Math.max(s, Math.min(total - 1, (parseInt(sliderCutEnd.value, 10) || total) - 1));
      for (let i = s; i <= e; i++) {
        seq.push({ frameIndex: i, delayCentis: frames[i].delayCentis });
      }
    } else {
      for (let i = 0; i < total; i++) {
        seq.push({ frameIndex: i, delayCentis: frames[i].delayCentis });
      }
    }

    return seq;
  }

  function renderLivePreviewFrame(frameObj) {
    if (!cachedDecodedGif || !frameObj) return;
    const origW = cachedDecodedGif.width;
    const origH = cachedDecodedGif.height;

    if (previewSrcCanvas.width !== origW || previewSrcCanvas.height !== origH) {
      previewSrcCanvas.width = origW;
      previewSrcCanvas.height = origH;
    }
    const srcImgData = new ImageData(new Uint8ClampedArray(frameObj.rgba), origW, origH);
    previewSrcCtx.putImageData(srcImgData, 0, 0);

    // Cap live canvas internal resolution for smooth 60fps interaction while preserving exact aspect ratio
    const MAX_PREVIEW_DIM = 540;
    const clampCanvasDims = (w, h) => {
      const scale = Math.min(1, MAX_PREVIEW_DIM / Math.max(w, h, 1));
      return { cw: Math.max(1, Math.round(w * scale)), ch: Math.max(1, Math.round(h * scale)) };
    };

    let logicalW = origW;
    let logicalH = origH;
    let badgeText = '적용 전 미리보기';

    if (activeToolKey === 'resize') {
      logicalW = Math.max(1, parseInt(inputResizeWidth.value, 10) || origW);
      logicalH = Math.max(1, parseInt(inputResizeHeight.value, 10) || origH);
      const { cw, ch } = clampCanvasDims(logicalW, logicalH);
      livePreviewCanvas.width = cw;
      livePreviewCanvas.height = ch;
      liveCtx.imageSmoothingEnabled = true;
      liveCtx.clearRect(0, 0, cw, ch);
      liveCtx.drawImage(previewSrcCanvas, 0, 0, cw, ch);
      badgeText = `${Math.round((logicalW / origW) * 100)}% × ${Math.round((logicalH / origH) * 100)}%`;

    } else if (activeToolKey === 'crop') {
      const ratio = getSelectedCropAspectRatio();
      const origRatio = origW / origH;
      let sx = 0, sy = 0, sw = origW, sh = origH;
      let dx = 0, dy = 0, dw = origW, dh = origH;

      if (cropState.mode === 'cover') {
        if (origRatio > ratio) {
          sh = origH;
          sw = Math.max(1, Math.round(origH * ratio));
          sx = Math.round((origW - sw) * 0.5);
        } else {
          sw = origW;
          sh = Math.max(1, Math.round(origW / ratio));
          sy = Math.round((origH - sh) * 0.5);
        }
        logicalW = sw;
        logicalH = sh;
        const { cw, ch } = clampCanvasDims(logicalW, logicalH);
        livePreviewCanvas.width = cw;
        livePreviewCanvas.height = ch;
        liveCtx.clearRect(0, 0, cw, ch);
        liveCtx.drawImage(previewSrcCanvas, sx, sy, sw, sh, 0, 0, cw, ch);
        badgeText = `확대 크롭 (${cropState.ratioKey === 'custom' ? `${cropCustomW.value}:${cropCustomH.value}` : cropState.ratioKey})`;
      } else {
        if (origRatio > ratio) {
          logicalW = origW;
          logicalH = Math.max(1, Math.round(origW / ratio));
        } else {
          logicalH = origH;
          logicalW = Math.max(1, Math.round(origH * ratio));
        }
        const { cw, ch } = clampCanvasDims(logicalW, logicalH);
        const sRatio = cw / logicalW;
        dw = Math.round(origW * sRatio);
        dh = Math.round(origH * sRatio);
        dx = Math.round((cw - dw) / 2);
        dy = Math.round((ch - dh) / 2);
        livePreviewCanvas.width = cw;
        livePreviewCanvas.height = ch;
        liveCtx.fillStyle = cropState.bgColor;
        liveCtx.fillRect(0, 0, cw, ch);
        liveCtx.drawImage(previewSrcCanvas, 0, 0, origW, origH, dx, dy, dw, dh);
        badgeText = `단색 채우기 (${cropState.bgColor})`;
      }

    } else if (activeToolKey === 'downsizing') {
      const scaleEnabled = chkDownsizeScale.checked;
      const scaleFactor = scaleEnabled ? (parseInt(sliderDownsizeScale.value, 10) || 70) / 100 : 1.0;
      const reduceRes = chkDownsizeReduceRes.checked;
      let resFactor = 1.0;
      let colorSteps = 256;
      if (reduceRes) {
        if (downsizeState.qualityLevel === 'light') { colorSteps = 16; resFactor = scaleEnabled ? 1.0 : 0.85; }
        else if (downsizeState.qualityLevel === 'medium') { colorSteps = 8; resFactor = scaleEnabled ? 1.0 : 0.7; }
        else { colorSteps = 5; resFactor = scaleEnabled ? 1.0 : 0.5; }
      }
      logicalW = Math.max(1, Math.round(origW * scaleFactor * resFactor));
      logicalH = Math.max(1, Math.round(origH * scaleFactor * resFactor));
      const { cw, ch } = clampCanvasDims(logicalW, logicalH);
      livePreviewCanvas.width = cw;
      livePreviewCanvas.height = ch;
      liveCtx.clearRect(0, 0, cw, ch);
      liveCtx.drawImage(previewSrcCanvas, 0, 0, cw, ch);

      // Fast real-time color depth posterization preview when reduceRes is checked
      if (reduceRes) {
        const imgD = liveCtx.getImageData(0, 0, cw, ch);
        const d = imgD.data;
        const step = 255 / (colorSteps - 1);
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] >= 128) {
            d[i] = Math.round(d[i] / step) * step;
            d[i + 1] = Math.round(d[i + 1] / step) * step;
            d[i + 2] = Math.round(d[i + 2] / step) * step;
          }
        }
        liveCtx.putImageData(imgD, 0, 0);
      }

      const tags = [];
      if (scaleEnabled) tags.push(`축소 ${sliderDownsizeScale.value}%`);
      if (chkDownsizeDropFrames.checked) tags.push('프레임 삭제');
      if (reduceRes) tags.push(downsizeState.qualityLevel === 'light' ? '128색' : downsizeState.qualityLevel === 'medium' ? '64색' : '32색');
      badgeText = tags.length > 0 ? tags.join(' + ') : '옵션 미선택';

    } else if (activeToolKey === 'convert') {
      if (convertState.format === 'mp4') {
        logicalW = origW % 2 === 0 ? origW : origW + 1;
        logicalH = origH % 2 === 0 ? origH : origH + 1;
        const { cw, ch } = clampCanvasDims(logicalW, logicalH);
        livePreviewCanvas.width = cw;
        livePreviewCanvas.height = ch;
        liveCtx.fillStyle = convertMp4BgColor.value;
        liveCtx.fillRect(0, 0, cw, ch);
        liveCtx.drawImage(previewSrcCanvas, 0, 0, cw, ch);
        badgeText = `MP4 (${convertState.mp4Loops}회 재생)`;
      } else {
        const { cw, ch } = clampCanvasDims(origW, origH);
        livePreviewCanvas.width = cw;
        livePreviewCanvas.height = ch;
        liveCtx.fillStyle = '#ffffff';
        liveCtx.fillRect(0, 0, cw, ch);
        liveCtx.drawImage(previewSrcCanvas, 0, 0, cw, ch);
        badgeText = convertState.jpgMode === 'single'
          ? `JPG 프레임 #${sliderJpgFrame.value} (화질 ${sliderJpgQuality.value}%)`
          : `전체 JPG ZIP (화질 ${sliderJpgQuality.value}%)`;
      }

    } else if (activeToolKey === 'rotate') {
      const swap = (rotateState.angle === 90 || rotateState.angle === 270);
      logicalW = swap ? origH : origW;
      logicalH = swap ? origW : origH;
      const { cw, ch } = clampCanvasDims(logicalW, logicalH);
      const drawW = swap ? ch : cw;
      const drawH = swap ? cw : ch;
      livePreviewCanvas.width = cw;
      livePreviewCanvas.height = ch;
      liveCtx.save();
      liveCtx.clearRect(0, 0, cw, ch);
      liveCtx.translate(cw / 2, ch / 2);
      if (rotateState.flipH || rotateState.flipV) {
        liveCtx.scale(rotateState.flipH ? -1 : 1, rotateState.flipV ? -1 : 1);
      }
      if (rotateState.angle !== 0) {
        liveCtx.rotate((rotateState.angle * Math.PI) / 180);
      }
      liveCtx.drawImage(previewSrcCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
      liveCtx.restore();

      const parts = [];
      if (rotateState.angle !== 0) parts.push(`${rotateState.angle}°`);
      if (rotateState.flipH) parts.push('좌우반전');
      if (rotateState.flipV) parts.push('상하반전');
      badgeText = parts.length > 0 ? parts.join(' + ') : '원본 방향';

    } else if (activeToolKey === 'optimize') {
      const selected = document.querySelector('input[name="optimizeLevel"]:checked');
      const level = selected ? selected.value : 'lossless';
      const { cw, ch } = clampCanvasDims(origW, origH);
      livePreviewCanvas.width = cw;
      livePreviewCanvas.height = ch;
      liveCtx.clearRect(0, 0, cw, ch);
      liveCtx.drawImage(previewSrcCanvas, 0, 0, cw, ch);
      badgeText = level === 'lossless' ? '무손실 최적화' : (level === 'balanced' ? '균형 최적화' : '최대 압축 (128색)');

    } else if (activeToolKey === 'reverse') {
      const selected = document.querySelector('input[name="reverseMode"]:checked');
      const boomerang = selected && selected.value === 'boomerang';
      const { cw, ch } = clampCanvasDims(origW, origH);
      livePreviewCanvas.width = cw;
      livePreviewCanvas.height = ch;
      liveCtx.clearRect(0, 0, cw, ch);
      liveCtx.drawImage(previewSrcCanvas, 0, 0, cw, ch);
      badgeText = boomerang ? '왕복 부메랑 재생 중' : '역재생 미리보기 중';

    } else if (activeToolKey === 'speed') {
      const { cw, ch } = clampCanvasDims(origW, origH);
      livePreviewCanvas.width = cw;
      livePreviewCanvas.height = ch;
      liveCtx.clearRect(0, 0, cw, ch);
      liveCtx.drawImage(previewSrcCanvas, 0, 0, cw, ch);
      badgeText = speedState.mode === 'fps'
        ? `${sliderSpeedFps.value} FPS 재생 중`
        : `${parseFloat(sliderSpeedMult.value).toFixed(2).replace(/\.00$/, '.0')}x 배속 재생 중`;

    } else if (activeToolKey === 'cut') {
      const { cw, ch } = clampCanvasDims(origW, origH);
      livePreviewCanvas.width = cw;
      livePreviewCanvas.height = ch;
      liveCtx.clearRect(0, 0, cw, ch);
      liveCtx.drawImage(previewSrcCanvas, 0, 0, cw, ch);
      badgeText = `구간 #${sliderCutStart.value} ~ #${sliderCutEnd.value} 반복 중`;
    }

    livePreviewBadge.textContent = badgeText;
    liveMetaDim.innerHTML = `<i class="fa-solid fa-expand"></i> ${logicalW} × ${logicalH} px`;
  }

  function updateLivePreviewMetaStats() {
    const seqLen = livePreviewSeq.length;
    let totalCentis = 0;
    for (let i = 0; i < seqLen; i++) totalCentis += livePreviewSeq[i].delayCentis;

    if (activeToolKey === 'convert' && convertState.format === 'mp4') {
      const loops = convertState.mp4Loops || 1;
      const dur = ((totalCentis * loops) / 100).toFixed(2);
      const fps = totalCentis > 0 ? ((seqLen * 100) / totalCentis).toFixed(1) : '10.0';
      liveMetaFrames.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${seqLen * loops} 프레임 (${loops}회)`;
      liveMetaTiming.innerHTML = `<i class="fa-solid fa-gauge-high"></i> ${fps} FPS · ${dur}초`;
    } else if (activeToolKey === 'convert' && convertState.format === 'jpg' && convertState.jpgMode === 'single') {
      liveMetaFrames.innerHTML = `<i class="fa-solid fa-image"></i> 단일 프레임 (#${sliderJpgFrame.value})`;
      liveMetaTiming.innerHTML = `<i class="fa-solid fa-sliders"></i> JPG 화질 ${sliderJpgQuality.value}%`;
    } else {
      const dur = (totalCentis / 100).toFixed(2);
      const fps = totalCentis > 0 ? ((seqLen * 100) / totalCentis).toFixed(1) : '10.0';
      liveMetaFrames.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${seqLen} 프레임`;
      liveMetaTiming.innerHTML = `<i class="fa-solid fa-gauge-high"></i> ${fps} FPS · ${dur}초`;
    }
  }

  function scheduleNextLiveFrame(session) {
    if (session !== livePreviewSessionId || !livePreviewPlaying || !cachedDecodedGif || livePreviewSeq.length === 0) {
      return;
    }
    if (livePreviewPos >= livePreviewSeq.length) livePreviewPos = 0;
    const item = livePreviewSeq[livePreviewPos];
    const frameObj = cachedDecodedGif.frames[item.frameIndex];
    renderLivePreviewFrame(frameObj);

    // If single static frame (e.g. single JPG), render once without looping timer
    if (livePreviewSeq.length <= 1) return;

    livePreviewPos = (livePreviewPos + 1) % livePreviewSeq.length;
    const delayMs = Math.max(20, item.delayCentis * 10);
    livePreviewTimer = setTimeout(() => scheduleNextLiveFrame(session), delayMs);
  }

  function rebuildLivePreviewSequence(resetPos = false) {
    if (!activeToolKey || !cachedDecodedGif) return;
    if (livePreviewTimer) {
      clearTimeout(livePreviewTimer);
      livePreviewTimer = null;
    }
    livePreviewSeq = buildLiveSequenceForActiveTool(cachedDecodedGif);
    if (resetPos || livePreviewPos >= livePreviewSeq.length) {
      livePreviewPos = 0;
    }
    updateLivePreviewMetaStats();

    // Render immediate frame so slider drag feels instantaneous even when paused
    if (livePreviewSeq.length > 0) {
      const curItem = livePreviewSeq[livePreviewPos];
      renderLivePreviewFrame(cachedDecodedGif.frames[curItem.frameIndex]);
    }
    if (livePreviewPlaying && livePreviewSeq.length > 1) {
      const session = ++livePreviewSessionId;
      livePreviewPos = (livePreviewPos + 1) % livePreviewSeq.length;
      const delayMs = Math.max(20, livePreviewSeq[0].delayCentis * 10);
      livePreviewTimer = setTimeout(() => scheduleNextLiveFrame(session), delayMs);
    }
  }

  // ==========================================================================
  // 2. Complete Reset on New File Load
  // ==========================================================================
  function clearResultUrls() {
    if (resultDataUrl) {
      URL.revokeObjectURL(resultDataUrl);
      resultDataUrl = null;
    }
    if (resultPreviewUrl) {
      URL.revokeObjectURL(resultPreviewUrl);
      resultPreviewUrl = null;
    }
    resultBlob = null;
  }

  function resetAllWorkingProcess() {
    stopLivePreview(true);
    activeToolKey = null;
    currentFile = null;
    cachedDecodedGif = null;
    decodingPromise = null;
    originalMeta = { width: 0, height: 0, frameCount: 0, durationSec: 0, fps: 0 };

    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
    clearResultUrls();
    isProcessing = false;

    activeGifImg.onload = null;
    activeGifImg.onerror = null;
    activeGifImg.removeAttribute('src');

    resizedGifImg.removeAttribute('src');
    resizedGifImg.style.display = 'block';
    resizedVideoPlayer.pause();
    resizedVideoPlayer.removeAttribute('src');
    resizedVideoPlayer.style.display = 'none';
    rotatePreviewImg.removeAttribute('src');

    originalWidth = 0;
    originalHeight = 0;
    currentAspect = 1.0;
    isAspectLocked = true;
    currentZoom = 1.0;
    activeGifImg.style.transform = 'scale(1)';

    originalGifBody.style.display = 'block';
    toggleOriginalGifBtn.classList.remove('collapsed');

    resizedGifCard.style.display = 'none';
    resultSizeDeltaBadge.style.display = 'none';

    setAspectLockState(true);
    resetToolSubStates();
    showToolsGrid();

    valFileSize.textContent = '-';
    valResolution.textContent = '-';
    valFps.textContent = '-';
    valFrameCount.textContent = '-';
    valDuration.textContent = '-';

    resFileSize.textContent = '-';
    resResolution.textContent = '-';
    resFps.textContent = '-';
    resFrameCount.textContent = '-';
    resDuration.textContent = '-';

    currentFileName.textContent = '';
    fileDimensionsPill.innerHTML = '<i class="fa-solid fa-expand"></i> 0 × 0 px';
    fileSizePill.innerHTML = '<i class="fa-solid fa-hard-drive"></i> 0 KB';
  }

  function resetToolSubStates() {
    // Crop
    cropState = { ratioKey: '1:1', mode: 'cover', bgColor: '#000000' };
    cropRatioChips.forEach(c => c.classList.toggle('active', c.dataset.ratio === '1:1'));
    cropCustomRatioRow.style.display = 'none';
    cropModeRadios.forEach(r => { r.checked = (r.value === 'cover'); });
    cropModeCoverLabel.classList.add('active');
    cropModeContainLabel.classList.remove('active');
    cropBgColorRow.style.display = 'none';
    cropBgColorInput.value = '#000000';
    cropQuickColors.forEach(d => d.classList.toggle('active', d.dataset.color === '#000000'));

    // Downsizing
    chkDownsizeScale.checked = true;
    downsizeScaleDetail.style.display = 'block';
    sliderDownsizeScale.value = 70;
    downsizeScalePctLabel.textContent = '70%';
    chkDownsizeDropFrames.checked = false;
    downsizeDropDetail.style.display = 'none';
    chkDownsizeReduceRes.checked = false;
    downsizeResDetail.style.display = 'none';
    downsizeState = { dropMode: 2, qualityLevel: 'medium' };
    downsizeDropChips.forEach(c => c.classList.toggle('active', Number(c.dataset.drop) === 2));
    downsizeQualityChips.forEach(c => c.classList.toggle('active', c.dataset.quality === 'medium'));

    // Convert
    convertState = { format: 'mp4', mp4Loops: 1, jpgMode: 'single' };
    convertFormatTabs.forEach(t => t.classList.toggle('active', t.dataset.format === 'mp4'));
    convertMp4Options.style.display = 'block';
    convertJpgOptions.style.display = 'none';
    convertMp4LoopChips.forEach(c => c.classList.toggle('active', Number(c.dataset.loops) === 1));
    jpgModeRadios.forEach(r => { r.checked = (r.value === 'single'); });
    jpgModeSingleLabel.classList.add('active');
    jpgModeAllLabel.classList.remove('active');
    jpgSingleFrameBox.style.display = 'block';
    sliderJpgQuality.value = 92;
    jpgQualityLabel.textContent = '92%';

    // Rotate
    rotateState = { angle: 0, flipH: false, flipV: false };
    rotateAngleChips.forEach(c => c.classList.toggle('active', Number(c.dataset.angle) === 0));
    btnFlipH.classList.remove('active');
    btnFlipV.classList.remove('active');
    updateRotatePreview();

    // Optimize
    optimizeLevelRadios.forEach(r => { r.checked = (r.value === 'lossless'); });
    syncRadioCardStyles(optimizeLevelRadios, optimizeLevelCards);

    // Reverse
    reverseModeRadios.forEach(r => { r.checked = (r.value === 'reverse'); });
    syncRadioCardStyles(reverseModeRadios, reverseModeCards);

    // Speed
    speedState.mode = 'multiplier';
    speedModeTabs.forEach(t => t.classList.toggle('active', t.dataset.speedMode === 'multiplier'));
    speedMultiplierBox.style.display = 'block';
    speedFpsBox.style.display = 'none';
    sliderSpeedMult.value = 1.5;
    speedMultValueLabel.textContent = '1.5x';
    speedPresetChips.forEach(c => c.classList.toggle('active-chip', parseFloat(c.dataset.mult) === 1.5));
  }

  // ==========================================================================
  // 3. File Upload Handlers (Recursion-Safe & Window Drag Guard)
  // ==========================================================================
  gifFileInput.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  function openFileBrowser() {
    gifFileInput.value = '';
    gifFileInput.click();
  }

  chooseFileBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openFileBrowser();
  });

  dropzone.addEventListener('click', (e) => {
    if (e.target === gifFileInput) return;
    openFileBrowser();
  });

  // Prevent browser from opening dropped files outside dropzone
  window.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
  });

  ['dragenter', 'dragover'].forEach(name => {
    dropzone.addEventListener(name, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add('dragover');
    });
  });

  ['dragleave', 'dragend'].forEach(name => {
    dropzone.addEventListener(name, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove('dragover');
    });
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.remove('dragover');
    const files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length > 0) {
      handleIncomingFile(files[0]);
    }
  });

  gifFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleIncomingFile(e.target.files[0]);
    }
  });

  changeGifBtn.addEventListener('click', () => {
    openFileBrowser();
  });

  // ==========================================================================
  // 4. Binary Metadata Parser for Live Info Dashboard
  // ==========================================================================
  function parseGifMetadata(buffer) {
    const bytes = new Uint8Array(buffer);
    if (bytes.length < 13) return null;
    const header = String.fromCharCode(...bytes.slice(0, 6));
    if (header !== 'GIF87a' && header !== 'GIF89a') return null;

    const width = bytes[6] | (bytes[7] << 8);
    const height = bytes[8] | (bytes[9] << 8);
    const packed = bytes[10];
    const hasGct = !!(packed & 0x80);
    const gctSize = hasGct ? 3 * (1 << ((packed & 0x07) + 1)) : 0;

    let offset = 13 + gctSize;
    let frameCount = 0;
    let totalDelayCentis = 0;
    let currentDelayCentis = 10;

    while (offset < bytes.length) {
      const blockType = bytes[offset++];
      if (blockType === 0x3B) break;
      if (blockType === 0x00) continue;

      if (blockType === 0x21) {
        const extType = bytes[offset++];
        if (extType === 0xF9) {
          const blockSize = bytes[offset++];
          if (blockSize >= 4) {
            offset++;
            let delay = bytes[offset] | (bytes[offset + 1] << 8);
            offset += 2;
            offset++;
            if (delay <= 1) delay = 10;
            currentDelayCentis = delay;
          }
          while (offset < bytes.length && bytes[offset++] !== 0);
        } else {
          while (offset < bytes.length) {
            const subSize = bytes[offset++];
            if (subSize === 0) break;
            offset += subSize;
          }
        }
      } else if (blockType === 0x2C) {
        frameCount++;
        totalDelayCentis += currentDelayCentis;
        currentDelayCentis = 10;

        if (offset + 9 > bytes.length) break;
        const imgPacked = bytes[offset + 8];
        offset += 9;

        if (imgPacked & 0x80) {
          const lctSize = 3 * (1 << ((imgPacked & 0x07) + 1));
          offset += lctSize;
        }
        if (offset < bytes.length) offset++;
        while (offset < bytes.length) {
          const subSize = bytes[offset++];
          if (subSize === 0) break;
          offset += subSize;
        }
      } else {
        break;
      }
    }

    const durationSec = totalDelayCentis / 100;
    const fps = durationSec > 0 && frameCount > 0 ? (frameCount / durationSec) : (frameCount > 0 ? 10 : 0);

    return {
      width, height, frameCount,
      durationSec: Number(durationSec.toFixed(2)),
      fps: Number(fps.toFixed(1))
    };
  }

  // ==========================================================================
  // 5. Load Incoming File
  // ==========================================================================
  async function handleIncomingFile(file) {
    const isGif = file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif');
    if (!isGif) {
      showToast('⚠️ GIF 애니메이션 파일(.gif)만 지원됩니다.', 3500);
      return;
    }

    resetAllWorkingProcess();
    currentFile = file;
    currentObjectUrl = URL.createObjectURL(file);

    valFileSize.textContent = formatFileSize(file.size);
    valResolution.textContent = '분석 중...';
    valFps.textContent = '계산 중...';
    valFrameCount.textContent = '카운트 중...';
    valDuration.textContent = '계산 중...';

    try {
      const buffer = await file.arrayBuffer();
      const meta = parseGifMetadata(buffer);

      if (meta) {
        originalMeta = meta;
        originalWidth = meta.width;
        originalHeight = meta.height;
        currentAspect = originalHeight / originalWidth;

        valFileSize.textContent = formatFileSize(file.size);
        valResolution.textContent = `${meta.width} × ${meta.height} px`;
        valFps.textContent = `${meta.fps} FPS`;
        valFrameCount.textContent = `${meta.frameCount} 프레임`;
        valDuration.textContent = `${meta.durationSec} 초`;

        currentFileName.textContent = file.name;
        fileDimensionsPill.innerHTML = `<i class="fa-solid fa-expand"></i> ${meta.width} × ${meta.height} px`;
        fileSizePill.innerHTML = `<i class="fa-solid fa-hard-drive"></i> ${formatFileSize(file.size)}`;

        initResizeSliders(originalWidth, originalHeight);
        updateCropEstimate();
        updateDownsizePreview();
        updateReverseEstimate();
        updateSpeedEstimate();
        if (meta.fps > 0) {
          const clampedFps = Math.max(1, Math.min(50, Math.round(meta.fps)));
          sliderSpeedFps.value = clampedFps;
          speedFpsValueLabel.textContent = `${clampedFps} FPS`;
        }
      }
    } catch (err) {
      console.warn('GIF metadata binary parse notice:', err);
    }

    activeGifImg.onload = () => {
      if (!originalWidth) {
        originalWidth = activeGifImg.naturalWidth;
        originalHeight = activeGifImg.naturalHeight;
        currentAspect = originalHeight / originalWidth;
        originalMeta.width = originalWidth;
        originalMeta.height = originalHeight;
        valResolution.textContent = `${originalWidth} × ${originalHeight} px`;
        fileDimensionsPill.innerHTML = `<i class="fa-solid fa-expand"></i> ${originalWidth} × ${originalHeight} px`;
        initResizeSliders(originalWidth, originalHeight);
        updateCropEstimate();
        updateDownsizePreview();
      }
      rotatePreviewImg.src = currentObjectUrl;
      resetZoom();

      uploadView.style.display = 'none';
      workspaceView.style.display = 'block';

      showToast(`✨ ${file.name} 불러오기 완료!`, 3000);

      // Pre-decode frames in background so live preview opens instantaneously
      getDecodedGif().catch(() => {});
    };

    activeGifImg.onerror = () => {
      showToast('❌ GIF 파일을 읽을 수 없습니다.', 3500);
    };

    activeGifImg.src = currentObjectUrl;
  }

  async function getDecodedGif(onProgress = () => {}) {
    if (cachedDecodedGif) return cachedDecodedGif;
    if (!currentFile) throw new Error('업로드된 GIF 파일이 없습니다.');
    if (!decodingPromise) {
      const targetFile = currentFile;
      decodingPromise = window.GifEngine.decodeGifFrames(targetFile, onProgress)
        .then(decoded => {
          if (currentFile === targetFile) {
            cachedDecodedGif = decoded;
          }
          decodingPromise = null;
          return decoded;
        })
        .catch(err => {
          decodingPromise = null;
          throw err;
        });
    }
    return await decodingPromise;
  }

  function drawDecodedFrameToCanvas(canvas, frame) {
    if (!canvas || !frame) return;
    canvas.width = frame.width;
    canvas.height = frame.height;
    const ctx = canvas.getContext('2d');
    const imgData = new ImageData(new Uint8ClampedArray(frame.rgba), frame.width, frame.height);
    ctx.putImageData(imgData, 0, 0);
  }

  // ==========================================================================
  // 6. Unified Tool Execution Pipeline
  // ==========================================================================
  async function runToolJob(config, workerFn) {
    if (isProcessing) return;
    if (!currentFile) {
      showToast('⚠️ 먼저 GIF 파일을 업로드해 주세요.', 3000);
      return;
    }

    isProcessing = true;
    const goBtn = config.goBtn;
    if (goBtn) goBtn.disabled = true;

    // 1. 실시간 미리보기 정지 & 숨김 + Original GIF 패널 자동 접기
    stopLivePreview(true);
    originalGifBody.style.display = 'none';
    toggleOriginalGifBtn.classList.add('collapsed');

    // 2. 결과 패널 헤더 설정 및 프로그레스 바 표시
    resultPanelTitle.textContent = config.panelTitle;
    resultPanelIcon.className = `fa-solid ${config.icon || 'fa-sparkles'}`;
    resizedHeaderBadge.textContent = '처리 중...';
    resultSizeDeltaBadge.style.display = 'none';
    resizedDownloadLabel.textContent = config.downloadLabel || 'Download';

    resizedGifCard.style.display = 'block';
    resizedGifBody.style.display = 'block';
    toggleResizedGifBtn.classList.remove('collapsed');

    resizeProgressBarWrap.style.display = 'flex';
    resizedGifViewportWrap.style.display = 'none';
    resizedInfoDashboard.style.display = 'none';

    resizeProgressBarFill.style.width = '0%';
    resizeProgressPct.textContent = '0%';
    resizeProgressText.textContent = config.startMessage || 'GIF 처리 준비 중...';

    resizedGifCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const onProgress = (progress) => {
      resizeProgressBarFill.style.width = `${progress.percent}%`;
      resizeProgressPct.textContent = `${progress.percent}%`;
      if (progress.message) {
        resizeProgressText.textContent = progress.message;
      }
    };

    try {
      const decoded = await getDecodedGif(onProgress);
      const result = await workerFn(decoded, onProgress);

      clearResultUrls();
      resultBlob = result.blob;
      resultDataUrl = result.dataUrl;
      resultPreviewUrl = result.previewUrl && result.previewUrl !== result.dataUrl ? result.previewUrl : null;
      resultDownloadName = config.makeDownloadName(currentFile.name, result);

      if (result.mimeType && result.mimeType.startsWith('video/')) {
        resizedGifImg.style.display = 'none';
        resizedVideoPlayer.style.display = 'block';
        resizedVideoPlayer.src = result.dataUrl;
        resizedVideoPlayer.load();
      } else {
        resizedVideoPlayer.pause();
        resizedVideoPlayer.style.display = 'none';
        resizedGifImg.style.display = 'block';
        resizedGifImg.src = result.previewUrl || result.dataUrl;
      }

      resizedHeaderBadge.textContent = `${result.width} × ${result.height} px`;
      if (currentFile && currentFile.size > 0 && result.sizeBytes > 0) {
        const diffPct = ((result.sizeBytes - currentFile.size) / currentFile.size) * 100;
        const sign = diffPct > 0 ? '+' : '';
        resultSizeDeltaBadge.textContent = `${sign}${diffPct.toFixed(1)}%`;
        resultSizeDeltaBadge.className = `badge-delta-tag ${diffPct <= 0 ? 'saved' : 'increased'}`;
        resultSizeDeltaBadge.style.display = 'inline-block';
      }

      resFileSize.textContent = formatFileSize(result.sizeBytes);
      resResolution.textContent = `${result.width} × ${result.height} px`;
      resFps.textContent = result.fps > 0 ? `${result.fps} FPS` : '-';
      resFrameCount.textContent = result.frameCount > 0
        ? (result.ext === 'zip' ? `${result.frameCount}장 (ZIP)` : `${result.frameCount} 프레임`)
        : '-';
      resDuration.textContent = result.durationSec > 0 ? `${result.durationSec} 초` : '-';

      resizeProgressBarWrap.style.display = 'none';
      resizedGifViewportWrap.style.display = 'flex';
      resizedInfoDashboard.style.display = 'grid';

      const toastMsg = typeof config.doneToast === 'function'
        ? config.doneToast(result)
        : `🎉 ${config.panelTitle} 생성 완료!`;
      showToast(toastMsg, 3500);
    } catch (err) {
      console.error('Tool execution error:', err);
      showToast('❌ 처리 중 오류가 발생했습니다: ' + (err.message || err), 4500);
      resizeProgressBarWrap.style.display = 'none';
    } finally {
      isProcessing = false;
      if (goBtn) goBtn.disabled = false;
    }
  }

  // ==========================================================================
  // 7. Navigation: 9-Button Grid <-> Tool Sub-Panels
  // ==========================================================================
  function showToolsGrid() {
    activeToolKey = null;
    stopLivePreview(true);

    editorToolsGridView.style.display = 'block';
    Object.values(subPanels).forEach(panel => {
      if (panel) panel.style.display = 'none';
    });
    panelMainTitle.textContent = 'Editor Tools';
    activeToolTag.textContent = 'Menu';
    activeToolTag.style.backgroundColor = 'var(--primary-light)';
    activeToolTag.style.color = 'var(--primary)';
  }

  async function openToolSubPanel(toolKey) {
    const targetPanel = subPanels[toolKey];
    if (!targetPanel) return;

    activeToolKey = toolKey;
    editorToolsGridView.style.display = 'none';
    Object.values(subPanels).forEach(panel => {
      if (panel) panel.style.display = 'none';
    });
    targetPanel.style.display = 'flex';

    const meta = toolHeaderMeta[toolKey] || { title: toolKey, tag: toolKey };
    panelMainTitle.textContent = meta.title;
    activeToolTag.textContent = meta.tag;

    if (toolKey === 'crop') {
      updateCropEstimate();
    } else if (toolKey === 'downsizing') {
      updateDownsizePreview();
    } else if (toolKey === 'rotate') {
      if (currentObjectUrl) rotatePreviewImg.src = currentObjectUrl;
      updateRotatePreview();
    } else if (toolKey === 'reverse') {
      updateReverseEstimate();
    } else if (toolKey === 'speed') {
      updateSpeedEstimate();
    } else if (toolKey === 'convert') {
      await initJpgFramePicker();
    } else if (toolKey === 'cut') {
      await initCutPanelFrames();
    }

    // Start real-time pre-apply live preview for this tool
    await startLivePreviewForTool(toolKey);
  }

  editorToolBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tool = btn.getAttribute('data-tool');
      openToolSubPanel(tool);
    });
  });

  btnResizeBack.addEventListener('click', showToolsGrid);
  allBackBtns.forEach(btn => btn.addEventListener('click', showToolsGrid));

  // ==========================================================================
  // Tool 1: Resize Logic
  // ==========================================================================
  function initResizeSliders(w, h) {
    minW = Math.max(1, Math.round(w * 0.05));
    maxW = Math.round(w * 3.00);
    minH = Math.max(1, Math.round(h * 0.05));
    maxH = Math.round(h * 3.00);

    sliderWidth.min = minW;
    sliderWidth.max = maxW;
    sliderWidth.value = w;
    inputResizeWidth.min = minW;
    inputResizeWidth.max = maxW;
    inputResizeWidth.value = w;
    xMinLabel.textContent = `Min: ${minW}px (5%)`;
    xMaxLabel.textContent = `Max: ${maxW}px (300%)`;
    xPctBadge.textContent = '(100%)';

    sliderHeight.min = minH;
    sliderHeight.max = maxH;
    sliderHeight.value = h;
    inputResizeHeight.min = minH;
    inputResizeHeight.max = maxH;
    inputResizeHeight.value = h;
    yMinLabel.textContent = `Min: ${minH}px (5%)`;
    yMaxLabel.textContent = `Max: ${maxH}px (300%)`;
    yPctBadge.textContent = '(100%)';

    setAspectLockState(true);
  }

  function setAspectLockState(locked) {
    isAspectLocked = locked;
    if (isAspectLocked) {
      btnAspectLock.className = 'btn-aspect-lock locked';
      aspectLockIcon.className = 'fa-solid fa-lock';
      aspectLockText.textContent = '비율 유지 (Locked)';
      if (inputResizeWidth.value > 0 && inputResizeHeight.value > 0) {
        currentAspect = parseInt(inputResizeHeight.value, 10) / parseInt(inputResizeWidth.value, 10);
      }
    } else {
      btnAspectLock.className = 'btn-aspect-lock unlocked';
      aspectLockIcon.className = 'fa-solid fa-lock-open';
      aspectLockText.textContent = '비율 해제 (Unlocked)';
    }
  }

  btnAspectLock.addEventListener('click', () => {
    setAspectLockState(!isAspectLocked);
    showToast(isAspectLocked ? '🔒 가로/세로 비율이 고정되었습니다.' : '🔓 가로/세로 비율 고정이 해제되었습니다.', 2000);
  });

  function onWidthChanged(newW) {
    newW = Math.max(minW, Math.min(maxW, parseInt(newW, 10) || minW));
    sliderWidth.value = newW;
    inputResizeWidth.value = newW;
    const pctW = originalWidth > 0 ? Math.round((newW / originalWidth) * 100) : 100;
    xPctBadge.textContent = `(${pctW}%)`;

    if (isAspectLocked && originalWidth > 0) {
      const newH = Math.max(minH, Math.min(maxH, Math.round(newW * currentAspect)));
      sliderHeight.value = newH;
      inputResizeHeight.value = newH;
      const pctH = originalHeight > 0 ? Math.round((newH / originalHeight) * 100) : 100;
      yPctBadge.textContent = `(${pctH}%)`;
    }
    highlightActiveResizeChip(pctW);
    if (activeToolKey === 'resize') rebuildLivePreviewSequence(false);
  }

  function onHeightChanged(newH) {
    newH = Math.max(minH, Math.min(maxH, parseInt(newH, 10) || minH));
    sliderHeight.value = newH;
    inputResizeHeight.value = newH;
    const pctH = originalHeight > 0 ? Math.round((newH / originalHeight) * 100) : 100;
    yPctBadge.textContent = `(${pctH}%)`;

    if (isAspectLocked && currentAspect > 0) {
      const newW = Math.max(minW, Math.min(maxW, Math.round(newH / currentAspect)));
      sliderWidth.value = newW;
      inputResizeWidth.value = newW;
      const pctW = originalWidth > 0 ? Math.round((newW / originalWidth) * 100) : 100;
      xPctBadge.textContent = `(${pctW}%)`;
      highlightActiveResizeChip(pctW);
    }
    if (activeToolKey === 'resize') rebuildLivePreviewSequence(false);
  }

  sliderWidth.addEventListener('input', (e) => onWidthChanged(e.target.value));
  inputResizeWidth.addEventListener('change', (e) => onWidthChanged(e.target.value));
  sliderHeight.addEventListener('input', (e) => onHeightChanged(e.target.value));
  inputResizeHeight.addEventListener('change', (e) => onHeightChanged(e.target.value));

  resizeScaleChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const scale = parseFloat(chip.getAttribute('data-scale'));
      if (originalWidth > 0 && originalHeight > 0 && scale > 0) {
        const targetW = Math.round(originalWidth * scale);
        const targetH = Math.round(originalHeight * scale);
        sliderWidth.value = targetW;
        inputResizeWidth.value = targetW;
        xPctBadge.textContent = `(${Math.round(scale * 100)}%)`;
        sliderHeight.value = targetH;
        inputResizeHeight.value = targetH;
        yPctBadge.textContent = `(${Math.round(scale * 100)}%)`;
        resizeScaleChips.forEach(c => c.classList.remove('active-chip'));
        chip.classList.add('active-chip');
        if (activeToolKey === 'resize') rebuildLivePreviewSequence(false);
      }
    });
  });

  function highlightActiveResizeChip(pct) {
    resizeScaleChips.forEach(chip => {
      const chipScale = Math.round(parseFloat(chip.getAttribute('data-scale')) * 100);
      chip.classList.toggle('active-chip', chipScale === pct);
    });
  }

  btnResizeGo.addEventListener('click', () => {
    const targetW = parseInt(inputResizeWidth.value, 10);
    const targetH = parseInt(inputResizeHeight.value, 10);
    if (isNaN(targetW) || isNaN(targetH) || targetW < 1 || targetH < 1) {
      showToast('⚠️ 올바른 가로/세로 크기를 입력해 주세요.', 3000);
      return;
    }

    runToolJob(
      {
        panelTitle: 'Resized GIF',
        icon: 'fa-expand',
        goBtn: btnResizeGo,
        startMessage: 'GIF 프레임 리사이즈 준비 중...',
        makeDownloadName: (orig) => `Resized_${orig}`,
        doneToast: (r) => `🎉 Resized GIF (${r.width}×${r.height}) 생성 완료!`
      },
      (decoded, onProgress) => window.GifEngine.resizeGifAnimation(decoded, targetW, targetH, onProgress)
    );
  });

  // ==========================================================================
  // Tool 2: Crop Logic
  // ==========================================================================
  function getSelectedCropAspectRatio() {
    if (cropState.ratioKey === 'custom') {
      const rw = Math.max(1, parseFloat(cropCustomW.value) || 1);
      const rh = Math.max(1, parseFloat(cropCustomH.value) || 1);
      return rw / rh;
    }
    const [rw, rh] = cropState.ratioKey.split(':').map(Number);
    return (rw || 1) / (rh || 1);
  }

  function updateCropEstimate() {
    if (!originalWidth || !originalHeight) {
      cropEstimateText.textContent = '예상 해상도: -';
      return;
    }
    const ratio = getSelectedCropAspectRatio();
    const origRatio = originalWidth / originalHeight;
    let outW = originalWidth, outH = originalHeight;
    if (cropState.mode === 'cover') {
      if (origRatio > ratio) {
        outH = originalHeight;
        outW = Math.max(1, Math.round(originalHeight * ratio));
      } else {
        outW = originalWidth;
        outH = Math.max(1, Math.round(originalWidth / ratio));
      }
      cropEstimateText.textContent = `예상 출력: ${outW} × ${outH} px (빈 공간 없이 크롭)`;
    } else {
      if (origRatio > ratio) {
        outW = originalWidth;
        outH = Math.max(1, Math.round(originalWidth / ratio));
      } else {
        outH = originalHeight;
        outW = Math.max(1, Math.round(originalHeight * ratio));
      }
      cropEstimateText.textContent = `예상 출력: ${outW} × ${outH} px (여백 ${cropState.bgColor} 채움)`;
    }
    if (activeToolKey === 'crop') rebuildLivePreviewSequence(false);
  }

  cropRatioChips.forEach(chip => {
    chip.addEventListener('click', () => {
      cropState.ratioKey = chip.dataset.ratio;
      cropRatioChips.forEach(c => c.classList.toggle('active', c === chip));
      cropCustomRatioRow.style.display = cropState.ratioKey === 'custom' ? 'flex' : 'none';
      updateCropEstimate();
    });
  });

  [cropCustomW, cropCustomH].forEach(el => {
    el.addEventListener('input', updateCropEstimate);
  });

  cropModeRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      cropState.mode = radio.value;
      cropModeCoverLabel.classList.toggle('active', cropState.mode === 'cover');
      cropModeContainLabel.classList.toggle('active', cropState.mode === 'contain');
      cropBgColorRow.style.display = cropState.mode === 'contain' ? 'flex' : 'none';
      updateCropEstimate();
    });
  });

  cropBgColorInput.addEventListener('input', (e) => {
    cropState.bgColor = e.target.value;
    cropQuickColors.forEach(d => d.classList.toggle('active', d.dataset.color.toLowerCase() === cropState.bgColor.toLowerCase()));
    updateCropEstimate();
  });

  cropQuickColors.forEach(dot => {
    dot.addEventListener('click', () => {
      cropState.bgColor = dot.dataset.color;
      cropBgColorInput.value = cropState.bgColor;
      cropQuickColors.forEach(d => d.classList.toggle('active', d === dot));
      updateCropEstimate();
    });
  });

  btnCropGo.addEventListener('click', () => {
    const aspectRatio = getSelectedCropAspectRatio();
    runToolJob(
      {
        panelTitle: 'Cropped GIF',
        icon: 'fa-crop-simple',
        goBtn: btnCropGo,
        startMessage: 'GIF 비율 크롭 준비 중...',
        makeDownloadName: (orig) => `Cropped_${orig}`,
        doneToast: (r) => `✂️ Cropped GIF (${r.width}×${r.height}) 생성 완료!`
      },
      (decoded, onProgress) => window.GifEngine.cropGifAnimation(
        decoded,
        { aspectRatio, mode: cropState.mode, bgColor: cropState.bgColor },
        onProgress
      )
    );
  });

  // ==========================================================================
  // Tool 3: Downsizing Logic
  // ==========================================================================
  function updateDownsizePreview() {
    const pct = parseInt(sliderDownsizeScale.value, 10) || 70;
    downsizeScalePctLabel.textContent = `${pct}%`;
    if (originalWidth > 0 && originalHeight > 0) {
      const w = Math.max(1, Math.round(originalWidth * (pct / 100)));
      const h = Math.max(1, Math.round(originalHeight * (pct / 100)));
      downsizeDimPreview.textContent = `${w} × ${h} px`;
    } else {
      downsizeDimPreview.textContent = '-';
    }
    if (activeToolKey === 'downsizing') rebuildLivePreviewSequence(false);
  }

  chkDownsizeScale.addEventListener('change', () => {
    downsizeScaleDetail.style.display = chkDownsizeScale.checked ? 'block' : 'none';
    updateDownsizePreview();
  });
  chkDownsizeDropFrames.addEventListener('change', () => {
    downsizeDropDetail.style.display = chkDownsizeDropFrames.checked ? 'block' : 'none';
    if (activeToolKey === 'downsizing') rebuildLivePreviewSequence(true);
  });
  chkDownsizeReduceRes.addEventListener('change', () => {
    downsizeResDetail.style.display = chkDownsizeReduceRes.checked ? 'block' : 'none';
    if (activeToolKey === 'downsizing') rebuildLivePreviewSequence(false);
  });
  sliderDownsizeScale.addEventListener('input', updateDownsizePreview);

  downsizeDropChips.forEach(chip => {
    chip.addEventListener('click', () => {
      downsizeState.dropMode = parseInt(chip.dataset.drop, 10);
      downsizeDropChips.forEach(c => c.classList.toggle('active', c === chip));
      if (activeToolKey === 'downsizing') rebuildLivePreviewSequence(true);
    });
  });

  downsizeQualityChips.forEach(chip => {
    chip.addEventListener('click', () => {
      downsizeState.qualityLevel = chip.dataset.quality;
      downsizeQualityChips.forEach(c => c.classList.toggle('active', c === chip));
      if (activeToolKey === 'downsizing') rebuildLivePreviewSequence(false);
    });
  });

  btnDownsizeGo.addEventListener('click', () => {
    const scaleEnabled = chkDownsizeScale.checked;
    const dropFramesEnabled = chkDownsizeDropFrames.checked;
    const reduceResEnabled = chkDownsizeReduceRes.checked;

    if (!scaleEnabled && !dropFramesEnabled && !reduceResEnabled) {
      showToast('⚠️ 최소 1개 이상의 용량 축소 방법을 체크해 주세요.', 3000);
      return;
    }

    runToolJob(
      {
        panelTitle: 'Downsized GIF',
        icon: 'fa-compress',
        goBtn: btnDownsizeGo,
        startMessage: 'GIF 용량 축소 준비 중...',
        makeDownloadName: (orig) => `Downsized_${orig}`,
        doneToast: (r) => `📉 Downsized GIF (${formatFileSize(r.sizeBytes)}) 생성 완료!`
      },
      (decoded, onProgress) => window.GifEngine.downsizeGifAnimation(
        decoded,
        {
          scaleEnabled,
          scalePercent: parseInt(sliderDownsizeScale.value, 10),
          dropFramesEnabled,
          dropMode: downsizeState.dropMode,
          reduceResEnabled,
          qualityLevel: downsizeState.qualityLevel
        },
        onProgress
      )
    );
  });

  // ==========================================================================
  // Tool 4: Format Convert (MP4 / JPG) Logic
  // ==========================================================================
  async function initJpgFramePicker() {
    if (!currentFile) return;
    try {
      const decoded = await getDecodedGif();
      const total = decoded.frames.length;
      sliderJpgFrame.min = 1;
      sliderJpgFrame.max = total;
      if (parseInt(sliderJpgFrame.value, 10) > total) {
        sliderJpgFrame.value = 1;
      }
      renderSelectedJpgFramePreview();
    } catch (err) {
      console.warn('JPG frame preview init failed:', err);
    }
  }

  function renderSelectedJpgFramePreview() {
    if (!cachedDecodedGif) return;
    const total = cachedDecodedGif.frames.length;
    const idx = Math.max(1, Math.min(total, parseInt(sliderJpgFrame.value, 10) || 1));
    jpgFrameIdxLabel.textContent = `${idx} / ${total}`;
    drawDecodedFrameToCanvas(jpgFramePreviewCanvas, cachedDecodedGif.frames[idx - 1]);
    if (activeToolKey === 'convert') rebuildLivePreviewSequence(true);
  }

  convertFormatTabs.forEach(tab => {
    tab.addEventListener('click', async () => {
      convertState.format = tab.dataset.format;
      convertFormatTabs.forEach(t => t.classList.toggle('active', t === tab));
      convertMp4Options.style.display = convertState.format === 'mp4' ? 'block' : 'none';
      convertJpgOptions.style.display = convertState.format === 'jpg' ? 'block' : 'none';
      if (convertState.format === 'jpg') {
        await initJpgFramePicker();
      }
      if (activeToolKey === 'convert') rebuildLivePreviewSequence(true);
    });
  });

  convertMp4LoopChips.forEach(chip => {
    chip.addEventListener('click', () => {
      convertState.mp4Loops = parseInt(chip.dataset.loops, 10) || 1;
      convertMp4LoopChips.forEach(c => c.classList.toggle('active', c === chip));
      if (activeToolKey === 'convert') rebuildLivePreviewSequence(false);
    });
  });

  convertMp4BgColor.addEventListener('input', () => {
    if (activeToolKey === 'convert') rebuildLivePreviewSequence(false);
  });

  jpgModeRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      convertState.jpgMode = radio.value;
      jpgModeSingleLabel.classList.toggle('active', convertState.jpgMode === 'single');
      jpgModeAllLabel.classList.toggle('active', convertState.jpgMode === 'all');
      jpgSingleFrameBox.style.display = convertState.jpgMode === 'single' ? 'block' : 'none';
      if (activeToolKey === 'convert') rebuildLivePreviewSequence(true);
    });
  });

  sliderJpgFrame.addEventListener('input', renderSelectedJpgFramePreview);
  sliderJpgQuality.addEventListener('input', () => {
    jpgQualityLabel.textContent = `${sliderJpgQuality.value}%`;
    if (activeToolKey === 'convert') rebuildLivePreviewSequence(false);
  });

  btnConvertGo.addEventListener('click', () => {
    const stripExt = (name) => name.replace(/\.gif$/i, '');

    if (convertState.format === 'mp4') {
      runToolJob(
        {
          panelTitle: 'Converted Video (MP4)',
          icon: 'fa-video',
          goBtn: btnConvertGo,
          startMessage: 'MP4 동영상 인코딩 준비 중...',
          makeDownloadName: (orig, result) => `Converted_${stripExt(orig)}.${result.ext || 'mp4'}`,
          doneToast: (r) => r.isFallbackWebm
            ? '🎬 브라우저가 MP4 녹화를 미지원하여 WebM으로 변환 완료되었습니다.'
            : `🎬 MP4 동영상 (${formatFileSize(r.sizeBytes)}) 변환 완료!`
        },
        (decoded, onProgress) => window.GifEngine.convertGifToMp4(
          decoded,
          { loops: convertState.mp4Loops, bgColor: convertMp4BgColor.value },
          onProgress
        )
      );
    } else {
      const frameIdx = Math.max(0, (parseInt(sliderJpgFrame.value, 10) || 1) - 1);
      const quality = (parseInt(sliderJpgQuality.value, 10) || 92) / 100;
      const isAll = convertState.jpgMode === 'all';

      runToolJob(
        {
          panelTitle: isAll ? 'Converted JPGs (ZIP)' : 'Converted JPG',
          icon: 'fa-image',
          goBtn: btnConvertGo,
          startMessage: 'JPG 이미지 변환 준비 중...',
          downloadLabel: isAll ? 'Download ZIP' : 'Download JPG',
          makeDownloadName: (orig) => isAll
            ? `Converted_${stripExt(orig)}_jpg.zip`
            : `Converted_${stripExt(orig)}_frame${frameIdx + 1}.jpg`,
          doneToast: (r) => isAll
            ? `🖼️ 전체 ${r.frameCount}장 JPG (ZIP) 변환 완료!`
            : `🖼️ JPG 이미지 (${formatFileSize(r.sizeBytes)}) 변환 완료!`
        },
        (decoded, onProgress) => window.GifEngine.convertGifToJpg(
          decoded,
          { mode: convertState.jpgMode, frameIndex: frameIdx, quality },
          onProgress
        )
      );
    }
  });

  // ==========================================================================
  // Tool 5: Rotate & Flip Logic
  // ==========================================================================
  function updateRotatePreview() {
    const transforms = [];
    if (rotateState.flipH) transforms.push('scaleX(-1)');
    if (rotateState.flipV) transforms.push('scaleY(-1)');
    if (rotateState.angle !== 0) transforms.push(`rotate(${rotateState.angle}deg)`);
    rotatePreviewImg.style.transform = transforms.length > 0 ? transforms.join(' ') : 'none';

    const labels = [];
    if (rotateState.angle !== 0) labels.push(`${rotateState.angle}° 회전`);
    if (rotateState.flipH) labels.push('좌우 반전');
    if (rotateState.flipV) labels.push('상하 반전');
    rotateSummaryText.textContent = labels.length > 0
      ? `현재 설정: ${labels.join(' + ')}`
      : '현재 설정: 변경 없음';

    if (activeToolKey === 'rotate') rebuildLivePreviewSequence(false);
  }

  rotateAngleChips.forEach(chip => {
    chip.addEventListener('click', () => {
      rotateState.angle = parseInt(chip.dataset.angle, 10) || 0;
      rotateAngleChips.forEach(c => c.classList.toggle('active', c === chip));
      updateRotatePreview();
    });
  });

  btnFlipH.addEventListener('click', () => {
    rotateState.flipH = !rotateState.flipH;
    btnFlipH.classList.toggle('active', rotateState.flipH);
    updateRotatePreview();
  });

  btnFlipV.addEventListener('click', () => {
    rotateState.flipV = !rotateState.flipV;
    btnFlipV.classList.toggle('active', rotateState.flipV);
    updateRotatePreview();
  });

  btnRotateGo.addEventListener('click', () => {
    if (rotateState.angle === 0 && !rotateState.flipH && !rotateState.flipV) {
      showToast('⚠️ 회전 각도 또는 상하/좌우 반전을 선택해 주세요.', 3000);
      return;
    }

    runToolJob(
      {
        panelTitle: 'Rotated GIF',
        icon: 'fa-rotate-right',
        goBtn: btnRotateGo,
        startMessage: 'GIF 회전/반전 처리 준비 중...',
        makeDownloadName: (orig) => `Rotated_${orig}`,
        doneToast: (r) => `🔄 Rotated GIF (${r.width}×${r.height}) 생성 완료!`
      },
      (decoded, onProgress) => window.GifEngine.rotateGifAnimation(decoded, { ...rotateState }, onProgress)
    );
  });

  // ==========================================================================
  // Tool 6: Optimize Logic
  // ==========================================================================
  optimizeLevelRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      syncRadioCardStyles(optimizeLevelRadios, optimizeLevelCards);
      if (activeToolKey === 'optimize') rebuildLivePreviewSequence(false);
    });
  });

  btnOptimizeGo.addEventListener('click', () => {
    const selected = document.querySelector('input[name="optimizeLevel"]:checked');
    const level = selected ? selected.value : 'lossless';

    runToolJob(
      {
        panelTitle: 'Optimized GIF',
        icon: 'fa-wand-magic-sparkles',
        goBtn: btnOptimizeGo,
        startMessage: 'GIF 프레임 차분 및 팔레트 최적화 준비 중...',
        makeDownloadName: (orig) => `Optimized_${orig}`,
        doneToast: (r) => `✨ 최적화 완료! (${formatFileSize(r.sizeBytes)})`
      },
      (decoded, onProgress) => window.GifEngine.optimizeGifAnimation(decoded, { level }, onProgress)
    );
  });

  // ==========================================================================
  // Tool 7: Reverse Logic
  // ==========================================================================
  function updateReverseEstimate() {
    const selected = document.querySelector('input[name="reverseMode"]:checked');
    const isBoomerang = selected && selected.value === 'boomerang';
    const fc = originalMeta.frameCount || 0;
    const dur = originalMeta.durationSec || 0;
    if (fc > 0) {
      if (isBoomerang && fc > 2) {
        const totalFc = fc * 2 - 2;
        const totalDur = Number((dur * (totalFc / fc)).toFixed(2));
        reverseEstimateText.textContent = `왕복 부메랑: 총 ${totalFc} 프레임 (예상 ${totalDur}초)`;
      } else {
        reverseEstimateText.textContent = `역재생: 총 ${fc} 프레임 역순 배치 (예상 ${dur}초)`;
      }
    }
    if (activeToolKey === 'reverse') rebuildLivePreviewSequence(true);
  }

  reverseModeRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      syncRadioCardStyles(reverseModeRadios, reverseModeCards);
      updateReverseEstimate();
    });
  });

  btnReverseGo.addEventListener('click', () => {
    const selected = document.querySelector('input[name="reverseMode"]:checked');
    const boomerang = selected && selected.value === 'boomerang';

    runToolJob(
      {
        panelTitle: boomerang ? 'Boomerang GIF' : 'Reversed GIF',
        icon: 'fa-backward',
        goBtn: btnReverseGo,
        startMessage: 'GIF 역재생 프레임 구성 중...',
        makeDownloadName: (orig) => `Reversed_${orig}`,
        doneToast: () => boomerang ? '🔁 부메랑 GIF 생성 완료!' : '⏪ 역재생 GIF 생성 완료!'
      },
      (decoded, onProgress) => window.GifEngine.reverseGifAnimation(decoded, { boomerang }, onProgress)
    );
  });

  // ==========================================================================
  // Tool 8: Speed Logic
  // ==========================================================================
  function updateSpeedEstimate() {
    const fc = originalMeta.frameCount || 0;
    const dur = originalMeta.durationSec || 0;
    if (!fc) {
      speedEstimateText.textContent = '예상 재생시간: -';
      return;
    }

    if (speedState.mode === 'multiplier') {
      const mult = parseFloat(sliderSpeedMult.value) || 1.0;
      const newDur = Math.max(0.05, dur / mult);
      const newFps = originalMeta.fps > 0 ? Math.min(50, originalMeta.fps * mult) : 10;
      speedEstimateText.textContent = `예상 재생시간: ${newDur.toFixed(2)}초 (약 ${newFps.toFixed(1)} FPS, ${mult.toFixed(2)}x)`;
    } else {
      const targetFps = parseInt(sliderSpeedFps.value, 10) || 15;
      const newDur = fc / targetFps;
      speedEstimateText.textContent = `예상 재생시간: ${newDur.toFixed(2)}초 (${targetFps} FPS 고정)`;
    }
    if (activeToolKey === 'speed') rebuildLivePreviewSequence(false);
  }

  speedModeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      speedState.mode = tab.dataset.speedMode;
      speedModeTabs.forEach(t => t.classList.toggle('active', t === tab));
      speedMultiplierBox.style.display = speedState.mode === 'multiplier' ? 'block' : 'none';
      speedFpsBox.style.display = speedState.mode === 'fps' ? 'block' : 'none';
      updateSpeedEstimate();
    });
  });

  sliderSpeedMult.addEventListener('input', () => {
    const val = parseFloat(sliderSpeedMult.value);
    speedMultValueLabel.textContent = `${val.toFixed(2).replace(/\.00$/, '.0')}x`;
    speedPresetChips.forEach(c => c.classList.toggle('active-chip', Math.abs(parseFloat(c.dataset.mult) - val) < 0.01));
    updateSpeedEstimate();
  });

  speedPresetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const mult = parseFloat(chip.dataset.mult);
      sliderSpeedMult.value = mult;
      speedMultValueLabel.textContent = `${mult}x`;
      speedPresetChips.forEach(c => c.classList.toggle('active-chip', c === chip));
      updateSpeedEstimate();
    });
  });

  sliderSpeedFps.addEventListener('input', () => {
    speedFpsValueLabel.textContent = `${sliderSpeedFps.value} FPS`;
    updateSpeedEstimate();
  });

  btnSpeedGo.addEventListener('click', () => {
    const mult = parseFloat(sliderSpeedMult.value) || 1.0;
    const targetFps = parseInt(sliderSpeedFps.value, 10) || 15;

    runToolJob(
      {
        panelTitle: 'Speed Adjusted GIF',
        icon: 'fa-gauge-high',
        goBtn: btnSpeedGo,
        startMessage: 'GIF 재생 속도 변경 준비 중...',
        makeDownloadName: (orig) => `Speed_${orig}`,
        doneToast: (r) => `⚡ 속도 조절 완료! (${r.fps} FPS / ${r.durationSec}초)`
      },
      (decoded, onProgress) => window.GifEngine.changeSpeedGifAnimation(
        decoded,
        { mode: speedState.mode, speedMultiplier: mult, targetFps },
        onProgress
      )
    );
  });

  // ==========================================================================
  // Tool 9: Cut (Trim Segment) Logic
  // ==========================================================================
  async function initCutPanelFrames() {
    if (!currentFile) return;
    try {
      const decoded = await getDecodedGif();
      const total = decoded.frames.length;

      [sliderCutStart, sliderCutEnd, inputCutStart, inputCutEnd].forEach(el => {
        el.min = 1;
        el.max = total;
      });
      cutTotalFramesUnit1.textContent = `/ ${total}`;
      cutTotalFramesUnit2.textContent = `/ ${total}`;

      sliderCutStart.value = 1;
      inputCutStart.value = 1;
      sliderCutEnd.value = total;
      inputCutEnd.value = total;

      updateCutPreviews();
    } catch (err) {
      console.warn('Cut frame init failed:', err);
    }
  }

  function updateCutPreviews() {
    if (!cachedDecodedGif) return;
    const total = cachedDecodedGif.frames.length;
    let s = Math.max(1, Math.min(total, parseInt(sliderCutStart.value, 10) || 1));
    let e = Math.max(1, Math.min(total, parseInt(sliderCutEnd.value, 10) || total));

    if (s > e) e = s;

    sliderCutStart.value = s;
    inputCutStart.value = s;
    sliderCutEnd.value = e;
    inputCutEnd.value = e;
    cutStartBadge.textContent = s;
    cutEndBadge.textContent = e;

    drawDecodedFrameToCanvas(cutStartCanvas, cachedDecodedGif.frames[s - 1]);
    drawDecodedFrameToCanvas(cutEndCanvas, cachedDecodedGif.frames[e - 1]);

    let delayCentis = 0;
    for (let i = s - 1; i <= e - 1; i++) {
      delayCentis += cachedDecodedGif.frames[i].delayCentis;
    }
    const segCount = e - s + 1;
    const segSec = (delayCentis / 100).toFixed(2);
    cutEstimateText.textContent = `선택 구간: #${s} ~ #${e} (총 ${segCount} 프레임 / 약 ${segSec}초)`;

    if (activeToolKey === 'cut') rebuildLivePreviewSequence(true);
  }

  sliderCutStart.addEventListener('input', () => {
    const s = parseInt(sliderCutStart.value, 10);
    if (s > parseInt(sliderCutEnd.value, 10)) sliderCutEnd.value = s;
    updateCutPreviews();
  });
  inputCutStart.addEventListener('change', () => {
    sliderCutStart.value = inputCutStart.value;
    if (parseInt(sliderCutStart.value, 10) > parseInt(sliderCutEnd.value, 10)) {
      sliderCutEnd.value = sliderCutStart.value;
    }
    updateCutPreviews();
  });

  sliderCutEnd.addEventListener('input', () => {
    const e = parseInt(sliderCutEnd.value, 10);
    if (e < parseInt(sliderCutStart.value, 10)) sliderCutStart.value = e;
    updateCutPreviews();
  });
  inputCutEnd.addEventListener('change', () => {
    sliderCutEnd.value = inputCutEnd.value;
    if (parseInt(sliderCutEnd.value, 10) < parseInt(sliderCutStart.value, 10)) {
      sliderCutStart.value = sliderCutEnd.value;
    }
    updateCutPreviews();
  });

  btnCutGo.addEventListener('click', () => {
    const startFrame = Math.max(0, (parseInt(inputCutStart.value, 10) || 1) - 1);
    const endFrame = Math.max(startFrame, (parseInt(inputCutEnd.value, 10) || 1) - 1);

    runToolJob(
      {
        panelTitle: 'Cut GIF',
        icon: 'fa-scissors',
        goBtn: btnCutGo,
        startMessage: '선택 구간 자르기 준비 중...',
        makeDownloadName: (orig) => `Cut_${orig}`,
        doneToast: (r) => `✂️ 구간 자르기 완료! (${r.frameCount} 프레임 / ${r.durationSec}초)`
      },
      (decoded, onProgress) => window.GifEngine.cutGifAnimation(decoded, { startFrame, endFrame }, onProgress)
    );
  });

  // ==========================================================================
  // Accordion Toggle for Left Panels
  // ==========================================================================
  toggleOriginalGifBtn.addEventListener('click', () => {
    const isClosed = originalGifBody.style.display === 'none';
    originalGifBody.style.display = isClosed ? 'block' : 'none';
    toggleOriginalGifBtn.classList.toggle('collapsed', !isClosed);
  });

  toggleResizedGifBtn.addEventListener('click', () => {
    const isClosed = resizedGifBody.style.display === 'none';
    resizedGifBody.style.display = isClosed ? 'block' : 'none';
    toggleResizedGifBtn.classList.toggle('collapsed', !isClosed);
  });

  // ==========================================================================
  // Download Handlers
  // ==========================================================================
  stageDownloadBtn.addEventListener('click', () => {
    if (!currentFile || !currentObjectUrl) {
      showToast('⚠️ 다운로드할 GIF 파일이 없습니다.', 3000);
      return;
    }
    triggerFileDownload(currentObjectUrl, currentFile.name || 'original.gif');
    showToast('💾 원본 GIF 다운로드를 시작했습니다!', 3000);
  });

  resizedDownloadBtn.addEventListener('click', () => {
    if (!resultBlob || !resultDataUrl) {
      showToast('⚠️ 먼저 <Go!>를 눌러 결과 파일을 생성해 주세요.', 3000);
      return;
    }
    triggerFileDownload(resultDataUrl, resultDownloadName);
    showToast(`💾 ${resultDownloadName} 다운로드가 시작되었습니다!`, 3500);
  });

  function triggerFileDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // ==========================================================================
  // Stage Zoom Handlers
  // ==========================================================================
  function updateZoom() {
    activeGifImg.style.transform = `scale(${currentZoom})`;
  }

  zoomInBtn.addEventListener('click', () => {
    if (currentZoom < 2.5) {
      currentZoom = Math.min(2.5, +(currentZoom + 0.25).toFixed(2));
      updateZoom();
    }
  });

  zoomOutBtn.addEventListener('click', () => {
    if (currentZoom > 0.25) {
      currentZoom = Math.max(0.25, +(currentZoom - 0.25).toFixed(2));
      updateZoom();
    }
  });

  function resetZoom() {
    currentZoom = 1.0;
    updateZoom();
  }
  resetZoomBtn.addEventListener('click', resetZoom);

  // ==========================================================================
  // Utility Functions
  // ==========================================================================
  function syncRadioCardStyles(radios, cards) {
    radios.forEach((radio, idx) => {
      if (cards[idx]) cards[idx].classList.toggle('active', radio.checked);
    });
  }

  function formatFileSize(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  let toastTimeout = null;
  function showToast(message, duration = 3000) {
    if (!toastPopup) return;
    toastPopup.textContent = message;
    toastPopup.style.display = 'flex';
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastPopup.style.display = 'none';
    }, duration);
  }

  // ==========================================================================
  // 8. Images -> GIF Creator Module (JPG/PNG/WebP + Order + Fit + Fade)
  // ==========================================================================
  const creatorFileInput = document.getElementById('creatorFileInput');
  const tabModeEdit = document.getElementById('tabModeEdit');
  const tabModeCreate = document.getElementById('tabModeCreate');
  const editDropzoneCard = document.getElementById('editDropzoneCard');
  const creatorDropzoneCard = document.getElementById('creatorDropzoneCard');
  const creatorDropzone = document.getElementById('creatorDropzone');
  const creatorChooseFilesBtn = document.getElementById('creatorChooseFilesBtn');
  const btnSwitchToCreator = document.getElementById('btnSwitchToCreator');
  const btnSwitchToEditor = document.getElementById('btnSwitchToEditor');

  const creatorView = document.getElementById('creatorView');
  const creatorCountPill = document.getElementById('creatorCountPill');
  const creatorDimPill = document.getElementById('creatorDimPill');
  const btnCreatorAddMoreTop = document.getElementById('btnCreatorAddMoreTop');
  const btnCreatorAddMore = document.getElementById('btnCreatorAddMore');
  const btnCreatorReset = document.getElementById('btnCreatorReset');

  const creatorPreviewCanvas = document.getElementById('creatorPreviewCanvas');
  const creatorLiveBadge = document.getElementById('creatorLiveBadge');
  const creatorPlayBtn = document.getElementById('creatorPlayBtn');
  const creatorPlayIcon = document.getElementById('creatorPlayIcon');
  const creatorMetaDim = document.getElementById('creatorMetaDim');
  const creatorMetaFrames = document.getElementById('creatorMetaFrames');
  const creatorMetaDuration = document.getElementById('creatorMetaDuration');

  const creatorResultCard = document.getElementById('creatorResultCard');
  const creatorResultBody = document.getElementById('creatorResultBody');
  const toggleCreatorResultBtn = document.getElementById('toggleCreatorResultBtn');
  const creatorResultDimBadge = document.getElementById('creatorResultDimBadge');
  const btnEditCreatedGif = document.getElementById('btnEditCreatedGif');
  const btnCreatorDownload = document.getElementById('btnCreatorDownload');
  const creatorProgressWrap = document.getElementById('creatorProgressWrap');
  const creatorProgressText = document.getElementById('creatorProgressText');
  const creatorProgressFill = document.getElementById('creatorProgressFill');
  const creatorProgressPct = document.getElementById('creatorProgressPct');
  const creatorResultViewport = document.getElementById('creatorResultViewport');
  const creatorResultImg = document.getElementById('creatorResultImg');
  const creatorResultDashboard = document.getElementById('creatorResultDashboard');
  const crFileSize = document.getElementById('crFileSize');
  const crResolution = document.getElementById('crResolution');
  const crFps = document.getElementById('crFps');
  const crFrameCount = document.getElementById('crFrameCount');
  const crDuration = document.getElementById('crDuration');

  const creatorFrameList = document.getElementById('creatorFrameList');
  const creatorWidthInput = document.getElementById('creatorWidthInput');
  const creatorHeightInput = document.getElementById('creatorHeightInput');
  const creatorSizePresets = document.querySelectorAll('#creatorSizePresets .scale-chip');
  const creatorFitTabs = document.querySelectorAll('#creatorFitTabs .seg-tab');
  const creatorBgColorRow = document.getElementById('creatorBgColorRow');
  const creatorBgColorInput = document.getElementById('creatorBgColorInput');
  const creatorQuickColors = document.querySelectorAll('#creatorQuickColors .color-dot');
  const sliderCreatorDelay = document.getElementById('sliderCreatorDelay');
  const creatorDelayLabel = document.getElementById('creatorDelayLabel');
  const creatorDelayPresets = document.querySelectorAll('#creatorDelayPresets .scale-chip');
  const creatorLoopTabs = document.querySelectorAll('#creatorLoopTabs .seg-tab');
  const chkCreatorFade = document.getElementById('chkCreatorFade');
  const creatorFadeDetail = document.getElementById('creatorFadeDetail');
  const creatorFadeStepChips = document.querySelectorAll('#creatorFadeStepChips .option-chip');
  const creatorFadeSpeedChips = document.querySelectorAll('#creatorFadeSpeedChips .option-chip');
  const chkCreatorFadeLoopEnd = document.getElementById('chkCreatorFadeLoopEnd');
  const btnCreatorGo = document.getElementById('btnCreatorGo');

  // Creator State
  let creatorItems = []; // [{ id, name, objectUrl, source: Image, width, height }]
  let creatorNextId = 1;
  let creatorSettings = {
    width: 640,
    height: 480,
    fitMode: 'contain',
    bgColor: '#000000',
    frameDelayCentis: 60,
    boomerang: false,
    fadeEnabled: false,
    fadeSteps: 5,
    fadeStepDelayCentis: 6,
    fadeLoopEnd: true
  };
  let creatorResultBlob = null;
  let creatorResultUrl = null;
  let creatorDownloadName = 'Created_GIF.gif';
  let isCreatorEncoding = false;
  let draggedFrameIndex = null;

  // Creator Live Preview Player State
  const creatorPreviewCtx = creatorPreviewCanvas.getContext('2d');
  let creatorPreviewTimer = null;
  let creatorPreviewPlaying = true;
  let creatorPreviewTimeline = [];
  let creatorPreviewPos = 0;
  let creatorPreviewSession = 0;

  function setUploadModeTab(mode) {
    const isCreate = mode === 'create';
    tabModeEdit.classList.toggle('active', !isCreate);
    tabModeCreate.classList.toggle('active', isCreate);
    editDropzoneCard.style.display = isCreate ? 'none' : 'block';
    creatorDropzoneCard.style.display = isCreate ? 'block' : 'none';
  }

  tabModeEdit.addEventListener('click', () => setUploadModeTab('edit'));
  tabModeCreate.addEventListener('click', () => setUploadModeTab('create'));

  btnSwitchToCreator.addEventListener('click', () => {
    stopLivePreview(true);
    workspaceView.style.display = 'none';
    if (creatorItems.length > 0) {
      uploadView.style.display = 'none';
      creatorView.style.display = 'block';
      rebuildCreatorLivePreview(true);
    } else {
      creatorView.style.display = 'none';
      uploadView.style.display = 'flex';
      setUploadModeTab('create');
    }
  });

  btnSwitchToEditor.addEventListener('click', () => {
    stopCreatorPreview();
    creatorView.style.display = 'none';
    if (currentFile) {
      uploadView.style.display = 'none';
      workspaceView.style.display = 'block';
    } else {
      workspaceView.style.display = 'none';
      uploadView.style.display = 'flex';
      setUploadModeTab('edit');
    }
  });

  // Creator File Input & Dropzone Handlers
  creatorFileInput.addEventListener('click', (e) => e.stopPropagation());

  function openCreatorFilePicker() {
    creatorFileInput.value = '';
    creatorFileInput.click();
  }

  creatorChooseFilesBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openCreatorFilePicker();
  });

  creatorDropzone.addEventListener('click', (e) => {
    if (e.target === creatorFileInput) return;
    openCreatorFilePicker();
  });

  btnCreatorAddMoreTop.addEventListener('click', openCreatorFilePicker);
  btnCreatorAddMore.addEventListener('click', openCreatorFilePicker);

  ['dragenter', 'dragover'].forEach(name => {
    creatorDropzone.addEventListener(name, (e) => {
      e.preventDefault();
      e.stopPropagation();
      creatorDropzone.classList.add('dragover');
    });
  });

  ['dragleave', 'dragend'].forEach(name => {
    creatorDropzone.addEventListener(name, (e) => {
      e.preventDefault();
      e.stopPropagation();
      creatorDropzone.classList.remove('dragover');
    });
  });

  creatorDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    creatorDropzone.classList.remove('dragover');
    const files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length > 0) {
      handleCreatorFiles(files);
    }
  });

  creatorFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleCreatorFiles(e.target.files);
    }
  });

  function loadImageFileItem(file) {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({
          id: creatorNextId++,
          name: file.name,
          objectUrl,
          source: img,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error(`${file.name} 이미지를 읽을 수 없습니다.`));
      };
      img.src = objectUrl;
    });
  }

  async function handleCreatorFiles(fileList) {
    const validFiles = Array.from(fileList).filter(f => {
      const lower = f.name.toLowerCase();
      return (
        f.type.startsWith('image/') && f.type !== 'image/gif' && f.type !== 'image/svg+xml'
      ) || /\.(jpe?g|png|webp|bmp)$/i.test(lower);
    });

    if (validFiles.length === 0) {
      showToast('⚠️ JPG, PNG, WebP, BMP 이미지 파일을 선택해 주세요.', 3500);
      return;
    }

    const wasEmpty = creatorItems.length === 0;
    let addedCount = 0;

    for (const file of validFiles) {
      try {
        const item = await loadImageFileItem(file);
        creatorItems.push(item);
        addedCount++;
      } catch (err) {
        console.warn(err);
      }
    }

    if (addedCount === 0) {
      showToast('❌ 이미지를 불러오지 못했습니다.', 3500);
      return;
    }

    if (wasEmpty && creatorItems.length > 0) {
      applyFirstImageBaseSize();
    }

    uploadView.style.display = 'none';
    workspaceView.style.display = 'none';
    creatorView.style.display = 'block';

    renderCreatorFrameList();
    updateCreatorHeaderPills();
    rebuildCreatorLivePreview(true);
    showToast(`🖼️ 이미지 ${addedCount}장 추가 완료! (총 ${creatorItems.length}장)`, 3000);
  }

  function applyFirstImageBaseSize() {
    if (creatorItems.length === 0) return;
    let w = creatorItems[0].width;
    let h = creatorItems[0].height;
    const MAX_AUTO = 800;
    if (Math.max(w, h) > MAX_AUTO) {
      const s = MAX_AUTO / Math.max(w, h);
      w = Math.max(32, Math.round(w * s));
      h = Math.max(32, Math.round(h * s));
    }
    creatorSettings.width = w;
    creatorSettings.height = h;
    creatorWidthInput.value = w;
    creatorHeightInput.value = h;
    creatorSizePresets.forEach(c => c.classList.toggle('active-chip', c.dataset.csize === 'first'));
  }

  function updateCreatorHeaderPills() {
    creatorCountPill.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${creatorItems.length}장`;
    creatorDimPill.innerHTML = `<i class="fa-solid fa-expand"></i> ${creatorSettings.width} × ${creatorSettings.height} px`;
  }

  // Render Frame List with Move, Duplicate, Delete & Drag-Reorder
  function renderCreatorFrameList() {
    creatorFrameList.innerHTML = '';
    creatorItems.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'creator-frame-item';
      row.draggable = true;
      row.dataset.index = String(index);

      row.innerHTML = `
        <span class="frame-order-badge">#${index + 1}</span>
        <img src="${item.objectUrl}" alt="${escapeHtml(item.name)}" class="frame-thumb-img">
        <div class="frame-item-meta">
          <span class="frame-item-name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>
          <span class="frame-item-dim">${item.width} × ${item.height} px</span>
        </div>
        <div class="frame-item-actions">
          <button type="button" class="btn-frame-mini" data-action="up" title="앞으로 이동" ${index === 0 ? 'disabled' : ''}>
            <i class="fa-solid fa-chevron-up"></i>
          </button>
          <button type="button" class="btn-frame-mini" data-action="down" title="뒤로 이동" ${index === creatorItems.length - 1 ? 'disabled' : ''}>
            <i class="fa-solid fa-chevron-down"></i>
          </button>
          <button type="button" class="btn-frame-mini" data-action="dup" title="프레임 복제">
            <i class="fa-solid fa-copy"></i>
          </button>
          <button type="button" class="btn-frame-mini danger" data-action="del" title="삭제">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `;

      // Button actions
      row.querySelector('[data-action="up"]').addEventListener('click', () => {
        if (index > 0) {
          const moved = creatorItems.splice(index, 1)[0];
          creatorItems.splice(index - 1, 0, moved);
          renderCreatorFrameList();
          rebuildCreatorLivePreview(false);
        }
      });

      row.querySelector('[data-action="down"]').addEventListener('click', () => {
        if (index < creatorItems.length - 1) {
          const moved = creatorItems.splice(index, 1)[0];
          creatorItems.splice(index + 1, 0, moved);
          renderCreatorFrameList();
          rebuildCreatorLivePreview(false);
        }
      });

      row.querySelector('[data-action="dup"]').addEventListener('click', () => {
        const clone = { ...item, id: creatorNextId++, isCloneUrl: true };
        creatorItems.splice(index + 1, 0, clone);
        renderCreatorFrameList();
        updateCreatorHeaderPills();
        rebuildCreatorLivePreview(false);
      });

      row.querySelector('[data-action="del"]').addEventListener('click', () => {
        const removed = creatorItems.splice(index, 1)[0];
        // Revoke objectUrl only if no other cloned frame shares it
        const stillUsed = creatorItems.some(it => it.objectUrl === removed.objectUrl);
        if (!stillUsed) URL.revokeObjectURL(removed.objectUrl);

        if (creatorItems.length === 0) {
          resetCreatorWorkspace(true);
          return;
        }
        renderCreatorFrameList();
        updateCreatorHeaderPills();
        rebuildCreatorLivePreview(true);
      });

      // Drag and drop reordering
      row.addEventListener('dragstart', (e) => {
        draggedFrameIndex = index;
        row.classList.add('dragging');
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
      });

      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (draggedFrameIndex !== null && draggedFrameIndex !== index) {
          row.classList.add('drag-over');
        }
      });

      row.addEventListener('dragleave', () => {
        row.classList.remove('drag-over');
      });

      row.addEventListener('drop', (e) => {
        e.preventDefault();
        row.classList.remove('drag-over');
        if (draggedFrameIndex !== null && draggedFrameIndex !== index) {
          const moved = creatorItems.splice(draggedFrameIndex, 1)[0];
          creatorItems.splice(index, 0, moved);
          draggedFrameIndex = null;
          renderCreatorFrameList();
          rebuildCreatorLivePreview(false);
        }
      });

      row.addEventListener('dragend', () => {
        draggedFrameIndex = null;
        row.classList.remove('dragging');
        creatorFrameList.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
      });

      creatorFrameList.appendChild(row);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Creator Settings Event Handlers
  function onCreatorDimInputChange() {
    creatorSettings.width = Math.max(32, Math.min(1920, parseInt(creatorWidthInput.value, 10) || 480));
    creatorSettings.height = Math.max(32, Math.min(1920, parseInt(creatorHeightInput.value, 10) || 480));
    creatorWidthInput.value = creatorSettings.width;
    creatorHeightInput.value = creatorSettings.height;
    creatorSizePresets.forEach(c => c.classList.remove('active-chip'));
    updateCreatorHeaderPills();
    rebuildCreatorLivePreview(false);
  }

  creatorWidthInput.addEventListener('change', onCreatorDimInputChange);
  creatorHeightInput.addEventListener('change', onCreatorDimInputChange);

  creatorSizePresets.forEach(chip => {
    chip.addEventListener('click', () => {
      const val = chip.dataset.csize;
      if (val === 'first') {
        applyFirstImageBaseSize();
      } else {
        const [w, h] = val.split('x').map(Number);
        creatorSettings.width = w;
        creatorSettings.height = h;
        creatorWidthInput.value = w;
        creatorHeightInput.value = h;
        creatorSizePresets.forEach(c => c.classList.toggle('active-chip', c === chip));
      }
      updateCreatorHeaderPills();
      rebuildCreatorLivePreview(false);
    });
  });

  creatorFitTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      creatorSettings.fitMode = tab.dataset.fit;
      creatorFitTabs.forEach(t => t.classList.toggle('active', t === tab));
      creatorBgColorRow.style.display = creatorSettings.fitMode === 'contain' ? 'flex' : 'none';
      rebuildCreatorLivePreview(false);
    });
  });

  creatorBgColorInput.addEventListener('input', (e) => {
    creatorSettings.bgColor = e.target.value;
    creatorQuickColors.forEach(d => d.classList.toggle('active', d.dataset.color.toLowerCase() === creatorSettings.bgColor.toLowerCase()));
    rebuildCreatorLivePreview(false);
  });

  creatorQuickColors.forEach(dot => {
    dot.addEventListener('click', () => {
      creatorSettings.bgColor = dot.dataset.color;
      creatorBgColorInput.value = creatorSettings.bgColor;
      creatorQuickColors.forEach(d => d.classList.toggle('active', d === dot));
      rebuildCreatorLivePreview(false);
    });
  });

  function updateCreatorDelayUI(centis) {
    creatorSettings.frameDelayCentis = Math.max(10, Math.min(300, parseInt(centis, 10) || 60));
    sliderCreatorDelay.value = creatorSettings.frameDelayCentis;
    creatorDelayLabel.textContent = `${(creatorSettings.frameDelayCentis / 100).toFixed(2)}초`;
    creatorDelayPresets.forEach(c => c.classList.toggle('active-chip', parseInt(c.dataset.delay, 10) === creatorSettings.frameDelayCentis));
    rebuildCreatorLivePreview(false);
  }

  sliderCreatorDelay.addEventListener('input', (e) => updateCreatorDelayUI(e.target.value));
  creatorDelayPresets.forEach(chip => {
    chip.addEventListener('click', () => updateCreatorDelayUI(chip.dataset.delay));
  });

  creatorLoopTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      creatorSettings.boomerang = (tab.dataset.loop === 'boomerang');
      creatorLoopTabs.forEach(t => t.classList.toggle('active', t === tab));
      rebuildCreatorLivePreview(true);
    });
  });

  chkCreatorFade.addEventListener('change', () => {
    creatorSettings.fadeEnabled = chkCreatorFade.checked;
    creatorFadeDetail.style.display = creatorSettings.fadeEnabled ? 'block' : 'none';
    rebuildCreatorLivePreview(true);
  });

  creatorFadeStepChips.forEach(chip => {
    chip.addEventListener('click', () => {
      creatorSettings.fadeSteps = parseInt(chip.dataset.fsteps, 10) || 5;
      creatorFadeStepChips.forEach(c => c.classList.toggle('active', c === chip));
      rebuildCreatorLivePreview(true);
    });
  });

  creatorFadeSpeedChips.forEach(chip => {
    chip.addEventListener('click', () => {
      creatorSettings.fadeStepDelayCentis = parseInt(chip.dataset.fspeed, 10) || 6;
      creatorFadeSpeedChips.forEach(c => c.classList.toggle('active', c === chip));
      rebuildCreatorLivePreview(true);
    });
  });

  chkCreatorFadeLoopEnd.addEventListener('change', () => {
    creatorSettings.fadeLoopEnd = chkCreatorFadeLoopEnd.checked;
    rebuildCreatorLivePreview(true);
  });

  // Creator Live Preview Engine (with Real-Time Crossfade Blending)
  function stopCreatorPreview() {
    creatorPreviewSession++;
    if (creatorPreviewTimer) {
      clearTimeout(creatorPreviewTimer);
      creatorPreviewTimer = null;
    }
  }

  creatorPlayBtn.addEventListener('click', () => {
    creatorPreviewPlaying = !creatorPreviewPlaying;
    creatorPlayIcon.className = creatorPreviewPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play';
    if (creatorPreviewPlaying && creatorItems.length > 0) {
      scheduleCreatorPreviewStep(creatorPreviewSession);
    } else if (!creatorPreviewPlaying && creatorPreviewTimer) {
      clearTimeout(creatorPreviewTimer);
      creatorPreviewTimer = null;
    }
  });

  function drawCreatorImageFitted(ctx, item, cw, ch, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const srcW = item.width;
    const srcH = item.height;
    const srcRatio = srcW / srcH;
    const dstRatio = cw / ch;

    if (creatorSettings.fitMode === 'cover') {
      let sx = 0, sy = 0, sw = srcW, sh = srcH;
      if (srcRatio > dstRatio) {
        sh = srcH;
        sw = srcH * dstRatio;
        sx = (srcW - sw) / 2;
      } else {
        sw = srcW;
        sh = srcW / dstRatio;
        sy = (srcH - sh) / 2;
      }
      ctx.drawImage(item.source, sx, sy, sw, sh, 0, 0, cw, ch);
    } else {
      let dx = 0, dy = 0, dw = cw, dh = ch;
      if (srcRatio > dstRatio) {
        dw = cw;
        dh = cw / srcRatio;
        dy = (ch - dh) / 2;
      } else {
        dh = ch;
        dw = ch * srcRatio;
        dx = (cw - dw) / 2;
      }
      ctx.drawImage(item.source, 0, 0, srcW, srcH, dx, dy, dw, dh);
    }
    ctx.restore();
  }

  function renderCreatorTimelineStep(step) {
    if (!step) return;
    const MAX_DIM = 540;
    const scale = Math.min(1, MAX_DIM / Math.max(creatorSettings.width, creatorSettings.height, 1));
    const cw = Math.max(1, Math.round(creatorSettings.width * scale));
    const ch = Math.max(1, Math.round(creatorSettings.height * scale));

    if (creatorPreviewCanvas.width !== cw || creatorPreviewCanvas.height !== ch) {
      creatorPreviewCanvas.width = cw;
      creatorPreviewCanvas.height = ch;
    }

    creatorPreviewCtx.fillStyle = creatorSettings.bgColor || '#000000';
    creatorPreviewCtx.fillRect(0, 0, cw, ch);

    if (step.type === 'hold') {
      drawCreatorImageFitted(creatorPreviewCtx, step.itemA, cw, ch, 1);
      creatorLiveBadge.textContent = `이미지 #${step.labelIdx} / ${creatorItems.length}`;
    } else {
      drawCreatorImageFitted(creatorPreviewCtx, step.itemA, cw, ch, 1 - step.alpha);
      drawCreatorImageFitted(creatorPreviewCtx, step.itemB, cw, ch, step.alpha);
      creatorLiveBadge.textContent = `Fade 전환 (${step.labelA} → ${step.labelB})`;
    }
  }

  function buildCreatorTimeline() {
    if (creatorItems.length === 0) return [];
    let seq = creatorItems.map((item, idx) => ({ item, origIdx: idx + 1 }));
    if (creatorSettings.boomerang && creatorItems.length > 2) {
      seq = [...seq, ...seq.slice(1, -1).reverse()];
    }

    const useFade = creatorSettings.fadeEnabled && seq.length > 1 && creatorSettings.fadeSteps > 0;
    const timeline = [];

    for (let i = 0; i < seq.length; i++) {
      const cur = seq[i];
      timeline.push({
        type: 'hold',
        itemA: cur.item,
        labelIdx: cur.origIdx,
        delayCentis: creatorSettings.frameDelayCentis
      });

      const hasNext = i < seq.length - 1 || (creatorSettings.fadeLoopEnd && seq.length > 1);
      if (useFade && hasNext) {
        const next = seq[(i + 1) % seq.length];
        for (let s = 1; s <= creatorSettings.fadeSteps; s++) {
          timeline.push({
            type: 'fade',
            itemA: cur.item,
            itemB: next.item,
            labelA: cur.origIdx,
            labelB: next.origIdx,
            alpha: s / (creatorSettings.fadeSteps + 1),
            delayCentis: creatorSettings.fadeStepDelayCentis
          });
        }
      }
    }
    return timeline;
  }

  function scheduleCreatorPreviewStep(session) {
    if (session !== creatorPreviewSession || !creatorPreviewPlaying || creatorPreviewTimeline.length === 0) return;
    if (creatorPreviewPos >= creatorPreviewTimeline.length) creatorPreviewPos = 0;
    const step = creatorPreviewTimeline[creatorPreviewPos];
    renderCreatorTimelineStep(step);

    if (creatorPreviewTimeline.length <= 1) return;
    creatorPreviewPos = (creatorPreviewPos + 1) % creatorPreviewTimeline.length;
    creatorPreviewTimer = setTimeout(() => scheduleCreatorPreviewStep(session), Math.max(20, step.delayCentis * 10));
  }

  function rebuildCreatorLivePreview(resetPos = false) {
    if (creatorItems.length === 0) {
      stopCreatorPreview();
      return;
    }
    stopCreatorPreview();
    creatorPreviewTimeline = buildCreatorTimeline();
    if (resetPos || creatorPreviewPos >= creatorPreviewTimeline.length) {
      creatorPreviewPos = 0;
    }

    // Meta stats
    let totalCentis = 0;
    for (let i = 0; i < creatorPreviewTimeline.length; i++) {
      totalCentis += creatorPreviewTimeline[i].delayCentis;
    }
    creatorMetaDim.innerHTML = `<i class="fa-solid fa-expand"></i> ${creatorSettings.width} × ${creatorSettings.height} px`;
    creatorMetaFrames.innerHTML = `<i class="fa-solid fa-layer-group"></i> 총 ${creatorPreviewTimeline.length} 프레임${creatorSettings.fadeEnabled ? ' (Fade 포함)' : ''}`;
    creatorMetaDuration.innerHTML = `<i class="fa-solid fa-stopwatch"></i> 약 ${(totalCentis / 100).toFixed(2)}초`;

    if (creatorPreviewTimeline.length > 0) {
      renderCreatorTimelineStep(creatorPreviewTimeline[creatorPreviewPos]);
    }
    if (creatorPreviewPlaying && creatorPreviewTimeline.length > 1) {
      const session = ++creatorPreviewSession;
      creatorPreviewPos = (creatorPreviewPos + 1) % creatorPreviewTimeline.length;
      creatorPreviewTimer = setTimeout(
        () => scheduleCreatorPreviewStep(session),
        Math.max(20, creatorPreviewTimeline[0].delayCentis * 10)
      );
    }
  }

  // Generate Final GIF from Images
  toggleCreatorResultBtn.addEventListener('click', () => {
    const isClosed = creatorResultBody.style.display === 'none';
    creatorResultBody.style.display = isClosed ? 'block' : 'none';
    toggleCreatorResultBtn.classList.toggle('collapsed', !isClosed);
  });

  btnCreatorGo.addEventListener('click', async () => {
    if (isCreatorEncoding) return;
    if (creatorItems.length === 0) {
      showToast('⚠️ 최소 1장 이상의 이미지를 업로드해 주세요.', 3000);
      return;
    }

    isCreatorEncoding = true;
    btnCreatorGo.disabled = true;

    creatorResultCard.style.display = 'block';
    creatorResultBody.style.display = 'block';
    toggleCreatorResultBtn.classList.remove('collapsed');

    creatorProgressWrap.style.display = 'flex';
    creatorResultViewport.style.display = 'none';
    creatorResultDashboard.style.display = 'none';
    creatorResultDimBadge.textContent = '생성 중...';
    creatorProgressFill.style.width = '0%';
    creatorProgressPct.textContent = '0%';
    creatorProgressText.textContent = '이미지 → GIF 인코딩 준비 중...';

    creatorResultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    try {
      const result = await window.GifEngine.createGifFromImages(
        creatorItems,
        { ...creatorSettings },
        (progress) => {
          creatorProgressFill.style.width = `${progress.percent}%`;
          creatorProgressPct.textContent = `${progress.percent}%`;
          if (progress.message) creatorProgressText.textContent = progress.message;
        }
      );

      if (creatorResultUrl) URL.revokeObjectURL(creatorResultUrl);
      creatorResultBlob = result.blob;
      creatorResultUrl = result.dataUrl;

      const now = new Date();
      const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
      creatorDownloadName = `Created_GIF_${stamp}.gif`;

      creatorResultImg.src = creatorResultUrl;
      creatorResultDimBadge.textContent = `${result.width} × ${result.height} px`;
      crFileSize.textContent = formatFileSize(result.sizeBytes);
      crResolution.textContent = `${result.width} × ${result.height} px`;
      crFps.textContent = `${result.fps} FPS`;
      crFrameCount.textContent = `${result.frameCount} 프레임`;
      crDuration.textContent = `${result.durationSec} 초`;

      creatorProgressWrap.style.display = 'none';
      creatorResultViewport.style.display = 'flex';
      creatorResultDashboard.style.display = 'grid';

      showToast(`🎉 GIF 생성 완료! (${formatFileSize(result.sizeBytes)}, ${result.frameCount}프레임)`, 3500);
    } catch (err) {
      console.error('Create GIF error:', err);
      showToast('❌ GIF 생성 중 오류가 발생했습니다: ' + (err.message || err), 4500);
      creatorProgressWrap.style.display = 'none';
    } finally {
      isCreatorEncoding = false;
      btnCreatorGo.disabled = false;
    }
  });

  btnCreatorDownload.addEventListener('click', () => {
    if (!creatorResultBlob || !creatorResultUrl) {
      showToast('⚠️ 먼저 <Create GIF!>를 눌러 GIF를 생성해 주세요.', 3000);
      return;
    }
    triggerFileDownload(creatorResultUrl, creatorDownloadName);
    showToast(`💾 ${creatorDownloadName} 다운로드가 시작되었습니다!`, 3500);
  });

  // Handoff: Send freshly created GIF straight into the 9-tool GIF Editor!
  btnEditCreatedGif.addEventListener('click', () => {
    if (!creatorResultBlob) {
      showToast('⚠️ 먼저 <Create GIF!>를 눌러 GIF를 생성해 주세요.', 3000);
      return;
    }
    stopCreatorPreview();
    creatorView.style.display = 'none';
    const generatedFile = new File([creatorResultBlob], creatorDownloadName, { type: 'image/gif' });
    handleIncomingFile(generatedFile);
  });

  function resetCreatorWorkspace(returnToUpload = true) {
    stopCreatorPreview();
    const seenUrls = new Set();
    creatorItems.forEach(it => {
      if (!seenUrls.has(it.objectUrl)) {
        URL.revokeObjectURL(it.objectUrl);
        seenUrls.add(it.objectUrl);
      }
    });
    creatorItems = [];
    if (creatorResultUrl) {
      URL.revokeObjectURL(creatorResultUrl);
      creatorResultUrl = null;
    }
    creatorResultBlob = null;
    creatorResultImg.removeAttribute('src');
    creatorResultCard.style.display = 'none';
    creatorFrameList.innerHTML = '';

    creatorSettings = {
      width: 640,
      height: 480,
      fitMode: 'contain',
      bgColor: '#000000',
      frameDelayCentis: 60,
      boomerang: false,
      fadeEnabled: false,
      fadeSteps: 5,
      fadeStepDelayCentis: 6,
      fadeLoopEnd: true
    };

    creatorFitTabs.forEach(t => t.classList.toggle('active', t.dataset.fit === 'contain'));
    creatorBgColorRow.style.display = 'flex';
    creatorBgColorInput.value = '#000000';
    creatorQuickColors.forEach(d => d.classList.toggle('active', d.dataset.color === '#000000'));
    sliderCreatorDelay.value = 60;
    creatorDelayLabel.textContent = '0.60초';
    creatorDelayPresets.forEach(c => c.classList.toggle('active-chip', parseInt(c.dataset.delay, 10) === 60));
    creatorLoopTabs.forEach(t => t.classList.toggle('active', t.dataset.loop === 'normal'));
    chkCreatorFade.checked = false;
    creatorFadeDetail.style.display = 'none';
    creatorFadeStepChips.forEach(c => c.classList.toggle('active', parseInt(c.dataset.fsteps, 10) === 5));
    creatorFadeSpeedChips.forEach(c => c.classList.toggle('active', parseInt(c.dataset.fspeed, 10) === 6));
    chkCreatorFadeLoopEnd.checked = true;
    creatorPreviewPlaying = true;
    creatorPlayIcon.className = 'fa-solid fa-pause';

    if (returnToUpload) {
      creatorView.style.display = 'none';
      workspaceView.style.display = 'none';
      uploadView.style.display = 'flex';
      setUploadModeTab('create');
    }
  }

  btnCreatorReset.addEventListener('click', () => {
    resetCreatorWorkspace(true);
    showToast('🔄 이미지 목록이 초기화되었습니다.', 2500);
  });
});
