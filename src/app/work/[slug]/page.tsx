import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MediaBlock } from "@/components/media";
import { Badge } from "@/components/ui/badge";
import { projects } from "@/data/projects";
import { cleanCaption, cleanPoints, HIDDEN_ASSETS, HIDDEN_SECTIONS, voice, workDates } from "@/lib/copy";
import { getCaseStudy, mediaFor } from "@/lib/handoff";

const live = () => projects.filter((p) => p.published);

export function generateStaticParams() {
  return live().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (!live().some((p) => p.slug === slug)) return {};
  const c = getCaseStudy(slug);
  return { title: c.seo_title, description: c.seo_description };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!live().some((p) => p.slug === slug)) notFound();
  const c = getCaseStudy(slug);
  const meta = projects.find((p) => p.slug === slug)!;
  const [name, ...rest] = c.title.split(":");
  return (
    <main className="mx-auto max-w-5xl px-6 pb-24 pt-8">
      <p className="text-sm text-muted-foreground">{meta.label ? `${meta.label} study` : "Case study"}{workDates(c.dates) ? ` · ${workDates(c.dates)}` : ""}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight md:text-5xl">{name}</h1>
      {rest.length ? <p className="mt-2 text-xl text-muted-foreground">{rest.join(":").trim()}</p> : null}
      <p className="mt-4 flex flex-wrap gap-2">{meta.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}</p>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed">{voice(c.pitch_short)}</p>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">Made with: {voice(c.made_with)}</p>

      {c.page_sections.filter((s) => !HIDDEN_SECTIONS.has(s.id)).map((s, i) => {
        const all = s.assets.filter((id) => !HIDDEN_ASSETS.has(`${c.slug}/${id}`)).map((id) => mediaFor(c, id)).filter((m) => m !== null);
        const ready = all.filter((m) => m.picture || m.clip || m.poster);
        // a film without a web copy shows one placeholder, not one per master
        const media = ready.length ? ready : all.slice(0, 1);
        const points = cleanPoints(s.points);
        if (!media.length && !points.length) return null;
        return (
          <section key={s.id} className="mt-16">
            {i > 0 ? <h2 className="mb-4 text-2xl font-semibold tracking-tight">{s.title}</h2> : null}
            {points.length ? <ul className="mb-6 max-w-3xl list-disc space-y-2 pl-5 text-muted-foreground">{points.map((p) => <li key={p}>{voice(p)}</li>)}</ul> : null}
            <div className="grid gap-6">
              {media.map((m) => (
                <figure key={m.asset.id}>
                  <MediaBlock m={m} priority={i === 0} />
                  {m.asset.caption && cleanCaption(m.asset.caption) ? <figcaption className="mt-2 max-w-3xl text-sm text-muted-foreground">{voice(cleanCaption(m.asset.caption))}</figcaption> : null}
                </figure>
              ))}
            </div>
          </section>
        );
      })}

      <footer className="mt-16 border-t pt-6 text-sm text-muted-foreground">{c.disclaimer}</footer>
    </main>
  );
}
