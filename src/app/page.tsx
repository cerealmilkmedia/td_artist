import { ProjectCard, type CardData } from "@/components/project-card";
import { MediaBlock } from "@/components/media";
import { Button } from "@/components/ui/button";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { firstSentence, getCaseStudy, mediaFor } from "@/lib/handoff";

function cards(): CardData[] {
  return projects.filter((p) => p.published).map((p) => {
    const c = getCaseStudy(p.slug);
    const hero = c.page_sections.flatMap((s) => s.assets).map((id) => mediaFor(c, id)).find((m) => m && (m.picture || m.poster)) ?? null;
    return { slug: p.slug, title: c.title, line: firstSentence(c.pitch_short), tags: p.tags, label: p.label, media: hero };
  });
}

export default function Home() {
  const list = cards();
  const lead = list[0]; const leadClip = mediaFor(getCaseStudy(lead.slug), getCaseStudy(lead.slug).page_sections[0].assets[0]);
  return (
    <main>
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-10 md:pt-16">
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl">{profile.headline}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{profile.subline}</p>
        {profile.resumeUrl ? <Button asChild className="mt-6"><a href={profile.resumeUrl} download>Download résumé (PDF)</a></Button> : null}
        {leadClip ? <div className="mt-10"><MediaBlock m={leadClip} priority /></div> : null}
      </section>
      <section id="work" className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="mb-8 text-sm font-medium uppercase tracking-widest text-muted-foreground">Selected work</h2>
        <ul className="grid gap-12 md:grid-cols-2">
          {list.map((p, i) => <ProjectCard key={p.slug} p={p} index={i} />)}
        </ul>
      </section>
    </main>
  );
}
