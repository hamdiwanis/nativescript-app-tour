# Tour options

`TourOptions`, the third constructor argument.

| Option | Type | Default | |
|---|---|---|---|
| `buttons` | `boolean \| Partial<TourButtonLabels>` | `false` | Next / Back / Skip and a counter; an object translates them ([Buttons](/guide/buttons)) |
| `rtl` | `boolean` | device | Right-to-left layout |
| `animate` | `boolean` | on, off with reduced motion | Entry animation and pulse |
| `targetTimeout` | `number` | `3000` | ms to wait for a stop's view before skipping it |

## TourButtonLabels

| Label | Default |
|---|---|
| `next` | `Next` |
| `back` | `Back` |
| `skip` | `Skip` |
| `done` | `Done` |
| `counter` | `{current} of {total}` (empty hides it) |
