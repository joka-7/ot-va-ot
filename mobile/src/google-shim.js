// static/drive-sync.js signs in through Google's browser script, which Google refuses inside a
// WebView. This offers the same calls on top of Android's own sign-in, so that file (shared with
// two other apps) stays as it is.

/**
 * @param {{requestToken(o: {interactive: boolean}): Promise<object | null>, signOut(): Promise<void>}} auth
 * @returns {object} What the page reads as `window.google`.
 */
export function googleShim(auth) {
  return {
    accounts: {
      oauth2: {
        initTokenClient: ({ callback, error_callback }) => ({
          requestAccessToken: () => {
            auth.requestToken({ interactive: true }).then(
              (token) => callback(token ?? { error: "access_denied" }),
              (err) => error_callback({ type: err.message }),
            );
          },
        }),
        revoke: () => {
          auth.signOut().catch((err) => console.warn("Google sign-out failed", err));
        },
      },
    },
  };
}
