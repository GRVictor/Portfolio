import { createHash } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import { getStore } from "@netlify/blobs";

type Authorization = {
  refreshToken: string;
  accessToken?: string;
  expiresAt?: number;
  leaseUntil?: number;
  disconnected?: boolean;
};

class Disconnected extends Error {}

let localAuthorization: Authorization | undefined;
let pendingToken: Promise<string> | undefined;
let cachedAccess: Authorization | undefined;
let rejectedAccess: string | undefined;

export async function spotifyAccessToken(clientId: string, seed: string) {
  try {
    pendingToken ??= getAccessToken(clientId, seed).finally(() => { pendingToken = undefined; });
    return await pendingToken;
  } catch (error) {
    if (error instanceof Disconnected) return null;
    throw error;
  }
}

export function clearSpotifyAccessToken(token: string) {
  rejectedAccess = token;
  cachedAccess = undefined;
  if (localAuthorization) localAuthorization.expiresAt = 0;
}

async function getAccessToken(clientId: string, seed: string) {
  if (usable(cachedAccess)) return cachedAccess.accessToken;

  const id = createHash("sha256").update(seed).digest("hex");
  if (!process.env.SITE_ID) {
    const file = `.env.spotify-${id}`;
    localAuthorization ??= { refreshToken: await readLocalRefreshToken(file, seed) };
    if (localAuthorization.disconnected) throw new Disconnected();
    if (usable(localAuthorization)) return localAuthorization.accessToken;
    localAuthorization = await refresh(clientId, localAuthorization.refreshToken);
    if (!localAuthorization.disconnected && localAuthorization.refreshToken !== seed) {
      await writeFile(`${file}.tmp`, localAuthorization.refreshToken, { mode: 0o600 });
      await rename(`${file}.tmp`, file);
    }
    return remember(localAuthorization);
  }

  // Share refresh state across Netlify instances, including refresh-token rotation.
  const store = getStore({ name: "spotify-authorization", consistency: "strong" });
  const entry = await store.getWithMetadata(id, { type: "json" });
  const current: Authorization = entry?.data ?? { refreshToken: seed };
  if (current.disconnected) throw new Disconnected();
  if (usable(current)) return remember(current);
  if ((current.leaseUntil ?? 0) > Date.now()) throw new Error("Spotify refresh in progress");

  const lease = await store.setJSON(id, { ...current, leaseUntil: Date.now() + 20_000 },
    entry?.etag ? { onlyIfMatch: entry.etag } : { onlyIfNew: true });
  if (!lease.modified || !lease.etag) throw new Error("Spotify refresh in progress");

  let updated: Authorization;
  try {
    updated = await refresh(clientId, current.refreshToken);
  } catch (error) {
    await store.setJSON(id, { ...current, leaseUntil: 0 }, { onlyIfMatch: lease.etag });
    throw error;
  }
  const saved = await store.setJSON(id, updated, { onlyIfMatch: lease.etag });
  if (!saved.modified) throw new Error("Spotify authorization changed during refresh");
  return remember(updated);
}

function usable(auth: Authorization | undefined): auth is Authorization & { accessToken: string } {
  return Boolean(auth?.accessToken && auth.accessToken !== rejectedAccess && (auth.expiresAt ?? 0) > Date.now() + 30_000);
}

function remember(auth: Authorization) {
  if (auth.disconnected) throw new Disconnected();
  if (!auth.accessToken) throw new Error("Spotify token unavailable");
  cachedAccess = auth;
  return auth.accessToken;
}

async function readLocalRefreshToken(file: string, seed: string) {
  try {
    return (await readFile(file, "utf8")).trim() || seed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return seed;
    throw error;
  }
}

async function refresh(clientId: string, refreshToken: string): Promise<Authorization> {
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId,
      refresh_token: refreshToken,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(5_000),
  });
  const result = await response.json();
  if (response.status === 400 && result.error === "invalid_grant") {
    return { refreshToken: "", disconnected: true };
  }
  if (!response.ok || typeof result.access_token !== "string" || !Number.isFinite(result.expires_in)) {
    throw new Error("Spotify token refresh failed");
  }
  return {
    accessToken: result.access_token,
    refreshToken: result.refresh_token || refreshToken,
    expiresAt: Date.now() + result.expires_in * 1000,
  };
}
