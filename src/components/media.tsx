"use client";
import { useRef, useSyncExternalStore } from "react";
import type { Media } from "@/lib/handoff";

const QUERY = "(prefers-reduced-motion: reduce)";
function subscribeMotion(cb: () => void) {
  const q = window.matchMedia(QUERY);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
}

/** one picture or one clip. Clips start muted, loop, and stay a poster for people who ask for less motion. */
export function MediaBlock({ m, priority = false, still = false, className = "" }: { m: Media; priority?: boolean; still?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(QUERY).matches, () => true);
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
    return (
      <video
        ref={ref}
        src={m.clip}
        poster={m.poster}
        aria-label={alt}
        width={width}
        height={height}
        style={ratio}
        muted
        loop
        playsInline
        preload="metadata"
        autoPlay={!reduced}
        controls={reduced || !!asset.audio}
        onClick={(e) => { const v = e.currentTarget; if (v.paused) void v.play(); else v.pause(); }}
        className={`${portrait ? "mx-auto max-w-sm" : ""} w-full cursor-pointer rounded-lg border bg-card ${className}`}
      />
    );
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
