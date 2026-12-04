const profileId = "12169094240";

export const spotifyProfile = `https://open.spotify.com/user/${profileId}`;

export function spotifyActivity(width: number, light: boolean) {
  const params = new URLSearchParams({
    user: profileId,
    count: "5",
    width: String(width),
    theme: "transparent",
    text_color: light ? "18222d" : "edf1f3",
    artist_color: light ? "445369" : "bac7d8",
    meta_color: light ? "445369" : "bac7d8",
    accent_color: light ? "465f0a" : "c7e85b",
    header: "0",
    profile: "off",
    now_playing: "1",
  });
  return `https://spotify-recently-played.jeffreyca.workers.dev/svg?${params}`;
}
