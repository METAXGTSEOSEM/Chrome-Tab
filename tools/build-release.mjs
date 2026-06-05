import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const version = manifest.version;
const releaseRoot = path.join(root, 'dist', `tab-home-v${version}`);

const sharedFiles = [
  'README.md',
  'index.html',
  'app.js',
  'style.css',
  'background.js',
  'manifest.json',
  'icons/icon.svg',
  'icons/icon16.png',
  'icons/icon48.png',
  'icons/icon128.png',
  'assets/ui-1.svg',
  'assets/ui-2.svg',
  'assets/ui-3.svg',
];

if (fs.existsSync(releaseRoot)) {
  throw new Error(`Release folder already exists: ${releaseRoot}`);
}

function copyFileToPackage(file, targetDir) {
  const source = path.join(root, file);
  const target = path.join(targetDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}

function writeJson(file, data) {
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function createPackage(name, transformManifest) {
  const targetDir = path.join(releaseRoot, name);
  fs.mkdirSync(targetDir, { recursive: true });
  for (const file of sharedFiles) {
    if (file === 'manifest.json') continue;
    copyFileToPackage(file, targetDir);
  }
  writeJson(path.join(targetDir, 'manifest.json'), transformManifest({ ...manifest }));
  return targetDir;
}

createPackage('chrome-edge', (data) => data);

createPackage('firefox', (data) => {
  data.permissions = data.permissions.filter((permission) => permission !== 'favicon');
  data.browser_specific_settings = {
    gecko: {
      id: 'tab-home@metaxgtseosem.github.io',
      strict_min_version: '109.0',
    },
  };
  return data;
});

console.log(releaseRoot);
