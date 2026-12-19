# Upgrading from 4.x to 5.0

5.0 is a rewrite. The overlay is now drawn by the plugin itself, so the two native libraries it wrapped (TapTargetView on Android, MaterialShowcase on iOS) are gone, along with their build problems. The 4.x API still works.

## Required

1. **NativeScript 8 or newer.** `@nativescript/core` is now a peer dependency.
2. **Clean the native build** once, so the old JitPack and CocoaPods dependencies are dropped:
   ```sh
   ns clean
   ```
3. If you worked around the old pod's `SWIFT_VERSION = 4.0` override in your own Podfile, remove the workaround.

## Still works

| 4.x | Note |
|---|---|
| `new AppTour(stops, handlers)` | Unchanged |
| `tour.show()`, `tour.reset()` | `reset()` is no longer needed before `show()`, but harmless |
| `tour.defaults = {…}` | Now a partial stop; app-wide `AppTour.defaults` is new |
| `handlers.finish` | Deprecated alias of `onFinish` |
| `onStep(index)`, `onCancel(index)` | Unchanged, and now the same on both platforms |
| All `TourStop` style options | `rippleColor` now works on Android too |
| `stop.view.nativeView` / `.android` / `.ios` workarounds | Pass the view itself; native views still work |

## Behaviour changes

- **New default look:** the logo's greens (`#4f6b00` circle, `#e3f99c` description) instead of black, title 24 / description 16 instead of 25 / 20. Set `AppTour.defaults` to restore the old look:
  ```ts
  AppTour.defaults = { outerCircleColor: 'black', descriptionTextColor: 'white', titleTextSize: 25, descriptionTextSize: 20, innerCircleRadius: 50 };
  ```
- **Long targets get a rounded rectangle** instead of a circle. Set `innerCircleRadius` for a circle.
- **`title` and `description` default to empty**, not the words "title" and "description".
- **Falsy options are respected:** `outerCircleOpacity: 0` or `dismissable: false` now override defaults (4.x used `||`).
- **`dismissable` from `defaults` works** (4.x ignored it).
- **A tap outside a non-dismissable stop does nothing** on iOS (4.x dismissed it silently).
- **iOS fires `onCancel`** when a dismissable stop is dismissed (4.x fired `finish`).
- **The Android back button ends the tour** with `onCancel`.
- **Views that aren't laid out** are waited for, then skipped, instead of crashing.
- The `nativeTour` property and `buildNativeTour()` method are gone.

## New

`show()` returns a promise, `showOnce()`, `next()`, `back()`, `cancel()`, buttons with translatable labels, `before` hooks and lazy views for tours across pages, rectangles as targets, `outerCircleRadius`, RTL, reduced motion, screen reader announcements, rotation, stops inside modals.
