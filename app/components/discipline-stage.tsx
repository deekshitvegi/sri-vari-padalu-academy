"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Program } from "../data";
import { EnquiryLink } from "./enquiry-panel";
import { SplitWords } from "./split-words";

/**
 * The opening: the academy's name in giant letters with the kneeling dancer, cut out of her
 * photograph, standing in front of it. Kumkum stripes and small labels frame it. The discipline
 * tabs choose which program "Find a class" opens.
 */
export function DisciplineStage({ programs, brand, eyebrow, title, accent, copy, cutout }: {
  programs: Program[]; brand: string; eyebrow: string; title: string; accent: string; copy: string; cutout: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = programs[activeIndex] ?? programs[0];
  const choose = (index: number) => { if (programs.length) setActiveIndex((index + programs.length) % programs.length); };
  const words = brand.split(/\s+/).filter(Boolean);
  const half = Math.ceil(words.length / 2);

  return <section className="discipline-stage" aria-labelledby="academy-heading">
    <div className="stage-stripe is-a" aria-hidden="true" />
    <div className="stage-stripe is-b" aria-hidden="true" />
    <p className="stage-word" aria-hidden="true"><span className="stage-word-drift"><span className="stage-word-line">{words.slice(0, half).join(" ")}</span> <span className="stage-word-line">{words.slice(half).join(" ")}</span></span></p>
    <figure className="discipline-visual">
      <div className="stage-dancer">
        <Image src={cutout} alt="Academy dancer in a kneeling Bharatanatyam pose" fill priority sizes="(max-width: 900px) 90vw, 60vw" style={{ objectFit: "contain", objectPosition: "50% 100%" }} data-loader-portrait="" unoptimized />
      </div>
      <figcaption aria-live="polite">{active?.eyebrow ?? brand}</figcaption>
    </figure>
    <div className="discipline-copy">
      {eyebrow && <p className="stage-chip is-red">{eyebrow}</p>}
      <h1 id="academy-heading"><SplitWords text={title} />{accent && <span className="accent"> <SplitWords text={accent} /></span>}</h1>
      <p className="discipline-intro">{copy}</p>
      <div className="discipline-actions"><EnquiryLink className="button-link" programSlug={active?.slug}>Find a class<ArrowRight aria-hidden="true" /></EnquiryLink></div>
    </div>
    {programs.length > 0 && <div className="discipline-tabs" role="tablist" aria-label="Choose a discipline">{programs.map((program, index) => <button key={program.id} ref={(node) => { tabs.current[index] = node; }} id={"discipline-tab-" + program.id} role="tab" aria-selected={active?.id === program.id} tabIndex={active?.id === program.id ? 0 : -1} onClick={() => choose(index)} onKeyDown={(event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const next = event.key === "ArrowRight" ? (index + 1) % programs.length : event.key === "ArrowLeft" ? (index - 1 + programs.length) % programs.length : event.key === "Home" ? 0 : event.key === "End" ? programs.length - 1 : null;
      if (next === null) return;
      event.preventDefault(); choose(next); tabs.current[next]?.focus();
    }}>{program.name}</button>)}</div>}
    <div className="stage-bars" aria-hidden="true">{Array.from({ length: 9 }, (_, index) => <i key={index} />)}</div>
    <div className="temple-border" aria-hidden="true" />
  </section>;
}
