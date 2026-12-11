import { ArrowRight, Bookmark, CalendarDays, MapPin, TicketCheck, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "../common/Brand.jsx";
import Button from "../common/Button.jsx";
import Footer from "../layout/Footer.jsx";
import { formatDate, formatPrice } from "../../utils/format.js";

const daysFromNow = (days, hour) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const BOOKINGS = [
  {
    id: "EH-20481",
    name: "Indie Music Festival",
    venue: "Riverfront Arena, Bengaluru",
    startsAt: daysFromNow(6, 19),
    tickets: 2,
    category: "Concert",
  },
  {
    id: "EH-20516",
    name: "Champions Arena",
    venue: "City Stadium, Mumbai",
    startsAt: daysFromNow(14, 18),
    tickets: 1,
    category: "Sports",
  },
];

const SAVED_EVENTS = [
  { name: "Future Tech Summit", venue: "Convention Center, Hyderabad", startsAt: daysFromNow(9, 9), price: 1499, category: "Conference" },
  { name: "An Evening of Stories", venue: "Metro Theatre, Kolkata", startsAt: daysFromNow(19, 19), price: 399, category: "Theatre" },
  { name: "Product Design Day", venue: "Tech Hub, Pune", startsAt: daysFromNow(27, 10), price: 1299, category: "Conference" },
];

export default function UserDashboard({ user, onSignOut }) {
  const name = user?.name || "Maya Chen";
  const email = user?.email || "maya.chen@example.com";
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <div className="min-h-screen bg-alt">
      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-5">
          <Brand />
          <div className="flex items-center gap-3">
            <Link to="/#events" className="hidden text-sm font-semibold text-muted hover:text-ink sm:inline">Explore events</Link>
            {onSignOut && <Button variant="outline" onClick={onSignOut}>Sign out</Button>}
            <span className="grid h-10 w-10 place-items-center rounded-full bg-soft text-sm font-bold text-softink" aria-label={`Signed-in user ${name}`}>{initials}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-5 py-9 sm:py-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-softink">Event-goer dashboard</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Welcome back, {name}</h1>
            <p className="mt-2 text-muted">Manage your tickets, saved events, and attendee profile.</p>
          </div>
          <Button as={Link} to="/#events">Explore events <ArrowRight size={16} /></Button>
        </div>

        <p role="note" className="mb-6 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
          User dashboard preview: bookings and saved events are sample data; connect account services to load real activity.
        </p>

        <nav aria-label="Dashboard sections" className="mb-6 flex flex-wrap gap-2">
          <a href="#tickets" className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-brand">My tickets</a>
          <a href="#saved" className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-brand">Saved events</a>
          <a href="#profile" className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-brand">My profile</a>
        </nav>

        <section aria-label="Account overview" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-sm font-semibold text-muted">Upcoming bookings</p>
            <p className="mt-4 text-3xl font-extrabold tracking-tight">2</p>
            <p className="mt-1 text-sm text-muted">Your next event is in 6 days</p>
          </article>
          <article className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-sm font-semibold text-muted">Saved events</p>
            <p className="mt-4 text-3xl font-extrabold tracking-tight">3</p>
            <p className="mt-1 text-sm text-muted">Ideas for your next outing</p>
          </article>
          <article className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-sm font-semibold text-muted">Events attended</p>
            <p className="mt-4 text-3xl font-extrabold tracking-tight">4</p>
            <p className="mt-1 text-sm text-muted">Great memories so far</p>
          </article>
        </section>

        <section id="tickets" aria-labelledby="bookings-title" className="mt-9 scroll-mt-24">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 id="bookings-title" className="text-xl font-bold">My upcoming tickets</h2>
              <p className="mt-1 text-sm text-muted">Your booked events and ticket details.</p>
            </div>
            <Link to="/#events" className="inline-flex items-center gap-1 text-sm font-bold text-softink hover:underline">
              Find events <ArrowRight size={15} />
            </Link>
          </div>
          <div className="space-y-3">
            {BOOKINGS.map((booking) => (
              <article key={booking.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-soft text-softink"><TicketCheck size={22} /></span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold">{booking.name}</h3>
                      <span className="rounded-full bg-[#e8f5ee] px-2.5 py-1 text-xs font-bold text-ok">Confirmed</span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{booking.category} · {formatDate(booking.startsAt)}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} />{booking.venue}</p>
                  </div>
                </div>
                <div className="border-t border-line pt-3 text-sm sm:border-0 sm:pt-0 sm:text-right">
                  <p className="font-semibold">{booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}</p>
                  <p className="mt-1 text-muted">Ref: {booking.id}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="saved" aria-labelledby="saved-title" className="mt-9 scroll-mt-24">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 id="saved-title" className="text-xl font-bold">Saved events</h2>
              <p className="mt-1 text-sm text-muted">Events you’ve bookmarked for later.</p>
            </div>
            <Link to="/#events" className="text-sm font-bold text-softink hover:underline">Browse all</Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {SAVED_EVENTS.map((event) => (
              <article key={event.name} className="rounded-2xl border border-line bg-surface p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-softink">{event.category}</span>
                  <Bookmark size={17} className="text-softink" aria-label="Saved event" />
                </div>
                <h3 className="mt-4 text-lg font-bold">{event.name}</h3>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><CalendarDays size={14} />{formatDate(event.startsAt)}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} />{event.venue}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                  <span className="font-extrabold">{formatPrice(event.price)}</span>
                  <Link to="/#events" className="text-sm font-bold text-softink hover:underline">View event</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="profile" aria-labelledby="profile-title" className="mt-9 scroll-mt-24 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-soft text-softink"><UserRound size={20} /></span>
            <div>
              <h2 id="profile-title" className="font-bold">My profile</h2>
              <p className="text-sm text-muted">Demo attendee details</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
            <div><p className="text-muted">Name</p><p className="mt-1 font-semibold">{name}</p></div>
            <div><p className="text-muted">Email</p><p className="mt-1 font-semibold">{email}</p></div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
