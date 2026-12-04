import { cn } from '../lib/cn';

const ICON_SRC = `${import.meta.env.BASE_URL}icons/icon-192.png`;

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <img src={ICON_SRC} alt="" width={32} height={32} className="size-8 rounded-[9px] shadow-sm ring-1 ring-black/5 dark:ring-white/10" />
      <span className="text-[17px] font-semibold tracking-tight">
        Pactly<span className="text-brand-600 dark:text-brand-400">Sync</span>
      </span>
    </div>
  );
}
