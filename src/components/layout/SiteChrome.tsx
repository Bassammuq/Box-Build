"use client";

import type { ReactNode } from "react";
import { useSelectedLayoutSegments } from "next/navigation";

type SiteChromeProps = {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
};

export function SiteChrome({ header, footer, children }: SiteChromeProps) {
  const segments = useSelectedLayoutSegments();
  const isAdmin = segments[0] === "admin";

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      <div className="min-h-screen">{children}</div>
      {footer}
    </>
  );
}
