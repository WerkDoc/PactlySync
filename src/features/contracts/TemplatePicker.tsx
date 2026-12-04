import { CONTRACT_TEMPLATES, type ContractTemplate } from './templates';

export function TemplatePicker({ onPick }: { onPick: (t: ContractTemplate) => void }) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-stone-600 dark:text-stone-400">Schnellvorlagen</p>
      <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none]">
        {CONTRACT_TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onPick(t)}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-stone-100 px-3.5 text-sm font-medium text-stone-700 transition hover:bg-stone-200 active:scale-[0.97] dark:bg-white/5 dark:text-stone-200 dark:hover:bg-white/10"
          >
            <t.icon className="size-4 text-stone-500 dark:text-stone-400" strokeWidth={1.75} aria-hidden />
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
