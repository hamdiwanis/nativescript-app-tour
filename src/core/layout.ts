import { clamp } from './options';
import type { TargetRect } from './types';

/**
 * Where everything goes on screen. Pure geometry in device-independent
 * pixels, shared by Android and iOS:
 *
 * 1. the inner shape is centred on the target and fits it: a circle, or a
 *    rounded rectangle for long ones (a search bar, a card);
 * 2. the text goes below the target when it sits in the top half of the
 *    screen, above it otherwise (or wherever there's more room), centred on
 *    the target and kept inside the safe area;
 * 3. the outer circle is the smallest circle around the union of the two,
 *    plus padding.
 */

export interface Size {
  width: number;
  height: number;
}
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export interface Circle {
  x: number;
  y: number;
  r: number;
}

/** The shape around the target: centre, size and corner radius. A circle when width = height = 2 × radius. */
export interface Spot {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

export interface LayoutInput {
  screen: Size;
  insets?: Insets;
  target: TargetRect;
  /** Size of the text block (title, description and buttons). */
  text: Size;
  /** 0 = fit the target. */
  innerRadius?: number;
  /** 0 = fit the text. */
  outerRadius?: number;
}

export interface Layout {
  inner: Spot;
  outer: Circle;
  /** Top-left corner of the text block. */
  text: { x: number; y: number; width: number; height: number };
  placement: 'above' | 'below';
}

/** Space between the screen edge (inside the safe area) and the text. */
export const MARGIN = 24;
/** Space between the inner circle and the text. */
export const GAP = 20;
/** Space between the text and the edge of the outer circle. */
export const OUTER_PADDING = 32;
/** Widest the text block gets, so lines stay readable on tablets. */
export const MAX_TEXT_WIDTH = 360;
/** Targets longer than this ratio get a pill instead of a circle. */
export const PILL_RATIO = 1.6;
/** Corner radius cap, so big targets (a card, a chart) get a rounded rectangle, not a lozenge. */
export const MAX_PILL_RADIUS = 32;
/** Smallest inner circle, so small icons still get a visible ring. */
export const MIN_INNER_RADIUS = 28;
/** Ring between the target and the edge of the inner circle. */
export const INNER_PADDING = 10;

const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

/** Width to measure the text block at, before calling `computeLayout`. */
export function textWidth(screen: Size, insets: Insets = NO_INSETS): number {
  return Math.max(120, Math.min(MAX_TEXT_WIDTH, screen.width - insets.left - insets.right - 2 * MARGIN));
}

export function innerRadius(target: TargetRect, explicit = 0): number {
  if (explicit > 0) return explicit;
  return Math.max(MIN_INNER_RADIUS, Math.max(target.width, target.height) / 2 + INNER_PADDING);
}

/**
 * The shape around the target. An explicit radius gives a circle (the 1.x
 * look); otherwise square-ish targets get a circle and long ones a pill, so a
 * full-width search bar doesn't get a circle the size of the screen.
 */
export function innerSpot(target: TargetRect, explicit = 0): Spot {
  const x = target.x + target.width / 2;
  const y = target.y + target.height / 2;
  const long = Math.max(target.width, target.height);
  const short = Math.min(target.width, target.height);
  if (explicit > 0 || short <= 0 || long / short < PILL_RATIO) {
    const r = innerRadius(target, explicit);
    return { x, y, width: r * 2, height: r * 2, radius: r };
  }
  const width = Math.max(target.width + INNER_PADDING * 2, MIN_INNER_RADIUS * 2);
  const height = Math.max(target.height + INNER_PADDING * 2, MIN_INNER_RADIUS * 2);
  return { x, y, width, height, radius: Math.min(Math.min(width, height) / 2, MAX_PILL_RADIUS) };
}

export function computeLayout(input: LayoutInput): Layout {
  const { screen, target, text } = input;
  const insets = input.insets ?? NO_INSETS;
  const inner = innerSpot(target, input.innerRadius);
  const { x: cx, y: cy } = inner;
  // Half-extents of the inner shape, for spacing the text.
  const rx = inner.width / 2;
  const ry = inner.height / 2;

  const top = insets.top + MARGIN;
  const bottom = screen.height - insets.bottom - MARGIN;
  const roomBelow = bottom - (cy + ry + GAP);
  const roomAbove = cy - ry - GAP - top;
  let placement: Layout['placement'] = cy < screen.height / 2 ? 'below' : 'above';
  if (placement === 'below' && roomBelow < text.height && roomAbove > roomBelow) placement = 'above';
  if (placement === 'above' && roomAbove < text.height && roomBelow > roomAbove) placement = 'below';

  const rawY = placement === 'below' ? cy + ry + GAP : cy - ry - GAP - text.height;
  const y = clamp(rawY, top, Math.max(top, bottom - text.height));
  const left = insets.left + MARGIN;
  const right = screen.width - insets.right - MARGIN;
  const x = clamp(cx - text.width / 2, left, Math.max(left, right - text.width));

  // Smallest circle around the text box and the inner circle: centre on the
  // union's bounding box, radius to the farthest corner / circle edge.
  const minX = Math.min(x, cx - rx);
  const maxX = Math.max(x + text.width, cx + rx);
  const minY = Math.min(y, cy - ry);
  const maxY = Math.max(y + text.height, cy + ry);
  const ox = (minX + maxX) / 2;
  const oy = (minY + maxY) / 2;
  const corners: [number, number][] = [
    [x, y],
    [x + text.width, y],
    [x, y + text.height],
    [x + text.width, y + text.height],
  ];
  const toText = Math.max(...corners.map(([px, py]) => Math.hypot(px - ox, py - oy)));
  // Farthest point of the inner shape: its circle, or the corners of a pill's box.
  const toInner =
    rx === ry
      ? Math.hypot(cx - ox, cy - oy) + rx
      : Math.max(...[-1, 1].flatMap((sx) => [-1, 1].map((sy) => Math.hypot(cx + sx * rx - ox, cy + sy * ry - oy))));
  const fit = Math.max(toText + OUTER_PADDING, toInner + INNER_PADDING);

  return {
    inner,
    outer: { x: ox, y: oy, r: input.outerRadius && input.outerRadius > 0 ? input.outerRadius : fit },
    text: { x, y, width: text.width, height: text.height },
    placement,
  };
}

export function inCircle(circle: Circle, x: number, y: number): boolean {
  return Math.hypot(x - circle.x, y - circle.y) <= circle.r;
}

/** Inside a rounded rectangle given by centre, size and corner radius. */
export function inSpot(spot: Spot, x: number, y: number): boolean {
  const dx = Math.abs(x - spot.x) - (spot.width / 2 - spot.radius);
  const dy = Math.abs(y - spot.y) - (spot.height / 2 - spot.radius);
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) <= spot.radius;
}

/** What a tap at (x, y) hit. */
export function hitTest(layout: Layout, x: number, y: number): 'target' | 'outer' | 'outside' {
  if (inSpot(layout.inner, x, y)) return 'target';
  if (inCircle(layout.outer, x, y)) return 'outer';
  return 'outside';
}
