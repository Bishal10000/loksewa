import { cn } from '@/lib/utils';

export function StatBadge({
  label,
  value,
  className,
  valueClassName,
  labelClassName,
}: {
  label: string;
  value: string;
  className?: string;
  valueClassName?: string;
  labelClassName?: string;
}): JSX.Element {
  return (
    <dl
      className={cn(
        'flex flex-col rounded-3xl border border-border bg-surface/70 px-5 py-4 shadow-card backdrop-blur-xl transition-[transform,border-color] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 hover:border-primary/30 motion-reduce:hover:transform-none',
        className,
      )}
    >
      <dt className={cn('order-2 mt-1 text-sm text-muted', labelClassName)}>{label}</dt>
      <dd className={cn('order-1 m-0 text-3xl font-semibold text-text', valueClassName)}>{value}</dd>
    </dl>
  );
}