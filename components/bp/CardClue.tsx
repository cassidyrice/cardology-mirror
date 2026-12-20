"use client";

import { useState } from "react";
import guide from "@/lib/reading-guide.json";
import { CardSpecimen } from "./CardSpecimen";

export function CardClue({code, label}: {code: string; label: string}) {
  const [choice, choose] = useState<number | null>(null);
  const card = guide[code as keyof typeof guide];
  if (!card) return null;
  const {clue} = card;
  const options = [...clue.paths, ["Neither fits", card.prompt]];
  return (
    <section className="cb-clue" data-card={code} aria-label={label}>
      <div className="cb-clue-head">
        <CardSpecimen code={code} size="sm" />
        <div>
          <p className="cb-eyebrow">{label}</p>
          <h2>{card.name}</h2>
          <p>{card.theme}</p>
          <p>{card.suit} · {card.domain}</p>
        </div>
      </div>
      <div className="cb-scene">
        <h3>{clue.title}</h3>
        <p>{clue.watch}</p>
        <p>{clue.test}</p>
      </div>
      <div className="cb-options" role="group" aria-label="What fits your experience?">
        {options.map(([title], i) => (
          <button key={title} type="button" aria-pressed={choice === i}
            onClick={() => choose(choice === i ? null : i)}>{title}</button>
        ))}
      </div>
      <div role="status">{choice !== null && <p className="cb-response">{options[choice][1]}</p>}</div>
      <details>
        <summary>How the {card.rank} {card.rank === 1 ? "pip fits" : "pips fit"}</summary>
        <p>{card.shape}</p>
        <p>{card.title} is rank {card.rank} in {card.suit}. Its place in the full deck is {card.number} of 52.</p>
      </details>
      <details>
        <summary>One way to read this card</summary>
        <p>{card.meaning}</p>
        <blockquote>“{card.example}”</blockquote>
        <p>{card.prompt}</p>
      </details>
      <details>
        <summary>What to watch for today</summary>
        <p>{card.secondLook}</p>
        <p><strong>What could help</strong><br />{clue.help}</p>
        <p><strong>What could get in the way</strong><br />{clue.snag}</p>
      </details>
    </section>
  );
}
