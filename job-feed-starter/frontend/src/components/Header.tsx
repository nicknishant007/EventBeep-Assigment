import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Briefcase, Menu, X } from "lucide-react";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md text-sm font-medium transition hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
    isActive ? "text-indigo-700" : "text-slate-600"
  }`;

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-indigo-600 text-white">
            <Briefcase size={18} aria-hidden="true" />
          </span>
          <span className="text-lg font-bold text-slate-900">JobFeed</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/search?fresher_only=true" className={navClass}>
            Fresher Jobs
          </NavLink>
        </nav>

        <button
          type="button"
          className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 md:hidden focus-visible:outline-2 focus-visible:outline-indigo-600"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile navigation" className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <ul className="flex flex-col gap-3">
            <li>
              <NavLink to="/" end onClick={closeMenu} className={navClass}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/search?fresher_only=true" onClick={closeMenu} className={navClass}>
                Fresher Jobs
              </NavLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
