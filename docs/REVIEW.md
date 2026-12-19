# nativescript-app-tour review (2026-12-19)

Repo state: last code change June 2022 (`4.0.0`, gradle 7 fix), NativeScript 8, 29 stars, 3 open issues,
6 stale dependabot PRs against the demo. No tests. CI is Travis (Node 6, Xcode 9.2), which no longer runs.

Checked by reading all plugin source, the demo, the native dependency specs and the issue tracker.
Not built as-is: the demo still pins `tns-core-modules@5`, `nativescript-dev-webpack` and TypeScript 2.3.

Legend: **[code]** found by reading; **[issue]** reported on the tracker.

---

## 1. Bugs

| #   | Where                                   | Problem                                                                                                                                                                                                                                                  | Fix                                                                                                         |
| --- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| B1  | `platforms/android/include.gradle`      | **[code]** Depends on `com.github.shiv19:TapTargetView:-SNAPSHOT` from JitPack, plus `jcenter()`, which is read-only and being shut down. A snapshot of a personal fork means every build can pull different code, or none.                            | Remove the native dependency; draw the overlay with plain Android views.                                    |
| B2  | `platforms/ios/Podfile`                 | **[code]** Pod from a git **branch** of a personal fork (`shiv19/material-showcase-ios#nativescript`) and forces `SWIFT_VERSION = 4.0` on **every** pod in the app, which breaks other Swift pods. [issue #14, #15, #20]                               | Remove the pod and the post_install hook; draw with UIKit.                                                  |
| B3  | `app-tour.android.ts` `buildNativeTour` | **[code]** `stop.dismissable` is passed straight to `.cancelable()`, ignoring `defaults.dismissable`. Same on iOS. Every other option uses `stop.x \|\| defaults.x`, so `0` / `false` / `''` can never override a default (e.g. `outerCircleOpacity: 0`). | Merge with `??` once, in shared code.                                                                       |
| B4  | `app-tour.android.ts`                   | **[code]** `onSequenceStep` and `onSequenceCanceled` share one counter, and `currentStop = 0` is reset inside the `map` callback, so the index passed to `onCancel` drifts after a cancel.                                                              | One state machine in common code.                                                                           |
| B5  | `app-tour.ios.ts` delegate              | **[code]** Tapping the target on the **last** stop calls `onStep` + `finish`, but dismissing it (outside tap) also calls `finish`, never `onCancel`. On other stops an outside tap on a non-dismissable stop still dismisses natively and fires nothing. [issue #16] | Same state machine; outside tap is ignored unless `dismissable`.                                            |
| B6  | constructor                             | **[code]** The native tour is built twice on construction (`reset()` then `buildNativeTour()`), and again on every `reset()`. On Android this captures `foregroundActivity` at construction time, so a tour built before the activity resumes, or kept across a resume, points at a dead activity. [issue #8] | Build lazily in `show()`, from the current activity.                                                       |
| B7  | `app-tour.ios.ts`                       | **[code]** `stop.view.ios` only: Android accepts `nativeView`, `android` or a raw view, iOS throws `undefined is not an object` for anything else (e.g. Vue refs, raw `UIView`). [issue #3, #18]                                                         | Resolve the target the same way on both platforms; accept a NativeScript view, a native view or a rect.     |
| B8  | Android ActionBar / TabView             | **[issue #12, #21, #23]** `ActionItem` and `TabViewItem` are not views, so users must dig into `parent.nativeView.getChildAt(0).getChildAt(0)`.                                                                                                     | Accept a native view or a screen rect for targets that aren't NativeScript views.                           |
| B9  | Modals                                  | **[issue #6]** Stops on views inside a modal appear under the modal: the overlay is attached to the activity / key window.                                                                                                                            | Attach the overlay to the target's own window (root view on Android, `view.window` on iOS).                |
| B10 | RTL                                     | **[issue #17]** With RTL text the target is invisible inside the inner circle.                                                                                                                                                                        | Own drawing; mirror text alignment in RTL.                                                                  |
| B11 | `TourStop.view` type                    | **[code]** Typed as `{ ios, android, nativeView }` (all `any`), so passing a `View` is not checked and `title` is required even though the code defaults it.                                                                                            | Type as `View \| NativeView \| () => View`.                                                                 |
| B12 | `TourEvents`                            | **[code]** Handlers typed as `Function`; the caller's `handlers` object is mutated to fill defaults.                                                                                                                                                    | Typed callbacks; don't mutate the input.                                                                    |

## 2. Outdated APIs and tooling

- `src/package.json` declares `nativescript.platforms` 7.0.0, `@nativescript/core ^7` / TypeScript 3.9 dev deps; current is NativeScript 9 (`@nativescript/core` 9.1, TypeScript 6.0).
- Demo: `tns-core-modules@5`, `nativescript-dev-webpack`, `nativescript-unit-test-runner@0.3`, TypeScript 2.3, Karma 1, `vendor.ts` files. Nothing here builds on a current toolchain; the six dependabot PRs only bump transitive demo deps.
- `tns` CLI in README and scripts; the CLI is `ns` since NativeScript 7.
- `import { android } from '@nativescript/core/application'` deep imports; NativeScript 8+ exposes `Application`, `Color`, `Utils` from the package root.
- `tslint` (deprecated since 2019) and Travis CI.
- `nativescript-plugin-seed` scaffolding (`postclone.js`, `prepare.js`, `publish/pack.sh`, `seed-tests/`), mostly dead code; `plugin.link` links `nativescript-yourplugin`.
- `peerDependencies` missing: `@nativescript/core` is only a dev dependency.

## 3. Unneeded dependencies

| Dependency                      | Used for                     | Replace with                                             |
| ------------------------------- | ---------------------------- | -------------------------------------------------------- |
| TapTargetView (Android, JitPack) | Outer circle, target, text   | Plain `android.view` views and `ViewPropertyAnimator`    |
| MaterialShowcase (iOS, CocoaPod) | Same                         | `UIView`, `UILabel`, `CABasicAnimation`                  |
| `prompt`, `rimraf`, `ncp`, `semver`, `tslint` | Seed scripts | Nothing (plain `tsc` + `cp`)                              |

The overlay is a handful of circles, two labels and an animation. Drawing it ourselves removes both native builds
(no Gradle repo, no CocoaPods, no Swift version clash), makes the plugin install instantly, and lets both platforms
share one layout and one state machine that can be unit tested.

## 4. Missing features

- **Next / Back / Skip buttons** and a step counter. [issue #4, #5]
- **Control the outer circle size.** [issue #7]
- **Tours across pages.** [issue #19] A per-stop `before` hook (navigate, scroll, open a tab) and lazily resolved targets.
- **Show once**: remember who finished or skipped a tour.
- **Promise API**: `show()` resolves when the tour ends, with how it ended.
- **App-wide defaults** (1.x had instance `defaults` only).
- **Accessibility**: screen reader announcement of each stop, reduced motion, Android back button.
- **Orientation changes**: the overlay is not redrawn.
- **Tests**: none. Layout and sequencing are pure logic and can be unit tested in Node.

## 5. Docs

- README mixes NS7/NS8 install lines, `tns` commands, and has the Angular and Vue usage as near-duplicates.
- Hero GIFs are hot-linked from the two upstream native libraries, which the plugin no longer uses.
- No docs site, CHANGELOG, CONTRIBUTING, SECURITY or issue templates.
