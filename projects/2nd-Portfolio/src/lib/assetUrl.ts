/*
  What this file does:
  Builds the correct web address for a file inside the "public" folder (images, audio, certificate PDF).

  Why we need it: on GitHub Pages your site lives at https://username.github.io/repo-name/ (not at the root),
  so a plain "/images/me.jpg" would point to the wrong place.
  This helper adds the site's base path in front, so the file is always found.

  Example: assetUrl("images/me.jpg")
*/
export function assetUrl(path: string): string {
  // Full web links (https://...) are already complete, so we return them as they are.
  if (/^(https?:)?\/\//.test(path)) return path;

  // Remove any "/" at the start so we never get a double slash.
  const cleanPath = path.replace(/^\/+/, "");

  // import.meta.env.BASE_URL comes from the "base" setting in vite.config.ts.
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}
