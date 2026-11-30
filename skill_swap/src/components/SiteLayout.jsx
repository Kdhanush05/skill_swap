import { useEffect, useState } from "react";
import axios from "axios";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { auth } from "../config/firebase";

const apiBaseUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function SiteLayout() {
  const [pendingRequests, setPendingRequests] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError("");

    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      setLogoutError("Could not sign out. Please try again.");
      setLoggingOut(false);
    }
  };

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    let pollId;

    const loadPendingRequests = async (firebaseUser) => {
      try {
        const token = await firebaseUser.getIdToken();
        const response = await axios.get(`${apiBaseUrl}/api/exchanges/incoming`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (active && auth.currentUser?.uid === firebaseUser.uid) {
          setPendingRequests((response.data.requests || []).length);
        }
      } catch {
        // The Requests page displays its own load error if the inbox cannot be fetched.
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (pollId) window.clearInterval(pollId);

      if (!firebaseUser) {
        setPendingRequests(0);
        return;
      }

      loadPendingRequests(firebaseUser);
      pollId = window.setInterval(() => loadPendingRequests(firebaseUser), 15000);
    });

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible" && auth.currentUser) {
        loadPendingRequests(auth.currentUser);
      }
    };

    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      if (pollId) window.clearInterval(pollId);
      unsubscribe();
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink className="site-brand" to="/dashboard" aria-label="Skill Swap dashboard">
          <span className="site-brand-mark">S</span>
          <span>skill<span>/</span>swap</span>
        </NavLink>

        <button
          className="site-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className="site-menu-icon" aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>

        <nav
          className={`site-nav${menuOpen ? " site-nav--open" : ""}`}
          id="site-navigation"
          aria-label="Main navigation"
        >
          <NavLink to="/dashboard">Overview</NavLink>
          <NavLink to="/skills">My skills</NavLink>
          <NavLink to="/matches">Find partners</NavLink>
          <NavLink className="site-request-link" to="/exchanges">
            Requests
            {pendingRequests > 0 && (
              <span className="request-count" aria-label={`${pendingRequests} pending requests`}>
                {pendingRequests > 99 ? "99+" : pendingRequests}
              </span>
            )}
          </NavLink>
          <NavLink to="/sentexchanges">Sent</NavLink>
          <NavLink to="/accepted-exchanges">Accepted</NavLink>
          <NavLink to="/resources">Resources</NavLink>
          <NavLink to="/ai-summarizer">AI assistant</NavLink>
          <button className="site-nav-logout" type="button" onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? "Signing out..." : "Log out"}
          </button>
        </nav>
        <button className="site-account" type="button" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? "Signing out..." : "Log out"}
        </button>
      </header>
      <main className="site-main">
        {logoutError && <p className="site-logout-error" role="alert">{logoutError}</p>}
        <Outlet />
      </main>
      <footer className="site-footer">Skill Swap <span>·</span> Knowledge goes both ways.</footer>
    </div>
  );
}

export default SiteLayout;
