import { recordSpotifyPlayback } from "../../src/lib/spotify-player";

export default async function spotifyPlaybackSchedule() {
  await recordSpotifyPlayback();
  return new Response(null, { status: 204 });
}
