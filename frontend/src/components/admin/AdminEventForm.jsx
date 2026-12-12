import Button from "../common/Button.jsx";

const CATEGORIES = ["concert", "conference", "sports", "theatre"];

const inputClassName = "mt-1.5 block h-12 w-full rounded-xl border border-[#e1ebf0] bg-[#f1f7fa] px-3.5 text-sm font-normal text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/15";
const labelClassName = "block text-sm font-semibold text-muted";

export default function AdminEventForm({
  event,
  isEditing,
  isSaving,
  error,
  onChange,
  onSubmit,
  onCancel,
}) {
  const categories = [...new Set([...CATEGORIES, event.category].filter(Boolean))];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102c3c]/55 p-4 backdrop-blur-[2px]"
      onMouseDown={(mouseEvent) => {
        if (mouseEvent.target === mouseEvent.currentTarget && !isSaving) onCancel();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-title"
        className="max-h-[calc(100dvh-2rem)] w-full max-w-[544px] overflow-y-auto rounded-[24px] bg-white p-6 shadow-[0_24px_80px_rgba(16,44,60,0.22)] sm:p-8"
      >
        <div className="mb-5">
          <h2 id="event-form-title" className="text-2xl font-extrabold tracking-tight text-[#102c3c]">
            {isEditing ? "Edit event" : "Add an event"}
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Every event needs a unique event code.
          </p>
        </div>

        <form onSubmit={onSubmit} className="grid grid-cols-1 gap-x-3 gap-y-3.5 sm:grid-cols-2">
          <label className={labelClassName}>
            Event code
            <input
              autoFocus
              required
              name="eventCode"
              value={event.eventCode}
              onChange={onChange}
              className={inputClassName}
            />
          </label>
          <label className={labelClassName}>
            Category
            <select
              required
              name="category"
              value={event.category}
              onChange={onChange}
              className={inputClassName}
            >
              <option value="" disabled>Select a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </label>
          <label className={`${labelClassName} sm:col-span-2`}>
            Name
            <input
              required
              name="name"
              value={event.name}
              onChange={onChange}
              className={inputClassName}
            />
          </label>
          <label className={`${labelClassName} sm:col-span-2`}>
            Venue
            <input
              required
              name="venue"
              value={event.venue}
              onChange={onChange}
              className={inputClassName}
            />
          </label>
          <label className={`${labelClassName} sm:col-span-2`}>
            Date and time
            <input
              required
              type="datetime-local"
              name="dateTime"
              value={event.dateTime}
              onChange={onChange}
              className={inputClassName}
            />
          </label>
          <label className={labelClassName}>
            Ticket price (₹)
            <input
              required
              type="number"
              min="0"
              step="0.01"
              name="ticketPrice"
              value={event.ticketPrice}
              onChange={onChange}
              className={inputClassName}
            />
          </label>
          <label className={labelClassName}>
            Seats available
            <input
              required
              type="number"
              min="0"
              step="1"
              name="seatsAvailable"
              value={event.seatsAvailable}
              onChange={onChange}
              className={inputClassName}
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">
              {error}
            </p>
          )}

          <div className="mt-4 flex justify-end gap-3 sm:col-span-2">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving} className="bg-brand hover:bg-brand-hover">
              {isSaving ? "Saving…" : isEditing ? "Save changes" : "Add event"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
