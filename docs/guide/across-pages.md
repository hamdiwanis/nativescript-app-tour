# Tours across pages

A stop's `before` hook runs before it's shown: navigate, scroll, switch tabs, open a drawer. The tour waits for a returned promise, then waits for the view to be laid out. Pair it with a function for `view`, so the view is looked up on the new page.

```ts
import { Frame } from '@nativescript/core';

/** Navigates and resolves once the new page is shown. */
function navigate(moduleName: string) {
  return new Promise<void>((resolve) => {
    const frame = Frame.topmost();
    const done = () => {
      frame.off(Frame.navigatedToEvent, done);
      resolve();
    };
    frame.on(Frame.navigatedToEvent, done);
    frame.navigate(moduleName);
  });
}

new AppTour(
  [
    { view: page.getViewById('stats-tab'), title: 'Stats', description: 'Next we open the Stats page.' },
    {
      before: () => navigate('stats/stats-page'),
      view: () => Frame.topmost().currentPage.getViewById('chart'),
      title: 'Your week',
      description: 'This stop lives on another page.',
    },
  ],
  {},
  { buttons: true },
).show();
```

If `before` throws, the error is logged and the stop is still shown. If the view isn't ready within `targetTimeout` (3 s by default), the stop is skipped.

**Back** goes to the previous stop but doesn't run its `before` again in reverse: if stops live on different pages, give the earlier stop a `before` that navigates back, or hide **Back** by leaving `buttons` off.

## Scrolling

To point at a view further down a `ScrollView`, scroll in `before`:

```ts
{
  before: () => scrollView.scrollToVerticalOffset(target.getLocationRelativeTo(scrollView.content).y - 100, false),
  view: target,
}
```
