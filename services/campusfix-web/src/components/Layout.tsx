import {
  AddRegular,
  AlertRegular,
  BoardRegular,
  BuildingRegular,
  ClipboardTaskListLtrRegular,
  NavigationRegular,
} from "@fluentui/react-icons";
import { Button } from "@fluentui/react-components";
import { NavLink, Outlet, Link } from "react-router-dom";
import { useState } from "react";

export function Layout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <aside className={open ? "sidebar sidebar-open" : "sidebar"}>
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark"><BuildingRegular /></span>
          <span><strong>CampusFix</strong><small>Facilities operations</small></span>
        </Link>
        <nav aria-label="Main navigation">
          <NavLink to="/" end onClick={() => setOpen(false)}><BoardRegular /> Overview</NavLink>
          <NavLink to="/requests" onClick={() => setOpen(false)}><ClipboardTaskListLtrRegular /> Requests</NavLink>
        </nav>
        <div className="sidebar-note">
          <AlertRegular />
          <div><strong>Safety first</strong><span>6 critical requests need attention</span></div>
        </div>
        <div className="operator">
          <span className="avatar">FM</span>
          <span><strong>Facilities team</strong><small>Campus operations</small></span>
        </div>
      </aside>
      {open && <button className="backdrop" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <div className="content-shell">
        <header className="topbar">
          <Button className="menu-button" appearance="subtle" icon={<NavigationRegular />} onClick={() => setOpen(true)} />
          <div><span className="campus-label">North Campus</span><span className="live-dot">Operations live</span></div>
          <Link className="new-request-button" to="/requests/new"><AddRegular /> New request</Link>
        </header>
        <main><Outlet /></main>
        <footer><span>CampusFix operations console</span><span>Priority scores update daily</span></footer>
      </div>
    </div>
  );
}
