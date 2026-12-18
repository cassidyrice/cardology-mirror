import type { Metadata } from "next";
import Link from "next/link";
import { SeoShell } from "@/components/seo/SeoShell";
import { LiveDistilledQa } from "@/components/seo/LiveDistilledQa";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Shadow Pattern Q&A Library | Card Blueprints",
  description:
    "Direct answers on Cardology shadow patterns, Birth Card vs. Planetary Ruling Card tension, Daily Cards, 52-day cycles, 7-year fractals, and conscious calibration.",
  alternates: { canonical: "/questions" },
  openGraph: {
    siteName: SITE_NAME,
    title: "Shadow Pattern Q&A Library | Card Blueprints",
    description:
      "Distilled shadow-reconciliation questions and deterministic Cardology answers from Card Blueprints.",
    url: "/questions",
    type: "website",
  },
};

const CANONICAL_QA = [
  {
    pattern: "Birth Card vs. PRC Split",
    fractal: "identity",
    q: "What is the difference between my Birth Card and my Planetary Ruling Card?",
    a: "Your Birth Card is who you know you are on the inside: your core wiring, default shadow reflex, and quiet fears. Your Planetary Ruling Card is how other people perceive you in the room. Shadow reconciliation happens when you bond both into one honest posture instead of performing your PRC to hide your Birth Card.",
  },
  {
    pattern: "Shadow -> Aligned Calibration",
    fractal: "daily",
    q: "Why does Card Blueprints lead every card meaning with the shadow call-out first?",
    a: "Polite descriptions are easy to nod at and ignore. Calling out the unconscious defense mechanism first (what you avoid and what it costs you) breaks autopilot immediately. Once you see the shadow clearly, the exact aligned positive of that card is born naturally from calibrating that energy.",
  },
  {
    pattern: "Time Fractals",
    fractal: "52-day",
    q: "How do the Cardology time fractals stack together?",
    a: "Every birthday opens a deterministic 7-chapter solar year made of seven 52-day planetary periods (Mercury through Neptune), framed by yearlong Long-Range, Pluto, and Result cards. Inside that year sit 7-day weekly cards, daily cards, 7-year Long-Range cycles, 13-year Life Path milestones, and the 90-day Codex fractal.",
  },
  {
    pattern: "Karma Cards",
    fractal: "lifetime",
    q: "How do Challenge Karma and Supportive Karma cards work in shadow work?",
    a: "Your First (Challenge) Karma Card is the card that steps into your seat in Life Spread 1 — it names the recurring blind spot and stress trigger you carry for life. Your Second (Supportive) Karma Card is the card whose seat you step into — your built-in tailwind and natural gift to lean on whenever the shadow gets triggered.",
  },
  {
    pattern: "Under vs. Over Expression",
    fractal: "calibration",
    q: "What is the Behavioral Spectrum (Under-Expression, Sweet Spot, Over-Expression)?",
    a: "Every one of the 52 cards can be lived in three states: Under-Expression (shrinking, avoiding, holding back), Over-Expression (controlling, forcing, pushing too hard), and the Sweet Spot (conscious, calibrated power). Stability is not earned through pressure; it is destroyed by it.",
  },
  {
    pattern: "Pluto & Result",
    fractal: "yearly",
    q: "What does the Pluto to Result pair mean in a Yearly Spread?",
    a: "Your yearly Pluto card is the exact area of life demanding an honest death-and-rebirth shift between birthdays. Your Result card is the concrete dividend you earn by the end of that solar year once you stop resisting the Pluto lesson.",
  },
  {
    pattern: "90-Day Codex Fractal",
    fractal: "90-day",
    q: "What is the 90-Day Codex daily practice?",
    a: "In the 90-day Codex fractal, each day maps 1-to-1 onto Spreads 0 through 89 of your 90-year Life Spread. It acts as high-speed psychological inoculation, letting you rehearse and reconcile every archetypal seat across four 90-day cycles a year.",
  },
  {
    pattern: "AI Voice & Full Engine",
    fractal: "app",
    q: "What can the Card Blueprints AI Coach do in app.cardblueprints.com?",
    a: "Pinned at the top of every page in app.cardblueprints.com, the AI Coach (text + live Gemini 4 Voice) has real-time deterministic tool access to all 90 spreads, every time fractal, any card, any birthdate, and compatibility, combined with unbound psychological coaching. Every conversation automatically distills into your private Shadow Library.",
  },
];

export default function QuestionsPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: CANONICAL_QA.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <SeoShell
      crumb={[
        { label: "Home", href: "/" },
        { label: "Shadow Q&A Library", href: "/questions" },
      ]}
      pageGroup="questions"
    >
      <header style={{ marginBottom: "1.5rem" }}>
        <p style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#B30D29", margin: "0 0 0.4rem" }}>
          Distilled Shadow Q&amp;A Library · Updated 2026-12-17
        </p>
        <h1 style={{ fontSize: "2.1rem", lineHeight: 1.15, fontWeight: 800, margin: "0 0 0.65rem" }}>
          Shadow Pattern &amp; Cardology Questions Answered
        </h1>
        <p style={{ fontSize: "1.05rem", lineHeight: 1.55, color: "#3f3f46", margin: 0 }}>
          Direct, answer-first breakdowns of deterministic Cardology, Birth Card vs. Planetary Ruling Card splits, time fractals, and conscious shadow calibration.
        </p>
      </header>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <section
        style={{
          background: "#0E0E10",
          color: "#FFFFFF",
          borderRadius: "14px",
          padding: "1.35rem 1.5rem",
          marginBottom: "2rem",
        }}
      >
        <p style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#F4A5B2", margin: "0 0 0.4rem" }}>
          Quick Answer
        </p>
        <p style={{ margin: "0 0 0.9rem", lineHeight: 1.6 }}>
          Card Blueprints uses fixed birthday-to-card math (never shuffled tarot or fortune-telling) to expose unconscious shadow reflexes and calibrate them into aligned strength. Run your own Birth Card + Planetary Ruling Card bond and ask the live AI Voice Coach inside{" "}
          <a href="https://app.cardblueprints.com/" style={{ color: "#FFFFFF", textDecoration: "underline", fontWeight: 700 }}>
            app.cardblueprints.com
          </a>{" "}
          (2 free questions, $7/month unlimited).
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <a
            href="https://app.cardblueprints.com/"
            style={{
              background: "#B30D29",
              color: "#FFFFFF",
              padding: "0.55rem 1.1rem",
              borderRadius: "999px",
              fontWeight: 700,
              fontSize: "0.9rem",
              textDecoration: "none",
            }}
          >
            Open Shadow Coach App →
          </a>
          <Link
            href="/birth-card-calculator"
            style={{
              border: "1px solid rgba(255,255,255,0.3)",
              color: "#FFFFFF",
              padding: "0.55rem 1.1rem",
              borderRadius: "999px",
              fontWeight: 600,
              fontSize: "0.9rem",
              textDecoration: "none",
            }}
          >
            Free Birth Card Calculator
          </Link>
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "1rem" }}>
          Core Shadow Reconciliation Questions
        </h2>
        <div style={{ display: "grid", gap: "1rem" }}>
          {CANONICAL_QA.map((item) => (
            <article
              key={item.q}
              style={{
                border: "1px solid #e4e4e7",
                borderRadius: "12px",
                padding: "1.15rem 1.35rem",
                background: "#ffffff",
              }}
            >
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#B30D29", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "0.35rem" }}>
                {item.pattern} · {item.fractal}
              </div>
              <h3 style={{ fontSize: "1.08rem", fontWeight: 700, margin: "0 0 0.5rem" }}>{item.q}</h3>
              <p style={{ margin: 0, lineHeight: 1.6, color: "#27272a" }}>{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <LiveDistilledQa />

      <p style={{ marginTop: "2rem", fontSize: "0.85rem", color: "#71717a" }}>
        Canonical reference: <a href={`${SITE_URL}/llms.txt`}>llms.txt</a> · <a href="https://app.cardblueprints.com/llms.txt">app.cardblueprints.com/llms.txt</a>
      </p>
    </SeoShell>
  );
}
