import { VideoGallery } from "../components/video-gallery";
import type { Metadata } from "next";
import { getPublicSiteContent } from "../content-store";
import { GalleryExperience } from "../components/gallery-experience";
import { InternationalSection } from "../components/international-list";
import { BuilderPage, managedPageFor } from "../components/page-builder-renderer";
import { PageHero, SectionHeading } from "../components/ui";

export const metadata: Metadata = { title: "Gallery", description: "Photos, YouTube performances, and livestreams from Sri Vari Padalu Academy." };
export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const content = await getPublicSiteContent();
  const managed = managedPageFor(content, "gallery");
  if (managed?.layout === "builder") return <BuilderPage page={managed} content={content} />;
  return <>
    <PageHero {...content.pageHeroes.gallery} />
    <section id="page-content" className="gallery-page-section section-shell"><SectionHeading title="Photographs" /><GalleryExperience galleryImages={content.galleryImages} /></section>
    <InternationalSection international={content.international} galleryImages={content.galleryImages} />
    <VideoGallery channelId={content.youtubeChannelId} videos={content.videos} hidden={content.hiddenChannelVideos} />
  </>;
}
