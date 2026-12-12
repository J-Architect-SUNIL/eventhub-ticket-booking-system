import Brand from "../common/Brand.jsx";
import Button from "../common/Button.jsx";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const LINKS = [["#events", "Explore"], ["#categories", "Categories"], ["#how", "How it works"], ["#why", "Why EventHub"]];

export default function Navbar({ user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-5">
        <Brand />
        <nav aria-label="Main" className="hidden gap-7 text-sm font-semibold text-muted md:flex">
          {LINKS.map(([href, label]) => <a key={href} href={href} className="hover:text-ink">{label}</a>)}
        </nav>
        <div className="hidden gap-2.5 sm:flex">
          {user ? (
            <Button as={Link} to="/dashboard">Dashboard</Button>
          ) : (
            <>
              <Button as={Link} to="/login" variant="outline">Log in</Button>
              <Button as={Link} to="/register">Get started</Button>
            </>
          )}
        </div>
        <button type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-lg border border-line text-ink sm:hidden">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {menuOpen && <nav aria-label="Mobile main" className="border-t border-line bg-bg px-5 py-4 sm:hidden">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-1">
          {LINKS.map(([href, label]) => <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold text-muted hover:bg-alt hover:text-ink">{label}</a>)}
          <div className="mt-2 flex gap-2 border-t border-line pt-3">
            {user ? (
              <Button as={Link} to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Button>
            ) : (
              <>
                <Button as={Link} to="/login" variant="outline">Log in</Button>
                <Button as={Link} to="/register">Get started</Button>
              </>
            )}
          </div>
        </div>
      </nav>}
    </header>
  );
}
