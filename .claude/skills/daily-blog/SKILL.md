---
name: daily-blog
description: Write and publish one MockQube blog post on a topic that is trending right now in coding-interview prep, tech hiring or AI interviewing. Searches the web for current news, picks one angle, writes the post as a new /blog page, wires it into the blog index and sitemap, verifies the build, and opens a pull request. Use when the user types /daily-blog or asks for today's blog post.
---

# daily-blog

Publish ONE post per run. Quality and honesty beat volume: a thin or copied post hurts SEO and trust.
Work through the steps in order. Never merge the PR (the user merges, and that deploys).

Optional argument: a topic or angle the user wants. If given, skip step 2's choice (still research it).

## 1. Orient (read, don't assume)

- Today's date: use the date in the system context. Every date in the post comes from it.
- Read `app/blog/page.tsx` (the `POSTS` array = every existing post) and `ls app/blog`.
- Read `app/blog/what-is-mockqube/page.tsx` and `component/blog/PostLayout.tsx` once. Every post is wrapped in
  `PostLayout` (cream About/Contact look: header, breadcrumb, cover, article card, closing CTA band).
  Never use the old dark Tailwind layout.
- Read the "SEO" bullet in `CLAUDE.md`. Rules from it that matter here: canonical is per page,
  relative to `metadataBase`; JSON-LD needs real URLs; the only shared image is `/mockqubelogo.png`.
- Make sure the working tree is clean and you are on an up-to-date `main`
  (`git status`, `git switch main`, `git pull`). If there are uncommitted changes, stop and ask.

## 2. Find the topic

Follow the topic rules below. The audience and CTA rules (below, and before the build step) apply to everything you write.

1. Run 4 to 6 `WebSearch` queries in one turn, mode "standard", all inside our domain and aimed at the last 7 days, e.g.
   "coding interview news this week", "tech hiring <current month and year>", "<big company> interview process change",
   "campus placement 2026 India IT hiring", "AI interview cheating companies <year>", "LeetCode contest this week".
   Add queries that show discussion: "reddit cscareerquestionsindia <topic>", "hacker news <topic>". Use "extended" only if
   standard returns stale or thin results.
2. Open the 2 or 3 best sources (the `web-fetch` agent, one per URL, asking for specific facts, dates and quotes) and read
   them; a headline alone is never enough. Collect the trend evidence (Gate 2).
3. Shortlist 3 candidates that pass Gate 1. Score each on: recency and evidence of trending, how many of our audience it
   affects right now, searchable phrase, what useful method or example we can add, not already covered in `POSTS`,
   an honest tie to practising out loud.
4. Pick one. Say in one line what you picked and why, show the trend evidence, and list the runners-up. Do not ask the
   user to choose unless every candidate is weak; then say so and stop rather than publish filler.

Also skip a topic that is a one-source rumour, a layoff story about a named person, or needs medical, legal or
financial advice.

### Topic rules: in our domain AND trending right now

A topic must pass BOTH gates, or it is not used.

**Gate 1, in domain.** Directly about coding interviews, DSA, interview prep, software-engineer hiring, campus or
off-campus hiring (India first), AI in technical interviews, or a company's interview-process change. A viral story
outside this domain (general AI news, celebrity tech, politics, layoff gossip) is skipped, however big it is.

**Gate 2, trending now, with evidence.**
- (a) At least one source dated in the last 7 days, ideally the last 72 hours.
- (b) At least 2 independent outlets, or one primary source (a company statement, an official post, a dataset).
- (c) Signs that people are discussing it: results from Reddit (r/cscareerquestionsindia, r/csMajors, r/leetcode,
  r/developersIndia), Hacker News, LinkedIn or X posts, or a cluster of news coverage.
Write down the evidence in one line per point. Never call a topic "viral" without it; say "covered by X and Y
in the last N days, discussed on Z". If nothing passes within 7 days, widen to 30 days ONCE and say so. If still
nothing, stop and tell the user. Do not fall back to an evergreen or off-domain post.

**Reach.** Prefer the candidate that the most readers of our audience are affected by right now, and whose natural
search phrase people actually type (for example a company name plus "interview" plus the new thing). Put that phrase
in the title and an H2. The post must add something the sources do not: a method, a worked example, a plan.

### Audience

Write for: final-year CS students, fresh graduates and engineers with 0 to 3 years of experience who are preparing
for product-company and FAANG-style coding interviews, mainly in India, reading in English. They are short on time,
anxious, price-sensitive, and want a plan they can start tonight.
- Lead with the reader's problem or question. Use their words in the title and headings (what they would type into Google).
- Give India-relevant context where it exists (campus drives, off-campus hiring, IT-services versus product companies)
  and say plainly when something is US-only.
- No staff-level, management or senior system-design content. Keep examples at their level (arrays, strings, hash maps,
  two pointers, binary search, basic trees and graphs).
- No jargon without a one-line everyday explanation.

## 3. Write the post

Length: a real, long-form blog post. Minimum 2,600 words of prose (code blocks not counted); aim for 2,800 to 3,500,
never under 2,600. Short posts are a failure, not a style. Length must come from substance, never padding:
more worked examples, a step-by-step method, common mistakes, a sample exchange, a practice plan, and a fuller FAQ.
Do not add unverified facts to reach a word count.

Structure (in this order, adapt to the topic):
1. `p.lead` short version (2 to 3 sentences).
2. An "In this post" `div.callout` with an `ol` of links to the `<h2 id>`s (compact table of contents).
3. What is happening: the news, straight, with source links and a fair-warning callout about what is reported vs official.
4. Context: who does what / how the landscape splits, from the sources only (`div.cards` works well).
5. 3 to 4 skill or concept sections. Each one: what it is, why interviewers care, a method (numbered steps),
   at least one fully worked example with correct code or numbers (verify by running it), the common mistake,
   and what to say out loud.
6. A clearly labelled invented sample exchange or scenario when it helps (say it is invented, not a real transcript).
7. A common-mistakes list (about 7 items), a short honest section on rules and ethics when relevant.
8. A 7-day practice plan or "what to do this week" list.
9. FAQ (5 to 6 questions, visible and in JSON-LD from one array), then Sources.
Use 8 to 11 `<h2>`s. CTAs: follow the CTA rules (at most one mid-article CTA, plus the closing band). Set `readTime` honestly: prose words divided by 200, rounded, "~N min read".
Write for the audience defined above: concrete, plain, no hype.

Voice (this is the house style, apply it to the whole post):
- Plain words. Short sentences. If a jargon term is needed, explain it the first time in one everyday
  sentence, ideally with a real-life comparison (queues at a canteen, a stack of plates, a phone book).
- Sarcastic and funny, like a friend who has survived many bad interviews and is mildly annoyed at the
  industry. Dry one-liners, mock-serious understatement, the occasional "congratulations, you played
  yourself". Aim the sarcasm at situations, buzzwords, hiring theatre, bad advice, and at ourselves
  (including MockQube). Never at the reader, never at individuals, never at a group of people, and
  nothing about layoffs that makes light of people losing jobs.
- The jokes carry the lesson, they don't replace it. For every concept: say what it is, why interviewers
  care, a small worked example (with real, correct code or numbers where relevant), the common mistake,
  and what to say out loud in the interview. A reader should finish able to explain it to someone else.
  If a section is only jokes, cut it or fill it with substance.
- Roughly one joke per paragraph at most. Keep headings clear and searchable (a funny subtitle is fine,
  but the H1 and H2s still contain the real keywords). Sarcasm must never make a fact less accurate:
  state the fact straight, then mock around it.
- No insults, no swearing, no jokes about caste, religion, gender, nationality, colleges, or disability.
  Keep it safe for a student audience in India and elsewhere.

Honesty rules (these are not optional):
- Write in your own words. Never copy sentences from sources. At most one short quote (under 15 words),
  attributed.
- Every number or claim about the news comes from a source you actually opened. Link sources inline
  as normal anchors (`rel="noopener noreferrer"`) and add a short "Sources" list at the end.
  If you could not verify something, leave it out.
- No invented statistics, quotes, testimonials, salary numbers or "studies show".
- Claims about MockQube must match `CLAUDE.md` (what the product really does and the real plans/limits).
  Do not promise offers, results or features that do not exist. Mention MockQube once or twice where it
  genuinely helps (practising out loud, getting a scored report), not in every paragraph.
- Do not name or judge private individuals. Companies are fine when stated from sources.
- If the post includes code (patterns, snippets), run or reason it through and make sure it is correct.

### CTA rules (to the point)

- One goal: get the right reader to try a free mock interview (`/start-interview`). Use `/pricing` only when the
  post is about cost or plans.
- At most 2 calls to action per article: one right after the reader has learned a method (the moment of intent), and
  one at the end. None in the opening paragraphs or before the first real value.
- Button or link text = verb + outcome, 2 to 5 words, specific ("Start a free mock", "Try this out loud"). Never
  "Click here", "Learn more", "Submit" or hype.
- One lead line of 20 words or fewer that ties to what they just read and names the next step ("You just traced a bug
  on paper. Do it out loud in a 15-minute mock."). Add at most one fact line about the free plan, taken from
  `CLAUDE.md`. No slogans, guilt, urgency, fake scarcity, or promises of results.
- One primary button per call to action; a second link only when it serves a different need (pricing).
- Tone: the lead line gets a light dose of the house sarcasm, one dry quip at most, aimed at the situation or at
  ourselves, never at the reader ("Reading about bugs is cute. Finding one out loud, with a timer, is the interview.").
  The button text stays plain and clear. The quip must never hide the next step or make a claim about results.
- Every call to action carries its tracking (`data-track` on the site, UTM parameters on Medium).

The closing band in `PostLayout` is the end call to action. If its fixed wording breaks these rules for this post, say so in
your final message (do not edit `PostLayout` yourself).

## 4. Build the page

Slug: lowercase, hyphenated, 3 to 6 words, includes the main keyword, no date in it.

1. Create `app/blog/<slug>/page.tsx`: export `metadata`, then render
   `<PostLayout title tag dateISO dateLabel readTime lede cover coverAlt endWhere="blog_<short_slug>_end">`
   with the article as children. Write the body as plain `<h2>`, `<h3>`, `<p>`, `<ul>`, `<ol>`, `<pre>`,
   `<hr/>` and these helper classes (styled in `component/site/site.css`): `p.lead`, `div.callout` with a `<b>`
   title, `div.cards > div.card`, `<details><summary>` for FAQs, `span.tip`, `p.acts` holding `a.btn.sm` buttons.
   Put `id`s on `<h2>`s you link to. Render any FAQ visibly (not only in JSON-LD), from one array used for both.
   Page details:
   - `metadata`: title under 60 chars, description 140 to 160 chars, `alternates.canonical` as
     `https://www.mockqube.com/blog/<slug>` (matches the other posts), OpenGraph `type: "article"`
     with `publishedTime` set to today's ISO date, image `/mockqubelogo.png`.
   - JSON-LD `BlogPosting` (`datePublished` and `dateModified` = today, real `url`, `author` and
     `publisher` copied from the existing posts) plus `BreadcrumbList` Home / Blog / post.
   - JSON-LD scripts go inside the PostLayout children.
   - Images: see "Images" below. Do not hotlink or download photos from the web.
2. CTAs that lead into the app must carry tracking:
   `data-track="cta_click" data-track-where="blog_<short_slug>_<position>"` (positions like `top`, `mid`,
   `bottom`). At most one CTA in the body, placed after a method (never above the first real value); the closing band is the other. Point to `/start-interview` (or `/pricing` only for cost posts).
3. Add the post to the TOP of `POSTS` in `app/blog/page.tsx` (newest first): `slug`, `tag`, `title`,
   `blurb` (one sentence), `meta` ("N min read · Dec 16, 2026" style using today's date).
4. Add `{ path: "/blog/<slug>", changeFrequency: "monthly", priority: 0.7 }` to `app/sitemap.ts`.
5. Do not touch other files. No new dependencies.

### Images

Every post gets a generated cover, made in code (no stock photos, no AI art, no copyrighted images):

1. `app/blog/<slug>/opengraph-image.tsx`: a `next/og` `ImageResponse` (`runtime = "edge"`,
   `size = { width: 1200, height: 630 }`, `contentType = "image/png"`, `alt` = the post title).
   Style (site palette): night background #14131A, sun (#FFB43A) accent, the post’s tag as a sun pill,
   a gradient disc (sun, blush, violet, cobalt) at the top right, the title in large bold light text (#F3F0EA) (max 3 lines; shorten the title for the image if needed), "MockQube" wordmark bottom left.
   Satori only supports flexbox and inline styles, and only the default font; every element with more
   than one child needs `display: "flex"`. Copy the approach of `app/api/og/session/[slug]` if unsure.
2. `app/blog/<slug>/twitter-image.tsx` that re-exports from `./opengraph-image`
   (`export { default, alt, size, contentType, runtime } from "./opengraph-image";`).
3. In `metadata`, do NOT set `openGraph.images` or `twitter.images` for this post (the files above are
   picked up automatically; setting both can override them). Keep `twitter.card: "summary_large_image"`.
4. Pass `cover="/blog/<slug>/opengraph-image"` and `coverAlt` to `PostLayout` (it renders the hero image), and
   add `cover` to the post's entry in `POSTS` so the index card shows it. In the JSON-LD set `image` to `https://www.mockqube.com/blog/<slug>/opengraph-image`.
5. Optional: when the post explains a process or a data structure, add ONE small inline SVG diagram
   you draw yourself (boxes and arrows, in the cream/ink/cobalt palette, with `role="img"` and an `aria-label`). Only if it
   makes the idea clearer; never decorative.
6. Real photos or screenshots are not used unless the user supplies them.

## 5. Verify (all must pass before committing)

1. `npx tsc --noEmit` is clean, and the rendered prose (code blocks excluded) is at least 2,600 words: count it from the
   fetched HTML with a small Node script. Under 2,600, expand with substance and re-check; do not publish a shorter post.
2. Start the dev server on a free port (background), then check `/blog/<slug>` and `/blog`:
   status 200, the `<title>`, the canonical link, the JSON-LD parses as JSON, the post appears on the
   index, and `/sitemap.xml` lists it. Use `curl` and a small Node script; stop the server afterwards.
3. Fetch `/blog/<slug>/opengraph-image`: it must return 200 with `content-type: image/png`. Confirm the
   page HTML has an `og:image` and a `twitter:image` pointing at it. Open the image in the browser once
   and check the title is not cut off.
4. Optional but preferred: screenshot the page with the Chrome tools and look at it once.
5. Re-read the finished text for tone (funny but never mean, plain words, each concept actually
   explained, not just joked about) and for: invented facts, copied phrasing, broken links (open each external
   link's source again if unsure), and promises about MockQube that are not true.

If any check fails and you cannot fix it quickly, stop, report it, and do not open a PR.

## 6. Hand off as a pull request

1. `git switch -c blog/<slug>`; stage only these files (the new page and its two image files,
   `app/blog/page.tsx`, `app/sitemap.ts`); commit as `Blog: <post title>`. End the commit message with the Co-Authored-By
   line given in the system reminder.
2. `git push -u origin blog/<slug>`, then `gh pr create` with a body that has: the topic and why it is
   trending, the source links, the runners-up, and what was verified. End the body with the
   "Generated with Claude Code" line from the system reminder.
3. Never merge. Tell the user: the PR link, the post title, the 3-line summary, and that merging
   publishes it (Vercel deploys from `main`).

## Final message to the user

Keep it short: topic and why, PR link, anything uncertain that they should eyeball (a claim, a source,
a CTA). If you published nothing, say why in one line.

## Notes for the user (not for Claude)

- Run it daily by typing `/daily-blog`, optionally with a topic: `/daily-blog AI interview cheating`.
- To run it automatically each day, ask Claude to set it up with the `schedule` skill; it will still stop at a PR.
