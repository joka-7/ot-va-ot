// Is there a newer APK than the installed one? The "Android" workflow releases every signed build
// as `android-1.0.<run number>`, and the same run number is the APK's versionCode.

/**
 * @param {{app: {getInfo(): Promise<{build: string}>}, fetchFn: typeof fetch, repo: string}} deps
 * @returns {Promise<{newer: boolean, version: string, url: string}>} The latest release.
 */
export async function checkForUpdate({ app, fetchFn, repo }) {
  const [{ build }, response] = await Promise.all([app.getInfo(), fetchFn(`https://api.github.com/repos/${repo}/releases/latest`)]);
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const release = await response.json();
  const tag = /^android-(\d+\.\d+\.(\d+))$/.exec(release.tag_name);
  const apk = release.assets?.find((asset) => asset.name.endsWith(".apk"));
  if (!tag || !apk) throw new Error(`Unrecognised release "${release.tag_name}"`);
  return { newer: Number(tag[2]) > Number(build), version: tag[1], url: apk.browser_download_url };
}
