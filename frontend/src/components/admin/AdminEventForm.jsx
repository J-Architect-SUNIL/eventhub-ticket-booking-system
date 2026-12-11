import Button from "../common/Button.jsx";

export default function AdminEventForm({ event, isEditing, isSaving, error, onChange, onSubmit, onCancel }) {
  return (
    <section aria-labelledby="event-form-title" className="mt-9 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="event-form-title" className="text-xl font-bold">{isEditing ? "Edit event" : "Add an event"}</h2>
        {isEditing && <button type="button" onClick={onCancel} className="text-sm font-semibold text-softink underline">Cancel edit</button>}
      </div>
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-semibold">Event name
          <input required name="name" value={event.name} onChange={onChange} className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold">Venue
          <input required name="venue" value={event.venue} onChange={onChange} className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold">Category ID
          <input required name="category" value={event.category} onChange={onChange} placeholder="concert" className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold">Date and time
          <input required type="datetime-local" name="dateTime" value={event.dateTime} onChange={onChange} className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold">Ticket price
          <input required type="number" min="0" step="1" name="ticketPrice" value={event.ticketPrice} onChange={onChange} className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold">Available seats
          <input required type="number" min="0" step="1" name="seatsAvailable" value={event.seatsAvailable} onChange={onChange} className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-normal" />
        </label>
        <div className="flex items-end">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving…" : isEditing ? "Save changes" : "Add event"}
          </Button>
        </div>
      </form>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
    </section>
  );
}
