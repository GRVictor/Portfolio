import { recordSpotifyPlayback, spotifyCredentials } from "./spotify-player";

const localRuntime = globalThis as typeof globalThis & {
  codeStrokesSpotifyPoll?: ReturnType<typeof setInterval>;
};

export function startLocalSpotifyRecorder() {
  if (!spotifyCredentials() || localRuntime.codeStrokesSpotifyPoll) return;

  let running = false;
  async function poll() {
    if (running) return;
    running = true;
    try {
      await recordSpotifyPlayback();
    } catch {
      // Temporary network failures will be retried on the next poll.
      console.warn("No se pudo consultar la reproducción de Spotify.");
    } finally {
      running = false;
    }
  }

  localRuntime.codeStrokesSpotifyPoll = setInterval(() => void poll(), 15_000);
  localRuntime.codeStrokesSpotifyPoll.unref();
  void poll();
}
