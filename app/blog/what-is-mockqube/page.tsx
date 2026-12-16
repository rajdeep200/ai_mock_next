// app/blog/what-is-mockqube/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import PostLayout from "@/component/blog/PostLayout";

export const metadata: Metadata = {
    title: "What is MockQube? | AI-Powered Mock Interviews for DSA",
    description:
        "MockQube is an AI-powered mock interview platform for developers. Practice DSA with voice + code, get real-time feedback, and track your progress to land offers faster.",
    keywords: [
        "What is MockQube",
        "MockQube",
        "AI mock interview",
        "DSA interview practice",
        "coding interview prep",
        "mock interview platform",
    ],
    alternates: {
        canonical: "https://www.mockqube.com/blog/what-is-mockqube",
    },
    openGraph: {
        title: "What is MockQube? | AI-Powered Mock Interviews for DSA",
        description:
            "An AI interviewer that helps you practice DSA with realistic prompts, low-latency voice, code feedback, and progress tracking.",
        url: "https://www.mockqube.com/blog/what-is-mockqube",
        siteName: "MockQube",
        images: [{ url: "/mockqubelogo.png", width: 1200, height: 630, alt: "MockQube" }],
        type: "article",
    },
    twitter: {
        card: "summary_large_image",
        title: "What is MockQube? | AI-Powered Mock Interviews for DSA",
        description:
            "Practice coding interviews with an AI that sounds like a real interviewer. Voice + code + feedback.",
        images: ["/mockqubelogo.png"],
    },
};

const FEATURES = [
    { t: "Voice + Code together", d: "Discuss your approach out loud and write code in a minimal editor. The AI interviewer responds in real-time." },
    { t: "Ambiguous, realistic prompts", d: "Mirror onsite energy: clarifying questions, edge cases, and follow-ups on time/space complexity." },
    { t: "Actionable feedback", d: "Structured notes on reasoning, Big-O, test coverage, and communication, so you know exactly what to fix." },
    { t: "Progress tracking", d: "A dashboard with history and trends helps identify weak topics and plan your next reps." },
    { t: "Question library", d: "From Arrays to DP and Graphs, with difficulty tiers and company-style patterns." },
    { t: "Privacy-first", d: "Encrypted transport and mindful data handling. Your practice stays yours." },
];

const FAQ = [
    { q: "Is MockQube only for DSA interviews?", a: "DSA is the core focus today because it’s universal in tech interviews. We’re expanding to more domains as we grow." },
    { q: "How realistic is the interview experience?", a: "Prompts are intentionally ambiguous, with clarifying follow-ups on complexity and edge cases, like a real onsite." },
    { q: "Will my data be safe?", a: "We encrypt transport and avoid collecting unnecessary personal data." },
];

export default function WhatIsMockQubePage() {
    return (
        <PostLayout
            title="What is MockQube?"
            tag="Brand & product"
            lede="MockQube is an AI-powered mock interview platform for developers. It simulates realistic DSA interviews with voice and code, gives instant, actionable feedback on your approach and complexity, and helps you track progress."
            endWhere="blog_what_is_end"
        >
            <p className="acts" style={{ marginTop: 0 }}>
                <Link href="/start-interview" className="btn sm" data-track="cta_click" data-track-where="blog_what_is_top_start">Start a free mock</Link>
                <Link href="/pricing" className="btn sm ghost" data-track="cta_click" data-track-where="blog_what_is_top_plans">See plans</Link>
                <Link href="/about" className="btn sm ghost" data-track="cta_click" data-track-where="blog_what_is_top_about">About MockQube</Link>
            </p>

            <h2>The short version</h2>
            <div className="cards">
                <div className="card">
                    <h3>Clear definition</h3>
                    <p>MockQube is a <strong>24/7 AI interviewer</strong> for DSA. You speak, code, and get feedback, just like in a real interview.</p>
                </div>
                <div className="card">
                    <h3>Who it’s for</h3>
                    <p>Final-year CS students, recent grads, and junior engineers preparing for product-based companies and FAANG-style rounds.</p>
                </div>
                <div className="card">
                    <h3>Why it works</h3>
                    <p>Realistic prompts, low-latency voice, an in-browser code editor, and <em>explanations of the “why”</em>, not just correctness.</p>
                </div>
            </div>

            <h2>Key features of MockQube</h2>
            <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" }}>
                {FEATURES.map((f) => (
                    <div key={f.t} className="card">
                        <h3>{f.t}</h3>
                        <p>{f.d}</p>
                    </div>
                ))}
            </div>

            <h2>Frequently asked questions</h2>
            {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                </details>
            ))}

            <p className="acts">
                <Link href="/start-interview" className="btn sm" data-track="cta_click" data-track-where="blog_what_is_bottom_start">Get started</Link>
                <Link href="/pricing" className="btn sm ghost" data-track="cta_click" data-track-where="blog_what_is_bottom_pricing">See pricing</Link>
                <Link href="/about" className="btn sm ghost" data-track="cta_click" data-track-where="blog_what_is_bottom_about">Read about us</Link>
            </p>

            {/* === JSON-LD: Article + Breadcrumb === */}
            <script
                type="application/ld+json"
                // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@graph": [
                            {
                                "@type": "BreadcrumbList",
                                "itemListElement": [
                                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.mockqube.com/" },
                                    { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://www.mockqube.com/blog" },
                                    { "@type": "ListItem", "position": 3, "name": "What is MockQube?", "item": "https://www.mockqube.com/blog/what-is-mockqube" }
                                ]
                            },
                            {
                                "@type": "Article",
                                "headline": "What is MockQube?",
                                "description":
                                    "MockQube is an AI-powered mock interview platform for developers to practice DSA with voice, code, and real-time feedback.",
                                "mainEntityOfPage": "https://www.mockqube.com/blog/what-is-mockqube",
                                "image": "https://www.mockqube.com/mockqubelogo.png",
                                "author": { "@type": "Organization", "name": "MockQube" },
                                "publisher": {
                                    "@type": "Organization",
                                    "name": "MockQube",
                                    "logo": { "@type": "ImageObject", "url": "https://www.mockqube.com/mockqubelogo.png" }
                                }
                            }
                        ],
                    }),
                }}
            />
        </PostLayout>
    );
}
