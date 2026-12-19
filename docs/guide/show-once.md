# Show once

Onboarding tours should show once per install. `showOnce(id)` shows the tour unless the user already finished or skipped the tour with that id, and remembers it afterwards:

```ts
const result = await tour.showOnce('welcome');
if (result === null) {
  // seen before, nothing was shown
}
```

Both finishing and skipping count as seen. The flag lives in `ApplicationSettings`, under `nativescript-app-tour:<id>`.

```ts
AppTour.hasSeen('welcome'); // true / false
AppTour.forget('welcome');  // show it again next time
```

Bump the id (`'welcome-v2'`) when the tour changes enough that everyone should see it again.
