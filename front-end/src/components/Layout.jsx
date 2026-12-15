import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { House, Search, Library, Heart } from "lucide-react";
import { Logo } from "./Logo.jsx";
import { PlayerBar } from "./PlayerBar.jsx";
import { useLibrary } from "../library/context.js";

const NAV = [
  { to: "/", label: "Início", icon: House, end: true },
  { to: "/search", label: "Buscar", icon: Search },
  { to: "/library", label: "Biblioteca", icon: Library },
];

function NavItems({ className }) {
  return NAV.map(({ to, label, icon: Icon, end }) => (
    <NavLink key={to} to={to} end={end} className={className} aria-label={label} title={label}>
      <Icon size={22} aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  ));
}

export function Layout() {
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  const { liked } = useLibrary();

  // Cada página nova começa do topo.
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <aside className="sidebar">
        <Link to="/" className="sidebar__brand" aria-label="Sintonia, página inicial">
          <Logo />
        </Link>
        <nav className="sidebar__nav" aria-label="Principal">
          <NavItems className="sidebar__link" />
        </nav>
        <Link to="/library" className="sidebar__liked" aria-label={`Músicas curtidas: ${liked.length}`}>
          <span className="sidebar__liked-cover">
            <Heart size={18} fill="currentColor" aria-hidden="true" />
          </span>
          <span>
            <strong>Músicas curtidas</strong>
            <small>
              {liked.length} {liked.length === 1 ? "música" : "músicas"}
            </small>
          </span>
        </Link>
      </aside>

      <main className="app__main" id="conteudo" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>

      <PlayerBar />

      <nav className="mobile-nav" aria-label="Principal">
        <NavItems className="mobile-nav__link" />
      </nav>
    </div>
  );
}
