import Link from "next/link";
import SiteShell from "@/component/site/SiteShell";
import { Arrow } from "@/component/home/icons";

// Shared frame for every blog post: same look as About/Contact. The post body goes in as children
// (plain <h2>, <p>, <ul>, <ol>, <pre> markup; the styles live in site.css under .post-body).
export default function PostLayout({
  title,
  tag,
  dateISO,
  dateLabel,
  readTime,
  lede,
  cover,
  coverAlt,
  endWhere,
  children,
}: {
  title: string;
  tag: string;
  dateISO?: string;
  dateLabel?: string;
  readTime?: string;
  lede?: React.ReactNode;
  cover?: string; // e.g. /blog/<slug>/opengraph-image
  coverAlt?: string;
  endWhere: string; // analytics prefix for the closing buttons, e.g. blog_top50_end
  children: React.ReactNode;
}) {
  const words = title.split(" ");
  const last = words.pop();
  return (
    <SiteShell active="blog">
      <header className="post-h">
        <nav className="crumbs reveal" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/blog">Blog</Link>
        </nav>
        <span className="eyebrow reveal"><i></i>{tag}</span>
        <h1 className="reveal d1">{words.join(" ")}{words.length ? " " : ""}<b>{last}</b></h1>
        {(dateLabel || readTime) && (
          <div className="meta reveal d2">
            {dateLabel && <span className="chip"><time dateTime={dateISO}>{dateLabel}</time></span>}
            {readTime && <span className="chip">{readTime}</span>}
          </div>
        )}
        {lede && <p className="lede reveal d2">{lede}</p>}
      </header>

      {cover && (
        <figure className="post-cover reveal d2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt={coverAlt ?? title} width={1200} height={630} />
        </figure>
      )}

      <article className="post-body doc reveal d2">{children}</article>

      <div className="legal-foot">
        <div>
          <h3>Reading is half the work. <b>Practise out loud.</b></h3>
          <p>A free 15-minute mock: you talk, you code, you get a scored report. No card needed.</p>
        </div>
        <div className="links">
          <Link href="/start-interview" className="btn sm sun" data-track="cta_click" data-track-where={`${endWhere}_start`}>
            Start a free mock <Arrow />
          </Link>
          <Link href="/pricing" className="btn sm ghost" data-track="cta_click" data-track-where={`${endWhere}_plans`}>
            See plans
          </Link>
        </div>
      </div>
      <p className="post-more">
        More: <Link href="/blog">all blog posts</Link> · <Link href="/about">about MockQube</Link>
      </p>
    </SiteShell>
  );
}
