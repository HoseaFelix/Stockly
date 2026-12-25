import { readFile, writeFile } from 'node:fs/promises';
import { projectFiles } from './cloudinary-inventory.mjs';

const mapping = JSON.parse(await readFile('cloudinary-images.json', 'utf8'));
const report = JSON.parse(await readFile('cloudinary-migration-report.json', 'utf8'));
const verified = new Map(report.successful.map((item) => [item.old, item.url]));
for (const [old, url] of Object.entries(mapping)) {
  if (verified.get(old) !== url || !url.startsWith('https://res.cloudinary.com/')) {
    throw new Error('Mapping contains an unverified or unexpected delivery URL');
  }
}
if (!Object.keys(mapping).length) throw new Error('No verified uploads to apply');

const changed = [];
for (const file of await projectFiles()) {
  if (!/^(?:app|components|data|lib)\//.test(file) || !/\.(?:[cm]?[jt]sx?|css|json)$/.test(file)) continue;
  const original = await readFile(file, 'utf8');
  let updated = original;
  if (file === 'data/catalog.js') {
    if (!updated.includes('import imageMap from')) {
      const oldUnsplash = 'const unsplash = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=82`;';
      const oldImage = 'const image = (file) => `/Stockly images/${file}`;';
      if (!updated.includes(oldUnsplash) || !updated.includes(oldImage)) throw new Error('Catalog helpers changed; review before applying');
      updated = 'import imageMap from "../cloudinary-images.json" with { type: "json" };\n\n' + updated
        .replace(oldUnsplash, 'const resolveImage = (src) => imageMap[src] || src;\nconst unsplash = (id) => resolveImage(`https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=82`);')
        .replace(oldImage, 'const image = (file) => resolveImage(`/Stockly images/${file}`);');
    }
  }
  // Only replace full, quoted literals in source and CSS. Constructed catalog
  // paths are handled by the resolver above.
  for (const [old, url] of Object.entries(mapping)) {
    if (old.startsWith('repo:')) continue;
    for (const quote of ['"', "'", '`']) updated = updated.split(quote + old + quote).join(quote + url + quote);
  }
  if (updated !== original) {
    await writeFile(file, updated);
    changed.push(file);
  }
}
console.log('Updated ' + changed.length + ' files: ' + changed.join(', '));
