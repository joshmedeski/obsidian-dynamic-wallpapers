import assert from 'node:assert/strict';
import { hexToHsl, hexToRgb, hslToHex, paletteFromPixels, rgbToHsl } from './palette.ts';

const fill = (pixels) => new Uint8ClampedArray(pixels.flatMap(([r, g, b]) => [r, g, b, 255]));

assert.deepEqual(hexToRgb('#ff8000'), [255, 128, 0]);
assert.equal(hexToRgb('nope'), null);
assert.equal(hexToRgb(42), null);
assert.equal(hslToHex(rgbToHsl([18, 52, 86])), '#123456');
assert.deepEqual(hexToHsl('#ffffff'), [0, 0, 1]);

const forest = paletteFromPixels(fill([...Array(90).fill([20, 40, 25]), ...Array(10).fill([230, 120, 20])]));
const [accentHue] = hexToHsl(forest['accent-light']);
assert.ok(accentHue > 20 && accentHue < 40, `accent should follow the vivid orange, got ${accentHue}`);
assert.ok(hexToHsl(forest['background-light'])[2] > 0.9);
assert.ok(hexToHsl(forest['background-dark'])[2] < 0.15);
assert.ok(hexToHsl(forest['accent-dark'])[2] > hexToHsl(forest['accent-light'])[2]);

const gray = paletteFromPixels(fill(Array(10).fill([128, 128, 128])));
assert.equal(hexToHsl(gray['accent-light'])[1], 0);

console.log('palette ok');
