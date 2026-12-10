"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { AudioLines, ExternalLink, Music2 } from "lucide-react";
import { spotifyActivity, spotifyProfile } from "@/data/spotify-activity";
import type { SpotifyActivityResponse, SpotifyTrack } from "@/types/spotify";
import styles from "./frequency-tuner.module.css";

const dateFormat = new Intl.DateTimeFormat("es-MX", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function SpotifyTunerActivity() {
  const [activity, setActivity] = useState<SpotifyActivityResponse | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function load() {
      try {
        const response = await fetch("/api/spotify/activity", { signal: controller.signal });
        const data: SpotifyActivityResponse = response.ok
          ? await response.json()
          : { status: "unavailable" };
        if (controller.signal.aborted) return;
        setActivity(data);
        if (data.status === "ready") {
          timer = setTimeout(loadWhenVisible, 30_000);
        }
      } catch {
        if (!controller.signal.aborted) setActivity({ status: "unavailable" });
      }
    }

    function loadWhenVisible() {
      if (document.hidden) timer = setTimeout(loadWhenVisible, 30_000);
      else void load();
    }

    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [attempt]);

  return (
    <>
      {!activity && <p className={styles.help} role="status">Consultando Spotify…</p>}
      {activity?.status === "unconfigured" && <TemporaryWidget />}
      {activity?.status === "disconnected" && (
        <p className={styles.help} role="status">La cuenta de Spotify necesita volver a conectarse.</p>
      )}
      {activity?.status === "unavailable" && (
        <>
          <p className={styles.help} role="status">No se pudo actualizar la actividad de Spotify.</p>
          <button type="button" className={styles.skip} onClick={() => {
            setActivity(null);
            setAttempt(value => value + 1);
          }}>Volver a intentar</button>
        </>
      )}
      {activity?.status === "ready" && (
        <div className={styles.trackCard}>
          <div className={styles.nowPlaying}>
            <p className={styles.trackLabel}><AudioLines size={16} aria-hidden="true" /> En reproducción</p>
            {activity.nowPlaying
              ? <TrackLink track={activity.nowPlaying} />
              : <p className={styles.help}>{activity.playbackAvailable ? "Sin reproducción activa" : "Reproducción actual no disponible"}</p>}
          </div>
          <h5 className={styles.trackLabel}>Últimas canciones</h5>
          {activity.recent.length > 0
            ? <ol className={styles.trackList}>
                {activity.recent.map((track, index) => (
                  <li key={`${track.id}-${track.source === "history" ? track.playedAt : track.observedAt}-${index}`}>
                    <TrackLink track={track} playedAt={track.source === "history" ? track.playedAt : undefined} observed={track.source === "playback"} />
                  </li>
                ))}
              </ol>
            : <p className={styles.help}>Spotify aún no reporta canciones recientes.</p>}
        </div>
      )}
      <div className={styles.activityLinks}>
        <a href={spotifyProfile} target="_blank" rel="noreferrer">Ver perfil en Spotify <ExternalLink size={14} aria-hidden="true" /></a>
      </div>
      {activity?.status === "ready" && <p className={styles.spotifyCredit}>Mini app desarrollada por Victor García.</p>}
    </>
  );
}

function TrackLink({ track, playedAt, observed }: { track: SpotifyTrack; playedAt?: string; observed?: boolean }) {
  return (
    <a className={styles.trackLink} href={track.songUrl} target="_blank" rel="noreferrer">
      {track.albumArt
        ? /* eslint-disable-next-line @next/next/no-img-element */
          <img className={styles.albumArt} src={track.albumArt} alt="" width={44} height={44} loading="lazy" />
        : <span className={styles.albumArt}><Music2 size={17} aria-hidden="true" /></span>}
      <span className={styles.trackText}>
        <strong>{track.title}</strong>
        <span>{track.artist}</span>
      </span>
      {observed && <span className={styles.observed}>Detectada en reproducción</span>}
      {playedAt && <time dateTime={playedAt}>{dateFormat.format(new Date(playedAt))}</time>}
      <ExternalLink size={15} aria-hidden="true" />
    </a>
  );
}

function TemporaryWidget() {
  const { resolvedTheme } = useTheme();
  return <WidgetImage key={resolvedTheme} light={resolvedTheme === "light"} />;
}

function WidgetImage({ light }: { light: boolean }) {
  const [unavailable, setUnavailable] = useState(false);

  if (unavailable) return <p className={styles.help} role="status">La actividad de Spotify no está disponible en este momento.</p>;

  return (
    <picture className={styles.activity}>
      <source media="(max-width: 560px)" srcSet={spotifyActivity(320, light)} />
      <img src={spotifyActivity(600, light)} alt="Actividad de Victor García en Spotify" referrerPolicy="no-referrer" onError={() => setUnavailable(true)} />
    </picture>
  );
}
