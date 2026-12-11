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

/**
 * Page: composes UI sections and connects them to hooks.
 * Data flow:  LandingPage → useEvents (hook) → eventService (rules) → eventsApi (data) → backend / mock
 */
export default function LandingPage() {
  const { events, counts, loading, error, category, setCategory, setText, reload } = useEvents();
  const toast = useToast();
  const comingSoon = () => toast.show("Login and booking screens come in the next step.");

  const search = (text) => { setText(text); scrollToSection("events"); };
  const pickCategory = (id) => { setCategory(id); scrollToSection("events"); };
  const viewAll = () => { setText(""); setCategory(""); };

  return (
    <div id="top">
      <Navbar onLogin={comingSoon} onSignup={comingSoon} />
      <main>
        <Hero onSearch={search} />
        <CategoryGrid counts={counts} onSelect={pickCategory} />
        <EventsSection events={events} loading={loading} error={error} category={category}
          onCategory={setCategory} onBook={comingSoon} onRetry={reload} onViewAll={viewAll} />
        <HowItWorks />
        <Features />
        <CtaBanner onSignup={comingSoon} onLogin={comingSoon} />
      </main>
      <Footer />
      <Toast message={toast.message} />
    </div>
  );
}
