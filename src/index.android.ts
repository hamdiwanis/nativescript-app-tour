import { Application, Color, Utils } from '@nativescript/core';
import { asView, isRect, onRotate, settingsStorage, viewReady, withOpacity } from './common';
import { computeLayout, hitTest, textWidth, type Insets, type Layout, type Spot } from './core/layout';
import { counterText } from './core/options';
import { forget, hasSeen, TourController, type Presenter, type PresentedStop, type StopActions, type TourPlatform } from './core/tour';
import type { TargetRect, TourEvents, TourOptions, TourStop, TourTarget } from './core/types';

export * from './common';

/* eslint-disable @typescript-eslint/no-explicit-any */
type AView = android.view.View;
type AGroup = android.view.ViewGroup;

const density = () => Utils.layout.getDisplayDensity();
const px = (dip: number) => Math.round(dip * density());
const dip = (pixels: number) => pixels / density();

function activity(): android.app.Activity | undefined {
  return Application.android.foregroundActivity || Application.android.startActivity;
}

function nativeOf(target: TourTarget): AView | null {
  if (isRect(target)) return null;
  const view = asView(target);
  if (view) return view.nativeViewProtected;
  if (target instanceof android.view.View) return target;
  const inner = (target as any).nativeView;
  return inner instanceof android.view.View ? inner : null;
}

/** The window the target lives in (a dialog's, for targets in modals), else the activity's. */
function rootFor(native: AView | null): AGroup | null {
  const root = native?.getRootView();
  if (root instanceof android.view.ViewGroup) return root;
  return (activity()?.getWindow().getDecorView() as AGroup) ?? null;
}

function insetsOf(root: AView): Insets {
  try {
    const wi = root.getRootWindowInsets();
    if (!wi) return { top: 0, right: 0, bottom: 0, left: 0 };
    if (android.os.Build.VERSION.SDK_INT >= 30) {
      const i = wi.getInsets(android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout());
      return { top: dip(i.top), right: dip(i.right), bottom: dip(i.bottom), left: dip(i.left) };
    }
    return {
      top: dip(wi.getSystemWindowInsetTop()),
      right: dip(wi.getSystemWindowInsetRight()),
      bottom: dip(wi.getSystemWindowInsetBottom()),
      left: dip(wi.getSystemWindowInsetLeft()),
    };
  } catch {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }
}

/** A rounded rectangle (a circle when square) centred on `s`. */
function spotView(ctx: android.content.Context, s: Spot, fill: number | null, stroke?: [color: number, width: number]): AView {
  const d = new android.graphics.drawable.GradientDrawable();
  d.setCornerRadius(px(s.radius));
  if (fill !== null) d.setColor(fill);
  if (stroke) d.setStroke(stroke[1], stroke[0]);
  const v = new android.view.View(ctx);
  v.setBackground(d);
  place(v, s.x - s.width / 2, s.y - s.height / 2, s.width, s.height);
  return v;
}

/**
 * Positions a view in the host, in DIPs. Margins, not translation, so the
 * entry animations can use translation freely. Raised to the outer circle's
 * elevation without a shadow, so it draws above it.
 */
function place(v: AView, x: number, y: number, w: number, h: number) {
  const params = new android.widget.FrameLayout.LayoutParams(px(w), px(h), android.view.Gravity.TOP | android.view.Gravity.LEFT);
  params.leftMargin = px(x);
  params.topMargin = px(y);
  v.setLayoutParams(params);
  v.setOutlineProvider(null as any);
  v.setTranslationZ(px(ELEVATION));
}

/** The outer circle's shadow. */
const ELEVATION = 8;

/**
 * RTL is laid out by hand: layout direction is ignored in apps whose manifest
 * doesn't set `android:supportsRtl`, which NativeScript's templates don't.
 */
function text(ctx: android.content.Context, value: string, size: number, color: number, bold = false, rtl = false) {
  const t = new android.widget.TextView(ctx);
  t.setText(value);
  t.setTextSize(android.util.TypedValue.COMPLEX_UNIT_SP, size);
  t.setTextColor(color);
  t.setTextAlignment(android.view.View.TEXT_ALIGNMENT_GRAVITY);
  t.setGravity((rtl ? android.view.Gravity.RIGHT : android.view.Gravity.LEFT) | android.view.Gravity.CENTER_VERTICAL);
  if (bold) t.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
  return t;
}

function onClick(v: AView, fn: () => void) {
  v.setOnClickListener(new android.view.View.OnClickListener({ onClick: () => fn() }));
}

const lp = (w: number, h: number) => new android.widget.LinearLayout.LayoutParams(w, h);
const WRAP = android.view.ViewGroup.LayoutParams.WRAP_CONTENT;

class AndroidPresenter implements Presenter {
  /** Root of the target's window. */
  private owner: AGroup | null = null;
  /** Where the overlay lives: the owner, or the content of our own window. */
  private root: AGroup | null = null;
  private dialog: android.app.Dialog | null = null;
  private host: android.widget.FrameLayout | null = null;
  private layout: Layout | null = null;
  private actions: StopActions | null = null;
  private last: PresentedStop | null = null;
  private unrotate: (() => void) | null = null;

  private onBack = (args: any) => {
    if (!this.host) return;
    args.cancel = true;
    this.actions?.cancel();
  };

  present(p: PresentedStop, actions: StopActions): void {
    const ctx = activity();
    if (!ctx) return;
    this.last = p;
    this.actions = actions;
    const native = nativeOf(p.target);
    const owner = rootFor(native);
    if (!owner) return;
    if (owner !== this.owner) {
      this.detach(false);
      this.attach(owner, ctx);
    }
    const root = this.root!;
    const host = this.host!;
    host.removeAllViews();

    const s = p.stop;
    // Our own window may not be laid out yet: it covers the activity's.
    const decor = ctx.getWindow().getDecorView();
    const origin = Array.create('int', 2);
    root.getLocationOnScreen(origin);
    const screen = {
      width: dip(root.getWidth() || decor.getWidth()),
      height: dip(root.getHeight() || decor.getHeight()),
    };
    const insets = insetsOf(decor);
    const target = this.rectOf(p.target, native, origin);

    // Text block: title, description, buttons.
    const column = new android.widget.LinearLayout(ctx);
    column.setOrientation(android.widget.LinearLayout.VERTICAL);
    const titleColor = new Color(s.titleTextColor).android;
    const descColor = new Color(s.descriptionTextColor).android;
    const FILL = android.view.ViewGroup.LayoutParams.MATCH_PARENT;
    if (s.title) column.addView(text(ctx, s.title, s.titleTextSize, titleColor, true, p.rtl), lp(FILL, WRAP));
    if (s.description) {
      const d = text(ctx, s.description, s.descriptionTextSize, descColor, false, p.rtl);
      d.setLineSpacing(0, 1.15);
      const params = lp(FILL, WRAP);
      if (s.title) params.topMargin = px(6);
      column.addView(d, params);
    }
    if (p.labels) column.addView(this.buttons(ctx, p, descColor), (() => {
      const params = lp(FILL, WRAP);
      params.topMargin = px(18);
      return params;
    })());

    const width = textWidth(screen, insets);
    column.measure(
      android.view.View.MeasureSpec.makeMeasureSpec(px(width), android.view.View.MeasureSpec.EXACTLY),
      android.view.View.MeasureSpec.makeMeasureSpec(0, android.view.View.MeasureSpec.UNSPECIFIED),
    );
    const layout = computeLayout({
      screen,
      insets,
      target,
      text: { width, height: dip(column.getMeasuredHeight()) },
      innerRadius: s.innerCircleRadius,
      outerRadius: s.outerCircleRadius,
    });
    this.layout = layout;

    const o = layout.outer;
    const outer = spotView(ctx, { x: o.x, y: o.y, width: o.r * 2, height: o.r * 2, radius: o.r }, withOpacity(s.outerCircleColor, s.outerCircleOpacity).android);
    outer.setOutlineProvider(android.view.ViewOutlineProvider.BACKGROUND);
    outer.setTranslationZ(0);
    outer.setElevation(px(ELEVATION));
    const ripple = spotView(ctx, layout.inner, null, [new Color(s.rippleColor).android, px(2)]);
    const inner = spotView(ctx, layout.inner, new Color(s.innerCircleColor).android);
    inner.setContentDescription(s.title || s.description);
    onClick(inner, () => this.actions?.next());
    host.addView(outer);
    host.addView(ripple);
    host.addView(inner);
    const snapshot = this.snapshot(ctx, owner, native, target);
    if (snapshot) host.addView(snapshot);
    place(column, layout.text.x, layout.text.y, layout.text.width, layout.text.height);
    host.addView(column);

    if (p.animate) {
      const ease = new android.view.animation.DecelerateInterpolator();
      for (const [v, from, delay] of [
        [outer, 0.4, 0],
        [inner, 0, 60],
      ] as [AView, number, number][]) {
        v.setScaleX(from);
        v.setScaleY(from);
        v.setAlpha(0);
        v.animate().scaleX(1).scaleY(1).alpha(1).setStartDelay(delay).setDuration(320).setInterpolator(ease).start();
      }
      column.setAlpha(0);
      column.setTranslationY(px(layout.placement === 'below' ? -8 : 8));
      column.animate().alpha(1).translationY(0).setStartDelay(140).setDuration(260).setInterpolator(ease).start();
      this.pulse(ripple, layout.inner);
    } else {
      ripple.setVisibility(android.view.View.GONE);
    }
    host.announceForAccessibility([s.title, s.description].filter(Boolean).join('. '));
  }

  dismiss(): void {
    this.detach(true);
  }

  private attach(owner: AGroup, ctx: android.app.Activity) {
    let root = owner;
    if (owner !== ctx.getWindow().getDecorView()) {
      // The target is in another window, like a modal that doesn't fill the
      // screen. Draw in a full-screen window of our own above it, so the tour
      // isn't clipped to the modal.
      const dialog = new android.app.Dialog(ctx, android.R.style.Theme_Translucent_NoTitleBar);
      const content = new android.widget.FrameLayout(ctx);
      dialog.setContentView(content);
      const w = dialog.getWindow()!;
      w.setLayout(-1, -1);
      w.setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(android.graphics.Color.TRANSPARENT));
      w.clearFlags(android.view.WindowManager.LayoutParams.FLAG_DIM_BEHIND);
      w.addFlags(android.view.WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS);
      w.setWindowAnimations(0);
      dialog.setCancelable(true);
      dialog.setOnCancelListener(new android.content.DialogInterface.OnCancelListener({ onCancel: () => this.actions?.cancel() }));
      dialog.show();
      this.dialog = dialog;
      root = content;
    }
    const host = new android.widget.FrameLayout(ctx);
    host.setLayoutDirection(android.view.View.LAYOUT_DIRECTION_LTR);
    host.setClickable(true);
    host.setOnTouchListener(
      new android.view.View.OnTouchListener({
        onTouch: (_v: AView, e: android.view.MotionEvent) => {
          if (e.getAction() === android.view.MotionEvent.ACTION_UP && this.layout) {
            const hit = hitTest(this.layout, dip(e.getX()), dip(e.getY()));
            if (hit === 'target') this.actions?.next();
            else if (hit === 'outside') this.actions?.outside();
          }
          return true;
        },
      }),
    );
    root.addView(host, new android.view.ViewGroup.LayoutParams(-1, -1));
    host.bringToFront();
    this.owner = owner;
    this.root = root;
    this.host = host;
    Application.android.on('activityBackPressed', this.onBack);
    this.unrotate = onRotate(() => this.last && this.actions && this.present(this.last, this.actions));
  }

  private detach(fade: boolean) {
    const { host, root, dialog } = this;
    this.host = null;
    this.root = null;
    this.owner = null;
    this.dialog = null;
    this.layout = null;
    Application.android.off('activityBackPressed', this.onBack);
    this.unrotate?.();
    this.unrotate = null;
    if (!host || !root) return;
    const remove = () => {
      root.removeView(host);
      dialog?.dismiss();
    };
    if (!fade || !this.last?.animate) return remove();
    host.setOnTouchListener(null as any);
    host.animate().alpha(0).setDuration(160).withEndAction(new java.lang.Runnable({ run: remove })).start();
  }

  private rectOf(target: TourTarget, native: AView | null, origin: number[]): TargetRect {
    if (isRect(target)) return { ...target, x: target.x - dip(origin[0]), y: target.y - dip(origin[1]) };
    const loc = Array.create('int', 2);
    native!.getLocationOnScreen(loc);
    return {
      x: dip(loc[0] - origin[0]),
      y: dip(loc[1] - origin[1]),
      width: dip(native!.getWidth()),
      height: dip(native!.getHeight()),
    };
  }

  /**
   * A bitmap of the target, drawn on top of the inner shape. Drawn through the
   * window's root rather than `target.draw()`: views NativeScript clips to an
   * outline (rounded corners) come out blank when drawn on their own.
   */
  private snapshot(ctx: android.content.Context, root: AGroup, native: AView | null, rect: TargetRect): AView | null {
    if (!native || native.getWidth() <= 0 || native.getHeight() <= 0) return null;
    try {
      const bitmap = android.graphics.Bitmap.createBitmap(native.getWidth(), native.getHeight(), android.graphics.Bitmap.Config.ARGB_8888);
      const canvas = new android.graphics.Canvas(bitmap);
      const at = Array.create('int', 2);
      const origin = Array.create('int', 2);
      native.getLocationOnScreen(at);
      root.getLocationOnScreen(origin);
      canvas.translate(origin[0] - at[0], origin[1] - at[1]);
      this.host?.setVisibility(android.view.View.INVISIBLE);
      root.draw(canvas);
      this.host?.setVisibility(android.view.View.VISIBLE);
      const image = new android.widget.ImageView(ctx);
      image.setImageBitmap(bitmap);
      image.setImportantForAccessibility(android.view.View.IMPORTANT_FOR_ACCESSIBILITY_NO);
      place(image, rect.x, rect.y, rect.width, rect.height);
      return image;
    } catch (err) {
      this.host?.setVisibility(android.view.View.VISIBLE);
      console.warn('[nativescript-app-tour] could not draw the target:', err);
      return null;
    }
  }

  /** The ring grows by the same 20 DIPs on every side, whatever the shape. */
  private pulse(ripple: AView, spot: Spot) {
    const sx = (spot.width + 40) / spot.width;
    const sy = (spot.height + 40) / spot.height;
    const run = () => {
      if (!this.host || ripple.getParent() !== this.host) return;
      ripple.setScaleX(1);
      ripple.setScaleY(1);
      ripple.setAlpha(0.9);
      ripple
        .animate()
        .scaleX(sx)
        .scaleY(sy)
        .alpha(0)
        .setStartDelay(400)
        .setDuration(1100)
        .withEndAction(new java.lang.Runnable({ run }))
        .start();
    };
    run();
  }

  /** Counter on the leading edge; Skip, Back and Next on the trailing edge. Mirrored in RTL. */
  private buttons(ctx: android.content.Context, p: PresentedStop, color: number): AView {
    const labels = p.labels!;
    const s = p.stop;
    const row = new android.widget.LinearLayout(ctx);
    row.setOrientation(android.widget.LinearLayout.HORIZONTAL);
    row.setGravity(android.view.Gravity.CENTER_VERTICAL);
    const items: [AView, android.widget.LinearLayout.LayoutParams][] = [];

    const counter = text(ctx, labels.counter ? counterText(labels.counter, p.index, p.total) : '', 13, color, false, p.rtl);
    counter.setAlpha(0.8);
    items.push([counter, new android.widget.LinearLayout.LayoutParams(0, WRAP, 1)]);

    const button = (label: string, fn: () => void, fg: number, bg: number | null) => {
      const b = text(ctx, label, 15, fg, true);
      b.setGravity(android.view.Gravity.CENTER);
      if (bg !== null) {
        const d = new android.graphics.drawable.GradientDrawable();
        d.setColor(bg);
        d.setCornerRadius(px(20));
        b.setBackground(d);
        b.setPadding(px(18), px(9), px(18), px(9));
      } else {
        b.setPadding(px(12), px(8), px(12), px(8));
      }
      b.setClickable(true);
      b.setFocusable(true);
      onClick(b, fn);
      const params = lp(WRAP, WRAP);
      params.leftMargin = params.rightMargin = px(2);
      items.push([b, params]);
    };
    const last = p.index === p.total - 1;
    if (!last) button(labels.skip, () => this.actions?.cancel(), color, null);
    if (p.index > 0) button(labels.back, () => this.actions?.back(), color, null);
    button(last ? labels.done : labels.next, () => this.actions?.next(), new Color(s.outerCircleColor).android, new Color(s.innerCircleColor).android);

    if (p.rtl) items.reverse();
    for (const [v, params] of items) row.addView(v, params);
    return row;
  }
}

const platform: TourPlatform = {
  createPresenter: () => new AndroidPresenter(),
  isReady(target) {
    if (isRect(target)) return true;
    const view = asView(target);
    if (view) return viewReady(view);
    const native = nativeOf(target);
    return !!native && native.getWidth() > 0 && native.isAttachedToWindow();
  },
  storage: () => settingsStorage,
  rtl() {
    const ctx = activity() ?? Utils.android.getApplicationContext();
    return ctx.getResources().getConfiguration().getLayoutDirection() === android.view.View.LAYOUT_DIRECTION_RTL;
  },
  reducedMotion() {
    try {
      const ctx = Utils.android.getApplicationContext();
      return android.provider.Settings.Global.getFloat(ctx.getContentResolver(), android.provider.Settings.Global.ANIMATOR_DURATION_SCALE, 1) === 0;
    } catch {
      return false;
    }
  },
};

export class AppTour extends TourController {
  constructor(stops: TourStop[], handlers?: TourEvents, options?: TourOptions) {
    super(stops, handlers, options, platform);
  }

  /** Has the user finished or skipped the tour with this id? */
  static hasSeen(id: string): boolean {
    return hasSeen(settingsStorage, id);
  }

  /** Forgets that the tour with this id was seen, so `showOnce` shows it again. */
  static forget(id: string): void {
    forget(settingsStorage, id);
  }
}
