import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublicSiteContent } from "./content-store";
import { ButtonLink, CTA, SectionHeading } from "./components/ui";
import { DisciplineStage } from "./components/discipline-stage";
import { DisciplineChapters } from "./components/discipline-chapters";
import { GlobeStage } from "./components/globe-stage";
import { WatchStage } from "./components/watch-stage";
import { SplitWords } from "./components/split-words";
import { BuilderPage, managedPageFor } from "./components/page-builder-renderer";
import { ArchivePreview, HomeClassSchedule } from "./components/home-experiences";
import { FounderWords } from "./components/founder-feature";
import { InternationalSection } from "./components/international-list";

export const dynamic = "force-dynamic";

/* Academy dancers cut out of their stage photographs for the procession, with their sizes. */
const PROCESSION: [string, number, number][] = [["d20", 698, 1000], ["d17", 349, 831], ["d14", 349, 651], ["d24", 846, 800], ["d18", 581, 1000], ["d21", 398, 1000]];

export default async function Home() {
  const content = await getPublicSiteContent();
  const managed = managedPageFor(content, "home");
  if (managed?.layout === "builder") return <BuilderPage page={managed} content={content} />;
  const { classTimings, faculty, founder, programs, home, galleryImages, pageHeroes } = content;
  const gallery = pageHeroes.gallery;
  // All the academy's Gurus, with the founder always first.
  const gurus = [...faculty].sort((a, b) => Number(b.id === founder.facultyId) - Number(a.id === founder.facultyId));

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

    {galleryImages.length > 0 && <GlobeStage images={galleryImages.filter((image) => image.orientation !== "wide").slice(0, 25)} title={gallery?.title || "Gallery"} copy={gallery?.copy} />}

    <WatchStage id="watch" eyebrow={home.watchEyebrow} title={home.watchTitle || "Watch"} copy={home.watchCopy} channelId={content.youtubeChannelId} videos={content.videos} hidden={content.hiddenChannelVideos} />

    <div className="home-paper">
      <FounderWords founder={founder} />
      <InternationalSection international={content.international} galleryImages={galleryImages} />

      {gurus.length > 0 && <section className="teachers" aria-labelledby="teachers-title">
        <div className="teachers-pin">
          <div className="teachers-head"><h2 id="teachers-title"><SplitWords text="Our Gurus" chars /></h2><Link className="text-link" href="/faculty">About our Gurus<ArrowRight aria-hidden="true" /></Link></div>
          <ol className="teacher-list">{gurus.map((member, index) => <li className="teacher" key={member.id}>
            <span className="teacher-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <figure className="teacher-photo"><Image src={member.image} alt={member.name} fill sizes="(max-width: 900px) 70vw, 380px" unoptimized /></figure>
            <div className="teacher-copy">
              <p className="teacher-count"><b>{String(index + 1).padStart(2, "0")}</b> / {String(gurus.length).padStart(2, "0")}</p>
              <h3>{member.name}</h3>
              {member.role && <p className="teacher-role">{member.role}</p>}
              <ul className="teacher-facts">{[member.specialty, member.experience].filter(Boolean).map((fact) => <li key={fact}>{fact}</li>)}</ul>
              {member.description && <p className="teacher-text">{member.description}</p>}
            </div>
          </li>)}</ol>
        </div>
      </section>}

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
