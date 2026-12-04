const profileId = "12169094240";

export const spotifyProfile = `https://open.spotify.com/user/${profileId}`;

export function spotifyActivity(width: number) {
  const params = new URLSearchParams({
    user: profileId,
    count: "5",
    width: String(width),
    theme: "transparent",
    text_color: "edf1f3",
    artist_color: "bac7d8",
    meta_color: "bac7d8",
    accent_color: "c7e85b",
    header: "0",
    profile: "off",
    now_playing: "1",
  });
  return `https://spotify-recently-played.jeffreyca.workers.dev/svg?${params}`;
}
