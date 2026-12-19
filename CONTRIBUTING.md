# Contributing to nativescript-app-tour

Thanks for your interest in nativescript-app-tour. Bug reports, fixes, tests and documentation are all welcome.

## Reporting bugs

Open an [issue](https://github.com/hamdiwanis/nativescript-app-tour/issues/new/choose) with:

1. what you expected, and what happened instead (a screenshot helps),
2. your `nativescript-app-tour` and `@nativescript/core` versions, and the platform, OS version and device,
3. the smallest stops array and layout that show the problem.

Security problems: please don't open a public issue. See [SECURITY.md](https://github.com/hamdiwanis/nativescript-app-tour/blob/master/SECURITY.md).

## Development setup

You need Node.js 22.22 or newer and git. To run the demo app you also need the [NativeScript environment](https://docs.nativescript.org/setup/) for Android and/or iOS.

```sh
git clone https://github.com/hamdiwanis/nativescript-app-tour
cd nativescript-app-tour
npm install
npm run build              # the package, in dist/nativescript-app-tour
cd demo && npm install && cd ..
npm run demo:ios           # or demo:android
```

| Folder | What's in it |
|---|---|
| `src/core` | Layout, options and the tour's state machine. Plain TypeScript, no NativeScript imports, unit tested. |
| `src/index.android.ts`, `src/index.ios.ts` | Drawing the overlay with native views. |
| `demo` | A NativeScript app that uses every feature. It installs the built package from `dist`. |
| `docs` | The documentation site. |

## Running tests

```sh
npm test           # unit tests (Vitest)
npm run typecheck  # both platforms against @nativescript/types
npm run build
```

The native drawing can't run in Node: check changes to `index.android.ts` / `index.ios.ts` in the demo app, on both platforms if you can.

## Documentation

The site in `docs/` is built with [VitePress](https://vitepress.dev):

```sh
cd docs
npm ci
npm run dev     # live preview at http://localhost:5173/nativescript-app-tour/
npm run build   # what CI publishes
```

Pages are plain Markdown. The home page's animations live in `docs/.vitepress/theme`.

## Pull requests

- Keep each pull request to one change, and describe what it fixes and how you checked it.
- Add or extend a test in `tests/` for anything in `src/core`.
- Keep the plugin free of runtime and native dependencies beyond `@nativescript/core`.
- Public API changes need a line in `CHANGELOG.md` and an update to the docs.

## Code of conduct

This project follows the [Code of Conduct](https://github.com/hamdiwanis/nativescript-app-tour/blob/master/CODE_OF_CONDUCT.md).

## License

By contributing, you agree that your contributions are licensed under the [Apache License 2.0](https://github.com/hamdiwanis/nativescript-app-tour/blob/master/LICENSE).

## Releasing

1. Bump `version` in `src/package.json` and add the entry to `CHANGELOG.md`.
2. Merge to `master`.
3. Create a GitHub release tagged `v<version>` (for example `v5.1.0`).

The `release` workflow then tests, builds and publishes to npm through trusted publishing: no npm token is stored anywhere, and npm adds a provenance statement. Versions with a pre-release suffix (`5.1.0-rc.1`) go to the `next` tag.
