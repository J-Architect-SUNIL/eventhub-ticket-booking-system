import { useState } from "react";
import { cancelBooking } from "../../services/dashboardService.js";
import { formatDate, formatPrice } from "../../utils/format.js";

function bookedAtLabel(booking) {
  const value = booking.bookedAt || booking.createdAt || booking.bookingDate;
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : formatDate(date);
}

function BookingRow({ booking, cancelingId, onCancel }) {
  const cancelled = booking.status === "cancelled";
  const canCancel = !cancelled && booking.event.startsAt.getTime() > Date.now();
  const total = Number.isFinite(Number(booking.event.price))
    ? formatPrice(Number(booking.event.price) * booking.tickets)
    : "—";

  return (
    <tr className="transition-colors hover:bg-[#f8fbfc]">
      <td className="min-w-[220px] px-4 py-4">
        <p className="font-semibold text-[#102c3c]">{booking.event.name}</p>
        <p className="mt-1 text-xs text-muted">{booking.event.venue}</p>
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-sm text-muted">{formatDate(booking.event.startsAt)}</td>
      <td className="px-4 py-4 text-sm text-[#102c3c]">{booking.tickets}</td>
      <td className="whitespace-nowrap px-4 py-4 font-semibold text-[#102c3c]">{total}</td>
      <td className="whitespace-nowrap px-4 py-4 text-sm text-muted">{bookedAtLabel(booking)}</td>
      <td className="px-4 py-4">
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${cancelled ? "bg-[#f0f4f6] text-muted" : "bg-[#e2f2ed] text-[#29866f]"}`}>
          {cancelled ? "Cancelled" : "Confirmed"}
        </span>
      </td>
      <td className="px-4 py-4">
        {canCancel && (
          <button
            type="button"
            disabled={cancelingId === booking.id}
            onClick={() => onCancel(booking)}
            className="rounded-xl border border-[#f1d8d6] bg-white px-3.5 py-2 text-xs font-bold text-[#c45147] transition hover:bg-[#fff5f4] disabled:opacity-50"
          >
            {cancelingId === booking.id ? "Cancelling…" : "Cancel"}
          </button>
        )}
      </td>
    </tr>
  );
}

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
      <div className="mb-4">
        <h2 id="bookings-title" className="text-xl font-bold text-[#102c3c]">My bookings</h2>
        <p className="mt-1 text-sm text-muted">Your ticket history and cancellation status.</p>
      </div>

      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      {!loading && !hasLoadError && bookings.length === 0 && (
        <p className="rounded-2xl border border-[#e2edf2] bg-white p-5 text-sm text-muted">You have no bookings.</p>
      )}

      {bookings.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-[#e2edf2] bg-white px-3 shadow-[0_8px_24px_rgba(16,44,60,0.025)] sm:px-5">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-[#e6eef2] text-xs font-bold text-muted">
              <tr>
                <th scope="col" className="px-4 py-4">Event</th>
                <th scope="col" className="px-4 py-4">Date and time</th>
                <th scope="col" className="px-4 py-4">Tickets</th>
                <th scope="col" className="px-4 py-4">Total</th>
                <th scope="col" className="px-4 py-4">Booked on</th>
                <th scope="col" className="px-4 py-4">Status</th>
                <th scope="col" className="px-4 py-4">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9f0f3]">
              {bookings.map((booking) => (
                <BookingRow
                  key={booking.id}
                  booking={booking}
                  cancelingId={cancelingId}
                  onCancel={handleCancel}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
