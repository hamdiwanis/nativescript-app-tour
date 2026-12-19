# Targets

A stop's `view` can be:

| Value | Example |
|---|---|
| A NativeScript view | `page.getViewById('search')` |
| A framework ref | Angular `ElementRef`, Vue ref ([details](/guide/frameworks)) |
| A native view | an `android.view.View` or a `UIView` |
| A rectangle on screen, in DIPs | `{ x: 16, y: 48, width: 40, height: 40 }` |
| A function returning any of these | `() => Frame.topmost().currentPage.getViewById('chart')` |

## Views that aren't on screen yet

The tour waits until a view is loaded and has a size, up to `targetTimeout` (3 s by default), then skips the stop with a console warning. Use a function to look the view up when the stop comes, for views on another page or created later; see [Tours across pages](/guide/across-pages).

## The shape around the target

Square-ish targets get a circle. Long ones, like a search bar or a card, get a rounded rectangle that hugs them, so a full-width view doesn't get a circle the size of the screen. Set `innerCircleRadius` for a fixed circle, as in 1.x.

The target is drawn on top of that shape from a snapshot, so it stays visible.

## ActionBar items and tabs

`ActionItem` and `TabViewItem` aren't views. Pass the native view, or a rectangle:

```ts
// Anywhere: a rectangle, in DIPs from the top-left of the screen
const view = { x: Screen.mainScreen.widthDIPs - 56, y: 44, width: 48, height: 48 };

// Android: a child of the toolbar. Which child depends on your ActionBar.
const toolbar = page.actionBar.nativeView as android.view.ViewGroup;
const view = toolbar.getChildAt(toolbar.getChildCount() - 1);
```

## Modals

Stops on views inside a modal page show on top of the modal: the overlay goes into the target's own window.
