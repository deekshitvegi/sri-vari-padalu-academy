import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FounderContent } from "../data";
import { SplitWords } from "./split-words";

/** "4|Her age when she began" becomes a large number with its label. */
export function founderFigures(founder: FounderContent) {
  return founder.figures.map((figure) => {
    const [value, ...label] = figure.split("|");
    return { value: value.trim(), label: label.join("|").trim() };
  }).filter((figure) => figure.value && figure.label);
}

/**
 * The founder on the home page, set apart from the Gurus that follow: her portrait in a lit temple
 * arch, her name, her words in English and Telugu, a short story, a few figures and a link to her page.
 * Without scripts or with reduced motion it is a calm two-column layout; site-motion.tsx animates it.
 * With `page`, it opens her own page (/founder): the name is the page title and there is no link.
 */
export function FounderFeature({ founder, page = false }: { founder: FounderContent; page?: boolean }) {
  const figures = founderFigures(founder);
  const Heading = page ? "h1" : "h2";
  // On the home page her words light up as they scroll past; her own page opens with them already lit.
  const lit = page ? undefined : true;
  return <section className={page ? "founder founder-intro" : "founder"} aria-labelledby="founder-title">
    {!page && <div className="temple-border founder-edge" aria-hidden="true" />}
    <div className="founder-inner">
      <div className="founder-head">
        <p className="founder-kicker">Founder</p>
        <Heading id="founder-title"><SplitWords text={founder.name} chars /></Heading>
        <p className="founder-role">{[founder.role, founder.arts].filter(Boolean).join(" · ")}</p>
      </div>
      <figure className="founder-portrait">
        <span className="founder-halo" aria-hidden="true" />
        <div className="founder-arch"><Image src={founder.image} alt={founder.name} fill sizes="(max-width: 900px) 84vw, 460px" unoptimized /></div>
      </figure>
      <div className="founder-body">
        {(founder.quote || founder.quoteTelugu) && <blockquote className="founder-quote">
          <span className="founder-mark" aria-hidden="true">“</span>
          {founder.quote && <p lang="en" data-highlight={lit}><SplitWords text={founder.quote} mask={false} /></p>}
          {founder.quoteTelugu && <p lang="te" className="founder-quote-te" data-highlight={lit}><SplitWords text={founder.quoteTelugu} mask={false} /></p>}
        </blockquote>}
        {founder.summary && <p className="founder-summary">{founder.summary}</p>}
        {figures.length > 0 && <dl className="founder-figures">{figures.map((figure) => <div key={figure.label}>
          <dt>{figure.label}</dt>
          <dd data-count={/^\d+$/.test(figure.value) ? figure.value : undefined}>{figure.value}</dd>
        </div>)}</dl>}
        {!page && <Link className="founder-link" href="/founder">Read her story<ArrowRight aria-hidden="true" /></Link>}
      </div>
    </div>
    {page && <div className="temple-border founder-edge" aria-hidden="true" />}
  </section>;
}
