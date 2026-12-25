import { v2 as cloudinary } from 'cloudinary';
import { createHash } from 'node:crypto';
import { readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';

const required = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error('Missing environment variables: ' + missing.join(', '));
  process.exit(1);
}
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const inventory = JSON.parse(await readFile('cloudinary-inventory.json', 'utf8'));
const only = process.argv[2] === '--only' ? process.argv[3] : null;
if (process.argv[2] && (!only || !inventory.assets.some((asset) => asset.old === only))) {
  throw new Error('Use --only with an exact inventory source');
}
const mapping = only ? JSON.parse(await readFile('cloudinary-images.json', 'utf8')) : {};
const previous = only ? JSON.parse(await readFile('cloudinary-migration-report.json', 'utf8')) : {};
const results = only ? [...previous.successful, ...previous.failed].filter((item) => item.old !== only) : [];
if (only) delete mapping[only];
const pending = only ? inventory.assets.filter((asset) => asset.old === only) : inventory.assets;
const digest = (value) => createHash('sha256').update(value).digest('hex').slice(0, 16);
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const safePart = (part) => part.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '') || 'asset';
const concurrency = Math.max(1, Math.min(5, Number(process.env.CLOUDINARY_CONCURRENCY) || 3));

async function save() {
  const report = {
    generatedAt: new Date().toISOString(),
    successful: results.filter((r) => r.status === 'verified'),
    failed: results.filter((r) => r.status === 'failed'),
    unresolved: [
      ...inventory.unresolved,
      ...results.filter((r) => r.status === 'failed').map((r) => ({
        old: r.old,
        references: inventory.assets.find((asset) => asset.old === r.old)?.references || [],
        reason: r.reason,
      })),
    ],
    referenceSites: inventory.referenceSites,
  };
  // Serialize writes so an interrupted run cannot leave a partial JSON file.
  for (const [file, data] of [['cloudinary-images.json', mapping], ['cloudinary-migration-report.json', report]]) {
    await writeFile(file + '.tmp', JSON.stringify(data, null, 2) + '\n');
    await rename(file + '.tmp', file);
  }
}
async function migrate(asset) {
  const remote = /^https?:\/\//i.test(asset.source);
  const content = remote ? null : await readFile(asset.source);
  const relative = remote ? new URL(asset.source).pathname.split('/').pop() : asset.source;
  const stem = relative.replace(/\.[^.\/]+$/, '');
  const folder = remote ? 'remote' : path.posix.dirname(stem);
  const name = remote ? safePart(stem) : safePart(path.posix.basename(stem));
  const identity = digest(Buffer.concat([Buffer.from(asset.old), Buffer.from('\0'), content || Buffer.alloc(0)]));
  const publicId = ['stockly-migration', ...folder.split('/').map(safePart), name + '-' + identity].join('/');
  let last;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const upload = await cloudinary.uploader.upload(asset.source, {
        resource_type: 'image', public_id: publicId, overwrite: false,
        unique_filename: false, use_filename: false, timeout: 120000,
      });
      if (!upload.secure_url?.startsWith('https://') || upload.public_id !== publicId || !upload.asset_id) {
        throw new Error('Invalid upload response');
      }
      const response = await fetch(upload.secure_url, { signal: AbortSignal.timeout(30000) });
      const type = response.headers.get('content-type') || '';
      await response.body?.cancel();
      if (!response.ok || !type.startsWith('image/')) throw new Error('Delivery verification failed');
      return { old: asset.old, status: 'verified', url: upload.secure_url, publicId, assetId: upload.asset_id };
    } catch (error) {
      last = error;
      const status = error.http_code || error.statusCode || error.status;
      if (status && status < 500 && status !== 429) break;
      if (attempt < 3) await delay(1000 * 2 ** attempt + Math.random() * 300);
    }
  }
  const status = last?.http_code || last?.statusCode || last?.status;
  throw new Error(status ? 'Cloudinary HTTP ' + status : 'Upload or delivery verification failed');
}

// Reverify every asset on reruns. Stable IDs and overwrite:false prevent duplicates.
let cursor = 0;
let writes = Promise.resolve();
await Promise.all(Array.from({ length: concurrency }, async () => {
  while (cursor < pending.length) {
    const asset = pending[cursor++];
    try {
      const result = await migrate(asset);
      mapping[asset.old] = result.url;
      results.push(result);
    } catch (error) {
      results.push({ old: asset.old, status: 'failed', reason: error.message });
    }
    writes = writes.then(save);
    await writes;
    console.log(results.length + '/' + inventory.assets.length + ' processed');
  }
}));
await writes;
console.log(results.filter((r) => r.status === 'verified').length + ' verified; ' +
  results.filter((r) => r.status === 'failed').length + ' failed; ' +
  (inventory.unresolved.length + results.filter((r) => r.status === 'failed').length) + ' unresolved');
if (results.some((r) => r.status === 'failed') || inventory.unresolved.length) process.exitCode = 1;
