// app/blog/binary-search-beginners-guide/page.tsx
import Link from "next/link";
import type { Metadata } from "next";
import PostLayout from "@/component/blog/PostLayout";

const SLUG = "binary-search-beginners-guide";
const URL = `https://www.mockqube.com/blog/${SLUG}`;
const TITLE = "Binary Search: A Beginner’s Guide for People Who’d Rather Not Scan Every Element";
const DESC =
  "Learn binary search from scratch: the idea, tested JavaScript code, the three bugs behind infinite loops, the variants interviews ask, and practice problems.";
const DATE = "2026-12-17";

export const metadata: Metadata = {
  title: "Binary Search for Beginners: Code, Bugs, Variants",
  description: DESC,
  keywords: [
    "binary search",
    "binary search for beginners",
    "binary search explained",
    "binary search interview questions",
    "binary search code",
    "lower bound",
    "search in rotated sorted array",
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
    q: "Does binary search only work on a sorted array?",
    a: "It needs the data to be ordered, or more generally to have a yes/no property that flips exactly once as you move along the range. On an unsorted array it still runs and still returns an answer, but the answer can be wrong, which is worse than crashing.",
  },
  {
    q: "Why write low + Math.floor((high - low) / 2) instead of (low + high) / 2?",
    a: "In languages with fixed-size integers, such as Java and C++, low + high can overflow and wrap to a negative number. low + (high - low) / 2 never goes above high, so it is safe everywhere. JavaScript numbers are floating point, so the problem only appears near Number.MAX_SAFE_INTEGER, but the habit is free.",
  },
  {
    q: "What is the difference between binary search and lower bound?",
    a: "Plain binary search answers “is it there, and where?” and returns -1 when it is not. Lower bound answers “where would it go?” by returning the first index whose value is greater than or equal to the target. First occurrence, last occurrence and search insert position are all built from it.",
  },
  {
    q: "Does the rotated array code work with duplicate values?",
    a: "Not the version in this guide, which assumes distinct values. With duplicates, arr[low] equal to arr[mid] no longer tells you which half is sorted. The usual fix shrinks the range by one step in that case, which makes the worst case O(n).",
  },
  {
    q: "Is there a built-in binary search?",
    a: "Python ships the bisect module, C++ has std::lower_bound and std::upper_bound, and Java has Arrays.binarySearch. JavaScript has no built-in one for arrays, so you write it. Even where a library exists, interviewers want to see you write the loop.",
  },
  {
    q: "How many steps does binary search need for a billion elements?",
    a: "About 30 in the worst case, because 2 to the power 30 is just over a billion. Each comparison throws away half of what is left.",
  },
];

const LINEAR = `function linearSearch(arr: number[], target: number): number {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1; // up to n comparisons
}`;

const ITERATIVE = `function binarySearch(arr: number[], target: number): number {
  let low = 0;
  let high = arr.length - 1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);

    if (arr[mid] === target) {
      return mid;
    } else if (arr[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1; // not found, and that's a perfectly valid answer
}`;

const RECURSIVE = `function binarySearchRecursive(
  arr: number[],
  target: number,
  low: number = 0,
  high: number = arr.length - 1,
): number {
  if (low > high) return -1;

  const mid = low + Math.floor((high - low) / 2);

  if (arr[mid] === target) return mid;
  if (arr[mid] < target) return binarySearchRecursive(arr, target, mid + 1, high);
  return binarySearchRecursive(arr, target, low, mid - 1);
}`;

const BUG_LOOP = `if (arr[mid] < target) {
  low = mid;   // should be mid + 1
} else {
  high = mid;  // should be mid - 1
}`;

const FIRST = `function firstOccurrence(arr: number[], target: number): number {
  let low = 0, high = arr.length - 1, result = -1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);

    if (arr[mid] === target) {
      result = mid;
      high = mid - 1; // keep looking left for an earlier match
    } else if (arr[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return result;
}`;

const LOWER = `function lowerBound(arr: number[], target: number): number {
  let low = 0, high = arr.length; // note: high starts one past the end

  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (arr[mid] < target) low = mid + 1;
    else high = mid;
  }

  return low; // first index where arr[index] >= target
}`;

const ROTATED = `function searchRotated(arr: number[], target: number): number {
  let low = 0, high = arr.length - 1; // assumes distinct values

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (arr[mid] === target) return mid;

    if (arr[low] <= arr[mid]) {
      // left half is sorted
      if (arr[low] <= target && target < arr[mid]) high = mid - 1;
      else low = mid + 1;
    } else {
      // right half is sorted
      if (arr[mid] < target && target <= arr[high]) low = mid + 1;
      else high = mid - 1;
    }
  }

  return -1;
}`;

const ANSWER_SPACE = `// Koko Eating Bananas: smallest speed k so every pile is finished within h hours.
function minEatingSpeed(piles: number[], h: number): number {
  let lo = 1, hi = Math.max(...piles);

  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const hours = piles.reduce((sum, p) => sum + Math.ceil(p / mid), 0);

    if (hours <= h) hi = mid;  // fast enough: mid might be the answer, keep it
    else lo = mid + 1;         // too slow: mid and everything below it is out
  }

  return lo;
}`;

const DIALOGUE = `You:         Quick questions first. Is the array sorted? Can values repeat?
             What should I return if the target is missing?
Interviewer: Sorted ascending, duplicates possible, return -1.

You:         Then I'll keep the target, if it exists, inside [low, high] at all
             times. Midpoint is low + (high - low) / 2 to avoid overflow.
             If arr[mid] is too small, low moves to mid + 1, never to mid,
             otherwise the range can stop shrinking and loop forever.
             (writes the loop)

You:         Tracing it: [2, 4] with target 4. low 0, high 1, mid 0, 2 < 4,
             low becomes 1. Next mid is 1, match, return 1. Empty array:
             high is -1, the loop never runs, return -1. One element, wrong
             target: range collapses, return -1.
             Time is O(log n), space is O(1).`;

type Step = { low: number; high: number; mid: number; value: number; action: string };

const SAMPLE = [3, 7, 12, 19, 25, 34, 41, 50, 58, 67];
const TARGET = 41;

// Build the walk-through from the algorithm itself, so the table and the diagram cannot drift from the code.
function trace(arr: number[], target: number): Step[] {
  const steps: Step[] = [];
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const value = arr[mid];
    if (value === target) {
      steps.push({ low, high, mid, value, action: `match, return index ${mid}` });
      break;
    }
    if (value < target) {
      steps.push({ low, high, mid, value, action: `${target} > ${value}: discard left half, low = ${mid + 1}` });
      low = mid + 1;
    } else {
      steps.push({ low, high, mid, value, action: `${target} < ${value}: discard right half, high = ${mid - 1}` });
      high = mid - 1;
    }
  }
  return steps;
}

const STEPS = trace(SAMPLE, TARGET);

const COMPLEXITY: [string, string, string][] = [
  ["10", "10", "4"],
  ["1,000", "1,000", "10"],
  ["1,000,000", "1,000,000", "20"],
  ["1,000,000,000", "1,000,000,000", "30"],
];

const PROBLEMS: { n: string; name: string; slug: string; note: string }[] = [
  { n: "704", name: "Binary Search", slug: "binary-search", note: "the plain vanilla version. If you cannot do this one cold, go back to “The code” section. No judgment. Everyone was here once." },
  { n: "35", name: "Search Insert Position", slug: "search-insert-position", note: "this is lowerBound wearing a trench coat." },
  { n: "34", name: "Find First and Last Position of Element in Sorted Array", slug: "find-first-and-last-position-of-element-in-sorted-array", note: "directly exercises the first and last occurrence variants above." },
  { n: "162", name: "Find Peak Element", slug: "find-peak-element", note: "no sorted array in sight, but the range still has a property you can binary search on. A good test of whether you understood the idea or just memorised the template." },
  { n: "33", name: "Search in Rotated Sorted Array", slug: "search-in-rotated-sorted-array", note: "the rotated variant, nearly verbatim. Do it by hand on paper first; it is the one that breaks people who skip tracing examples." },
  { n: "153", name: "Find Minimum in Rotated Sorted Array", slug: "find-minimum-in-rotated-sorted-array", note: "same family, different question." },
  { n: "875", name: "Koko Eating Bananas", slug: "koko-eating-bananas", note: "binary search on the answer space. Solve it and you have graduated from “knows binary search” to “recognises binary search in disguise”, which is what interviews actually test." },
  { n: "4", name: "Median of Two Sorted Arrays", slug: "median-of-two-sorted-arrays", note: "the final boss, rated Hard for a reason. If you can derive it yourself, you do not need this guide. Go write your own, with extra sarcasm." },
];

// Small diagram drawn from the same trace: the live range is tinted, the midpoint is solid.
function RangeDiagram() {
  const x0 = 78, cw = 52, ch = 34, pitch = 74;
  const w = x0 + SAMPLE.length * cw + 10;
  const h = STEPS.length * pitch + 6;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`Binary search for ${TARGET} in a sorted array of ${SAMPLE.length} numbers. The live range shrinks from the whole array to a single cell in ${STEPS.length} steps.`}
      style={{ width: "100%", height: "auto", marginTop: 18 }}
    >
      {STEPS.map((s, r) => {
        const y = r * pitch + 6;
        return (
          <g key={r}>
            <text x={0} y={y + ch / 2 + 5} fontSize="15" fontWeight="700" fill="#16150F">Step {r + 1}</text>
            {SAMPLE.map((v, i) => {
              const live = i >= s.low && i <= s.high;
              const isMid = i === s.mid;
              return (
                <g key={i}>
                  <rect
                    x={x0 + i * cw + 2}
                    y={y}
                    width={cw - 4}
                    height={ch}
                    rx={9}
                    fill={isMid ? "#2B3AF0" : live ? "#DDE1FD" : "#FBF9F6"}
                    stroke={live ? "#2B3AF0" : "#E3DDD3"}
                    strokeWidth={1}
                  />
                  <text
                    x={x0 + i * cw + cw / 2}
                    y={y + ch / 2 + 5}
                    textAnchor="middle"
                    fontSize="15"
                    fontWeight={isMid ? 700 : 500}
                    fill={isMid ? "#fff" : live ? "#16150F" : "#B5AFA3"}
                  >
                    {v}
                  </text>
                </g>
              );
            })}
            <text x={x0 + 2} y={y + ch + 20} fontSize="13" fill="#5C5850">
              {`low ${s.low} · high ${s.high} · mid ${s.mid} (${s.value}) → ${s.value === TARGET ? "found it" : s.value < TARGET ? "go right" : "go left"}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Page() {
  return (
    <PostLayout
      title={TITLE}
      tag="DSA guide"
      dateISO={DATE}
      dateLabel="Dec 17, 2026"
      readTime="~14 min read"
      lede="Linear search checks everything. Binary search checks about twenty things in a million. This guide explains the idea in plain words, gives you tested code, walks through the three bugs that humble everyone once, and covers the variants interviewers really ask."
      cover={`/blog/${SLUG}/opengraph-image`}
      coverAlt="Cover card: binary search for beginners, 20 steps not a million"
      endWhere="blog_binary_search_end"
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
        <strong>Short version:</strong> binary search finds a value in a sorted list by looking at the middle, throwing
        away the half that cannot contain it, and repeating. That turns up to a million comparisons into about twenty.
        The idea takes a minute. Writing it without an infinite loop takes the rest of this guide.
      </p>

      <div className="callout">
        <b>In this guide</b>
        <ol>
          <li><a href="#linear">Why linear search needs an intervention</a></li>
          <li><a href="#sorted">The one rule you cannot break: sort first</a></li>
          <li><a href="#idea">The idea, walked through by hand</a></li>
          <li><a href="#code">The code (iterative and recursive)</a></li>
          <li><a href="#bugs">Three classic bugs that will humble you</a></li>
          <li><a href="#variants">Variants you will actually need</a></li>
          <li><a href="#complexity">Why it is fast: the complexity argument</a></li>
          <li><a href="#out-loud">What to say out loud in the interview</a></li>
          <li><a href="#practice">Practice problems, ranked by how smug you will feel</a></li>
          <li><a href="#week">What to do this week</a></li>
          <li><a href="#faq">FAQ</a></li>
        </ol>
      </div>

      <h2 id="linear">Why linear search needs an intervention</h2>
      <p>
        Here is linear search. You want to find a name in a phone book, so you start at page one and read every entry
        until you hit the one you want. Nobody does this. Nobody has ever done this. And yet it is exactly what the
        “loop through the array and check each item” approach does in code, and plenty of beginner tutorials present it
        as a perfectly reasonable life choice.
      </p>
      <pre><code>{LINEAR}</code></pre>
      <p>
        It is not wrong, exactly. For 10 elements, linear search is fine; honestly, for 10 elements almost anything is
        fine. The trouble starts when your array has a million sorted entries and you check them one by one like you
        are trying to make a bad first impression on your CPU. Linear search is <strong>O(n)</strong>: double the data,
        double the worst-case work. Flat, honest, and about as clever as counting on your fingers.
      </p>
      <p>
        Binary search is the annoyingly efficient friend who glances at the array once and says “it is not in the first
        half” without even looking at most of it. It is <strong>O(log n)</strong>: double the data, and the worst case
        goes up by exactly one extra step. A sorted array of 1,000,000 elements takes linear search up to a million
        comparisons. Binary search needs about 20. Twenty.
      </p>
      <p>
        That is the whole pitch. Everything else in this guide is making sure you can pull it off without the classic
        beginner humiliation of an infinite loop.
      </p>

      <h2 id="sorted">The one rule you cannot break: sort first</h2>
      <p>
        Binary search works by throwing away half the array at every step, based on one assumption: everything to the
        left of a given point is smaller, and everything to the right is bigger (or the reverse, if the array is sorted
        descending). That assumption only holds if the array is already sorted.
      </p>
      <p>
        Run binary search on an unsorted array and it will absolutely still run. It will return an answer. That answer
        will often be wrong, and wrong in a way that looks plausible enough that you will spend forty minutes debugging
        something else before you think to check the one assumption the whole algorithm depends on. It is a classic way
        to get burned, so it gets its own section instead of a footnote.
      </p>
      <p>
        If your data is not sorted and sorting it first is affordable, sort it (O(n log n) with any standard sort),
        then binary search it. If you search the same array repeatedly, that upfront sort pays for itself almost
        immediately. If your data truly cannot be sorted, you do not get to use binary search. Linear search, sadly,
        remains your friend.
      </p>

      <h2 id="idea">The idea, walked through by hand</h2>
      <p>
        You have played the “guess a number between 1 and 100” game. You do not guess 1, then 2, then 3. You guess 50.
        Told “higher”, you guess 75, not 51. Told “lower”, you guess 62. Every guess eliminates half of whatever was
        left. Congratulations, you were doing binary search before you knew its name, and you were doing it for free
        entertainment at a birthday party instead of getting paid for it.
      </p>
      <p>The formal version swaps “a range of numbers” for “a range of array indices”:</p>
      <ol>
        <li>Look at the middle element of the current range.</li>
        <li>If it is the target, you are done. Go celebrate.</li>
        <li>If the target is smaller, the whole right half (including the middle) is useless now. Throw it away and repeat on the left half.</li>
        <li>If the target is bigger, same deal, but discard the left half.</li>
        <li>Keep going until you find it, or the range shrinks to nothing, which means the target is not there.</li>
      </ol>
      <p>
        That is the entire algorithm. Everything from here is bookkeeping, so the computer does it without the
        embarrassing mistakes computers make when you are not specific enough.
      </p>
      <p>
        Take this sorted array and look for <strong>{TARGET}</strong>. Indices run 0 to {SAMPLE.length - 1}:{" "}
        <code>[{SAMPLE.join(", ")}]</code>.
      </p>
      <table>
        <thead>
          <tr><th>Step</th><th>low</th><th>high</th><th>mid</th><th>arr[mid]</th><th>What happens</th></tr>
        </thead>
        <tbody>
          {STEPS.map((s, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>{s.low}</td>
              <td>{s.high}</td>
              <td>{s.mid}</td>
              <td>{s.value}</td>
              <td>{s.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <RangeDiagram />
      <p>
        Four rows, three real decisions, done. Linear search would have plodded through indices 0 to 6, seven checks
        instead of four, and the gap only gets worse as the array grows.
      </p>

      <h2 id="code">The code (iterative and recursive)</h2>
      <p>
        <strong>Iterative version.</strong> This is the one to reach for: it is short, it needs no extra memory, and
        there is no call stack to think about.
      </p>
      <pre><code>{ITERATIVE}</code></pre>
      <p>
        <strong>Recursive version.</strong> Same logic, same correctness, slightly more elegant, and slightly more
        likely to make a senior interviewer nod approvingly before asking you to convert it back to iterative. It is
        not dangerous: each call halves the range, so even a billion elements need only about 30 nested calls. It just
        uses O(log n) memory for them where the loop uses none.
      </p>
      <pre><code>{RECURSIVE}</code></pre>
      <p>
        Run either one on the array from the previous section and you get back <code>6</code>. If you get anything
        else, your implementation disagrees with reality, and reality, annoyingly, is usually right.
      </p>

      <h2 id="bugs">Three classic bugs that will humble you</h2>
      <p>
        Everybody writes a broken binary search at least once. It is practically a rite of passage. Here are the three
        ways it happens, so you can get humbled now instead of in a live interview.
      </p>

      <h3>1. The overflow trap: (low + high) / 2</h3>
      <p>
        The “obvious” midpoint is <code>Math.floor((low + high) / 2)</code>. In languages with fixed-size integers
        (Java, C++), if <code>low</code> and <code>high</code> are both large, <code>low + high</code> can overflow and
        wrap into a negative number, silently corrupting the whole search. JavaScript and TypeScript use floating-point
        numbers, so this exact disaster does not happen until values get near <code>Number.MAX_SAFE_INTEGER</code>.
        Still, writing <code>low + Math.floor((high - low) / 2)</code> is worth the habit: it is correct everywhere,
        and if you ever write this in Java you will thank yourself.
      </p>

      <h3>2. The off-by-one that creates an infinite loop</h3>
      <p>This is the big one. Say you write the update like this:</p>
      <pre><code>{BUG_LOOP}</code></pre>
      <p>
        Suppose <code>low = 4</code> and <code>high = 5</code>. Then <code>mid</code> is 4. If the target is bigger,
        the first branch sets <code>low = mid</code>, so <code>low</code> stays 4 forever. The range never shrinks. The
        loop never ends. Your “finished” code just sits there, running, forever. The fix is always the same: when you
        move <code>low</code>, move it to <code>mid + 1</code>. When you move <code>high</code>, move it to{" "}
        <code>mid - 1</code>. Never leave a boundary sitting on the same <code>mid</code> that just failed.
      </p>

      <h3>3. The off-by-one in the loop condition</h3>
      <p>
        <code>while (low &lt; high)</code> and <code>while (low &lt;= high)</code> are not interchangeable. If your range
        is the inclusive <code>[low, high]</code> (which is what the code above uses), the loop must continue while{" "}
        <code>low &lt;= high</code>, because <code>low === high</code> still means one element left to check, not zero.
        Stop early and you miss the case where the target is the very last element standing. (The{" "}
        <code>lowerBound</code> function further down uses <code>low &lt; high</code> on purpose, because there{" "}
        <code>high</code> is exclusive. The rule is to pick one convention and stick to it for the whole function.)
      </p>
      <div className="callout">
        <b>The lesson behind all three</b>
        <p>
          Binary search is not hard because the idea is hard. It is hard because it has exactly the kind of boundary
          conditions that look fine at a glance and fail on the one input you did not think to trace by hand. Trace it
          by hand. Every time. Yes, even when you are sure.
        </p>
      </div>

      <h2 id="variants">Variants you will actually need</h2>
      <p>
        Plain “find the index or return -1” is the warm-up act. Real interview questions (and real production bugs)
        usually want one of these.
      </p>

      <h3>First and last occurrence</h3>
      <p>When the array has duplicates and you want the leftmost match, record the hit and keep searching left:</p>
      <pre><code>{FIRST}</code></pre>
      <p>
        The last occurrence is the mirror image: on a match, record it and set <code>low = mid + 1</code> instead.
      </p>

      <h3>Lower bound and upper bound</h3>
      <p>
        Lower bound is the index of the first element that is greater than or equal to the target; upper bound is the
        first element strictly greater. First and last occurrence are secretly built from them, and several languages
        ship them in the standard library (C++ has <code>std::lower_bound</code>). In JS or TS you write the same loop
        but never check for equality. You just keep narrowing toward the boundary:
      </p>
      <pre><code>{LOWER}</code></pre>
      <p>
        If the target is bigger than everything, this returns <code>arr.length</code>, which is exactly where it would
        be inserted. That is why Search Insert Position is this function in a trench coat.
      </p>

      <h3>Search in a rotated sorted array</h3>
      <p>
        Take <code>[15, 18, 2, 4, 9, 12]</code>: it was sorted, then spun around a pivot. The array is no longer sorted
        as a whole, but at every step at least one half of the current range still is. The trick is working out which
        half is sorted, then checking whether the target could live there:
      </p>
      <pre><code>{ROTATED}</code></pre>
      <p>
        One honest limit: this version assumes all values are distinct. With duplicates you cannot always tell which
        half is sorted, and the fix costs you the O(log n) guarantee in the worst case.
      </p>

      <h3>Binary search on the answer space</h3>
      <p>
        This is the variant that makes people realise binary search is not just “for arrays”. Sometimes there is no
        array at all, only a yes/no question over a range of possible answers: “what is the minimum speed at which I
        can eat all the bananas within H hours?”, “what is the smallest maximum load I can give any worker?” If you can
        write a function <code>isFeasible(x)</code> that is false, then true, as <code>x</code> grows (or the other way
        round), you can binary search over <code>x</code> itself. Same shrinking-range logic, applied to a made-up
        number line instead of a real array.
      </p>
      <pre><code>{ANSWER_SPACE}</code></pre>
      <p>
        Notice the shape: if the middle value is feasible, it might be the answer, so the range keeps it
        (<code>hi = mid</code>). If not, it and everything smaller is out (<code>lo = mid + 1</code>). Once you spot
        that shape you will see it everywhere.
      </p>

      <h2 id="complexity">Why it is fast: the complexity argument</h2>
      <p>
        Linear search is O(n) time: in the worst case you check every element once. Binary search is O(log₂ n): in the
        worst case you check about log base 2 of n elements, because each comparison halves the remaining range.
      </p>
      <table>
        <thead>
          <tr><th>Array size (n)</th><th>Linear search, worst case</th><th>Binary search, worst case</th></tr>
        </thead>
        <tbody>
          {COMPLEXITY.map((r) => (
            <tr key={r[0]}>
              <td>{r[0]}</td>
              <td>{r[1]}</td>
              <td>{r[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        That last row is the one to sit with. A billion elements, and binary search is done in 30 comparisons. Linear
        search has checked 30 elements out of a billion and is just getting started.
      </p>
      <p>
        Space complexity is O(1) for the iterative version: a few variables, no extra memory. The recursive version is
        O(log n) space, because the call stack grows by one frame per level. It is usually irrelevant, but it is
        exactly the detail an interviewer asks about to see whether you will say “O(1)” for both without thinking.
      </p>
      <p>
        One more thing worth being honest about: all of this assumes the array is already sorted. Sorting costs O(n log
        n), which dwarfs the O(log n) of one search. Binary search is a deal you make in advance: pay for the sort once
        so every later search is nearly free. If you search an unsorted array exactly once, sorting it first and then
        binary searching is strictly worse than one linear scan.
      </p>

      <h2 id="out-loud">What to say out loud in the interview</h2>
      <p>
        Knowing binary search and showing an interviewer you know it are different skills. They cannot see your head,
        only hear your mouth. Four habits make the difference:
      </p>
      <ul>
        <li><strong>Ask first.</strong> Is it sorted? Can values repeat? What do I return when the target is missing? Thirty seconds of questions prevents ten minutes of rewriting.</li>
        <li><strong>State the invariant.</strong> “If the target exists, it is always inside low to high.” Every line you write should keep that sentence true.</li>
        <li><strong>Explain the boundary moves.</strong> “low goes to mid + 1, not mid, otherwise the range can stop shrinking.” It shows you know the infinite loop bug without being asked.</li>
        <li><strong>Trace small inputs before you say “done”.</strong> Empty array, one element, target smaller than everything, target bigger than everything, duplicates.</li>
      </ul>
      <p>Here is roughly what that sounds like:</p>
      <pre><code>{DIALOGUE}</code></pre>
      <p>
        Saying all of this while typing is awkward the first few times, which is a fine reason to practise before it
        counts. A free MockQube mock is a 15-minute voice interview where you talk, write code and get a scored
        report, and it will happily listen to you explain a midpoint at an hour when no human will.
      </p>
      <p className="acts">
        <Link
          href="/start-interview"
          className="btn sm"
          data-track="cta_click"
          data-track-where="blog_binary_search_mid"
        >
          Practise explaining it out loud
        </Link>
      </p>

      <h2 id="practice">Practice problems, ranked by how smug you will feel</h2>
      <p>
        In rough order of difficulty. Do the first three until they are boring, then move on. For a wider map of
        patterns, the <Link href="/blog/top-50-dsa-interview-questions">top 50 DSA interview questions</Link> guide
        shows where binary search sits among the others.
      </p>
      <ol>
        {PROBLEMS.map((p) => (
          <li key={p.n}>
            <a href={`https://leetcode.com/problems/${p.slug}/`} target="_blank" rel="noopener noreferrer">
              {p.name}
            </a>{" "}
            (LeetCode {p.n}): {p.note}
          </li>
        ))}
      </ol>

      <h2 id="week">What to do this week</h2>
      <ul>
        <li><strong>Day 1:</strong> write the iterative version from memory, three times, then run it on an empty array, one element and a missing target.</li>
        <li><strong>Day 2:</strong> do problems 704 and 35. Say the invariant out loud before you write a line.</li>
        <li><strong>Day 3:</strong> write first and last occurrence, then solve problem 34.</li>
        <li><strong>Day 4:</strong> solve problem 33 on paper before touching the keyboard.</li>
        <li><strong>Day 5:</strong> solve problem 875 and write down the “is it feasible?” function first.</li>
        <li><strong>Day 6:</strong> do one timed mock where you narrate everything, and read the feedback.</li>
        <li><strong>Day 7:</strong> redo whichever problem you needed a hint for, with no hints.</li>
      </ul>

      <h2 id="wrap">The wrap-up</h2>
      <p>
        Under the intimidating name, binary search is one idea repeated: look at the middle, throw away the half that
        cannot help, repeat. The whole difficulty is bookkeeping: getting <code>low</code>, <code>high</code> and{" "}
        <code>mid</code> to move so the range actually shrinks to nothing instead of looping forever and making you
        question your career choices at 2 a.m.
      </p>
      <p>
        If you remember nothing else, remember three things: sort first, move your boundaries past <code>mid</code>{" "}
        (never onto it), and trace it by hand before you trust it. Do those, and you own an algorithm that turns “a
        million comparisons” into “twenty”, which is a better return on three rules than most things in life offer.
      </p>
      <p>Now go forth and stop scanning arrays like it is 1995.</p>

      <h2 id="faq">FAQ</h2>
      {FAQ.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </PostLayout>
  );
}
