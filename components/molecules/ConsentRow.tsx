'use client';

import * as Checkbox from '@radix-ui/react-checkbox';
import { IconCheck, IconInfoCircle } from '@tabler/icons-react';
import { cn } from '@/lib/utils';

interface ConsentRowProps {
  id: string;
  label: string;
  description?: string;
  tooltip?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  required?: boolean;
  className?: string;
}

export function ConsentRow({
  id,
  label,
  description,
  tooltip,
  checked,
  onCheckedChange,
  required,
  className,
}: ConsentRowProps) {
  return (
    <div className={cn('flex items-start gap-3 py-3 border-b border-[var(--color-line)] last:border-0', className)}>
      <Checkbox.Root
        id={id}
        checked={checked}
        onCheckedChange={(v) => onCheckedChange?.(v === true)}
        className="w-5 h-5 mt-0.5 rounded border-2 border-[var(--color-line-strong)] flex items-center justify-center data-[state=checked]:bg-[var(--color-brand)] data-[state=checked]:border-[var(--color-brand)] flex-shrink-0 transition-colors"
      >
        <Checkbox.Indicator>
          <IconCheck size={12} className="text-white" strokeWidth={3} />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <div className="flex-1 min-w-0">
        <label
          htmlFor={id}
          className="flex items-center gap-1.5 text-sm font-medium text-[var(--color-ink-soft)] cursor-pointer"
        >
          {label}
          {required && <span className="text-[var(--color-danger)] text-xs">*</span>}
          {tooltip && (
            <span title={tooltip} className="text-[var(--color-ink-faint)] cursor-help">
              <IconInfoCircle size={14} />
            </span>
          )}
        </label>
        {description && (
          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)] leading-relaxed">{description}</p>
        )}
      </div>
    </div>
  );
}
