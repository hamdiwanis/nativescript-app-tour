<p align="center">
  <a href="https://hamdiwanis.github.io/nativescript-app-tour/">
    <img src="https://raw.githubusercontent.com/hamdiwanis/nativescript-app-tour/master/logo.png" alt="nativescript-app-tour" width="140">
  </a>
</p>

<h1 align="center">nativescript-app-tour</h1>

<h3 align="center">Spotlight tours for NativeScript</h3>

<p align="center">
  Point at any view, explain it, move on.<br>
  Android and iOS, any flavour, with no native dependencies.
</p>

<p align="center">
  <a href="https://github.com/hamdiwanis/nativescript-app-tour/actions/workflows/ci.yml"><img src="https://github.com/hamdiwanis/nativescript-app-tour/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI"></a>
  <a href="https://www.npmjs.com/package/nativescript-app-tour"><img src="https://img.shields.io/npm/v/nativescript-app-tour?color=628200" alt="npm"></a>
  <img src="https://img.shields.io/badge/nativescript-8%2B-65adf1" alt="NativeScript 8+">
  <img src="https://img.shields.io/badge/native%20dependencies-0-628200" alt="No native dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-blue" alt="License: Apache 2.0"></a>
</p>

<p align="center">
  <a href="https://hamdiwanis.github.io/nativescript-app-tour/"><b>Documentation</b></a> ·
  <a href="https://hamdiwanis.github.io/nativescript-app-tour/getting-started">Getting started</a> ·
  <a href="https://hamdiwanis.github.io/nativescript-app-tour/project/migration">Upgrading from 4.x</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/hamdiwanis/nativescript-app-tour/master/docs/public/screens/ios-avatar.png" alt="A stop on iOS" width="240">
  &nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/hamdiwanis/nativescript-app-tour/master/docs/public/screens/android-pages.png" alt="A stop on Android, on another page" width="240">
</p>

---

```ts
new AppTour(
  [
    { view: page.getViewById('search'), title: 'Search', description: 'Find anything from here.' },
    { view: page.getViewById('compose'), title: 'Write', description: 'Start a new message.' },
  ],
  { onFinish: () => console.log('done') },
  { buttons: true },
).showOnce('welcome');
```

## Why nativescript-app-tour?

A circle around a button is an afternoon's work. A tour that holds up in a real app is not: views aren't laid out yet or live on another page, text runs under the notch, Android and iOS need two implementations with two sets of bugs, and the tour shows again on every launch.

| | Hand-rolled tour | **nativescript-app-tour** |
|---|---|---|
| Views that aren't laid out yet, or on another page | breaks | **waits, navigates** |
| Text near the notch or a screen edge | runs off screen | **stays in the safe area** |
| Android and iOS | two codebases | **one layout, one state machine** |
| Next / Back / Skip, translated, RTL | – | **`buttons`, `rtl`** |
| Shows once per user | – | **`showOnce()`** |

## Features

- **Tap-target spotlight.** A circle grows around the view, the target pulses, the text sits above or below it. Long targets get a rounded shape that hugs them.
- **Next, Back, Skip.** Optional buttons and a step counter, with translatable labels.
- **Across pages.** `before` hooks navigate, scroll or switch tabs; views can be looked up when their stop comes.
- **Shows once.** Remembers who finished or skipped a tour; `show()` resolves with how it ended.
- **Any target.** NativeScript views, Angular / Vue / Svelte / React refs, native views, or a rectangle (for ActionBar items).
- **Accessible.** Screen reader announcements, reduced motion, Android back button, RTL.
- **No native dependencies.** Drawn with plain Android views and UIKit: no Gradle repository, no CocoaPods, no Swift version clash.

## Installation

```sh
npm install nativescript-app-tour
```

Requires NativeScript 8 or newer.

## Quick start

Give the views an `id`:

```xml
<Label id="search" text="Search mail" />
<Button id="compose" text="+" />
```

Show the tour:

```ts
import { Page } from '@nativescript/core';
import { AppTour } from 'nativescript-app-tour';

export async function startTour(page: Page) {
  const tour = new AppTour(
    [
      { view: page.getViewById('search'), title: 'Search', description: 'Find anything from here.' },
      { view: page.getViewById('compose'), title: 'Write', description: 'Start a new message.', outerCircleColor: '#314a00' },
    ],
    {
      onStep: (i) => console.log('moved past stop', i),
      onCancel: (i) => console.log('skipped at', i),
    },
    { buttons: true },
  );

  const { completed } = await tour.show();
}
```

App-wide defaults are optional: `AppTour.defaults = { outerCircleColor: '#314a00' }`.

## Documentation

| | |
|---|---|
| [Getting started](https://hamdiwanis.github.io/nativescript-app-tour/getting-started) | Install, first tour, events, show once |
| [Guides](https://hamdiwanis.github.io/nativescript-app-tour/guide/targets) | Targets, buttons, styling, tours across pages, show once, events, accessibility and RTL |
| [Reference](https://hamdiwanis.github.io/nativescript-app-tour/reference/app-tour) | `AppTour`, stop options, tour options |
| [Upgrading from 4.x](https://hamdiwanis.github.io/nativescript-app-tour/project/migration) | 4.x code keeps working; the behaviour changes |
| [Demo app](demo) | Every feature, on Android and iOS |

## Contributing

Bug reports, fixes and docs are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md); for security problems, see [SECURITY.md](SECURITY.md). This project follows a [Code of Conduct](CODE_OF_CONDUCT.md).

```sh
npm install
npm test             # unit tests
npm run build        # the package, in dist/nativescript-app-tour
npm run demo:ios     # or demo:android (run npm install in demo/ first)
npm run docs:dev     # docs at http://localhost:5173/nativescript-app-tour/
```

## License

nativescript-app-tour is licensed under the [Apache License 2.0](LICENSE).
