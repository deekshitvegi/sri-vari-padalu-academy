import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FounderContent } from "../data";
import { SplitWords } from "./split-words";
import { SectionHeading } from "./ui";

/**
 * Her words in English and Telugu. On the home page they light up word by word as they scroll past;
 * her own page shows them already lit, side by side on wide screens (home.css, pages.css).
 */
function FounderQuote({ founder, lit }: { founder: FounderContent; lit: boolean }) {
  if (!founder.quote && !founder.quoteTelugu) return null;
  const highlight = lit ? true : undefined;
  return <blockquote className="founder-quote" data-pair={founder.quote && founder.quoteTelugu ? "" : undefined}>
    {founder.quote && <p lang="en" data-highlight={highlight}><SplitWords text={`“${founder.quote}”`} mask={false} /></p>}
    {founder.quoteTelugu && <p lang="te" data-highlight={highlight}><SplitWords text={`“${founder.quoteTelugu}”`} mask={false} /></p>}
  </blockquote>;
}

const roleLine = (founder: FounderContent) => [founder.role, founder.arts].filter(Boolean).join(". ");

/** The home page, on the paper after Watch: her name as a heading, her photograph beside her role, story and words, and a link to her page. */
export function FounderWords({ founder }: { founder: FounderContent }) {
  const role = roleLine(founder);
  return <section className="founder-words section-shell" aria-label="Our founder">
    <SectionHeading eyebrow="Our founder" title={founder.name} />
    <div className="founder-words-body">
      {founder.image && <figure className="founder-words-photo"><Image src={founder.image} alt={founder.name} fill sizes="(max-width: 900px) 100vw, 55vw" unoptimized /></figure>}
      <div className="founder-words-copy">
        {role && <p className="founder-words-role">{role}</p>}
        {founder.summary && <p className="founder-words-story">{founder.summary}</p>}
        <FounderQuote founder={founder} lit />
        <Link className="text-link" href="/founder">Read her story<ArrowRight aria-hidden="true" /></Link>
      </div>
    </div>
  </section>;
}

/** The top of her own page (/founder): her name, role and story beside her portrait, then her words. */
export function FounderIntro({ founder }: { founder: FounderContent }) {
  return <section className="founder-top section-shell" aria-labelledby="founder-title">
    <div className="founder-top-copy">
      <h1 id="founder-title"><SplitWords text={founder.name} /></h1>
      <p className="founder-role">{roleLine(founder)}</p>
      {founder.summary && <p className="founder-top-summary">{founder.summary}</p>}
    </div>
    {founder.image && <figure className="founder-top-portrait"><Image src={founder.image} alt={founder.name} width={714} height={578} sizes="(max-width: 900px) 100vw, 40vw" priority unoptimized /></figure>}
    <FounderQuote founder={founder} lit={false} />
  </section>;
}
