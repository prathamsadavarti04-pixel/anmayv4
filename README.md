# Anmay Defence website

## Files
- `index.html`: page structure and metadata.
- `assets/css/styles.css`: site styles and responsive rules.
- `assets/js/main.js`: page routing and interactions (loaded with `defer`).
- `assets/img/*.avif`: preferred image format for supported browsers.
- `assets/img/*.webp`: fallback image format.

## Image delivery
Images use AVIF-first `<picture>` sources with WebP fallbacks. Existing `width`, `height`, `alt`, `loading="lazy"`, and `decoding="async"` attributes are retained on each image. Keep both formats when replacing an image.

## Local preview
Serve this folder with a local web server and open `index.html`; do not rely on `file://` URLs for testing.
