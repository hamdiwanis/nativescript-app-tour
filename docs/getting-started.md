# Getting started

nativescript-app-tour points at one view at a time: a circle grows around it, with a title and a short description, and the user taps the view (or **Next**) to move on. It works the same on Android and iOS, in plain TypeScript, Angular, Vue, Svelte or React apps.

## Install

```sh
npm install nativescript-app-tour
```

It needs NativeScript 8 or newer (`@nativescript/core` 8+). There are no native dependencies: no Gradle repository, no CocoaPods, nothing to link.

## Your first tour

Give the views you want to point at an `id`:

```xml [main-page.xml]
<Label id="search" text="Search mail" />
<Button id="compose" text="+" />
```

Then list the stops and show the tour:

```ts [main-page.ts]
import { Page } from '@nativescript/core';
import { AppTour } from 'nativescript-app-tour';

export function startTour(page: Page) {
  const tour = new AppTour(
    [
      { view: page.getViewById('search'), title: 'Search', description: 'Find any message from here.' },
      { view: page.getViewById('compose'), title: 'Write', description: 'Start a new message.' },
    ],
    {},                   // events, see below
    { buttons: true },    // Next / Back / Skip and "1 of 2"
  );
  tour.show();
}
```

<img class="at-shot" src="/screens/ios-avatar.png" alt="A stop on iOS: a green circle around the account avatar, with a title, a description, a step counter and Skip, Back and Next buttons">

## Ending and events

`show()` returns a promise that resolves when the tour ends:

```ts
const { completed, index } = await tour.show();
```

`completed` is true when the user went through every stop, false when they skipped. To react to each stop, pass handlers:

```ts
new AppTour(stops, {
  onShow: (i) => analytics.track('tour_stop', { i }),
  onFinish: () => console.log('done'),
  onCancel: (i) => console.log('skipped at', i),
});
```

## Show it once

```ts
await tour.showOnce('welcome'); // resolves to null if the user already saw it
```

## Next

- [Targets](/guide/targets): views, framework refs, ActionBar items, rectangles.
- [Buttons and translations](/guide/buttons)
- [Styling](/guide/styling): colours, sizes and app-wide defaults.
- [Tours across pages](/guide/across-pages)
