import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  accent?: boolean;
  className?: string;
};

export function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "admin-card flex flex-col gap-2",
        accent && "border-brand/30 bg-brand-50/40",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-charcoal-400">{label}</p>
        {Icon ? (
          <Icon className="h-5 w-5 shrink-0 text-brand" aria-hidden />
        ) : null}
      </div>
      <p className="font-display text-3xl font-semibold text-charcoal">{value}</p>
    </div>
  );
}