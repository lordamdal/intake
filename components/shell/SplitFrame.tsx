import { cn } from '@/lib/utils';

interface SplitFrameProps {
  left: React.ReactNode;
  center: React.ReactNode;
  right: React.ReactNode;
  showRight?: boolean;
  className?: string;
}

export function SplitFrame({ left, center, right, showRight, className }: SplitFrameProps) {
  return (
    <div className={cn('flex flex-1 overflow-hidden split-frame', className)}>
      {/* Chat pane */}
      <div className="w-72 flex-shrink-0 flex flex-col border-r border-[var(--color-line)] overflow-hidden max-[900px]:w-full max-[900px]:border-r-0">
        {left}
      </div>

      {/* Canvas pane */}
      <div
        className={cn(
          'flex-1 flex flex-col overflow-hidden',
          showRight && 'border-r border-[var(--color-line)]',
        )}
      >
        {center}
      </div>

      {/* Protocol pane */}
      {showRight && (
        <div className="w-80 flex-shrink-0 flex flex-col overflow-hidden">
          {right}
        </div>
      )}
    </div>
  );
}
