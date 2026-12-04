"use client";

import { useEffect, useRef } from "react";

/** Progressive enhancement: content stays readable without JavaScript. */
export function PortfolioMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = root.current;
    if (!container || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;

    const elements = Array.from(container.querySelectorAll<HTMLElement>("[data-reveal]"));
    const animations = new Map<HTMLElement, Animation>();
    let started = false;
    let observer: IntersectionObserver | undefined;
    let loaderObserver: MutationObserver | undefined;

    function reveal(element: HTMLElement, immediate = false) {
      if (!element.hasAttribute("data-reveal-pending")) return;
      element.removeAttribute("data-reveal-pending");
      observer?.unobserve(element);
      if (immediate || preference.matches) return;
      const direction = element.dataset.reveal;
      const from = direction === "left" ? "translateX(-20px)" : direction === "right" ? "translateX(20px)" : "translateY(24px)";
      const animation = element.animate([
        { opacity: 0, transform: from },
        { opacity: 1, transform: "translate(0, 0)" },
      ], {
        duration: 650,
        delay: Math.min(Number(element.dataset.revealDelay) || 0, 240),
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "backwards",
      });
      animations.set(element, animation);
      animation.onfinish = () => animations.delete(element);
    }

    elements.forEach(element => element.setAttribute("data-reveal-pending", ""));

    function start() {
      if (started || document.getElementById("brand-loader")) return;
      started = true;
      loaderObserver?.disconnect();
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) reveal(entry.target as HTMLElement);
        });
      }, { threshold: 0, rootMargin: "0px 0px -40px 0px" });
      elements.forEach(element => {
        if (element.getBoundingClientRect().bottom < 0) reveal(element, true);
        else observer?.observe(element);
      });
    }

    function focusIn(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      elements.forEach(element => {
        if (element.contains(event.target as Element)) {
          reveal(element, true);
          animations.get(element)?.cancel();
          animations.delete(element);
        }
      });
    }

    function showAll() {
      observer?.disconnect();
      loaderObserver?.disconnect();
      animations.forEach(animation => animation.cancel());
      animations.clear();
      elements.forEach(element => element.removeAttribute("data-reveal-pending"));
    }
    function motionChanged() { if (preference.matches) showAll(); }

    // The introduction owns the screen first; reveal the hero only after it closes.
    if (document.getElementById("brand-loader")) {
      loaderObserver = new MutationObserver(start);
      loaderObserver.observe(document.body, { childList: true, subtree: true });
    }
    start();
    container.addEventListener("focusin", focusIn);
    preference.addEventListener("change", motionChanged);
    return () => {
      showAll();
      container.removeEventListener("focusin", focusIn);
      preference.removeEventListener("change", motionChanged);
    };
  }, []);

  return <div ref={root} className="wrapped-home">{children}</div>;
}
