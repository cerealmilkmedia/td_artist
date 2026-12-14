"use client";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/lib/handoff";

/** one picture, or one clip as a poster with a play button */
export function MediaBlock({ m, priority = false, still = false, className = "" }: { m: Media; priority?: boolean; still?: boolean; className?: string }) {
  const { asset, width, height } = m;
  const alt = asset.alt ?? asset.title;
  const ratio = width && height ? { aspectRatio: `${width} / ${height}` } : undefined;
  const img = m.picture ?? (still ? m.poster : undefined);
  if (img) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img} alt={alt} width={width} height={height} loading={priority ? "eager" : "lazy"} decoding="async" className={`w-full rounded-lg border bg-card ${className}`} />;
  }
  if (m.clip) {
    const portrait = !!height && !!width && height > width;
    return <Clip src={m.clip} poster={m.poster} alt={alt} width={width} height={height} ratio={ratio} controls={!!asset.audio} className={`${portrait ? "mx-auto max-w-sm" : ""} ${className}`} />;
  }
  return (
    <div className={`flex min-h-48 w-full items-center justify-center rounded-lg border border-dashed bg-card p-6 text-center text-sm text-muted-foreground ${className}`}>
      {m.poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={m.poster} alt={alt} className="max-h-full rounded-md" />
      ) : (
        <span>The web copy of this film is being prepared.</span>
      )}
    </div>
  );
}

/** A clip is a poster with a play button. Nothing downloads until the visitor taps it (the page stays light). */
function Clip({ src, poster, alt, width, height, ratio, controls, className }: { src: string; poster?: string; alt: string; width?: number; height?: number; ratio?: React.CSSProperties; controls: boolean; className: string }) {
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { if (started) void ref.current?.play().catch(() => {}); }, [started]);
  if (!started) {
    return (
      <button type="button" onClick={() => setStarted(true)} aria-label={`Play: ${alt}`} style={ratio} className={`group relative block w-full cursor-pointer overflow-hidden rounded-lg border bg-card ${className}`}>
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt="" width={width} height={height} loading="lazy" decoding="async" className="h-full w-full object-contain" />
        ) : null}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/30 transition-transform group-hover:scale-105" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="ml-1 size-7 fill-current"><path d="M8 5v14l11-7z" /></svg>
          </span>
        </span>
      </button>
    );
  }
  return (
    <video ref={ref} src={src} poster={poster} aria-label={alt} width={width} height={height} style={ratio} muted={!controls} loop playsInline controls preload="auto" className={`w-full rounded-lg border bg-card ${className}`} />
  );
}
