import { canonicalCompatPairPath, compatPathFromForm } from "@/lib/compat-routing";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { legacyBirthdayPath } from "@/lib/worker-seo-routes";
import { legacyCardDestination } from "@/lib/legacy-card-redirects";
import { applySecurityHeaders } from "@/lib/security-headers";

export const RETIRED_PUBLIC_REDIRECTS: Record<string, string> = {
  "/content-engine": "/explore",
  "/content-calendar": "/explore",
  "/content-engine/video/order": "/explore",
  "/checkout/content-calendar-52": "/explore",
  "/checkout/video-single": "/explore",
  "/checkout/video-weekly-7": "/explore",
  "/checkout/video-daily-52": "/explore",
  "/checkout/video-voice-addon": "/explore",
  "/readings": "/#readings",
  "/try": "/birth-card-calculator",
  "/cardology-chart": "/birth-card-calculator",
  "/birth-card-chart": "/birth-card-calculator",
  "/cards-of-destiny": "/destiny-cards",
  // The divination spokes were retired 2026-09-01: the hub now teaches the
  // system's real boards (Life, Spirit, 90 yearly spreads).
  "/playing-card-spreads/three-card": "/playing-card-spreads",
  "/playing-card-spreads/love": "/playing-card-spreads",
  "/playing-card-spreads/yes-or-no": "/playing-card-spreads",
  // Catalog collapsed to one product (2026-09-01); that product became the $47
  // Blueprint Breakdown Video with the $9 Deep Dive as a bonus (2026-09-07), then
  // the $19 52xSeven Blueprint year app (2026-09-08), then the $47 One Question
  // Reading (2026-09-13).
  // Fulfillment for past purchases (/blueprint, downloads, success) is untouched.
  "/products/52xseven-blueprint": "/#readings",
  "/products/birth-card-deep-dive": "/#readings",
  "/products/blueprint-breakdown-video": "/#readings",
  "/products/personal-card-blueprint": "/#readings",
  "/products/complete-card-blueprint": "/#readings",
  "/products/analog-algorithm": "/#readings",
  "/membership": "/birth-card-calculator",
  // Stripped down to the one Stan reading, the Chemistry Check (2026-10-18).
  "/products": "/#readings",
  "/personal-card-blueprint": "/#readings",
  "/products/one-question-reading": "/#readings",
  "/products/year-ahead": "/#readings",
  "/products/blueprint-report": "/#readings",
  "/products/card-blueprint-app": "/#readings",
  "/checkout/deep-dive": "/#readings",
  "/checkout/year-ahead": "/#readings",
  "/checkout/blueprint-report": "/#readings",
  "/checkout/blueprint-report-consult": "/#readings",
  "/checkout/card-blueprint-app": "/#readings",
  "/free-course": "/cardology-for-beginners",
  "/free-course/watch": "/cardology-for-beginners",
  "/karma-reading": "/karma-cards",
  "/checkout/personal-card-blueprint": "/#readings",
  "/checkout/complete-card-blueprint": "/#readings",
  "/checkout/analog-algorithm": "/#readings",
  "/checkout/quick-question": "/#readings",
  "/checkout/complete-reading": "/#readings",
  "/checkout/season-pass-90": "/#readings",
  "/checkout/cardology-membership": "/birth-card-calculator",
  // Consolidate the older blog explainer into the stronger evergreen guide.
  // This removes query overlap while preserving the blog URL's existing equity.
  "/blog/what-cardology-is-and-is-not": "/what-is-cardology",
  "/blog/reading-your-yearly-spread": "/52-day-period-meaning-tool",
  "/blog/why-some-birth-cards-clash": "/cardology-compatibility",
};

const SENSITIVE_QUERY_KEYS = new Set([
  "bd",
  "dob", "b1", "b2", "dob1", "dob2", "bd1", "bd2", "firstbirthdate", "secondbirthdate",
  "birthdate",
  "birth_date",
  "email",
]);

const WORKER_SLASH_PREFIXES = ["/born-on", "/compatibility"];

function isWorkerDirectory(pathname: string): boolean {
  return WORKER_SLASH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

// Canonical host enforcement: 301 any www.* request to the apex domain,
// preserving path and query. Everything else passes through with a shared
// security-header baseline (HSTS, frame deny, nosniff, etc.).
async function compatFormRedirect(request: NextRequest, origin: string): Promise<NextResponse> {
  let dest: string | null = null;
  try {
    dest = compatPathFromForm(await request.formData());
  } catch {
    dest = null;
  }
  const response = NextResponse.redirect(new URL(dest ?? "/compatibility/", origin), 303);
  applySecurityHeaders(response.headers);
  return response;
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const redirectUrl = new URL(request.url);
  let shouldRedirect = false;

  if (host.startsWith("www.")) {
    redirectUrl.host = host.slice(4);
    shouldRedirect = true;
  }

  const rawPath = request.nextUrl.pathname;
  let pathname = rawPath;
  if (
    pathname.length > 1 &&
    pathname.endsWith("/") &&
    !isWorkerDirectory(pathname)
  ) {
    pathname = pathname.replace(/\/+$/, "");
    redirectUrl.pathname = pathname;
    shouldRedirect = true;
  }

  // /born-on and /compatibility (ported from the cardology-unlock Worker) keep
  // the Worker's URL shape: each index is canonical WITH a slash, child pages
  // WITHOUT one.
  for (const prefix of WORKER_SLASH_PREFIXES) {
    if (rawPath === prefix) {
      redirectUrl.pathname = `${prefix}/`;
      shouldRedirect = true;
    } else if (rawPath.startsWith(`${prefix}/`) && rawPath !== `${prefix}/` && rawPath.endsWith("/")) {
      pathname = rawPath.replace(/\/+$/, "");
      redirectUrl.pathname = pathname;
      shouldRedirect = true;
    }
  }

  // Worker parity: the no-JS compatibility calculator POSTs two dates to the
  // index and gets a 303 to the canonical pair (or the Joker birthday page).
  if (!shouldRedirect && rawPath === "/compatibility/" && request.method === "POST") {
    return compatFormRedirect(request, redirectUrl.origin);
  }

  // Pair pages have one canonical order; the reverse order 301s to it.
  if (!shouldRedirect && rawPath.startsWith("/compatibility/") && rawPath.includes("-and-")) {
    const canonicalPair = canonicalCompatPairPath(rawPath.slice("/compatibility/".length));
    if (canonicalPair && canonicalPair !== rawPath) {
      redirectUrl.pathname = canonicalPair;
      shouldRedirect = true;
    }
  }

  const retiredDestination = RETIRED_PUBLIC_REDIRECTS[pathname];
  if (retiredDestination) {
    const [destPath, destHash] = retiredDestination.split("#");
    redirectUrl.pathname = destPath;
    if (destHash) redirectUrl.hash = destHash;
    shouldRedirect = true;
  }

  const cardDestination = legacyCardDestination(pathname) ?? legacyBirthdayPath(pathname);
  if (cardDestination) {
    redirectUrl.pathname = cardDestination;
    shouldRedirect = true;
  }

  for (const key of [...redirectUrl.searchParams.keys()]) {
    const dateInCard = /^(?:c1|c2|invite)$/i.test(key)
      && redirectUrl.searchParams.getAll(key).some(value => /^\d{4}-\d{1,2}-\d{1,2}$/.test(value));
    if (dateInCard || SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
      redirectUrl.searchParams.delete(key);
      shouldRedirect = true;
    }
  }

  if (shouldRedirect) {
    const response = NextResponse.redirect(redirectUrl, 301);
    applySecurityHeaders(response.headers);
    return response;
  }

  // /card-of-the-day is edge-rendered per request and computes "today"
  // (America/Denver) at render time; deploys are manual and infrequent, so
  // no cache may hold the HTML or it serves yesterday's card. This header
  // MUST live here, not in next.config headers(): the build output's
  // middleware route carries override:true, which wipes any config-route
  // headers collected before the middleware runs (verified against the
  // compiled next-on-pages worker 2026-07-12) — headers set on the
  // middleware response itself are merged after that reset and do land.
  // The Pages adapter uses slashless static artifact names. During Next
  // development the router already matches the directory. Rewriting to the
  // slashless route re-enters the canonical redirect and loops indefinitely.
  const response =
    process.env.NODE_ENV !== "development" && (rawPath === "/born-on/" || rawPath === "/compatibility/")
      ? NextResponse.rewrite(new URL(rawPath.slice(0, -1), request.url))
      : NextResponse.next();
  applySecurityHeaders(response.headers);

  // A2A clients fetch this from other origins. Middleware header merge wins
  // over public/_headers, so CORS/CORP have to be set here.
  if (request.nextUrl.pathname === "/.well-known/agent-card.json") {
    response.headers.set("Access-Control-Allow-Origin", "*");
    response.headers.set("Cross-Origin-Resource-Policy", "cross-origin");
  }

  // Crawler discovery documents are fetched cross-origin by search engines and
  // AI agents. Keep the rest of the site same-site; let these travel.
  if (
    request.nextUrl.pathname === "/sitemap.xml" ||
    request.nextUrl.pathname === "/robots.txt" ||
    request.nextUrl.pathname === "/feed.xml" ||
    request.nextUrl.pathname === "/llms.txt" ||
    request.nextUrl.pathname === "/llms-full.txt"
  ) {
    response.headers.set("Cross-Origin-Resource-Policy", "cross-origin");
  }

  if (request.nextUrl.pathname === "/card-of-the-day") {
    response.headers.set("Cache-Control", "no-store, must-revalidate");
  }

  // Money + API surfaces should never be cached by shared caches.
  if (
    request.nextUrl.pathname.startsWith("/api/") ||
    request.nextUrl.pathname.startsWith("/checkout/") ||
    request.nextUrl.pathname === "/access"
  ) {
    response.headers.set("Cache-Control", "no-store, must-revalidate");
  }

  if (
    [
      "/my-purchases",
      "/consultation",
      "/report",
      "/blueprint",
      "/checkout/success",
      "/review",
      "/access",
      "/reading-pass",
    ].includes(request.nextUrl.pathname) ||
    request.nextUrl.pathname === "/ops" ||
    request.nextUrl.pathname.startsWith("/ops/")
  ) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
