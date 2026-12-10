export type SpotifyTrack = {
  id: string;
  title: string;
  artist: string;
  albumArt: string | null;
  songUrl: string;
};

export type SpotifyRecentTrack = SpotifyTrack & (
  | { source: "history"; playedAt: string }
  | { source: "playback"; observedAt: string }
);

export type SpotifyActivityResponse =
  | {
      status: "ready";
      nowPlaying: SpotifyTrack | null;
      recent: SpotifyRecentTrack[];
      playbackAvailable: boolean;
    }
  | { status: "unconfigured" | "disconnected" | "unavailable" };
