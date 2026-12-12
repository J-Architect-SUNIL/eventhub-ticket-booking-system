import { Bookmark, CalendarDays, LayoutDashboard, Ticket, UserRound } from "lucide-react";
import { useState } from "react";
import DashboardShell from "../layout/DashboardShell.jsx";
import EventsSection from "../landing/EventsSection.jsx";
import Toast from "../common/Toast.jsx";
import { useEvents } from "../../hooks/useEvents.js";
import { useDashboard } from "../../hooks/useDashboard.js";
import { useToast } from "../../hooks/useToast.js";
import { bookEvent } from "../../services/eventService.js";
import UserEventBrowser from "./UserEventBrowser.jsx";
import UserBookings from "./UserBookings.jsx";
import SavedEvents from "./SavedEvents.jsx";

export default function UserDashboard({ user, onSignOut }) {
  const { dashboard, loading, error, reload } = useDashboard(user);
  const {
    events,
    categories,
    loading: eventsLoading,
    error: eventsError,
    filters,
    setText,
    setCategory,
    setDateRange,
    setPriceRange,
    reload: reloadEvents,
  } = useEvents({ token: user.token });
  const toast = useToast();
  const [bookingEventId, setBookingEventId] = useState(null);
  const bookings = dashboard?.bookings || [];
  const savedEvents = dashboard?.savedEvents || [];
  const name = user?.name || "Account";
  const email = user?.email || "—";
  const navigation = [
    { href: "#overview", label: "Overview", icon: LayoutDashboard },
    { href: "#tickets", label: "My bookings", icon: Ticket },
    { href: "#saved", label: "Saved events", icon: Bookmark },
    { href: "#events", label: "Explore events", icon: CalendarDays },
    { href: "#profile", label: "My profile", icon: UserRound },
  ];

  async function reserveTickets(event, quantity) {
    setBookingEventId(event.id);
    try {
      await bookEvent({ token: user.token, userId: user.id, eventId: event.id, quantity });
      toast.show(`${quantity} ${quantity === 1 ? "ticket" : "tickets"} booked.`);
      await Promise.all([reload(), reloadEvents()]);
    } catch (bookingError) {
      toast.show(bookingError.message || "Unable to complete the booking.");
    } finally {
      setBookingEventId(null);
    }
  }

  function resetEventFilters() {
    setText("");
    setCategory("");
    setDateRange("", "");
    setPriceRange("", "");
  }

  return (
    <>
      <DashboardShell user={user} onSignOut={onSignOut} roleLabel="Member" navigation={navigation}>
        <section id="overview" aria-labelledby="user-dashboard-title" className="scroll-mt-6">
          <div className="mb-7">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#0786a5]">Event-goer dashboard</p>
            <h1 id="user-dashboard-title" className="mt-2 text-3xl font-extrabold tracking-[-0.04em] text-[#102c3c] sm:text-4xl">
              Welcome back, {name}
            </h1>
            <p className="mt-2 text-muted">Choose an upcoming event and book your tickets.</p>
          </div>

          <UserEventBrowser
            events={events}
            categories={categories}
            loading={eventsLoading}
            error={eventsError}
            filters={filters}
            onText={setText}
            onCategory={setCategory}
            onDateRange={setDateRange}
            onPriceRange={setPriceRange}
            onBook={reserveTickets}
            bookingEventId={bookingEventId}
            onRetry={reloadEvents}
            onClear={resetEventFilters}
          />
        </section>

        <section id="tickets" aria-label="My bookings" className="scroll-mt-6">
          <div className="mb-7">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#0786a5]">Your tickets</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.04em] text-[#102c3c] sm:text-4xl">Welcome back, {name}</h1>
            <p className="mt-2 text-muted">Review your tickets and cancel a booking before the event starts.</p>
          </div>
          {loading && <p role="status" className="mb-4 text-sm text-muted">Loading your account activity…</p>}
          {error && (
            <p role="alert" className="mb-4 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
              Couldn’t load your account activity: {error}{" "}
              <button onClick={reload} className="font-bold text-brand underline">Retry</button>
            </p>
          )}
          <UserBookings id="tickets-list" bookings={bookings} user={user} loading={loading} hasLoadError={Boolean(error)} onReload={reload} />
        </section>

        <SavedEvents id="saved" events={savedEvents} loading={loading} hasLoadError={Boolean(error)} />
        <EventsSection
          id="events"
          events={events}
          categories={categories}
          loading={eventsLoading}
          error={eventsError}
          category={filters.category}
          filters={filters}
          bookingEventId={bookingEventId}
          onCategory={setCategory}
          onDateRange={setDateRange}
          onPriceRange={setPriceRange}
          onBook={reserveTickets}
          onRetry={reloadEvents}
          onViewAll={resetEventFilters}
        />

        <section id="profile" aria-labelledby="profile-title" className="scroll-mt-6 rounded-2xl border border-[#e2edf2] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#e2f5f9] text-[#0786a5]"><UserRound size={20} /></span>
            <div>
              <h2 id="profile-title" className="font-bold">My profile</h2>
              <p className="text-sm text-muted">Your account details</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 border-t border-[#e6eef2] pt-4 text-sm sm:grid-cols-2">
            <div><p className="text-muted">Name</p><p className="mt-1 font-semibold">{name}</p></div>
            <div><p className="text-muted">Email</p><p className="mt-1 font-semibold">{email}</p></div>
          </div>
        </section>
      </DashboardShell>
      <Toast message={toast.message} />
    </>
  );
}
