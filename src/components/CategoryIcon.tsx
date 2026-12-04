import {
  Cloud,
  Dumbbell,
  Landmark,
  Package,
  ShieldCheck,
  Smartphone,
  Tv,
  Wifi,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { ContractCategory } from '../types/contract';
import { cn } from '../lib/cn';

export const CATEGORY_ICONS: Record<ContractCategory, LucideIcon> = {
  streaming: Tv,
  mobile: Smartphone,
  internet: Wifi,
  insurance: ShieldCheck,
  fitness: Dumbbell,
  energy: Zap,
  software: Cloud,
  finance: Landmark,
  other: Package,
};

export function CategoryIcon({ category, className }: { category: ContractCategory; className?: string }) {
  const Icon = CATEGORY_ICONS[category] ?? Package;
  return (
    <span
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600',
        'dark:bg-white/5 dark:text-slate-300',
        className,
      )}
    >
      <Icon className="size-5" strokeWidth={1.75} aria-hidden />
    </span>
  );
}
