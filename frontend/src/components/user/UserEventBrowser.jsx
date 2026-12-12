import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { formatDate, formatPrice } from "../../utils/format.js";
import Button from "../common/Button.jsx";

const inputClassName = "h-12 w-full rounded-xl border border-[#e1ebf0] bg-[#f1f7fa] px-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/15";

function EventCard({ event, onBook, isBooking }) {
  const [quantity, setQuantity] = useState("1");
  const isPast = event.status === "started";
  const isSoldOut = event.status === "sold_out";
  const quantityValue = Number(quantity);
  const validQuantity = Number.isInteger(quantityValue)
    && quantityValue >= 1
    && quantityValue <= event.seatsAvailable;
  const category = event.category
    ? `${event.category.charAt(0).toUpperCase()}${event.category.slice(1)}`
    : "Event";

  return (
    <article className="flex min-h-[274px] flex-col rounded-2xl border border-[#e2edf2] bg-white p-6 shadow-[0_8px_24px_rgba(16,44,60,0.025)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(16,44,60,0.08)]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#e2f5f9] px-3 py-1 text-xs font-bold text-[#0786a5]">
          {category}
        </span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            isPast
              ? "bg-[#f0f4f6] text-muted"
              : isSoldOut
                ? "bg-[#fae8e7] text-[#bd4d43]"
                : "bg-[#e2f2ed] text-[#29866f]"
          }`}
        >
          {isPast ? "Started" : isSoldOut ? "Sold Out" : `${event.seatsAvailable} Seats Left`}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-bold leading-snug text-[#102c3c]">{event.name}</h3>
      <p className="mt-2 text-sm text-muted">{event.venue}</p>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
        <CalendarDays size={14} aria-hidden="true" />
        {formatDate(event.startsAt)}
      </p>

      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-6">
        <div>
          <p className="text-2xl font-extrabold tracking-tight text-[#102c3c]">{formatPrice(event.price)}</p>
          <p className="mt-0.5 text-xs text-muted">per ticket</p>
        </div>
        <div className="flex items-center gap-2">
          {!isPast && !isSoldOut && (
            <input
              id={`ticket-quantity-${event.id}`}
              type="number"
              min="1"
              max={event.seatsAvailable}
              value={quantity}
              onChange={(change) => setQuantity(change.target.value)}
              aria-label={`Ticket quantity for ${event.name}`}
              className="h-10 w-14 rounded-lg border border-[#e1ebf0] bg-[#f1f7fa] px-2 text-center text-sm"
            />
          )}
          <Button
            disabled={isPast || isSoldOut || isBooking || !validQuantity}
            onClick={() => onBook(event, quantityValue)}
            className="rounded-xl px-5 py-2.5"
          >
            {isPast ? "Started" : isSoldOut ? "Sold out" : isBooking ? "Booking…" : "Book"}
          </Button>
        </div>
      </div>
    </article>
  );
}

export default function UserEventBrowser({
  events,
  categories,
  loading,
  error,
  filters,
  onText,
  onCategory,
  onDateRange,
  onPriceRange,
  onBook,
  bookingEventId,
  onRetry,
  onClear,
}) {
  const invalidDateRange = filters.fromDate && filters.toDate && filters.fromDate > filters.toDate;
  const invalidPriceRange = filters.minPrice !== "" && filters.maxPrice !== ""
    && Number(filters.minPrice) > Number(filters.maxPrice);

  return (
    <div>
      <div className="mb-4 rounded-2xl border border-[#e2edf2] bg-white p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-8">
          <label className="text-xs font-semibold text-muted lg:col-span-2">
            Name or venue
            <input
              value={filters.text || ""}
              onChange={(change) => onText(change.target.value)}
              placeholder="Search events"
              className={`${inputClassName} mt-1.5`}
            />
          </label>
          <label className="text-xs font-semibold text-muted">
            Category
            <select
              value={filters.category || ""}
              onChange={(change) => onCategory(change.target.value)}
              className={`${inputClassName} mt-1.5`}
            >
              <option value="">All</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.label}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-muted">
            From date
            <input
              type="date"
              value={filters.fromDate || ""}
              onChange={(change) => onDateRange(change.target.value, filters.toDate || "")}
              className={`${inputClassName} mt-1.5`}
            />
          </label>
          <label className="text-xs font-semibold text-muted">
            To date
            <input
              type="date"
              value={filters.toDate || ""}
              onChange={(change) => onDateRange(filters.fromDate || "", change.target.value)}
              className={`${inputClassName} mt-1.5`}
            />
          </label>
          <label className="text-xs font-semibold text-muted">
            Min price
            <input
              type="number"
              min="0"
              value={filters.minPrice || ""}
              onChange={(change) => onPriceRange(change.target.value, filters.maxPrice || "")}
              placeholder="₹0"
              className={`${inputClassName} mt-1.5`}
            />
          </label>
          <label className="text-xs font-semibold text-muted">
            Max price
            <input
              type="number"
              min="0"
              value={filters.maxPrice || ""}
              onChange={(change) => onPriceRange(filters.minPrice || "", change.target.value)}
              placeholder="Any"
              className={`${inputClassName} mt-1.5`}
            />
          </label>
          <Button type="button" variant="outline" onClick={onClear} className="self-end rounded-xl">
            Clear
          </Button>
        </div>
      </div>

      <p className="mb-4 text-sm text-muted" aria-live="polite">
        {loading ? "Loading events…" : `${events.length} events`}
      </p>

      {invalidDateRange && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          The start date must be on or before the end date.
        </p>
      )}
      {invalidPriceRange && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          The minimum price must be less than or equal to the maximum price.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          Couldn’t load events: {error}{" "}
          <button onClick={onRetry} className="font-bold underline">Retry</button>
        </p>
      )}

      <div aria-live="polite" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {loading && Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-[274px] animate-pulse rounded-2xl bg-white" />
        ))}
        {!loading && !error && !invalidDateRange && !invalidPriceRange && events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onBook={onBook}
            isBooking={bookingEventId === event.id}
          />
        ))}
        {!loading && !error && !invalidDateRange && !invalidPriceRange && events.length === 0 && (
          <p className="col-span-full rounded-2xl border border-[#e2edf2] bg-white px-5 py-10 text-center text-muted">
            No events match these filters. Try another search.
          </p>
        )}
      </div>
    </div>
  );
}
