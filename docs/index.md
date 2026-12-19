---
layout: home

hero:
  name: nativescript-app-tour
  text: Spotlight tours for NativeScript
  tagline: Point at any view, explain it, move on. Android and iOS, any flavour, with no native dependencies.
  actions:
    - theme: brand
      text: Get started
      link: /getting-started
    - theme: alt
      text: Upgrading from 4.x
      link: /project/migration
    - theme: alt
      text: GitHub
      link: https://github.com/hamdiwanis/nativescript-app-tour

features:
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>'
    title: Tap-target spotlight
    details: A circle grows around the view, the text sits beside it, and the target pulses until it's tapped.
    link: /guide/targets
    linkText: Targets
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="10" rx="5"/><path d="M14 12h3M15.5 10.5 17 12l-1.5 1.5"/></svg>'
    title: Next, Back, Skip
    details: Optional buttons and a step counter, in any language and either direction.
    link: /guide/buttons
    linkText: Buttons
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 000-6H9a3 3 0 010-6h6.5"/></svg>'
    title: Across pages
    details: Navigate, scroll or open a tab before a stop, and point at views that don't exist yet.
    link: /guide/across-pages
    linkText: Tours across pages
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.2l2.7 2.7L16.2 9.4"/></svg>'
    title: Shows once
    details: Remembers who finished or skipped a tour, and tells you how it ended.
    link: /guide/show-once
    linkText: Show once
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>'
    title: One API, two platforms
    details: The same layout, events and options on Android and iOS, in TypeScript, Angular, Vue, Svelte or React.
    link: /guide/frameworks
    linkText: Frameworks
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/></svg>'
    title: No native dependencies
    details: Drawn with plain Android views and UIKit. No Gradle repository, no CocoaPods, nothing to link.
---

<div class="at-home">

## See it in action

<p class="at-lead">Each stop grows a circle around its view. Users tap the view or Next to move on, and every move is an event you can track.</p>

<TourDemo />

## Up and running in a minute

<p class="at-lead">One package, nothing to configure, no native build step.</p>

<div class="at-steps">
<div class="at-step">
<span class="n">1</span>

### Install

```sh
npm install nativescript-app-tour
```

</div>
<div class="at-step">
<span class="n">2</span>

### Name the views

```xml
<Label id="search" text="Search mail" />
```

</div>
<div class="at-step">
<span class="n">3</span>

### Show the tour

```ts
new AppTour([
  { view: page.getViewById('search'), title: 'Search', description: 'Find anything from here.' },
]).showOnce('welcome');
```

</div>
</div>

## From the demo app

<p class="at-lead">Screenshots from the demo app in the repository, on iOS.</p>

<div class="at-shots">
<figure><img src="/screens/ios-search.png" alt="A stop around a full-width search bar, with Skip and Next buttons"><figcaption>Long targets get a rounded shape</figcaption></figure>
<figure><img src="/screens/ios-compose.png" alt="A stop around a floating button at the bottom right, text above it"><figcaption>Text goes where there's room</figcaption></figure>
<figure><img src="/screens/ios-classic.png" alt="A stop with a light green circle and dark text"><figcaption>Every colour and size per stop</figcaption></figure>
<figure><img src="/screens/ios-rtl.png" alt="A stop in Arabic, laid out right to left"><figcaption>Translated and right to left</figcaption></figure>
</div>

## Why not build it yourself?

<p class="at-lead">A circle around a button is an afternoon. A tour that holds up in a real app is not.</p>

<div class="at-compare">
<div>

### A hand-rolled tour

- Breaks when the view isn't laid out yet, or lives on another page
- Text runs under the notch or off screen
- Different code, and different bugs, on Android and iOS
- Shows again on every launch

</div>
<div class="hot">

### nativescript-app-tour

- Waits for views, navigates pages, runs async hooks
- Stays inside the safe area and flips above or below the target
- One layout and one state machine, unit tested, on both platforms
- Remembers who has seen it

</div>
</div>

<div class="at-callout">

::: tip Upgrading from 4.x?
Your 4.x code keeps working. The [upgrade guide](/project/migration) lists the few behaviour changes, and how to keep the old look.
:::

</div>

</div>
