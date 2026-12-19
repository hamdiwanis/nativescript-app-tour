import { Application, ApplicationSettings, Color, View } from '@nativescript/core';
import type { TargetRect, TourStorage, TourTarget } from './core/types';

export * from './core/types';
export { BUILT_IN_STYLE, DEFAULT_LABELS } from './core/options';
export { TourController } from './core/tour';

/** `showOnce()` remembers tours in ApplicationSettings. */
export const settingsStorage: TourStorage = {
  has: (key) => ApplicationSettings.hasKey(key),
  set: (key) => ApplicationSettings.setBoolean(key, true),
  remove: (key) => ApplicationSettings.remove(key),
};

export function isRect(target: TourTarget): target is TargetRect {
  const t = target as Partial<TargetRect>;
  return typeof t.x === 'number' && typeof t.y === 'number' && typeof t.width === 'number' && typeof t.height === 'number';
}

/** A NativeScript view, or a framework ref that wraps one (Vue's `.nativeView`, Angular's `.nativeElement`). */
export function asView(target: TourTarget): View | null {
  if (target instanceof View) return target;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = target as any;
  if (t?.nativeElement instanceof View) return t.nativeElement;
  if (t?.nativeView instanceof View) return t.nativeView;
  return null;
}

/** True once a NativeScript view is loaded and has a size. */
export function viewReady(view: View): boolean {
  if (!view.isLoaded || !view.nativeViewProtected) return false;
  const size = view.getActualSize();
  return size.width > 0 && size.height > 0;
}

/** `color` with its alpha multiplied by `opacity`. */
export function withOpacity(color: string, opacity = 1): Color {
  const c = new Color(color);
  return new Color(Math.round(c.a * opacity), c.r, c.g, c.b);
}

/** Calls `fn` a moment after the device rotates, once the new layout is in. Returns an unsubscribe. */
export function onRotate(fn: () => void): () => void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let timer: any;
  const handler = () => {
    clearTimeout(timer);
    timer = setTimeout(fn, 300);
  };
  Application.on(Application.orientationChangedEvent, handler);
  return () => {
    clearTimeout(timer);
    Application.off(Application.orientationChangedEvent, handler);
  };
}
