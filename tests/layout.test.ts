import { describe, expect, it } from 'vitest';
import {
  computeLayout,
  GAP,
  hitTest,
  inCircle,
  innerRadius,
  innerSpot,
  inSpot,
  MARGIN,
  MAX_TEXT_WIDTH,
  MIN_INNER_RADIUS,
  textWidth,
  type Layout,
} from '../src/core/layout';

const screen = { width: 390, height: 844 };
const insets = { top: 47, right: 0, bottom: 34, left: 0 };
const text = { width: 342, height: 120 };

/** Every corner of the text block is inside the outer circle. */
function textInsideOuter(l: Layout) {
  const { x, y, width, height } = l.text;
  return [
    [x, y],
    [x + width, y],
    [x, y + height],
    [x + width, y + height],
  ].every(([px, py]) => inCircle(l.outer, px, py));
}

describe('textWidth', () => {
  it('fills a phone minus margins', () => {
    expect(textWidth(screen)).toBe(390 - 2 * MARGIN);
  });
  it('caps on tablets', () => {
    expect(textWidth({ width: 1024, height: 768 })).toBe(MAX_TEXT_WIDTH);
  });
  it('subtracts side insets', () => {
    expect(textWidth({ width: 844, height: 390 }, { top: 0, right: 47, bottom: 21, left: 47 })).toBe(MAX_TEXT_WIDTH);
    expect(textWidth({ width: 300, height: 600 }, { top: 0, right: 20, bottom: 0, left: 20 })).toBe(300 - 40 - 2 * MARGIN);
  });
});

describe('innerRadius', () => {
  it('fits the target with a ring', () => {
    expect(innerRadius({ x: 0, y: 0, width: 100, height: 40 })).toBe(60);
  });
  it('has a minimum for small icons', () => {
    expect(innerRadius({ x: 0, y: 0, width: 10, height: 10 })).toBe(MIN_INNER_RADIUS);
  });
  it('honours an explicit radius', () => {
    expect(innerRadius({ x: 0, y: 0, width: 100, height: 40 }, 20)).toBe(20);
  });
});

describe('innerSpot', () => {
  it('is a circle for square-ish targets', () => {
    expect(innerSpot({ x: 0, y: 0, width: 60, height: 44 })).toEqual({ x: 30, y: 22, width: 80, height: 80, radius: 40 });
  });
  it('is a pill hugging long targets', () => {
    expect(innerSpot({ x: 20, y: 100, width: 350, height: 44 })).toEqual({ x: 195, y: 122, width: 370, height: 64, radius: 32 });
  });
  it('is a rounded rectangle for big targets', () => {
    expect(innerSpot({ x: 0, y: 0, width: 324, height: 196 })).toMatchObject({ width: 344, height: 216, radius: 32 });
  });
  it('is a pill for tall targets too', () => {
    const s = innerSpot({ x: 0, y: 0, width: 40, height: 300 });
    expect(s.width).toBe(60);
    expect(s.radius).toBe(30);
  });
  it('is a circle when the radius is given (1.x)', () => {
    expect(innerSpot({ x: 20, y: 100, width: 350, height: 44 }, 50)).toMatchObject({ width: 100, height: 100, radius: 50 });
  });
  it('keeps thin targets tappable', () => {
    expect(innerSpot({ x: 0, y: 0, width: 200, height: 2 }).height).toBe(MIN_INNER_RADIUS * 2);
  });
});

describe('inSpot', () => {
  const pill = { x: 100, y: 50, width: 200, height: 60, radius: 30 };
  it('includes the straight part and the rounded ends', () => {
    expect(inSpot(pill, 10, 50)).toBe(true);
    expect(inSpot(pill, 190, 55)).toBe(true);
    expect(inSpot(pill, 100, 79)).toBe(true);
  });
  it('excludes the corners of the box', () => {
    expect(inSpot(pill, 2, 22)).toBe(false);
    expect(inSpot(pill, 100, 81)).toBe(false);
  });
});

describe('computeLayout', () => {
  it('puts text below a target in the top half', () => {
    const l = computeLayout({ screen, insets, text, target: { x: 310, y: 70, width: 20, height: 20 } });
    expect(l.placement).toBe('below');
    expect(l.inner).toEqual({ x: 320, y: 80, width: MIN_INNER_RADIUS * 2, height: MIN_INNER_RADIUS * 2, radius: MIN_INNER_RADIUS });
    expect(l.text.y).toBe(80 + MIN_INNER_RADIUS + GAP);
  });

  it('puts text above a target in the bottom half', () => {
    const l = computeLayout({ screen, insets, text, target: { x: 20, y: 760, width: 60, height: 40 } });
    expect(l.placement).toBe('above');
    expect(l.text.y + l.text.height).toBe(780 - 40 - GAP);
  });

  it('keeps text inside the safe area horizontally', () => {
    const left = computeLayout({ screen, insets, text, target: { x: 0, y: 100, width: 20, height: 20 } });
    expect(left.text.x).toBe(MARGIN);
    const right = computeLayout({ screen, insets, text, target: { x: 370, y: 100, width: 20, height: 20 } });
    expect(right.text.x + right.text.width).toBe(screen.width - MARGIN);
  });

  it('flips when the preferred side has no room', () => {
    // The keyboard takes the bottom of the screen: no room under the target.
    const keyboard = { top: 0, right: 0, bottom: 300, left: 0 };
    const l = computeLayout({ screen, insets: keyboard, text, target: { x: 175, y: 390, width: 40, height: 20 } });
    expect(l.placement).toBe('above');
  });

  it('clamps text under the status bar', () => {
    const l = computeLayout({ screen, insets, text, target: { x: 175, y: 440, width: 40, height: 400 } });
    expect(l.text.y).toBeGreaterThanOrEqual(insets.top + MARGIN);
  });

  it('wraps text and inner circle in the outer circle', () => {
    for (const target of [
      { x: 300, y: 60, width: 40, height: 40 },
      { x: 20, y: 760, width: 60, height: 40 },
      { x: 150, y: 400, width: 90, height: 44 },
      { x: 0, y: 0, width: 390, height: 60 },
      { x: 20, y: 100, width: 350, height: 44 },
      { x: 20, y: 700, width: 350, height: 44 },
    ]) {
      const l = computeLayout({ screen, insets, text, target });
      expect(textInsideOuter(l)).toBe(true);
      const { inner, outer } = l;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const corner = [inner.x + (sx * inner.width) / 2, inner.y + (sy * inner.height) / 2];
        expect(Math.hypot(corner[0] - outer.x, corner[1] - outer.y)).toBeLessThanOrEqual(outer.r + 0.001);
      }
    }
  });

  it('honours explicit radii', () => {
    const l = computeLayout({ screen, text, target: { x: 100, y: 100, width: 40, height: 40 }, innerRadius: 50, outerRadius: 400 });
    expect(l.inner.radius).toBe(50);
    expect(l.outer.r).toBe(400);
  });
});

describe('hitTest', () => {
  const l = computeLayout({ screen, insets, text, target: { x: 300, y: 60, width: 40, height: 40 } });
  it('tells target, outer circle and outside apart', () => {
    expect(l.inner.radius).toBe(MIN_INNER_RADIUS + 2);
    expect(hitTest(l, 320, 80)).toBe('target');
    expect(hitTest(l, l.text.x + 10, l.text.y + 10)).toBe('outer');
    expect(hitTest(l, l.outer.x, l.outer.y + l.outer.r + 1)).toBe('outside');
  });
});
