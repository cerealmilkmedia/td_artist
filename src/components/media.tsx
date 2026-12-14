"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Media } from "@/lib/handoff";

const QUERY = "(prefers-reduced-motion: reduce)";
function subscribeMotion(cb: () => void) {
  const q = window.matchMedia(QUERY);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
}

/** one picture or one clip. Clips start muted, loop, and stay a poster for people who ask for less motion. */
export function MediaBlock({ m, priority = false, still = false, className = "" }: { m: Media; priority?: boolean; still?: boolean; className?: string }) {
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
    return <Clip src={m.clip} poster={m.poster} alt={alt} width={width} height={height} ratio={ratio} reduced={reduced} controls={reduced || !!asset.audio} eager={priority} className={`${portrait ? "mx-auto max-w-sm" : ""} ${className}`} />;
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

/** A clip downloads only when it is near the screen, plays while it is in view and pauses when it is not. */
function Clip({ src, poster, alt, width, height, ratio, reduced, controls, eager, className }: { src: string; poster?: string; alt: string; width?: number; height?: number; ratio?: React.CSSProperties; reduced: boolean; controls: boolean; eager: boolean; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(eager);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const nearObs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { rootMargin: "600px" });
    const viewObs = new IntersectionObserver(([e]) => {
      if (reduced) return;
      if (e.isIntersecting) void v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    nearObs.observe(v);
    viewObs.observe(v);
    return () => { nearObs.disconnect(); viewObs.disconnect(); };
  }, [reduced]);
  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      poster={poster}
      aria-label={alt}
      width={width}
      height={height}
      style={ratio}
      muted
      loop
      playsInline
      preload={near ? "auto" : "none"}
      controls={controls}
      onClick={(e) => { const v = e.currentTarget; if (v.paused) void v.play(); else v.pause(); }}
      className={`w-full cursor-pointer rounded-lg border bg-card ${className}`}
    />
  );
}
