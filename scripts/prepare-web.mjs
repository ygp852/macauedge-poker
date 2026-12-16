#!/usr/bin/env node
/**
 * Prepare static web bundle into `www/` for:
 *  1) GitHub Pages deployment
 *  2) Capacitor Android APK builds (both Offline APK and Auto-Update Live-URL APK)
 *
 * Environment variables:
 *  - CAP_LIVE_URL      : If non-empty (e.g. "https://user.github.io/macauedge/"), configures
 *                        Capacitor `server.url` for the zero-reinstall Auto-Update APK.
 *  - CAP_MODE          : "offline" | "live" (auto-detected from CAP_LIVE_URL if omitted)
 *  - GITHUB_REPOSITORY : Optional "owner/repo" for in-app Release update checks in Offline APK
 *  - APP_VERSION_TAG   : Optional build/release tag (defaults to version.json version)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const WWW_DIR = path.join(ROOT, 'www');

const FILES_TO_COPY = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'version.json',
];

const DIRS_TO_COPY = ['css', 'js', 'icons'];

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function normalizeUrl(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`Invalid CAP_LIVE_URL protocol: ${parsed.protocol}`);
  }
  return parsed.toString();
}

function main() {
  const rawLiveUrl = process.env.CAP_LIVE_URL || '';
  const liveUrl = normalizeUrl(rawLiveUrl);
  const mode = process.env.CAP_MODE || (liveUrl ? 'live' : 'offline');
  const githubRepo = (process.env.GITHUB_REPOSITORY || '').trim();

  // 1. Clean & rebuild www/
  fs.rmSync(WWW_DIR, { recursive: true, force: true });
  fs.mkdirSync(WWW_DIR, { recursive: true });

  for (const relFile of FILES_TO_COPY) {
    const src = path.join(ROOT, relFile);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing required file: ${relFile}`);
    }
    fs.copyFileSync(src, path.join(WWW_DIR, relFile));
  }

  for (const relDir of DIRS_TO_COPY) {
    const src = path.join(ROOT, relDir);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing required directory: ${relDir}`);
    }
    copyDirRecursive(src, path.join(WWW_DIR, relDir));
  }

  // Ensure GitHub Pages does not run Jekyll
  fs.writeFileSync(path.join(WWW_DIR, '.nojekyll'), '');

  // 2. Write build-meta.json (read by js/app.js for version badge & offline APK update checks)
  const versionInfo = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'),
  );
  const buildMeta = {
    version: versionInfo.version || '1.0.0',
    releaseTag: process.env.APP_VERSION_TAG || `v${versionInfo.version || '1.0.0'}`,
    updatedAt: versionInfo.updatedAt || new Date().toISOString().slice(0, 10),
    mode,
    liveUrl,
    githubRepo,
    builtAt: new Date().toISOString(),
  };
  fs.writeFileSync(
    path.join(WWW_DIR, 'build-meta.json'),
    `${JSON.stringify(buildMeta, null, 2)}\n`,
  );

  // 3. Optionally sync capacitor.config.json server block when requested or CAP_LIVE_URL is set
  const capConfigPath = path.join(ROOT, 'capacitor.config.json');
  if (fs.existsSync(capConfigPath) && (liveUrl || process.env.CAP_MODE === 'offline')) {
    const capCfg = JSON.parse(fs.readFileSync(capConfigPath, 'utf8'));
    capCfg.server = {
      androidScheme: 'https',
    };
    if (liveUrl) {
      const parsed = new URL(liveUrl);
      capCfg.server.url = liveUrl;
      capCfg.server.cleartext = parsed.protocol === 'http:';
      capCfg.server.allowNavigation = [parsed.hostname];
    }
    fs.writeFileSync(capConfigPath, `${JSON.stringify(capCfg, null, 2)}\n`);
  }

  console.log(
    `[prepare-web] Built www/ cleanly (mode=${mode}, version=${buildMeta.version}${
      liveUrl ? `, liveUrl=${liveUrl}` : ''
    })`,
  );
}

main();
