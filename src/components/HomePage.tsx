"use client";
import { useState } from "react";
import type { SiteContent } from "@/content/types";
import { picture } from "@/lib/asset";
import { useContent } from "@/lib/content";
import { Btn, Ext } from "@/lib/nav";
import { engine } from "@/motion/engine";
import { Big, Pic, Words } from "./bits";
import { Experience } from "./Experience";
import { Page } from "./Page";
import { turns, WorkReel } from "./WorkReel";

type Quote = SiteContent["quotes"][number];

export function HomePage() {
  const c = useContent(), { site, hero, links, sections } = c;
  // One that was just added in the dashboard has no words yet.
  const quotes = c.quotes.filter((q) => q.quote.trim());
  return (
    <Page kind="home">
      <section className="hero"><div className="g">
        <h1 className="d1">{site.nameLines.map((n, i) => <span className="ln" key={i}><span>{n}</span> </span>)}</h1>
        <p className="role">{hero.heroLines.map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}</p>
        <p className="av m"><i /><span className="ty">{hero.availability}</span></p>
        {hero.place && <p className="loc m">{hero.place}</p>}
        <Pic src={site.heroImage} alt={site.heroImageAlt} eager />
        <div className="in"><p>{hero.heroLead}</p></div>
        <p className="so m"><Ext href={links.resume}>Resume</Ext>{links.social.slice(0, 3).map((s) => <Ext key={s.name} href={s.href}>{s.name}</Ext>)}</p>
      </div></section>

      {sections.work && <WorkReel />}

      {(sections.about || sections.experience || sections.tools) && <div data-ink="">
        {sections.about && <section className="abt" id="about-me"><div className="g">
          <h2 className="say"><Words text={hero.aboutTeaser.heading} /></h2>
          <div className="tx"><p className="lead">{hero.aboutTeaser.body}</p><Btn to="/about">{hero.aboutTeaser.cta}</Btn></div>
        </div></section>}
        {sections.experience && <Experience id="work-experience" size="d2"><div className="cta"><Btn to={links.resume}>Resume</Btn></div></Experience>}
        {sections.tools && <Tools />}
      </div>}

      {sections.quotes && quotes.length > 0 && <Quotes quotes={quotes} />}
    </Page>
  );
}

function Tools() {
  const { tools, site } = useContent(), [group, setGroup] = useState("");
  const pick = (g: string) => { setGroup(g); engine.filterPit(g); };
  const chip = (id: string, label: string) => <button type="button" key={id} className={`chip ${group === id ? "on" : ""}`} aria-pressed={group === id} onClick={() => pick(id)}>{label}</button>;
  return (
    <section className="tech" id="tech-stack"><div className="g">
      <Big>{site.toolsHeading}</Big>
      <div className="chips" role="group" aria-label="Filter tools">{chip("", "All")}{tools.map((g, i) => chip(String(i + 1), g.name))}</div>
      <div className="pit" aria-hidden="true">{tools.flatMap((g, i) => g.tools.map((t, k) => (
        <span key={`${i}-${k}`} className={`peb g${(i % 4) + 1}`} data-g={i + 1} data-off={group && group !== String(i + 1) ? "" : undefined}>{t}</span>
      )))}</div>
      <div className="tl">{tools.map((g, i) => <div key={i} className={group && group !== String(i + 1) ? "off" : ""}><h3>{g.name}</h3><ul>{g.tools.map((t, k) => <li key={k}>{t}</li>)}</ul></div>)}</div>
    </div></section>
  );
}

/** Testimonial cards in an endless row moved by hand, like the work. All cards are as tall as the longest one, with the person at the bottom. */
function Quotes({ quotes }: { quotes: Quote[] }) {
  const { site } = useContent();
  return (
    <section className="tst" id="testimonials">
      <Big>{site.quotesHeading}</Big>
      <div className="rl-w" data-row="quotes" role="group" aria-label={`${quotes.length} testimonials. Use the left and right arrow keys to move.`} tabIndex={0}><div className="rl tq">{turns(quotes).map(({ item: q, copy }, i) => (
        <div key={i} className="rl-i" aria-hidden={copy || undefined}><figure className="card">
          <blockquote>{q.quote}</blockquote>
          <figcaption>{q.avatar && <img src={picture(q.avatar)} alt={q.name} width={112} height={112} loading="lazy" draggable={false} />}<span><strong>{q.name}</strong>{[q.role, q.company].filter(Boolean).join(" · ")}</span></figcaption>
        </figure></div>
      ))}</div></div>
    </section>
  );
}
