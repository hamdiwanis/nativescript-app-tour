# Styling

Every stop can set its own colours and sizes. All options are optional.

```ts
{
  view: page.getViewById('compose'),
  title: 'Write',
  description: 'Start a new message.',
  outerCircleColor: '#c8ff7a',
  outerCircleOpacity: 1,
  titleTextColor: '#002a10',
  descriptionTextColor: '#006427',
  innerCircleColor: '#4fb406',
  rippleColor: '#006427',
}
```

<img class="at-shot" src="/screens/ios-classic.png" alt="A stop with a light green outer circle, dark text and a green ring around the target">

Colours are any colour NativeScript understands: `#rgb`, `#rrggbb`, `#aarrggbb`, `rgb()`, names. The full list is in [Stop options](/reference/stop-options).

## Defaults

Set options once instead of on every stop. Three layers, each overriding the next:

```ts
// 1. App-wide, for every tour (e.g. in app.ts)
AppTour.defaults = { outerCircleColor: '#006427', titleTextSize: 22 };

// 2. For one tour
const tour = new AppTour(stops);
tour.defaults = { dismissable: true };

// 3. On the stop itself
{ view, title: 'Write', outerCircleColor: 'black' }
```

## Sizes

- `titleTextSize`, `descriptionTextSize`: sp on Android, points on iOS.
- `innerCircleRadius`: fixed radius around the target. Unset (0), it fits the target.
- `outerCircleRadius`: fixed radius of the big circle. Unset (0), it fits the text.

The text block is at most 360 DIPs wide and stays inside the safe area (status bar, notch, navigation bar).
