"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { AudioLines, Check, ExternalLink } from "lucide-react";
import { spotifyActivity, spotifyProfile } from "@/data/spotify-activity";
import styles from "./frequency-tuner.module.css";

type Signal = { frequency: number; amplitude: number };
type Stage = "locked" | "tuned" | "unlocked";

const initialSignal = { frequency: 35, amplitude: 35 };
const random = (min: number, max: number) => Math.floor(min + Math.random() * (max - min + 1));
const makeTarget = (): Signal => ({ frequency: random(48, 83), amplitude: random(44, 87) });
const axes = { frequency: "Frecuencia", amplitude: "Amplitud" } as const;

export function FrequencyTuner() {
  const [target, setTarget] = useState<Signal | null>(null);
  const [signal, setSignal] = useState(initialSignal);
  const [stage, setStage] = useState<Stage>("locked");
  const [skipped, setSkipped] = useState(false);
  const result = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const accuracy = target
    ? 100 - Math.max(Math.abs(signal.frequency - target.frequency), Math.abs(signal.amplitude - target.amplitude))
    : 0;
  const matched = target !== null && accuracy >= 95;

  useEffect(() => {
    // Initialize only on the client so server and hydration markup agree.
    const frame = requestAnimationFrame(() => setTarget(makeTarget()));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (stage === "locked" && matched) {
      const timer = setTimeout(() => setStage("tuned"), 800);
      return () => clearTimeout(timer);
    }
    if (stage === "tuned") {
      const timer = setTimeout(() => setStage("unlocked"), 480);
      return () => clearTimeout(timer);
    }
  }, [matched, signal, stage]);

  useEffect(() => {
    if (stage !== "unlocked") return;
    if (moveFocus.current) result.current?.focus({ preventScroll: true });
  }, [stage]);

  return (
    <section className={styles.tuner} aria-labelledby="frequency-title">
      <header className={styles.header}>
        <div>
          <p className={styles.label}><AudioLines size={15} aria-hidden="true" /> SPOTIFY</p>
          <h3 id="frequency-title">Sintonizador de frecuencia</h3>
        </div>
        {stage === "locked" && <output className={styles.percent} aria-live="off" aria-label="Sincronización">{accuracy}%</output>}
        {stage !== "locked" && !skipped && <span className={styles.success} role="status"><Check size={16} /> Señal sintonizada</span>}
      </header>
      {stage === "locked" && <p className={styles.help} id="frequency-help">Superpón ambas ondas y mantén el ajuste hasta sintonizar la señal.</p>}
      <SignalCanvas target={target} signal={signal} accuracy={accuracy} equalizer={stage !== "locked"} />
      {stage !== "unlocked" && (
        <>
          <div className={styles.legend} aria-hidden="true"><span>Referencia</span><span>Tu señal</span></div>
          <fieldset className={styles.controls} disabled={stage !== "locked" || !target} aria-describedby="frequency-help">
            <legend className="sr-only">Ajustes de la señal</legend>
            {(Object.keys(axes) as (keyof Signal)[]).map(axis => (
              <label key={axis}>
                <span>{axes[axis]} <span className={styles.value} aria-hidden="true">{signal[axis]}</span></span>
                <input type="range" min={0} max={100} value={signal[axis]} onChange={event => {
                  const value = event.currentTarget.valueAsNumber;
                  moveFocus.current = true;
                  setSignal(previous => ({ ...previous, [axis]: value }));
                }}
                  aria-valuetext={target ? `${signal[axis]}. ${Math.abs(signal[axis] - target[axis]) <= 5 ? "En sintonía" : signal[axis] < target[axis] ? "Sube un poco" : "Baja un poco"}` : String(signal[axis])}
                />
              </label>
            ))}
          </fieldset>
        </>
      )}
      {stage === "locked" && <button className={styles.skip} type="button" onClick={() => {
        moveFocus.current = true;
        setSkipped(true);
        setStage("unlocked");
      }}>Saltar y ver canciones</button>}
      {stage === "unlocked" && (
        <div className={styles.reward}>
          <h4 ref={result} tabIndex={-1}>Escuchado recientemente</h4>
          <SpotifyActivity />
        </div>
      )}
    </section>
  );
}

function SpotifyActivity() {
  const { resolvedTheme } = useTheme();
  return <SpotifyActivityCard key={resolvedTheme} light={resolvedTheme === "light"} />;
}

function SpotifyActivityCard({ light }: { light: boolean }) {
  const [unavailable, setUnavailable] = useState(false);

  return (
    <>
      {unavailable ? (
        <p className={styles.help} role="status">La actividad de Spotify no está disponible en este momento.</p>
      ) : (
        <picture className={styles.activity}>
          <source media="(max-width: 560px)" srcSet={spotifyActivity(320, light)} />
          {/* The existing README widget is a live SVG from its provider. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={spotifyActivity(600, light)}
            alt="Actividad de Victor García en Spotify: pista en reproducción y canciones recientes"
            referrerPolicy="no-referrer"
            onError={() => setUnavailable(true)}
          />
        </picture>
      )}
      <div className={styles.activityLinks}>
        <a href={spotifyProfile} target="_blank" rel="noreferrer">Ver perfil en Spotify <ExternalLink size={14} aria-hidden="true" /></a>
        <a href={spotifyActivity(600, light)} target="_blank" rel="noreferrer">Abrir actividad <ExternalLink size={14} aria-hidden="true" /></a>
      </div>
    </>
  );
}

function SignalCanvas({ target, signal, accuracy, equalizer }: {
  target: Signal | null; signal: Signal; accuracy: number; equalizer: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef({ target, signal, accuracy, equalizer });

  useEffect(() => {
    current.current = { target, signal, accuracy, equalizer };
    canvas.current?.dispatchEvent(new Event("signal-update"));
  }, [target, signal, accuracy, equalizer]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let time = 0;

    function readPalette(canvas: HTMLCanvasElement) {
      const tokens = getComputedStyle(canvas);
      return {
        axis: tokens.getPropertyValue("--panel-axis").trim(),
        reference: tokens.getPropertyValue("--panel-reference").trim(),
        signal: tokens.getPropertyValue("--panel-signal").trim(),
      };
    }

    let palette = readPalette(element);

    function paint(ctx: CanvasRenderingContext2D) {
      const inputs = current.current;
      ctx.clearRect(0, 0, width, height);
      if (!width || !height) return;
      const center = height / 2;
      if (inputs.equalizer) {
        const count = 30;
        const step = width / count;
        ctx.fillStyle = palette.signal;
        for (let i = 0; i < count; i++) {
          const strength = .14 + .56 * Math.abs(Math.sin(i * 1.7 + time) * Math.cos(i * .29 - time * .8));
          const bar = height * strength;
          ctx.globalAlpha = .45 + strength * .7;
          ctx.fillRect(i * step + step * .24, center - bar / 2, step * .52, bar);
        }
        ctx.globalAlpha = 1;
        return;
      }
      ctx.strokeStyle = palette.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, center);
      ctx.lineTo(width, center);
      ctx.stroke();
      function wave(values: Signal, color: string, lineWidth: number, dashed: boolean) {
        const cycles = 1 + values.frequency * .036;
        const amplitude = height * (.05 + values.amplitude * .0038);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.setLineDash(dashed ? [4, 4] : []);
        ctx.beginPath();
        for (let x = 0; x <= width + 1; x += 2) {
          const y = center + amplitude * Math.sin(x / width * cycles * Math.PI * 2 - time);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (inputs.target) wave(inputs.target, palette.reference, 1.8, true);
      ctx.globalAlpha = .45 + inputs.accuracy * .0055;
      wave(inputs.signal, palette.signal, 1.7 + inputs.accuracy * .013, false);
      ctx.globalAlpha = 1;
    }

    function refresh() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (motion.matches) time = 0;
      if (context) paint(context);
      if (!motion.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function tick(timestamp: number) {
      time = timestamp / 550;
      if (context) paint(context);
      frame = requestAnimationFrame(tick);
    }

    function resize() {
      if (!element || !context) return;
      const size = element.getBoundingClientRect();
      width = size.width;
      height = size.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      refresh();
    }

    const sizeObserver = new ResizeObserver(resize);
    const themeObserver = new MutationObserver(() => {
      palette = readPalette(element);
      refresh();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    sizeObserver.observe(element);
    viewObserver.observe(element);
    element.addEventListener("signal-update", refresh);
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      themeObserver.disconnect();
      viewObserver.disconnect();
      element.removeEventListener("signal-update", refresh);
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return <canvas className={styles.canvas} ref={canvas} aria-hidden="true" />;
}
