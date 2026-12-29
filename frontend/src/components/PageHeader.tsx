import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  accentDot?: boolean;
};

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
  accentDot = true,
}: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-border/70">
      <div className="min-w-0">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          {accentDot && <span className="h-1.5 w-1.5 rounded-full bg-calorie shrink-0" />}
          <span className="truncate">{eyebrow}</span>
        </div>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-foreground leading-[1.1] truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
