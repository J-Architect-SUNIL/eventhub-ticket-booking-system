import Brand from "../common/Brand.jsx";

export default function Footer() {
  return (
    <footer className="border-t border-line py-7 text-sm text-muted">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 px-5">
        <Brand small /><span>© 2026 EventHub · Concerts, conferences, sports &amp; theatre</span>
      </div>
    </footer>
  );
}
