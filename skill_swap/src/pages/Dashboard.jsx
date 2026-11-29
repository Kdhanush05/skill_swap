
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        if (!firebaseUser) {
          navigate("/login", { replace: true });
          return;
        }

        try {
          const token = await firebaseUser.getIdToken();

          const apiBaseUrl = import.meta.env.VITE_API_URL || "https://skill-swap-7l0l.onrender.com";
          const response = await axios.get(
            `${apiBaseUrl.replace(/\/$/, "")}/api/users/me`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          setUser(response.data.user);
        } catch (error) {
          console.error("Profile fetch error:", error);
          setError(error.response?.data?.message || "Unable to load your profile.");
          if (error.response?.status === 401) {
            navigate("/login", { replace: true });
          }
        } finally {
          setLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, [navigate]);

  if (loading) {
    return <h2>Loading dashboard...</h2>;
  }

  if (!user) {
    return <h2 role="alert">{error || "Unable to load user profile."}</h2>;
  }

  return (
    <div className="page-content">
      <section className="welcome-banner">
        <div>
          <p className="eyebrow">YOUR SKILL SWAP</p>
          <h1>Good to have you here, {user.name.split(" ")[0]}.</h1>
          <p>Share what you know. Find someone who can teach you what’s next.</p>
        </div>
        <span className="welcome-art" aria-hidden="true">↗</span>
      </section>
      <div className="section-heading">
        <div><p className="eyebrow">YOUR SPACE</p><h2>Dashboard</h2></div>
        <span className="user-email">{user.email}</span>
      </div>
      <section className="dashboard-grid">
        <Link className="dashboard-card dashboard-card--green" to="/skills">
          <span className="card-icon" aria-hidden="true">✳</span>
          <span className="card-kicker">BUILD YOUR PROFILE</span>
          <h3>Share your skills</h3>
          <p>Add things you can teach and what you’d like to learn.</p>
          <span className="card-link">Manage my skills <span aria-hidden="true">→</span></span>
        </Link>
        <Link className="dashboard-card dashboard-card--cream" to="/matches">
          <span className="card-icon" aria-hidden="true">↔</span>
          <span className="card-kicker">MAKE A CONNECTION</span>
          <h3>Find your people</h3>
          <p>Discover learners and teachers who match your interests.</p>
          <span className="card-link">Explore partners <span aria-hidden="true">→</span></span>
        </Link>
      </section>
      <section className="dashboard-note">
        <span className="note-mark" aria-hidden="true">✦</span>
        <div><h3>A fair exchange, every time.</h3><p>One hour of learning for one hour of teaching. No money, just shared know-how.</p></div>
      </section>
    </div>
  );
}

export default Dashboard;
