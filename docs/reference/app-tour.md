# AppTour

```ts
import { AppTour } from 'nativescript-app-tour';

const tour = new AppTour(stops, handlers?, options?);
```

| Argument | Type | |
|---|---|---|
| `stops` | [`TourStop[]`](/reference/stop-options) | The stops, in order |
| `handlers` | `TourEvents` | `onShow`, `onStep`, `onFinish`, `onCancel`; see [Events](/guide/events) |
| `options` | [`TourOptions`](/reference/tour-options) | Buttons, RTL, animation, timeout |

## Methods

| Method | Returns | |
|---|---|---|
| `show(index = 0)` | `Promise<TourResult>` | Starts the tour, or jumps to `index` if it's showing. Resolves when it ends |
| `showOnce(id)` | `Promise<TourResult \| null>` | Like `show()`, unless the tour `id` was finished or skipped before (then `null`) |
| `next()` | | Moves past the current stop, as if the target was tapped |
| `back()` | | Goes back one stop |
| `cancel()` | | Ends the tour now; fires `onCancel` |
| `reset()` | | Hides the tour without events, ready to `show()` again |
| `updateStops(stops)` | | Replaces the stops; a showing tour restarts |
| `refresh()` | | Redraws the current stop, e.g. after the layout changed |

## Properties

| Property | Type | |
|---|---|---|
| `defaults` | `Partial<TourStop>` | Defaults for this tour's stops |
| `isShowing` | `boolean` | |
| `currentIndex` | `number` | The stop on screen, `-1` when hidden |
| `stops`, `handlers`, `options` | | As passed to the constructor |

## Static

| Member | |
|---|---|
| `AppTour.defaults` | App-wide stop defaults, for every tour |
| `AppTour.hasSeen(id)` | Was the tour `id` finished or skipped? |
| `AppTour.forget(id)` | Forget it, so `showOnce(id)` shows it again |

## TourResult

```ts
interface TourResult {
  completed: boolean; // went through every stop
  index: number;      // the stop it ended on, -1 if none
}
```
