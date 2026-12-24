"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useContent } from "@/lib/content";
import { Btn } from "@/lib/nav";
import { engine } from "@/motion/engine";
import { Pic } from "./bits";

/** Full-screen view of a project that has no case study. */
export function ProjectPreview({ id, onChange }: { id: string | null; onChange: (id: string | null) => void }) {
  const { projects } = useContent(), box = useRef<HTMLDialogElement>(null);
  const at = projects.findIndex((p) => p.id === id), p = projects[at];

  useEffect(() => {
    const d = box.current!;
    if (!p) return;
    if (!d.open) {
      d.showModal();
      engine.lock(true);
      if (!engine.calm) gsap.fromTo(d, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut", clearProps: "clipPath" });
    }
    engine.reveal(d.querySelector<HTMLElement>(".im"));
  }, [p]);

  const close = () => {
    const d = box.current!, end = () => { d.close(); d.style.clipPath = ""; engine.lock(false); onChange(null); };
    if (engine.calm) end(); else gsap.to(d, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: "expo.inOut", onComplete: end });
  };
  const step = (d: number) => onChange(projects[(at + d + projects.length) % projects.length].id);

  return (
    <dialog id="box" ref={box} aria-label="Project preview" onCancel={(e) => { e.preventDefault(); close(); }} onKeyDown={(e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); }}>
      {p && <div className="bx">
        <div className="bx-n"><button type="button" className="chip" onClick={() => step(-1)}>Previous</button><button type="button" className="chip" onClick={() => step(1)}>Next</button><button type="button" className="chip" style={{ color: "inherit" }} onClick={close}>Close</button></div>
        <div className="bx-i"><Pic key={p.id} src={p.img} alt={p.alt} eager /></div>
        <div className="bx-t g"><h2>{p.title}</h2><p>{p.summary}{p.link && <span className="bx-l"><Btn to={/^https?:/.test(p.link) ? p.link : `https://${p.link}`}>Visit site</Btn></span>}</p><p className="m s">{p.category}</p></div>
      </div>}
    </dialog>
  );
}
