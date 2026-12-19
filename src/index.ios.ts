import { Application, Color } from '@nativescript/core';
import { asView, isRect, onRotate, settingsStorage, viewReady, withOpacity } from './common';
import { computeLayout, hitTest, textWidth, type Layout, type Spot } from './core/layout';
import { counterText } from './core/options';
import { forget, hasSeen, TourController, type Presenter, type PresentedStop, type StopActions, type TourPlatform } from './core/tour';
import type { TargetRect, TourEvents, TourOptions, TourStop, TourTarget } from './core/types';

export * from './common';

/* eslint-disable @typescript-eslint/no-explicit-any */

function nativeOf(target: TourTarget): UIView | null {
  if (isRect(target)) return null;
  const view = asView(target);
  if (view) return view.nativeViewProtected;
  if (target instanceof UIView) return target;
  const inner = (target as any).nativeView;
  return inner instanceof UIView ? inner : null;
}

function keyWindow(): UIWindow | null {
  const app = UIApplication.sharedApplication;
  for (let i = 0; i < app.connectedScenes.count; i++) {
    const scene = app.connectedScenes.allObjects.objectAtIndex(i);
    if (scene instanceof UIWindowScene) {
      for (let j = 0; j < scene.windows.count; j++) {
        const w = scene.windows.objectAtIndex(j);
        if (w.isKeyWindow) return w;
      }
    }
  }
  return Application.ios.window ?? null;
}

/**
 * Receives taps from UIKit, which holds targets weakly: the presenter keeps a
 * strong reference. Built with `NSObject.extend` rather than a decorated class
 * so the published JavaScript needs no build-time transform.
 */
let TapHandler: any;
function tapHandler(presenter: IOSPresenter): NSObject {
  const call = (self: any, fn: (p: IOSPresenter) => void) => {
    const p = self._owner?.get();
    if (p) fn(p);
  };
  const button = { returns: interop.types.void, params: [UIButton] };
  TapHandler ??= (NSObject as any).extend(
    {
      tap(rec: UITapGestureRecognizer) {
        call(this, (p) => p.onTap(rec));
      },
      next() {
        call(this, (p) => p.actions?.next());
      },
      back() {
        call(this, (p) => p.actions?.back());
      },
      skip() {
        call(this, (p) => p.actions?.cancel());
      },
    },
    {
      name: 'NSAppTourTapHandler',
      exposedMethods: { tap: { returns: interop.types.void, params: [UITapGestureRecognizer] }, next: button, back: button, skip: button },
    },
  );
  const handler = TapHandler.new();
  handler._owner = new WeakRef(presenter);
  return handler;
}

/** A rounded rectangle (a circle when square) centred on `s`. */
function spot(s: Spot, color: UIColor | null): UIView {
  const v = UIView.alloc().initWithFrame(CGRectMake(s.x - s.width / 2, s.y - s.height / 2, s.width, s.height));
  v.layer.cornerRadius = s.radius;
  v.backgroundColor = color as UIColor;
  v.userInteractionEnabled = false;
  return v;
}

function label(value: string, size: number, color: UIColor, bold: boolean, rtl: boolean): UILabel {
  const l = UILabel.new();
  l.text = value;
  l.numberOfLines = 0;
  l.textColor = color;
  l.font = bold ? UIFont.boldSystemFontOfSize(size) : UIFont.systemFontOfSize(size);
  l.textAlignment = rtl ? NSTextAlignment.Right : NSTextAlignment.Left;
  return l;
}

class IOSPresenter implements Presenter {
  actions: StopActions | null = null;
  private window: UIWindow | null = null;
  private host: UIView | null = null;
  private layout: Layout | null = null;
  private last: PresentedStop | null = null;
  private handler = tapHandler(this);
  private unrotate: (() => void) | null = null;

  present(p: PresentedStop, actions: StopActions): void {
    this.last = p;
    this.actions = actions;
    const native = nativeOf(p.target);
    const window = native?.window ?? keyWindow();
    if (!window) return;
    if (window !== this.window) {
      this.detach(false);
      this.attach(window);
    }
    const host = this.host!;
    host.frame = window.bounds;
    for (const sub of Array.from({ length: host.subviews.count }, (_, i) => host.subviews.objectAtIndex(i))) {
      sub.removeFromSuperview();
    }

    const s = p.stop;
    const screen = { width: window.bounds.size.width, height: window.bounds.size.height };
    const safe = window.safeAreaInsets;
    const insets = { top: safe.top, right: safe.right, bottom: safe.bottom, left: safe.left };
    const target = this.rectOf(p.target, native, window);

    // Text block, laid out by hand: title, description, buttons.
    const width = textWidth(screen, insets);
    const column = UIView.new();
    let y = 0;
    const stack = (v: UIView, gap: number) => {
      y += gap;
      const h = v.sizeThatFits(CGSizeMake(width, 10000)).height;
      v.frame = CGRectMake(0, y, width, h);
      column.addSubview(v);
      y += h;
    };
    const descColor = new Color(s.descriptionTextColor).ios;
    if (s.title) stack(label(s.title, s.titleTextSize, new Color(s.titleTextColor).ios, true, p.rtl), 0);
    if (s.description) stack(label(s.description, s.descriptionTextSize, descColor, false, p.rtl), s.title ? 6 : 0);
    if (p.labels) {
      const row = this.buttons(p, descColor, width);
      y += 18;
      row.frame = CGRectMake(0, y, width, row.frame.size.height);
      column.addSubview(row);
      y += row.frame.size.height;
    }

    const layout = computeLayout({
      screen,
      insets,
      target,
      text: { width, height: y },
      innerRadius: s.innerCircleRadius,
      outerRadius: s.outerCircleRadius,
    });
    this.layout = layout;
    column.frame = CGRectMake(layout.text.x, layout.text.y, width, y);

    const o = layout.outer;
    const outer = spot({ x: o.x, y: o.y, width: o.r * 2, height: o.r * 2, radius: o.r }, withOpacity(s.outerCircleColor, s.outerCircleOpacity).ios);
    outer.layer.shadowColor = UIColor.blackColor.CGColor;
    outer.layer.shadowOpacity = 0.25;
    outer.layer.shadowRadius = 16;
    outer.layer.shadowOffset = CGSizeMake(0, 8);
    const ripple = spot(layout.inner, null);
    ripple.layer.borderWidth = 2;
    ripple.layer.borderColor = new Color(s.rippleColor).ios.CGColor;
    const inner = spot(layout.inner, new Color(s.innerCircleColor).ios);
    inner.isAccessibilityElement = true;
    inner.accessibilityLabel = s.title || s.description;
    inner.accessibilityTraits = UIAccessibilityTraitButton;

    host.addSubview(outer);
    host.addSubview(ripple);
    host.addSubview(inner);
    const snapshot = native?.snapshotViewAfterScreenUpdates(false);
    if (snapshot) {
      snapshot.frame = CGRectMake(target.x, target.y, target.width, target.height);
      snapshot.userInteractionEnabled = false;
      host.addSubview(snapshot);
    }
    host.addSubview(column);

    if (p.animate) {
      outer.transform = CGAffineTransformMakeScale(0.4, 0.4);
      outer.alpha = 0;
      inner.transform = CGAffineTransformMakeScale(0.01, 0.01);
      column.alpha = 0;
      column.transform = CGAffineTransformMakeTranslation(0, layout.placement === 'below' ? -8 : 8);
      UIView.animateWithDurationDelayUsingSpringWithDampingInitialSpringVelocityOptionsAnimationsCompletion(
        0.45, 0, 0.8, 0.4, UIViewAnimationOptions.AllowUserInteraction,
        () => {
          outer.transform = CGAffineTransformIdentity;
          outer.alpha = 1;
          inner.transform = CGAffineTransformIdentity;
        },
        null as any,
      );
      UIView.animateWithDurationDelayOptionsAnimationsCompletion(0.3, 0.14, UIViewAnimationOptions.CurveEaseOut, () => {
        column.alpha = 1;
        column.transform = CGAffineTransformIdentity;
      }, null as any);
      this.pulse(ripple, layout.inner);
    } else {
      ripple.hidden = true;
    }
    UIAccessibilityPostNotification(UIAccessibilityScreenChangedNotification, inner);
  }

  dismiss(): void {
    this.detach(true);
  }

  onTap(rec: UITapGestureRecognizer) {
    if (!this.layout || !this.host) return;
    const pt = rec.locationInView(this.host);
    const hit = hitTest(this.layout, pt.x, pt.y);
    if (hit === 'target') this.actions?.next();
    else if (hit === 'outside') this.actions?.outside();
  }

  private attach(window: UIWindow) {
    const host = UIView.alloc().initWithFrame(window.bounds);
    host.autoresizingMask = UIViewAutoresizing.FlexibleWidth | UIViewAutoresizing.FlexibleHeight;
    host.accessibilityViewIsModal = true;
    host.addGestureRecognizer(UITapGestureRecognizer.alloc().initWithTargetAction(this.handler, 'tap'));
    window.addSubview(host);
    this.window = window;
    this.host = host;
    this.unrotate = onRotate(() => this.last && this.actions && this.present(this.last, this.actions));
  }

  private detach(fade: boolean) {
    const host = this.host;
    this.host = null;
    this.window = null;
    this.layout = null;
    this.unrotate?.();
    this.unrotate = null;
    if (!host) return;
    host.userInteractionEnabled = false;
    if (!fade || !this.last?.animate) return host.removeFromSuperview();
    UIView.animateWithDurationAnimationsCompletion(0.16, () => (host.alpha = 0), () => host.removeFromSuperview());
  }

  private rectOf(target: TourTarget, native: UIView | null, window: UIWindow): TargetRect {
    if (isRect(target)) return target;
    const r = native!.convertRectToView(native!.bounds, window);
    return { x: r.origin.x, y: r.origin.y, width: r.size.width, height: r.size.height };
  }

  /** The ring grows by the same 20 points on every side, whatever the shape. */
  private pulse(ripple: UIView, s: Spot) {
    const scale = CABasicAnimation.animationWithKeyPath('transform');
    scale.fromValue = NSValue.valueWithCATransform3D(CATransform3DIdentity);
    scale.toValue = NSValue.valueWithCATransform3D(CATransform3DMakeScale((s.width + 40) / s.width, (s.height + 40) / s.height, 1));
    const fade = CABasicAnimation.animationWithKeyPath('opacity');
    fade.fromValue = 0.9;
    fade.toValue = 0;
    const group = CAAnimationGroup.new();
    group.animations = NSArray.arrayWithArray([scale, fade]);
    group.duration = 1.5;
    group.repeatCount = Infinity;
    group.timingFunction = CAMediaTimingFunction.functionWithName(kCAMediaTimingFunctionEaseOut);
    ripple.layer.addAnimationForKey(group, 'pulse');
  }

  private buttons(p: PresentedStop, color: UIColor, width: number): UIView {
    const labels = p.labels!;
    const s = p.stop;
    const height = 38;
    const row = UIView.alloc().initWithFrame(CGRectMake(0, 0, width, height));
    const last = p.index === p.total - 1;

    const button = (title: string, action: string, fg: UIColor, bg: UIColor | null) => {
      const b = UIButton.buttonWithType(UIButtonType.System);
      b.setTitleForState(title, UIControlState.Normal);
      b.setTitleColorForState(fg, UIControlState.Normal);
      b.titleLabel.font = UIFont.boldSystemFontOfSize(15);
      b.addTargetActionForControlEvents(this.handler, action, UIControlEvents.TouchUpInside);
      const w = Math.ceil(b.titleLabel.sizeThatFits(CGSizeMake(200, height)).width) + (bg ? 36 : 24);
      b.frame = CGRectMake(0, 0, w, height);
      if (bg) {
        b.backgroundColor = bg;
        b.layer.cornerRadius = height / 2;
      }
      return b;
    };
    // Laid out from the trailing edge: Next, Back, Skip; counter on the leading edge.
    const items: UIView[] = [button(last ? labels.done : labels.next, 'next', new Color(s.outerCircleColor).ios, new Color(s.innerCircleColor).ios)];
    if (p.index > 0) items.push(button(labels.back, 'back', color, null));
    if (!last) items.push(button(labels.skip, 'skip', color, null));
    let edge = width;
    for (const b of items) {
      const w = b.frame.size.width;
      edge -= w;
      b.frame = CGRectMake(p.rtl ? width - edge - w : edge, 0, w, height);
      row.addSubview(b);
      edge -= 4;
    }
    if (labels.counter) {
      const c = label(counterText(labels.counter, p.index, p.total), 13, color.colorWithAlphaComponent(0.8), false, p.rtl);
      c.frame = CGRectMake(p.rtl ? width - edge : 0, 0, edge, height);
      row.addSubview(c);
    }
    return row;
  }
}

const platform: TourPlatform = {
  createPresenter: () => new IOSPresenter(),
  isReady(target) {
    if (isRect(target)) return true;
    const view = asView(target);
    if (view) return viewReady(view);
    const native = nativeOf(target);
    return !!native?.window && native.bounds.size.width > 0;
  },
  storage: () => settingsStorage,
  rtl: () => UIApplication.sharedApplication.userInterfaceLayoutDirection === UIUserInterfaceLayoutDirection.RightToLeft,
  reducedMotion: () => UIAccessibilityIsReduceMotionEnabled(),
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
