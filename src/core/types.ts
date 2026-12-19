/**
 * Shared types. Nothing in `core/` imports NativeScript at runtime, so it can
 * be unit tested in Node.
 */

/** A rectangle in device-independent pixels, relative to the screen. */
export interface TargetRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * What a stop points at: a NativeScript view, a native view (`android.view.View`
 * or `UIView`, for things like ActionBar items that aren't NativeScript views),
 * or a rectangle on screen.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type TourTarget = TargetRect | { nativeView?: any } | object;

/** Colours, sizes and behaviour of a stop. Every field is optional. */
export interface TourStopStyle {
  /** Title size, in sp / pt. Default 24. */
  titleTextSize?: number;
  /** Title colour, any CSS colour NativeScript understands. Default white. */
  titleTextColor?: string;
  /** Description size, in sp / pt. Default 16. */
  descriptionTextSize?: number;
  /** Description colour. Default white at 90%. */
  descriptionTextColor?: string;
  /** Colour of the big circle behind the text. Default `#4f6b00`. */
  outerCircleColor?: string;
  /** Opacity of the big circle, 0 to 1. Default 0.96. */
  outerCircleOpacity?: number;
  /** Radius of the big circle in DIPs. 0 (default) sizes it to fit the text. */
  outerCircleRadius?: number;
  /** Colour of the circle around the target. Default white. */
  innerCircleColor?: string;
  /** Radius of the circle around the target in DIPs. 0 (default) fits the target. */
  innerCircleRadius?: number;
  /** Colour of the pulse around the target. Default white. */
  rippleColor?: string;
  /** Tapping outside the big circle ends the tour. Default false. */
  dismissable?: boolean;
}

export interface TourStop extends TourStopStyle {
  /**
   * The view to point at. Pass a function to look it up when the stop is
   * shown, for views on another page or created later.
   */
  view: TourTarget | null | undefined | (() => TourTarget | null | undefined);
  title?: string;
  description?: string;
  /**
   * Runs before the stop is shown: navigate, scroll, open a tab. The tour
   * waits for a returned promise, then waits for the view to be laid out.
   */
  before?: () => void | Promise<void>;
}

/** A stop with every style field filled in. */
export type ResolvedStop = Required<TourStopStyle> & {
  view: TourStop['view'];
  title: string;
  description: string;
  before?: TourStop['before'];
};

export interface TourEvents {
  /** A stop is on screen. */
  onShow?(index: number): void;
  /** The user moved past a stop: tapped the target or Next. Also fires for the last stop. */
  onStep?(index: number): void;
  /** The user went through every stop. */
  onFinish?(): void;
  /** The tour ended early: Skip, a tap outside a dismissable stop, back button, or `cancel()`. */
  onCancel?(index: number): void;
  /** @deprecated Use `onFinish`. */
  finish?(): void;
}

export interface TourButtonLabels {
  next: string;
  back: string;
  skip: string;
  done: string;
  /** Step counter; `{current}` and `{total}` are replaced. Empty hides it. */
  counter: string;
}

export interface TourOptions {
  /**
   * Show Next / Back / Skip buttons and a step counter under the text.
   * `true` uses English labels; pass an object to translate them. Default false.
   */
  buttons?: boolean | Partial<TourButtonLabels>;
  /** Lay text and buttons out right to left. Default: follows the device. */
  rtl?: boolean;
  /** Animate stops in and pulse the target. Default: on, off when the device asks for reduced motion. */
  animate?: boolean;
  /** How long to wait for a stop's view to be laid out, in ms, before skipping it. Default 3000. */
  targetTimeout?: number;
}

export interface TourResult {
  /** True when the user went through every stop. */
  completed: boolean;
  /** The stop the tour ended on. -1 if it never showed one. */
  index: number;
}

/** Key-value storage for `showOnce()`. */
export interface TourStorage {
  has(key: string): boolean;
  set(key: string): void;
  remove(key: string): void;
}
