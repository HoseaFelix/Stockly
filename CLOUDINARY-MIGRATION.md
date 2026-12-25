# Cloudinary image migration

The inventory includes repository image files, catalog-generated image sources and literal remote image URLs. Dynamic OpenStreetMap tiles remain with the map provider. Repository-only images are uploaded for completeness and retain their original files.

## Run

Use Node.js 24 and install dependencies with `npm ci`. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in the process environment or the ignored `.env` or `.env.local` file. Do not commit credentials.

1. Review `cloudinary-inventory.json`. To regenerate it before migration, run `npm run images:inventory`. After applying the migration, keep the original inventory for reruns.
2. Run `npm run images:upload`. The SDK uploads up to three files concurrently, retries transient failures and verifies each delivery URL. Set `CLOUDINARY_CONCURRENCY` to a value from 1 to 5 to adjust concurrency.
3. Review `cloudinary-migration-report.json` and `cloudinary-images.json`. Failed uploads and unresolved references remain unchanged.
4. Run `npm run images:apply` to update references using verified URLs only. Catalog lookups use the generated mapping. Then run `npm run build` and `npm run lint`.

Public IDs include a deterministic fingerprint, and uploads use `overwrite: false`. Repeating the upload with unchanged inputs reuses the same IDs. Changing a local file creates a new ID. Remote URL identities are based on the URL, so changed content at an unchanged URL requires a deliberate new source identity.

To retry one inventory source, pass `-- --only "OLD_SOURCE"` to `npm run images:upload`. The Next.js file-convention favicon remains in the repository and is managed by Next.js.
