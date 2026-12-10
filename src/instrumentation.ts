export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && !process.env.SITE_ID) {
    const { startLocalSpotifyRecorder } = await import("./lib/spotify-local-recorder");
    startLocalSpotifyRecorder();
  }
}
