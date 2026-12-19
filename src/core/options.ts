import type { ResolvedStop, TourButtonLabels, TourStop, TourStopStyle } from './types';

/** Built-in look: the logo's greens. */
export const BUILT_IN_STYLE: Required<TourStopStyle> = {
  titleTextSize: 24,
  titleTextColor: '#ffffff',
  descriptionTextSize: 16,
  descriptionTextColor: '#c8ff7a',
  outerCircleColor: '#037a33',
  outerCircleOpacity: 0.96,
  outerCircleRadius: 0,
  innerCircleColor: '#ffffff',
  innerCircleRadius: 0,
  rippleColor: '#ffffff',
  dismissable: false,
};

export const DEFAULT_LABELS: TourButtonLabels = {
  next: 'Next',
  back: 'Back',
  skip: 'Skip',
  done: 'Done',
  counter: '{current} of {total}',
};

const STYLE_KEYS = Object.keys(BUILT_IN_STYLE) as (keyof TourStopStyle)[];

/**
 * Fills every unset field of a stop: the stop's own value wins, then the
 * tour's `defaults`, then app-wide `AppTour.defaults`, then the built-in look.
 * Uses `??`, so `0`, `false` and `''` are real values.
 */
export function resolveStop(stop: TourStop, ...layers: (Partial<TourStop> | undefined)[]): ResolvedStop {
  const pick = <K extends keyof TourStop>(key: K): TourStop[K] | undefined => {
    if (stop[key] !== undefined && stop[key] !== null) return stop[key];
    for (const layer of layers) {
      const value = layer?.[key];
      if (value !== undefined && value !== null) return value as TourStop[K];
    }
    return undefined;
  };

  const out = {
    view: stop.view,
    title: pick('title') ?? '',
    description: pick('description') ?? '',
    before: stop.before,
  } as ResolvedStop;
  for (const key of STYLE_KEYS) {
    (out as Record<string, unknown>)[key] = pick(key) ?? BUILT_IN_STYLE[key];
  }
  out.outerCircleOpacity = clamp(out.outerCircleOpacity, 0, 1);
  return out;
}

/** `true` → English labels, an object → merged over them, `false`/unset → null (no buttons). */
export function resolveLabels(buttons: boolean | Partial<TourButtonLabels> | undefined): TourButtonLabels | null {
  if (!buttons) return null;
  return buttons === true ? { ...DEFAULT_LABELS } : { ...DEFAULT_LABELS, ...buttons };
}

export function counterText(template: string, index: number, total: number): string {
  return template.replace('{current}', String(index + 1)).replace('{total}', String(total));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
