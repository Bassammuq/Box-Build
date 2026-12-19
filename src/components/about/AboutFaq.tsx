"use client";

import { useId, useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal, RevealItem } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

type AboutFaqProps = {
  title: string;
  subtitle?: string;
  items: FaqItem[];
  contactTitle: string;
  contactBody: string;
  contactLabel: string;
};

export function AboutFaq({
  title,
  subtitle,
  items,
  contactTitle,
  contactBody,
  contactLabel,
}: AboutFaqProps) {
  const baseId = useId();
  // First question is open by default; one answer is open at a time.
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section className="border-t border-border section-padding">
      <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal variant="fadeStart" className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-brand" />
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-charcoal md:text-4xl text-balance">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-5 max-w-md text-base leading-relaxed text-charcoal-400 md:text-lg">
                {subtitle}
              </p>
            ) : null}

            <div className="mt-10 hidden border-t border-border pt-8 lg:block">
              <p className="font-display text-lg font-semibold text-charcoal">
                {contactTitle}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-400">
                {contactBody}
              </p>
              <Link href="/contact" className="btn-primary group mt-6">
                {contactLabel}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                  aria-hidden
                />
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-8">
          <Reveal as="ul" variant="stagger" className="space-y-3">
            {items.map((item, index) => {
              const open = openId === item.id;
              const buttonId = `${baseId}-q-${item.id}`;
              const panelId = `${baseId}-a-${item.id}`;
              return (
                <RevealItem as="li" key={item.id}>
                  <div
                    className={cn(
                      "group relative overflow-hidden border bg-white transition-all duration-500",
                      open
                        ? "border-brand/45 shadow-[0_22px_48px_-28px_rgba(45,47,51,0.38)]"
                        : "border-border hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-[0_18px_40px_-30px_rgba(45,47,51,0.35)]"
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-y-0 start-0 w-1 bg-brand transition-opacity duration-500",
                        open ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      )}
                    />
                    <h3>
                      <button
                        type="button"
                        id={buttonId}
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpenId(open ? null : item.id)}
                        className="flex w-full items-center gap-4 p-5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand md:gap-5 md:p-6"
                      >
                        <span
                          aria-hidden
                          className="hidden font-display text-xs font-semibold tracking-[0.24em] text-brand sm:block"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cn(
                            "flex-1 font-display text-lg font-semibold leading-snug tracking-tight transition-colors duration-300 md:text-xl",
                            open
                              ? "text-brand"
                              : "text-charcoal group-hover:text-brand"
                          )}
                        >
                          {item.question}
                        </span>
                        <span
                          aria-hidden
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center transition-colors duration-300",
                            open
                              ? "bg-brand text-white"
                              : "bg-surface text-charcoal group-hover:bg-brand group-hover:text-white"
                          )}
                        >
                          <Plus
                            className={cn(
                              "h-4 w-4 transition-transform duration-500 motion-reduce:transition-none",
                              open && "rotate-45"
                            )}
                            strokeWidth={2}
                          />
                        </span>
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      aria-hidden={!open}
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none",
                        open
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="px-5 pb-6 text-base leading-relaxed text-charcoal-400 sm:ps-[4.25rem] md:px-6 md:pb-7 md:ps-[4.75rem] md:pe-20">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </RevealItem>
              );
            })}
          </Reveal>

          <Reveal variant="fadeUp" className="mt-10 lg:hidden">
            <div className="border-t border-border pt-8">
              <p className="font-display text-lg font-semibold text-charcoal">
                {contactTitle}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-400">
                {contactBody}
              </p>
              <Link href="/contact" className="btn-primary group mt-6">
                {contactLabel}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                  aria-hidden
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
