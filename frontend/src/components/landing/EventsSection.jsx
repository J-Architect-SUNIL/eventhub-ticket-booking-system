import { categoryPresentation } from "../../constants/categories.js";
import Button from "../common/Button.jsx";
import { ArrowRight, Calendar, LayoutGrid, MapPin } from "lucide-react";
import { formatDate, formatPrice } from "../../utils/format.js";
import Section from "./Section.jsx";
import { useState } from "react";
import { Link } from "react-router-dom";

function Chip({ active, icon, children, onClick }) {
  const IconComponent = icon;
  return (
    <button aria-pressed={active} onClick={onClick} className={`flex items-center gap-2 rounded-[10px] border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink"}`}>
      <IconComponent size={15} />{children}
    </button>
  );
}

function EventCard({ event, onBook, isBooking }) {
  const [quantity, setQuantity] = useState("1");
  const category = categoryPresentation(event.category);
  const soldOut = event.status === "sold_out";
  const past = event.status === "started";
  const quantityValue = Number(quantity);
  const validQuantity = Number.isInteger(quantityValue) && quantityValue >= 1 && quantityValue <= event.seatsAvailable;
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
        <p className="text-[12.5px] text-muted">{past ? "This event has ended" : soldOut ? "No seats left" : `${event.seatsAvailable} seats left`}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
          <span className="text-lg font-extrabold">{formatPrice(event.price)}</span>
          {!past && !soldOut && (
            <label className="mr-2 flex items-center gap-1.5 text-xs font-semibold">
              Tickets
              <input
                type="number"
                min="1"
                max={event.seatsAvailable}
                value={quantity}
                onChange={(change) => setQuantity(change.target.value)}
                aria-label={`Ticket quantity for ${event.name}`}
                className="w-16 rounded border border-line bg-bg px-2 py-1.5 text-sm"
              />
            </label>
          )}
          <Button disabled={past || soldOut || isBooking || !validQuantity} onClick={() => onBook(event, quantityValue)} className="!px-[18px] !py-[7px]">
            {past ? "Past event" : soldOut ? "Sold out" : isBooking ? "Booking…" : "Book"}
          </Button>
        </div>
      </div>
    </article>
  );
}

export default function EventsSection({
  id = "events",
  compact = false,
  events, categories, loading, error, category, filters, bookingEventId,
  onCategory, onDateRange, onPriceRange, onBook, onRetry, onViewAll, authRequired = false,
}) {
  const invalidDateRange = filters.fromDate && filters.toDate && filters.fromDate > filters.toDate;
  const invalidPriceRange = filters.minPrice !== "" && filters.maxPrice !== ""
    && Number(filters.minPrice) > Number(filters.maxPrice);

  return (
    <Section id={id} tinted compact={compact} title="Events" subtitle="Discover upcoming events and revisit past shows."
      action={!authRequired && <Button variant="outline" onClick={onViewAll}>View all <ArrowRight size={16} /></Button>}>
      {authRequired ? (
        <div role="note" className="rounded-2xl border border-line bg-surface p-6 text-center">
          <p className="font-semibold">Sign in to browse upcoming events and book tickets.</p>
          <Link to="/login" className="mt-3 inline-flex font-bold text-softink hover:underline">Log in to continue</Link>
        </div>
      ) : (
      <>
      <div role="group" aria-label="Filter by category" className="mb-5 flex flex-wrap gap-2.5">
        <Chip active={!category} icon={LayoutGrid} onClick={() => onCategory("")}>All</Chip>
        {categories.map((c) => <Chip key={c.id} active={category === c.id} icon={c.icon} onClick={() => onCategory(c.id)}>{c.label}</Chip>)}
      </div>
      <div className="mb-5 grid gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold">From date
          <input type="date" value={filters.fromDate || ""} onChange={(event) => onDateRange(event.target.value, filters.toDate || "")}
            className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold">To date
          <input type="date" value={filters.toDate || ""} onChange={(event) => onDateRange(filters.fromDate || "", event.target.value)}
            className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold">Minimum price
          <input type="number" min="0" value={filters.minPrice || ""} onChange={(event) => onPriceRange(event.target.value, filters.maxPrice || "")}
            className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold">Maximum price
          <input type="number" min="0" value={filters.maxPrice || ""} onChange={(event) => onPriceRange(filters.minPrice || "", event.target.value)}
            className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
      </div>
      {invalidDateRange && <p role="alert" className="mb-4 text-sm text-red-700">The start date must be on or before the end date.</p>}
      {invalidPriceRange && <p role="alert" className="mb-4 text-sm text-red-700">The minimum price must be less than or equal to the maximum price.</p>}
      <div aria-live="polite" className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        {loading && Array.from({ length: 4 }, (_, i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-line" />)}
        {error && <p className="col-span-full py-10 text-center text-muted">Couldn’t load events: {error} <button onClick={onRetry} className="font-bold text-brand underline">Retry</button></p>}
        {!loading && !error && events.map((e) => <EventCard key={e.id} event={e} onBook={onBook} isBooking={bookingEventId === e.id} />)}
        {!loading && !error && !invalidDateRange && !invalidPriceRange && events.length === 0 && <p className="col-span-full py-10 text-center text-muted">No events match your search. Try another keyword or category.</p>}
      </div>
      </>
      )}
    </Section>
  );
}
