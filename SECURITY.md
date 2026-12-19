# Security policy

## Supported versions

Security fixes go into the latest release.

| Version | Supported |
|---|---|
| 5.x | :white_check_mark: |
| 4.x and older | :x: |

## Scope

nativescript-app-tour runs inside your NativeScript app and draws native views over it. Issues of interest include, for example:

- a tour reading or writing `ApplicationSettings` keys outside its `nativescript-app-tour:` prefix,
- the overlay letting taps through to views it covers in a way that bypasses your app's own checks,
- anything that lets tour content run code.

Text you pass to a stop is your app's content: the plugin shows it as plain text.

## Reporting a vulnerability

Please report privately through GitHub's [private vulnerability reporting](https://github.com/hamdiwanis/nativescript-app-tour/security/advisories/new), not a public issue. Include the version, platform and steps to reproduce.

You can expect an acknowledgement within a week. Once a fix is ready, it's released and the advisory is published, crediting you unless you prefer otherwise.
