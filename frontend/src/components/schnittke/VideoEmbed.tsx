"use client";

import { useState } from "react";

/**
 * YouTube-Video erst nach Klick laden (Zwei-Klick-Lösung): Vorher wird keine
 * Verbindung zu YouTube aufgebaut, danach über youtube-nocookie.com.
 */
export const VideoEmbed = ({ id, title }: { id: string; title: string }) => {
  const [active, setActive] = useState(false);

  return (
    <div className="video-frame">
      {active ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="video-consent" onClick={() => setActive(true)} aria-label={`Video abspielen: ${title}`}>
          <span className="video-consent__play" aria-hidden>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffffff">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <small>
            Mit dem Klick wird das Video von YouTube geladen. Dabei werden Daten an Google übertragen – siehe
            Datenschutzerklärung.
          </small>
        </button>
      )}
    </div>
  );
};
