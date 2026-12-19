# Accessibility and RTL

## Screen readers

Each stop is announced when it appears (title, then description), on TalkBack and VoiceOver. On iOS the overlay is modal for VoiceOver, so focus stays in the tour. The circle around the target is a button labelled with the stop's title; activating it moves on, like a tap. With `buttons: true`, **Next**, **Back** and **Skip** are regular buttons.

## Reduced motion

When the device asks for less motion (Android "Remove animations", iOS "Reduce Motion"), stops appear without animation and the target doesn't pulse. Force either way with the `animate` option.

## Android back button

The back button ends the tour (`onCancel`) instead of leaving the page.

## Right to left

Text and buttons follow the device's layout direction. Force it with `rtl`:

```ts
new AppTour(stops, {}, {
  rtl: true,
  buttons: { next: 'التالي', back: 'السابق', skip: 'تخطي', done: 'تم', counter: '{current} من {total}' },
});
```

<img class="at-shot" src="/screens/ios-rtl.png" alt="A stop in Arabic: right-aligned title and description, the counter on the right and the buttons on the left">

## Rotation

The current stop is redrawn when the device rotates.
