"use client";

import { useEffect, useRef, memo } from "react";
import { createPairPractice } from "@/lib/pair-practice";
import guide from "@/lib/reading-guide.json";
import data from "@/lib/pair-scenes.json";
import "@/app/pair-practice.css";

const practice = createPairPractice(guide, data);

const Conversation = memo(function Conversation({first,second}:{first:string;second:string}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => practice.listen(root.current!), []);
  return <div ref={root} dangerouslySetInnerHTML={{__html:practice.render(first,second)}} />;
});

export function PairConversation({paths}:{paths:string[][]}) {
  const [first,second] = paths;
  return <>
    <noscript>
      <style>{".cp-picker label,.cp-direction button{display:none!important}"}</style>
      <p>Here’s one situation to try. Turn on JavaScript to switch roles or choose another situation.</p>
    </noscript>
    <Conversation key={first[1] + second[1]} first={first[1]} second={second[1]} />
    <div dangerouslySetInnerHTML={{__html:practice.path(first,second)}} />
  </>;
}
