import { Bookmark, CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate, formatPrice } from "../../utils/format.js";

export default function SavedEvents({ id = "saved", events, loading, hasLoadError }) {
  return (
    <section id={id} aria-labelledby="saved-title" className="scroll-mt-6">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 id="saved-title" className="text-xl font-bold">Saved events</h2>
          <p className="mt-1 text-sm text-muted">Events you’ve bookmarked for later.</p>
        </div>
        <Link to="/#events" className="text-sm font-bold text-softink hover:underline">Browse all</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {!loading && !hasLoadError && events.length === 0 && (
          <p className="rounded-xl border border-line bg-surface p-5 text-sm text-muted md:col-span-3">You have no saved events.</p>
        )}
        {events.map((event) => (
          <article key={event.id} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-softink">{event.category}</span>
              <Bookmark size={17} className="text-softink" aria-label="Saved event" />
            </div>
            <h3 className="mt-4 text-lg font-bold">{event.name}</h3>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><CalendarDays size={14} />{formatDate(event.startsAt)}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} />{event.venue}</p>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <span className="font-extrabold">{formatPrice(event.price)}</span>
              <Link to="/#events" className="text-sm font-bold text-softink hover:underline">View event</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
