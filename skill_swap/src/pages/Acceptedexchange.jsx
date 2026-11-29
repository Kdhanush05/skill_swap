
import { useEffect, useState } from "react";
import { auth } from "../config/firebase";
import { onAuthStateChanged } from "firebase/auth";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AcceptedExchanges() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return;

      if (!firebaseUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const token = await firebaseUser.getIdToken();

        const apiBaseUrl =
          import.meta.env.VITE_API_URL || "https://skill-swap-7l0l.onrender.com";

        const response = await axios.get(
          `${apiBaseUrl.replace(/\/$/, "")}/api/exchanges/accepted`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (active) {
          setRequests(response.data.requests || []);
          setMessage("");
        }
      } catch (error) {
        console.error("Accepted exchanges error:", error);
        if (active) setMessage("Unable to load accepted exchanges.");
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigate]);

  const openWhatsApp = (phoneNumber) => {
    if (!phoneNumber) {
      alert("This user has not added a WhatsApp number.");
      return;
    }

    const cleanNumber = phoneNumber.replace(/\D/g, "");

    if (!/^\d{10,15}$/.test(cleanNumber)) {
      alert("This user's WhatsApp number is invalid.");
      return;
    }

    window.open(
      `https://wa.me/${cleanNumber}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  if (loading) {
    return <p className="loading-state" role="status">Loading accepted exchanges...</p>;
  }

  return (
    <div className="page-content exchanges-page accepted-exchanges-page">
      <section className="exchanges-hero">
        <div>
          <p className="eyebrow">KEEP THE EXCHANGE GOING</p>
          <h1>Accepted swaps</h1>
          <p className="page-subtitle">Connect with your partners and turn a good match into a shared learning session.</p>
        </div>
        <div className="exchange-count" aria-label={`${requests.length} accepted exchanges`}>
          <span>{requests.length}</span>
          <small>accepted<br />swaps</small>
        </div>
      </section>

      <div className="exchange-section-heading">
        <div>
          <p className="eyebrow">YOUR PARTNERS</p>
          <h2>Ready to get started</h2>
        </div>
        <span className="exchange-section-count">{requests.length} {requests.length === 1 ? "partner" : "partners"}</span>
      </div>

      {message && <p className="exchange-feedback" role="alert">{message}</p>}

      {requests.length === 0 ? (
        !message && (
          <section className="exchange-empty-card">
            <span className="exchange-empty-mark" aria-hidden="true">↔</span>
            <p className="eyebrow">YOUR NEXT CHAPTER</p>
            <h2>No accepted swaps yet</h2>
            <p>When a request is accepted, you’ll find your partner and exchange details here.</p>
          </section>
        )
      ) : (
        <section className="exchange-list" aria-label="Accepted skill exchanges">
          {requests.map((request) => (
            <article className="exchange-card accepted-exchange-card" key={request._id}>
              <div className="exchange-card-heading">
                <div className="exchange-requester">
                  <span className="exchange-avatar" aria-hidden="true">
                    {(request.partnerName || "S").charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="eyebrow">YOUR SWAP PARTNER</p>
                    <h3>{request.partnerName || "Skill Swap member"}</h3>
                  </div>
                </div>
                <span className="exchange-status exchange-status--accepted">Accepted</span>
              </div>

              <div className="exchange-swap" aria-label={`You teach ${request.offeredSkill} and learn ${request.requestedSkill}`}>
                <div className="exchange-skill exchange-skill--offer">
                  <span className="exchange-skill-label">YOU CAN TEACH</span>
                  <strong>{request.offeredSkill}</strong>
                </div>
                <span className="exchange-swap-arrow" aria-hidden="true">↔</span>
                <div className="exchange-skill exchange-skill--learn">
                  <span className="exchange-skill-label">YOU WANT TO LEARN</span>
                  <strong>{request.requestedSkill}</strong>
                </div>
              </div>

              <div className="accepted-contact-row">
                <p>Ready to plan your first session?</p>
                <button
                  className="whatsapp-button"
                  type="button"
                  onClick={() => openWhatsApp(request.partnerWhatsappNumber)}
                >
                  <span aria-hidden="true">◉</span> Chat on WhatsApp
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

export default AcceptedExchanges;
