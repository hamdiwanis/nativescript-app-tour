import { resolveLabels, resolveStop } from './options';
import type {
  ResolvedStop,
  TourButtonLabels,
  TourEvents,
  TourOptions,
  TourResult,
  TourStop,
  TourStopStyle,
  TourStorage,
  TourTarget,
} from './types';

/** Everything a presenter needs to draw one stop. */
export interface PresentedStop {
  stop: ResolvedStop;
  target: TourTarget;
  index: number;
  total: number;
  labels: TourButtonLabels | null;
  rtl: boolean;
  animate: boolean;
}

/** What the drawn stop can ask the tour to do. */
export interface StopActions {
  /** The target or Next was tapped. */
  next(): void;
  back(): void;
  /** Skip, or the Android back button. */
  cancel(): void;
  /** A tap outside the outer circle. Ends the tour only if the stop is dismissable. */
  outside(): void;
}

/** Draws stops on one platform. */
export interface Presenter {
  present(stop: PresentedStop, actions: StopActions): void;
  dismiss(): void;
}

/** Platform hooks the tour needs besides drawing. */
export interface TourPlatform {
  createPresenter(): Presenter;
  /** True once a target is laid out and can be measured. */
  isReady(target: TourTarget): boolean;
  storage(): TourStorage;
  rtl(): boolean;
  reducedMotion(): boolean;
}

export const SEEN_PREFIX = 'nativescript-app-tour:';
const POLL_MS = 50;

/** Has the user finished or skipped the tour with this id? */
export function hasSeen(storage: TourStorage, id: string): boolean {
  return storage.has(SEEN_PREFIX + id);
}

/** Forgets that the tour with this id was seen, so `showOnce` shows it again. */
export function forget(storage: TourStorage, id: string): void {
  storage.remove(SEEN_PREFIX + id);
}

/**
 * The tour's state machine, shared by every platform. Platform classes pass
 * a `TourPlatform`; tests pass a fake one.
 */
export class TourController {
  /** App-wide defaults for every tour. */
  static defaults: Partial<TourStopStyle> = {};

  /** Defaults for this tour's stops; override app-wide `AppTour.defaults`. */
  defaults: Partial<TourStop> = {};

  stops: TourStop[];
  handlers: TourEvents;
  options: TourOptions;

  private index = -1;
  private presenter: Presenter | null = null;
  private settle: ((result: TourResult) => void) | null = null;
  private result: Promise<TourResult> | null = null;
  /** Bumped on every move, so a slow `before` hook can't show a stale stop. */
  private seq = 0;

  constructor(
    stops: TourStop[],
    handlers: TourEvents = {},
    options: TourOptions = {},
    private platform: TourPlatform,
  ) {
    this.stops = stops;
    this.handlers = handlers;
    this.options = options;
  }

  /** Index of the stop on screen, -1 when the tour isn't showing. */
  get currentIndex(): number {
    return this.index;
  }

  get isShowing(): boolean {
    return this.settle !== null;
  }

  /**
   * Starts the tour (or jumps to `index` if it's already showing). Resolves
   * when it ends, with whether the user went through every stop.
   */
  show(index = 0): Promise<TourResult> {
    if (!this.result) {
      this.result = new Promise<TourResult>((resolve) => (this.settle = resolve));
    }
    const result = this.result;
    if (!this.stops.length) {
      this.end(true);
      return result;
    }
    void this.go(index, 1);
    return result;
  }

  /**
   * Shows the tour unless the user already finished or skipped the tour
   * with this `id`. Resolves to null when it was skipped for that reason.
   */
  async showOnce(id: string): Promise<TourResult | null> {
    const storage = this.platform.storage();
    if (hasSeen(storage, id)) return null;
    const result = await this.show();
    storage.set(SEEN_PREFIX + id);
    return result;
  }

  /** Moves past the current stop, as if the target was tapped. Finishes on the last one. */
  next(): void {
    if (!this.isShowing || this.index < 0) return;
    const at = this.index;
    this.handlers.onStep?.(at);
    if (at >= this.stops.length - 1) {
      this.end(true);
    } else {
      void this.go(at + 1, 1);
    }
  }

  /** Goes back one stop. */
  back(): void {
    if (!this.isShowing || this.index <= 0) return;
    void this.go(this.index - 1, -1);
  }

  /** Ends the tour now. Fires `onCancel`. */
  cancel(): void {
    if (this.isShowing) this.end(false);
  }

  /** Hides the tour without firing events, ready to `show()` again. */
  reset(): void {
    this.seq++;
    this.teardown();
    this.index = -1;
    this.result = null;
    this.settle = null;
  }

  /** Replaces the stops. A showing tour restarts from the first one. */
  updateStops(stops: TourStop[]): void {
    const wasShowing = this.isShowing;
    this.stops = stops;
    if (wasShowing) void this.go(0, 1);
  }

  /** Draws the current stop again, e.g. after rotation. */
  refresh(): void {
    if (this.isShowing && this.index >= 0) void this.go(this.index, 1, true);
  }

  /** The stop at `index` with every option filled in. */
  resolve(index: number): ResolvedStop {
    const statics = (this.constructor as typeof TourController).defaults;
    return resolveStop(this.stops[index], this.defaults, statics, TourController.defaults);
  }

  private async go(index: number, direction: 1 | -1, quiet = false): Promise<void> {
    const seq = ++this.seq;
    for (let i = index; i >= 0 && i < this.stops.length; i += direction) {
      const stop = this.resolve(i);
      try {
        await stop.before?.();
      } catch (err) {
        console.error(`[nativescript-app-tour] before() of stop ${i} failed:`, err);
      }
      if (seq !== this.seq || !this.isShowing) return;
      const target = await this.waitForTarget(stop);
      if (seq !== this.seq || !this.isShowing) return;
      if (!target) {
        console.warn(`[nativescript-app-tour] stop ${i} has no view to show; skipping it.`);
        continue;
      }
      this.index = i;
      this.presenter ??= this.platform.createPresenter();
      this.presenter.present(
        {
          stop,
          target,
          index: i,
          total: this.stops.length,
          labels: resolveLabels(this.options.buttons),
          rtl: this.options.rtl ?? this.platform.rtl(),
          animate: this.options.animate ?? !this.platform.reducedMotion(),
        },
        this.actions(seq),
      );
      if (!quiet) this.handlers.onShow?.(i);
      return;
    }
    // Ran off either end without a stop to show.
    if (direction === 1) this.end(this.index >= 0);
    else if (this.index < 0) this.end(false);
  }

  private actions(seq: number): StopActions {
    const live = (fn: () => void) => () => {
      if (seq === this.seq) fn();
    };
    return {
      next: live(() => this.next()),
      back: live(() => this.back()),
      cancel: live(() => this.cancel()),
      outside: live(() => {
        if (this.resolve(this.index).dismissable) this.cancel();
      }),
    };
  }

  private async waitForTarget(stop: ResolvedStop): Promise<TourTarget | null> {
    const timeout = this.options.targetTimeout ?? 3000;
    const started = Date.now();
    for (;;) {
      const view = typeof stop.view === 'function' ? stop.view() : stop.view;
      if (view && this.platform.isReady(view)) return view;
      if (Date.now() - started >= timeout) return null;
      await new Promise((r) => setTimeout(r, POLL_MS));
    }
  }

  private end(completed: boolean): void {
    const index = this.index;
    const settle = this.settle;
    this.seq++;
    this.teardown();
    this.settle = null;
    this.result = null;
    this.index = -1;
    if (completed) {
      this.handlers.onFinish?.();
      this.handlers.finish?.();
    } else {
      this.handlers.onCancel?.(index);
    }
    settle?.({ completed, index });
  }

  private teardown(): void {
    this.presenter?.dismiss();
    this.presenter = null;
  }
}
