# Android app (Trusted Web Activity)

The Android app is the deployed site, `https://ot-va-ot.vercel.app`, opened full screen by
Chrome inside a thin Android package: a Trusted Web Activity (TWA). Nothing in `static/`
changes for it, every deploy reaches the app at once, and Google sign-in for Drive sync works
as it does in Chrome, which an embedded WebView would refuse.

What the site already provides: `static/manifest.json` (name, `id`, RTL, theme colours, regular
and maskable icons), a service worker, and HTTPS. What is still missing is the Digital Asset
Links file that proves the app and the site belong together; without it the app shows Chrome's
address bar at the top. It can only be written once the app's signing key exists, below.

## Build the package

[Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) turns the manifest into an Android
project. It needs Node.js; on first run it offers to download a JDK and the Android SDK itself.

```bash
npm install -g @bubblewrap/cli
mkdir ot-va-ot-android && cd ot-va-ot-android
bubblewrap init --manifest https://ot-va-ot.vercel.app/manifest.json
bubblewrap build
```

`init` asks for an application ID (the package name, permanent once published, e.g.
`app.vercel.otvaot`) and creates a signing key (`android.keystore`). Keep that keystore and its
passwords outside the repository and backed up: every update must be signed with it.
`build` writes `app-release-bundle.aab` (for Google Play) and `app-release-signed.apk` (to
install directly on a phone).

## Link the app and the site

1. Read the key's SHA-256 fingerprint:

   ```bash
   keytool -list -v -keystore android.keystore -alias android
   ```

2. If the app goes to Google Play with Play App Signing, Google re-signs it with its own key.
   Copy that key's SHA-256 too, from Play Console > the app > Test and release > App integrity.

3. Create `static/.well-known/assetlinks.json` with the package name and every fingerprint,
   then deploy:

   ```json
   [
     {
       "relation": ["delegate_permission/common.handle_all_urls"],
       "target": {
         "namespace": "android_app",
         "package_name": "app.vercel.otvaot",
         "sha256_cert_fingerprints": ["AA:BB:...:FF"]
       }
     }
   ]
   ```

4. Check it: `https://ot-va-ot.vercel.app/.well-known/assetlinks.json` must answer with that
   JSON, and Google's
   [Statement List tester](https://developers.google.com/digital-asset-links/tools/generator)
   must confirm the link. Installed again, the app opens with no address bar.

## Publishing

Google Play needs a developer account (a one-time registration fee), a store listing with
screenshots, and the privacy page the site already has (`/privacy.html`). Sefaria's texts that
the app shows are credited in the app; keep it free and ad-free, since some of them are
licensed for non-commercial use only.
