---
title: Expo SDK 57 → 58 migration
status: in-progress
created: 2026-12-31
---

# Expo SDK 57 → 58 Migration

**Goal:** Move `apps/mobile` to Expo SDK 58 (React Native 0.88.2, React 19.3.0) before the first store build. The web app moves to React 19.3.0 with it, because the monorepo pins one React version.

**Status:** the code is done and the automated checks pass. The plan stays open until the device checks below are done.

## What changed

- **Versions:** every Expo package, React Native, React and Jest 30. The full list is in the three `package.json` files, and the reasons are in [TECH-VERSIONS.md](../../../TECH-VERSIONS.md).
- **Types:** React Native's strict TypeScript API is now the default. About 60 type errors were fixed in the screens. TECH-VERSIONS.md lists the patterns to use in new code.
- **One bug fixed:** the Comment button on the post screen did not scroll to the comments. It passed a `findNodeHandle` number to `measureLayout`, which React Native ignores. It now passes the scroll view, and a test covers it.
- **Node:** 25.x is no longer accepted. CI and `.nvmrc` stay on 24.

## Checked and not affected

The app uses none of the APIs that React Native 0.87 and 0.88 removed: no deep `react-native/Libraries` imports, `InteractionManager`, `ImageBackground`, `Modal` `animated`, or boolean `keyboardShouldPersistTaps`.

## Checked on an Android emulator

A native release build with R8 on was built locally on 2026-12-31 and run on an Android 16 emulator, signed out. It starts without a crash. The welcome, sign-up and login screens open, the keyboard does not cover the sign-up fields, and a wrong login gets the right error back from staging. Nothing behind the login was checked.

To build locally on Windows, use a clone at a short path such as `C:\n58`, and add this line to the end of the generated `android/app/build.gradle`. Otherwise gesture-handler's native build fails with a `ninja: error: mkdir(...)` message, because its folder paths are too long.

```groovy
android.externalNativeBuild.cmake.buildStagingDirectory = file("C:/n58/x")
```

## Device checks

Expo Go for SDK 58 covers the first group. The second needs a new development or preview build, because the native code changed.

Expo Go:

- [ ] The app starts, and an existing session is still signed in.
- [ ] Post screen: Comment scrolls to the comments. Photos open full screen, pinch to zoom, pan, and swipe between photos. (`react-native-gesture-handler` went from 2 to 3. This screen mixes its older pinch and pan components with its new `ScrollView`. If they fight, try `LegacyScrollView` first.)
- [ ] The status bar text is readable on every tab, and on a public profile (white text on blue).
- [ ] Creating a listing with a missing field scrolls to that field and focuses it.
- [ ] Sign-up and event creation: the keyboard does not cover fields, and the date picker opens.

New build, on both platforms:

- [ ] Google sign-in returns to the app.
- [ ] Location permission and ZIP detection work.
- [ ] Photos upload from the library and the camera.
- [ ] A listing photo opens in the full-screen viewer (Galeria).
- [ ] The app registers for push and receives one.
- [ ] Repeat these on an Android **release** build. R8 now strips unused classes there, and a development build does not show what it broke.

## Follow-ups (out of scope)

- The logo on the mobile welcome screen is broken: "Nepally" wraps onto two lines in a circle sized for "NUSA". It is older than this upgrade.
- Move the post photo viewer off `PanGestureHandler` / `PinchGestureHandler` to the current gesture API.
- `eslint.config.mjs` and `apps/web/eslint.config.mjs` still set `react.version` to `19.2.3`. It changes no lint result today.
- SDK 59 was in beta on 2026-12-31. Decide after launch.
