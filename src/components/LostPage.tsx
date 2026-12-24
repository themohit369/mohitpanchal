"use client";
import { useEffect, useRef, useState } from "react";
import { Btn } from "@/lib/nav";
import { engine } from "@/motion/engine";
import { createMoonGame, type MoonGame, type MoonState } from "@/motion/moon";
import { Page } from "./Page";

const HINT: Record<Exclude<MoonState, "play">, string> = {
  idle: "Break the 404 with the moon",
  lost: "No signal. The moon got away",
  won: "All clear. Nothing left to find here",
};

/** One screen without scroll: a pixel 404, a moon in orbit and a small game with both. */
export function LostPage() {
  const canvas = useRef<HTMLCanvasElement>(null), game = useRef<MoonGame | null>(null);
  const [state, setState] = useState<MoonState>("idle"), [left, setLeft] = useState(0);

  useEffect(() => {
    const g = createMoonGame(canvas.current!, engine.calm || matchMedia("(prefers-reduced-motion: reduce)").matches, (s, n) => { setState(s); setLeft(n); });
    game.current = g;
    return () => g.stop();
  }, []);

  return (
    <Page kind="lost">
      <section className="lost">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="g">
          <h1><span className="sr">404. </span>This page failed the usability test.</h1>
          <p className="m">{state === "play" ? `${left} pixels left` : HINT[state]}</p>
          <div className="cta">
            <button type="button" className="btn" disabled={state === "play"} onClick={() => game.current?.play()}>{state === "idle" || state === "play" ? "Play" : "Play again"}</button>
            <Btn to="/">Return Home</Btn>
          </div>
        </div>
      </section>
    </Page>
  );
}
