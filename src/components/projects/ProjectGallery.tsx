"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type GalleryImage = {
  src: string;
  alt: string;
};

type ProjectGalleryProps = {
  images: GalleryImage[];
  className?: string;
};

export function ProjectGallery({ images, className }: ProjectGalleryProps) {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();

  if (images.length === 0) {
    return null;
  }

  const current = images[Math.min(active, images.length - 1)];

  return (
    <div className={cn("space-y-3", className)}>
      {/* Profile photos are often collages: show them whole (contain) on a charcoal plate */}
      <div className="relative aspect-[16/10] overflow-hidden bg-charcoal">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={current.src}
            className="absolute inset-0"
            initial={reduceMotion ? false : { opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={current.src}
              alt={current.alt}
              fill
              priority={active === 0}
              className="object-contain"
              sizes="(max-width: 1024px) 100vw, 60vw"
            />
          </motion.div>
        </AnimatePresence>
        {images.length > 1 ? (
          <span className="absolute bottom-3 end-3 rounded-sm bg-charcoal/80 px-2 py-1 text-xs font-medium tabular-nums text-white">
            {active + 1} / {images.length}
          </span>
        ) : null}
      </div>

      {images.length > 1 ? (
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {images.map((image, i) => (
            <li key={image.src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={image.alt}
                aria-current={i === active ? "true" : undefined}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden bg-charcoal/5 outline-none transition",
                  "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
                  i === active
                    ? "ring-2 ring-brand"
                    : "opacity-70 hover:opacity-100"
                )}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="120px"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
