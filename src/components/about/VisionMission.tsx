"use client";

import { Eye, Target, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

type VisionMissionProps = {
  visionTitle: string;
  visionBody: string;
  missionTitle: string;
  missionBody: string;
};

const items: {
  key: "vision" | "mission";
  icon: LucideIcon;
}[] = [
  { key: "vision", icon: Eye },
  { key: "mission", icon: Target },
];

export function VisionMission({
  visionTitle,
  visionBody,
  missionTitle,
  missionBody,
}: VisionMissionProps) {
  const content = {
    vision: { title: visionTitle, body: visionBody },
    mission: { title: missionTitle, body: missionBody },
  };

  return (
    <section className="border-y border-border bg-surface-grid section-padding">
      <div className="container-site grid gap-10 md:grid-cols-2 md:gap-12 lg:gap-16">
        {items.map(({ key, icon: Icon }, index) => (
          <Reveal
            key={key}
            variant={index === 0 ? "fadeStart" : "fadeEnd"}
            delay={index * 0.12}
          >
            <article className="relative">
              <div className="mb-6 flex h-12 w-12 items-center justify-center bg-brand text-white">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </div>
              <h2 className="section-eyebrow !mb-3">{content[key].title}</h2>
              <p className="text-lg leading-relaxed text-charcoal-400 md:text-xl">
                {content[key].body}
              </p>
              <span
                aria-hidden
                className="mt-8 block h-px w-12 origin-start bg-brand/70"
              />
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
