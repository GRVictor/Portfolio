import { createHash } from "node:crypto";
import { readFile, rename, unlink, writeFile } from "node:fs/promises";
import { getStore } from "@netlify/blobs";
import type { SpotifyRecentTrack, SpotifyTrack } from "../types/spotify";

export type OfficialPlay = Extract<SpotifyRecentTrack, { source: "history" }>;
export type Playback = { track: SpotifyTrack; startedAt: number; observedAt: number; expectedEndAt?: number };

type PlaybackHistory = { authorization: string; observations: Playback[] };

const observationLifetime = 48 * 60 * 60_000;
const timingTolerance = 30_000;
const historyKey = "recent-playback";
const localFile = ".env.spotify-playback.json";
const localRuntime = globalThis as typeof globalThis & {
  codeStrokesSpotifyHistoryWrite?: Promise<unknown>;
};

export async function updateSpotifyHistory(
  authorizationSeed: string,
  history: OfficialPlay[],
  playback: Playback | null,
  now = Date.now(),
) {
  const authorization = createHash("sha256").update(authorizationSeed).digest("hex");

  if (!process.env.SITE_ID) {
    return withLocalHistory(async current => {
      const next = update(current, authorization, history, playback, now);
      if (current !== next && (current || next.observations.length)) await writeLocalHistory(next);
      return next.observations;
    });
  }

  const store = getStore({ name: "spotify-playback", consistency: "strong" });
  for (let attempt = 0; attempt < 3; attempt++) {
    const entry = await store.getWithMetadata(historyKey, { type: "json" });
    const current: PlaybackHistory | undefined = entry?.data;
    const next = update(current, authorization, history, playback, now);
    if (current === next || (!current && !next.observations.length)) return next.observations;

    const saved = await store.setJSON(historyKey, next,
      entry?.etag ? { onlyIfMatch: entry.etag } : { onlyIfNew: true });
    if (saved.modified) return next.observations;
  }
  throw new Error("Spotify playback history changed concurrently");
}

export async function clearSpotifyHistory(authorizationSeed: string) {
  const authorization = createHash("sha256").update(authorizationSeed).digest("hex");
  if (!process.env.SITE_ID) {
    await withLocalHistory(async current => {
      if (current?.authorization === authorization) await unlink(localFile);
    });
    return;
  }

  const store = getStore({ name: "spotify-playback", consistency: "strong" });
  const entry = await store.getWithMetadata(historyKey, { type: "json" });
  if (entry?.etag && entry.data?.authorization === authorization && entry.data.observations.length) {
    await store.setJSON(historyKey, { authorization, observations: [] }, { onlyIfMatch: entry.etag });
  }
}

function withLocalHistory<T>(operation: (current: PlaybackHistory | undefined) => Promise<T>) {
  const currentWrite = localRuntime.codeStrokesSpotifyHistoryWrite ?? Promise.resolve();
  const next = currentWrite.catch(() => undefined).then(async () => {
    let current: PlaybackHistory | undefined;
    try {
      current = JSON.parse(await readFile(localFile, "utf8")) as PlaybackHistory;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    return operation(current);
  });
  localRuntime.codeStrokesSpotifyHistoryWrite = next;
  return next;
}

async function writeLocalHistory(history: PlaybackHistory) {
  const temporary = localFile + ".tmp";
  await writeFile(temporary, JSON.stringify(history), { mode: 0o600 });
  await rename(temporary, localFile);
}

function confirms(official: OfficialPlay, observation: Playback) {
  const playedAt = Date.parse(official.playedAt);
  return official.id === observation.track.id &&
    playedAt >= observation.startedAt - timingTolerance &&
    playedAt <= (observation.expectedEndAt ?? observation.observedAt) + timingTolerance;
}

function update(
  current: PlaybackHistory | undefined,
  authorization: string,
  official: OfficialPlay[],
  playback: Playback | null,
  now: number,
): PlaybackHistory {
  const previous = current?.authorization === authorization ? current.observations : [];
  const observations = previous.filter(play =>
    now - play.observedAt < observationLifetime && !official.some(row => confirms(row, play)));

  if (playback && !official.some(row => confirms(row, playback)) && !observations.some(play =>
    play.track.id === playback.track.id && Math.abs(play.startedAt - playback.startedAt) <= timingTolerance)) {
    observations.push(playback);
    observations.sort((a, b) => b.startedAt - a.startedAt);
  }

  if (current?.authorization === authorization && observations.length === previous.length &&
      observations.every((play, index) => play === previous[index])) return current;

  // One slot for the current track plus five completed playback observations.
  return { authorization, observations: observations.slice(0, 6) };
}

export function combineSpotifyHistory(
  history: OfficialPlay[],
  observations: Playback[],
  playing: { nowPlaying: SpotifyTrack | null; startedAt: number | null } | null,
) {
  const active = observations.find(play => playing?.startedAt != null && play.track.id === playing.nowPlaying?.id &&
    Math.abs(play.startedAt - playing.startedAt) <= timingTolerance);
  const detected = observations.filter(play => play !== active && !history.some(row => confirms(row, play))).map(play => ({
    time: play.startedAt,
    track: {
      ...play.track,
      source: "playback" as const,
      observedAt: new Date(play.observedAt).toISOString(),
    },
  }));

  return [...detected, ...history.map(track => ({ track, time: Date.parse(track.playedAt) }))]
    .sort((a, b) => b.time - a.time)
    .slice(0, 5)
    .map(entry => entry.track) satisfies SpotifyRecentTrack[];
}
