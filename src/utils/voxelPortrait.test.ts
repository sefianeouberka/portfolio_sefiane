import test from 'node:test';
import assert from 'node:assert/strict';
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
  mapLuminanceToMintRgb,
  mapLuminanceToStudioEmberRgb,
  projectPoint3D,
  rotatePoint3D,
  sortIndicesByDepth,
} from './voxelPortrait';

test('computeLuminance calculates perceptual brightness within 0..1', () => {
  assert.equal(computeLuminance(0, 0, 0), 0);
  assert.equal(computeLuminance(255, 255, 255), 1);
  const green = computeLuminance(0, 255, 0);
  const blue = computeLuminance(0, 0, 255);
  assert.ok(green > blue, 'green should have higher perceptual luminance than blue');
});

test('rotatePoint3D and projectPoint3D preserve origin and scale nearer points larger', () => {
  const origin = rotatePoint3D({ x: 0, y: 0, z: 0 }, 0.5, -0.3);
  assert.equal(origin.x, 0);
  assert.equal(origin.y, 0);
  assert.equal(origin.z, 0);

  const near = projectPoint3D({ x: 1, y: 0, z: 0.6 }, 400, 3, 200, 200);
  const far = projectPoint3D({ x: 1, y: 0, z: -0.6 }, 400, 3, 200, 200);
  assert.ok(near.scale > far.scale, 'closer voxel should project larger than farther voxel');
  assert.ok(near.x > far.x, 'perspective should shift closer positive-X point farther right');
});

test('computeVoxelDepth emphasizes central bright features over corners', () => {
  const centerBright = computeVoxelDepth(0.9, 0, 0, 1.0);
  const cornerDark = computeVoxelDepth(0.1, 1, 1, 1.0);
  assert.ok(centerBright > cornerDark * 3);
});

test('clampAngle, adjustRgbBrightness, mint ramp, and depth sorting behave deterministically', () => {
  assert.equal(clampAngle(1.5, 0.45), 0.45);
  assert.equal(clampAngle(-2, 0.45), -0.45);
  assert.equal(clampAngle(Number.NaN, 0.45), 0);

  assert.equal(adjustRgbBrightness(100, 150, 200, 0.5), 'rgb(50, 75, 100)');
  assert.equal(adjustRgbBrightness(200, 200, 200, 2), 'rgb(255, 255, 255)');

  const darkMint = mapLuminanceToMintRgb(0);
  const brightMint = mapLuminanceToMintRgb(1);
  assert.deepEqual(brightMint, [94, 255, 136]);
  assert.ok(brightMint[1] > darkMint[1]);

  const sorted = sortIndicesByDepth([{ id: 'front', sortZ: 2 }, { id: 'back', sortZ: -1 }]);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ['back', 'front']
  );

  assert.equal(getResolutionGridCount('coarse'), 24);
  assert.equal(getResolutionGridCount('balanced'), 32);
  assert.equal(getResolutionGridCount('fine'), 42);
});

test('foreground mask separates neutral border wall while preserving interior white subject pixels', () => {
  const width = 5;
  const height = 5;
  const pixels = new Uint8ClampedArray(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = (y * width + x) * 4;
      const isCenter = x >= 1 && x <= 3 && y >= 1 && y <= 3;
      const isInnerWhite = x === 2 && y === 2;
      if (isInnerWhite) {
        pixels[idx] = 245;
        pixels[idx + 1] = 245;
        pixels[idx + 2] = 245;
      } else if (isCenter) {
        pixels[idx] = 35;
        pixels[idx + 1] = 45;
        pixels[idx + 2] = 75;
      } else {
        pixels[idx] = 112;
        pixels[idx + 1] = 112;
        pixels[idx + 2] = 112;
      }
      pixels[idx + 3] = 255;
    }
  }

  const bg = estimateBorderBackgroundRgb(pixels, width, height);
  assert.deepEqual(bg, [112, 112, 112]);

  const mask = computeForegroundMask(pixels, width, height, bg);
  assert.ok(mask[0] < 0.5, 'outer corner wall should have low foreground weight');
  assert.equal(mask[2 * width + 2], 1, 'enclosed white interior pixel must remain preserved');
});

test('glyph ramp, studio ember palette, and contour offset stay bounded and ordered', () => {
  assert.equal(mapLuminanceToGlyph(0), '·');
  assert.equal(mapLuminanceToGlyph(1), 'π');
  assert.notEqual(mapLuminanceToGlyph(0.35), mapLuminanceToGlyph(0.85));

  const dark = mapLuminanceToStudioEmberRgb(0);
  const bright = mapLuminanceToStudioEmberRgb(1);
  assert.ok(bright[0] > dark[0] && bright[1] > dark[1]);

  assert.ok(computeContourOffset(0.9, 0.5, 16) > computeContourOffset(0.1, 0, 16));
});
