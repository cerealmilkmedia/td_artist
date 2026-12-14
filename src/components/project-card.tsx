"use client";
import Link from "next/link";
import { LazyMotion, m } from "motion/react";
import { MediaBlock } from "@/components/media";
import { Badge } from "@/components/ui/badge";
import type { Media } from "@/lib/handoff";

export interface CardData { slug: string; title: string; line: string; tags: string[]; label?: string; media: Media | null }

export function ProjectCard({ p, index }: { p: CardData; index: number }) {
  const name = p.title.split(":")[0];
  return (
    <LazyMotion features={() => import("@/lib/motion-features").then((r) => r.default)}>
    <m.li
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 3) * 0.06, ease: "easeOut" }}
      className="group"
    >
      <Link href={`/work/${p.slug}`} className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4">
        <div className="overflow-hidden rounded-xl">{p.media ? <MediaBlock m={p.media} still className="aspect-[16/10] object-contain transition-transform duration-500 group-hover:scale-[1.02]" /> : null}</div>
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h3 className="text-xl font-semibold tracking-tight">{name}</h3>
          {p.label ? <Badge variant="outline">{p.label}</Badge> : null}
        </div>
        <p className="mt-1 text-muted-foreground">{p.line}</p>
        <p className="mt-3 flex flex-wrap gap-2">{p.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}</p>
      </Link>
    </m.li>
    </LazyMotion>
  );
}
