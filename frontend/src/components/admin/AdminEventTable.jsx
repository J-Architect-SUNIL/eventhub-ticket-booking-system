import { MapPin } from "lucide-react";
import { formatDate, formatPrice } from "../../utils/format.js";
import Button from "../common/Button.jsx";

const inputClassName = "h-11 w-full rounded-xl border border-[#e1ebf0] bg-[#f1f7fa] px-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/15";

function EventRow({
  event,
  isAddingSeats,
  seatCount,
  isSaving,
  onEdit,
  onDelete,
  onShowSeatForm,
  onSeatCountChange,
  onAddSeats,
  onCancelSeats,
}) {
  const category = event.category
    ? `${event.category.charAt(0).toUpperCase()}${event.category.slice(1)}`
    : "Other";

  return (
    <tr className="transition-colors hover:bg-[#f8fbfc]">
      <td className="whitespace-nowrap px-4 py-4 font-bold text-[#102c3c]">{event.code || "—"}</td>
      <td className="min-w-[220px] px-4 py-4">
        <p className="font-semibold text-[#102c3c]">{event.name}</p>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
          <MapPin size={12} />
          {event.venue}
        </p>
      </td>
      <td className="px-4 py-4">
        <span className="rounded-full bg-[#e4f5f9] px-3 py-1 text-xs font-bold text-[#0786a5]">
          {category}
        </span>
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-sm text-muted">{formatDate(event.startsAt)}</td>
      <td className="whitespace-nowrap px-4 py-4 font-semibold text-[#102c3c]">{formatPrice(event.price)}</td>
      <td className="whitespace-nowrap px-4 py-4">
        {event.seatsAvailable === 0 ? (
          <span className="rounded-full bg-[#fae8e7] px-3 py-1 text-xs font-bold text-[#bd4d43]">
            Sold Out
          </span>
        ) : (
          <span className="font-semibold text-[#102c3c]">{event.seatsAvailable}</span>
        )}
      </td>
      <td className="min-w-[230px] px-4 py-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(event)}
            className="rounded-xl border border-[#dce8ee] bg-white px-3 py-2 text-xs font-bold text-[#102c3c] transition hover:border-brand hover:text-brand"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onShowSeatForm(event.id)}
            className="whitespace-nowrap rounded-xl border border-[#dce8ee] bg-white px-3 py-2 text-xs font-bold text-[#102c3c] transition hover:border-brand hover:text-brand"
          >
            Add seats
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onDelete(event)}
            className="rounded-xl border border-[#f1d8d6] bg-white px-3 py-2 text-xs font-bold text-[#c45147] transition hover:bg-[#fff5f4] disabled:opacity-50"
          >
            Delete
          </button>
        </div>
        {isAddingSeats && (
          <form onSubmit={onAddSeats} className="mt-3 flex items-center gap-2">
            <label className="sr-only" htmlFor={`seat-count-${event.id}`}>
              Seats to add to {event.name}
            </label>
            <input
              id={`seat-count-${event.id}`}
              type="number"
              min="1"
              step="1"
              required
              value={seatCount}
              onChange={onSeatCountChange}
              className="h-9 w-20 rounded-lg border border-[#dce8ee] bg-white px-2 text-sm"
            />
            <Button type="submit" disabled={isSaving} className="px-3 py-2 text-xs">
              {isSaving ? "Adding…" : "Add"}
            </Button>
            <button type="button" onClick={onCancelSeats} className="text-xs font-semibold text-muted underline">
              Cancel
            </button>
          </form>
        )}
      </td>
    </tr>
  );
}

export default function AdminEventTable({
  events,
  loading,
  error,
  reload,
  filters,
  categories,
  onName,
  onVenue,
  onCategory,
  onDateRange,
  onPriceRange,
  onClearFilters,
  isSaving,
  isAddingSeats,
  seatCount,
  onCreateEvent,
  onEdit,
  onDelete,
  onShowSeatForm,
  onSeatCountChange,
  onAddSeats,
  onCancelSeats,
}) {
  return (
    <section aria-labelledby="admin-events-title" className="rounded-2xl border border-[#e2edf2] bg-white p-5 shadow-[0_8px_24px_rgba(16,44,60,0.03)] sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="admin-events-title" className="text-xl font-bold tracking-tight text-[#102c3c]">
            Upcoming events
          </h2>
          <p className="mt-1 text-sm text-muted">
            {loading ? "Loading events…" : `${events.length} ${events.length === 1 ? "event" : "events"} shown`}
          </p>
        </div>
        <Button type="button" onClick={onCreateEvent} className="rounded-xl px-5 py-3">
          Add an event
        </Button>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Couldn’t load events: {error}
          <button onClick={reload} className="font-bold underline">Retry</button>
        </p>
      )}

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-9">
        <label className="text-xs font-semibold text-muted lg:col-span-2">
          Name
          <input
            value={filters.name}
            onChange={(change) => onName(change.target.value)}
            placeholder="Search by name"
            className={`${inputClassName} mt-1.5`}
          />
        </label>
        <label className="text-xs font-semibold text-muted lg:col-span-2">
          Venue
          <input
            value={filters.venue}
            onChange={(change) => onVenue(change.target.value)}
            placeholder="Search by venue"
            className={`${inputClassName} mt-1.5`}
          />
        </label>
        <label className="text-xs font-semibold text-muted">
          Category
          <select value={filters.category} onChange={(change) => onCategory(change.target.value)} className={`${inputClassName} mt-1.5`}>
            <option value="">All</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-muted">
          From date
          <input type="date" value={filters.fromDate} onChange={(change) => onDateRange(change.target.value, filters.toDate)} className={`${inputClassName} mt-1.5`} />
        </label>
        <label className="text-xs font-semibold text-muted">
          To date
          <input type="date" value={filters.toDate} onChange={(change) => onDateRange(filters.fromDate, change.target.value)} className={`${inputClassName} mt-1.5`} />
        </label>
        <label className="text-xs font-semibold text-muted">
          Min price
          <input
            type="number"
            value={filters.minPrice}
            onChange={(change) => onPriceRange(change.target.value, filters.maxPrice)}
            placeholder="₹0"
            className={`${inputClassName} mt-1.5`}
          />
        </label>
        <label className="text-xs font-semibold text-muted">
          Max price
          <input
            type="number"
            value={filters.maxPrice}
            onChange={(change) => onPriceRange(filters.minPrice, change.target.value)}
            placeholder="Any"
            className={`${inputClassName} mt-1.5`}
          />
        </label>
        <Button
          type="button"
          variant="outline"
          onClick={onClearFilters}
          className="self-end rounded-xl"
        >
          Clear
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="border-b border-[#e6eef2] text-xs font-bold text-muted">
            <tr>
              <th scope="col" className="px-4 py-3">Code</th>
              <th scope="col" className="px-4 py-3">Event</th>
              <th scope="col" className="px-4 py-3">Category</th>
              <th scope="col" className="px-4 py-3">Date and time</th>
              <th scope="col" className="px-4 py-3">Price</th>
              <th scope="col" className="px-4 py-3">Seats available</th>
              <th scope="col" className="px-4 py-3">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9f0f3]">
            {!loading && !error && events.length === 0 && (
              <tr>
                <td colSpan="7" className="px-4 py-10 text-center text-muted">
                  No events match these filters.
                </td>
              </tr>
            )}
            {events.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                isSaving={isSaving}
                isAddingSeats={isAddingSeats(event.id)}
                seatCount={seatCount}
                onEdit={onEdit}
                onDelete={onDelete}
                onShowSeatForm={onShowSeatForm}
                onSeatCountChange={onSeatCountChange}
                onAddSeats={onAddSeats}
                onCancelSeats={onCancelSeats}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
