"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight } from "lucide-react";
import type { Program } from "../data";
import { EnquiryLink } from "./enquiry-panel";
import { SplitWords } from "./split-words";

/**
 * The opening: the academy's name in giant letters with the kneeling dancer, cut out of her
 * photograph, standing in front of it. Kumkum stripes and small labels frame it. Each discipline
 * link moves down to that discipline's chapter (discipline-chapters.tsx).
 */
export function DisciplineStage({ programs, brand, eyebrow, title, accent, copy, cutout }: {
  programs: Program[]; brand: string; eyebrow: string; title: string; accent: string; copy: string; cutout: string;
}) {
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
    </figure>
    <div className="discipline-copy">
      {eyebrow && <p className="stage-chip is-red">{eyebrow}</p>}
      <h1 id="academy-heading"><SplitWords text={title} />{accent && <span className="accent"> <SplitWords text={accent} /></span>}</h1>
      <p className="discipline-intro">{copy}</p>
      <div className="discipline-actions"><EnquiryLink className="button-link">Find a class<ArrowRight aria-hidden="true" /></EnquiryLink></div>
    </div>
    {programs.length > 0 && <nav className="discipline-tabs" aria-label="Disciplines">{programs.map((program) => <a key={program.id} href={`#learn-${program.slug}`}>{program.name}<ArrowDown aria-hidden="true" /></a>)}</nav>}
    <div className="stage-bars" aria-hidden="true">{Array.from({ length: 9 }, (_, index) => <i key={index} />)}</div>
    <div className="temple-border" aria-hidden="true" />
  </section>;
}
