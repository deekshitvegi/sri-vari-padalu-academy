"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ZoomIn } from "lucide-react";
import type { GalleryImage } from "../data";
import { prefersReducedMotion } from "../motion";
import { PhotoPreview } from "./photo-preview";

const filters = ["all", "landscape", "portrait", "square"] as const;

export function GalleryExperience({ compact = false, galleryImages }: { compact?: boolean; galleryImages: GalleryImage[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [active, setActive] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const images = galleryImages.filter((image) => filter === "all" || image.orientation === filter).slice(0, compact ? 6 : undefined);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const animation = gridRef.current?.animate([{ opacity: .3, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" });
    return () => animation?.cancel();
  }, [filter]);

  return <>
    {!compact && <>
      <div className="gallery-filters" role="group" aria-label="Filter gallery by orientation">{filters.map((item) => <button key={item} className={filter === item ? "active" : ""} aria-pressed={filter === item} onClick={() => { setFilter(item); setActive(null); }}>{item === "all" ? "All photographs" : item}</button>)}</div>
      <p className="gallery-status" role="status">{images.length} {images.length === 1 ? "photograph" : "photographs"}</p>
    </>}
    {images.length === 0 && <p className="empty-state">No photographs match this filter.</p>}
    <div className={`masonry ${compact ? "compact" : ""}`} ref={gridRef}>{images.map((image, index) => <button className={`gallery-tile ${image.orientation}`} key={image.id} onClick={() => setActive(index)} aria-label={`Open ${image.alt}`}>
      <Image src={image.src} alt={image.alt} fill sizes="(max-width: 620px) 50vw, 33vw" unoptimized />
      <span className="gallery-overlay" aria-hidden="true"><ZoomIn /></span>
    </button>)}</div>
    <PhotoPreview images={images} index={active} onIndex={setActive} label="Gallery photograph" />
  </>;
}
