"use client";
import { useContent } from "@/lib/content";
import { Btn } from "@/lib/nav";
import { Big, Pic, Words } from "./bits";
import { Experience } from "./Experience";
import { Page } from "./Page";
import { workMail } from "./Shell";

export function AboutPage() {
  const { about: a, services, links } = useContent();
  return (
    <Page kind="about">
      <section className="head"><div className="g"><Big as="h1">{a.headline}</Big></div></section>
      <section className="ab"><div className="g">
        <Pic src={a.portrait} alt={a.portraitAlt} eager />
        <div className="tx">
          {a.intro.map((p, i) => <p key={i} className={i ? undefined : "lead"}>{p}</p>)}{a.story.map((p, i) => <p key={i}>{p}</p>)}
          <div className="cta"><Btn to={workMail(links.email)}>Let&apos;s work together</Btn><Btn to={links.resume}>Resume</Btn></div>
        </div>
      </div></section>
      <div data-ink="">
        <section className="abt"><div className="g"><p className="say"><Words text={a.statement} /></p></div></section>
        <Experience id="experience" />
      </div>
      <section className="cv" id="services"><div className="g">
        <Big size="d3">What I can do for you</Big>
        <ul className="sv">{services.map((s, i) => <li key={i}><b>{s.title}</b><span>{s.text}</span></li>)}</ul>
      </div></section>
      <section className="cv"><div className="g"><Big size="d3">Tools &amp; capabilities</Big><div><p className="wd">{a.skills.join(", ")}</p></div></div></section>
      <section className="cv"><div className="g">
        <Big size="d3">Academic background</Big>
        <div className="edu">{a.education.map((e, i) => <div key={i}><p className="wd">{e.title}</p><p className="m s">{e.period}</p></div>)}</div>
      </div></section>
    </Page>
  );
}
