import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { getPublicSiteContent } from "./content-store";
import { classOptions } from "./class-options";
import { ButtonLink, CTA, SectionHeading } from "./components/ui";
import { DisciplineStage } from "./components/discipline-stage";
import { GhungrooStage } from "./components/ghungroo-stage";
import { SplitWords } from "./components/split-words";
import { EnquiryLink } from "./components/enquiry-panel";
import { BuilderPage, managedPageFor } from "./components/page-builder-renderer";
import { ArchivePreview, FacultyExplorer, HomeClassSchedule } from "./components/home-experiences";

export const dynamic = "force-dynamic";

/* Temple settings for the program chapters (generated stills, see design-assets/SOURCE-CREDITS.md). */
const TEMPLE = ["/academy/temple/corridor.jpg", "/academy/temple/pillar.jpg", "/academy/temple/sanctum.jpg"];
/* Academy dancers cut out of their stage photographs for the procession, with their sizes. */
const PROCESSION: [string, number, number][] = [["d20", 698, 1000], ["d17", 349, 831], ["d14", 349, 651], ["d24", 846, 800], ["d18", 581, 1000], ["d21", 398, 1000]];

export default async function Home() {
  const content = await getPublicSiteContent();
  const managed = managedPageFor(content, "home");
  if (managed?.layout === "builder") return <BuilderPage page={managed} content={content} />;
  const { academy, classTimings, faculty, programs, home, galleryImages, pageHeroes } = content;
  const gallery = pageHeroes.gallery;

  return <>
    <DisciplineStage programs={programs} brand={content.header.brandTitle} eyebrow={home.heroEyebrow} title={home.heroTitle} accent={home.heroAccent} copy={home.heroCopy} cutout={home.sculptureImage || home.realDancerImage} />

    <GhungrooStage programs={programs} portrait={home.realDancerImage} />

    <section id="introduction" className="home-about">
      <div className="home-about-bg" aria-hidden="true"><Image src="/academy/temple/bells-macro.jpg" alt="" fill sizes="100vw" unoptimized /></div>
      <div className="home-about-copy section-shell">
        {home.manifestoEyebrow && <p className="kicker">{home.manifestoEyebrow}</p>}
        <h2><SplitWords text={home.manifestoTitle} chars />{home.manifestoAccent && <><br /><span className="accent"><SplitWords text={home.manifestoAccent} chars /></span></>}</h2>
        <p className="lead" data-highlight><SplitWords text={academy.description} mask={false} /></p>
        <p>{home.manifestoCopy}</p>
        <Link href="/about" className="text-link">More about the academy<ArrowRight aria-hidden="true" /></Link>
      </div>
    </section>

    <section className="temple" id="home-programs" aria-labelledby="temple-title">
      <div className="temple-pin">
        <div className="temple-head section-shell">
          {home.programsEyebrow && <p className="kicker">{home.programsEyebrow}</p>}
          <h2 id="temple-title">{home.programsTitle}</h2>
          {home.programsCopy && <p>{home.programsCopy}</p>}
        </div>
        {programs.map((program, index) => {
          const count = classOptions(program, classTimings).length;
          const last = index === programs.length - 1;
          return <article className="temple-chapter" key={program.id} aria-labelledby={`temple-${program.id}`}>
            <div className="temple-scene" aria-hidden="true">
              <Image className={index % 2 || last ? undefined : "is-wide"} src={last ? TEMPLE[2] : TEMPLE[index % 2]} alt="" fill sizes="100vw" unoptimized />
              {!last && index % 2 === 0 && <Image className="is-phone" src="/academy/temple/corridor-phone.jpg" alt="" fill sizes="100vw" unoptimized />}
              {last && <div className="temple-niche"><Image src={home.realDancerImage} alt="" fill sizes="25vw" unoptimized /></div>}
            </div>
            <p className="temple-word" aria-hidden="true">{program.name}</p>
            <figure className="temple-card"><Image src={program.image} alt={`${program.name} at Sri Vari Padalu Academy`} fill sizes="(max-width: 900px) 60vw, 300px" unoptimized /></figure>
            <div className="temple-detail section-shell">
              <p className="kicker">{program.eyebrow}</p>
              <h3 id={`temple-${program.id}`}>{program.name}</h3>
              <ul>{program.highlights.map((item) => <li key={item}><Check aria-hidden="true" />{item}</li>)}</ul>
              <div className="temple-actions">
                <EnquiryLink className="button-link" programSlug={program.slug}>{count ? `See ${count} class ${count === 1 ? "time" : "times"}` : "Ask about class times"}<ArrowRight aria-hidden="true" /></EnquiryLink>
                <Link className="text-link" href={`/programs#${program.slug}`}>{program.name} program details<ArrowUpRight aria-hidden="true" /></Link>
              </div>
            </div>
          </article>;
        })}
        <ol className="temple-steps section-shell" aria-hidden="true">{programs.map((program, index) => <li key={program.id}><i />{String(index + 1).padStart(2, "0")}<b>{program.name}</b><span>{program.eyebrow}</span></li>)}</ol>
      </div>
    </section>

    <section className="procession" aria-labelledby="procession-title">
      <div className="procession-pin">
        <div className="procession-copy section-shell">
          {home.archiveEyebrow && <p className="kicker">{home.archiveEyebrow}</p>}
          <h2 id="procession-title"><SplitWords text={home.archiveTitle} /></h2>
          <ButtonLink href="/gallery">See the gallery</ButtonLink>
          <ArchivePreview image={home.archiveImage} />
        </div>
        <div className="procession-line" aria-hidden="true">{PROCESSION.map(([name, width, height]) => <div className="walker" key={name}><Image src={`/academy/procession/${name}.webp`} alt="" width={width} height={height} unoptimized /></div>)}</div>
      </div>
    </section>

    {galleryImages.length > 0 && <section className="globe" aria-labelledby="globe-title">
      <div className="globe-pin">
        <div className="globe-head section-shell">
          <h2 id="globe-title">{gallery?.title || "Gallery"}</h2>
          {gallery?.copy && <p>{gallery.copy}</p>}
        </div>
        <div className="globe-world">{galleryImages.slice(0, 25).map((image) => <Image className="globe-tile" key={image.id} src={image.src} alt={image.alt} width={240} height={240} unoptimized />)}</div>
      </div>
    </section>}

    <div className="home-paper">
      <section className="home-teachers faculty-editorial section-shell">
        <div className="faculty-title"><h2><SplitWords text="Our teachers" chars /></h2><Link className="text-link" href="/faculty">About our teachers<ArrowRight aria-hidden="true" /></Link></div>
        <FacultyExplorer faculty={faculty} />
      </section>

      <section className="schedule-preview section-shell" id="home-schedule">
        <div className="schedule-visual"><Image src={home.scheduleImage} alt="Classical dancer in performance" fill sizes="(max-width: 620px) 100vw, 45vw" unoptimized /></div>
        <div className="schedule-preview-copy">
          <SectionHeading eyebrow={home.scheduleEyebrow} title={home.scheduleTitle} copy={home.scheduleCopy} />
          <HomeClassSchedule programs={programs} schedules={classTimings} />
        </div>
      </section>
    </div>
    <div className="home-closing"><CTA content={content.cta} /></div>
  </>;
}
