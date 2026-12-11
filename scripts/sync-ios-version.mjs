#!/usr/bin/env node
// Copies the app version from package.json into the iOS Xcode project so the
// App Store build, the Play Store build and the login screen all agree.
//
//   node scripts/sync-ios-version.mjs                 # build number = git commit count
//   node scripts/sync-ios-version.mjs --build 42      # explicit build number
//
// MARKETING_VERSION      <- package.json "version"   (CFBundleShortVersionString)
// CURRENT_PROJECT_VERSION <- build number             (CFBundleVersion, must grow for each TestFlight upload)
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pbxproj = join(root, 'ios/App/App.xcodeproj/project.pbxproj');

const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
if (!/^\d+(\.\d+){0,2}$/.test(version)) {
  throw new Error(`package.json version "${version}" is not a valid iOS version (use 1, 1.2 or 1.2.3)`);
}

const buildArg = process.argv.indexOf('--build');
let build = buildArg !== -1 ? process.argv[buildArg + 1] : undefined;
if (!build) {
  try {
    build = execSync('git rev-list --count HEAD', { cwd: root }).toString().trim();
  } catch {
    build = '1';
  }
}
if (!/^\d+$/.test(build)) throw new Error(`Build number "${build}" must be an integer`);

const before = readFileSync(pbxproj, 'utf8');
const after = before
  .replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`)
  .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${build};`);
writeFileSync(pbxproj, after);
console.log(`iOS version set to ${version} (build ${build})`);
