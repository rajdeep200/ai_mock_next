import { appUrl } from "../config";
import { button, esc, firstName, marketingFooter, marketingFooterText, p, shell } from "../layout";
import type { Rendered } from "../types";
import type { NudgeData } from "./nudgeFirst";

/** Sent once, to someone who has done interviews but not for a couple of weeks. */
export function nudgeBackEmail(d: NudgeData): Rendered {
  const name = firstName(d.fullName);
  const practice = `${appUrl()}/start-interview`;
  const progress = `${appUrl()}/dashboard`;
  const why = "You are receiving this because you have practised on MockQube.";

  const html = shell({
    preheader: "A short round keeps the skills fresh.",
    heading: "Time for another practice round?",
    body:
      p(name ? `Hi ${esc(name)},` : "Hi,") +
      p("It has been a couple of weeks since your last mock interview. Short, regular rounds do more than one long session before the real thing, and your dashboard shows what to work on next.") +
      button("Start a practice round", practice) +
      p(`<a href="${esc(progress)}">See your progress</a>`),
    footer: marketingFooter(why, d.unsubscribeUrl),
  });

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    "It has been a couple of weeks since your last mock interview. Short, regular rounds do more than one long session before the real thing, and your dashboard shows what to work on next.",
    "",
    `Start a practice round: ${practice}`,
    `See your progress: ${progress}`,
    "",
    marketingFooterText(why, d.unsubscribeUrl),
  ].join("\n");

  return { subject: "Time for another MockQube practice round?", html, text };
}
