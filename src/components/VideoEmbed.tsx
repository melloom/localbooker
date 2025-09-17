"use client";

import { useState } from "react";

export default function VideoEmbed({ youTubeId }: { youTubeId: string }) {
  const [playing, setPlaying] = useState(false);
  const thumbnail = `https://img.youtube.com/vi/${youTubeId}/hqdefault.jpg`;
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube.com/embed/${youTubeId}?autoplay=1&rel=0&modestbranding=1`}
          title="FlowBook product tour"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full"
          aria-label="Play product tour"
        >
          <img src={thumbnail} alt="FlowBook tour thumbnail" className="h-full w-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-black/30" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white shadow-lg backdrop-blur transition group-hover:bg-white/20">
              <div className="grid place-items-center rounded-full bg-white text-black size-8">▶</div>
              <span>Watch product tour</span>
            </div>
          </div>
        </button>
      )}
    </div>
  );
}

