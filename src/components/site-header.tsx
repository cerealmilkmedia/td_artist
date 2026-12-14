import Link from "next/link";
import { profile } from "@/data/profile";

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
      <Link href="/" className="font-semibold tracking-tight">{profile.name || "Portfolio"}</Link>
      <nav className="flex items-center gap-5 text-sm text-muted-foreground">
        <Link href="/#work" className="hover:text-foreground">Work</Link>
        <Link href="/about" className="hover:text-foreground">About</Link>
        {profile.resumeUrl ? <a href={profile.resumeUrl} download className="hover:text-foreground">Resume</a> : null}
        {profile.email ? <a href={`mailto:${profile.email}`} className="hover:text-foreground">Contact</a> : null}
      </nav>
    </header>
  );
}
