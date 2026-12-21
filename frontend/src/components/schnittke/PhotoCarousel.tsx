"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Photo } from "./room-photos";
import "./photo-carousel.css";

/** Fotos zum Durchblättern: auf dem Handy wischen, sonst mit den Pfeilen. Füllt das umgebende Element. */
export const PhotoCarousel = ({ label, photos, sizes }: { label: string; photos: Photo[]; sizes: string }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const show = (next: number) => {
    const track = trackRef.current;
    track?.scrollTo({ left: ((next + photos.length) % photos.length) * track.clientWidth });
  };

  return (
    <div className="photos" role="group" aria-label={`Fotos: ${label}`}>
      <div
        ref={trackRef}
        className="photos__track"
        onScroll={(event) => setIndex(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
      >
        {photos.map((photo) => (
          <div key={photo.src} className="photos__slide">
            <Image src={photo.src} alt={photo.alt} fill sizes={sizes} />
          </div>
        ))}
      </div>
      {photos.length > 1 ? (
        <div className="photos__nav">
          <button type="button" aria-label="Vorheriges Foto" onClick={() => show(index - 1)}>
            ←
          </button>
          <span aria-live="polite">
            {index + 1} / {photos.length}
          </span>
          <button type="button" aria-label="Nächstes Foto" onClick={() => show(index + 1)}>
            →
          </button>
        </div>
      ) : null}
    </div>
  );
};
