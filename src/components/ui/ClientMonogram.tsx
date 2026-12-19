"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Uniform inset for every logo so object-contain fits the same content box. */
const LOGO_PAD = "p-3 sm:p-3.5";

export function ClientLogo({
  name,
  logoUrl,
  className,
}: {
  name: string;
  logoUrl: string | null;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const showMonogram = !logoUrl || failed;

  if (showMonogram) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-white font-display text-lg font-semibold tracking-tight text-charcoal",
          className
        )}
        title={name}
      >
        {initials || name.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      {/* Nested box so padding insets the fill image (absolute children ignore parent padding). */}
      <div className={cn("relative h-full w-full", LOGO_PAD)}>
        <div className="relative h-full w-full">
          <Image
            src={logoUrl}
            alt={name}
            fill
            className="object-contain object-center"
            sizes="(max-width: 640px) 176px, (max-width: 768px) 208px, 224px"
            onError={() => setFailed(true)}
          />
        </div>
      </div>
    </div>
  );
}
