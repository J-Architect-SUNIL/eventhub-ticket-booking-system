import { Grid2X2, LockKeyhole, Tag, Undo2 } from "lucide-react";
import Button from "../common/Button.jsx";
import { Link } from "react-router-dom";
import Section from "./Section.jsx";

const STEPS = [
  ["Find an event", "Search by name or venue, or filter by category, date and price."],
  ["Pick your tickets", "Choose how many you need. You’ll see the total before you confirm."],
  ["You’re in", "Get an instant confirmation and manage everything from My Bookings."],
];

const FEATURES = [
  [Tag, "Live seat counts", "See exactly how many seats are left before you book."],
  [Undo2, "Easy cancellation", "Cancel before the event starts and your seats return instantly."],
  [LockKeyhole, "Fair pricing", "The ticket price you see is the price you keep, even if it changes later."],
  [Grid2X2, "Simple for organisers", "Admins add events, update details and open up more seats in a click."],
];

export function HowItWorks() {
  return (
    <Section id="how" title="Book in three easy steps" subtitle="No queues, no paperwork.">
      <ol className="grid gap-5 pt-3 md:grid-cols-3">
        {STEPS.map(([title, description], index) => (
          <li key={title} className="relative rounded-[18px] border border-line bg-surface p-[26px]">
            <span className="absolute -top-4 left-6 grid h-[34px] w-[34px] place-items-center rounded-full bg-brand font-extrabold text-white">{index + 1}</span>
            <h3 className="mb-1.5 mt-2 font-bold">{title}</h3>
            <p className="text-[15px] text-muted">{description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Features() {
  return (
    <Section id="why" tinted title="Built for fans and organisers">
      <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(([Icon, title, description]) => (
          <div key={title} className="p-1.5">
            <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-soft text-softink"><Icon size={22} /></span>
            <h3 className="mb-1.5 font-bold">{title}</h3>
            <p className="text-sm text-muted">{description}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function CtaBanner({ user }) {
  return (
    <Section id="join">
      <div className="rounded-2xl bg-[#102c3c] px-8 py-12 text-center text-white sm:px-12 sm:py-16">
        <h2 className="text-[clamp(26px,4vw,38px)] font-bold tracking-[-0.04em]">Ready for your next great night out?</h2>
        <p className="mx-auto mb-6 mt-2.5 max-w-[460px] opacity-90">
          {user ? "Your events and bookings are ready whenever you are." : "Create a free account and book your first event in under a minute."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {user ? (
            <Button as={Link} to="/dashboard" large variant="light">Go to dashboard</Button>
          ) : (
            <>
              <Button as={Link} to="/register" large variant="light">Create free account</Button>
              <Button as={Link} to="/login" large variant="ghostLight">Log in</Button>
            </>
          )}
        </div>
      </div>
    </Section>
  );
}
