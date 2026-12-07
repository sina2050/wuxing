# Wuxing

English, mobile-first solar BaZi (Four Pillars) reader and classical poem anthology. Charts, notes, and settings stay on the device. Nothing you type is sent to a server.

Built with Grok.

Live app: [https://sage-star-jade-meadow.grok.me](https://sage-star-jade-meadow.grok.me)

For entertainment and education only. Not fortune-telling, medical, or financial advice.

## Features

- Today: current pillars, the year’s element, poem of the day, and personal daily advice when a chart named You is saved
- People: solar charts from birth date, time, and city (true local solar time, Li Chun year)
- Favourable-days calendar for a saved chart, with notes for travel, contracts, moving, projects, meetings, and romance
- Compatibility of two saved people, with a score, strengths, challenges, and a poem
- Theory, feng shui notes, and a body/health reading tied to the chart
- Poem library, with share cards and a print view
- Light and dark themes, and a text-size setting
- Android app (`com.sina2050.wuxing`) that wraps the same UI offline, with a bottom AdMob banner and Google’s UMP consent form

## Tech stack

- Web: TanStack Start, React 19, Vite, Tailwind CSS v4, Zustand (local storage)
- Android: WebView wrapper, Google Mobile Ads, User Messaging Platform
- Package `com.sina2050.wuxing`, versionName 1.0.1 (versionCode 2)

## Run the web app locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080).

```bash
npm run typecheck
npm test
npm run build
```

## Android

The wrapper lives in [`android/`](android). It loads the web UI from `android/app/src/main/assets`. Debug builds use Google’s test ad units. Release builds use this app’s AdMob app id and banner unit.

Signing passwords are not in the repo. Copy [`android/keystore/keystore.properties.example`](android/keystore/keystore.properties.example) to `android/keystore/keystore.properties`, or export:

- `WUXING_STORE_PASSWORD`
- `WUXING_KEY_PASSWORD`
- `WUXING_KEY_ALIAS`

Place your upload keystore at the `storeFile` path (default `android/keystore/wuxing-upload.jks`). That file is gitignored.

You need JDK 17, Android SDK 36, and Android Gradle Plugin 8.13.2. From `android/`:

```bash
gradle :app:assembleDebug
```

Release bundles need the keystore properties above:

```bash
gradle :app:bundleRelease
```

## License

[MIT](LICENSE)
