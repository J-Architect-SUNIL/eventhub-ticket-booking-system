import { Children, isValidElement, useState } from "react";
import { CalendarDays, LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../common/Button.jsx";

function NavigationLinks({ items, activeSection, onNavigate }) {
  return items.map(({ href, label, icon: Icon }) => {
    const section = href.slice(1);
    const active = section === activeSection;
    return (
      <button
        key={href}
        type="button"
        aria-pressed={active}
        onClick={() => onNavigate(section)}
        className={`flex shrink-0 items-center gap-3 rounded-2xl px-3.5 py-3.5 text-left text-sm font-semibold transition ${
          active ? "bg-[#e2f5f9] text-[#0786a5]" : "text-muted hover:bg-soft hover:text-softink"
        }`}
      >
        <Icon size={18} />
        {label}
      </button>
    );
  });
}

export default function DashboardShell({
  user,
  onSignOut,
  roleLabel,
  navigation,
  activeSection: controlledActiveSection,
  onActiveSectionChange,
  overlay,
  children,
}) {
  const name = user?.name || "Account";
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const [localActiveSection, setLocalActiveSection] = useState(() => navigation[0]?.href.slice(1) || "");
  const isControlled = controlledActiveSection !== undefined;
  const activeSection = isControlled ? controlledActiveSection : localActiveSection;
  const navigate = (section) => {
    if (!isControlled) setLocalActiveSection(section);
    onActiveSectionChange?.(section);
  };
  const activeView = Children.toArray(children).find((child) =>
    isValidElement(child) && child.props.id === activeSection
  );

  return (
    <div className="flex h-[100dvh] max-h-[100dvh] overflow-hidden bg-alt">
      <aside className="hidden h-full w-72 shrink-0 flex-col border-r border-line bg-bg lg:flex">
        <div className="border-b border-line px-5 py-6">
          <Link to="/" aria-label="EventHub home" className="flex items-center gap-2.5 text-xl font-extrabold">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand text-white"><CalendarDays size={22} /></span>
            EventHub
          </Link>
          <p className="mt-1 pl-[60px] text-xs font-semibold uppercase tracking-[0.12em] text-muted">{roleLabel}</p>
        </div>
        <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <NavigationLinks items={navigation} activeSection={activeSection} onNavigate={navigate} />
        </nav>
        {onSignOut && (
          <div className="border-t border-line p-4">
            <button type="button" onClick={onSignOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted transition hover:bg-red-50 hover:text-red-700">
              <LogOut size={18} /> Sign out
            </button>
          </div>
        )}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-bg px-4 sm:px-6 lg:h-[92px] lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <Link to="/" aria-label="EventHub home" className="flex items-center gap-2 text-lg font-extrabold">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white"><CalendarDays size={17} /></span>
              EventHub
            </Link>
          </div>
          <p className="hidden text-sm font-semibold text-muted lg:block">{roleLabel} workspace</p>
          <div className="flex items-center gap-3 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-soft text-xs font-bold text-softink" aria-label={`${roleLabel} ${name}`}>{initials}</span>
            {onSignOut && <Button variant="outline" onClick={onSignOut}>Sign out</Button>}
          </div>
          <div className="hidden items-center gap-3 lg:flex">
            <span className="text-sm font-semibold text-ink">{name}</span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-soft text-xs font-bold text-softink" aria-hidden="true">{initials}</span>
          </div>
        </header>

        <nav aria-label="Dashboard navigation" className="flex shrink-0 gap-1 overflow-x-auto border-b border-line bg-bg px-3 py-2 lg:hidden">
          <NavigationLinks items={navigation} activeSection={activeSection} onNavigate={navigate} />
        </nav>

        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1400px]">{activeView}</div>
        </main>
      </div>
      {overlay}
    </div>
  );
}
