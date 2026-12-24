// The page searches a saved copy of the Tanakh with no network (static/offline.js). The app already
// holds that file, so it saves it itself instead of waiting for the visitor to.

/**
 * @param {{ caches: CacheStorage, fetchFn: typeof fetch }} platform
 * @param {{ cache: string, file: string }} where The page's cache name and the file's path.
 * @returns {Promise<void>}
 */
export async function saveBundledText({ caches, fetchFn }, { cache, file }) {
  const response = await fetchFn(file);
  if (!response.ok) throw new Error(`${file} answered ${response.status}`);
  await (await caches.open(cache)).put(file, response);
}
