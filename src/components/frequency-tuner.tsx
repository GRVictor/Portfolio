"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AudioLines, Check, Volume2, VolumeX } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { SpotifyTunerActivity } from "./spotify-tuner-activity";
import type { createVinyl } from "./vinyl-scene";
import styles from "./frequency-tuner.module.css";

type Stage = "idle" | "playing" | "tuned" | "unlocked";
const periods = [3000, 2400, 1850];
const arcHalfWidth = .11;
const perfectHalfWidth = .035;
const initialPulse = { turns: .25, direction: 1, target: 1 };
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
  const [score, setScore] = useState(0);
  const [sound, setSound] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [reduced, setReduced] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const orbit = useRef<HTMLSpanElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const pulse = useRef({ ...initialPulse });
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
    if (unlocked) {
      result.current?.focus({ preventScroll: true });
      const title = document.getElementById("frequency-title");
      if (title && title.getBoundingClientRect().top < 100) {
        title.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" });
      }
    }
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
        const clock = pulse.current;
        clock.turns += clock.direction * delta / periods[ring];
        // After the late window, judge the next pass in the current direction.
        if ((clock.turns - clock.target) * clock.direction > .25) {
          clock.target += clock.direction;
        }
        orbit.current.style.transform = `rotate(${clock.turns}turn)`;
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
      pulse.current = { ...initialPulse };
      setStage("playing");
      return;
    }
    if (!playing) return;
    const clock = pulse.current;
    let points = 100;
    let verdict = "¡Perfecto!";
    if (!reduced) {
      const offset = (clock.turns - clock.target) * clock.direction;
      const distance = Math.abs(offset);
      // Ignore a second tap while leaving the arc we just scored.
      if (hits && offset < -.85) return;
      if (distance > arcHalfWidth) {
        setFeedback(offset < 0 ? "Muy temprano +0" : "Muy tarde +0");
        return;
      }
      if (distance > .075) {
        points = 30;
        verdict = "¡Casi!";
      } else if (distance > perfectHalfWidth) {
        points = 60;
        verdict = "¡Bien!";
      }
      clock.direction *= -1;
      clock.target += clock.direction;
    } else {
      verdict = "¡Acierto!";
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
    setScore(total => total + points);
    setFeedback(`${verdict} +${points}`);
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
          <h3 id="frequency-title">{unlocked ? <>Así suena <em>mi código.</em></> : <>Encuentra <em>mi frecuencia.</em></>}</h3>
          {!unlocked && stage !== "tuned" && (
            <>
              <p className={styles.help} id="frequency-help">
                {reduced ? "Pulsa tres veces por anillo, a tu ritmo." :
                  "Pulsa en el centro del arco lima para sumar más puntos. Cada acierto invierte el giro."}
              </p>
              <div className={styles.progress} aria-hidden="true">
                {periods.map((_, index) => (
                  <span key={index} data-active={index === ring}>
                    {[0, 1, 2].map(step => <i key={step} data-lit={hits > index * 3 + step} />)}
                  </span>
                ))}
              </div>
              <div className={styles.status} role="status">
                <span>Anillo {ring + 1} de 3 · {hits % 3}/3</span>
                <b>{score} pts</b>
                <strong data-miss={feedback.endsWith("+0")}>{feedback}</strong>
              </div>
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
          {stage === "tuned" && <p className={styles.success} role="status"><Check size={18} /> {feedback} · {score} pts</p>}
          {unlocked && hits === 9 && <p className={styles.total}>Señal sintonizada · {score} de 900 puntos</p>}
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
                  <span className={styles.target} style={{
                    "--arc": `${arcHalfWidth}turn`,
                    "--perfect": `${perfectHalfWidth}turn`,
                  } as CSSProperties} />
                  <span ref={orbit} className={styles.orbit} />
                </span>
              )}
            </span>
          </button>
        )}
      </div>
      {unlocked && (
        <div className={styles.reward}>
          <h4 className="sr-only" ref={result} tabIndex={-1}>Actividad de Spotify</h4>
          <SpotifyTunerActivity />
        </div>
      )}
    </section>
  );
}
