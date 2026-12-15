"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AudioLines, Check, Volume2, VolumeX } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { SpotifyTunerActivity } from "./spotify-tuner-activity";
import type { createVinyl } from "./vinyl-scene";
import styles from "./frequency-tuner.module.css";

type Stage = "idle" | "playing" | "tuned" | "unlocked";
const periods = [3000, 2700, 2400];
const notes = [220, 277.18, 329.63, 293.66, 369.99, 440, 329.63, 415.3, 493.88];

function chime(audio: AudioContext, frequency: number) {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(.075, now + .012);
  gain.gain.exponentialRampToValueAtTime(.0001, now + .55);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + .6);
}

export function FrequencyTuner() {
  const [stage, setStage] = useState<Stage>("idle");
  const [hits, setHits] = useState(0);
  const [sound, setSound] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [reduced, setReduced] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const orbit = useRef<HTMLSpanElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const pulse = useRef({ turns: .25, lastHit: -1 });
  const ring = Math.min(2, Math.floor(hits / 3));
  const playing = stage === "playing";
  const unlocked = stage === "unlocked";

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(preference.matches);
    const frame = requestAnimationFrame(update);
    preference.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", update);
      void audio.current?.close();
    };
  }, []);

  useEffect(() => {
    if (stage === "tuned") {
      const timer = setTimeout(() => setStage("unlocked"), reduced ? 0 : 1200);
      return () => clearTimeout(timer);
    }
    if (unlocked) result.current?.focus({ preventScroll: true });
  }, [stage, unlocked, reduced]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 950);
    return () => clearTimeout(timer);
  }, [feedback, hits]);

  const scene = useRef<ReturnType<typeof createVinyl>>(undefined);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let disposed = false;
    function fallback() {
      scene.current?.dispose();
      scene.current = undefined;
      element?.removeAttribute("data-ready");
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("./vinyl-scene").then(({ createVinyl }) => {
        if (disposed) return;
        scene.current = createVinyl(element);
        element.dispatchEvent(new Event("vinyl-ready"));
      }).catch(fallback);
    }, { rootMargin: "180px" });
    observer.observe(element);
    element.addEventListener("webglcontextlost", fallback);
    return () => {
      disposed = true;
      observer.disconnect();
      element.removeEventListener("webglcontextlost", fallback);
      fallback();
    };
  }, [unlocked]);

  const animationTime = useRef(0);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let visible = false;
    let frame = 0;
    let previous = 0;
    let lastDraw = 0;
    let light = !document.documentElement.classList.contains("dark");

    function draw() {
      if (!scene.current) return;
      scene.current.draw(animationTime.current / 1000, hits, light, reduced);
      element?.setAttribute("data-ready", "");
    }

    function tick(now: number) {
      const delta = previous ? Math.min(now - previous, 100) : 0;
      previous = now;
      animationTime.current += delta;
      if (playing && orbit.current) {
        pulse.current.turns += delta / periods[ring];
        orbit.current.style.transform = `rotate(${pulse.current.turns}turn)`;
      }
      if (now - lastDraw >= 1000 / 30) {
        draw();
        lastDraw = now;
      }
      frame = requestAnimationFrame(tick);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      previous = 0;
      light = !document.documentElement.classList.contains("dark");
      draw();
      if (visible && !document.hidden && !reduced) frame = requestAnimationFrame(tick);
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    const size = new ResizeObserver(refresh);
    const theme = new MutationObserver(refresh);
    visibility.observe(element);
    size.observe(element);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", refresh);
    element.addEventListener("vinyl-ready", refresh);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      element.removeEventListener("vinyl-ready", refresh);
    };
  }, [playing, ring, hits, reduced, unlocked]);

  function toggleSound() {
    if (!sound) {
      try {
        audio.current ??= new AudioContext();
        void audio.current.resume().catch(() => setSound(false));
        chime(audio.current, 330);
      } catch {
        setFeedback("Audio no disponible");
        return;
      }
    }
    setSound(!sound);
  }

  function tap() {
    if (stage === "idle") {
      pulse.current = { turns: .25, lastHit: -1 };
      setStage("playing");
      return;
    }
    if (!playing) return;
    const clock = pulse.current;
    const beat = Math.round(clock.turns);
    if (!reduced) {
      if (clock.lastHit === beat) return;
      const distance = clock.turns - beat;
      if (Math.abs(distance) > .11) {
        setFeedback(distance < 0 ? "Muy pronto" : "Muy tarde");
        return;
      }
      clock.lastHit = beat;
    }
    if (sound && audio.current) {
      chime(audio.current, notes[hits]);
      if (hits === 8) {
        chime(audio.current, 329.63);
        chime(audio.current, 659.25);
      }
    }
    const next = hits + 1;
    setHits(next);
    setFeedback(next % 3 === 0 ? "¡Sincronizado!" : "¡A tiempo!");
    if (next === 9) setStage("tuned");
  }

  function tapOnKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.code !== "Space" && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) tap();
  }

  return (
    <section className={styles.tuner} aria-labelledby="frequency-title">
      <div className={styles.layout} data-stage={stage}>
        <div className={styles.info}>
          <p className={styles.label}><AudioLines size={16} aria-hidden="true" /> SPOTIFY</p>
          <h3 id="frequency-title">Encuentra <em>mi frecuencia.</em></h3>
          {!unlocked && stage !== "tuned" && (
            <>
              <p className={styles.help} id="frequency-help">
                {reduced ? "Pulsa tres veces por anillo, a tu ritmo." :
                  "Pulsa cuando el punto blanco cruce el arco lima. Consigue tres aciertos por anillo."}
              </p>
              <div className={styles.progress} aria-hidden="true">
                {periods.map((_, index) => (
                  <span key={index} data-active={index === ring}>
                    {[0, 1, 2].map(step => <i key={step} data-lit={hits > index * 3 + step} />)}
                  </span>
                ))}
              </div>
              <p className={styles.status} role="status">
                Anillo {ring + 1} de 3 · {hits % 3}/3 {feedback && <strong>{feedback}</strong>}
              </p>
              <div className={styles.actions}>
                <button type="button" className={styles.play} onClick={tap} aria-describedby="frequency-help" onKeyDown={tapOnKey}>
                  {playing ? "Pulsar" : "Sintonizar"}
                </button>
                <button type="button" className={styles.sound} onClick={toggleSound} aria-label="Sonido" aria-pressed={sound}>
                  {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
                </button>
                <button className={styles.skip} type="button" onClick={() => setStage("unlocked")}>Ver mi música</button>
              </div>
            </>
          )}
          {stage === "tuned" && <p className={styles.success} role="status"><Check size={18} /> Señal sintonizada</p>}
        </div>
        {!unlocked && (
          <button className={styles.disc} type="button" tabIndex={-1} disabled={stage === "tuned"}
            aria-label={playing ? "Pulsar el disco" : "Iniciar con el disco"} onClick={tap} onKeyDown={tapOnKey}>
            <canvas ref={canvas} aria-hidden="true" />
            <span className={styles.backup} />
            <span className={styles.face}>
              <span className={styles.hub}><BrandMark /></span>
              {stage !== "tuned" && (
                <span className={styles.track} style={{ width: ["77.59%", "57.76%", "37.93%"][ring] }}>
                  <span className={styles.target} />
                  <span ref={orbit} className={styles.orbit} />
                </span>
              )}
            </span>
          </button>
        )}
      </div>
      {unlocked && (
        <div className={styles.reward}>
          <div className={styles.equalizer} aria-hidden="true">
            {Array.from({ length: 38 }, (_, i) => <i key={i} style={{ animationDelay: `-${i * .17}s`, height: `${25 + 65 * Math.abs(Math.cos(i * .8))}%` }} />)}
          </div>
          <h4 ref={result} tabIndex={-1}>Actividad de Spotify</h4>
          <SpotifyTunerActivity />
        </div>
      )}
    </section>
  );
}
