# Changelog

## 5.0.1

- Default colours now match the logo: circle `#037a33` (was `#4f6b00`), description `#c8ff7a` (was `#e3f99c`). Set `outerCircleColor` and `descriptionTextColor` in `AppTour.defaults` to keep the old ones.
- Demo app and docs screenshots in the new colours; demo app icon from the logo.

## 5.0.0

Rewritten for current NativeScript. 4.x code keeps working; see [Upgrading from 4.x](https://hamdiwanis.github.io/nativescript-app-tour/project/migration) for the behaviour changes.

### New

- No native dependencies: the overlay is drawn with plain Android views and UIKit. Drops TapTargetView (a JitPack snapshot) and MaterialShowcase (a CocoaPod from a git branch that forced Swift 4.0 on every pod).
- One layout and one state machine shared by Android and iOS, unit tested (52 tests).
- Long targets get a rounded shape that hugs them instead of a huge circle.
- `show()` returns a promise with how the tour ended; `showOnce(id)`, `AppTour.hasSeen()`, `AppTour.forget()`.
- `next()`, `back()`, `cancel()`, `show(index)`, `isShowing`, `currentIndex`.
- Optional Next / Back / Skip buttons and a step counter, with translatable labels (`buttons` option).
- Tours across pages: `before` hooks and views resolved when their stop comes; waits for views to be laid out.
- Targets: NativeScript views, Angular / Vue / Svelte / React refs, native views, or a rectangle.
- `outerCircleRadius`; `rippleColor` on Android.
- App-wide `AppTour.defaults`.
- `onShow` and `onFinish` events.
- RTL, reduced motion, screen reader announcements, Android back button, rotation, stops inside modals.
- New default look in the logo's greens.
- Documentation site and a demo app that uses every feature.

### Fixed (from 4.x)

- Options set to `0`, `false` or `''` were ignored; `dismissable` ignored `defaults`.
- The index passed to `onCancel` drifted on Android.
- iOS fired `finish` instead of `onCancel` when a dismissable stop was dismissed, and dismissed non-dismissable stops silently.
- The tour held on to the activity it was built in (dismissing broke after a resume).
- iOS crashed on targets that weren't `{ ios }` views.
- RTL text hid the target.
- Stops on views in a modal showed under the modal.

## 4.0.0

- Gradle 7 support.

## 3.1.0

- Android: fixed views that weren't accessible as targets.
