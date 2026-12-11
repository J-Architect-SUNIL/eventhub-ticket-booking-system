import { MapPin } from "lucide-react";
import { formatDate } from "../../utils/format.js";
import Button from "../common/Button.jsx";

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
  return (
    <tr>
      <td className="px-5 py-4">
        <p className="font-bold">{event.name}</p>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
          <MapPin size={12} />
          {event.venue}
        </p>
      </td>
      <td className="px-5 py-4 text-muted">{formatDate(event.startsAt)}</td>
      <td className="px-5 py-4 font-semibold">
        {event.bookings}{" "}
        <span className="font-normal text-muted">/ {event.capacity}</span>
      </td>
      <td className="px-5 py-4">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold ${event.status === "Published" ? "bg-[#e8f5ee] text-ok" : "bg-soft text-softink"}`}
        >
          {event.status}
        </span>
      </td>
      <td className="px-5 py-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onEdit(event)}
            className="font-semibold text-softink underline"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onShowSeatForm(event.id)}
            className="font-semibold text-softink underline"
          >
            Add seats
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onDelete(event)}
            className="font-semibold text-red-700 underline disabled:opacity-50"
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
              className="w-20 rounded border border-line bg-bg px-2 py-1"
            />
            <Button type="submit" disabled={isSaving} variant="outline">
              {isSaving ? "Adding…" : "Add"}
            </Button>
            <button
              type="button"
              onClick={onCancelSeats}
              className="text-xs underline"
            >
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
  isSaving,
  isAddingSeats,
  seatCount,
  onEdit,
  onDelete,
  onShowSeatForm,
  onSeatCountChange,
  onAddSeats,
  onCancelSeats,
}) {
  return (
    <section aria-labelledby="admin-events-title" className="mt-9">
      <div className="mb-4">
        <h2 id="admin-events-title" className="text-xl font-bold">
          Event performance
        </h2>
        <p className="mt-1 text-sm text-muted">
          A snapshot of events and ticket capacity.
        </p>
      </div>
      {loading && (
        <p role="status" className="mb-3 text-sm text-muted">
          Loading administration data…
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted"
        >
          Couldn’t load administration data: {error}{" "}
          <button onClick={reload} className="font-bold text-brand underline">
            Retry
          </button>
        </p>
      )}
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-line bg-alt text-xs uppercase tracking-wide text-muted">
            <tr>
              <th scope="col" className="px-5 py-3 font-bold">
                Event
              </th>
              <th scope="col" className="px-5 py-3 font-bold">
                Date
              </th>
              <th scope="col" className="px-5 py-3 font-bold">
                Bookings
              </th>
              <th scope="col" className="px-5 py-3 font-bold">
                Status
              </th>
              <th scope="col" className="px-5 py-3 font-bold">
                Manage
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {!loading && !error && events.length === 0 && (
              <tr>
                <td colSpan="5" className="px-5 py-6 text-center text-muted">
                  No event performance data is available.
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
