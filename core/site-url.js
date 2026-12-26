// Stable app-relative URLs, even when a caller moves into a production bundle.
// The build deliberately leaves this small module at core/site-url.js.
export function siteUrl(path) {
  return new URL(path, new URL('../', import.meta.url)).href;
}
