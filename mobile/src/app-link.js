// A tapped link to the website opens the app; this takes the page it asked for.

/**
 * @param {string} url The link that opened the app.
 * @param {string} host The website's host.
 * @returns {string | null} Its path, query and hash, or null when it is not the website's.
 */
export function pageFor(url, host) {
  const link = new URL(url);
  return link.protocol === "https:" && link.host === host ? link.pathname + link.search + link.hash : null;
}
