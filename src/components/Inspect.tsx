"use client";
import { useEffect, useState } from "react";
import { startInspect } from "@/motion/inspect";

/** Header switch for inspect mode. The G key works too. */
export function Inspect() {
  const [on, setOn] = useState(false);
  useEffect(() => (on ? startInspect(() => setOn(false)) : undefined), [on]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!/^g$/i.test(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as Element).closest?.("input,textarea,select,[contenteditable]") || document.querySelector("dialog[open]")) return;
      setOn((v) => !v);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  return <button type="button" id="insp" aria-pressed={on} title="Inspect (G)" onClick={() => setOn(!on)}>Inspect</button>;
}
