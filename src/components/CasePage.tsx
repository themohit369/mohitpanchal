"use client";
import type { Picture } from "@/content/types";
import { useContent } from "@/lib/content";
import { Ext, Go } from "@/lib/nav";
import { Big, Pic, Sub } from "./bits";
import { LostPage } from "./LostPage";
import { Page } from "./Page";

/** A picture in its own proportions, never wider than its column. */
const Shot = ({ picture: p }: { picture: Picture }) => <div className="shot"><Pic src={p.img} alt={p.alt} whole /></div>;

export function CasePage({ slug }: { slug: string }) {
  const { cases, projects } = useContent(), c = cases[slug];
  if (!c) return <LostPage />;
  const cover = (id: string) => projects.find((p) => p.case === id);
  const lead: Picture = c.heroImage.img ? c.heroImage : cover(slug) ?? c.heroImage;
  const nextSlug = cases[c.nextSlug] ? c.nextSlug : Object.keys(cases).find((k) => k !== slug), next = nextSlug ? cases[nextSlug] : null;
  const nextCover = nextSlug ? cover(nextSlug) ?? { title: next!.title, ...next!.heroImage } : null;
  return (
    <Page kind="case">
      <section className="head c-top">
        <Go className="back m s" to="/work">Back to work</Go><Big as="h1">{c.title}</Big>
        <div className="g">
          <dl className="meta m">{c.meta.map((m, i) => <div key={i}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
          <p className="lead c-main">{c.intro}</p>
        </div>
      </section>
      <section className="c-first"><div className="g"><Shot picture={lead} /><p className="m s">{c.outcomeTags.map((tag) => <span key={tag}>{tag}<br /></span>)}</p></div></section>
      <section><div className="g">
        <div className="step-h"><h2 className="d3">{c.storyTitle}</h2></div>
        <div className="c-main">{c.storySteps.map((s, i) => <article className="step" key={i}><p className="m s">{s.label}</p><Sub as="h3">{s.heading}</Sub><p>{s.body}</p></article>)}</div>
      </div></section>
      <section className="c-pair"><div className="g"><Shot picture={c.storyImage} /><Shot picture={c.outcomeImage} /></div></section>
      <section><div className="g">
        <div className="step-h"><h2 className="d3">{c.outcomeTitle}</h2></div>
        <div className="c-main"><Sub as="h3">{c.outcomeHeading}</Sub><p>{c.outcomeBody}</p>{c.closingLine && <p className="lead">{c.closingLine}</p>}
          {c.mention?.quote && <figure className="men"><blockquote className="lead">“{c.mention.quote}”</blockquote><figcaption className="m s">{c.mention.href ? <Ext href={c.mention.href}>{c.mention.source || "Read the article"}</Ext> : c.mention.source}</figcaption></figure>}</div>
      </div></section>
      {nextCover && <section className="next"><Go className="g" to={`/work/${nextSlug}`}><span className="nx"><span className="m s">Next project</span><Big as="strong">{nextCover.title}</Big></span><Pic src={nextCover.img} alt={nextCover.alt} whole /></Go></section>}
    </Page>
  );
}
