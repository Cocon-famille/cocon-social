"use client";

import { useRef, useState } from "react";
import type { Post } from "@/lib/types";

function PlayButton({ size }: { size: number }) {
  return (
    <div
      className="rounded-full bg-ivoire flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: `${Math.round(size * 0.3)}px solid var(--color-encre)`,
          borderTop: `${Math.round(size * 0.2)}px solid transparent`,
          borderBottom: `${Math.round(size * 0.2)}px solid transparent`,
          marginLeft: Math.round(size * 0.08),
        }}
      />
    </div>
  );
}

export function PostMedia({ media }: { media: NonNullable<Post["media"]> }) {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  if (media.kind === "photo") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={media.url} alt="" className="h-[230px] w-full object-cover" />;
  }

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      video.pause();
    } else {
      video.currentTime = 0;
      video.play();
    }
    setPlaying(!playing);
  }

  // Instant: muted by default, plays only on tap — never on scroll/autoplay.
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Mettre en pause l’Instant" : "Lire l’Instant (sans le son)"}
      className="relative mx-[18px] h-[260px] w-[calc(100%-36px)] overflow-hidden rounded-[18px] bg-sauge-dark"
    >
      <video
        ref={videoRef}
        src={media.url}
        muted
        playsInline
        onEnded={() => setPlaying(false)}
        className="h-full w-full object-cover"
      />
      {!playing && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-encre/10">
          <PlayButton size={52} />
          <span className="font-mono text-xs text-secondaire bg-ivoire px-3 py-1.5 rounded-full">
            {media.durationLabel ?? "Instant"}
          </span>
        </div>
      )}
    </button>
  );
}
