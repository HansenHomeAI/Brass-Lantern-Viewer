# Brass Lantern Viewer

Static split-shell SOGS viewer for the Brass Lantern compressed bundle.

## Local development

```bash
npm install
npm run dev
```

The Vite dev server serves the repo root (default port **5173**, or the next free port), and `/` redirects to `/3d/`.

Developer tools in the shell (splat position/rotation helpers) are **off by default**. Add `?dev=1` to the URL to show them.

## Repo structure

- `3d/`: shell app
- `supersplat-viewer/`: renderer app
- `index.html`: root redirect for GitHub Pages and local startup

## Default bundle

The shell defaults to this **meta.json** (same folder as the splat assets):

`https://spaceport-ml-processing-staging.s3.amazonaws.com/compressed/brass-lantern-sfwl-hq-compress-20260407-054616/supersplat_bundle/meta.json`

The iframe loads **`background_skybox.webp` in the same directory** as `meta.json` (see also `background_manifest.json` in that folder).

### Staging bucket

The bucket policy allows public **`GetObject`** on `compressed/*`. Bundle objects use **SSE-S3 (AES256)** so browsers can read them without SigV4. **CORS** on the bucket allows browser `fetch` from local dev (any port) and production sites.

Direct object URIs (for tools / AWS CLI):

- `s3://spaceport-ml-processing-staging/compressed/brass-lantern-sfwl-hq-compress-20260407-054616/supersplat_bundle/meta.json`
- `s3://spaceport-ml-processing-staging/compressed/brass-lantern-sfwl-hq-compress-20260407-054616/supersplat_bundle/background_skybox.webp`
- `s3://spaceport-ml-processing-staging/compressed/brass-lantern-sfwl-hq-compress-20260407-054616/supersplat_bundle/background_manifest.json`
