# Brass Lantern Viewer

Static split-shell SOGS viewer for the Brass Lantern compressed bundle.

## Local development

```bash
npm install
npm run dev
```

The Vite dev server serves the repo root (default port **5173**, or the next free port), and `/` redirects to `/3d/`.

Developer tools in the shell (splat position/rotation helpers) are **on by default**. Add `?dev=0` to the URL to hide them.

## Repo structure

- `3d/`: shell app
- `supersplat-viewer/`: renderer app
- `index.html`: root redirect for GitHub Pages and local startup

## Default bundle

The shell defaults to this **meta.json** (same folder as the splat assets):

`https://spaceport-ml-processing-staging.s3.amazonaws.com/compressed/brass-lantern-sfwl-hq-compress-20260407-054616/supersplat_bundle/meta.json`

The iframe loads **`background_skybox.webp` in the same directory** as `meta.json` (see also `background_manifest.json` in that folder).

### Staging bucket

The bucket policy allows public **`GetObject`** on `compressed/*` (see `infra/aws/s3-bucket-policy-public-compressed-prefix.json` for the intended statement). Bundle objects use **SSE-S3 (AES256)** so browsers can read them without SigV4.

**CORS** must allow your dev origin. Apply `infra/aws/s3-cors-spaceport-ml-processing-staging.json` with:

`aws s3api put-bucket-cors --bucket spaceport-ml-processing-staging --cors-configuration file://infra/aws/s3-cors-spaceport-ml-processing-staging.json`

That configuration uses **`AllowedOrigins: ["*"]`** for `GET`/`HEAD` so any localhost port or LAN dev URL works without a Vite proxy.

Direct object URIs (for tools / AWS CLI):

- `s3://spaceport-ml-processing-staging/compressed/brass-lantern-sfwl-hq-compress-20260407-054616/supersplat_bundle/meta.json`
- `s3://spaceport-ml-processing-staging/compressed/brass-lantern-sfwl-hq-compress-20260407-054616/supersplat_bundle/background_skybox.webp`
- `s3://spaceport-ml-processing-staging/compressed/brass-lantern-sfwl-hq-compress-20260407-054616/supersplat_bundle/background_manifest.json`
