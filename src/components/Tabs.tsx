"use client";
import { useEffect, type ReactNode } from "react";
import { engine } from "@/motion/engine";

export function Tabs({ tabs, at, onPick, children }: { tabs: readonly (readonly [string, string])[]; at: string; onPick: (id: string) => void; children?: ReactNode }) {
  useEffect(() => engine.refresh(), [at]);
  return <div className="tabs m" role="tablist">{tabs.map(([id, label]) => <button type="button" role="tab" key={id} aria-selected={id === at} onClick={() => onPick(id)}>{label}</button>)}{children}</div>;
}
