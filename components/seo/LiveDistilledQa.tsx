"use client";

import { useEffect, useState } from "react";

interface PublicQaItem {
  slug: string;
  question: string;
  answer_summary: string;
  shadow_pattern: string;
  cards: string[];
  fractal_type: string;
  ask_count: number;
}

export function LiveDistilledQa() {
  const [items, setItems] = useState<PublicQaItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch("https://app.cardblueprints.com/api/public/qa?limit=18")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.items) && data.items.length) {
          setItems(data.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!items.length) return null;

  return (
    <section style={{ marginTop: "2.5rem" }}>
      <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>
        Recently Distilled from the AI Coach
      </h2>
      <p style={{ color: "#52525b", marginBottom: "1.25rem" }}>
        Anonymized, non-personal shadow questions automatically distilled from live text and voice coaching sessions in{" "}
        <a href="https://app.cardblueprints.com/" style={{ color: "#B30D29", fontWeight: 600 }}>
          app.cardblueprints.com
        </a>
        .
      </p>
      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
        {items.map((it) => (
          <article
            key={it.slug}
            style={{
              border: "1px solid #e4e4e7",
              borderRadius: "12px",
              padding: "1rem 1.15rem",
              background: "#ffffff",
            }}
          >
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#B30D29", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.4rem" }}>
              {it.shadow_pattern || "Shadow Pattern"} · {it.fractal_type || "general"}
            </div>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: "0 0 0.45rem" }}>{it.question}</h3>
            <p style={{ fontSize: "0.92rem", lineHeight: 1.55, color: "#27272a", margin: "0 0 0.65rem" }}>{it.answer_summary}</p>
            {it.cards && it.cards.length > 0 && (
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", fontSize: "0.78rem", fontFamily: "monospace", color: "#52525b" }}>
                {it.cards.map((c) => (
                  <span key={c} style={{ background: "#f4f4f5", padding: "2px 7px", borderRadius: "6px" }}>
                    {c}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
