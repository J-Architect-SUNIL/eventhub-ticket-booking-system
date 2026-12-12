import { useState } from "react";
import { Activity, ArrowRight, LayoutDashboard, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useDashboard } from "../../hooks/useDashboard.js";
import { addEventSeats, createEvent, deleteEvent, updateEvent } from "../../services/eventService.js";
import { formatPrice } from "../../utils/format.js";
import DashboardShell from "../layout/DashboardShell.jsx";
import AdminEventForm from "./AdminEventForm.jsx";
import AdminEventTable from "./AdminEventTable.jsx";

const EMPTY_EVENT = {
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  ticketPrice: "",
  seatsAvailable: "",
};

function toDateTimeInput(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

export default function AdminDashboard({ user, onSignOut }) {
  const { dashboard, loading, error, reload } = useDashboard(user);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT);
  const [editingEventId, setEditingEventId] = useState(null);
  const [seatEventId, setSeatEventId] = useState(null);
  const [seatCount, setSeatCount] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const adminName = user?.name || "EventHub admin";
  const events = dashboard?.events || [];
  const metrics = dashboard?.metrics;

  const metricCards = metrics ? [
    { label: "Active events", value: metrics.activeEvents.toLocaleString(), note: "Currently upcoming" },
    { label: "Ticket bookings", value: metrics.ticketBookings.toLocaleString(), note: "Across all events" },
    { label: "Registered users", value: metrics.registeredUsers.toLocaleString(), note: "EventHub members" },
    { label: "Gross ticket sales", value: formatPrice(metrics.grossTicketSales), note: "Before fees and refunds" },
  ] : [];
  const navigation = [
    { href: "#overview", label: "Overview", icon: LayoutDashboard },
    { href: "#add-event", label: "Add an event", icon: Plus },
    { href: "#events", label: "Event performance", icon: Activity },
  ];

  function handleEventFieldChange(change) {
    const { name, value } = change.target;
    setEventForm((current) => ({ ...current, [name]: value }));
  }

  function startEditingEvent(event) {
    setEditingEventId(event.id);
    setFormError("");
    setEventForm({
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toDateTimeInput(event.startsAt),
      ticketPrice: String(event.price),
      seatsAvailable: String(event.seatsAvailable ?? Math.max(0, event.capacity - event.bookings)),
    });
  }

  function cancelEditingEvent() {
    setEditingEventId(null);
    setEventForm(EMPTY_EVENT);
  }

  async function saveEvent(submitEvent) {
    submitEvent.preventDefault();
    setIsSaving(true);
    setFormError("");

    try {
      const event = {
        name: eventForm.name.trim(),
        venue: eventForm.venue.trim(),
        category: eventForm.category.trim().toLowerCase(),
        dateTime: new Date(eventForm.dateTime).toISOString(),
        ticketPrice: Number(eventForm.ticketPrice),
        seatsAvailable: Number(eventForm.seatsAvailable),
      };

      if (editingEventId === null) {
        await createEvent({ token: user.token, event });
      } else {
        await updateEvent({ token: user.token, eventId: editingEventId, event });
      }

      cancelEditingEvent();
      await reload();
    } catch (saveError) {
      setFormError(saveError.message || "Unable to save the event.");
    } finally {
      setIsSaving(false);
    }
  }

  async function removeEvent(event) {
    if (!window.confirm(`Delete "${event.name}"?`)) return;
    setIsSaving(true);
    setFormError("");

    try {
      await deleteEvent({ token: user.token, eventId: event.id });
      if (editingEventId === event.id) cancelEditingEvent();
      if (seatEventId === event.id) setSeatEventId(null);
      await reload();
    } catch (deleteError) {
      setFormError(deleteError.message || "Unable to delete the event.");
    } finally {
      setIsSaving(false);
    }
  }

  async function saveAddedSeats(submitEvent) {
    submitEvent.preventDefault();
    const quantity = Number(seatCount);

    if (!Number.isInteger(quantity) || quantity < 1) {
      setFormError("Enter a whole number of seats greater than zero.");
      return;
    }

    setIsSaving(true);
    setFormError("");
    try {
      await addEventSeats({ token: user.token, eventId: seatEventId, quantity });
      setSeatEventId(null);
      setSeatCount("");
      await reload();
    } catch (seatError) {
      setFormError(seatError.message || "Unable to add seats.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <DashboardShell user={user} onSignOut={onSignOut} roleLabel="Admin" navigation={navigation}>
      <div id="overview" className="scroll-mt-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-softink">Administrator dashboard</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Welcome, {adminName}</h1>
            <p className="mt-2 text-muted">Monitor events, ticket activity, and your EventHub community.</p>
          </div>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-softink hover:underline">
            View event site <ArrowRight size={16} />
          </Link>
        </div>

        <section aria-label="Administration overview" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metricCards.map((metric) => (
            <article key={metric.label} className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-sm font-semibold text-muted">{metric.label}</p>
              <p className="mt-4 text-3xl font-extrabold tracking-tight">{metric.value}</p>
              <p className="mt-1 text-sm text-muted">{metric.note}</p>
            </article>
          ))}
        </section>
      </div>

      <div id="add-event" className="scroll-mt-6">
        <AdminEventForm
          event={eventForm}
          isEditing={editingEventId !== null}
          isSaving={isSaving}
          error={formError}
          onChange={handleEventFieldChange}
          onSubmit={saveEvent}
          onCancel={cancelEditingEvent}
        />
      </div>
      <div id="events" className="scroll-mt-6">
        <AdminEventTable
          events={events}
          loading={loading}
          error={error}
          reload={reload}
          isSaving={isSaving}
          isAddingSeats={(eventId) => seatEventId === eventId}
          seatCount={seatCount}
          onEdit={startEditingEvent}
          onDelete={removeEvent}
          onShowSeatForm={(eventId) => {
            setSeatEventId(eventId);
            setSeatCount("");
            setFormError("");
          }}
          onSeatCountChange={(change) => setSeatCount(change.target.value)}
          onAddSeats={saveAddedSeats}
          onCancelSeats={() => setSeatEventId(null)}
        />
      </div>
    </DashboardShell>
  );
}
