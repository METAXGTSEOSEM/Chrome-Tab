import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { values: options } = parseArgs({
  options: { zip: { type: 'boolean' }, tag: { type: 'string' } },
});
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const version = manifest.version;
const validVersion = typeof version === 'string' && /^(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){2}$/.test(version)
  && version.trim() === version
  && version.split('.').every(part => Number(part) <= 65535)
  && version !== '0.0.0';
if (!validVersion) throw new Error(`Invalid manifest version: ${JSON.stringify(version)} (expected MAJOR.MINOR.PATCH)`);
const tag = `v${version}`;
if (options.tag !== undefined && options.tag !== tag) {
  throw new Error(`Release tag ${options.tag} does not match manifest version ${version}; expected ${tag}`);
}
if (options.zip || options.tag !== undefined) {
  const notesFile = `RELEASE_NOTES_${tag}.md`;
  const notes = fs.readFileSync(path.join(root, notesFile), 'utf8').trim().split(/\r?\n/);
  if (notes[0] !== `# tab-home ${tag}` || !notes.slice(1).some(line => line.trim())) {
    throw new Error(`${notesFile} must start with "# tab-home ${tag}" and contain release notes`);
  }
}
const releaseName = `tab-home-${tag}`;
const releaseRoot = path.join(root, 'dist', releaseName);

const sharedFiles = [
  'index.html',
  'app.js',
  'scripts/i18n-settings.js',
  'scripts/tabs.js',
  'scripts/favorites.js',
  'scripts/ui-helpers.js',
  'scripts/categories-config.js',
  'scripts/icon-cache.js',
  'scripts/dashboard.js',
  'scripts/workspaces.js',
  'scripts/quick-launch.js',
  'style.css',
  'background.js',
  'icons/icon16.png',
  'icons/icon48.png',
  'icons/icon128.png',
  'icons/quick-launch/SOURCES.md',
  ...fs.readdirSync(path.join(root, 'icons/quick-launch'))
    .filter(file => /^[a-z0-9]+\.png$/.test(file))
    .sort()
    .map(file => `icons/quick-launch/${file}`),
];

function copyFileToPackage(file, targetDir) {
  const source = path.join(root, file);
  const target = path.join(targetDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}

function writeJson(file, data) {
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function createPackage(buildRoot, name, packageManifest) {
  const targetDir = path.join(buildRoot, name);
  fs.mkdirSync(targetDir, { recursive: true });
  for (const file of sharedFiles) copyFileToPackage(file, targetDir);
  writeJson(path.join(targetDir, 'manifest.json'), packageManifest);
  return targetDir;
}

const firefoxManifest = {
  ...manifest,
  permissions: manifest.permissions.filter((permission) => permission !== 'favicon'),
  browser_specific_settings: {
    gecko: {
      id: 'tab-home@metaxgtseosem.github.io',
      strict_min_version: '109.0',
    },
  },
};
const packages = [['chrome-edge', manifest], ['firefox', firefoxManifest]];
const archiveFiles = ['manifest.json', ...sharedFiles];
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scriptPaths = [...page.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)]
  .map(match => match[1]);
for (const file of scriptPaths) {
  if (file !== 'config.local.js') {
    assert.ok(sharedFiles.includes(file), `Script referenced by index.html is not packaged: ${file}`);
  }
}

function verifyArchive(archivePath, packageManifest) {
  const list = execFileSync('unzip', ['-Z1', archivePath], { encoding: 'utf8' }).trimEnd().split('\n');
  assert.deepEqual(list.sort(), [...archiveFiles].sort(), `Unexpected entries in ${archivePath}`);
  const readEntry = (file) => execFileSync('unzip', ['-p', archivePath, file]);
  const archivedManifest = JSON.parse(readEntry('manifest.json').toString('utf8'));
  assert.equal(archivedManifest.version, version, `Unexpected version in ${archivePath}`);
  assert.deepEqual(archivedManifest, packageManifest, `Unexpected manifest in ${archivePath}`);
  for (const file of sharedFiles) {
    assert.deepEqual(readEntry(file), fs.readFileSync(path.join(root, file)), `${file} differs from source in ${archivePath}`);
  }
  const entryPoints = [
    archivedManifest.chrome_url_overrides?.newtab,
    archivedManifest.background?.service_worker,
    ...Object.values(archivedManifest.icons ?? {}),
    ...Object.values(archivedManifest.action?.default_icon ?? {}),
  ];
  for (const file of entryPoints) {
    assert.ok(archiveFiles.includes(file), `Missing manifest entry point ${file} in ${archivePath}`);
  }
}

if (options.zip) {
  for (const file of sharedFiles.filter(file => file.endsWith('.js'))) {
    execFileSync(process.execPath, ['--check', path.join(root, file)], { stdio: 'inherit' });
  }
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'tab-home-release-'));
  const archiveRoot = path.join(root, 'dist', 'release');
  try {
    const archives = [];
    for (const [name, packageManifest] of packages) {
      const targetDir = createPackage(staging, name, packageManifest);
      const filename = `${releaseName}-${name}.zip`;
      const archivePath = path.join(staging, filename);
      execFileSync('zip', ['-q', '-X', archivePath, ...archiveFiles], { cwd: targetDir });
      verifyArchive(archivePath, packageManifest);
      archives.push(filename);
    }
    fs.mkdirSync(archiveRoot, { recursive: true });
    for (const filename of archives) {
      const output = path.join(archiveRoot, filename);
      fs.copyFileSync(path.join(staging, filename), output);
      console.log(output);
    }
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
} else {
  if (fs.existsSync(releaseRoot)) throw new Error(`Release folder already exists: ${releaseRoot}`);
  for (const [name, packageManifest] of packages) createPackage(releaseRoot, name, packageManifest);
  console.log(releaseRoot);
}
