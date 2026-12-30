import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  adjustRgbBrightness,
  clampAngle,
  computeContourOffset,
  computeForegroundMask,
  computeLuminance,
  computeVoxelDepth,
  estimateBorderBackgroundRgb,
  getResolutionGridCount,
  mapLuminanceToGlyph,
  mapLuminanceToStudioEmberRgb,
  type PortraitRenderMode,
  type VoxelCell,
} from '../utils/voxelPortrait';
import { FloatingMathCards } from './FloatingMathCards';

interface PixelPortrait3DProps {
  src: string;
  alt: string;
}

type SculptFinish = 'ember' | 'color';
type StudioTone = 'studio' | 'natural';

interface PreparedPortrait {
  studioCanvas: HTMLCanvasElement;
  naturalCanvas: HTMLCanvasElement;
  sampleSize: number;
  lum: Float32Array;
  edge: Float32Array;
  mask: Float32Array;
  rgb: Uint8ClampedArray;
}

interface DriftPixel {
  rx: number;
  ry: number;
  size: number;
  color: string;
  alpha: number;
}

const MODE_OPTIONS: Array<{ id: PortraitRenderMode; label: string }> = [
  { id: 'free', label: 'Free' },
  { id: 'contours', label: 'Contours' },
  { id: 'glyphs', label: 'Glyphs' },
  { id: 'sculpt', label: '3D Sculpt' },
];

const DEFAULT_YAW = -0.22;
const DEFAULT_PITCH = 0.14;

/**
 * Applies a cinema-grade warm obsidian × burnt-ember chiaroscuro grade so a bright
 * daylight headshot merges seamlessly into a dark luxury portfolio hero:
 * - Deepens flat shadows into rich warm espresso-obsidian
 * - Compresses stark white highlights (shirt collar) into soft smoked alabaster
 * - Partially desaturates toward warm monochrome-bronze while preserving natural skin
 * - Adds subtle directional rim lighting from the right & shadow falloff on the left
 */
function buildCinemaCutoutCanvas(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  cropSize: number,
  cutoutSize: number,
  stylized: boolean
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = cutoutSize;
  canvas.height = cutoutSize;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, cutoutSize, cutoutSize);
  const imgData = ctx.getImageData(0, 0, cutoutSize, cutoutSize);
  const px = imgData.data;
  const bgRgb = estimateBorderBackgroundRgb(px, cutoutSize, cutoutSize);
  const fullMask = computeForegroundMask(px, cutoutSize, cutoutSize, bgRgb);

  for (let y = 0; y < cutoutSize; y += 1) {
    const ny = y / cutoutSize;
    // Smooth bottom shoulder fade so blazer dissolves organically into the obsidian ground
    const bottomFade =
      ny > 0.76 ? Math.pow(Math.max(0, 1 - (ny - 0.76) / 0.24), 1.35) : 1;

    for (let x = 0; x < cutoutSize; x += 1) {
      const nx = x / cutoutSize;
      const i = y * cutoutSize + x;
      const p = i * 4;
      const m = fullMask[i];

      let r = px[p] / 255;
      let g = px[p + 1] / 255;
      let b = px[p + 2] / 255;

      if (stylized) {
        // Compute perceptual luminance and apply sculptural cinema S-curve
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        // High-contrast editorial S-curve pulling flat darks down & calming blown highlights
        let graded = Math.pow(Math.max(0, lum), 1.24);
        graded = graded * graded * (3 - 2 * graded) * 0.42 + graded * 0.58;
        // Gently compress stark white shirt collar so it never overwhelms dark UI
        graded = Math.min(0.86, graded * 0.92);

        // Directional chiaroscuro lighting: subtle shadow falloff left, warm rim right
        const keyLight = 0.76 + nx * 0.36;
        // Slight soft vertical highlight focus across upper face
        const faceFocus = 1.08 - Math.pow(Math.max(0, ny - 0.38), 2) * 0.85;
        const shaped = Math.max(0, Math.min(1, graded * keyLight * faceFocus));

        // Blend ~56% toward warm obsidian-copper monochrome, keeping subtle authentic skin hint
        const toneR = shaped < 0.48
          ? (0.06 + (0.76 - 0.06) * (shaped / 0.48))
          : (0.76 + (0.98 - 0.76) * ((shaped - 0.48) / 0.52));
        const toneG = shaped < 0.48
          ? (0.025 + (0.34 - 0.025) * (shaped / 0.48))
          : (0.34 + (0.87 - 0.34) * ((shaped - 0.48) / 0.52));
        const toneB = shaped < 0.48
          ? (0.015 + (0.18 - 0.015) * (shaped / 0.48))
          : (0.18 + (0.78 - 0.18) * ((shaped - 0.48) / 0.52));

        // Keep 36% of natural color detail gently darkened & warmed so it still looks like Sefiane
        const natScale = 0.62 * keyLight * faceFocus;
        r = toneR * 0.64 + Math.min(1, r * natScale * 1.05) * 0.36;
        g = toneG * 0.64 + Math.min(1, g * natScale * 0.95) * 0.36;
        b = toneB * 0.64 + Math.min(1, b * natScale * 0.86) * 0.36;

        // Subtle warm burnt-ember rim edge glow right along the right contour silhouette
        if (nx > 0.5 && m < 0.94 && m > 0.15) {
          const rim = (1 - m) * 0.6;
          r = Math.min(1, r + rim * 0.9);
          g = Math.min(1, g + rim * 0.32);
          b = Math.min(1, b + rim * 0.14);
        }
      } else {
        // Natural photo option with light warm integration
        r = Math.min(1, r * 1.03);
        g = Math.min(1, g * 0.99);
        b = Math.min(1, b * 0.95);
      }

      px[p] = Math.round(Math.max(0, Math.min(255, r * 255)));
      px[p + 1] = Math.round(Math.max(0, Math.min(255, g * 255)));
      px[p + 2] = Math.round(Math.max(0, Math.min(255, b * 255)));
      px[p + 3] = Math.round(Math.max(0, Math.min(1, m * bottomFade)) * 255);
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (stylized) {
    // Soft atmospheric burnt-ember glaze along the right side of the portrait
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    const rimGrad = ctx.createRadialGradient(
      cutoutSize * 0.88,
      cutoutSize * 0.36,
      cutoutSize * 0.04,
      cutoutSize * 0.78,
      cutoutSize * 0.44,
      cutoutSize * 0.54
    );
    rimGrad.addColorStop(0, 'rgba(255, 92, 53, 0.24)');
    rimGrad.addColorStop(0.55, 'rgba(180, 62, 25, 0.08)');
    rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(0, 0, cutoutSize, cutoutSize);

    // Subtle deep shadow falloff on far left shoulder so subject emerges from darkness
    const shadowGrad = ctx.createLinearGradient(0, 0, cutoutSize * 0.42, 0);
    shadowGrad.addColorStop(0, 'rgba(9, 4, 2, 0.48)');
    shadowGrad.addColorStop(1, 'rgba(9, 4, 2, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(0, 0, cutoutSize * 0.42, cutoutSize);
    ctx.restore();
  }

  return canvas;
}

// Deterministic floating mosaic scatter drifting off the right hair/shoulder edge
function buildScatterPixels(prep: PreparedPortrait): DriftPixel[] {
  const out: DriftPixel[] = [];
  const s = prep.sampleSize;
  const step = 4;

  for (let y = 6; y < s - 8; y += step) {
    for (let x = Math.floor(s * 0.56); x < s - 2; x += step) {
      const idx = y * s + x;
      const m = prep.mask[idx];
      const leftIdx = y * s + Math.max(0, x - step);
      const isEdgeBand =
        (m > 0.12 && m < 0.85) ||
        (m < 0.18 && prep.mask[leftIdx] > 0.55);

      if (!isEdgeBand) continue;

      const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const rand = hash - Math.floor(hash);
      if (rand < 0.26) continue;

      const driftCount = rand > 0.7 ? 3 : rand > 0.46 ? 2 : 1;
      for (let d = 0; d < driftCount; d += 1) {
        const jHash = Math.sin((x + d * 7) * 41.3 + (y + d * 3) * 19.7) * 15731.743;
        const jRand = jHash - Math.floor(jHash);
        const rx = (x + d * 3.6 + jRand * 2.2) / s;
        const ry = (y + (jRand - 0.5) * 3.0) / s;
        if (rx > 1.06) continue;

        const isBright = jRand > 0.8;
        const isEmber = jRand > 0.4;
        const color = isBright
          ? '#F4ECE6'
          : isEmber
            ? '#FF5C35'
            : '#8B351A';

        out.push({
          rx,
          ry,
          size: d === 0 ? 6.2 : d === 1 ? 4.6 : 3.2,
          color,
          alpha: Math.max(0.18, 0.8 - d * 0.22 - (1 - jRand) * 0.1),
        });
      }
    }
  }

  return out;
}

export function PixelPortrait3D({ src, alt }: PixelPortrait3DProps) {
  const [mode, setMode] = useState<PortraitRenderMode>('free');
  const [studioTone, setStudioTone] = useState<StudioTone>('studio');
  const [sculptFinish, setSculptFinish] = useState<SculptFinish>('ember');
  const [imageReady, setImageReady] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const preparedRef = useRef<PreparedPortrait | null>(null);
  const scatterRef = useRef<DriftPixel[]>([]);
  const voxelsRef = useRef<VoxelCell[]>([]);

  const modeRef = useRef<PortraitRenderMode>(mode);
  const toneRef = useRef<StudioTone>(studioTone);
  const finishRef = useRef<SculptFinish>(sculptFinish);

  const targetPointerRef = useRef({ x: 0.5, y: 0.45, active: false });
  const currentPointerRef = useRef({ x: 0.5, y: 0.45 });
  const targetRotRef = useRef({ yaw: DEFAULT_YAW, pitch: DEFAULT_PITCH });
  const currentRotRef = useRef({ yaw: DEFAULT_YAW, pitch: DEFAULT_PITCH });
  const draggingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const scheduleRenderRef = useRef<(() => void) | null>(null);

  const buildPortraitAssets = (img: HTMLImageElement) => {
    const natW = img.naturalWidth || 1;
    const natH = img.naturalHeight || 1;
    const cropSize = Math.min(natW, natH);
    const sx = (natW - cropSize) * 0.5;
    const sy = Math.max(0, (natH - cropSize) * 0.08);

    const cutoutSize = 640;
    const studioCanvas = buildCinemaCutoutCanvas(img, sx, sy, cropSize, cutoutSize, true);
    const naturalCanvas = buildCinemaCutoutCanvas(img, sx, sy, cropSize, cutoutSize, false);

    // Sampling grid for pixel scatter, Contours, and Glyphs
    const sampleSize = 96;
    const sCanvas = document.createElement('canvas');
    sCanvas.width = sampleSize;
    sCanvas.height = sampleSize;
    const sCtx = sCanvas.getContext('2d', { willReadFrequently: true });
    if (!sCtx) return;

    sCtx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, sampleSize, sampleSize);
    const sPx = sCtx.getImageData(0, 0, sampleSize, sampleSize).data;
    const sBg = estimateBorderBackgroundRgb(sPx, sampleSize, sampleSize);
    const sMask = computeForegroundMask(sPx, sampleSize, sampleSize, sBg);

    const total = sampleSize * sampleSize;
    const lum = new Float32Array(total);
    const edge = new Float32Array(total);
    const rgb = new Uint8ClampedArray(total * 3);

    for (let i = 0; i < total; i += 1) {
      const sp = i * 4;
      const r = sPx[sp];
      const g = sPx[sp + 1];
      const b = sPx[sp + 2];
      rgb[i * 3] = r;
      rgb[i * 3 + 1] = g;
      rgb[i * 3 + 2] = b;
      lum[i] = computeLuminance(r, g, b);
    }

    for (let y = 1; y < sampleSize - 1; y += 1) {
      for (let x = 1; x < sampleSize - 1; x += 1) {
        const tl = lum[(y - 1) * sampleSize + (x - 1)];
        const t = lum[(y - 1) * sampleSize + x];
        const tr = lum[(y - 1) * sampleSize + (x + 1)];
        const l = lum[y * sampleSize + (x - 1)];
        const r = lum[y * sampleSize + (x + 1)];
        const bl = lum[(y + 1) * sampleSize + (x - 1)];
        const b = lum[(y + 1) * sampleSize + x];
        const br = lum[(y + 1) * sampleSize + (x + 1)];
        const gx = -tl - 2 * l - bl + tr + 2 * r + br;
        const gy = -tl - 2 * t - tr + bl + 2 * b + br;
        edge[y * sampleSize + x] = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.45);
      }
    }

    const prep: PreparedPortrait = {
      studioCanvas,
      naturalCanvas,
      sampleSize,
      lum,
      edge,
      mask: sMask,
      rgb,
    };
    preparedRef.current = prep;
    scatterRef.current = buildScatterPixels(prep);

    // Isolated 3D voxel bust for Sculpt mode (no background wall)
    const gridCount = getResolutionGridCount('balanced');
    const vCanvas = document.createElement('canvas');
    vCanvas.width = gridCount;
    vCanvas.height = gridCount;
    const vCtx = vCanvas.getContext('2d', { willReadFrequently: true });
    if (!vCtx) return;

    vCtx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, gridCount, gridCount);
    const vPx = vCtx.getImageData(0, 0, gridCount, gridCount).data;
    const vBg = estimateBorderBackgroundRgb(vPx, gridCount, gridCount);
    const vMask = computeForegroundMask(vPx, gridCount, gridCount, vBg);

    const cells: VoxelCell[] = [];
    const span = 2.08;
    const step = span / gridCount;

    for (let gy = 0; gy < gridCount; gy += 1) {
      for (let gx = 0; gx < gridCount; gx += 1) {
        const idx = gy * gridCount + gx;
        if (vMask[idx] < 0.34) continue;
        const p = idx * 4;
        const r = vPx[p];
        const g = vPx[p + 1];
        const b = vPx[p + 2];
        const luminance = computeLuminance(r, g, b);
        const nx = (gx + 0.5) * step - span * 0.5;
        const ny = (gy + 0.5) * step - span * 0.5;
        const depth = computeVoxelDepth(luminance, nx, ny, 0.66) * (0.65 + vMask[idx] * 0.35);
        cells.push({ gx, gy, nx, ny, r, g, b, luminance, depth });
      }
    }

    voxelsRef.current = cells;
    setImageReady(true);
    setImageFailed(false);
    scheduleRenderRef.current?.();
  };

  useEffect(() => {
    modeRef.current = mode;
    scheduleRenderRef.current?.();
  }, [mode]);

  useEffect(() => {
    toneRef.current = studioTone;
    scheduleRenderRef.current?.();
  }, [studioTone]);

  useEffect(() => {
    finishRef.current = sculptFinish;
    scheduleRenderRef.current?.();
  }, [sculptFinish]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => buildPortraitAssets(img);
    img.onerror = () => setImageFailed(true);
    img.src = src;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  useEffect(() => {
    if (!imageReady) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let resizeRafId = 0;
    let width = 680;
    let height = 580;

    // Commanding large hero portrait scale (fills vertical space like a keynote centerpiece)
    const getPortraitRect = () => {
      const size = Math.min(width * 1.02, height * 1.05);
      const x = (width - size) * 0.5;
      const y = height - size + size * 0.04;
      return { x, y, size };
    };

    const drawFreeMode = (prep: PreparedPortrait) => {
      const { x: px, y: py, size } = getPortraitRect();
      const offsetX = (currentPointerRef.current.x - 0.5) * -10;
      const offsetY = (currentPointerRef.current.y - 0.5) * -6;

      // Atmospheric burnt-ember halo backlighting the towering silhouette
      const halo = ctx.createRadialGradient(
        width * 0.54 + offsetX * 0.4,
        py + size * 0.36 + offsetY * 0.4,
        size * 0.06,
        width * 0.52,
        py + size * 0.44,
        size * 0.62
      );
      halo.addColorStop(0, 'rgba(255, 92, 53, 0.34)');
      halo.addColorStop(0.42, 'rgba(154, 46, 14, 0.18)');
      halo.addColorStop(1, 'rgba(11, 5, 3, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // Subtle drifting square pixels disintegrating off the right silhouette edge
      const scatter = scatterRef.current;
      for (let i = 0; i < scatter.length; i += 1) {
        const pt = scatter[i];
        const drawX = px + pt.rx * size + offsetX * 1.35;
        const drawY = py + pt.ry * size + offsetY * 1.2;
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.fillRect(drawX, drawY, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      const source = toneRef.current === 'studio' ? prep.studioCanvas : prep.naturalCanvas;
      ctx.drawImage(source, px + offsetX, py + offsetY, size, size);
    };

    const drawContoursMode = (prep: PreparedPortrait) => {
      const { x: px, y: py, size } = getPortraitRect();
      const s = prep.sampleSize;
      const lines = 60;
      const cols = 90;
      const ptrX = currentPointerRef.current.x * width;
      const ptrY = currentPointerRef.current.y * height;

      ctx.save();
      for (let r = 0; r < lines; r += 1) {
        const ny = (r + 0.5) / lines;
        const baseY = py + ny * size;
        const sy = Math.min(s - 1, Math.floor(ny * s));
        const bottomFade = ny > 0.78 ? Math.max(0, 1 - (ny - 0.78) / 0.22) : 1;

        const points: Array<{ x: number; y: number; lum: number; m: number }> = [];
        for (let c = 0; c <= cols; c += 1) {
          const nx = c / cols;
          const x = px + nx * size;
          const sx = Math.min(s - 1, Math.floor(nx * s));
          const idx = sy * s + sx;
          const m = prep.mask[idx] * bottomFade;
          const lum = prep.lum[idx];
          const edgeVal = prep.edge[idx];

          const dx = x - ptrX;
          const dy = baseY - ptrY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const wave =
            targetPointerRef.current.active && dist < 130
              ? (1 - dist / 130) * 7
              : 0;

          const lift =
            m > 0.14 ? computeContourOffset(lum, edgeVal, 17) * m + wave * m : 0;

          points.push({ x, y: baseY - lift, lum, m });
        }

        ctx.lineWidth = 1.4;
        for (let c = 0; c < points.length - 1; c += 1) {
          const p0 = points[c];
          const p1 = points[c + 1];
          if (p0.m < 0.12 && p1.m < 0.12) continue;
          const t = Math.max(p0.lum, p1.lum);
          const [er, eg, eb] = mapLuminanceToStudioEmberRgb(t);
          ctx.strokeStyle = `rgba(${er}, ${eg}, ${eb}, ${Math.max(0.28, (p0.m + p1.m) * 0.56)})`;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const drawGlyphsMode = (prep: PreparedPortrait) => {
      const { x: px, y: py, size } = getPortraitRect();
      const s = prep.sampleSize;
      const cols = 44;
      const rows = 44;
      const cellW = size / cols;
      const ptrX = currentPointerRef.current.x * width;
      const ptrY = currentPointerRef.current.y * height;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let r = 0; r < rows; r += 1) {
        const ny = (r + 0.5) / rows;
        const sy = Math.min(s - 1, Math.floor(ny * s));
        const drawY = py + ny * size;
        const bottomFade = ny > 0.78 ? Math.max(0, 1 - (ny - 0.78) / 0.22) : 1;

        for (let c = 0; c < cols; c += 1) {
          const nx = (c + 0.5) / cols;
          const sx = Math.min(s - 1, Math.floor(nx * s));
          const drawX = px + nx * size;
          const idx = sy * s + sx;
          const m = prep.mask[idx] * bottomFade;
          if (m < 0.2) continue;

          const lum = prep.lum[idx];
          const edgeVal = prep.edge[idx];
          const glyph = mapLuminanceToGlyph(lum);
          const dx = drawX - ptrX;
          const dy = drawY - ptrY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const focus =
            targetPointerRef.current.active && dist < 108 ? 1 - dist / 108 : 0;

          const boosted = Math.min(1, lum * 0.92 + edgeVal * 0.2 + focus * 0.35);
          const [er, eg, eb] = mapLuminanceToStudioEmberRgb(boosted);
          const fontSize = Math.round(cellW * (0.72 + lum * 0.38 + focus * 0.32));

          ctx.font = `600 ${Math.max(8, fontSize)}px "IBM Plex Mono", ui-monospace, monospace`;
          ctx.fillStyle =
            focus > 0.45 && lum > 0.35
              ? `rgba(248, 238, 230, ${0.88 + focus * 0.12})`
              : `rgba(${er}, ${eg}, ${eb}, ${Math.max(0.28, m)})`;
          ctx.fillText(glyph, drawX, drawY);
        }
      }
      ctx.restore();
    };

    const drawQuad = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      x3: number,
      y3: number,
      fill: string
    ) => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };

    const drawSculptMode = () => {
      const voxels = voxelsRef.current;
      if (voxels.length === 0) return;

      const cur = currentRotRef.current;
      const yaw = cur.yaw;
      const pitch = cur.pitch;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);

      const gridCount = getResolutionGridCount('balanced');
      const halfCell = (2.08 / gridCount) * 0.44;
      const focalLength = Math.min(width, height) * 1.56;
      const cameraDistance = 3.0;
      const centerX = width * 0.5;
      const centerY = height * 0.56;
      const baseBackZ = -0.24;
      const isEmber = finishRef.current === 'ember';

      const project = (px: number, py: number, pz: number): [number, number] => {
        const x1 = px * cosY + pz * sinY;
        const z1 = -px * sinY + pz * cosY;
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;
        const scale = focalLength / Math.max(0.25, cameraDistance - z2);
        return [centerX + x1 * scale, centerY + y2 * scale];
      };

      const ordered = voxels
        .map((cell) => {
          const midZ = baseBackZ + cell.depth * 0.5;
          const z1 = -cell.nx * sinY + midZ * cosY;
          const sortZ = cell.ny * sinX + z1 * cosX;
          return { cell, sortZ };
        })
        .sort((a, b) => a.sortZ - b.sortZ);

      for (let i = 0; i < ordered.length; i += 1) {
        const cell = ordered[i].cell;
        const x0 = cell.nx - halfCell;
        const x1 = cell.nx + halfCell;
        const y0 = cell.ny - halfCell;
        const y1 = cell.ny + halfCell;
        const frontZ = baseBackZ + cell.depth;

        const [fTLx, fTLy] = project(x0, y0, frontZ);
        const [fTRx, fTRy] = project(x1, y0, frontZ);
        const [fBRx, fBRy] = project(x1, y1, frontZ);
        const [fBLx, fBLy] = project(x0, y1, frontZ);

        const [br, bg, bb] = isEmber
          ? mapLuminanceToStudioEmberRgb(cell.luminance)
          : [cell.r, cell.g, cell.b];

        if (yaw > 0.005) {
          const [bTLx, bTLy] = project(x0, y0, baseBackZ);
          const [bBLx, bBLy] = project(x0, y1, baseBackZ);
          drawQuad(bTLx, bTLy, fTLx, fTLy, fBLx, fBLy, bBLx, bBLy, adjustRgbBrightness(br, bg, bb, 0.52));
        } else if (yaw < -0.005) {
          const [bTRx, bTRy] = project(x1, y0, baseBackZ);
          const [bBRx, bBRy] = project(x1, y1, baseBackZ);
          drawQuad(fTRx, fTRy, bTRx, bTRy, bBRx, bBRy, fBRx, fBRy, adjustRgbBrightness(br, bg, bb, 0.42));
        }

        if (pitch > 0.005) {
          const [bTLx, bTLy] = project(x0, y0, baseBackZ);
          const [bTRx, bTRy] = project(x1, y0, baseBackZ);
          drawQuad(bTLx, bTLy, bTRx, bTRy, fTRx, fTRy, fTLx, fTLy, adjustRgbBrightness(br, bg, bb, 0.8));
        } else if (pitch < -0.005) {
          const [bBLx, bBLy] = project(x0, y1, baseBackZ);
          const [bBRx, bBRy] = project(x1, y1, baseBackZ);
          drawQuad(fBLx, fBLy, fBRx, fBRy, bBRx, bBRy, bBLx, bBLy, adjustRgbBrightness(br, bg, bb, 0.4));
        }

        drawQuad(fTLx, fTLy, fTRx, fTRy, fBRx, fBRy, fBLx, fBLy, adjustRgbBrightness(br, bg, bb, 1.03));
      }
    };

    const drawScene = () => {
      const prep = preparedRef.current;
      if (!prep) return;
      ctx.clearRect(0, 0, width, height);

      switch (modeRef.current) {
        case 'contours':
          drawContoursMode(prep);
          break;
        case 'glyphs':
          drawGlyphsMode(prep);
          break;
        case 'sculpt':
          drawSculptMode();
          break;
        case 'free':
        default:
          drawFreeMode(prep);
          break;
      }
    };

    const stepAnimation = () => {
      rafId = 0;

      const lerp = reducedMotion ? 1 : 0.18;
      const dPtrX = targetPointerRef.current.x - currentPointerRef.current.x;
      const dPtrY = targetPointerRef.current.y - currentPointerRef.current.y;
      const dYaw = targetRotRef.current.yaw - currentRotRef.current.yaw;
      const dPitch = targetRotRef.current.pitch - currentRotRef.current.pitch;

      currentPointerRef.current.x += dPtrX * lerp;
      currentPointerRef.current.y += dPtrY * lerp;
      currentRotRef.current.yaw += dYaw * lerp;
      currentRotRef.current.pitch += dPitch * lerp;

      drawScene();

      const stillMoving =
        !reducedMotion &&
        (Math.abs(dPtrX) > 0.002 ||
          Math.abs(dPtrY) > 0.002 ||
          Math.abs(dYaw) > 0.002 ||
          Math.abs(dPitch) > 0.002);

      if (stillMoving) {
        rafId = window.requestAnimationFrame(stepAnimation);
      }
    };

    const scheduleRender = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(stepAnimation);
      }
    };

    scheduleRenderRef.current = scheduleRender;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const nextWidth = Math.max(260, Math.round(rect.width));
      const nextHeight = Math.max(360, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelW = Math.round(nextWidth * dpr);
      const pixelH = Math.round(nextHeight * dpr);

      if (
        width === nextWidth &&
        height === nextHeight &&
        canvas.width === pixelW &&
        canvas.height === pixelH
      ) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      canvas.width = pixelW;
      canvas.height = pixelH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawScene();
    };

    const scheduleResize = () => {
      if (resizeRafId) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        resizeCanvas();
      });
    };

    const initRect = container.getBoundingClientRect();
    width = Math.max(260, Math.round(initRect.width));
    height = Math.max(360, Math.round(initRect.height));
    const initDpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * initDpr);
    canvas.height = Math.round(height * initDpr);
    ctx.setTransform(initDpr, 0, 0, initDpr, 0, 0);
    drawScene();

    const resizeObserver = new ResizeObserver(scheduleResize);
    resizeObserver.observe(container);

    return () => {
      scheduleRenderRef.current = null;
      resizeObserver.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
    };
  }, [imageReady, mode, studioTone, sculptFinish]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const rx = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)));
    const ry = Math.max(0, Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height)));

    targetPointerRef.current = { x: rx, y: ry, active: true };
    setParallax({ x: (rx - 0.5) * 2, y: (ry - 0.5) * 2 });

    if (mode === 'sculpt') {
      if (draggingRef.current.active) {
        const dx = event.clientX - draggingRef.current.lastX;
        const dy = event.clientY - draggingRef.current.lastY;
        draggingRef.current.lastX = event.clientX;
        draggingRef.current.lastY = event.clientY;
        targetRotRef.current.yaw = clampAngle(targetRotRef.current.yaw + dx * 0.0085, 0.58);
        targetRotRef.current.pitch = clampAngle(targetRotRef.current.pitch + dy * 0.0085, 0.42);
      } else {
        targetRotRef.current.yaw = clampAngle(-(rx - 0.5) * 0.72, 0.48);
        targetRotRef.current.pitch = clampAngle((ry - 0.5) * 0.48, 0.34);
      }
    }

    scheduleRenderRef.current?.();
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = { active: true, lastX: event.clientX, lastY: event.clientY };
  };

  const handlePointerEnd = () => {
    draggingRef.current.active = false;
  };

  const handlePointerLeave = () => {
    draggingRef.current.active = false;
    targetPointerRef.current = { x: 0.5, y: 0.45, active: false };
    setParallax({ x: 0, y: 0 });
    if (mode === 'sculpt') {
      targetRotRef.current.yaw = DEFAULT_YAW;
      targetRotRef.current.pitch = DEFAULT_PITCH;
    }
    scheduleRenderRef.current?.();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (mode === 'sculpt') {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        targetRotRef.current.yaw = clampAngle(targetRotRef.current.yaw - 0.12, 0.58);
        scheduleRenderRef.current?.();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        targetRotRef.current.yaw = clampAngle(targetRotRef.current.yaw + 0.12, 0.58);
        scheduleRenderRef.current?.();
      }
    }
  };

  const ariaDescriptions: Record<PortraitRenderMode, string> = {
    free: `${alt}. Large unboxed floating portrait graded in warm obsidian and burnt-ember chiaroscuro lighting with orbiting mathematical and AI visual cards.`,
    contours: `${alt}. Floating mathematical elevation contour lines.`,
    glyphs: `${alt}. Floating mathematical symbol halftone portrait.`,
    sculpt: `${alt}. Rotatable floating 3D voxel bust without background wall or frame.`,
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-end min-h-[430px] sm:min-h-[500px] lg:min-h-[600px]">
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerLeave}
        data-testid="voxel-portrait-stage"
        data-mode={mode}
        className={`relative w-full flex-1 min-h-[410px] sm:min-h-[480px] lg:min-h-[575px] select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5C35] ${
          mode === 'sculpt' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
      >
        {imageFailed ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-4xl font-semibold text-[#FF5C35] mb-[6px]">
              SO
            </span>
            <span className="text-sm text-[#C9B5AA]">Sefiane Ouberka</span>
          </div>
        ) : (
          <>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={ariaDescriptions[mode]}
              className="absolute inset-0 w-full h-full block"
            />
            <FloatingMathCards
              parallaxX={parallax.x}
              parallaxY={parallax.y}
              visible={imageReady && mode === 'free'}
            />
            {!imageReady && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-mono-tabular text-xs text-[#988176]">
                  Loading portrait...
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Whisper-thin Floating Mode Switcher */}
      <div className="relative z-20 mt-[-20px] mb-[6px] inline-flex flex-wrap items-center justify-center gap-[6px]">
        <div
          role="tablist"
          aria-label="Portrait style"
          className="inline-flex items-center gap-[2px] p-[3px] rounded-full bg-[#120805]/72 backdrop-blur-md border border-[#F4ECE6]/14"
        >
          {MODE_OPTIONS.map((option) => {
            const selected = mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setMode(option.id)}
                className={`px-[10px] py-[4px] rounded-full font-mono-tabular text-[11px] font-medium border-0 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selected
                    ? 'bg-[#FF5C35] text-[#0B0503]'
                    : 'bg-transparent text-[#B89F92] hover:text-[#F4ECE6]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {mode === 'free' && (
          <div
            role="group"
            aria-label="Portrait color grading"
            className="inline-flex items-center gap-[2px] p-[3px] rounded-full bg-[#120805]/72 backdrop-blur-md border border-[#F4ECE6]/14 font-mono-tabular text-[11px]"
          >
            {(['studio', 'natural'] as const).map((opt) => {
              const active = studioTone === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStudioTone(opt)}
                  className={`px-[9px] py-[4px] rounded-full border-0 transition-colors capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#2A1109] text-[#FF5C35]'
                      : 'bg-transparent text-[#A88F82] hover:text-[#F4ECE6]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {mode === 'sculpt' && (
          <div
            role="group"
            aria-label="3D bust finish"
            className="inline-flex items-center gap-[2px] p-[3px] rounded-full bg-[#120805]/72 backdrop-blur-md border border-[#F4ECE6]/14 font-mono-tabular text-[11px]"
          >
            {(['ember', 'color'] as const).map((opt) => {
              const active = sculptFinish === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSculptFinish(opt)}
                  className={`px-[9px] py-[4px] rounded-full border-0 transition-colors capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#2A1109] text-[#FF5C35]'
                      : 'bg-transparent text-[#A88F82] hover:text-[#F4ECE6]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
