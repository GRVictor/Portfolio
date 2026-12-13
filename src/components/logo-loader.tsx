"use client";

import { useEffect, useRef, useState } from "react";
import lockup from "@/data/brand-lockup.json";
import styles from "./logo-loader.module.css";

const ease = (value: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, value)));
const DURATION = 3000;
const ORIGINAL_TIMELINE = 5600;

/** Render the cover on the server so the page never flashes before hydration. */
export function LogoLoader() {
  return <AnimatedLoader />;
}

function AnimatedLoader() {
  const [finished, setFinished] = useState(false);
  const [paused, setPaused] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const outline = useRef<SVGGElement>(null);
  const filled = useRef<SVGGElement>(null);
  const logo = useRef<SVGGElement>(null);
  const elapsed = useRef(0);
  const isPaused = useRef(false);
  const controls = useRef({ resume: () => {}, stop: () => {}, paint: () => {} });

  useEffect(() => {
    if (finished) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      // CSS already hides the cover. Unmount it without starting the animation.
      const skipFrame = requestAnimationFrame(() => setFinished(true));
      return () => cancelAnimationFrame(skipFrame);
    }

    dialog.current?.setAttribute("data-running", "true");

    const shell = document.getElementById("portfolio-shell");
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const previousInert = shell?.inert ?? false;
    if (shell) shell.inert = true;
    document.body.style.overflow = "hidden";
    dialog.current?.focus({ preventScroll: true });
    const paths = Array.from(outline.current?.querySelectorAll("path") ?? []);
    let frame = 0;
    let lastTime: number | null = null;
    let disposed = false;

    function paint() {
      // Compress every phase and stagger equally, preserving the original easing.
      const time = elapsed.current * ORIGINAL_TIMELINE / DURATION;
      paths.forEach((path, index) => {
        path.style.strokeDashoffset = String(1 - ease((time - lockup.paths[index].delay) / 2650));
      });
      const fill = ease((time - 3100) / 700);
      if (outline.current) outline.current.style.opacity = String(1 - fill);
      if (filled.current) filled.current.style.opacity = String(fill);
      if (logo.current) logo.current.style.opacity = String(1 - ease((time - 5000) / 600));
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
    }

    function tick(time: number) {
      frame = 0;
      if (disposed || isPaused.current || document.hidden) return;
      if (lastTime !== null) elapsed.current += time - lastTime;
      lastTime = time;
      paint();
      if (elapsed.current >= DURATION) {
        setFinished(true);
        return;
      }
      frame = requestAnimationFrame(tick);
    }

    function resume() {
      if (!disposed && !frame && !isPaused.current && !document.hidden) {
        lastTime = null;
        frame = requestAnimationFrame(tick);
      }
    }
    function visibilityChanged() { if (document.hidden) stop(); else resume(); }
    function motionChanged() { if (reducedMotion.matches) setFinished(true); }

    controls.current = { resume, stop, paint };
    paint();
    resume();
    document.addEventListener("visibilitychange", visibilityChanged);
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", resume);
    reducedMotion.addEventListener("change", motionChanged);
    return () => {
      disposed = true;
      stop();
      controls.current = { resume: () => {}, stop: () => {}, paint: () => {} };
      document.removeEventListener("visibilitychange", visibilityChanged);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", resume);
      reducedMotion.removeEventListener("change", motionChanged);
      if (shell) shell.inert = previousInert;
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus !== document.body && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      } else {
        document.getElementById("main-content")?.focus({ preventScroll: true });
      }
    };
  }, [finished]);

  if (finished) return null;

  return (
    <div id="brand-loader" ref={dialog} className={styles.overlay} role="dialog" aria-modal="true" aria-label="Presentación de Code Strokes" tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") setFinished(true);
        if (event.key !== "Tab") return;
        const buttons = Array.from(dialog.current?.querySelectorAll("button") ?? []);
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
          event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first?.focus();
        }
      }}>
      <svg className={styles.lockup} viewBox={lockup.viewBox} role="img" aria-label="Code Strokes">
        <g ref={logo} transform="translate(6 6)">
          <g ref={outline} fill="none" stroke="#edf1f3" strokeLinecap="round" strokeLinejoin="round">
            {lockup.paths.map((path, index) => <path key={index} d={path.d} transform={path.transform} pathLength={1} strokeDasharray="1" strokeDashoffset="1" vectorEffect="non-scaling-stroke" strokeWidth={index < 2 ? 1.3 : 0.8} />)}
          </g>
          <g ref={filled} opacity="0">
            {lockup.paths.map((path, index) => <path key={index} d={path.d} transform={path.transform} fill={path.fill} />)}
          </g>
        </g>
      </svg>
      <div className={styles.controls}>
        <button type="button" aria-pressed={paused} onClick={() => {
          isPaused.current = !isPaused.current;
          setPaused(isPaused.current);
          if (isPaused.current) controls.current.stop(); else controls.current.resume();
        }}>{paused ? "Reanudar" : "Pausar"}</button>
        <button type="button" onClick={() => {
          controls.current.stop(); elapsed.current = 0; isPaused.current = false; setPaused(false);
          controls.current.paint(); controls.current.resume();
        }}>Repetir</button>
        <button type="button" onClick={() => setFinished(true)}>Omitir intro</button>
      </div>
    </div>
  );
}
