"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { ArrowUpRight, Music2 } from "lucide-react";
import { spotifyActivity, spotifyProfile } from "@/data/spotify-activity";
import type { SpotifyActivityResponse, SpotifyTrack } from "@/types/spotify";
import { BrandMark } from "./brand-mark";
import styles from "./frequency-tuner.module.css";

const dateFormat = new Intl.DateTimeFormat("es-MX", {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  hourCycle: "h23",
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
            <p className={styles.trackLabel}>
              <span className={styles.equalizer} data-live={!!activity.nowPlaying} aria-hidden="true">
                {[45, 80, 100, 55, 85].map((height, i) => (
                  <i key={i} style={{ animationDelay: `-${i * .17}s`, height: `${height}%` }} />
                ))}
              </span>
              {activity.nowPlaying ? "En reproducción" : activity.playbackAvailable ? "En pausa" : "Sin señal"}
            </p>
            {activity.nowPlaying ? <TrackLink track={activity.nowPlaying} featured /> : (
              <>
                <Sleeve />
                <p className={styles.help}>{activity.playbackAvailable ? "Sin reproducción activa" : "Reproducción actual no disponible"}</p>
              </>
            )}
          </div>
          <div className={styles.history}>
            <h5 className={styles.trackLabel}>Últimas canciones</h5>
            {activity.recent.length > 0
              ? <ol className={styles.trackList}>
                  {activity.recent.map((track, index) => (
                    <li key={`${track.id}-${track.source === "history" ? track.playedAt : track.observedAt}-${index}`}>
                      <TrackLink track={track} timestamp={track.source === "history" ? track.playedAt : track.observedAt} />
                    </li>
                  ))}
                </ol>
              : <p className={styles.help}>Spotify aún no reporta canciones recientes.</p>}
          </div>
        </div>
      )}
      <div className={styles.activityLinks}>
        <a href={spotifyProfile} target="_blank" rel="noreferrer">Ver perfil en Spotify <ArrowUpRight size={14} aria-hidden="true" /></a>
      </div>
      {activity?.status === "ready" && <p className={styles.spotifyCredit}>Mini app desarrollada por Victor García.</p>}
    </>
  );
}

function Sleeve({ art }: { art?: string | null }) {
  return (
    <span className={styles.sleeve} aria-hidden="true">
      {art
        ? /* eslint-disable-next-line @next/next/no-img-element */
          <img src={art} alt="" width={224} height={224} />
        : <span><BrandMark /></span>}
    </span>
  );
}

function TrackLink({ track, timestamp, featured }: { featured?: boolean; track: SpotifyTrack; timestamp?: string }) {
  return (
    <a className={styles.trackLink} href={track.songUrl} target="_blank" rel="noreferrer">
      {featured ? <Sleeve art={track.albumArt} /> : track.albumArt
        ? /* eslint-disable-next-line @next/next/no-img-element */
          <img className={styles.albumArt} src={track.albumArt} alt="" width={44} height={44} loading="lazy" />
        : <span className={styles.albumArt}><Music2 size={17} aria-hidden="true" /></span>}
      <span className={styles.trackText}>
        <strong>{track.title}</strong>
        <span>{track.artist}</span>
      </span>
      {timestamp && <time dateTime={timestamp}>{dateFormat.format(new Date(timestamp))}</time>}
      <ArrowUpRight size={15} aria-hidden="true" />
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
