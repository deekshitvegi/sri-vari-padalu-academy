"use client";

import Image from "next/image";
import { useEffect, useRef, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "../data";
import { prefersReducedMotion } from "../motion";

/** True when a click lands on the visible part of an image drawn with object-fit: contain. */
function onPicture(event: MouseEvent, image: HTMLImageElement) {
  const box = image.getBoundingClientRect();
  const ratio = image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : box.width / Math.max(1, box.height);
  const width = Math.min(box.width, box.height * ratio), height = width / ratio;
  const left = box.left + (box.width - width) / 2, top = box.top + (box.height - height) / 2;
  return event.clientX >= left && event.clientX <= left + width && event.clientY >= top && event.clientY <= top + height;
}

/**
 * A photograph opened over the page. The close button, Escape or a click anywhere outside the
 * photograph goes back; the arrows (and arrow keys) step through the set.
 */
export function PhotoPreview({ images, index, onIndex, label = "Photograph" }: {
  images: GalleryImage[]; index: number | null; onIndex: (index: number | null) => void; label?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pictureRef = useRef<HTMLDivElement>(null);
  const selected = index === null ? undefined : images[index];
  const open = Boolean(selected);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; if (dialog.open) dialog.close(); };
  }, [open]);

  useEffect(() => {
    if (!open || prefersReducedMotion()) return;
    const animation = pictureRef.current?.animate([{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "scale(1)" }], { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" });
    return () => animation?.cancel();
  }, [index, open]);

  const step = (direction: number) => onIndex(((index ?? 0) + direction + images.length) % images.length);
  const close = () => onIndex(null);

  return <dialog className="lightbox photo-preview" ref={dialogRef} aria-label={label} onClose={close}
    onClick={(event) => {
      const target = event.target as HTMLElement;
      if (target.closest("button")) return;
      if (target instanceof HTMLImageElement && onPicture(event, target)) return;
      close();
    }}
    onKeyDown={(event) => {
      if (images.length < 2) return;
      if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
    }}>
    {selected && <>
      <button className="lightbox-close" onClick={close} aria-label="Close photograph"><X aria-hidden="true" /></button>
      {images.length > 1 && <button className="lightbox-prev" onClick={() => step(-1)} aria-label="Previous photograph"><ChevronLeft aria-hidden="true" /></button>}
      <div className="lightbox-image" ref={pictureRef}><Image src={selected.src} alt={selected.alt} fill sizes="95vw" unoptimized /></div>
      {images.length > 1 && <button className="lightbox-next" onClick={() => step(1)} aria-label="Next photograph"><ChevronRight aria-hidden="true" /></button>}
      {images.length > 1 && <p aria-live="polite">{index! + 1} / {images.length}</p>}
    </>}
  </dialog>;
}
