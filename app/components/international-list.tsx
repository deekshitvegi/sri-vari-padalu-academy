import Image from "next/image";
import type { GalleryImage, InternationalContent } from "../data";
import { SectionHeading } from "./ui";

/**
 * The founder's international performances as an index of places, each with its event and honour and
 * the gallery photographs tagged with it in the admin (up to three).
 */
export function InternationalList({ international, galleryImages }: { international: InternationalContent; galleryImages: GalleryImage[] }) {
  const events = international.events.filter((item) => item.place);
  if (!events.length) return null;
  return <ol className="abroad-list">{events.map((item) => {
    const photos = galleryImages.filter((image) => image.event === item.id).slice(0, 3);
    return <li className="abroad-row" key={item.id}>
      <h3>{item.place}</h3>
      <div className="abroad-detail">
        {item.event && <p>{item.event}</p>}
        {item.honour && <p className="abroad-honour">{item.honour}</p>}
      </div>
      {photos.length > 0 && <div className="abroad-photos">{photos.map((photo) => <figure key={photo.id}><Image src={photo.src} alt={photo.alt} fill sizes="160px" unoptimized /></figure>)}</div>}
    </li>;
  })}</ol>;
}

/** The list with its heading and introduction, for the home page and the gallery. */
export function InternationalSection({ international, galleryImages }: { international: InternationalContent; galleryImages: GalleryImage[] }) {
  if (!international.events.some((item) => item.place)) return null;
  return <section className="abroad section-shell" aria-label={international.title || "International performances"}>
    <SectionHeading title={international.title || "International performances"} copy={international.intro} />
    <InternationalList international={international} galleryImages={galleryImages} />
  </section>;
}
