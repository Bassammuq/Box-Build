"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { Reveal, RevealItem } from "@/components/ui/Reveal";

type ProjectsRevealGridProps = {
  children: ReactNode;
};

export function ProjectsRevealGrid({ children }: ProjectsRevealGridProps) {
  const items = Children.toArray(children).filter(Boolean);

  return (
    <Reveal
      variant="stagger"
      className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((child, index) => (
        <RevealItem
          key={isValidElement(child) && child.key != null ? child.key : index}
        >
          {child}
        </RevealItem>
      ))}
    </Reveal>
  );
}
