import { useState } from "react";
import { ArrowRight, MapPin, TicketCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { cancelBooking } from "../../services/dashboardService.js";
import { formatDate } from "../../utils/format.js";

export default function UserBookings({ id = "tickets", bookings, user, loading, hasLoadError, onReload }) {
  const [cancelingId, setCancelingId] = useState("");
  const [error, setError] = useState("");

  async function handleCancel(booking) {
    setCancelingId(booking.id);
    setError("");

    try {
      await cancelBooking({ token: user.token, userId: user.id, bookingId: booking.id });
      await onReload();
    } catch (requestError) {
      setError(requestError.message || "Unable to cancel this booking.");
    } finally {
      setCancelingId("");
    }
  }

  return (
    <section id={id} aria-labelledby="bookings-title" className="scroll-mt-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 id="bookings-title" className="text-xl font-bold">My bookings</h2>
          <p className="mt-1 text-sm text-muted">Your ticket history and cancellation status.</p>
        </div>
        <Link to="/#events" className="inline-flex items-center gap-1 text-sm font-bold text-softink hover:underline">
          Find events <ArrowRight size={15} />
        </Link>
      </div>

      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      {!loading && !hasLoadError && bookings.length === 0 && (
        <p className="rounded-xl border border-line bg-surface p-5 text-sm text-muted">You have no bookings.</p>
      )}

      <div className="space-y-3">
        {bookings.map((booking) => {
          const cancelled = booking.status === "cancelled";
          const canCancel = !cancelled && booking.event.startsAt.getTime() > Date.now();

          return (
            <article key={booking.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-soft text-softink"><TicketCheck size={22} /></span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold">{booking.event.name}</h3>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${cancelled ? "bg-red-50 text-red-700" : "bg-[#e8f5ee] text-ok"}`}>
                      {cancelled ? "Cancelled" : "Confirmed"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{booking.event.category} · {formatDate(booking.event.startsAt)}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} />{booking.event.venue}</p>
                </div>
              </div>

              <div className="border-t border-line pt-3 text-sm sm:border-0 sm:pt-0 sm:text-right">
                <p className="font-semibold">{booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}</p>
                <p className="mt-1 text-muted">Ref: {booking.id}</p>
                {canCancel && (
                  <button
                    type="button"
                    disabled={cancelingId === booking.id}
                    onClick={() => handleCancel(booking)}
                    className="mt-2 font-semibold text-red-700 underline disabled:opacity-50"
                  >
                    {cancelingId === booking.id ? "Cancelling…" : "Cancel booking"}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
