import { cn } from '@/lib/utils';

interface MessageBubbleProps {
  role: 'agent' | 'user';
  text: string;
  className?: string;
}

export function MessageBubble({ role, text, className }: MessageBubbleProps) {
  const isAgent = role === 'agent';

  return (
    <div className={cn('flex', isAgent ? 'justify-start' : 'justify-end', className)}>
      <div
        className={cn(
          'max-w-[80%] px-4 py-2.5 rounded-xl text-sm leading-relaxed',
          isAgent
            ? 'bg-[var(--color-surface)] border border-[var(--color-line)] text-[var(--color-ink-soft)] rounded-tl-sm'
            : 'bg-[var(--color-brand)] text-white rounded-tr-sm',
        )}
      >
        {text}
      </div>
    </div>
  );
}
