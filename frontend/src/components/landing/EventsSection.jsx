import { CATEGORIES, categoryOf } from "../../constants/categories.js";
import Button from "../common/Button.jsx";
import { ArrowRight, Calendar, LayoutGrid, MapPin } from "lucide-react";
import { formatDate, formatPrice } from "../../utils/format.js";
import Section from "./Section.jsx";

function Chip({ active, icon, children, onClick }) {
  const IconComponent = icon;
  return (
    <button aria-pressed={active} onClick={onClick} className={`flex items-center gap-2 rounded-[10px] border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink"}`}>
      <IconComponent size={15} />{children}
    </button>
  );
}

function EventCard({ event, onBook }) {
  const category = categoryOf(event.category);
  const soldOut = event.status === "sold_out";
  const CategoryIcon = category.icon;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-[0_12px_34px_rgba(16,44,60,0.10)]">
      <div className={`flex h-[145px] items-end justify-between p-5 ${category.tint}`}>
        <span className="text-xs font-bold uppercase tracking-[0.16em] opacity-80">{event.category}</span>
        <CategoryIcon size={46} strokeWidth={1.4} aria-hidden="true" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-[17px] font-bold leading-snug">{event.name}</h3>
        <p className="flex items-center gap-1.5 text-[12.5px] text-muted"><Calendar size={13} />{formatDate(event.startsAt)}</p>
        <p className="flex items-center gap-1.5 text-[12.5px] text-muted"><MapPin size={13} />{event.venue}</p>
        <p className="text-[12.5px] text-muted">{soldOut ? "No seats left" : `${event.seatsAvailable} seats left`}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
          <span className="text-lg font-extrabold">{formatPrice(event.price)}</span>
          <Button disabled={soldOut} onClick={() => onBook(event)} className="!px-[18px] !py-[7px]">{soldOut ? "Sold out" : "Book"}</Button>
        </div>
      </div>
    </article>
  );
}

export default function EventsSection({ events, loading, error, category, onCategory, onBook, onRetry, onViewAll }) {
  return (
    <Section id="events" tinted title="Upcoming events" subtitle="Fresh picks, updated with live seat counts."
      action={<Button variant="outline" onClick={onViewAll}>View all <ArrowRight size={16} /></Button>}>
      <div role="group" aria-label="Filter by category" className="mb-5 flex flex-wrap gap-2.5">
        <Chip active={!category} icon={LayoutGrid} onClick={() => onCategory("")}>All</Chip>
        {CATEGORIES.map((c) => <Chip key={c.id} active={category === c.id} icon={c.icon} onClick={() => onCategory(c.id)}>{c.label}</Chip>)}
      </div>
      <div aria-live="polite" className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        {loading && Array.from({ length: 4 }, (_, i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-line" />)}
        {error && <p className="col-span-full py-10 text-center text-muted">Couldn’t load events: {error} <button onClick={onRetry} className="font-bold text-brand underline">Retry</button></p>}
        {!loading && !error && events.map((e) => <EventCard key={e.id} event={e} onBook={onBook} />)}
        {!loading && !error && events.length === 0 && <p className="col-span-full py-10 text-center text-muted">No events match your search. Try another keyword or category.</p>}
      </div>
    </Section>
  );
}
