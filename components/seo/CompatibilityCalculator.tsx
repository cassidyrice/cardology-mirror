"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { trackClientFunnelEvent, trackClientFunnelEventOnce } from "@/components/analytics/AnalyticsCapture";
import { PairConversation } from "@/components/bp/PairConversation";
import { ShareCompatDuelButton } from "@/components/share/ShareCardCanvas";
import { todayISO } from "@/lib/cards";
import { compatibilityPairPath } from "@/lib/worker-seo-routes";
import { buildLifePathProfile, buildLifePathProfileForCard } from "@/lib/life-path";
import { cardForSlug, pairCards, type PairCard } from "@/lib/compatibility-pages";
import { useBirthday } from "@/lib/use-birthday";

export function CompatibilityWorkerAnchor({
  firstSlug,
  secondSlug,
  firstLabel,
  secondLabel,
}: {
  firstSlug: string | null;
  secondSlug: string | null;
  firstLabel: string | undefined;
  secondLabel: string | undefined;
}) {
  const pairPath =
    firstSlug && secondSlug
      ? compatibilityPairPath(firstSlug, secondSlug)
      : null;
  if (!pairPath || !firstLabel || !secondLabel) return null;

  return (
    <a
      href={pairPath}
      className="compare-link"
    >
      Read the full {firstLabel} and {secondLabel} pairing
    </a>
  );
}

export function CompatibilityCalculator() {
  const shared = useBirthday();
  const [b, setB] = useState("");
  const [a, setA] = useState("");
  const [linked, setLinked] = useState<(PairCard | undefined)[]>([]);
  const tracked = useRef(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setLinked(["c1","c2"].map(k => cardForSlug(params.get(k) ?? "")));
  }, []);
  useEffect(() => {
    if (shared.ready && shared.birthdate) setA(current => current || shared.birthdate);
  }, [shared.ready, shared.birthdate]);

  // A card in an invite has no date. Keep the reader’s own birthday separate.
  const today = todayISO();
  const dates = [linked[0] ? "" : a, linked[1] ? "" : b];
  const invalid = dates.some(date => date && (date < "1900-01-01" || date > today));
  const joker = dates.some(date => date.endsWith("-12-31"));
  const err = invalid ? "Choose dates from 1900 through today."
    : joker ? "December 31 is the Joker, solar value 0. It has no Life Spread for a two-card comparison." : "";
  const pair = useMemo(() => {
    if (err) return null;
    const first = linked[0] ? buildLifePathProfileForCard(linked[0].code) : buildLifePathProfile(a,"First person");
    const second = linked[1] ? buildLifePathProfileForCard(linked[1].code) : buildLifePathProfile(b,"Second person");
    if (!first || !second) return null;
    const cards = [first,second].map(p => pairCards.find(c => c.code === p.birthCard)!);
    const paths = [first,second].map(p => p.allCards.slice(0,9).map(s => s.card));
    return {first,second,cards,paths};
  }, [a,b,err,linked]);

  useEffect(() => {
    if (pair && !tracked.current) {
      tracked.current = true;
      trackClientFunnelEvent("calculator_completed", { placement: "compatibility-calculator" });
    }
  }, [pair]);
  const started = () => trackClientFunnelEventOnce("calculator_started", {placement:"compatibility-calculator"});
  function removeCard(i:number) {
    const url = new URL(window.location.href);
    url.searchParams.delete("c"+(i+1));
    history.replaceState(history.state, "", url);
    setLinked(current => current.map((c,j) => i === j ? undefined : c));
    requestAnimationFrame(() => document.getElementById(i ? "db" : "da")?.focus());
  }

  return <>
    <noscript>Choose both cards in the <a href="/compatibility/">card directory</a> to compare without JavaScript.</noscript>
    <div role="group" className="compare-dates" aria-label="Two birthdays">
      {[0,1].map(i => linked[i] ? <div key={i}>
        <strong>Shared card · {linked[i]?.name}</strong>
        <button type="button" onClick={() => removeCard(i)}>Use a birthday instead</button>
      </div> : <label key={i}>{i && !linked[0] ? "Other birthday" : "Your birthday"}
        <input id={i ? "db" : "da"} type="date" disabled={!shared.ready} aria-busy={!shared.ready}
          min="1900-01-01" max={today} aria-describedby="pair-privacy pair-error"
          autoComplete="off" value={i ? b : a} onFocus={started} onChange={e => {
            if (i) setB(e.target.value);
            else {
              setA(e.target.value);
              shared.setBirthdate(e.target.validity.valid ? e.target.value : "");
            }
          }} />
      </label>)}
    </div>
    <p id="pair-privacy" className="compare-small">{linked[0] ?
      "A shared card contains no birthday. Dates you enter here stay in this comparison." :
      "This tab remembers your birthday for other tools. Clear the first field to forget it. The other birthday stays here."}</p>
    <p id="pair-error" role="alert">{err} {joker && !invalid && <a href="/birth-card/joker">Explore the Joker</a>}</p>
    <p role="status" className="sr-only">{pair && `Ready. ${pair.cards[0].name} and ${pair.cards[1].name}. Choose a situation.`}</p>
    {pair && <div className="compat-result" key={pair.cards.map(c => c.code).join(":")}>
      <PairConversation paths={pair.paths} />
      <details className="compare-more">
        <summary>Five more positions in the full spread</summary>
        <p>These come after Neptune. The app and website both count shared cards using the first nine positions only.</p>
        <table><thead><tr><th>Position</th><th>{pair.first.birthCard}</th><th>{pair.second.birthCard}</th></tr></thead>
          <tbody>{pair.first.allCards.slice(9).map((seat,i) => <tr key={seat.key}>
            <th scope="row">{seat.title}</th><td>{seat.card}</td><td>{pair.second.allCards[i+9].card}</td>
          </tr>)}</tbody>
        </table>
      </details>
      <div className="compare-links">
        <CompatibilityWorkerAnchor firstSlug={pair.cards[0].slug} secondSlug={pair.cards[1].slug}
          firstLabel={pair.cards[0].name} secondLabel={pair.cards[1].name} />
        <ShareCompatDuelButton className="compare-primary" firstBirthCard={pair.first.birthCard}
          secondBirthCard={pair.second.birthCard} firstLifePathSeatCodes={pair.paths[0]} />
      </div>
      <p className="compare-small">The image uses a sample dinner question, both cards and the first seven positions on the first path. Your dates and responses stay private.</p>
    </div>}
  </>;
}
