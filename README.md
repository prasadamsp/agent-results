# App Name Placeholder

A small play app for Klasse 1 Deutsch and Mathematik in Hessen. The child plays. Parents get an English card for each game.

The store name and Android package id are placeholders in `src/app-identity.ts` (`App Name Placeholder`, `app.placeholder.hessen`). Change them there before any Play Console app is created. A Google Play package name cannot be changed later.

The picture path on `/` opens seven games:

- `/play/anlaut` — first sound (Anlaut)
- `/play/silben` — speaking beats (Silben)
- `/play/lesen` — first words, then a short sentence
- `/play/wie-viele` — how many, from 1 to 20
- `/play/zahlenhaus` — split a number into two parts
- `/play/rechnen` — plus and minus, answers from 0 to 20
- `/play/formen` — shapes and where the ball is

Parent pages live under `/parents`, including `/parents/about` for the Hessen sources and the gaps in them, and `/parents/privacy` for the privacy policy. Progress stays in the browser. No account, and no child’s name in the saved data.

```bash
npm install
npm run dev
```

The speaking voice is the device’s German voice (`de-DE`). In the browser that is the Web Speech API. In the Android app it is the device text-to-speech engine. Pictures and chimes still work if that voice is missing.

## Android

The Android project is a Capacitor wrap. It declares no Internet permission.

```bash
npm install
npm run android:debug
```

The debug APK is `android/app/build/outputs/apk/debug/app-debug.apk`.

A release app bundle needs your own upload key. Copy `android/keystore.properties.example` to `android/keystore.properties`, create the keystore described there, and do not commit either file. Then:

```bash
npm run android:bundle
```

The bundle is `android/app/build/outputs/bundle/release/app-release.aab`.

Curriculum text follows the 2011 Kerncurricula for Deutsch and Mathematik (Primarstufe) from the Hessisches Kultusministerium, plus the matching Leitfäden where a card says so.
