# Android application

The Android app is a lightweight native shell for the public portfolio at
`https://aliabdallazx.github.io/My-Portfolio-with-html-css/`. It includes a
branded native launch screen, Android back navigation, external-link handling,
and the same responsive portfolio experience as the PWA. An internet
connection is required to load the portfolio.

Build a debug APK from this directory with:

```sh
./gradlew assembleDebug
```

The output is `app/build/outputs/apk/debug/app-debug.apk`. For a distributable
release, sign the release APK with a private signing key that you control.
