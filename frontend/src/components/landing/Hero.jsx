import { useState } from "react";
import Button from "../common/Button.jsx";
import { Search, Sparkles } from "lucide-react";

export default function Hero({ onSearch }) {
  const [draft, setDraft] = useState("");
  return (
    <section className="relative overflow-hidden border-b border-line bg-bg">
      <div className="pointer-events-none absolute left-1/2 top-[-290px] h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-soft/70 blur-3xl" />
      <div className="relative mx-auto flex max-w-[1000px] flex-col items-center px-5 pb-20 pt-20 text-center sm:pb-24 sm:pt-28">
        <span className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-softink"><Sparkles size={15} />A better way to go out</span>
        <h1 className="max-w-[820px] text-[clamp(42px,8vw,76px)] font-extrabold leading-[1.02] tracking-[-0.055em]">Find the <span className="text-brand">feeling</span> you came for.</h1>
        <p className="mt-6 max-w-[590px] text-base leading-7 text-muted sm:text-lg">Live music, big ideas, game day, curtain call. Discover the events worth making plans for.</p>
        <form role="search" onSubmit={(e) => { e.preventDefault(); onSearch(draft); }} className="mt-9 flex w-full max-w-[650px] rounded-2xl border border-line bg-surface p-2 shadow-[0_14px_45px_rgba(16,44,60,0.09)]">
          <Search size={20} className="my-auto ml-3 shrink-0 text-muted" />
          <input aria-label="Search events" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search by event or venue" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[15px] text-ink focus:outline-none" />
          <Button className="px-5 py-3">Search</Button>
        </form>
        <p className="mt-4 text-xs font-medium text-muted">Find your people. Pick your night. We’ll save you a seat.</p>
      </div>
    </section>
  );
}
