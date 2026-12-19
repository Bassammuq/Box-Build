"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

export type LegalSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
  after?: string[];
};

type LegalDocumentProps = {
  idPrefix: string;
  title: string;
  intro: string;
  sections: LegalSection[];
  updatedLabel: string;
  updatedDate: string;
  onThisPage: string;
  questionsTitle: string;
  questionsBody: string;
  contactLabel: string;
};

export function LegalDocument({
  idPrefix,
  title,
  intro,
  sections,
  updatedLabel,
  updatedDate,
  onThisPage,
  questionsTitle,
  questionsBody,
  contactLabel,
}: LegalDocumentProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sectionId = (index: number) => `${idPrefix}-${index + 1}`;

  // Highlight the table-of-contents entry of the section being read.
  useEffect(() => {
    const elements = sections
      .map((_, i) => document.getElementById(`${idPrefix}-${i + 1}`))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [idPrefix, sections]);

  return (
    <>
      {/* Simple page header (replaces the hero banner on legal pages) */}
      <header className="border-b border-border">
        <Reveal
          variant="fadeUp"
          className="container-site py-12 md:py-16"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-brand" />
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          </div>
          <h1 className="max-w-3xl font-display text-4xl font-semibold tracking-tight text-charcoal text-balance md:text-5xl">
            {title}
          </h1>
          <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-charcoal-400">
            {updatedLabel}: <span className="text-brand">{updatedDate}</span>
          </p>
        </Reveal>
      </header>

      <section className="section-padding !pt-12 md:!pt-16">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal variant="fadeStart" className="lg:col-span-4">
            <aside className="lg:sticky lg:top-28">
              <h2 className="section-eyebrow">{onThisPage}</h2>
              <ol className="mt-5 space-y-1 border-s border-border">
                {sections.map((section, index) => {
                  const id = sectionId(index);
                  const active = activeId === id;
                  return (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        aria-current={active ? "location" : undefined}
                        className={cn(
                          "-ms-px flex gap-3 border-s-2 py-2 ps-4 text-sm leading-snug transition-all duration-300 hover:border-brand hover:text-brand motion-safe:hover:translate-x-0.5 rtl:motion-safe:hover:-translate-x-0.5",
                          active
                            ? "border-brand font-semibold text-brand"
                            : "border-transparent text-charcoal-400"
                        )}
                      >
                        <span className="font-display text-xs font-semibold tracking-[0.2em] tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </aside>
          </Reveal>

          <div className="lg:col-span-8">
            <Reveal variant="fadeUp">
              <p className="text-lg leading-relaxed text-charcoal-400 md:text-xl">
                {intro}
              </p>
            </Reveal>

            <div className="mt-10 space-y-12 md:mt-12 md:space-y-14">
              {sections.map((section, index) => (
                <div
                  key={sectionId(index)}
                  id={sectionId(index)}
                  className="scroll-mt-28"
                >
                  <Reveal variant="fadeUp">
                    <article className="group border-t border-border pt-8">
                      <p className="font-display text-xs font-semibold tracking-[0.24em] text-brand">
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-charcoal transition-colors duration-300 group-hover:text-brand md:text-3xl">
                        {section.title}
                      </h2>
                      <div className="mt-4 space-y-4 text-base leading-relaxed text-charcoal-400">
                        {section.paragraphs.map((text) => (
                          <p key={text}>{text}</p>
                        ))}
                      </div>
                      {section.bullets && section.bullets.length > 0 ? (
                        <ul className="mt-4 space-y-3 text-base leading-relaxed text-charcoal-400">
                          {section.bullets.map((text) => (
                            <li key={text} className="flex gap-3">
                              <span
                                aria-hidden
                                className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-brand"
                              />
                              <span>{text}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {section.after && section.after.length > 0 ? (
                        <div className="mt-4 space-y-4 text-base leading-relaxed text-charcoal-400">
                          {section.after.map((text) => (
                            <p key={text}>{text}</p>
                          ))}
                        </div>
                      ) : null}
                    </article>
                  </Reveal>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface-grid section-padding !py-16 md:!py-20">
        <Reveal
          variant="fadeUp"
          className="container-site flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"
        >
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal md:text-3xl">
              {questionsTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-charcoal-400">
              {questionsBody}
            </p>
          </div>
          <Link href="/contact" className="btn-primary group shrink-0">
            {contactLabel}
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
              aria-hidden
            />
          </Link>
        </Reveal>
      </section>
    </>
  );
}
