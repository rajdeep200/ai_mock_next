// app/blog/ai-assisted-coding-interview-prep/page.tsx
import Link from "next/link";
import type { Metadata } from "next";
import PostLayout from "@/component/blog/PostLayout";

const SLUG = "ai-assisted-coding-interview-prep";
const URL = `https://www.mockqube.com/blog/${SLUG}`;
const TITLE = "Google’s AI-Assisted Coding Interview: How to Prepare";
const DESC =
  "Google is reportedly piloting a coding round where you read, debug and optimise code with Gemini. Here is what it tests and how to prepare.";
const DATE = "2026-12-16";

export const metadata: Metadata = {
  title: "Google AI-Assisted Coding Interview: How to Prepare",
  description: DESC,
  keywords: [
    "AI-assisted coding interview",
    "Google code comprehension interview",
    "coding interview with AI",
    "Meta AI-enabled coding round",
    "coding interview prep",
  ],
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    url: URL,
    title: TITLE,
    description: DESC,
    siteName: "MockQube",
    publishedTime: DATE,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
  authors: [{ name: "MockQube Team", url: "https://www.mockqube.com/about" }],
};

const FAQ: { q: string; a: string }[] = [
  {
    q: "Is DSA dead because interviews now allow AI?",
    a: "No. In an interviewing.io survey, none of the 52 FAANG respondents said their company had moved away from algorithmic questions. The AI-assisted round is added next to the classic rounds, not instead of all of them.",
  },
  {
    q: "Will every Google interview now include AI?",
    a: "Not according to what has been reported. The code comprehension round is described as a pilot for junior and mid-level software engineering roles on select US teams, starting in the second half of 2026, with expansion planned only if it works.",
  },
  {
    q: "Do I need to master Gemini specifically?",
    a: "Being comfortable with an AI assistant on real code helps, but the skills reported as graded are not tool tricks: writing a precise prompt, checking the output, and debugging. Those carry over to any assistant.",
  },
];

const BUGGY = `function longestUnique(s: string): number {
  const seen = new Map<string, number>(); // char -> last index
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (seen.has(ch)) left = seen.get(ch)! + 1;   // <- suspicious
    seen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
// longestUnique("abba") returns 3. The right answer is 2.`;

const FIXED = `if (seen.has(ch)) left = Math.max(left, seen.get(ch)! + 1);`;

export default function Page() {
  return (
    <PostLayout
      title={TITLE}
      tag="Interview news"
      dateISO={DATE}
      dateLabel="Dec 16, 2026"
      readTime="~7 min read"
      lede="Interviews now come with an AI assistant. Congratulations: you are expected to be better at your job than the assistant, while using it. Here is what the new rounds reportedly test, and how to practise."
      cover={`/blog/${SLUG}/opengraph-image`}
      coverAlt="Cover card: Google's AI-assisted coding interview, how to prepare"
      endWhere="blog_ai_round_end"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BlogPosting",
                headline: TITLE,
                description: DESC,
                datePublished: DATE,
                dateModified: DATE,
                mainEntityOfPage: URL,
                image: `${URL}/opengraph-image`,
                author: { "@type": "Organization", name: "MockQube" },
                publisher: {
                  "@type": "Organization",
                  name: "MockQube",
                  logo: { "@type": "ImageObject", url: "https://www.mockqube.com/mockqubelogo.png" },
                },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: "https://www.mockqube.com/" },
                  { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.mockqube.com/blog" },
                  { "@type": "ListItem", position: 3, name: TITLE, item: URL },
                ],
              },
              {
                "@type": "FAQPage",
                mainEntity: FAQ.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              },
            ],
          }),
        }}
      />

      <p className="lead">
        <strong>Short version:</strong> Google is reportedly piloting a round where you get an existing codebase and an
        AI assistant, and you have to read, debug and optimise it. Meta has reportedly added something similar. The
        skills that matter are reading code you did not write, checking what the AI tells you, and explaining your
        thinking out loud.
      </p>

      <h2 id="whats-happening">What is actually happening (and what is not)</h2>
      <p>
        Let us separate the facts from the vibes. According to{" "}
        <a
          href="https://finance.yahoo.com/sectors/technology/articles/asking-kid-math-test-without-151500986.html"
          target="_blank"
          rel="noopener noreferrer"
        >
          a May 2026 report
        </a>{" "}
        based on an internal document seen by Business Insider, Google is rolling out a pilot called “code
        comprehension” for software engineering interviews. Candidates are asked to read, debug and optimise an
        existing codebase, using an approved assistant, which a Google spokesperson confirmed is Gemini. Google’s VP of
        recruiting described the pilot as making interviews more reflective of how teams work in the AI era.
      </p>
      <ul>
        <li>It starts in the second half of 2026 and is a <strong>pilot</strong>, not a company-wide rule.</li>
        <li>It targets <strong>junior and mid-level</strong> roles on select US teams, with expansion planned if it works.</li>
        <li>
          Interviewers reportedly grade “AI fluency”: prompt engineering, output validation and debugging. Per a{" "}
          <a
            href="https://careers.northeastern.edu/blog/2026/05/13/googles-ai-assisted-coding-interview-2026-guide/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Northeastern careers guide
          </a>
          , communication still counts, and candidates who leaned on the AI without showing their own understanding got
          negative feedback.
        </li>
      </ul>
      <p>
        What this is <em>not</em>: proof that algorithms are dead. In an{" "}
        <a
          href="https://interviewing.io/blog/how-is-ai-changing-interview-processes-not-much-and-a-whole-lot"
          target="_blank"
          rel="noopener noreferrer"
        >
          interviewing.io survey
        </a>{" "}
        with 67 responses, none of the 52 from FAANG companies said their company had moved away from algorithmic
        questions. A{" "}
        <a
          href="https://formation.dev/blog/3-ways-ai-has-changed-faang-interviews-in-2026"
          target="_blank"
          rel="noopener noreferrer"
        >
          Formation guide
        </a>{" "}
        says candidates report an “AI-enabled” round as a separate slot at Meta, next to the classic DSA round. So the
        honest summary is: the old rounds stay, a new one is added. Double the fun.
      </p>
      <div className="callout">
        <b>A fair warning</b>
        <p>
          Most of these details come from an internal document and candidate reports, not from an official job-seeker
          guide. Formats change. Treat this as a direction, not a syllabus.
        </p>
      </div>

      <h2 id="read-code">Skill 1: reading code you did not write</h2>
      <p>
        Most of us practise writing code into an empty editor, which is lovely and also not what a job looks like. A
        real job is mostly opening a file somebody else wrote at 2 a.m. and asking “why is this like this?”. Reading
        unfamiliar code is like walking into a flat your roommate “organised”: everything is somewhere, none of it is
        where you would look.
      </p>
      <p>Here is a classic. It is meant to return the length of the longest substring with no repeated characters:</p>
      <pre>
        <code>{BUGGY}</code>
      </pre>
      <p>
        The method that works every time: do not stare, <strong>run a tiny example by hand</strong>. Take{" "}
        <code>&quot;abba&quot;</code>. After the two b’s, <code>left</code> becomes 2. Then we meet the last{" "}
        <code>a</code>, whose previous index was 0, so <code>left</code> becomes 1. It moved <em>backwards</em>, back
        into a window that already had a repeated b. The window is now “bba”, length 3. Wrong.
      </p>
      <p>
        The window’s left edge should never move left. The fix is one word of logic:
      </p>
      <pre>
        <code>{FIXED}</code>
      </pre>
      <p>
        Why interviewers care: spotting this shows you understand the <em>invariant</em> (the window must stay free of
        repeats), not just the shape of the code. What to say out loud: “I’ll trace a small input where a character
        repeats after the window has already moved past its old position.”
      </p>

      <p className="acts">
        <Link
          href="/start-interview"
          className="btn sm"
          data-track="cta_click"
          data-track-where="blog_ai_round_mid"
        >
          Practise explaining code out loud
        </Link>
      </p>

      <h2 id="use-ai">Skill 2: using the AI without handing it the steering wheel</h2>
      <p>
        An AI assistant is a very confident intern. It is fast, it never gets tired, and it will tell you a wrong
        thing with exactly the same calm voice as a right thing. The round reportedly rewards the opposite of blind
        trust. A workflow that holds up:
      </p>
      <ol>
        <li><strong>Form a hypothesis first.</strong> “I think the left pointer can go backwards.” You, not the AI, found the suspect.</li>
        <li><strong>Ask a narrow question.</strong> “Does this loop ever decrease <code>left</code>? Trace &quot;abba&quot;.” Not “fix my code”.</li>
        <li><strong>Check the answer yourself.</strong> Run the tiny example. If the AI’s fix passes your test, good. If not, you just caught a bug in the intern.</li>
        <li><strong>Keep ownership.</strong> Use it for small, well-defined jobs (a test case, a helper), and keep the overall plan in your head.</li>
      </ol>
      <p>
        The common mistake is pasting the whole problem in and reading the answer aloud like a news anchor. That shows
        the interviewer how fast you can paste, which is a skill nobody has ever been hired for.
      </p>

      <h2 id="narrate">Skill 3: narrating while you do it</h2>
      <p>
        Communication does not go away in an AI round, it gets more important, because the interviewer cannot see your
        thinking in the code, only in your words. Three sentences cover most of it:
      </p>
      <div className="callout">
        <b>Say these out loud</b>
        <ul>
          <li>“My hypothesis is…, because…” (shows reasoning)</li>
          <li>“I’m asking the assistant to… and I’ll verify by…” (shows control)</li>
          <li>“That output looks plausible, but let me test it on… ” (shows you do not trust it blindly)</li>
        </ul>
      </div>
      <p>
        This is exactly the habit that is hardest to build by reading blog posts, including this one. You have to
        actually say it, to something, while the clock runs. MockQube’s AI interviewer is built for that part: you
        talk through a DSA problem, write code if you want, and get a scored report. To be clear, it does not copy
        Google’s code comprehension round. It trains the thinking-aloud muscle that round leans on.
      </p>

      <h2 id="this-week">What to do this week</h2>
      <ul>
        <li>Pick 3 solutions you did not write (accepted answers, a friend’s code) and explain each aloud, line by line.</li>
        <li>Plant a bug in a solution you know well, leave it for a day, then find it by tracing a tiny input.</li>
        <li>Try an AI assistant on a real bug, with the four-step workflow above. Write down one thing it got wrong.</li>
        <li>Keep your DSA basics warm. The classic rounds are not going anywhere.</li>
        <li>Do one timed mock where you narrate everything, then listen to what you skipped.</li>
      </ul>

      <h2 id="faq">FAQ</h2>
      {FAQ.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}

      <h2 id="sources">Sources</h2>
      <ul>
        <li>
          <a href="https://finance.yahoo.com/sectors/technology/articles/asking-kid-math-test-without-151500986.html" target="_blank" rel="noopener noreferrer">
            Google will let candidates use AI in interviews (Yahoo Finance, May 14, 2026)
          </a>
        </li>
        <li>
          <a href="https://careers.northeastern.edu/blog/2026/05/13/googles-ai-assisted-coding-interview-2026-guide/" target="_blank" rel="noopener noreferrer">
            Google’s AI-assisted coding interview guide (Northeastern careers, May 2026)
          </a>
        </li>
        <li>
          <a href="https://interviewing.io/blog/how-is-ai-changing-interview-processes-not-much-and-a-whole-lot" target="_blank" rel="noopener noreferrer">
            How is AI changing interview processes? (interviewing.io)
          </a>
        </li>
        <li>
          <a href="https://formation.dev/blog/3-ways-ai-has-changed-faang-interviews-in-2026" target="_blank" rel="noopener noreferrer">
            3 ways AI has changed FAANG interviews in 2026 (Formation, May 2026)
          </a>
        </li>
      </ul>
    </PostLayout>
  );
}
