import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FounderContent } from "../data";
import { SplitWords } from "./split-words";

/**
 * Her words side by side in English and Telugu, the same size, signed with her name (and `role`);
 * `children` sit beside the signature. On the home page both languages light up word by word as
 * they scroll past; her own page shows them already lit and unsigned, under her name.
 */
function FounderQuote({ founder, lit, signed = true, role, children }: { founder: FounderContent; lit: boolean; signed?: boolean; role?: string; children?: React.ReactNode }) {
  const highlight = lit ? true : undefined;
  // With both languages, wide screens set them side by side (home.css).
  return <figure className="founder-quote" data-pair={founder.quote && founder.quoteTelugu ? "" : undefined}>
    {(founder.quote || founder.quoteTelugu) && <blockquote>
      {founder.quote && <p lang="en" data-highlight={highlight}><SplitWords text={`“${founder.quote}”`} mask={false} /></p>}
      {founder.quoteTelugu && <p lang="te" data-highlight={highlight}><SplitWords text={`“${founder.quoteTelugu}”`} mask={false} /></p>}
    </blockquote>}
    {signed && <figcaption>
      <div className="founder-sign"><p className="founder-quote-name">{founder.name}</p>{role && <p className="founder-role">{role}</p>}</div>
      {children}
    </figcaption>}
  </figure>;
}

const roleLine = (founder: FounderContent) => [founder.role, founder.arts].filter(Boolean).join(". ");

/** The home page, on the paper just before the Gurus (her portrait leads that deck): her words, signed with her role, beside a short story and a link to her page. */
export function FounderWords({ founder }: { founder: FounderContent }) {
  return <section className="founder-words section-shell" aria-labelledby="founder-words-title">
    <h2 id="founder-words-title" className="sr-only">Our founder</h2>
    <FounderQuote founder={founder} lit role={roleLine(founder)}>
      <div className="founder-words-story">
        {founder.summary && <p>{founder.summary}</p>}
        <Link className="text-link" href="/founder">Read her story<ArrowRight aria-hidden="true" /></Link>
      </div>
    </FounderQuote>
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
    {(founder.quote || founder.quoteTelugu) && <FounderQuote founder={founder} lit={false} signed={false} />}
  </section>;
}
