export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface VoxelCell {
  gx: number;
  gy: number;
  nx: number; // normalized -1..1
  ny: number; // normalized -1..1
  r: number;
  g: number;
  b: number;
  luminance: number; // 0..1
  depth: number; // extruded Z height
}

export type PortraitRenderMode = 'free' | 'contours' | 'glyphs' | 'sculpt';

export function computeLuminance(r: number, g: number, b: number): number {
  const clampedR = Math.max(0, Math.min(255, r));
  const clampedG = Math.max(0, Math.min(255, g));
  const clampedB = Math.max(0, Math.min(255, b));
  return (0.299 * clampedR + 0.587 * clampedG + 0.114 * clampedB) / 255;
}

export function clampAngle(value: number, maxAbs: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-maxAbs, Math.min(maxAbs, value));
}

export function rotatePoint3D(point: Vec3, yawRad: number, pitchRad: number): Vec3 {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const cosX = Math.cos(pitchRad);
  const sinX = Math.sin(pitchRad);

  // Rotate around Y axis (yaw)
  const x1 = point.x * cosY + point.z * sinY;
  const z1 = -point.x * sinY + point.z * cosY;

  // Rotate around X axis (pitch)
  const y2 = point.y * cosX - z1 * sinX;
  const z2 = point.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export function projectPoint3D(
  rotated: Vec3,
  focalLength: number,
  cameraDistance: number,
  centerX: number,
  centerY: number
): ProjectedPoint {
  const denom = Math.max(0.25, cameraDistance - rotated.z);
  const scale = focalLength / denom;
  return {
    x: centerX + rotated.x * scale,
    y: centerY + rotated.y * scale,
    z: rotated.z,
    scale,
  };
}

export function computeVoxelDepth(
  luminance: number,
  nx: number,
  ny: number,
  maxDepth: number
): number {
  // Give the center face slightly stronger sculptural relief than the outer studio wall
  const radialDist = Math.sqrt(nx * nx * 1.15 + ny * ny * 0.9);
  const faceRelief = Math.max(0.22, 1.0 - Math.min(1, radialDist) * 0.68);
  const sculpted = Math.pow(Math.max(0, Math.min(1, luminance)), 0.85);
  return (0.12 + sculpted * 0.88) * faceRelief * maxDepth;
}

export function adjustRgbBrightness(
  r: number,
  g: number,
  b: number,
  factor: number
): string {
  const cr = Math.max(0, Math.min(255, Math.round(r * factor)));
  const cg = Math.max(0, Math.min(255, Math.round(g * factor)));
  const cb = Math.max(0, Math.min(255, Math.round(b * factor)));
  return `rgb(${cr}, ${cg}, ${cb})`;
}

export function mapLuminanceToMintRgb(luminance: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, luminance));
  // Ethiack palette ramp: deep teal-obsidian (#0B191B) -> emerald (#168B5A) -> signal mint (#5EFF88)
  if (t < 0.5) {
    const k = t / 0.5;
    return [
      Math.round(10 + (22 - 10) * k),
      Math.round(28 + (139 - 28) * k),
      Math.round(30 + (90 - 30) * k),
    ];
  }
  const k = (t - 0.5) / 0.5;
  return [
    Math.round(22 + (94 - 22) * k),
    Math.round(139 + (255 - 139) * k),
    Math.round(90 + (136 - 90) * k),
  ];
}

export function mapLuminanceToEmberRgb(luminance: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, luminance));
  // BusyBox palette ramp: obsidian (#140704) -> burnt copper (#B43E19) -> warm alabaster (#F4ECE6)
  if (t < 0.55) {
    const k = t / 0.55;
    return [
      Math.round(20 + (180 - 20) * k),
      Math.round(7 + (62 - 7) * k),
      Math.round(4 + (25 - 4) * k),
    ];
  }
  const k = (t - 0.55) / 0.45;
  return [
    Math.round(180 + (244 - 180) * k),
    Math.round(62 + (236 - 62) * k),
    Math.round(25 + (230 - 25) * k),
  ];
}

export function mapLuminanceToStudioEmberRgb(luminance: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, luminance));
  // High-contrast sculptural ramp for isolated portrait features (glasses, eyes, shirt, blazer)
  if (t < 0.28) {
    const k = t / 0.28;
    return [
      Math.round(28 + (116 - 28) * k),
      Math.round(12 + (36 - 12) * k),
      Math.round(8 + (18 - 8) * k),
    ];
  }
  if (t < 0.68) {
    const k = (t - 0.28) / 0.4;
    return [
      Math.round(116 + (255 - 116) * k),
      Math.round(36 + (104 - 36) * k),
      Math.round(18 + (58 - 18) * k),
    ];
  }
  const k = (t - 0.68) / 0.32;
  return [
    Math.round(255 + (248 - 255) * k),
    Math.round(104 + (238 - 104) * k),
    Math.round(58 + (230 - 58) * k),
  ];
}

export function sortIndicesByDepth<T extends { sortZ: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.sortZ - b.sortZ);
}

export function getResolutionGridCount(preset: 'coarse' | 'balanced' | 'fine'): number {
  switch (preset) {
    case 'coarse':
      return 24;
    case 'fine':
      return 42;
    case 'balanced':
    default:
      return 32;
  }
}

export function estimateBorderBackgroundRgb(
  pixels: Uint8ClampedArray,
  width: number,
  height: number
): [number, number, number] {
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  const stepX = Math.max(1, Math.floor(width / 24));
  const stepY = Math.max(1, Math.floor(height / 24));

  // Sample top row and upper left/right border strips (studio wall region)
  for (let x = 0; x < width; x += stepX) {
    const idx = x * 4;
    rs.push(pixels[idx]);
    gs.push(pixels[idx + 1]);
    bs.push(pixels[idx + 2]);
  }
  const maxY = Math.floor(height * 0.58);
  for (let y = 0; y < maxY; y += stepY) {
    const leftIdx = (y * width) * 4;
    const rightIdx = (y * width + (width - 1)) * 4;
    rs.push(pixels[leftIdx], pixels[rightIdx]);
    gs.push(pixels[leftIdx + 1], pixels[rightIdx + 1]);
    bs.push(pixels[leftIdx + 2], pixels[rightIdx + 2]);
  }

  const median = (arr: number[]): number => {
    if (arr.length === 0) return 112;
    const sorted = [...arr].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  };

  return [median(rs), median(gs), median(bs)];
}

/**
 * Flood-fills from outer top/side borders to separate a neutral studio backdrop
 * from the centered subject without erasing internal highlights (e.g. white shirt or glasses).
 * Returns a soft alpha mask in 0..1 (1 = subject, 0 = background).
 */
export function computeForegroundMask(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  bgRgb: [number, number, number]
): Float32Array {
  const total = width * height;
  const visited = new Uint8Array(total);
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isWallCandidate = (idx: number, parentIdx: number): boolean => {
    const p = idx * 4;
    const r = pixels[p];
    const g = pixels[p + 1];
    const b = pixels[p + 2];
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;

    // Exclude dark subject regions (hair, glasses, navy blazer) and bright white shirt collar
    if (lum < 0.23 || lum > 0.78) return false;
    // Exclude chromatic subject pixels (warm skin tone, navy blue fabric tint)
    if (sat > 22) return false;

    const drBg = r - bgRgb[0];
    const dgBg = g - bgRgb[1];
    const dbBg = b - bgRgb[2];
    const distBg = Math.sqrt(drBg * drBg + dgBg * dgBg + dbBg * dbBg);

    if (parentIdx < 0) {
      // Seed border pixels must stay reasonably near sampled studio wall tone
      return distBg < 68;
    }

    // Allow smoothly lit spotlight gradients on the grey wall while stopping sharply at real edges
    const pp = parentIdx * 4;
    const drP = r - pixels[pp];
    const dgP = g - pixels[pp + 1];
    const dbP = b - pixels[pp + 2];
    const stepDist = Math.sqrt(drP * drP + dgP * dgP + dbP * dbP);

    return stepDist < 22 && distBg < 98;
  };

  const tryEnqueue = (x: number, y: number, parentIdx: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    if (isWallCandidate(idx, parentIdx)) {
      visited[idx] = 1;
      bg[idx] = 1;
      queue[tail] = idx;
      tail += 1;
    } else {
      visited[idx] = 1;
    }
  };

  // Seed flood fill from top border and left/right borders down to shoulder height
  for (let x = 0; x < width; x += 1) {
    tryEnqueue(x, 0, -1);
  }
  const sideLimit = Math.floor(height * 0.88);
  for (let y = 1; y < sideLimit; y += 1) {
    tryEnqueue(0, y, -1);
    tryEnqueue(width - 1, y, -1);
  }

  while (head < tail) {
    const idx = queue[head];
    head += 1;
    const x = idx % width;
    const y = (idx - x) / width;
    tryEnqueue(x - 1, y, idx);
    tryEnqueue(x + 1, y, idx);
    tryEnqueue(x, y - 1, idx);
    tryEnqueue(x, y + 1, idx);
  }

  // Slight 1px edge erosion on grey fringe to eliminate pale halo around hair/ears
  const raw = new Float32Array(total);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = y * width + x;
      if (bg[idx]) {
        raw[idx] = 0;
        continue;
      }
      // If a pixel is still neutral grey right next to background, soften/drop it cleanly
      const p = idx * 4;
      const sat = Math.max(pixels[p], pixels[p + 1], pixels[p + 2]) - Math.min(pixels[p], pixels[p + 1], pixels[p + 2]);
      const lum = (0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2]) / 255;
      const touchesBg =
        (x > 0 && bg[idx - 1]) ||
        (x + 1 < width && bg[idx + 1]) ||
        (y > 0 && bg[idx - width]) ||
        (y + 1 < height && bg[idx + width]);
      if (touchesBg && sat < 20 && lum > 0.32 && lum < 0.72) {
        raw[idx] = 0;
      } else {
        raw[idx] = 1;
      }
    }
  }

  // Smooth 1-pass box blur for anti-aliased silky silhouette edges
  const smooth = new Float32Array(total);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let sum = 0;
      let count = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          sum += raw[ny * width + nx];
          count += 1;
        }
      }
      smooth[y * width + x] = sum / count;
    }
  }

  return smooth;
}

const MATH_GLYPHS = ['·', ':', '−', '+', '=', '∂', 'λ', 'Δ', '∑', '∫', 'π'];

export function mapLuminanceToGlyph(luminance: number): string {
  const t = Math.max(0, Math.min(1, luminance));
  if (t < 0.06) return '·';
  const idx = Math.min(
    MATH_GLYPHS.length - 1,
    Math.floor(t * MATH_GLYPHS.length)
  );
  return MATH_GLYPHS[idx];
}

export function computeContourOffset(
  luminance: number,
  edgeStrength: number,
  amplitude: number
): number {
  const lum = Math.max(0, Math.min(1, luminance));
  const edge = Math.max(0, Math.min(1, edgeStrength));
  return (lum * 0.78 + edge * 0.36) * amplitude;
}
