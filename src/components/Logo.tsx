import { cn } from '../lib/cn';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 512 512" className="size-8" aria-hidden>
        <rect width="512" height="512" rx="112" className="fill-slate-900 dark:fill-white/10" />
        <path d="M160 152h120a88 88 0 0 1 0 176h-64v72h-56z" fill="none" stroke="#34d399" strokeWidth="40" strokeLinejoin="round" />
        <circle cx="276" cy="240" r="22" fill="#34d399" />
      </svg>
      <span className="text-[17px] font-semibold tracking-tight">
        Pactly<span className="text-emerald-600 dark:text-emerald-400">Sync</span>
      </span>
    </div>
  );
}
