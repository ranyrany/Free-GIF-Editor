/**
 * Free GIF Editor - High-Performance Client-Side GIF Processing Engine
 * Supports: Resize, Crop, Downsizing, Format Convert (MP4/JPG), Rotate/Flip,
 * Optimize (Delta/Palette), Reverse, Speed, and Cut.
 * 100% Client-Side - Zero Server Upload.
 */

(function (global) {
  'use strict';

  const yieldToUI = () => new Promise(resolve => setTimeout(resolve, 0));

  // ==========================================================================
  // 1. Standard LZW Encoder for GIF89a
  // ==========================================================================
  function encodeLZW(min_code_size, index_stream) {
    const clear_code = 1 << min_code_size;
    const eoi_code = clear_code + 1;
    let next_code = eoi_code + 1;
    let cur_code_size = min_code_size + 1;

    const out = [];
    let cur_subblock = [];
    let cur = 0;
    let cur_shift = 0;

    function emit_code(c) {
      cur |= (c << cur_shift);
      cur_shift += cur_code_size;
      while (cur_shift >= 8) {
        cur_subblock.push(cur & 0xFF);
        cur >>= 8;
        cur_shift -= 8;
        if (cur_subblock.length === 254) {
          out.push(cur_subblock.length);
          for (let i = 0; i < cur_subblock.length; i++) out.push(cur_subblock[i]);
          cur_subblock = [];
        }
      }
    }

    emit_code(clear_code);

    const code_table = new Map();
    let cur_key = index_stream[0] || 0;

    for (let i = 1; i < index_stream.length; i++) {
      const pixel = index_stream[i];
      const key = (cur_key << 8) | pixel;
      const code = code_table.get(key);

      if (code === undefined) {
        emit_code(cur_key);

        if (next_code >= 4096) {
          emit_code(clear_code);
          next_code = eoi_code + 1;
          cur_code_size = min_code_size + 1;
          code_table.clear();
        } else {
          if (next_code >= (1 << cur_code_size)) {
            ++cur_code_size;
          }
          code_table.set(key, next_code++);
        }
        cur_key = pixel;
      } else {
        cur_key = code;
      }
    }

    emit_code(cur_key);
    emit_code(eoi_code);

    if (cur_shift > 0) {
      cur_subblock.push(cur & 0xFF);
    }
    if (cur_subblock.length > 0) {
      out.push(cur_subblock.length);
      for (let i = 0; i < cur_subblock.length; i++) out.push(cur_subblock[i]);
    }
    out.push(0); // Sub-block terminator

    const result = new Uint8Array(out.length + 1);
    result[0] = min_code_size;
    for (let i = 0; i < out.length; i++) result[i + 1] = out[i];
    return result;
  }

  // ==========================================================================
  // 2. Color Quantizer (Median-Cut + 15-bit RGB Lookup Cache + Transparency)
  // ==========================================================================
  function getPalettePowerSize(colorCount) {
    let bits = 1;
    while ((1 << bits) < colorCount && bits < 8) bits++;
    return { bits, size: 1 << bits };
  }

  function quantizeFrame(rgbaData, width, height, maxPaletteColors = 256, forceTransparentIdx = false) {
    const pixelCount = width * height;
    const sampleStep = Math.max(1, Math.floor(pixelCount / 8000));
    const samples = [];
    let hasTransparency = forceTransparentIdx;

    for (let i = 0; i < rgbaData.length; i += 4 * sampleStep) {
      if (rgbaData[i + 3] < 128) {
        hasTransparency = true;
      } else {
        samples.push([rgbaData[i], rgbaData[i + 1], rgbaData[i + 2]]);
      }
    }

    // Also scan full alpha if not detected in sampled pixels
    if (!hasTransparency) {
      for (let i = 3; i < rgbaData.length; i += 4) {
        if (rgbaData[i] < 128) {
          hasTransparency = true;
          break;
        }
      }
    }

    if (samples.length === 0) {
      samples.push([0, 0, 0], [255, 255, 255]);
    }

    function getBoxRange(box) {
      let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
      for (let i = 0; i < box.length; i++) {
        const r = box[i][0], g = box[i][1], b = box[i][2];
        if (r < minR) minR = r; if (r > maxR) maxR = r;
        if (g < minG) minG = g; if (g > maxG) maxG = g;
        if (b < minB) minB = b; if (b > maxB) maxB = b;
      }
      const rDiff = maxR - minR, gDiff = maxG - minG, bDiff = maxB - minB;
      const maxDiff = Math.max(rDiff, gDiff, bDiff);
      const axis = maxDiff === rDiff ? 0 : (maxDiff === gDiff ? 1 : 2);
      return { axis, diff: maxDiff };
    }

    const clampedMax = Math.max(2, Math.min(256, maxPaletteColors));
    const maxColors = hasTransparency ? Math.max(1, clampedMax - 1) : clampedMax;
    const boxes = [samples];

    while (boxes.length < maxColors) {
      let bestIdx = -1, bestDiff = -1, bestAxis = 0;
      for (let i = 0; i < boxes.length; i++) {
        if (boxes[i].length <= 1) continue;
        const { axis, diff } = getBoxRange(boxes[i]);
        if (diff > bestDiff) {
          bestDiff = diff;
          bestAxis = axis;
          bestIdx = i;
        }
      }
      if (bestIdx === -1 || bestDiff === 0) break;

      const boxToSplit = boxes.splice(bestIdx, 1)[0];
      boxToSplit.sort((a, b) => a[bestAxis] - b[bestAxis]);
      const mid = Math.floor(boxToSplit.length / 2);
      boxes.push(boxToSplit.slice(0, mid));
      boxes.push(boxToSplit.slice(mid));
    }

    const palette = boxes.map(box => {
      let rSum = 0, gSum = 0, bSum = 0;
      for (let i = 0; i < box.length; i++) {
        rSum += box[i][0]; gSum += box[i][1]; bSum += box[i][2];
      }
      const count = box.length || 1;
      return [
        Math.round(rSum / count),
        Math.round(gSum / count),
        Math.round(bSum / count)
      ];
    });

    let transparentIndex = -1;
    if (hasTransparency) {
      transparentIndex = palette.length;
      palette.push([0, 0, 0]);
    }

    const { bits, size: tableSize } = getPalettePowerSize(Math.max(2, palette.length));
    while (palette.length < tableSize) {
      palette.push([0, 0, 0]);
    }

    const cache = new Int16Array(32768).fill(-1);
    const searchLimit = hasTransparency ? transparentIndex : Math.min(palette.length, boxes.length);

    function getNearestColorIndex(r, g, b) {
      const cr = Math.min(255, Math.max(0, r));
      const cg = Math.min(255, Math.max(0, g));
      const cb = Math.min(255, Math.max(0, b));
      const key = ((cr >> 3) << 10) | ((cg >> 3) << 5) | (cb >> 3);

      let idx = cache[key];
      if (idx !== -1) return idx;

      let minDist = Infinity, best = 0;
      for (let c = 0; c < searchLimit; c++) {
        const pr = palette[c][0], pg = palette[c][1], pb = palette[c][2];
        const dist = (cr - pr) * (cr - pr) + (cg - pg) * (cg - pg) + (cb - pb) * (cb - pb);
        if (dist < minDist) {
          minDist = dist;
          best = c;
          if (dist === 0) break;
        }
      }
      cache[key] = best;
      return best;
    }

    const indices = new Uint8Array(pixelCount);
    for (let i = 0, p = 0; i < rgbaData.length; i += 4, p++) {
      if (hasTransparency && rgbaData[i + 3] < 128) {
        indices[p] = transparentIndex;
      } else {
        indices[p] = getNearestColorIndex(rgbaData[i], rgbaData[i + 1], rgbaData[i + 2]);
      }
    }

    return { palette, indices, transparentIndex, colorBits: bits };
  }

  // ==========================================================================
  // 3. GIF89a Stream Builder (Supports Sub-Rects, Compact LCT & Disposal)
  // ==========================================================================
  function buildGifBinary(width, height, frames) {
    const chunks = [];

    function pushBytes(arr) {
      chunks.push(arr instanceof Uint8Array ? arr : new Uint8Array(arr));
    }

    // 1. Header + Logical Screen Descriptor + Netscape 2.0 Loop Extension
    const header = [
      0x47, 0x49, 0x46, 0x38, 0x39, 0x61, // GIF89a
      width & 0xFF, (width >> 8) & 0xFF,
      height & 0xFF, (height >> 8) & 0xFF,
      0x70, // No GCT, 8 bits/pixel
      0x00, // Background color
      0x00, // Aspect ratio
      // Netscape 2.0 Application Extension (Infinite Loop)
      0x21, 0xFF, 0x0B,
      0x4E, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2E, 0x30,
      0x03, 0x01, 0x00, 0x00, 0x00
    ];
    pushBytes(header);

    // 2. Frames
    for (let f = 0; f < frames.length; f++) {
      const frame = frames[f];
      const delay = frame.delayCentis !== undefined ? Math.max(2, Math.round(frame.delayCentis)) : 10;
      const hasTrans = frame.transparentIndex !== undefined && frame.transparentIndex >= 0;
      const left = frame.left || 0;
      const top = frame.top || 0;
      const fW = frame.width || width;
      const fH = frame.height || height;

      // Default disposal: 2 (restore to background) if full-frame with transparency, else 1 (do not dispose)
      const disposal = frame.disposal !== undefined ? frame.disposal : (hasTrans ? 2 : 1);
      const gcePacked = ((disposal & 0x07) << 2) | (hasTrans ? 0x01 : 0x00);

      // Determine compact Local Color Table size (power of 2, 2..256)
      const { bits: colorBits, size: lctCount } = getPalettePowerSize(Math.max(2, frame.palette.length));
      const lctPacked = 0x80 | ((colorBits - 1) & 0x07);
      const minCodeSize = Math.max(2, colorBits);

      const frameMeta = new Uint8Array(8 + 10 + lctCount * 3);
      let idx = 0;

      // Graphic Control Extension
      frameMeta[idx++] = 0x21;
      frameMeta[idx++] = 0xF9;
      frameMeta[idx++] = 0x04;
      frameMeta[idx++] = gcePacked;
      frameMeta[idx++] = delay & 0xFF;
      frameMeta[idx++] = (delay >> 8) & 0xFF;
      frameMeta[idx++] = hasTrans ? frame.transparentIndex : 0;
      frameMeta[idx++] = 0x00;

      // Image Descriptor
      frameMeta[idx++] = 0x2C;
      frameMeta[idx++] = left & 0xFF;
      frameMeta[idx++] = (left >> 8) & 0xFF;
      frameMeta[idx++] = top & 0xFF;
      frameMeta[idx++] = (top >> 8) & 0xFF;
      frameMeta[idx++] = fW & 0xFF;
      frameMeta[idx++] = (fW >> 8) & 0xFF;
      frameMeta[idx++] = fH & 0xFF;
      frameMeta[idx++] = (fH >> 8) & 0xFF;
      frameMeta[idx++] = lctPacked;

      // Local Color Table
      for (let i = 0; i < lctCount; i++) {
        if (i < frame.palette.length) {
          frameMeta[idx++] = frame.palette[i][0];
          frameMeta[idx++] = frame.palette[i][1];
          frameMeta[idx++] = frame.palette[i][2];
        } else {
          frameMeta[idx++] = 0;
          frameMeta[idx++] = 0;
          frameMeta[idx++] = 0;
        }
      }

      pushBytes(frameMeta);
      pushBytes(encodeLZW(minCodeSize, frame.indices));
    }

    // 3. Trailer
    pushBytes([0x3B]);

    // Concatenate chunks into single Uint8Array
    let totalLen = 0;
    for (let i = 0; i < chunks.length; i++) totalLen += chunks[i].length;
    const output = new Uint8Array(totalLen);
    let offset = 0;
    for (let i = 0; i < chunks.length; i++) {
      output.set(chunks[i], offset);
      offset += chunks[i].length;
    }
    return output;
  }

  // ==========================================================================
  // 4. Pure JS GIF Frame Decompressor (Fallback when WebCodecs is unavailable)
  // ==========================================================================
  function parseAndDecompressGif(buffer) {
    const bytes = new Uint8Array(buffer);
    if (bytes.length < 13) return null;

    const width = bytes[6] | (bytes[7] << 8);
    const height = bytes[8] | (bytes[9] << 8);
    const packed = bytes[10];
    const hasGct = !!(packed & 0x80);
    const gctSize = hasGct ? 3 * (1 << ((packed & 0x07) + 1)) : 0;

    let globalPalette = [];
    if (hasGct) {
      for (let i = 13; i < 13 + gctSize; i += 3) {
        globalPalette.push([bytes[i], bytes[i + 1], bytes[i + 2]]);
      }
    }

    let offset = 13 + gctSize;
    const rawFrames = [];

    let currentGce = {
      delayCentis: 10,
      disposal: 0,
      transparentIndex: -1
    };

    while (offset < bytes.length) {
      const block = bytes[offset++];
      if (block === 0x3B) break;
      if (block === 0x00) continue;

      if (block === 0x21) {
        const extType = bytes[offset++];
        if (extType === 0xF9) {
          const blockSize = bytes[offset++];
          if (blockSize >= 4) {
            const gcePacked = bytes[offset++];
            const delay = bytes[offset] | (bytes[offset + 1] << 8);
            offset += 2;
            const transIdx = bytes[offset++];
            const hasTrans = !!(gcePacked & 0x01);
            currentGce = {
              delayCentis: delay <= 1 ? 10 : delay,
              disposal: (gcePacked >> 2) & 0x07,
              transparentIndex: hasTrans ? transIdx : -1
            };
          }
          while (offset < bytes.length && bytes[offset++] !== 0);
        } else {
          while (offset < bytes.length) {
            const subSize = bytes[offset++];
            if (subSize === 0) break;
            offset += subSize;
          }
        }
      } else if (block === 0x2C) {
        if (offset + 9 > bytes.length) break;
        const left = bytes[offset] | (bytes[offset + 1] << 8);
        const top = bytes[offset + 2] | (bytes[offset + 3] << 8);
        const frameW = bytes[offset + 4] | (bytes[offset + 5] << 8);
        const frameH = bytes[offset + 6] | (bytes[offset + 7] << 8);
        const imgPacked = bytes[offset + 8];
        const interlaced = !!(imgPacked & 0x40);
        offset += 9;

        let framePalette = globalPalette;
        if (imgPacked & 0x80) {
          const lctSize = 3 * (1 << ((imgPacked & 0x07) + 1));
          framePalette = [];
          for (let i = offset; i < offset + lctSize; i += 3) {
            framePalette.push([bytes[i], bytes[i + 1], bytes[i + 2]]);
          }
          offset += lctSize;
        }

        const minCodeSize = bytes[offset++];
        const compressedSubBlocks = [];
        while (offset < bytes.length) {
          const subSize = bytes[offset++];
          if (subSize === 0) break;
          for (let i = 0; i < subSize; i++) {
            compressedSubBlocks.push(bytes[offset + i]);
          }
          offset += subSize;
        }

        let indices = lzwDecompress(minCodeSize, compressedSubBlocks);
        if (interlaced && frameW > 0 && frameH > 0) {
          indices = deinterlace(indices, frameW, frameH);
        }

        rawFrames.push({
          left, top, width: frameW, height: frameH,
          palette: framePalette,
          indices,
          gce: { ...currentGce }
        });

        currentGce = { delayCentis: 10, disposal: 0, transparentIndex: -1 };
      }
    }

    return { width, height, rawFrames };
  }

  function deinterlace(indices, width, height) {
    const out = new Uint8Array(width * height);
    const passes = [
      { start: 0, step: 8 },
      { start: 4, step: 8 },
      { start: 2, step: 4 },
      { start: 1, step: 2 }
    ];
    let srcRow = 0;
    for (const pass of passes) {
      for (let y = pass.start; y < height; y += pass.step) {
        const srcOffset = srcRow * width;
        const dstOffset = y * width;
        if (srcOffset + width <= indices.length) {
          out.set(indices.subarray(srcOffset, srcOffset + width), dstOffset);
        }
        srcRow++;
      }
    }
    return out;
  }

  function lzwDecompress(minCodeSize, data) {
    const clearCode = 1 << minCodeSize;
    const eoiCode = clearCode + 1;
    let codeSize = minCodeSize + 1;
    let nextCode = eoiCode + 1;

    let dict = [];
    function initDict() {
      dict = [];
      for (let i = 0; i < clearCode; i++) dict[i] = [i];
      dict[clearCode] = [];
      dict[eoiCode] = null;
      nextCode = eoiCode + 1;
      codeSize = minCodeSize + 1;
    }
    initDict();

    const output = [];
    let bitPos = 0;

    function readCode() {
      let code = 0;
      for (let i = 0; i < codeSize; i++) {
        const byteIdx = (bitPos + i) >> 3;
        if (byteIdx >= data.length) return eoiCode;
        const bitIdx = (bitPos + i) & 7;
        if (data[byteIdx] & (1 << bitIdx)) {
          code |= (1 << i);
        }
      }
      bitPos += codeSize;
      return code;
    }

    let prev = null;
    while (true) {
      const code = readCode();
      if (code === eoiCode) break;
      if (code === clearCode) {
        initDict();
        prev = null;
        continue;
      }

      let entry;
      if (code < dict.length && dict[code] !== undefined) {
        entry = dict[code];
      } else if (code === nextCode && prev !== null) {
        entry = prev.concat(prev[0]);
      } else {
        break;
      }

      for (let i = 0; i < entry.length; i++) output.push(entry[i]);

      if (prev !== null && nextCode < 4096) {
        dict[nextCode++] = prev.concat(entry[0]);
        if (nextCode >= (1 << codeSize) && codeSize < 12) {
          codeSize++;
        }
      }
      prev = entry;
    }
    return new Uint8Array(output);
  }

  // ==========================================================================
  // 5. Shared GIF Frame Decoder -> Full Composited RGBA Frames
  // ==========================================================================
  async function toArrayBuffer(fileOrBuffer) {
    if (fileOrBuffer instanceof ArrayBuffer) return fileOrBuffer;
    if (fileOrBuffer && typeof fileOrBuffer.arrayBuffer === 'function') {
      return await fileOrBuffer.arrayBuffer();
    }
    throw new Error('Invalid input: expected ArrayBuffer or Blob/File');
  }

  async function decodeGifFrames(fileOrBuffer, onProgress = () => {}) {
    const arrayBuffer = await toArrayBuffer(fileOrBuffer);
    const frames = [];
    let width = 0;
    let height = 0;
    let totalDelayCentis = 0;

    onProgress({ percent: 5, message: 'GIF 프레임 디코딩 중...' });

    // Method A: Modern WebCodecs ImageDecoder
    if (typeof window !== 'undefined' && 'ImageDecoder' in window) {
      try {
        const decoder = new ImageDecoder({ data: arrayBuffer, type: 'image/gif' });
        await decoder.tracks.ready;
        const totalFrames = decoder.tracks.selectedTrack.frameCount;

        let canvas = null;
        let ctx = null;

        for (let i = 0; i < totalFrames; i++) {
          const decodeResult = await decoder.decode({ frameIndex: i });
          const videoFrame = decodeResult.image;

          if (!canvas) {
            width = videoFrame.displayWidth || videoFrame.codedWidth;
            height = videoFrame.displayHeight || videoFrame.codedHeight;
            canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            ctx = canvas.getContext('2d', { willReadFrequently: true });
          }

          let delayCentis = 10;
          if (videoFrame.duration) {
            delayCentis = Math.max(2, Math.round(videoFrame.duration / 10000));
          }
          totalDelayCentis += delayCentis;

          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(videoFrame, 0, 0, width, height);
          const imgData = ctx.getImageData(0, 0, width, height);
          videoFrame.close();

          frames.push({
            rgba: new Uint8ClampedArray(imgData.data),
            width,
            height,
            delayCentis
          });

          if (i % 5 === 0) {
            onProgress({
              percent: Math.round(5 + ((i + 1) / totalFrames) * 30),
              message: `GIF 프레임 디코딩 중... (${i + 1}/${totalFrames})`
            });
            await yieldToUI();
          }
        }
        decoder.close();
      } catch (e) {
        console.warn('ImageDecoder fallback triggered:', e);
        frames.length = 0;
        totalDelayCentis = 0;
      }
    }

    // Method B: Pure JS Fallback Parser & Spec-Compliant Compositor
    if (frames.length === 0) {
      const parsed = parseAndDecompressGif(arrayBuffer);
      if (!parsed || !parsed.rawFrames || parsed.rawFrames.length === 0) {
        throw new Error('GIF 디코딩에 실패했습니다.');
      }

      width = parsed.width;
      height = parsed.height;
      const totalFrames = parsed.rawFrames.length;

      const canvasOrig = document.createElement('canvas');
      canvasOrig.width = width;
      canvasOrig.height = height;
      const ctxOrig = canvasOrig.getContext('2d', { willReadFrequently: true });

      const subCanvas = document.createElement('canvas');
      const subCtx = subCanvas.getContext('2d');

      let prevDisposal = 0;
      let prevRect = null;
      let restoreSnapshot = null;

      for (let i = 0; i < totalFrames; i++) {
        // Apply previous frame's disposal method BEFORE rendering current frame
        if (prevDisposal === 2 && prevRect) {
          ctxOrig.clearRect(prevRect.left, prevRect.top, prevRect.width, prevRect.height);
        } else if (prevDisposal === 3 && restoreSnapshot) {
          ctxOrig.putImageData(restoreSnapshot, 0, 0);
        }

        const rf = parsed.rawFrames[i];
        const gce = rf.gce;
        totalDelayCentis += gce.delayCentis;

        if (gce.disposal === 3) {
          restoreSnapshot = ctxOrig.getImageData(0, 0, width, height);
        }

        if (rf.width > 0 && rf.height > 0) {
          const frameImgData = ctxOrig.createImageData(rf.width, rf.height);
          const data = frameImgData.data;
          for (let p = 0; p < rf.indices.length && p < rf.width * rf.height; p++) {
            const colorIdx = rf.indices[p];
            const d4 = p * 4;
            if (colorIdx === gce.transparentIndex) {
              data[d4 + 3] = 0;
            } else if (rf.palette[colorIdx]) {
              data[d4] = rf.palette[colorIdx][0];
              data[d4 + 1] = rf.palette[colorIdx][1];
              data[d4 + 2] = rf.palette[colorIdx][2];
              data[d4 + 3] = 255;
            }
          }
          subCanvas.width = rf.width;
          subCanvas.height = rf.height;
          subCtx.putImageData(frameImgData, 0, 0);
          ctxOrig.drawImage(subCanvas, rf.left, rf.top);
        }

        const fullImg = ctxOrig.getImageData(0, 0, width, height);
        frames.push({
          rgba: new Uint8ClampedArray(fullImg.data),
          width,
          height,
          delayCentis: gce.delayCentis
        });

        prevDisposal = gce.disposal;
        prevRect = { left: rf.left, top: rf.top, width: rf.width, height: rf.height };

        if (i % 5 === 0) {
          onProgress({
            percent: Math.round(5 + ((i + 1) / totalFrames) * 30),
            message: `GIF 프레임 디코딩 중... (${i + 1}/${totalFrames})`
          });
          await yieldToUI();
        }
      }
    }

    const durationSec = Number((totalDelayCentis / 100).toFixed(2));
    const fps = durationSec > 0 && frames.length > 0 ? Number((frames.length / durationSec).toFixed(1)) : 10;

    return { width, height, frames, totalDelayCentis, durationSec, fps };
  }

  // Helper: Draw RGBA frame to a reusable canvas
  function createFrameCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    return { canvas, ctx };
  }

  function putFrameOnCanvas(ctx, frame) {
    const imgData = new ImageData(new Uint8ClampedArray(frame.rgba), frame.width, frame.height);
    ctx.putImageData(imgData, 0, 0);
  }

  function finalizeGifResult(width, height, encodedFrames, onProgress, doneMessage = 'GIF 변환 완료!') {
    onProgress({ percent: 92, message: 'GIF 바이너리 최종 조립 중...' });
    const gifBytes = buildGifBinary(width, height, encodedFrames);
    const gifBlob = new Blob([gifBytes], { type: 'image/gif' });
    const dataUrl = URL.createObjectURL(gifBlob);

    let totalDelayCentis = 0;
    for (let i = 0; i < encodedFrames.length; i++) {
      totalDelayCentis += encodedFrames[i].delayCentis;
    }
    const durationSec = Number((totalDelayCentis / 100).toFixed(2));
    const fps = durationSec > 0 && encodedFrames.length > 0
      ? Number((encodedFrames.length / durationSec).toFixed(1))
      : 10;

    onProgress({ percent: 100, message: doneMessage });

    return {
      blob: gifBlob,
      dataUrl,
      width,
      height,
      sizeBytes: gifBlob.size,
      frameCount: encodedFrames.length,
      durationSec,
      fps,
      mimeType: 'image/gif',
      ext: 'gif'
    };
  }

  async function ensureDecoded(fileOrDecoded, onProgress) {
    if (fileOrDecoded && Array.isArray(fileOrDecoded.frames) && fileOrDecoded.width > 0) {
      return fileOrDecoded;
    }
    return await decodeGifFrames(fileOrDecoded, onProgress);
  }

  // ==========================================================================
  // 6. Tool 1: Resize
  // ==========================================================================
  async function resizeGifAnimation(fileOrDecoded, targetWidth, targetHeight, onProgress = () => {}) {
    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const src = createFrameCanvas(decoded.width, decoded.height);
    const dst = createFrameCanvas(targetWidth, targetHeight);
    dst.ctx.imageSmoothingEnabled = true;
    dst.ctx.imageSmoothingQuality = 'high';

    const encodedFrames = [];
    const total = decoded.frames.length;

    for (let i = 0; i < total; i++) {
      const f = decoded.frames[i];
      putFrameOnCanvas(src.ctx, f);
      dst.ctx.clearRect(0, 0, targetWidth, targetHeight);
      dst.ctx.drawImage(src.canvas, 0, 0, targetWidth, targetHeight);

      const imgData = dst.ctx.getImageData(0, 0, targetWidth, targetHeight);
      const quant = quantizeFrame(imgData.data, targetWidth, targetHeight, 256);
      encodedFrames.push({
        palette: quant.palette,
        indices: quant.indices,
        transparentIndex: quant.transparentIndex,
        delayCentis: f.delayCentis
      });

      onProgress({
        percent: Math.round(35 + ((i + 1) / total) * 55),
        message: `프레임 리사이즈 및 인코딩 중... (${i + 1}/${total})`
      });
      if (i % 3 === 0) await yieldToUI();
    }

    return finalizeGifResult(targetWidth, targetHeight, encodedFrames, onProgress, 'GIF 리사이즈 완료!');
  }

  // ==========================================================================
  // 7. Tool 2: Crop (Aspect Ratio Crop - Fill with Solid Color OR Cover Zoom)
  // ==========================================================================
  async function cropGifAnimation(fileOrDecoded, options = {}, onProgress = () => {}) {
    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const {
      aspectRatio = 1,      // targetWidth / targetHeight
      mode = 'cover',       // 'cover' (확대해 빈 공간 없이 크롭) | 'contain' (빈 공간 단색 채우기)
      bgColor = '#000000',  // used in 'contain' mode
      alignX = 0.5,         // 0 (left) .. 0.5 (center) .. 1 (right)
      alignY = 0.5          // 0 (top)  .. 0.5 (center) .. 1 (bottom)
    } = options;

    const origW = decoded.width;
    const origH = decoded.height;
    const origRatio = origW / origH;

    let outW = origW;
    let outH = origH;
    let sx = 0, sy = 0, sw = origW, sh = origH;
    let dx = 0, dy = 0, dw = origW, dh = origH;

    if (mode === 'cover') {
      // Crop inside original image (zoom/crop with zero empty space)
      if (origRatio > aspectRatio) {
        // Original is wider -> crop left/right
        sh = origH;
        sw = Math.max(1, Math.round(origH * aspectRatio));
        sx = Math.round((origW - sw) * alignX);
        sy = 0;
      } else {
        // Original is taller -> crop top/bottom
        sw = origW;
        sh = Math.max(1, Math.round(origW / aspectRatio));
        sx = 0;
        sy = Math.round((origH - sh) * alignY);
      }
      outW = sw;
      outH = sh;
      dx = 0; dy = 0; dw = outW; dh = outH;
    } else {
      // Contain mode: keep full image, pad empty space with solid bgColor
      if (origRatio > aspectRatio) {
        // Original is wider -> expand height
        outW = origW;
        outH = Math.max(1, Math.round(origW / aspectRatio));
      } else {
        // Original is taller -> expand width
        outH = origH;
        outW = Math.max(1, Math.round(origH * aspectRatio));
      }
      sx = 0; sy = 0; sw = origW; sh = origH;
      dx = Math.round((outW - origW) * alignX);
      dy = Math.round((outH - origH) * alignY);
      dw = origW;
      dh = origH;
    }

    const src = createFrameCanvas(origW, origH);
    const dst = createFrameCanvas(outW, outH);
    dst.ctx.imageSmoothingEnabled = true;
    dst.ctx.imageSmoothingQuality = 'high';

    const encodedFrames = [];
    const total = decoded.frames.length;

    for (let i = 0; i < total; i++) {
      const f = decoded.frames[i];
      putFrameOnCanvas(src.ctx, f);

      if (mode === 'contain') {
        dst.ctx.fillStyle = bgColor;
        dst.ctx.fillRect(0, 0, outW, outH);
      } else {
        dst.ctx.clearRect(0, 0, outW, outH);
      }
      dst.ctx.drawImage(src.canvas, sx, sy, sw, sh, dx, dy, dw, dh);

      const imgData = dst.ctx.getImageData(0, 0, outW, outH);
      const quant = quantizeFrame(imgData.data, outW, outH, 256);
      encodedFrames.push({
        palette: quant.palette,
        indices: quant.indices,
        transparentIndex: quant.transparentIndex,
        delayCentis: f.delayCentis
      });

      onProgress({
        percent: Math.round(35 + ((i + 1) / total) * 55),
        message: `프레임 크롭 처리 중... (${i + 1}/${total})`
      });
      if (i % 3 === 0) await yieldToUI();
    }

    return finalizeGifResult(outW, outH, encodedFrames, onProgress, 'GIF 크롭 완료!');
  }

  // ==========================================================================
  // 8. Tool 3: Downsizing (Scale Down + Frame Drop + Resolution/Quality Reduction)
  // ==========================================================================
  async function downsizeGifAnimation(fileOrDecoded, options = {}, onProgress = () => {}) {
    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const {
      scaleEnabled = false,
      scalePercent = 70,         // 20..95 (%)
      dropFramesEnabled = false,
      dropMode = 2,              // 2: drop every 2nd (keep 50%), 3: drop every 3rd (keep 67%), 4: keep 1 of 3 (33%)
      reduceResEnabled = false,
      qualityLevel = 'medium'    // 'light' (128 colors, 85% detail), 'medium' (64 colors, 70% detail), 'strong' (32 colors, 50% detail)
    } = options;

    // 1. Frame dropping with delay accumulation so playback speed stays consistent
    let selectedFrames = [];
    if (dropFramesEnabled && decoded.frames.length > 2) {
      let pendingDelay = 0;
      for (let i = 0; i < decoded.frames.length; i++) {
        const f = decoded.frames[i];
        let keep = true;
        if (dropMode === 2) {
          keep = (i % 2 === 0); // drop every 2nd -> ~50%
        } else if (dropMode === 3) {
          keep = (i % 3 !== 2); // drop every 3rd -> ~67%
        } else if (dropMode === 4) {
          keep = (i % 3 === 0); // keep 1 of 3 -> ~33%
        }
        if (keep) {
          selectedFrames.push({ ...f, delayCentis: f.delayCentis + pendingDelay });
          pendingDelay = 0;
        } else {
          pendingDelay += f.delayCentis;
        }
      }
      if (pendingDelay > 0 && selectedFrames.length > 0) {
        selectedFrames[selectedFrames.length - 1].delayCentis += pendingDelay;
      }
      if (selectedFrames.length === 0) selectedFrames = [decoded.frames[0]];
    } else {
      selectedFrames = decoded.frames.map(f => ({ ...f }));
    }

    // 2. Output dimensions (Scale Down + Resolution Reduction)
    let scaleFactor = scaleEnabled ? Math.max(0.1, Math.min(1.0, scalePercent / 100)) : 1.0;
    let maxColors = 256;
    let resFactor = 1.0;

    if (reduceResEnabled) {
      if (qualityLevel === 'light') {
        maxColors = 128;
        resFactor = scaleEnabled ? 1.0 : 0.85;
      } else if (qualityLevel === 'medium') {
        maxColors = 64;
        resFactor = scaleEnabled ? 1.0 : 0.7;
      } else {
        maxColors = 32;
        resFactor = scaleEnabled ? 1.0 : 0.5;
      }
    }

    const totalScale = scaleFactor * resFactor;
    const outW = Math.max(1, Math.round(decoded.width * totalScale));
    const outH = Math.max(1, Math.round(decoded.height * totalScale));

    const src = createFrameCanvas(decoded.width, decoded.height);
    const dst = createFrameCanvas(outW, outH);
    dst.ctx.imageSmoothingEnabled = true;
    dst.ctx.imageSmoothingQuality = 'high';

    const encodedFrames = [];
    const total = selectedFrames.length;

    for (let i = 0; i < total; i++) {
      const f = selectedFrames[i];
      putFrameOnCanvas(src.ctx, f);
      dst.ctx.clearRect(0, 0, outW, outH);
      dst.ctx.drawImage(src.canvas, 0, 0, outW, outH);

      const imgData = dst.ctx.getImageData(0, 0, outW, outH);
      const quant = quantizeFrame(imgData.data, outW, outH, maxColors);
      encodedFrames.push({
        palette: quant.palette,
        indices: quant.indices,
        transparentIndex: quant.transparentIndex,
        delayCentis: f.delayCentis
      });

      onProgress({
        percent: Math.round(35 + ((i + 1) / total) * 55),
        message: `용량 축소 인코딩 중... (${i + 1}/${total})`
      });
      if (i % 3 === 0) await yieldToUI();
    }

    return finalizeGifResult(outW, outH, encodedFrames, onProgress, 'GIF 용량 축소 완료!');
  }

  // ==========================================================================
  // 9. Tool 4: Format Conversion (MP4 Video & JPG / ZIP Images)
  // ==========================================================================
  // Pure JS Store-mode ZIP Builder (Zero Dependencies, CRC32 compliant)
  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function computeCrc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = crcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function buildZipBlob(files) {
    // files: [{ name: string, data: Uint8Array }]
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const file of files) {
      const nameBytes = encoder.encode(file.name);
      const data = file.data;
      const crc = computeCrc32(data);

      // Local file header (30 bytes + name)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034B50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0, true);
      lv.setUint16(8, 0, true); // store (no compression, JPG is already compressed)
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, data);

      // Central directory header (46 bytes + name)
      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014B50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + data.length;
    }

    let centralSize = 0;
    for (const c of centralParts) centralSize += c.length;

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054B50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }

  function canvasToBlobAsync(canvas, mimeType, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error(`${mimeType} 이미지 생성에 실패했습니다.`));
      }, mimeType, quality);
    });
  }

  async function convertGifToJpg(fileOrDecoded, options = {}, onProgress = () => {}) {
    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const {
      mode = 'single',      // 'single' | 'all'
      frameIndex = 0,
      quality = 0.92,
      bgColor = '#ffffff'
    } = options;

    const src = createFrameCanvas(decoded.width, decoded.height);
    const dst = createFrameCanvas(decoded.width, decoded.height);

    if (mode === 'single') {
      const safeIdx = Math.max(0, Math.min(decoded.frames.length - 1, frameIndex));
      onProgress({ percent: 60, message: `프레임 #${safeIdx + 1} JPG 변환 중...` });

      putFrameOnCanvas(src.ctx, decoded.frames[safeIdx]);
      dst.ctx.fillStyle = bgColor;
      dst.ctx.fillRect(0, 0, decoded.width, decoded.height);
      dst.ctx.drawImage(src.canvas, 0, 0);

      const blob = await canvasToBlobAsync(dst.canvas, 'image/jpeg', quality);
      const dataUrl = URL.createObjectURL(blob);

      onProgress({ percent: 100, message: 'JPG 변환 완료!' });
      return {
        blob,
        dataUrl,
        previewUrl: dataUrl,
        width: decoded.width,
        height: decoded.height,
        sizeBytes: blob.size,
        frameCount: 1,
        durationSec: 0,
        fps: 0,
        mimeType: 'image/jpeg',
        ext: 'jpg'
      };
    } else {
      // All frames -> ZIP of JPGs
      const zipEntries = [];
      let firstPreviewUrl = null;
      const total = decoded.frames.length;
      const padLen = String(total).length;

      for (let i = 0; i < total; i++) {
        putFrameOnCanvas(src.ctx, decoded.frames[i]);
        dst.ctx.fillStyle = bgColor;
        dst.ctx.fillRect(0, 0, decoded.width, decoded.height);
        dst.ctx.drawImage(src.canvas, 0, 0);

        const jpgBlob = await canvasToBlobAsync(dst.canvas, 'image/jpeg', quality);
        if (i === 0) {
          firstPreviewUrl = URL.createObjectURL(jpgBlob);
        }
        const arrBuf = await jpgBlob.arrayBuffer();
        const numStr = String(i + 1).padStart(Math.max(3, padLen), '0');
        zipEntries.push({
          name: `frame_${numStr}.jpg`,
          data: new Uint8Array(arrBuf)
        });

        onProgress({
          percent: Math.round(35 + ((i + 1) / total) * 55),
          message: `JPG 프레임 추출 중... (${i + 1}/${total})`
        });
        if (i % 3 === 0) await yieldToUI();
      }

      onProgress({ percent: 94, message: 'ZIP 아카이브 생성 중...' });
      const zipBlob = buildZipBlob(zipEntries);
      const zipUrl = URL.createObjectURL(zipBlob);
      onProgress({ percent: 100, message: `전체 ${total}프레임 JPG(ZIP) 변환 완료!` });

      return {
        blob: zipBlob,
        dataUrl: zipUrl,
        previewUrl: firstPreviewUrl,
        width: decoded.width,
        height: decoded.height,
        sizeBytes: zipBlob.size,
        frameCount: total,
        durationSec: decoded.durationSec,
        fps: decoded.fps,
        mimeType: 'application/zip',
        ext: 'zip'
      };
    }
  }

  async function convertGifToMp4(fileOrDecoded, options = {}, onProgress = () => {}) {
    if (typeof MediaRecorder === 'undefined') {
      throw new Error('이 브라우저는 동영상 녹화(MediaRecorder)를 지원하지 않습니다.');
    }

    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const {
      loops = 1,
      bgColor = '#000000',
      bitrate = 3000000
    } = options;

    // H.264/MP4 requires even dimensions
    const outW = decoded.width % 2 === 0 ? decoded.width : decoded.width + 1;
    const outH = decoded.height % 2 === 0 ? decoded.height : decoded.height + 1;

    const mimeCandidates = [
      { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
      { mime: 'video/mp4;codecs=avc1', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' }
    ];

    let chosen = null;
    for (const c of mimeCandidates) {
      if (MediaRecorder.isTypeSupported(c.mime)) {
        chosen = c;
        break;
      }
    }
    if (!chosen) {
      throw new Error('지원되는 비디오 인코딩 포맷을 찾을 수 없습니다.');
    }

    const src = createFrameCanvas(decoded.width, decoded.height);
    const dst = createFrameCanvas(outW, outH);

    // Draw initial frame before starting stream
    putFrameOnCanvas(src.ctx, decoded.frames[0]);
    dst.ctx.fillStyle = bgColor;
    dst.ctx.fillRect(0, 0, outW, outH);
    dst.ctx.drawImage(src.canvas, 0, 0);

    const stream = dst.canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: chosen.mime,
      videoBitsPerSecond: bitrate
    });

    const recordedChunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
    };

    const stoppedPromise = new Promise((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = (e) => reject(e.error || new Error('비디오 인코딩 오류가 발생했습니다.'));
    });

    const totalSteps = decoded.frames.length * loops;
    let step = 0;

    recorder.start(100);

    for (let loop = 0; loop < loops; loop++) {
      for (let i = 0; i < decoded.frames.length; i++) {
        const f = decoded.frames[i];
        putFrameOnCanvas(src.ctx, f);
        dst.ctx.fillStyle = bgColor;
        dst.ctx.fillRect(0, 0, outW, outH);
        dst.ctx.drawImage(src.canvas, 0, 0);

        step++;
        onProgress({
          percent: Math.round(35 + (step / totalSteps) * 60),
          message: `${chosen.ext.toUpperCase()} 동영상 녹화 중... (${step}/${totalSteps})`
        });

        await new Promise(r => setTimeout(r, Math.max(20, f.delayCentis * 10)));
      }
    }

    recorder.stop();
    await stoppedPromise;
    stream.getTracks().forEach(t => t.stop());

    const videoBlob = new Blob(recordedChunks, { type: chosen.mime.split(';')[0] });
    const dataUrl = URL.createObjectURL(videoBlob);
    const totalDurationSec = Number(((decoded.totalDelayCentis * loops) / 100).toFixed(2));
    const fps = totalDurationSec > 0
      ? Number(((decoded.frames.length * loops) / totalDurationSec).toFixed(1))
      : decoded.fps;

    onProgress({ percent: 100, message: `${chosen.ext.toUpperCase()} 변환 완료!` });

    return {
      blob: videoBlob,
      dataUrl,
      width: outW,
      height: outH,
      sizeBytes: videoBlob.size,
      frameCount: decoded.frames.length * loops,
      durationSec: totalDurationSec,
      fps,
      mimeType: chosen.mime.split(';')[0],
      ext: chosen.ext,
      isFallbackWebm: chosen.ext === 'webm'
    };
  }

  // ==========================================================================
  // 10. Tool 5: Rotate & Flip (90/180/270 deg + Horizontal / Vertical Flip)
  // ==========================================================================
  async function rotateGifAnimation(fileOrDecoded, options = {}, onProgress = () => {}) {
    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const {
      angle = 0,     // 0, 90, 180, 270
      flipH = false,
      flipV = false
    } = options;

    const normAngle = ((angle % 360) + 360) % 360;
    const swapDims = (normAngle === 90 || normAngle === 270);
    const outW = swapDims ? decoded.height : decoded.width;
    const outH = swapDims ? decoded.width : decoded.height;

    const src = createFrameCanvas(decoded.width, decoded.height);
    const dst = createFrameCanvas(outW, outH);

    const encodedFrames = [];
    const total = decoded.frames.length;

    for (let i = 0; i < total; i++) {
      const f = decoded.frames[i];
      putFrameOnCanvas(src.ctx, f);

      dst.ctx.save();
      dst.ctx.clearRect(0, 0, outW, outH);
      dst.ctx.translate(outW / 2, outH / 2);
      if (flipH || flipV) {
        dst.ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      }
      if (normAngle !== 0) {
        dst.ctx.rotate((normAngle * Math.PI) / 180);
      }
      dst.ctx.drawImage(src.canvas, -decoded.width / 2, -decoded.height / 2);
      dst.ctx.restore();

      const imgData = dst.ctx.getImageData(0, 0, outW, outH);
      const quant = quantizeFrame(imgData.data, outW, outH, 256);
      encodedFrames.push({
        palette: quant.palette,
        indices: quant.indices,
        transparentIndex: quant.transparentIndex,
        delayCentis: f.delayCentis
      });

      onProgress({
        percent: Math.round(35 + ((i + 1) / total) * 55),
        message: `프레임 회전/반전 처리 중... (${i + 1}/${total})`
      });
      if (i % 3 === 0) await yieldToUI();
    }

    return finalizeGifResult(outW, outH, encodedFrames, onProgress, 'GIF 회전/반전 완료!');
  }

  // ==========================================================================
  // 11. Tool 6: Optimize (Duplicate Merge + Delta Bounding-Box + Compact Palette)
  // ==========================================================================
  function areFramesSimilar(rgbaA, rgbaB, tolerance) {
    const len = rgbaA.length;
    for (let i = 0; i < len; i += 4) {
      const aA = rgbaA[i + 3] < 128 ? 0 : 255;
      const aB = rgbaB[i + 3] < 128 ? 0 : 255;
      if (aA !== aB) return false;
      if (aA === 0) continue;
      if (
        Math.abs(rgbaA[i] - rgbaB[i]) > tolerance ||
        Math.abs(rgbaA[i + 1] - rgbaB[i + 1]) > tolerance ||
        Math.abs(rgbaA[i + 2] - rgbaB[i + 2]) > tolerance
      ) {
        return false;
      }
    }
    return true;
  }

  async function optimizeGifAnimation(fileOrDecoded, options = {}, onProgress = () => {}) {
    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const {
      level = 'lossless' // 'lossless' | 'balanced' | 'strong'
    } = options;

    const tolerance = level === 'lossless' ? 2 : (level === 'balanced' ? 12 : 24);
    const maxColors = level === 'strong' ? 128 : 256;
    const width = decoded.width;
    const height = decoded.height;

    // Step 1: Merge consecutive identical / near-identical frames
    const deduped = [];
    for (let i = 0; i < decoded.frames.length; i++) {
      const cur = decoded.frames[i];
      if (deduped.length > 0 && areFramesSimilar(deduped[deduped.length - 1].rgba, cur.rgba, tolerance)) {
        deduped[deduped.length - 1].delayCentis += cur.delayCentis;
      } else {
        deduped.push({ ...cur });
      }
    }

    const encodedFrames = [];
    const total = deduped.length;

    // Keep track of what the GIF player's canvas looks like after each encoded frame
    const reconCanvas = new Uint8ClampedArray(width * height * 4);

    for (let i = 0; i < total; i++) {
      const cur = deduped[i];
      const curRgba = cur.rgba;

      if (i === 0) {
        const quant = quantizeFrame(curRgba, width, height, maxColors);
        // Update reconstructed canvas with actual quantized colors
        for (let p = 0; p < width * height; p++) {
          const idx = quant.indices[p];
          const p4 = p * 4;
          if (idx === quant.transparentIndex) {
            reconCanvas[p4] = 0; reconCanvas[p4 + 1] = 0; reconCanvas[p4 + 2] = 0; reconCanvas[p4 + 3] = 0;
          } else {
            const c = quant.palette[idx];
            reconCanvas[p4] = c[0]; reconCanvas[p4 + 1] = c[1]; reconCanvas[p4 + 2] = c[2]; reconCanvas[p4 + 3] = 255;
          }
        }
        encodedFrames.push({
          left: 0,
          top: 0,
          width,
          height,
          palette: quant.palette,
          indices: quant.indices,
          transparentIndex: quant.transparentIndex,
          delayCentis: cur.delayCentis,
          disposal: 1
        });
      } else {
        // Check whether delta compression (disposal=1) is valid:
        // If any previously opaque pixel becomes transparent now, we cannot keep previous frame via disposal=1
        let needsFullReset = false;
        let minX = width, minY = height, maxX = -1, maxY = -1;

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const p4 = (y * width + x) * 4;
            const prevOpaque = reconCanvas[p4 + 3] >= 128;
            const curOpaque = curRgba[p4 + 3] >= 128;

            if (prevOpaque && !curOpaque) {
              needsFullReset = true;
              break;
            }

            let changed = false;
            if (prevOpaque !== curOpaque) {
              changed = true;
            } else if (curOpaque) {
              if (
                Math.abs(curRgba[p4] - reconCanvas[p4]) > tolerance ||
                Math.abs(curRgba[p4 + 1] - reconCanvas[p4 + 1]) > tolerance ||
                Math.abs(curRgba[p4 + 2] - reconCanvas[p4 + 2]) > tolerance
              ) {
                changed = true;
              }
            }

            if (changed) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
          if (needsFullReset) break;
        }

        if (needsFullReset) {
          // Previous frame must clear to background so new transparent pixels show cleanly
          encodedFrames[encodedFrames.length - 1].disposal = 2;
          const quant = quantizeFrame(curRgba, width, height, maxColors);
          for (let p = 0; p < width * height; p++) {
            const idx = quant.indices[p];
            const p4 = p * 4;
            if (idx === quant.transparentIndex) {
              reconCanvas[p4] = 0; reconCanvas[p4 + 1] = 0; reconCanvas[p4 + 2] = 0; reconCanvas[p4 + 3] = 0;
            } else {
              const c = quant.palette[idx];
              reconCanvas[p4] = c[0]; reconCanvas[p4 + 1] = c[1]; reconCanvas[p4 + 2] = c[2]; reconCanvas[p4 + 3] = 255;
            }
          }
          encodedFrames.push({
            left: 0,
            top: 0,
            width,
            height,
            palette: quant.palette,
            indices: quant.indices,
            transparentIndex: quant.transparentIndex,
            delayCentis: cur.delayCentis,
            disposal: 1
          });
        } else if (maxX < minX || maxY < minY) {
          // Completely identical to reconstructed canvas -> merge delay into previous frame
          encodedFrames[encodedFrames.length - 1].delayCentis += cur.delayCentis;
        } else {
          // Sub-rectangle delta frame with transparent unchanged pixels!
          const boxW = maxX - minX + 1;
          const boxH = maxY - minY + 1;
          const subRgba = new Uint8ClampedArray(boxW * boxH * 4);

          for (let by = 0; by < boxH; by++) {
            const sy = minY + by;
            for (let bx = 0; bx < boxW; bx++) {
              const sx = minX + bx;
              const srcP4 = (sy * width + sx) * 4;
              const dstP4 = (by * boxW + bx) * 4;

              const prevOpaque = reconCanvas[srcP4 + 3] >= 128;
              const curOpaque = curRgba[srcP4 + 3] >= 128;
              const unchanged = prevOpaque && curOpaque &&
                Math.abs(curRgba[srcP4] - reconCanvas[srcP4]) <= tolerance &&
                Math.abs(curRgba[srcP4 + 1] - reconCanvas[srcP4 + 1]) <= tolerance &&
                Math.abs(curRgba[srcP4 + 2] - reconCanvas[srcP4 + 2]) <= tolerance;

              if (unchanged || !curOpaque) {
                subRgba[dstP4 + 3] = 0; // transparent -> keeps previous canvas pixel
              } else {
                subRgba[dstP4] = curRgba[srcP4];
                subRgba[dstP4 + 1] = curRgba[srcP4 + 1];
                subRgba[dstP4 + 2] = curRgba[srcP4 + 2];
                subRgba[dstP4 + 3] = 255;
              }
            }
          }

          const quant = quantizeFrame(subRgba, boxW, boxH, maxColors, true);

          // Update reconstructed canvas with non-transparent quantized pixels
          for (let by = 0; by < boxH; by++) {
            const sy = minY + by;
            for (let bx = 0; bx < boxW; bx++) {
              const sx = minX + bx;
              const qIdx = quant.indices[by * boxW + bx];
              if (qIdx !== quant.transparentIndex) {
                const c = quant.palette[qIdx];
                const dstP4 = (sy * width + sx) * 4;
                reconCanvas[dstP4] = c[0];
                reconCanvas[dstP4 + 1] = c[1];
                reconCanvas[dstP4 + 2] = c[2];
                reconCanvas[dstP4 + 3] = 255;
              }
            }
          }

          encodedFrames.push({
            left: minX,
            top: minY,
            width: boxW,
            height: boxH,
            palette: quant.palette,
            indices: quant.indices,
            transparentIndex: quant.transparentIndex,
            delayCentis: cur.delayCentis,
            disposal: 1
          });
        }
      }

      onProgress({
        percent: Math.round(35 + ((i + 1) / total) * 55),
        message: `프레임 차분/팔레트 최적화 중... (${i + 1}/${total})`
      });
      if (i % 3 === 0) await yieldToUI();
    }

    return finalizeGifResult(width, height, encodedFrames, onProgress, 'GIF 최적화 완료!');
  }

  // ==========================================================================
  // 12. Tool 7: Reverse (Reverse Playback & Optional Boomerang/Ping-Pong)
  // ==========================================================================
  async function reverseGifAnimation(fileOrDecoded, options = {}, onProgress = () => {}) {
    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const { boomerang = false } = options;

    let sequence = [];
    if (boomerang && decoded.frames.length > 2) {
      sequence = [
        ...decoded.frames,
        ...decoded.frames.slice(1, -1).reverse()
      ];
    } else {
      sequence = [...decoded.frames].reverse();
    }

    const encodedFrames = [];
    const total = sequence.length;

    for (let i = 0; i < total; i++) {
      const f = sequence[i];
      const quant = quantizeFrame(f.rgba, decoded.width, decoded.height, 256);
      encodedFrames.push({
        palette: quant.palette,
        indices: quant.indices,
        transparentIndex: quant.transparentIndex,
        delayCentis: f.delayCentis
      });

      onProgress({
        percent: Math.round(35 + ((i + 1) / total) * 55),
        message: `역재생 프레임 인코딩 중... (${i + 1}/${total})`
      });
      if (i % 3 === 0) await yieldToUI();
    }

    return finalizeGifResult(decoded.width, decoded.height, encodedFrames, onProgress, 'GIF 역재생 변환 완료!');
  }

  // ==========================================================================
  // 13. Tool 8: Speed (Multiplier or Target FPS, with Smart High-Speed Frame Skip)
  // ==========================================================================
  async function changeSpeedGifAnimation(fileOrDecoded, options = {}, onProgress = () => {}) {
    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const {
      mode = 'multiplier',   // 'multiplier' | 'fps'
      speedMultiplier = 1.5, // 0.25 .. 4.0
      targetFps = 15         // 1 .. 50
    } = options;

    const adjustedFrames = [];
    if (mode === 'fps') {
      const delayCentis = Math.max(2, Math.round(100 / Math.max(1, Math.min(50, targetFps))));
      for (const f of decoded.frames) {
        adjustedFrames.push({ ...f, delayCentis });
      }
    } else {
      const mult = Math.max(0.2, Math.min(5.0, speedMultiplier));
      let carryCentis = 0;
      for (let i = 0; i < decoded.frames.length; i++) {
        const f = decoded.frames[i];
        const scaled = (f.delayCentis / mult) + carryCentis;
        // GIF minimum reliable delay is 2 centiseconds (20ms). If scaled < 2, accumulate & skip frame cleanly.
        if (scaled < 2 && i < decoded.frames.length - 1 && adjustedFrames.length > 0) {
          carryCentis = scaled;
          continue;
        }
        const finalDelay = Math.max(2, Math.round(scaled));
        carryCentis = 0;
        adjustedFrames.push({ ...f, delayCentis: finalDelay });
      }
      if (adjustedFrames.length === 0) {
        adjustedFrames.push({ ...decoded.frames[0], delayCentis: 2 });
      }
    }

    const encodedFrames = [];
    const total = adjustedFrames.length;

    for (let i = 0; i < total; i++) {
      const f = adjustedFrames[i];
      const quant = quantizeFrame(f.rgba, decoded.width, decoded.height, 256);
      encodedFrames.push({
        palette: quant.palette,
        indices: quant.indices,
        transparentIndex: quant.transparentIndex,
        delayCentis: f.delayCentis
      });

      onProgress({
        percent: Math.round(35 + ((i + 1) / total) * 55),
        message: `재생 속도 적용 및 인코딩 중... (${i + 1}/${total})`
      });
      if (i % 3 === 0) await yieldToUI();
    }

    return finalizeGifResult(decoded.width, decoded.height, encodedFrames, onProgress, 'GIF 속도 조절 완료!');
  }

  // ==========================================================================
  // 14. Tool 9: Cut (Trim Frame Segment)
  // ==========================================================================
  async function cutGifAnimation(fileOrDecoded, options = {}, onProgress = () => {}) {
    const decoded = await ensureDecoded(fileOrDecoded, onProgress);
    const totalOrig = decoded.frames.length;
    const startIdx = Math.max(0, Math.min(totalOrig - 1, options.startFrame || 0));
    const endIdx = Math.max(startIdx, Math.min(totalOrig - 1, options.endFrame !== undefined ? options.endFrame : totalOrig - 1));

    const sliced = decoded.frames.slice(startIdx, endIdx + 1);
    const encodedFrames = [];
    const total = sliced.length;

    for (let i = 0; i < total; i++) {
      const f = sliced[i];
      const quant = quantizeFrame(f.rgba, decoded.width, decoded.height, 256);
      encodedFrames.push({
        palette: quant.palette,
        indices: quant.indices,
        transparentIndex: quant.transparentIndex,
        delayCentis: f.delayCentis
      });

      onProgress({
        percent: Math.round(35 + ((i + 1) / total) * 55),
        message: `선택 구간 인코딩 중... (${i + 1}/${total})`
      });
      if (i % 3 === 0) await yieldToUI();
    }

    return finalizeGifResult(decoded.width, decoded.height, encodedFrames, onProgress, 'GIF 구간 자르기 완료!');
  }

  // ==========================================================================
  // 15. Tool 10: Create GIF from Multiple Images (JPG/PNG/WebP + Fade Effect)
  // ==========================================================================
  function drawFittedSource(ctx, source, srcW, srcH, outW, outH, fitMode, bgColor) {
    ctx.save();
    ctx.fillStyle = bgColor || '#000000';
    ctx.fillRect(0, 0, outW, outH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const srcRatio = srcW / srcH;
    const dstRatio = outW / outH;

    if (fitMode === 'cover') {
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
      ctx.drawImage(source, sx, sy, sw, sh, 0, 0, outW, outH);
    } else {
      let dx = 0, dy = 0, dw = outW, dh = outH;
      if (srcRatio > dstRatio) {
        dw = outW;
        dh = outW / srcRatio;
        dy = (outH - dh) / 2;
      } else {
        dh = outH;
        dw = outH * srcRatio;
        dx = (outW - dw) / 2;
      }
      ctx.drawImage(source, 0, 0, srcW, srcH, dx, dy, dw, dh);
    }
    ctx.restore();
  }

  async function createGifFromImages(imageItems, options = {}, onProgress = () => {}) {
    if (!Array.isArray(imageItems) || imageItems.length === 0) {
      throw new Error('최소 1장 이상의 이미지를 업로드해 주세요.');
    }

    const {
      width = 480,
      height = 480,
      fitMode = 'contain',        // 'contain' | 'cover'
      bgColor = '#000000',
      frameDelayCentis = 60,      // e.g. 60 = 0.6s per image
      boomerang = false,
      fadeEnabled = false,
      fadeSteps = 4,              // intermediate crossfade frames between two images
      fadeStepDelayCentis = 6,    // 60ms per transition step
      fadeLoopEnd = true,
      maxColors = 256
    } = options;

    const outW = Math.max(1, Math.round(width));
    const outH = Math.max(1, Math.round(height));

    onProgress({ percent: 5, message: '이미지 프레임 정규화 중...' });

    // Build playback sequence (normal or ping-pong boomerang)
    let seqItems = [...imageItems];
    if (boomerang && imageItems.length > 2) {
      seqItems = [...imageItems, ...imageItems.slice(1, -1).reverse()];
    }

    // Pre-render each unique item onto a fitted RGBA canvas/buffer
    const renderedCache = new Map();
    for (let i = 0; i < imageItems.length; i++) {
      const item = imageItems[i];
      if (item.rgba && item.width === outW && item.height === outH) {
        renderedCache.set(item, { rgba: item.rgba, canvas: null });
      } else {
        const { canvas, ctx } = createFrameCanvas(outW, outH);
        const srcW = item.width || (item.source && (item.source.naturalWidth || item.source.width)) || outW;
        const srcH = item.height || (item.source && (item.source.naturalHeight || item.source.height)) || outH;
        drawFittedSource(ctx, item.source, srcW, srcH, outW, outH, fitMode, bgColor);
        const imgData = ctx.getImageData(0, 0, outW, outH);
        renderedCache.set(item, { rgba: new Uint8ClampedArray(imgData.data), canvas });
      }
      if (i % 4 === 0) await yieldToUI();
    }

    const useFade = fadeEnabled && seqItems.length > 1 && fadeSteps > 0;
    const totalTransitions = useFade ? (fadeLoopEnd ? seqItems.length : seqItems.length - 1) : 0;
    const totalOutFrames = seqItems.length + totalTransitions * (useFade ? fadeSteps : 0);

    const encodedFrames = [];
    const blendRgba = useFade ? new Uint8ClampedArray(outW * outH * 4) : null;
    let doneCount = 0;

    for (let i = 0; i < seqItems.length; i++) {
      const curItem = seqItems[i];
      const curRendered = renderedCache.get(curItem);

      // 1. Main hold frame
      const quantMain = quantizeFrame(curRendered.rgba, outW, outH, maxColors);
      encodedFrames.push({
        palette: quantMain.palette,
        indices: quantMain.indices,
        transparentIndex: quantMain.transparentIndex,
        delayCentis: Math.max(2, Math.round(frameDelayCentis))
      });
      doneCount++;
      onProgress({
        percent: Math.round(10 + (doneCount / totalOutFrames) * 80),
        message: `GIF 프레임 생성 중... (${doneCount}/${totalOutFrames})`
      });
      if (doneCount % 3 === 0) await yieldToUI();

      // 2. Optional Crossfade Transition frames to next image
      const hasNext = i < seqItems.length - 1 || (fadeLoopEnd && seqItems.length > 1);
      if (useFade && hasNext) {
        const nextItem = seqItems[(i + 1) % seqItems.length];
        const nextRendered = renderedCache.get(nextItem);
        const rgbaA = curRendered.rgba;
        const rgbaB = nextRendered.rgba;

        for (let s = 1; s <= fadeSteps; s++) {
          const alpha = s / (fadeSteps + 1);
          const inv = 1 - alpha;
          for (let p = 0; p < blendRgba.length; p += 4) {
            blendRgba[p] = Math.round(rgbaA[p] * inv + rgbaB[p] * alpha);
            blendRgba[p + 1] = Math.round(rgbaA[p + 1] * inv + rgbaB[p + 1] * alpha);
            blendRgba[p + 2] = Math.round(rgbaA[p + 2] * inv + rgbaB[p + 2] * alpha);
            blendRgba[p + 3] = Math.round(rgbaA[p + 3] * inv + rgbaB[p + 3] * alpha);
          }

          const quantFade = quantizeFrame(blendRgba, outW, outH, maxColors);
          encodedFrames.push({
            palette: quantFade.palette,
            indices: quantFade.indices,
            transparentIndex: quantFade.transparentIndex,
            delayCentis: Math.max(2, Math.round(fadeStepDelayCentis))
          });

          doneCount++;
          onProgress({
            percent: Math.round(10 + (doneCount / totalOutFrames) * 80),
            message: `페이드 전환 프레임 생성 중... (${doneCount}/${totalOutFrames})`
          });
          if (doneCount % 3 === 0) await yieldToUI();
        }
      }
    }

    return finalizeGifResult(outW, outH, encodedFrames, onProgress, '이미지 → GIF 생성 완료!');
  }

  // Export
  global.GifEngine = {
    encodeLZW,
    quantizeFrame,
    buildGifBinary,
    decodeGifFrames,
    resizeGifAnimation,
    cropGifAnimation,
    downsizeGifAnimation,
    convertGifToJpg,
    convertGifToMp4,
    rotateGifAnimation,
    optimizeGifAnimation,
    reverseGifAnimation,
    changeSpeedGifAnimation,
    cutGifAnimation,
    createGifFromImages
  };

})(typeof window !== 'undefined' ? window : global);
