import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { auth } from "../config/firebase";

const apiBaseUrl = (import.meta.env.VITE_API_URL || "https://skill-swap-7l0l.onrender.com").replace(/\/$/, "");

function SentExchanges() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    let pollId;

    const fetchSentRequests = async (firebaseUser) => {
      try {
        const token = await firebaseUser.getIdToken();
        const response = await axios.get(`${apiBaseUrl}/api/exchanges/sent`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (active && auth.currentUser?.uid === firebaseUser.uid) {
          setRequests(response.data.requests || []);
          setMessage("");
        }
      } catch (error) {
        console.error("Fetch sent requests error:", error);
        if (active) {
          setMessage(error.response?.data?.message || "Unable to load sent requests.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        navigate("/login", { replace: true });
        return;
      }

      if (pollId) window.clearInterval(pollId);
      await fetchSentRequests(firebaseUser);
      if (active) pollId = window.setInterval(() => fetchSentRequests(firebaseUser), 15000);
    });

    return () => {
      active = false;
      if (pollId) window.clearInterval(pollId);
      unsubscribe();
    };
  }, [navigate]);

  if (loading) {
    return <p className="loading-state" role="status">Loading sent requests...</p>;
  }

  return (
    <div className="page-content exchanges-page sent-exchanges-page">
      <section className="exchanges-hero">
        <div>
          <p className="eyebrow">YOUR ACTIVITY</p>
          <h1>Sent requests</h1>
          <p className="page-subtitle">Keep track of the skill swaps you have proposed and see when someone responds.</p>
        </div>
        <div className="exchange-count" aria-label={`${requests.length} sent requests`}>
          <span>{requests.length}</span>
          <small>sent<br />requests</small>
        </div>
      </section>

      <div className="exchange-section-heading">
        <div>
          <p className="eyebrow">YOUR OUTBOX</p>
          <h2>Requests you sent</h2>
        </div>
        <span className="exchange-section-count">{requests.length} {requests.length === 1 ? "request" : "requests"}</span>
      </div>

      {message && <p className="exchange-feedback" role="alert">{message}</p>}

      {requests.length === 0 ? (
        !message && (
          <section className="exchange-empty-card">
            <span className="exchange-empty-mark" aria-hidden="true">↗</span>
            <p className="eyebrow">YOUR OUTBOX IS CLEAR</p>
            <h2>No sent requests yet</h2>
            <p>When you suggest a skill swap, you can follow its status here.</p>
          </section>
        )
      ) : (
        <section className="exchange-list" aria-label="Sent exchange requests">
          {requests.map((request) => {
            const status = (request.status || "pending").toLowerCase();
            return (
              <article className="exchange-card sent-exchange-card" key={request._id}>
                <div className="exchange-card-heading">
                  <div className="exchange-requester">
                    <span className="exchange-avatar" aria-hidden="true">
                      {(request.recipientName || "S").charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="eyebrow">SENT TO</p>
                      <h3>{request.recipientName || "Skill Swap member"}</h3>
                    </div>
                  </div>
                  <span className={`exchange-status exchange-status--${status}`}>{status}</span>
                </div>

                <div className="exchange-swap" aria-label={`You offer ${request.offeredSkill} and want to learn ${request.requestedSkill}`}>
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

                <div className="exchange-message">
                  <span className="exchange-message-label">YOUR MESSAGE</span>
                  <p>{request.message || "No message included."}</p>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}

export default SentExchanges;
