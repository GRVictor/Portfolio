import { clearSpotifyHistory, combineSpotifyHistory, updateSpotifyHistory } from "@/lib/spotify-history";
import { spotifyCredentials, spotifyHistory, spotifyPlayback } from "@/lib/spotify-player";
import { spotifyAccessToken } from "@/lib/spotify-tokens";
import type { SpotifyActivityResponse } from "@/types/spotify";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function send(activity: SpotifyActivityResponse) {
  return Response.json(activity, {
    status: activity.status === "unavailable" ? 503 : 200,
    headers: {
      "Cache-Control": "no-store",
      ...(activity.status === "ready" && { "Netlify-CDN-Cache-Control": "public, s-maxage=20, durable" }),
    },
  });
}

export async function GET() {
  const credentials = spotifyCredentials();
  if (!credentials) return send({ status: "unconfigured" });

  try {
    const { clientId, refreshToken } = credentials;
    const token = await spotifyAccessToken(clientId, refreshToken);
    if (!token) {
      await clearSpotifyHistory(refreshToken);
      return send({ status: "disconnected" });
    }

    const [history, playback] = await Promise.all([
      spotifyHistory(clientId, token).catch(() => null),
      spotifyPlayback(clientId, token).catch(() => null),
    ]);
    const observations = await updateSpotifyHistory(refreshToken, history ?? [], playback?.observation ?? null);
    if (!history && !playback && !observations.length) return send({ status: "unavailable" });

    return send({
      status: "ready",
      nowPlaying: playback?.nowPlaying ?? null,
      playbackAvailable: playback !== null,
      recent: combineSpotifyHistory(history ?? [], observations, playback),
    });
  } catch {
    return send({ status: "unavailable" });
  }
}
