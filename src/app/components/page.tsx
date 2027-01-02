import type { Metadata } from "next";
import Link from "next/link";
import { COMPONENTS, MOMENTS, componentsIn } from "@/lib/registry";
import { SITE_TITLE } from "@/lib/site";
import { componentsIndexDescription } from "@/lib/site-pages";
import { Preview } from "../previews";

const title = "Components";
const description = componentsIndexDescription();

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    siteName: SITE_TITLE,
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE_TITLE }],
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function ComponentsPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-12 sm:py-16">
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="site-display">Components</h1>
        <p className="text-[17px] leading-relaxed text-[var(--fg-muted)]">
          {COMPONENTS.length} pieces, grouped by the moment they belong to: {MOMENTS.map((m) => m.label.toLowerCase()).join(" · ")}.
        </p>
      </header>

      {MOMENTS.map((moment) => {
        const items = componentsIn(moment.id);
        if (items.length === 0) return null;
        return (
          <section key={moment.id} aria-labelledby={moment.id} className="flex min-w-0 flex-col gap-5">
            <h2 id={moment.id} className="site-h2">
              {moment.label}
            </h2>
            <ul className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((c) => (
                <li key={c.slug} className="min-w-0">
                  <Link
                    href={`/components/${c.slug}`}
                    aria-label={`${c.name}. ${c.summary}`}
                    className="flex h-full min-w-0 scroll-mt-20 scroll-mb-12 flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[color-mix(in_srgb,var(--fg)_35%,var(--border))] motion-reduce:transition-none"
                  >
                    <div
                      aria-hidden="true"
                      inert
                      className={`pointer-events-none flex h-44 overflow-hidden bg-[var(--bg)] p-4 ${c.slug === "agent-decision-card" || c.slug === "agent-harness" || c.slug === "wait-for-person" || c.slug === "connection-picker" || c.slug === "step-inspector" || c.slug === "generative-answer" || c.slug === "interrupt-answer" || c.slug === "plan-before-run" ? "items-start" : "items-center"}`}
                    >
                      <div className="w-full min-w-0">
                        <Preview slug={c.slug} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 border-t border-[var(--border)] p-4">
                      <h3 className="font-[family-name:var(--mono)] text-[14px] font-medium tracking-[-0.03em]">{c.name}</h3>
                      <p className="text-[13px] leading-relaxed text-[var(--fg-muted)]">{c.summary}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
