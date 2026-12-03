import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublicSiteContent } from "./content-store";
import { ButtonLink, CTA, SectionHeading } from "./components/ui";
import { DisciplineStage } from "./components/discipline-stage";
import { DisciplineChapters } from "./components/discipline-chapters";
import { GlobeStage } from "./components/globe-stage";
import { SplitWords } from "./components/split-words";
import { BuilderPage, managedPageFor } from "./components/page-builder-renderer";
import { ArchivePreview, FacultyExplorer, HomeClassSchedule } from "./components/home-experiences";

export const dynamic = "force-dynamic";

/* Academy dancers cut out of their stage photographs for the procession, with their sizes. */
const PROCESSION: [string, number, number][] = [["d20", 698, 1000], ["d17", 349, 831], ["d14", 349, 651], ["d24", 846, 800], ["d18", 581, 1000], ["d21", 398, 1000]];

export default async function Home() {
  const content = await getPublicSiteContent();
  const managed = managedPageFor(content, "home");
  if (managed?.layout === "builder") return <BuilderPage page={managed} content={content} />;
  const { classTimings, faculty, programs, home, galleryImages, pageHeroes } = content;
  const gallery = pageHeroes.gallery;

  return <>
    <DisciplineStage programs={programs} brand={content.header.brandTitle} eyebrow={home.heroEyebrow} title={home.heroTitle} accent={home.heroAccent} copy={home.heroCopy} cutout={home.sculptureImage || home.realDancerImage} />

    <DisciplineChapters programs={programs} schedules={classTimings} title={home.programsTitle || "What we teach"} />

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

    {galleryImages.length > 0 && <GlobeStage images={galleryImages.slice(0, 25)} title={gallery?.title || "Gallery"} copy={gallery?.copy} />}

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
