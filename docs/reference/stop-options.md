# Stop options

`TourStop`. Only `view` is required. Style options can also be set in `tour.defaults` or `AppTour.defaults` ([Styling](/guide/styling)).

| Option | Type | Default | |
|---|---|---|---|
| `view` | view, ref, native view, rect, or a function returning one | | What to point at; see [Targets](/guide/targets) |
| `title` | `string` | `''` | |
| `description` | `string` | `''` | |
| `before` | `() => void \| Promise<void>` | | Runs before the stop is shown; see [Tours across pages](/guide/across-pages) |
| `titleTextSize` | `number` | `24` | sp / pt |
| `titleTextColor` | `string` | `#ffffff` | |
| `descriptionTextSize` | `number` | `16` | sp / pt |
| `descriptionTextColor` | `string` | `#c8ff7a` | Also the counter and text buttons |
| `outerCircleColor` | `string` | `#037a33` | The big circle; also the Next button's text |
| `outerCircleOpacity` | `number` | `0.96` | 0 to 1 |
| `outerCircleRadius` | `number` | `0` (fit) | DIPs |
| `innerCircleColor` | `string` | `#ffffff` | The shape around the target; also the Next button |
| `innerCircleRadius` | `number` | `0` (fit) | DIPs. Set it for a fixed circle |
| `rippleColor` | `string` | `#ffffff` | The pulse around the target, both platforms |
| `dismissable` | `boolean` | `false` | A tap outside the big circle ends the tour |
