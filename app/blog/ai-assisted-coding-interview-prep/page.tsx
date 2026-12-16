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
  {
    q: "What if the interview says no AI?",
    a: "Then you do not use it, full stop. Many rounds still ban AI, and interviewers are actively watching for it: 81% of the interviewers in the interviewing.io survey said they had suspected a candidate of using AI to cheat. Ask about the rules before the interview and follow them.",
  },
  {
    q: "How do I practise reading code if I only ever write it?",
    a: "Read accepted solutions and other people’s pull requests, then explain them aloud line by line. Plant a bug in code you know and find it a day later by tracing a tiny input. Reading is a separate skill and it improves with reps like any other.",
  },
  {
    q: "Can I use this approach for freshers and campus interviews in India?",
    a: "The reading, verifying and narrating habits help in any technical round, AI or not, because interviewers everywhere listen for reasoning. The AI-assisted round itself is reported as a pilot at specific companies, so check each company’s own process instead of assuming it.",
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

const BUGGY_2 = `// Goal: first index whose value is >= target, or nums.length if there is none.
function lowerBound(nums: number[], target: number): number {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] < target) lo = mid;   // <- look closely
    else hi = mid;
  }
  return lo;
}
// lowerBound([1, 3], 2) never returns.`;

const FIXED_2 = `function lowerBound(nums: number[], target: number): number {
  let lo = 0, hi = nums.length;          // hi is one past the end: "none" is a valid answer
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] < target) lo = mid + 1; // mid is too small, so skip it
    else hi = mid;                        // mid might be the answer, so keep it
  }
  return lo;
}`;

const DIALOGUE = `Interviewer: Here is a function that should return the longest run of unique characters.
             It fails on "abba". You can use the assistant. Go ahead.

You:         Before I ask it anything, let me trace "abba" by hand. I think the
             left pointer can move backwards when a character repeats.
             (traces on the whiteboard or editor) ... yes: left goes 2, then 1.

You:         Hypothesis: left should only ever move forward. I'll ask the assistant
             a narrow question: "Does left ever decrease in this loop? Trace "abba"."

Assistant:   (answers; suggests wrapping the update in Math.max)

You:         That matches my hypothesis, but I won't trust it yet. I'll apply the
             change and run "abba", "abcabcbb", "bbbbb" and an empty string.
             ... all four pass. Complexity is still O(n) time, O(k) space.

Interviewer: Why Math.max and not just a different index?
You:         Because the stored index may point before the current window...`;

export default function Page() {
  return (
    <PostLayout
      title={TITLE}
      tag="Interview news"
      dateISO={DATE}
      dateLabel="Dec 16, 2026"
      readTime="~13 min read"
      lede="Interviews now come with an AI assistant. Congratulations: you are expected to be better at your job than the assistant, while using it. Here is what the new rounds reportedly test, with worked examples, a practice plan and everything we could verify."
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
        thinking out loud. The rest of this post is how to build each one.
      </p>

      <div className="callout">
        <b>In this post</b>
        <ol>
          <li><a href="#whats-happening">What is actually happening (and what is not)</a></li>
          <li><a href="#landscape">Who allows AI, who does not</a></li>
          <li><a href="#graded">What interviewers are reportedly grading</a></li>
          <li><a href="#read-code">Skill 1: reading code you did not write</a></li>
          <li><a href="#use-ai">Skill 2: using the AI without handing it the wheel</a></li>
          <li><a href="#narrate">Skill 3: narrating while you do it</a></li>
          <li><a href="#mistakes">Seven mistakes that cost points</a></li>
          <li><a href="#no-ai">When the rules say no AI</a></li>
          <li><a href="#seven-days">A 7-day practice plan</a></li>
          <li><a href="#faq">FAQ</a></li>
        </ol>
      </div>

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
        questions. So the honest summary is: the old rounds stay, a new one is added. Double the fun.
      </p>
      <div className="callout">
        <b>A fair warning</b>
        <p>
          Most of these details come from an internal document and candidate reports, not from an official job-seeker
          guide. Formats change. Treat this as a direction, not a syllabus.
        </p>
      </div>

      <h2 id="landscape">Who allows AI, who does not</h2>
      <p>
        “Interviews allow AI now” is the kind of sentence that is true in one company and hilariously false in the
        next. Here is the picture the sources paint, with the caveat that each one is a small slice.
      </p>
      <div className="cards">
        <div className="card">
          <h3>Google</h3>
          <p>
            A reported pilot of a code comprehension round with Gemini for junior and mid-level roles on select US teams.
            Not a blanket policy.
          </p>
        </div>
        <div className="card">
          <h3>Meta</h3>
          <p>
            Candidates report a separate “AI-enabled” coding round next to the classic one, per a{" "}
            <a
              href="https://formation.dev/blog/3-ways-ai-has-changed-faang-interviews-in-2026"
              target="_blank"
              rel="noopener noreferrer"
            >
              Formation guide
            </a>
            . interviewing.io also reports Meta requiring screen sharing and using cheating detection.
          </p>
        </div>
        <div className="card">
          <h3>Startups</h3>
          <p>
            More willing to change. Most startup respondents in the interviewing.io survey said AI meaningfully changed
            their process, some dropping algorithm questions and take-homes for AI-assisted rounds.
          </p>
        </div>
      </div>
      <p>
        The practical lesson: <strong>ask your recruiter</strong> which format you are getting. “Is AI allowed, which
        tool, and is it the same round as the algorithms one?” is a normal question and nobody will think less of you.
        Surprises are for birthdays.
      </p>

      <h2 id="graded">What interviewers are reportedly grading</h2>
      <p>
        The Formation guide lists four things for AI-assisted rounds in general (not only at one company): prompt
        quality, task decomposition, error detection and verification discipline. It also says the problems are not
        dramatically harder than traditional DSA problems. Translating that into plain words:
      </p>
      <ul>
        <li><strong>Prompt quality:</strong> can you ask a question that is specific enough to get a useful answer?</li>
        <li><strong>Task decomposition:</strong> can you split a big job into small jobs and hand over only the safe ones?</li>
        <li><strong>Error detection:</strong> can you notice when something (your code or the AI’s) is wrong?</li>
        <li><strong>Verification discipline:</strong> do you check before you trust, every single time?</li>
      </ul>
      <p>
        Notice what is missing: “how fast can you type a prompt”. Nobody is grading speed-pasting. The round is a
        window into whether you would be a safe person to give production access to a very fast, very confident
        assistant. Spoiler: the safe person is the one who checks.
      </p>

      <h2 id="read-code">Skill 1: reading code you did not write</h2>
      <p>
        Most of us practise writing code into an empty editor, which is lovely and also not what a job looks like. A
        real job is mostly opening a file somebody else wrote at 2 a.m. and asking “why is this like this?”. Reading
        unfamiliar code is like walking into a flat your roommate “organised”: everything is somewhere, none of it is
        where you would look.
      </p>

      <h3>A five-step reading routine</h3>
      <ol>
        <li><strong>State the contract.</strong> What goes in, what should come out? Say it in one sentence before you read a line.</li>
        <li><strong>Find the invariant.</strong> An invariant is something that must stay true the whole time, like “this window never contains a repeated character”. Most bugs are a line that breaks it.</li>
        <li><strong>Trace a tiny input by hand.</strong> Two to four elements, picked to be awkward (a repeat, a duplicate, the smallest case). Write the variables down after each step.</li>
        <li><strong>List suspects.</strong> Which two or three lines touch the invariant or the loop bounds? Look there first.</li>
        <li><strong>Probe the edges.</strong> Empty input, one element, all equal, already sorted, the biggest value.</li>
      </ol>

      <h3>Worked example 1: the window that walks backwards</h3>
      <p>This is meant to return the length of the longest substring with no repeated characters:</p>
      <pre>
        <code>{BUGGY}</code>
      </pre>
      <p>
        Apply the routine. Contract: longest repeat-free substring length. Invariant: the window from{" "}
        <code>left</code> to <code>right</code> never contains a repeat. Now trace <code>&quot;abba&quot;</code>. After
        the two b’s, <code>left</code> becomes 2. Then we meet the last <code>a</code>, whose previous index was 0, so{" "}
        <code>left</code> becomes 1. It moved <em>backwards</em>, back into a window that already had a repeated b. The
        window is now “bba”, length 3. Wrong.
      </p>
      <p>The left edge should never move left. The fix is one word of logic:</p>
      <pre>
        <code>{FIXED}</code>
      </pre>
      <p>
        Why interviewers care: spotting this shows you understand the <em>invariant</em>, not just the shape of the
        code. What to say out loud: “I’ll trace a small input where a character repeats after the window has already
        moved past its old position.”
      </p>

      <h3>Worked example 2: the loop that never ends</h3>
      <p>
        Different flavour of bug. This one is supposed to find the first index whose value is at least{" "}
        <code>target</code> in a sorted array, or the array length if there is none:
      </p>
      <pre>
        <code>{BUGGY_2}</code>
      </pre>
      <p>
        Trace <code>[1, 3]</code> with target 2. Start: <code>lo = 0</code>, <code>hi = 1</code>. The middle is 0, and{" "}
        <code>nums[0] = 1</code> is less than 2, so <code>lo = mid</code>, which is 0. Nothing changed. Same state,
        same next step, forever. The program is not wrong, it is just very committed.
      </p>
      <p>
        The rule to remember: in a binary search, <strong>every branch must shrink the range</strong>. If{" "}
        <code>mid</code> is too small, the answer cannot be <code>mid</code>, so you skip it with{" "}
        <code>lo = mid + 1</code>. There is a second, quieter bug too: with <code>hi = nums.length - 1</code> the
        function can never answer “none of them”, so an array where every value is too small gets the wrong index.
        Making <code>hi</code> one past the end fixes both:
      </p>
      <pre>
        <code>{FIXED_2}</code>
      </pre>
      <p>
        What to say out loud: “Each branch has to shrink the range, otherwise this can loop forever. In the first
        branch <code>lo</code> stays at <code>mid</code> when the range has two elements.” That sentence tells the
        interviewer you know the single most common binary search failure, which is worth more than the fix itself.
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

      <h3>Prompts: weak versus useful</h3>
      <div className="cards">
        <div className="card">
          <h3>Weak</h3>
          <p>“Fix this.” “Why doesn’t this work?” “Solve it.” These hand over the thinking, and you cannot grade what you did not do.</p>
        </div>
        <div className="card">
          <h3>Better</h3>
          <p>“Does <code>left</code> ever decrease in this loop? Trace <code>&quot;abba&quot;</code> and show each value.” It tests your hypothesis.</p>
        </div>
        <div className="card">
          <h3>Best</h3>
          <p>“Write five tricky test inputs for this function, including empty and all-equal. Do not change the code.” A bounded job you can verify.</p>
        </div>
      </div>

      <h3>A verification checklist you can run in two minutes</h3>
      <ul>
        <li>Run the original failing input. Does the output now match what you expect, by your own calculation?</li>
        <li>Run the awkward ones: empty, one element, all equal, a repeat at the very end.</li>
        <li>Re-read the changed line alone. Can you explain why it is right without the AI’s explanation?</li>
        <li>State the time and space cost out loud. Did the “fix” quietly make it slower?</li>
        <li>Check what else changed. Assistants sometimes “improve” lines you did not ask about.</li>
      </ul>

      <h3>What a good exchange sounds like</h3>
      <p>
        Here is an invented example (not a transcript of a real interview) of the rhythm to aim for: hypothesis,
        narrow question, verification, explanation.
      </p>
      <pre>
        <code>{DIALOGUE}</code>
      </pre>
      <p>
        Count how many times the human did the thinking: the trace, the hypothesis, the verification, the
        explanation. The assistant did one small, checkable thing. That ratio is the whole game.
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
          <li>“That output looks plausible, but let me test it on…” (shows you do not trust it blindly)</li>
        </ul>
      </div>
      <p>
        Two habits make this easier. First, <strong>narrate before you act</strong>, not after: “I’m going to trace
        this with two elements” takes five seconds and gives the interviewer something to follow. Second, make
        silence purposeful: “Give me a moment to trace this” beats twenty seconds of nothing that looks like panic.
      </p>
      <p>
        This is exactly the habit that is hardest to build by reading blog posts, including this one. You have to
        actually say it, to something, while the clock runs. MockQube’s AI interviewer is built for that part: you
        talk through a DSA problem, write code if you want, and get a scored report. To be clear, it does not copy
        Google’s code comprehension round. It trains the thinking-aloud muscle that round leans on.
      </p>

      <h2 id="mistakes">Seven mistakes that cost points</h2>
      <ol>
        <li><strong>Pasting the whole problem and reading the answer aloud.</strong> This shows how fast you can paste, which nobody has ever been hired for.</li>
        <li><strong>Trusting the first answer.</strong> Confidence is not correctness.</li>
        <li><strong>Going silent while you wait.</strong> Narrate the waiting.</li>
        <li><strong>Not testing.</strong> “Looks right” is not a test.</li>
        <li><strong>Accepting changes you cannot explain.</strong> If you cannot defend a line, do not keep it.</li>
        <li><strong>Forgetting complexity.</strong> The AI’s fix may work and be slower.</li>
        <li><strong>Treating AI as a replacement for the basics.</strong> Reading a binary search bug needs you to know binary search.</li>
      </ol>

      <h2 id="no-ai">When the rules say no AI</h2>
      <p>
        Everything above applies only where the interviewer says the assistant is allowed. Plenty of rounds still ban
        it, and interviewers are paying attention: in the interviewing.io survey, 81% said they had suspected a
        candidate of using AI to cheat, and about a third said they had caught one. Hidden tools are against the rules,
        and getting caught is a bad way to start a career. Ask what is allowed, follow it, and use the practice time to
        get good enough that you do not need a shortcut. The reading and narrating skills pay off either way.
      </p>

      <h2 id="seven-days">A 7-day practice plan</h2>
      <ul>
        <li><strong>Day 1:</strong> Read three accepted solutions you did not write. Explain each aloud, line by line.</li>
        <li><strong>Day 2:</strong> Plant a bug in a solution you know. Leave it. Find it tomorrow by tracing.</li>
        <li><strong>Day 3:</strong> Binary search day: write <code>lowerBound</code> from memory, then break it on purpose three ways.</li>
        <li><strong>Day 4:</strong> Take one real bug (yours or a friend’s) and run the four-step AI workflow. Write down one thing the AI got wrong.</li>
        <li><strong>Day 5:</strong> Practise prompts: rewrite five weak prompts as narrow ones, and ask for test inputs instead of fixes.</li>
        <li><strong>Day 6:</strong> Do a timed mock and narrate everything. Listen back for the places you went silent.</li>
        <li><strong>Day 7:</strong> Rest, then redo the hardest bug from the week from scratch, out loud.</li>
      </ul>
      <p>
        If you need a partner for the out-loud parts, a free MockQube mock is 15 minutes, and it will happily listen to
        you explain a sliding window at an hour when no human will.
      </p>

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
