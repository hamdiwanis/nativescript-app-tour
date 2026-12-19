# Buttons and translations

By default a stop has no buttons, as in 1.x: the user taps the target to move on. Turn them on with the `buttons` option:

```ts
new AppTour(stops, {}, { buttons: true });
```

Each stop then shows a counter (**2 of 5**), **Skip**, **Back** (from the second stop) and **Next**, which reads **Done** on the last stop. Tapping the target still works.

## Translations

Pass an object to change any label. `{current}` and `{total}` fill in the counter; an empty `counter` hides it.

```ts
new AppTour(stops, {}, {
  buttons: { next: 'Weiter', back: 'Zurück', skip: 'Überspringen', done: 'Fertig', counter: '{current} von {total}' },
});
```

Right-to-left languages are laid out mirrored: see [Accessibility and RTL](/guide/accessibility).

## Colours

The **Next** button uses `innerCircleColor` for its background and `outerCircleColor` for its text; the other buttons and the counter use `descriptionTextColor`. See [Styling](/guide/styling).
