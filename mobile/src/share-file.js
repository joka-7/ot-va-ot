// A WebView can't download a file, so the app writes it and hands it to Android's share sheet.

/**
 * @param {{filesystem: object, share: object}} plugins Capacitor's Filesystem and Share.
 * @param {string} name File name; its extension tells Android what the file is.
 * @param {string} text The file's content.
 */
export async function shareFile({ filesystem, share }, name, text) {
  const { uri } = await filesystem.writeFile({ path: name, data: text, directory: "CACHE", encoding: "utf8" });
  try {
    await share.share({ files: [uri] });
  } catch (err) {
    if (err.message !== "Share canceled") throw err;
  }
}
