import { NavLink, Outlet } from "react-router";

export function Layout() {
  return (
    <>
      <header className="header">
        <span className="header__title">Revue de code espacée</span>
        <nav className="header__nav">
          <NavLink to="/" end>
            Mes Fiches
          </NavLink>
          <NavLink to="/review-sessions">Session</NavLink>
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
