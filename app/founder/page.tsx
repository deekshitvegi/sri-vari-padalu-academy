import Image from "next/image";
import type { Metadata } from "next";
import { getPublicSiteContent } from "../content-store";
import { FounderIntro } from "../components/founder-feature";
import { InternationalList } from "../components/international-list";
import { SplitWords } from "../components/split-words";

export const metadata: Metadata = { title: "Our founder", description: "Dr. Nalla Rama Devi, founder of Sri Vari Padalu Academy: her training, gurus, performances and awards." };
export const dynamic = "force-dynamic";

/** "Name: detail" shows the name in bold; an item without a colon is shown as it is. */
function LedgerItem({ item }: { item: string }) {
  const at = item.indexOf(": ");
  return <li>{at > 0 ? <><strong>{item.slice(0, at)}</strong><span>{item.slice(at + 2)}</span></> : <span>{item}</span>}</li>;
}

/** The founder's own page: her name, portrait and words, then her story in numbered chapters from her biography, ending with her international performances. */
export default async function FounderPage() {
  const content = await getPublicSiteContent();
  const { founder } = content;
  const family = content.galleryImages.find((image) => image.orientation === "wide");
  const chapters = founder.sections.filter((section) => section.title && (section.body || section.items.length));
  const { international } = content;
  const abroad = international.events.some((item) => item.place);
  return <>
    <FounderIntro founder={founder} />
    <div id="page-content" className="founder-story section-shell">
      {chapters.map((section, index) => <section className="founder-chapter" key={section.id} aria-labelledby={`founder-${section.id}`}>
        <div className="founder-chapter-head">
          <span className="founder-chapter-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <h2 id={`founder-${section.id}`}><SplitWords text={section.title} /></h2>
        </div>
        <div className="founder-chapter-body">
          {section.body.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean).map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}
          {section.items.length > 0 && <ul className="founder-ledger">{section.items.map((item) => <LedgerItem key={item} item={item} />)}</ul>}
        </div>
      </section>)}
      {abroad && <section className="founder-chapter" aria-labelledby="founder-international">
        <div className="founder-chapter-head">
          <span className="founder-chapter-number" aria-hidden="true">{String(chapters.length + 1).padStart(2, "0")}</span>
          <h2 id="founder-international"><SplitWords text={international.title || "International performances"} /></h2>
        </div>
        <div className="founder-chapter-body">
          {international.intro && <p>{international.intro}</p>}
          <InternationalList international={international} galleryImages={content.galleryImages} />
        </div>
      </section>}
    </div>
    {family && <figure className="founder-family section-shell">
      <div className="founder-family-image"><Image src={family.src} alt={family.alt} fill sizes="(max-width: 1340px) 100vw, 1280px" unoptimized /></div>
      <figcaption>{family.alt}</figcaption>
    </figure>}
  </>;
}
