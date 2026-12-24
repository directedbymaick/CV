"use client";
import { useEffect, useRef } from "react";
import "./fit";
import { setRows } from "./row-title";
import { startStage } from "./stage";

// Dans la version simple, la partie que l’on est en train de lire.
function reading(): HTMLElement | null {
  let found: HTMLElement | null = null;
  for (const el of document.querySelectorAll<HTMLElement>(".hero, [data-step]:not(.hero-copy), [data-row], .way-head, .step, [data-end]"))
    if (el.getBoundingClientRect().top <= innerHeight * 0.4) found = el;
  return found;
}

export default function Scene() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const html = document.documentElement;
    let stage: ReturnType<typeof startStage> = null;
    let lost = false;

    function sync(first = false) {
      const ok = !lost && Boolean(window.sceneFit?.());
      if (ok === Boolean(stage)) {
        if (!ok) html.classList.remove("scene");
        return;
      }
      // On garde sa place dans la page quand la version change en cours de lecture.
      const place = first ? null : stage ? stage.place() : reading();
      if (ok) {
        html.classList.add("scene");
        stage = startStage(root!, () => {
          lost = true;
          sync();
        });
        if (!stage) lost = true;
      } else {
        stage!.stop();
        stage = null;
      }
      if (!stage) html.classList.remove("scene", "lit", "run");
      setRows({ live: Boolean(stage) });
      if (!place) return;
      if (stage) stage.show(place);
      else place.scrollIntoView({ block: "start" });
    }

    const onResize = () => {
      sync();
      stage?.measure();
    };
    // La carte graphique peut couper la scène à tout moment : la page reprend alors sa version simple.
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      sync();
    };
    const onBack = () => {
      lost = false;
      sync();
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const onCalm = () => sync();
    const canvases = [...root.querySelectorAll("canvas")];
    for (const c of canvases) {
      c.addEventListener("webglcontextlost", onLost);
      c.addEventListener("webglcontextrestored", onBack);
    }
    addEventListener("resize", onResize);
    calm.addEventListener("change", onCalm);
    sync(true);

    return () => {
      removeEventListener("resize", onResize);
      calm.removeEventListener("change", onCalm);
      for (const c of canvases) {
        c.removeEventListener("webglcontextlost", onLost);
        c.removeEventListener("webglcontextrestored", onBack);
      }
      stage?.stop();
      stage = null;
    };
  }, []);
  return (
    <div ref={ref} aria-hidden="true">
      <canvas className="wall" data-wall="" />
      <canvas className="cast" data-cast="" />
    </div>
  );
}
