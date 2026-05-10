import { cn } from '@/lib/utils';

interface SummaryRowProps {
  label: string;
  value: string;
  highlight?: boolean;
  className?: string;
}

export function SummaryRow({ label, value, highlight, className }: SummaryRowProps) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between py-2 border-b border-[var(--color-line)] last:border-0',
        highlight && 'bg-[var(--color-brand-soft)] -mx-4 px-4 rounded',
        className,
      )}
    >
      <span className="text-xs font-medium text-[var(--color-ink-muted)] uppercase tracking-wide flex-shrink-0 mr-4">
        {label}
      </span>
      <span className={cn('text-sm text-right', highlight ? 'text-[var(--color-brand)] font-medium' : 'text-[var(--color-ink-soft)]')}>
        {value}
      </span>
    </div>
  );
}
