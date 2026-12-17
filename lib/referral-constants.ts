// lib/referral-constants.ts
// The few referral values the browser needs. Kept apart from lib/referral.ts, which imports Node's `crypto` (a client
// component importing that file drags a crypto polyfill into the page bundle).

/** Days of Pro the friend gets on sign-up, and days the referrer earns when the friend finishes a scored interview. */
export const REFERRAL_DAYS = 7;
/** Cookie that carries the code from /r/<code> through sign-up (including the Google redirect). */
export const REFERRAL_COOKIE = "mq_ref";
export const REFERRAL_COOKIE_DAYS = 30;
