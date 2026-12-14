import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { about } from "@/data/about";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "About",
  description: `${profile.name || "Technical artist"}: ${profile.headline}.`,
};

export default function About() {
  return (
    <main className="mx-auto max-w-3xl px-6 pb-24 pt-8">
      <h1 className="text-4xl font-semibold tracking-tight">{profile.name || "About"}</h1>
      <p className="mt-2 text-xl text-muted-foreground">{profile.headline}</p>
      <div className="mt-8 space-y-4 text-lg leading-relaxed">{about.intro.map((t) => <p key={t}>{t}</p>)}</div>
      {profile.resumeUrl ? <Button asChild className="mt-8"><a href={profile.resumeUrl} download>Download résumé (PDF)</a></Button> : null}

      <h2 className="mb-4 mt-16 text-sm font-medium uppercase tracking-widest text-muted-foreground">Experience</h2>
      <ol className="space-y-8">
        {about.roles.map((r) => (
          <li key={r.title}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="text-lg font-semibold">{r.title}</h3>
              <span className="text-sm text-muted-foreground">{r.when}</span>
            </div>
            <p className="mt-1 text-muted-foreground">{r.text}</p>
          </li>
        ))}
      </ol>

      <h2 className="mb-4 mt-16 text-sm font-medium uppercase tracking-widest text-muted-foreground">Tools</h2>
      <dl className="space-y-4">
        {about.skills.map((g) => (
          <div key={g.group} className="grid gap-2 md:grid-cols-[12rem_1fr]">
            <dt className="font-medium">{g.group}</dt>
            <dd className="flex flex-wrap gap-2">{g.items.map((i) => <Badge key={g.group + i} variant="secondary">{i}</Badge>)}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
