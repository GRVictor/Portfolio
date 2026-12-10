import { getStore } from "@netlify/blobs";
import { clearSpotifyAccessToken, spotifyAccessToken } from "./spotify-tokens";
import { clearSpotifyHistory, updateSpotifyHistory } from "./spotify-history";
import type { OfficialPlay, Playback } from "./spotify-history";
import type { SpotifyTrack } from "../types/spotify";

type Track = {
  id?: string;
  name?: string;
  duration_ms?: number;
  artists?: { name: string }[];
  album?: { images?: { url: string }[] };
  external_urls?: { spotify?: string };
};

type RecentItem = { track?: Track; played_at?: string };
type PlayerEndpoint = "currently-playing" | "recently-played";
const localCooldown: Partial<Record<PlayerEndpoint, number>> = {};

function trackInfo(track?: Track | null): SpotifyTrack | null {
  if (!track?.id || !track.name || !track.external_urls?.spotify?.startsWith("https://open.spotify.com/")) return null;
  const art = track.album?.images?.find(image => image.url.startsWith("https://i.scdn.co/"));
  return {
    id: track.id,
    title: track.name,
    artist: track.artists?.map(artist => artist.name).join(", ") || "Artista desconocido",
    albumArt: art?.url ?? null,
    songUrl: track.external_urls.spotify,
  };
}

export function spotifyCredentials() {
  const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_REFRESH_TOKEN: refreshToken } = process.env;
  return clientId && refreshToken ? { clientId, refreshToken } : null;
}

async function player(endpoint: PlayerEndpoint, clientId: string, token: string) {
  const cooldown = getCooldownStore(clientId, endpoint);
  if (await cooldown.read() > Date.now()) return null;

  const params = endpoint === "recently-played" ? "?limit=5" : "";
  const response = await fetch(`https://api.spotify.com/v1/me/player/${endpoint}${params}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(5_000),
    cache: "no-store",
  });
  if (response.status === 401) clearSpotifyAccessToken(token);
  if (response.status === 429) {
    const body = await response.json().catch(() => null);
    const limited = body?.error?.reason === "QUOTA_EXCEEDED";
    const seconds = Number(response.headers.get("Retry-After"));
    await cooldown.write(Date.now() + (seconds > 0 ? seconds * 1000 : limited ? 86_400_000 : 60_000));
  }
  return response.ok ? response : null;
}

function getCooldownStore(clientId: string, endpoint: PlayerEndpoint) {
  const store = process.env.SITE_ID
    ? getStore({ name: "spotify-playback", consistency: "strong" })
    : null;
  const key = `retry-${clientId}-${endpoint}`;
  return {
    async read() {
      return store ? Number(await store.get(key)) || 0 : localCooldown[endpoint] ?? 0;
    },
    async write(until: number) {
      localCooldown[endpoint] = Math.max(localCooldown[endpoint] ?? 0, until);
      if (store) await store.set(key, String(until));
    },
  };
}

export async function spotifyHistory(clientId: string, token: string): Promise<OfficialPlay[] | null> {
  const response = await player("recently-played", clientId, token);
  if (!response) return null;

  const { items } = await response.json() as { items: RecentItem[] };
  return items.flatMap(item => {
    const track = trackInfo(item.track);
    return track && item.played_at && Number.isFinite(Date.parse(item.played_at))
      ? [{ ...track, source: "history" as const, playedAt: item.played_at }]
      : [];
  });
}

export async function spotifyPlayback(clientId: string, token: string) {
  const response = await player("currently-playing", clientId, token);
  if (!response) return null;

  const current = response.status === 204 ? null : await response.json();
  const nowPlaying = current?.is_playing && current.currently_playing_type !== "episode" ? trackInfo(current.item) : null;
  const observedAt = Date.now();
  const progress = current?.progress_ms;
  const duration = current?.item?.duration_ms;
  const durationMs = typeof duration === "number" && Number.isFinite(duration) && duration > 0 ? duration : null;
  const startedAt = typeof progress === "number" && Number.isFinite(progress) && progress >= 0 ? observedAt - progress : null;
  const enoughPlayback = Math.min(30_000, durationMs === null ? 30_000 : durationMs / 2);
  const observation: Playback | null = nowPlaying && startedAt !== null &&
    observedAt - startedAt >= enoughPlayback
    ? { track: nowPlaying, startedAt, observedAt, expectedEndAt: durationMs === null ? undefined : startedAt + durationMs }
    : null;

  return { nowPlaying, startedAt, observation };
}

export async function recordSpotifyPlayback() {
  const credentials = spotifyCredentials();
  if (!credentials) return;
  const { clientId, refreshToken } = credentials;
  const token = await spotifyAccessToken(clientId, refreshToken);
  if (!token) {
    await clearSpotifyHistory(refreshToken);
    return;
  }
  const playing = await spotifyPlayback(clientId, token);
  await updateSpotifyHistory(refreshToken, [], playing?.observation ?? null);
}
