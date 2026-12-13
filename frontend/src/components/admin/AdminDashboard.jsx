import { useState } from "react";
import { ArrowRight, LayoutDashboard, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { addEventSeats, createEvent, deleteEvent, updateEvent } from "../../services/eventService.js";
import { useEvents } from "../../hooks/useEvents.js";
import DashboardShell from "../layout/DashboardShell.jsx";
import AdminEventForm from "./AdminEventForm.jsx";
import AdminEventTable from "./AdminEventTable.jsx";

const EMPTY_EVENT = {
  eventCode: "",
  name: "",
  venue: "",
  category: "concert",
  dateTime: "",
  ticketPrice: "",
  seatsAvailable: "",
};

function toDateTimeInput(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

export default function AdminDashboard({ user, onSignOut }) {
  const [eventForm, setEventForm] = useState(EMPTY_EVENT);
  const [editingEventId, setEditingEventId] = useState(null);
  const [seatEventId, setSeatEventId] = useState(null);
  const [seatCount, setSeatCount] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [isEventFormOpen, setIsEventFormOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const adminName = user?.name || "EventHub admin";
  const token = user?.token;
  const {
    events,
    categories,
    loading,
    error,
    filters,
    reload,
    setName,
    setVenue,
    setCategory,
    setDateRange,
    setPriceRange,
  } = useEvents({ token });

  const navigation = [
    { href: "#overview", label: "Overview", icon: LayoutDashboard },
    { href: "#add-event", label: "Add an event", icon: Plus },
  ];

  function openNewEventForm() {
    setEditingEventId(null);
    setEventForm(EMPTY_EVENT);
    setFormError("");
    setIsEventFormOpen(true);
  }

  function handleSectionChange(section) {
    if (section === "add-event") {
      openNewEventForm();
      return;
    }
    setActiveSection(section);
  }

  function handleEventFieldChange(change) {
    const { name, value } = change.target;
    setEventForm((current) => ({ ...current, [name]: value }));
  }

  function startEditingEvent(event) {
    setEditingEventId(event.id);
    setFormError("");
    setEventForm({
      eventCode: event.code || event.eventCode || "",
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toDateTimeInput(event.startsAt),
      ticketPrice: String(event.price),
      seatsAvailable: String(event.seatsAvailable ?? ""),
    });
    setIsEventFormOpen(true);
  }

  function cancelEditingEvent() {
    setEditingEventId(null);
    setEventForm(EMPTY_EVENT);
    setFormError("");
    setIsEventFormOpen(false);
  }

  function resetEventFilters() {
    setName("");
    setVenue("");
    setCategory("");
    setDateRange("", "");
    setPriceRange("", "");
  }

  async function saveEvent(submitEvent) {
    submitEvent.preventDefault();
    setIsSaving(true);
    setFormError("");

    try {
      const event = {
        eventCode: eventForm.eventCode.trim(),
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
      if (Object.values(filters).some(Boolean)) resetEventFilters();
      else await reload();
    } catch (saveError) {
      setFormError(saveError.message || "Unable to save the event.");
    } finally {
      setIsSaving(false);
    }
  }

  async function removeEvent(event) {
    if (!window.confirm(`Delete "${event.name}" and all its bookings? This cannot be undone.`)) return;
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
    <DashboardShell
      user={user}
      onSignOut={onSignOut}
      roleLabel="Admin"
      navigation={navigation}
      activeSection={activeSection}
      onActiveSectionChange={handleSectionChange}
      overlay={isEventFormOpen && (
        <AdminEventForm
          event={eventForm}
          isEditing={editingEventId !== null}
          isSaving={isSaving}
          error={formError}
          onChange={handleEventFieldChange}
          onSubmit={saveEvent}
          onCancel={cancelEditingEvent}
        />
      )}
    >
      <section id="overview" className="scroll-mt-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-softink">Administrator dashboard</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Welcome, {adminName}</h1>
            <p className="mt-2 text-muted">Manage events and seats for your EventHub community.</p>
          </div>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-softink hover:underline">
            View event site <ArrowRight size={16} />
          </Link>
        </div>

        {formError && !isEventFormOpen && (
          <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </p>
        )}
        <AdminEventTable
          events={events}
          loading={loading}
          error={error}
          reload={reload}
          filters={filters}
          categories={categories}
          onName={setName}
          onVenue={setVenue}
          onCategory={setCategory}
          onDateRange={setDateRange}
          onPriceRange={setPriceRange}
          onClearFilters={resetEventFilters}
          isSaving={isSaving}
          isAddingSeats={(eventId) => seatEventId === eventId}
          seatCount={seatCount}
          onCreateEvent={openNewEventForm}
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
      </section>
    </DashboardShell>
  );
}
