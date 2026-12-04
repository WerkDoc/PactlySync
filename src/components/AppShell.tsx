import type { ReactNode } from 'react';
import { FileText, LayoutDashboard, Lock, Moon, Plus, Settings, Sun, type LucideIcon } from 'lucide-react';
import type { Route } from '../hooks/useHashRoute';
import type { Theme } from '../hooks/useTheme';
import { cn } from '../lib/cn';
import { Button, IconButton } from './Button';
import { Logo } from './Logo';

const NAV: { route: Route; label: string; icon: LucideIcon }[] = [
  { route: 'dashboard', label: 'Übersicht', icon: LayoutDashboard },
  { route: 'contracts', label: 'Verträge', icon: FileText },
  { route: 'settings', label: 'Einstellungen', icon: Settings },
];

interface Props {
  route: Route;
  onNavigate: (r: Route) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onAdd: () => void;
  children: ReactNode;
}

export function AppShell({ route, onNavigate, theme, onToggleTheme, onAdd, children }: Props) {
  const themeIcon = theme === 'dark' ? Sun : Moon;
  const themeLabel = theme === 'dark' ? 'Hellen Modus aktivieren' : 'Dunklen Modus aktivieren';

  return (
    <div className="min-h-dvh md:flex">
      {/* Desktop-Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-slate-200/70 px-4 py-6 md:flex dark:border-white/5">
        <Logo className="px-2" />
        <Button icon={Plus} onClick={onAdd} className="mt-8 w-full">
          Vertrag hinzufügen
        </Button>
        <nav className="mt-6 flex flex-col gap-1" aria-label="Hauptnavigation">
          {NAV.map(({ route: r, label, icon: Icon }) => (
            <button
              key={r}
              type="button"
              onClick={() => onNavigate(r)}
              aria-current={route === r ? 'page' : undefined}
              className={cn(
                'flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                route === r
                  ? 'bg-slate-900/[0.04] text-slate-900 dark:bg-white/[0.06] dark:text-white'
                  : 'text-slate-500 hover:bg-slate-900/[0.03] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-white',
              )}
            >
              <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-auto flex items-center justify-between gap-2 px-2">
          <p className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
            <Lock className="size-3.5" aria-hidden /> 100 % lokal gespeichert
          </p>
          <IconButton icon={themeIcon} label={themeLabel} onClick={onToggleTheme} />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Mobile Top-Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/60 bg-slate-50/80 px-4 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur-xl md:hidden dark:border-white/5 dark:bg-slate-950/80">
          <Logo />
          <IconButton icon={themeIcon} label={themeLabel} onClick={onToggleTheme} />
        </header>

        <main className="mx-auto w-full max-w-5xl px-4 pb-32 pt-6 sm:px-6 md:px-10 md:pb-16 md:pt-10">{children}</main>
      </div>

      {/* Mobile Bottom-Navigation */}
      <nav
        aria-label="Hauptnavigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/70 bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden dark:border-white/5 dark:bg-slate-900/85"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 items-center">
          {NAV.slice(0, 2).map((item) => (
            <BottomNavItem key={item.route} {...item} active={route === item.route} onClick={() => onNavigate(item.route)} />
          ))}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onAdd}
              aria-label="Vertrag hinzufügen"
              className="-mt-6 inline-flex size-14 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-lg shadow-slate-900/20 transition active:scale-95 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20"
            >
              <Plus className="size-6" strokeWidth={2} />
            </button>
          </div>
          <BottomNavItem {...NAV[2]} active={route === 'settings'} onClick={() => onNavigate('settings')} />
        </div>
      </nav>
    </div>
  );
}

function BottomNavItem({ label, icon: Icon, active, onClick }: { label: string; icon: LucideIcon; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
        active ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500',
      )}
    >
      <Icon className="size-[22px]" strokeWidth={active ? 2 : 1.75} aria-hidden />
      {label}
    </button>
  );
}
