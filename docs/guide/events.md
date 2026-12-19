# Events and results

## The promise

`show()` and `showOnce()` resolve when the tour ends:

```ts
const { completed, index } = await tour.show();
```

| Field | Meaning |
|---|---|
| `completed` | `true` if the user went through every stop |
| `index` | The stop it ended on; `-1` if none was shown |

## Handlers

The second constructor argument takes callbacks, all optional:

| Handler | When |
|---|---|
| `onShow(index)` | A stop is on screen |
| `onStep(index)` | The user moved past a stop: tapped the target or **Next**. Fires for the last stop too |
| `onFinish()` | The user went through every stop |
| `onCancel(index)` | The tour ended early: **Skip**, a tap outside a `dismissable` stop, the Android back button, or `cancel()` |

The 1.x name `finish` still works as an alias of `onFinish`.

## Controlling the tour

```ts
tour.next();      // as if the target was tapped
tour.back();
tour.cancel();    // ends now, fires onCancel
tour.show(2);     // start at, or jump to, stop 2
tour.reset();     // hide without events, ready to show again
tour.isShowing;   // boolean
tour.currentIndex; // -1 when hidden
```
