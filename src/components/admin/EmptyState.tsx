import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  icon: Icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface px-6 py-14 text-center",
        className
      )}
    >
      {Icon ? (
        <Icon className="mb-3 h-10 w-10 text-charcoal-300" aria-hidden />
      ) : null}
      <p className="font-medium text-charcoal">{title}</p>
      {description ? (
        <p className="mt-1 max-w-md text-sm text-charcoal-400">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}