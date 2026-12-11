import { ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "../common/Brand.jsx";
import Button from "../common/Button.jsx";
import Footer from "../layout/Footer.jsx";
import { formatDate } from "../../utils/format.js";

const daysFromNow = (days, hour) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const EVENT_OVERVIEW = [
  { name: "Indie Music Festival", venue: "Bengaluru", startsAt: daysFromNow(6, 19), bookings: 428, capacity: 600, status: "Published" },
  { name: "Future Tech Summit", venue: "Hyderabad", startsAt: daysFromNow(9, 9), bookings: 315, capacity: 450, status: "Published" },
  { name: "Champions Arena", venue: "Mumbai", startsAt: daysFromNow(14, 18), bookings: 176, capacity: 500, status: "Review" },
];

const METRICS = [
  { label: "Active events", value: "18", note: "Across 6 categories" },
  { label: "Ticket bookings", value: "1,248", note: "Across all events" },
  { label: "Registered users", value: "864", note: "EventHub members" },
  { label: "Gross ticket sales", value: "₹8.4L", note: "Before fees and refunds" },
];

export default function AdminDashboard({ user, onSignOut }) {
  const adminName = user?.name || "EventHub admin";

  return (
    <div className="min-h-screen bg-alt">
      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-5">
          <Brand />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-semibold text-muted sm:inline">Admin workspace</span>
            {onSignOut && <Button variant="outline" onClick={onSignOut}>Sign out</Button>}
            <span className="grid h-10 w-10 place-items-center rounded-full bg-soft text-sm font-bold text-softink" aria-label={`Administrator ${adminName}`}>
              {adminName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-5 py-9 sm:py-12">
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

        <p role="note" className="mb-6 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
          Admin dashboard preview: metrics and event activity are sample data. Connect the admin API to load live records.
        </p>

        <section aria-label="Administration overview" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METRICS.map((metric) => (
            <article key={metric.label} className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-sm font-semibold text-muted">{metric.label}</p>
              <p className="mt-4 text-3xl font-extrabold tracking-tight">{metric.value}</p>
              <p className="mt-1 text-sm text-muted">{metric.note}</p>
            </article>
          ))}
        </section>

        <section aria-labelledby="admin-events-title" className="mt-9">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 id="admin-events-title" className="text-xl font-bold">Event performance</h2>
              <p className="mt-1 text-sm text-muted">A snapshot of upcoming events and ticket capacity.</p>
            </div>
            <span className="text-sm font-semibold text-muted">Sample data</span>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-line bg-alt text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-bold">Event</th>
                  <th scope="col" className="px-5 py-3 font-bold">Date</th>
                  <th scope="col" className="px-5 py-3 font-bold">Bookings</th>
                  <th scope="col" className="px-5 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {EVENT_OVERVIEW.map((event) => (
                  <tr key={event.name}>
                    <td className="px-5 py-4">
                      <p className="font-bold">{event.name}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted"><MapPin size={12} />{event.venue}</p>
                    </td>
                    <td className="px-5 py-4 text-muted">{formatDate(event.startsAt)}</td>
                    <td className="px-5 py-4 font-semibold">{event.bookings} <span className="font-normal text-muted">/ {event.capacity}</span></td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${event.status === "Published" ? "bg-[#e8f5ee] text-ok" : "bg-soft text-softink"}`}>
                        {event.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
