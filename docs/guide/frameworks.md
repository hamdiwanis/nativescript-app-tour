# Angular, Vue and others

`view` takes a NativeScript view. Every flavour has a way to get one; the plugin also unwraps the usual wrappers for you.

## Plain TypeScript (XML)

```ts
{ view: page.getViewById('search') }
```

## Angular

```html
<Label #search text="Search mail"></Label>
```

```ts
@ViewChild('search') search: ElementRef<Label>;

start() {
  new AppTour([{ view: this.search, title: 'Search' }]).show();
}
```

An `ElementRef` works as is: the plugin reads its `nativeElement`.

## Vue

```html
<Label ref="search" text="Search mail" />
```

```ts
new AppTour([{ view: this.$refs.search, title: 'Search' }]).show();
```

The plugin reads the ref's `nativeView`.

## Svelte and React

Pass what `bind:this` (Svelte) or `ref.current` (React) gives you: the plugin reads its `nativeView`.
