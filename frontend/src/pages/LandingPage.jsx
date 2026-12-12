import { useState } from "react";
import CategoryGrid from "../components/landing/CategoryGrid.jsx";
import EventsSection from "../components/landing/EventsSection.jsx";
import Hero from "../components/landing/Hero.jsx";
import { CtaBanner, Features, HowItWorks } from "../components/landing/LandingSections.jsx";
import Toast from "../components/common/Toast.jsx";
import Footer from "../components/layout/Footer.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import { useEvents } from "../hooks/useEvents.js";
import { useToast } from "../hooks/useToast.js";
import { scrollToSection } from "../utils/format.js";
import { bookEvent } from "../services/eventService.js";

/**
 * Page: composes UI sections and connects them to hooks.
 * Data flow:  LandingPage → useEvents (hook) → eventService (rules) → eventsApi (data) → backend / mock
 */
export default function LandingPage({ user }) {
  const {
    events,
    categories,
    counts,
    loading,
    error,
    category,
    filters,
    setCategory,
    setText,
    setDateRange,
    setPriceRange,
    reload,
    applyBooking,
  } = useEvents({
    enabled: Boolean(user),
    token: user?.token,
  });
  const toast = useToast();
  const [bookingEventId, setBookingEventId] = useState(null);

  const reserveTickets = async (event, quantity) => {
    if (!user) {
      toast.show("Please sign in before booking tickets.");
      return;
    }
    setBookingEventId(event.id);
    try {
      const booking = await bookEvent({ token: user.token, userId: user.id, eventId: event.id, quantity });
      applyBooking(event.id, quantity, booking?.event?.seatsAvailable);
      toast.show(`${quantity} ${quantity === 1 ? "ticket" : "tickets"} booked.`);
    } catch (bookingError) {
      toast.show(bookingError.message || "Unable to complete the booking.");
    } finally {
      setBookingEventId(null);
    }
  };

  const search = (text) => { setText(text); scrollToSection("events"); };
  const pickCategory = (id) => { setCategory(id); scrollToSection("events"); };
  const viewAll = () => {
    setText("");
    setCategory("");
    setDateRange("", "");
    setPriceRange("", "");
  };

  return (
    <div id="top">
      <Navbar user={user} />
      <main>
        <Hero onSearch={search} />
        <CategoryGrid categories={categories} counts={counts} onSelect={pickCategory} />
        <EventsSection events={events} categories={categories} loading={loading} error={error} category={category} filters={filters}
          onCategory={setCategory} onDateRange={setDateRange} onPriceRange={setPriceRange}
          onBook={reserveTickets} bookingEventId={bookingEventId} onRetry={reload} onViewAll={viewAll} authRequired={!user} />
        <HowItWorks />
        <Features />
        <CtaBanner user={user} />
      </main>
      <Footer />
      <Toast message={toast.message} />
    </div>
  );
}
