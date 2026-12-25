import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const imageExtension = /\.(?:png|jpe?g|webp|gif|svg|avif|heic|ico)$/i;
const ignored = new Set(['.git', '.next', 'node_modules', '.vercel', 'coverage']);
const posix = (value) => value.split(path.sep).join('/');

export async function projectFiles(directory = '.') {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (ignored.has(entry.name) || entry.name.startsWith('.env')) continue;
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await projectFiles(filename));
    else if (entry.isFile()) result.push(posix(filename));
  }
  return result;
}

export async function inventory() {
  const files = await projectFiles();
  const assets = new Map();
  const unresolved = [];
  const referenceSites = [];
  function add(key, source, reference) {
    if (!assets.has(key)) assets.set(key, { old: key, source, references: [] });
    const refs = assets.get(key).references;
    if (reference && !refs.includes(reference)) refs.push(reference);
  }
  for (const file of files.filter((f) => imageExtension.test(f))) {
    const key = file.startsWith('public/') ? `/${file.slice(7)}` : `repo:${file}`;
    add(key, file);
  }
  for (const file of files.filter((f) => /\.(?:[cm]?[jt]sx?|css|json|ya?ml|md|html)$/i.test(f) && !/^(?:package-lock\.json|cloudinary-(?:images|inventory|migration-report)\.json|scripts\/cloudinary-.*\.mjs)$/.test(f))) {
    const content = await readFile(file, 'utf8');
    if (/\.(?:[cm]?[jt]sx?|css)$/i.test(file) && !file.startsWith('scripts/cloudinary-')) {
      content.split(/\r?\n/).forEach((line, index) => {
        if (/next\/image|<Image\b|<img\b|backgroundImage|background-image|url\(|\.image\b|\.banner\b|\b(?:variant|unsplash)\(|\b(?:image|banner|icons)\s*:/i.test(line)) {
          referenceSites.push({ file, line: index + 1 });
        }
      });
    }
    for (const match of content.matchAll(/https?:\/\/[^\s"'`)<>{}\\]+/g)) {
      const url = match[0];
      if (url.endsWith('$') || url.includes('${')) continue;
      if (/^https:\/\/(?:images\.unsplash\.com\/|raw\.githubusercontent\.com\/)/i.test(url) || imageExtension.test(url.split(/[?#]/)[0]) && /^https?:\/\//i.test(url)) add(url, url, file);
    }
    for (const match of content.matchAll(/["'`](\/[^"'`\n]+\.(?:png|jpe?g|webp|gif|svg|avif|heic|ico))["'`]/gi)) {
      const key = match[1];
      if (assets.has(key)) add(key, assets.get(key).source, file);
      else if (!file.endsWith('.md')) unresolved.push({ old: key, reference: file, reason: 'Local image not found in public' });
    }
  }
  // Catalog helpers construct image paths and Unsplash URLs at runtime.
  const { marketGoods, stores } = await import('../data/catalog.js');
  function recordCatalog(value) {
    if (typeof value === 'string') {
      if (/^https:\/\/images\.unsplash\.com\//.test(value)) add(value, value, 'data/catalog.js');
      else if (value.startsWith('/Stockly images/')) {
        if (assets.has(value)) add(value, assets.get(value).source, 'data/catalog.js');
        else unresolved.push({ old: value, reference: 'data/catalog.js', reason: 'Local image not found in public' });
      }
    } else if (value && typeof value === 'object') Object.values(value).forEach(recordCatalog);
  }
  recordCatalog([marketGoods, stores]);
  return { assets: [...assets.values()].sort((a, b) => a.old.localeCompare(b.old)), unresolved, referenceSites };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await inventory();
  await writeFile('cloudinary-inventory.json', JSON.stringify(result, null, 2) + '\n');
  console.log(`${result.assets.length} assets, ${result.unresolved.length} unresolved references`);
}
