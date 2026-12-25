#!/usr/bin/env node
/**
 * Customizes the generated Capacitor Android project:
 *  1) Applies MacauEdge emerald-gold Spade launcher icons across all mipmap buckets
 *  2) Sets dark #090e1a adaptive icon background & window background (zero white launch flash)
 *  3) Sets Android app versionCode & versionName (from env or version.json) for smooth upgrades
 *  4) Configures optional release keystore signing in android/app/build.gradle if env vars exist
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const ANDROID_RES = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
const APP_GRADLE = path.join(ROOT, 'android', 'app', 'build.gradle');
const MANIFEST_PATH = path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

const ICON_192 = path.join(ROOT, 'icons', 'icon-192.png');
const ICON_512 = path.join(ROOT, 'icons', 'icon-512.png');
const ICON_MASKABLE = path.join(ROOT, 'icons', 'icon-maskable-512.png');

const MIPMAP_TARGETS = [
  { dir: 'mipmap-mdpi', launcher: ICON_192 },
  { dir: 'mipmap-hdpi', launcher: ICON_192 },
  { dir: 'mipmap-xhdpi', launcher: ICON_192 },
  { dir: 'mipmap-xxhdpi', launcher: ICON_512 },
  { dir: 'mipmap-xxxhdpi', launcher: ICON_512 },
];

function ensureFile(p) {
  if (!fs.existsSync(p)) {
    throw new Error(`Required file not found: ${p}`);
  }
}

function applyIcons() {
  ensureFile(ICON_192);
  ensureFile(ICON_512);
  ensureFile(ICON_MASKABLE);

  for (const { dir, launcher } of MIPMAP_TARGETS) {
    const outDir = path.join(ANDROID_RES, dir);
    fs.mkdirSync(outDir, { recursive: true });
    fs.copyFileSync(launcher, path.join(outDir, 'ic_launcher.png'));
    fs.copyFileSync(launcher, path.join(outDir, 'ic_launcher_round.png'));
    fs.copyFileSync(ICON_MASKABLE, path.join(outDir, 'ic_launcher_foreground.png'));
  }

  // Adaptive icon background color -> #090e1a
  const valuesDir = path.join(ANDROID_RES, 'values');
  fs.mkdirSync(valuesDir, { recursive: true });

  const bgXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#090E1A</color>
</resources>
`;
  fs.writeFileSync(path.join(valuesDir, 'ic_launcher_background.xml'), bgXml);

  // Dark theme colors to avoid white flash on cold start
  const colorsPath = path.join(valuesDir, 'colors.xml');
  const darkColorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#090E1A</color>
    <color name="colorPrimaryDark">#090E1A</color>
    <color name="colorAccent">#10B981</color>
</resources>
`;
  fs.writeFileSync(colorsPath, darkColorsXml);

  // Patch styles.xml window background, dark status bar & dark launch splash if present
  const stylesPath = path.join(valuesDir, 'styles.xml');
  if (fs.existsSync(stylesPath)) {
    let styles = fs.readFileSync(stylesPath, 'utf8');
    if (!styles.includes('android:windowBackground') && styles.includes('AppTheme.NoActionBar"')) {
      styles = styles.replace(
        /<style name="AppTheme\.NoActionBar"[^>]*>/,
        (m) =>
          `${m}\n        <item name="android:windowBackground">@color/colorPrimary</item>\n        <item name="android:statusBarColor">@color/colorPrimary</item>\n        <item name="android:navigationBarColor">@color/colorPrimary</item>`,
      );
    }
    // Replace default white Capacitor splash drawable with MacauEdge dark #090E1A background
    styles = styles.replace(
      /<item name="android:background">@drawable\/splash<\/item>/,
      '<item name="android:background">@color/colorPrimary</item>\n        <item name="android:statusBarColor">@color/colorPrimary</item>\n        <item name="android:navigationBarColor">@color/colorPrimary</item>',
    );
    fs.writeFileSync(stylesPath, styles);
  }

  console.log('[apply-android-icons] Applied custom emerald-gold Spade icons & dark #090E1A theme.');
}

function patchGradleVersioningAndSigning() {
  if (!fs.existsSync(APP_GRADLE)) return;

  const versionInfo = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'));
  const versionName = (process.env.ANDROID_VERSION_NAME || versionInfo.version || '1.0.0').trim();
  const parsedCode = Number.parseInt(process.env.ANDROID_VERSION_CODE || '1', 10);
  const versionCode = Number.isFinite(parsedCode) && parsedCode > 0 ? parsedCode : 1;

  let gradle = fs.readFileSync(APP_GRADLE, 'utf8');

  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`);

  // Inject signingConfigs block reading env vars if not already injected
  if (!gradle.includes('MACAUEDGE_SIGNING_CONFIG')) {
    const signingAndBuildTypesRegex = /buildTypes\s*\{\s*release\s*\{/;
    if (!signingAndBuildTypesRegex.test(gradle)) {
      throw new Error('Unexpected android/app/build.gradle structure: buildTypes.release not found');
    }
    const replacement = `// MACAUEDGE_SIGNING_CONFIG
    signingConfigs {
        release {
            if (System.getenv("ANDROID_KEYSTORE_PATH")) {
                storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }
    buildTypes {
        release {
            if (System.getenv("ANDROID_KEYSTORE_PATH")) {
                signingConfig signingConfigs.release
            }`;
    gradle = gradle.replace(signingAndBuildTypesRegex, replacement);
  }

  fs.writeFileSync(APP_GRADLE, gradle);
  console.log(`[apply-android-icons] Patched build.gradle (versionCode=${versionCode}, versionName=${versionName}).`);
}

function ensureInternetPermission() {
  if (!fs.existsSync(MANIFEST_PATH)) return;
  let manifest = fs.readFileSync(MANIFEST_PATH, 'utf8');
  if (!manifest.includes('android.permission.INTERNET')) {
    manifest = manifest.replace(
      '<application',
      '    <uses-permission android:name="android.permission.INTERNET" />\n\n    <application',
    );
  }
  // Allow HTTP cleartext live URL (e.g. IP-based domestic cloud server before HTTPS domain is bound)
  const capConfigPath = path.join(ROOT, 'capacitor.config.json');
  let allowCleartext = (process.env.CAP_LIVE_URL || '').trim().startsWith('http://');
  if (!allowCleartext && fs.existsSync(capConfigPath)) {
    try {
      const capCfg = JSON.parse(fs.readFileSync(capConfigPath, 'utf8'));
      allowCleartext = Boolean(capCfg?.server?.cleartext);
    } catch {
      // ignore
    }
  }
  if (allowCleartext && !manifest.includes('android:usesCleartextTraffic')) {
    manifest = manifest.replace(
      '<application',
      '<application\n        android:usesCleartextTraffic="true"',
    );
  }
  fs.writeFileSync(MANIFEST_PATH, manifest);
}

function main() {
  if (!fs.existsSync(ANDROID_RES)) {
    throw new Error('android/ project not found. Run `npx cap add android` first.');
  }
  applyIcons();
  patchGradleVersioningAndSigning();
  ensureInternetPermission();
}

main();
