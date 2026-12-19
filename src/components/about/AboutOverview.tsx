"use client";

import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { isRuntimeMediaUrl } from "@/lib/media-url";

type AboutOverviewProps = {
  title: string;
  body: string;
  imageSrc?: string;
};

export function AboutOverview({
  title,
  body,
  imageSrc = "/images/about/overview.jpg",
}: AboutOverviewProps) {
  return (
    <section className="section-padding">
      <div className="container-site grid items-center gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
        <Reveal variant="image" className="group relative lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden bg-charcoal/5">
            <Image
              src={imageSrc}
              alt=""
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
              unoptimized={isRuntimeMediaUrl(imageSrc)}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-charcoal/25 via-transparent to-brand/10 opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
            <span
              aria-hidden
              className="absolute start-0 top-0 h-full w-1 bg-brand"
            />
            <span
              aria-hidden
              className="absolute bottom-0 start-0 h-px w-24 bg-brand transition-all duration-500 group-hover:w-40"
            />
          </div>
        </Reveal>

        <Reveal variant="fadeEnd" className="lg:col-span-6" delay={0.12}>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-brand" />
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          </div>
          <h2 className="max-w-xl font-display text-3xl font-semibold leading-[1.15] tracking-tight text-charcoal md:text-4xl text-balance">
            {title}
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-charcoal-400 md:text-lg">
            {body}
          </p>
          <span aria-hidden className="mt-8 block h-px w-16 bg-brand" />
        </Reveal>
      </div>
    </section>
  );
}
