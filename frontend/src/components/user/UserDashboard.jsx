import { ArrowRight, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "../common/Brand.jsx";
import Button from "../common/Button.jsx";
import Footer from "../layout/Footer.jsx";
import { useDashboard } from "../../hooks/useDashboard.js";
import UserBookings from "./UserBookings.jsx";
import SavedEvents from "./SavedEvents.jsx";

export default function UserDashboard({ user, onSignOut }) {
  const { dashboard, loading, error, reload } = useDashboard(user);
  const bookings = dashboard?.bookings || [];
  const savedEvents = dashboard?.savedEvents || [];
  const upcomingBookings = bookings.filter((booking) =>
    booking.status !== "cancelled" && booking.event.startsAt.getTime() > Date.now()
  ).length;
  const name = user?.name || "Account";
  const email = user?.email || "—";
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

        <nav aria-label="Dashboard sections" className="mb-6 flex flex-wrap gap-2">
          <a href="#tickets" className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-brand">My bookings</a>
          <a href="#saved" className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-brand">Saved events</a>
          <a href="#profile" className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-brand">My profile</a>
        </nav>

        <section aria-label="Account overview" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-sm font-semibold text-muted">Upcoming bookings</p>
            <p className="mt-4 text-3xl font-extrabold tracking-tight">{loading || error ? "—" : upcomingBookings}</p>
            <p className="mt-1 text-sm text-muted">Confirmed upcoming tickets</p>
          </article>
          <article className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-sm font-semibold text-muted">Saved events</p>
            <p className="mt-4 text-3xl font-extrabold tracking-tight">{loading || error ? "—" : savedEvents.length}</p>
            <p className="mt-1 text-sm text-muted">Ideas for your next outing</p>
          </article>
          <article className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-sm font-semibold text-muted">Events attended</p>
            <p className="mt-4 text-3xl font-extrabold tracking-tight">{loading || error ? "—" : dashboard?.eventsAttended ?? 0}</p>
            <p className="mt-1 text-sm text-muted">Great memories so far</p>
          </article>
        </section>

        {loading && <p role="status" className="mt-6 text-sm text-muted">Loading your account activity…</p>}
        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
            Couldn’t load your account activity: {error}{" "}
            <button onClick={reload} className="font-bold text-brand underline">Retry</button>
          </p>
        )}
        <UserBookings bookings={bookings} user={user} loading={loading} hasLoadError={Boolean(error)} onReload={reload} />
        <SavedEvents events={savedEvents} loading={loading} hasLoadError={Boolean(error)} />

        <section id="profile" aria-labelledby="profile-title" className="mt-9 scroll-mt-24 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-soft text-softink"><UserRound size={20} /></span>
            <div>
              <h2 id="profile-title" className="font-bold">My profile</h2>
              <p className="text-sm text-muted">Your account details</p>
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
