// app/blog/page.tsx
// To add a post: create app/blog/<slug>/page.tsx (wrap it in PostLayout), then add it to POSTS below and to app/sitemap.ts.
import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/component/site/SiteShell";
import { Arrow } from "@/component/home/icons";

export const metadata: Metadata = {
    title: "DSA interview prep guides",
    description:
        "Guides for coding interview prep: the most common DSA questions by pattern, how AI mock interviews work, and how to practise out loud before the real thing.",
    alternates: { canonical: "/blog" },
    openGraph: {
        type: "website",
        url: "/blog",
        title: "MockQube Blog: DSA interview prep guides",
        description: "Pattern-first DSA interview guides and how AI mock interviews work.",
        siteName: "MockQube",
        images: [{ url: "/mockqubelogo.png", width: 1200, height: 630, alt: "MockQube" }],
    },
};

type Post = {
    slug: string;
    tag: string;
    title: string;
    blurb: string;
    meta: string;
    cover?: string; // optional generated cover, e.g. /blog/<slug>/opengraph-image
};

// Newest first.
const POSTS: Post[] = [
    {
        slug: "binary-search-beginners-guide",
        tag: "DSA guide",
        title: "Binary Search for Beginners: Code, Bugs and Variants",
        blurb:
            "Binary search from scratch: tested code, the three bugs behind infinite loops, first/last occurrence, rotated arrays, and practice problems.",
        meta: "~14 min read · Dec 17, 2026",
        cover: "/blog/binary-search-beginners-guide/opengraph-image",
    },
    {
        slug: "ai-assisted-coding-interview-prep",
        tag: "Interview news",
        title: "Google’s AI-Assisted Coding Interview: How to Prepare",
        blurb:
            "Google is reportedly piloting a round where you read, debug and optimise code with Gemini. What it tests, and how to practise.",
        meta: "~13 min read · Dec 16, 2026",
        cover: "/blog/ai-assisted-coding-interview-prep/opengraph-image",
    },
    {
        slug: "top-50-dsa-interview-questions",
        tag: "DSA guide",
        title: "Top 50 DSA Interview Questions & Patterns (2027)",
        blurb:
            "Pattern-first list of the 50 most common DSA interview questions, with Big-O hints, code, an evaluation rubric and a 7-day practice plan.",
        meta: "~12 min read · Updated Dec 17, 2026",
    },
    {
        slug: "what-is-mockqube",
        tag: "Brand & product",
        title: "What is MockQube?",
        blurb:
            "An AI interviewer that runs realistic DSA interviews with voice and code, gives feedback on your approach and complexity, and tracks your progress.",
        meta: "Product overview",
    },
];

export default function BlogIndex() {
    return (
        <SiteShell active="blog">
            <header className="hero">
                <span className="eyebrow reveal"><i></i>The MockQube blog</span>
                <h1 className="reveal d1">DSA interview prep, <b>minus the fluff</b></h1>
                <p className="reveal d2">
                    Pattern-first guides, honest takes on how interviews actually work, and a plan you can start
                    today. Read a bit, then practise out loud.
                </p>
            </header>

            <section className="sect" style={{ paddingTop: "clamp(8px,2vw,24px)" }}>
                <ul className="blog-grid">
                    {POSTS.map((p, i) => (
                        <li key={p.slug}>
                            <Link href={`/blog/${p.slug}`} className="post-card">
                                <div className={`thumb${i % 2 ? " alt" : ""}`}>
                                    {p.cover && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={p.cover} alt="" loading="lazy" />
                                    )}
                                </div>
                                <div className="body">
                                    <span className="chip" style={{ alignSelf: "flex-start" }}>{p.tag}</span>
                                    <h2>{p.title}</h2>
                                    <p>{p.blurb}</p>
                                    <small style={{ color: "var(--ink-2)", fontWeight: 600 }}>{p.meta}</small>
                                    <span className="more">Read the post <Arrow /></span>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="cta">
                <h2>Reading is half the work. <b>Practise out loud.</b></h2>
                <p>
                    Run a free 15-minute mock interview: you talk through a problem, write code if you want to, and
                    get a scored report. The free plan has 2 interviews a month and needs no card.
                </p>
                <div className="acts">
                    <Link href="/start-interview" className="btn" data-track="cta_click" data-track-where="blog_index">
                        Start a free mock <Arrow />
                    </Link>
                    <Link href="/pricing" className="btn ghost" data-track="cta_click" data-track-where="blog_index_plans">
                        See plans
                    </Link>
                </div>
            </section>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "CollectionPage",
                        name: "MockQube Blog",
                        url: "https://www.mockqube.com/blog",
                        hasPart: POSTS.map((p) => ({
                            "@type": "BlogPosting",
                            headline: p.title,
                            url: `https://www.mockqube.com/blog/${p.slug}`,
                        })),
                    }),
                }}
            />
        </SiteShell>
    );
}
